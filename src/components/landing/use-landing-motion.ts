"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";

import { heroStreets } from "./hero-streets";
import { routeShift, SCENES, SHOWN_SHARE, type SceneId, type SceneState } from "./landing-scenes";

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin, CustomEase);

/**
 * The app's own reveal curve (`Motion.reveal` on the phone, `--ease-out` here). GSAP does not read CSS
 * `cubic-bezier()` strings: an unknown ease silently becomes its default, so the curve is registered by name.
 */
const REVEAL = "cityfil-reveal";
/** Frames whose screen is the map itself: the map slides so the route shows through them. */
const DEVICE_FRAMES = ["browser"];

/**
 * The home page's motion. The map stays on screen; each block of words that scrolls to the middle (`data-scene`)
 * moves the map to that scene's state in `SCENES`: runs drawn, streets lit, the route, the zoom, and which one
 * overlay (`data-overlay`) is shown. Scrolling back replays the states in reverse, since each is a destination,
 * not a step, and every tween starts from where things are, so a fast scroll never jumps.
 *
 * What moves: the map wrapper (transform), the street layer (opacity), a dozen stroke offsets in their own small
 * layer, and the overlays (opacity, scale). Overlays arrive in 0.45 s and leave in 0.15 s: what goes makes room.
 *
 * Reduced motion gets the same states, applied at once: the story is the same, nothing travels.
 *
 * Call it from the component that owns `scope`: a child's effects run before its parent's ref is set.
 */
export function useLandingMotion(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      CustomEase.create(REVEAL, "0.23,1,0.32,1");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const map = document.querySelector<HTMLElement>("[data-map]");
      const anchor = document.querySelector<HTMLElement>("[data-anchor]");
      const counter = document.querySelector<HTMLElement>("[data-counter]");
      const runs = gsap.utils.toArray<SVGPathElement>("[data-run]");
      const overlays = gsap.utils.toArray<HTMLElement>("[data-overlay]");
      const pedestals = gsap.utils.toArray<HTMLElement>("[data-pedestal]");
      const counted = { share: 0 };
      let shown: string | undefined;

      // With the route on show, the map slides so the route sits in the device frame, or clear of the words.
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

        gsap.to(runs, {
          // Function values are supported at run time; the plugin's types only describe fixed ones.
          drawSVG: ((index: number) => (index < scene.runs ? "100%" : "0%")) as unknown as string,
          duration: instant ? 0 : 1.2,
          ease: "power2.out",
          stagger: instant ? 0 : 0.06,
          overwrite: true,
        });
        gsap.to("[data-route]", {
          drawSVG: scene.route ? "100%" : "0%",
          // Erased faster than drawn: the route leaving is not the event.
          duration: instant ? 0 : scene.route ? 1.4 : 0.4,
          ease: "power2.inOut",
          overwrite: true,
        });
        gsap.to("[data-streets]", {
          opacity: scene.streets,
          duration: instant ? 0 : 0.6,
          ease: REVEAL,
          overwrite: true,
        });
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
            scale: entering || instant ? 1 : 0.97,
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
                onUpdate: () => (counter.textContent = `${Math.round(counted.share)}${counter.dataset.suffix ?? "%"}`),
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
      gsap.set(runs, { drawSVG: "0%" });
      gsap.set("[data-route]", { drawSVG: "0%" });
      if (!reduced) gsap.set(overlays, { scale: 0.97 });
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
      gsap.set("[data-reveal]", { y: 24, opacity: 0 });
      ScrollTrigger.batch("[data-reveal]", {
        start: "top 88%",
        once: true,
        onEnter: (blocks) =>
          gsap.to(blocks, { y: 0, opacity: 1, duration: 0.5, ease: REVEAL, stagger: 0.08, overwrite: true }),
      });
    },
    { scope },
  );
}
