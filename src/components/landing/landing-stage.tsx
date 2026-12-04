"use client";

import { useRef, type ReactNode } from "react";

import { useLandingMotion } from "./use-landing-motion";

/** The home page's root: the element its motion is scoped to. The content itself is rendered on the server. */
export function LandingStage({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useLandingMotion(root);
  return (
    <div ref={root} className="relative min-h-dvh bg-space">
      {children}
    </div>
  );
}
