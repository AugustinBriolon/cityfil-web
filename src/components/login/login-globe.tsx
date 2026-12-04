"use client";

import { motion } from "motion/react";
import { useCallback, useRef } from "react";

import { FitGlobeToContainer } from "@/components/globe/fit-globe-to-container";
import { GlobeSpin } from "@/components/globe/globe-spin";
import { OrbitArcs } from "@/components/globe/orbit-arcs";
import { RunGlobe } from "@/components/globe/run-globe";
import { showcaseArcs } from "@/components/globe/showcase-arcs";
import { formatFacingPoint } from "@/lib/globe/spin";

const START: [number, number] = [10, 28];

/**
 * The sign-in page's globe. The page does not scroll, so the wheel turns the globe instead; it can also be
 * dragged and thrown, or nudged with the arrow keys. The readout names the point facing the viewer as it turns.
 */
export function LoginGlobe() {
  const readout = useRef<HTMLParagraphElement>(null);
  // Written straight to the DOM: several updates a second must not re-render the map.
  const showFacing = useCallback((latitude: number, longitude: number) => {
    if (readout.current) readout.current.textContent = formatFacingPoint(latitude, longitude);
  }, []);

  return (
    <>
      <motion.div
        className="size-full"
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      >
        <RunGlobe interactive={false} initialCenter={START}>
          <FitGlobeToContainer />
          <OrbitArcs arcs={showcaseArcs} />
          <GlobeSpin onFacing={showFacing} />
        </RunGlobe>
      </motion.div>
      <p
        ref={readout}
        aria-hidden="true"
        className="eyebrow pointer-events-none fixed top-[max(1rem,env(safe-area-inset-top,0px))] right-4 text-muted-foreground tabular-nums sm:top-[max(1.5rem,env(safe-area-inset-top,0px))] sm:right-6"
      >
        {formatFacingPoint(START[1], START[0])}
      </p>
      <p className="eyebrow pointer-events-none fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom,0px))] text-muted-foreground/70 max-sm:hidden sm:right-6">
        Scroll to spin · Drag to turn
      </p>
    </>
  );
}
