import { heroStreets } from "./hero-streets";

/**
 * A city's real streets, a few of them run. Drawn complete: the page's motion (when allowed) starts the runs
 * undrawn and draws them in, so a reader without animation still sees the finished map.
 */
export function HeroMap({ label, className }: { label: string; className?: string }) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${heroStreets.width} ${heroStreets.height}`}
      className={className}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={heroStreets.streets} className="stroke-gold/40" strokeWidth={1.4} />
      {heroStreets.runs.map((run, index) => (
        <path key={index} data-run d={run} className="stroke-ember" strokeWidth={3} />
      ))}
    </svg>
  );
}
