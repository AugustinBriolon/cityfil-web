/**
 * Builds the home page's street map from a city's real streets.
 *
 *   tsx scripts/build-hero-streets.ts ../CITYFIL-IOS/CityfilTests/Fixtures/montreuil-streets.json
 *
 * Input: a list of street lines, each a list of [lng, lat] (the iOS test fixture; map data © OpenStreetMap
 * contributors, ODbL). Output: every street as one static SVG file (`public/marketing/montreuil-streets.svg`), and
 * `src/components/landing/hero-streets.ts` with the map's size and a few long walks along connected streets, drawn in ember as "runs", plus one drawn in blue as a planned route. The walks are
 * made up; the streets are not.
 */
import { readFileSync, writeFileSync } from "node:fs";

// The base network is drawn once and never animated: a static file, cached apart from the page.
const STREETS_FILE = "public/marketing/montreuil-streets.svg";
// Gold (`--gold`), as on the phone.
const STREET_COLOR = "#ffe08a";

type Point = [number, number];

const WIDTH = 1000;
const RUNS = 9;
const RUN_STREETS = 34;

const [input] = process.argv.slice(2);
if (!input) throw new Error("usage: tsx scripts/build-hero-streets.ts <streets.json>");
const streets = (JSON.parse(readFileSync(input, "utf8")) as Point[][]).filter((line) => line.length >= 2);

const lngs = streets.flat().map(([lng]) => lng);
const lats = streets.flat().map(([, lat]) => lat);
const [west, east, south, north] = [Math.min(...lngs), Math.max(...lngs), Math.min(...lats), Math.max(...lats)];
// One degree of longitude is shorter than one of latitude away from the equator: keep the city's true shape.
const squash = Math.cos((((south + north) / 2) * Math.PI) / 180);
const scale = WIDTH / ((east - west) * squash);
const height = Math.round((north - south) * scale);

const project = ([lng, lat]: Point): Point => [
  Math.round((lng - west) * squash * scale),
  Math.round((north - lat) * scale),
];
const toPath = (points: Point[]) => `M${points.map(([x, y]) => `${x} ${y}`).join("L")}`;
const key = ([x, y]: Point) => `${x},${y}`;

const lines = streets.map((line) => line.map(project));

/** Streets by the junction they start or end at, to walk from one to the next. */
const atJunction = new Map<string, number[]>();
lines.forEach((line, index) => {
  for (const end of [line[0]!, line[line.length - 1]!]) {
    atJunction.set(key(end), [...(atJunction.get(key(end)) ?? []), index]);
  }
});

// Same walks on every build: a seeded generator, so the committed file only changes when the streets do.
let seed = 20261204;
const random = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

const used = new Set<number>();
/** A walk along connected streets nobody took yet, optionally only through streets that pass `allowed`. */
function walk(allowed: (line: Point[]) => boolean = () => true): Point[] {
  const free = lines.map((_, index) => index).filter((index) => !used.has(index) && allowed(lines[index]!));
  if (free.length === 0) return [];
  let current = free[Math.floor(random() * free.length)]!;
  let points = [...lines[current]!];
  used.add(current);
  for (let step = 1; step < RUN_STREETS; step += 1) {
    const end = points[points.length - 1]!;
    const next = (atJunction.get(key(end)) ?? []).filter((index) => !used.has(index) && allowed(lines[index]!));
    if (next.length === 0) break;
    current = next[Math.floor(random() * next.length)]!;
    used.add(current);
    const line = lines[current]!;
    const forward = key(line[0]!) === key(end);
    points = points.concat((forward ? line : [...line].reverse()).slice(1));
  }
  return points;
}

const runs: string[] = [];
for (let attempt = 0; runs.length < RUNS && attempt < 400; attempt += 1) {
  const points = walk();
  // A walk that dead-ends after a street or two is not a run.
  if (points.length >= 24) runs.push(toPath(points));
}

// One more walk, through streets no run took: the route the planner would propose. The longest of a few tries
// that stay in the part of the map the camera closes in on.
// Right of the middle: on a wide screen the words sit on the left, and the route must not hide behind them.
const inView = (line: Point[]) =>
  line.every(([x, y]) => x > WIDTH * 0.5 && x < WIDTH * 0.86 && Math.abs(y - height / 2) < height * 0.3);
let route: Point[] = [];
for (let attempt = 0; attempt < 300; attempt += 1) {
  const before = new Set(used);
  const points = walk(inView);
  if (points.length > route.length) route = points;
  // Tries that are not kept give their streets back.
  else {
    used.clear();
    before.forEach((index) => used.add(index));
  }
}
if (route.length < 24) throw new Error("no route found in the part of the map the camera closes in on");
const focus = (pick: (point: Point) => number, size: number) =>
  Math.round(((Math.min(...route.map(pick)) + Math.max(...route.map(pick))) / 2 / size) * 100);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${height}" width="${WIDTH}" height="${height}" fill="none" stroke="${STREET_COLOR}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><!-- The streets of Montreuil. Map data © OpenStreetMap contributors (ODbL). --><path d="${lines.map(toPath).join("")}"/></svg>
`;
writeFileSync(STREETS_FILE, svg);

const output = `// Generated by scripts/build-hero-streets.ts. Do not edit: run the script again.
// Walks along the streets of Montreuil. Map data © OpenStreetMap contributors (ODbL).
export const heroStreets = {
  width: ${WIDTH},
  height: ${height},
  /** Every street, drawn once, as a static file. */
  streetsSrc: "/${STREETS_FILE.replace(/^public\//, "")}",
  /** Walks along connected streets, drawn as runs. */
  runs: ${JSON.stringify(runs, null, 2)},
  /** A walk through streets no run took, drawn as the planned route. */
  route: ${JSON.stringify(toPath(route))},
  /** The middle of that route, in percent of the map: where the camera closes in. */
  routeFocus: ${JSON.stringify([focus(([x]) => x, WIDTH), focus(([, y]) => y, height)])},
} as const;
`;
writeFileSync("src/components/landing/hero-streets.ts", output);
console.log(
  `${lines.length} streets, ${runs.length} runs, ${WIDTH}x${height}, ${(output.length / 1024).toFixed(0)} kB`,
);
