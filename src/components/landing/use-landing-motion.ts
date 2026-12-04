"use client";

import { useEffect, type RefObject } from "react";

import { heroStreets } from "./hero-streets";
import { routeShift, SCENES, SHOWN_SHARE, type SceneId, type SceneState } from "./landing-scenes";

/** The app's own reveal curve (`Motion.reveal` on the phone, `--ease-out` here), registered by name for GSAP. */
const REVEAL = "cityfil-reveal";
/** Frames whose screen is the map itself: the map slides so the route shows through them. */
const DEVICE_FRAMES = ["browser"];
/** Overlays wait a little smaller and grow into place; the scale is a CSS variable, never a GSAP transform. */
const OVERLAY_REST_SCALE = 0.97;

/**
 * The home page's motion. The map stays on screen; each block of words that scrolls to the middle (`data-scene`)
 * moves the map to that scene's state in `SCENES`: runs drawn, streets lit, the route, the zoom, and which one
 * overlay (`data-overlay`) is shown. Scrolling back replays the states in reverse, since each is a destination,
 * not a step, and every tween starts from where things are, so a fast scroll never jumps.
 *
 * GSAP is loaded after the page has rendered and become interactive: the words, links and buttons never wait for
 * it, and the map, unseen until its first state is set, simply fades in a moment later.
 *
 * Overlays are positioned by layout alone. GSAP only touches their opacity and a `--overlay-scale` variable read by
 * the CSS `scale` property: had it animated their transform, it would have absorbed their centring offsets and
 * left them misplaced after a resize or a rotation. After one, the current scene is applied again at once.
 *
 * Reduced motion gets the same states, applied at once: the story is the same, nothing travels.
 */
