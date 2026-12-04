import { Trash2 } from "lucide-react";

import { routeKilometers, routeMinutes } from "@/lib/routes/route-draft";
import type { SavedRouteSummary } from "@/lib/routes/saved-route";

export type SavedRouteListProps = {
  routes: SavedRouteSummary[];
  onDelete: (routeId: string) => void;
};

/** The routes kept on the runner's profile: the same list the phone shows. */
export function SavedRouteList({ routes, onDelete }: SavedRouteListProps) {
  return (
    <section aria-labelledby="saved-routes" className="flex flex-col gap-3">
      <h2 id="saved-routes" className="text-lg font-semibold tracking-tight">
        Saved routes
      </h2>
      {routes.length === 0 ? (
        <p className="text-sm leading-relaxed text-muted-foreground">
          Nothing saved yet. A route you save here shows up in Cityfil on your iPhone, ready to run.
        </p>
      ) : (
        <>
          <ul className="flex flex-col gap-2">
            {routes.map((route) => (
              <li
                key={route.id}
                className="flex items-center justify-between gap-3 rounded-[1.375rem] bg-white/[0.07] p-4"
              >
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="truncate font-semibold">{route.name}</p>
                  <p className="text-sm text-muted-foreground tabular-nums">
                    {routeKilometers(route.pathMeters)} km · {routeMinutes(route.pathMeters)} min ·{" "}
                    {route.loop ? "Loop" : "One way"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(route.id)}
                  aria-label={`Delete ${route.name}`}
                  className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 ease-out outline-none hover:bg-white/10 hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Open Cityfil on your iPhone: these routes are under Saved routes, ready to run.
          </p>
        </>
      )}
    </section>
  );
}
