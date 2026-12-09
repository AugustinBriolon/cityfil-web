import { loadCityPage, loadCityStreetMap } from "@/server/cities/public-city-pages";

export const revalidate = 86400;

export async function generateStaticParams() {
  return [];
}

/** The city's streets, drawn once a day: an image, so the page's HTML stays light (ADR 0037). */
export async function GET(_request: Request, { params }: RouteContext<"/fr/courir/[ville]/carte.svg">) {
  const page = await loadCityPage((await params).ville);
  const map = page ? await loadCityStreetMap(page.city.areaId) : null;
  if (!map) return new Response("Not found", { status: 404 });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${map.viewBox}"><path d="${map.path}" fill="none" stroke="#ff8a3d" stroke-width="${strokeWidth(map.viewBox)}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=86400",
    },
  });
}

/** About 2.5 px on a 720 px picture, whatever the city's size in metres. */
function strokeWidth(viewBox: string): number {
  const [, , width = 1, height = 1] = viewBox.split(" ").map(Number);
  return Math.max(width, height) / 300;
}