export function useLandingMotion(scope: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    let cancelled = false;
    let cleanup = () => {};

    void Promise.all([
      import("gsap"),
      import("gsap/ScrollTrigger"),
      import("gsap/DrawSVGPlugin"),
      import("gsap/CustomEase"),
    ]).then(([{ gsap }, { ScrollTrigger }, { DrawSVGPlugin }, { CustomEase }]) => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, CustomEase);
      CustomEase.create(REVEAL, "0.23,1,0.32,1");

      let current: SceneId = "hero";
      const context = gsap.context(() => {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const select = <T extends Element>(selector: string) => root.querySelector<T>(selector);
        const map = select<HTMLElement>("[data-map]");
        const anchor = select<HTMLElement>("[data-anchor]");
        const counter = select<HTMLElement>("[data-counter]");
        const runs = gsap.utils.toArray<SVGPathElement>("[data-run]", root);
        const route = gsap.utils.toArray<SVGPathElement>("[data-route]", root);
        const streets = gsap.utils.toArray<HTMLElement>("[data-streets]", root);
        const overlays = gsap.utils.toArray<HTMLElement>("[data-overlay]", root);
        const pedestals = gsap.utils.toArray<HTMLElement>("[data-pedestal]", root);
        const counted = { share: 0 };
        let shown: string | undefined;

        // With the route on show, the map slides so the route sits in the device frame, or in the free area.
        const shiftFor = (scene: SceneState) => {
          const frame = overlays.find((overlay) => scene.overlays.includes(overlay.dataset.overlay as never));
          const target = (
            frame && DEVICE_FRAMES.includes(frame.dataset.overlay ?? "") ? frame : anchor
          )?.getBoundingClientRect();
          const bounds = map?.parentElement?.getBoundingClientRect();
          if (!scene.route || !bounds || !target) return { x: 0, y: 0 };
          return routeShift(
            { width: bounds.width, height: bounds.height },
            { width: heroStreets.width, height: heroStreets.height, focus: heroStreets.routeFocus },
            { x: target.left + target.width / 2 - bounds.left, y: target.top + target.height / 2 - bounds.top },
          );
        };

        const show = (id: SceneId, instant = reduced) => {
          const scene = SCENES[id];
          const active = scene.overlays[0];
          current = id;

          gsap.to(runs, {
            // Function values are supported at run time; the plugin's types only describe fixed ones.
            drawSVG: ((index: number) => (index < scene.runs ? "100%" : "0%")) as unknown as string,
            duration: instant ? 0 : 1.2,
            ease: "power2.out",
            stagger: instant ? 0 : 0.06,
            overwrite: true,
          });
          gsap.to(route, {
            drawSVG: scene.route ? "100%" : "0%",
            // Erased faster than drawn: the route leaving is not the event.
            duration: instant ? 0 : scene.route ? 1.4 : 0.4,
            ease: "power2.inOut",
            overwrite: true,
          });
          gsap.to(streets, { opacity: scene.streets, duration: instant ? 0 : 0.6, ease: REVEAL, overwrite: true });
          gsap.to(map, {
            // Opacity rides along: the map is unseen until its first state is set, and one tween per target survives.
            opacity: 1,
            scale: scene.zoom,
            ...shiftFor(scene),
            duration: instant ? 0 : 1.1,
            ease: "power3.inOut",
            overwrite: true,
            // Promoted to its own layer only while it travels; at rest it is painted sharp at its new size.
            onStart: () => gsap.set(map, { willChange: "transform" }),
            onComplete: () => gsap.set(map, { willChange: "auto" }),
          });

          for (const overlay of overlays) {
            const entering = overlay.dataset.overlay === active;
            gsap.to(overlay, {
              opacity: entering ? 1 : 0,
              "--overlay-scale": entering || instant ? 1 : OVERLAY_REST_SCALE,
              duration: instant ? 0 : entering ? 0.45 : 0.15,
              // Let what was there leave first.
              delay: instant || !entering ? 0 : 0.15,
              ease: entering ? REVEAL : "power1.out",
              overwrite: true,
            });
          }

          // The reward moments play once per arrival, not again while the reader stays on the scene.
          if (active !== shown && !instant) {
            if (active === "counter" && counter) {
              gsap.fromTo(
                counted,
                { share: 0 },
                {
                  share: SHOWN_SHARE,
                  duration: 1.4,
                  ease: "power2.out",
                  overwrite: true,
                  onUpdate: () =>
                    (counter.textContent = `${Math.round(counted.share)}${counter.dataset.suffix ?? "%"}`),
                },
              );
            }
            if (active === "podium") {
              // Third rises first and the winner last, as on the phone.
              gsap.fromTo(
                pedestals,
                { scaleY: 0 },
                {
                  scaleY: 1,
                  duration: 0.6,
                  ease: REVEAL,
                  delay: 0.25,
                  stagger: { each: 0.08, from: "end" },
                  overwrite: true,
                },
              );
            }
          }
          shown = active;
        };

        // The page arrives as a finished map; the story starts from an empty one.
        gsap.set([...runs, ...route], { drawSVG: "0%" });
        if (!reduced) gsap.set(overlays, { "--overlay-scale": OVERLAY_REST_SCALE });
        show("hero");
        for (const block of gsap.utils.toArray<HTMLElement>("[data-scene]", root)) {
          ScrollTrigger.create({
            trigger: block,
            start: "top 55%",
            end: "bottom 55%",
            onToggle: ({ isActive }) => isActive && show(block.dataset.scene as SceneId),
          });
        }

        // A resize or a rotation moves the frames: put the map back under them, without animating.
        let resizeTimer = 0;
        const onResize = () => {
          window.clearTimeout(resizeTimer);
          resizeTimer = window.setTimeout(() => show(current, true), 150);
        };
        window.addEventListener("resize", onResize);

        if (!reduced) {
          gsap.set("[data-reveal]", { y: 24, opacity: 0 });
          ScrollTrigger.batch("[data-reveal]", {
            start: "top 88%",
            once: true,
            onEnter: (blocks) =>
              gsap.to(blocks, { y: 0, opacity: 1, duration: 0.5, ease: REVEAL, stagger: 0.08, overwrite: true }),
          });
        }

        return () => {
          window.clearTimeout(resizeTimer);
          window.removeEventListener("resize", onResize);
        };
      }, root);
      cleanup = () => context.revert();
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [scope]);
}
