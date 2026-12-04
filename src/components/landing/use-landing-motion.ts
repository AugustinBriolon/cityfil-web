"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";

import { heroStreets } from "./hero-streets";
import { routeShift, SCENES, SHOWN_SHARE, type SceneId } from "./landing-scenes";

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin);

/** The app's own reveal curve (`Motion.reveal` on the phone, `--ease-out` here). */
const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

/**
 * The home page's motion. The map stays on screen; each block of words that scrolls to the middle (`data-scene`)
 * moves the map to that scene's state in `SCENES`: runs drawn, streets lit, the route, the zoom, and which one
 * overlay (`data-overlay`) is shown. Scrolling back replays the states in reverse, since each is a destination,
 * not a step. Only transforms, opacity and stroke offsets move.
 *
 * Reduced motion gets the same states, applied at once: the story is the same, nothing travels.
 *
 * Call it from the component that owns `scope`: a child's effects run before its parent's ref is set.
 */
export function useLandingMotion(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const runs = gsap.utils.toArray<SVGPathElement>("[data-run]");
      const overlays = gsap.utils.toArray<HTMLElement>("[data-overlay]");
      const counter = document.querySelector<HTMLElement>("[data-counter]");
      const counted = { share: 0 };

      const stage = document.querySelector<HTMLElement>("[data-map]")?.parentElement;
      const anchor = document.querySelector<HTMLElement>("[data-anchor]");
      // With the route on show, the map slides so the route sits in the device frame, or clear of the words.
      const shiftFor = (scene: (typeof SCENES)[SceneId]) => {
        const frame = overlays.find((overlay) => scene.overlays.includes(overlay.dataset.overlay as never));
        const target = (
          frame?.dataset.overlay === "browser" || frame?.dataset.overlay === "phone" ? frame : anchor
        )?.getBoundingClientRect();
        if (!scene.route || !stage || !target) return { x: 0, y: 0 };
        const bounds = stage.getBoundingClientRect();
        return routeShift(
          { width: bounds.width, height: bounds.height },
          { width: heroStreets.width, height: heroStreets.height, focus: heroStreets.routeFocus },
          { x: target.left + target.width / 2 - bounds.left, y: target.top + target.height / 2 - bounds.top },
        );
      };

      const show = (id: SceneId, instant = reduced) => {
        const scene = SCENES[id];
        const duration = instant ? 0 : 0.9;
        const settle = { duration, ease: EASE, overwrite: true } as const;

        gsap.to(runs, {
          // Function values are supported at run time; the plugin's types only describe fixed ones.
          drawSVG: ((index: number) => (index < scene.runs ? "100%" : "0%")) as unknown as string,
          duration: instant ? 0 : 1.4,
          ease: "power2.out",
          stagger: instant ? 0 : 0.07,
          overwrite: true,
        });
        gsap.to("[data-route]", {
          drawSVG: scene.route ? "100%" : "0%",
          duration: instant ? 0 : 1.6,
          ease: "power2.inOut",
          overwrite: true,
        });
        gsap.to("[data-streets]", { opacity: scene.streets, ...settle });
        gsap.to("[data-map]", {
          // Opacity rides along: the map is unseen until its first state is set, and one tween per target survives.
          opacity: 1,
          scale: scene.zoom,
          ...shiftFor(scene),
          duration: instant ? 0 : 1.4,
          ease: "power3.inOut",
          overwrite: true,
        });
        gsap.to(overlays, {
          opacity: (_: number, overlay: HTMLElement) =>
            scene.overlays.includes(overlay.dataset.overlay as never) ? 1 : 0,
          ...settle,
        });
        if (counter && scene.overlays.includes("counter")) {
          gsap.fromTo(
            counted,
            { share: 0 },
            {
              share: SHOWN_SHARE,
              duration: instant ? 0 : 1.6,
              ease: "power2.out",
              overwrite: true,
              onUpdate: () => (counter.textContent = `${Math.round(counted.share)}${counter.dataset.suffix ?? "%"}`),
            },
          );
        }
      };

      // The page arrives as a finished map; the story starts from an empty one.
      gsap.set(runs, { drawSVG: "0%" });
      gsap.set("[data-route]", { drawSVG: "0%" });
      show("hero");
      gsap.utils.toArray<HTMLElement>("[data-scene]").forEach((block) => {
        ScrollTrigger.create({
          trigger: block,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: ({ isActive }) => isActive && show(block.dataset.scene as SceneId),
        });
      });

      if (reduced) return;
      gsap.from("[data-hero]", { y: 24, opacity: 0, duration: 0.7, ease: EASE, stagger: 0.07 });
      gsap.set("[data-reveal]", { y: 28, opacity: 0 });
      ScrollTrigger.batch("[data-reveal]", {
        start: "top 88%",
        once: true,
        onEnter: (blocks) =>
          gsap.to(blocks, { y: 0, opacity: 1, duration: 0.7, ease: EASE, stagger: 0.08, overwrite: true }),
      });
    },
    { scope },
  );
}
