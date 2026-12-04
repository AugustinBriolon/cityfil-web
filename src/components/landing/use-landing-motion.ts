"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin);

/** The app's own reveal curve (`Motion.reveal` on the phone, `--ease-out` here). */
const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
/** How many runs are already on the map when the page opens; the rest are drawn by scrolling. */
const RUNS_ON_ARRIVAL = 3;

/**
 * All of the home page's motion, attached to markup that is already complete and readable without it.
 * Hooks, by attribute: `data-run` (a run on the hero map), `data-hero` (hero text blocks), `data-reveal` (blocks
 * that rise in), `data-chapter` + `data-shot` (a chapter and the phone capture that goes with it).
 * Only transforms, opacity and stroke offsets move. Reduced motion keeps the chapter captures in step and
 * drops everything else.
 *
 * Call it from the component that owns `scope`: a child's effects run before its parent's ref is set.
 */
export function useLandingMotion(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const media = gsap.matchMedia();

      // The pinned phone follows the chapter being read, with or without animation.
      media.add("(min-width: 1024px)", () => {
        const shots = gsap.utils.toArray<HTMLElement>("[data-shot]");
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const show = (id: string | undefined) =>
          gsap.to(shots, {
            opacity: (_, shot: HTMLElement) => (shot.dataset.shot === id ? 1 : 0),
            scale: (_, shot: HTMLElement) => (shot.dataset.shot === id || reduced ? 1 : 0.985),
            duration: reduced ? 0 : 0.45,
            ease: EASE,
            overwrite: true,
          });
        gsap.utils.toArray<HTMLElement>("[data-chapter]").forEach((chapter) => {
          ScrollTrigger.create({
            trigger: chapter,
            start: "top 55%",
            end: "bottom 55%",
            onToggle: ({ isActive }) => isActive && show(chapter.dataset.chapter),
          });
        });
      });

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const runs = gsap.utils.toArray<SVGPathElement>("[data-run]");
        gsap.from("[data-hero]", { y: 24, opacity: 0, duration: 0.7, ease: EASE, stagger: 0.07 });
        gsap.from(runs.slice(0, RUNS_ON_ARRIVAL), {
          drawSVG: "0%",
          duration: 1.8,
          ease: "power2.out",
          stagger: 0.35,
          delay: 0.2,
        });
        // The rest of the city lights up as the reader scrolls: one run after another, tied to the scroll.
        gsap.from(runs.slice(RUNS_ON_ARRIVAL), {
          drawSVG: "0%",
          ease: "none",
          stagger: 0.5,
          scrollTrigger: { trigger: "[data-hero-section]", start: "top top", end: "bottom 35%", scrub: 0.6 },
        });
        gsap.to("[data-hero-map]", {
          yPercent: 8,
          scale: 1.06,
          ease: "none",
          scrollTrigger: { trigger: "[data-hero-section]", start: "top top", end: "bottom top", scrub: true },
        });

        ScrollTrigger.batch("[data-reveal]", {
          start: "top 88%",
          once: true,
          onEnter: (blocks) =>
            gsap.to(blocks, { y: 0, opacity: 1, duration: 0.7, ease: EASE, stagger: 0.08, overwrite: true }),
        });
        gsap.set("[data-reveal]", { y: 28, opacity: 0 });
      });
    },
    { scope },
  );
}
