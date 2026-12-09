"use client";

import { useFormStatus } from "react-dom";

import { capsuleClassName } from "@/components/app/capsule";
import { cn } from "@/lib/utils";

/**
 * Submit button for a Strava authorization form; shows progress while redirecting to Strava.
 * Cityfil's own capsule, as on iOS: Strava's guidelines only bind apps that choose its button asset, whose square
 * corners can't be rounded to match ours (ADR 0043). Same 237 x 48 as the App Store badge so the two stack evenly.
 */
export function StravaConnectButton({ className }: { className?: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={cn(
        capsuleClassName("ember", "h-12 min-h-12 w-[237px]"),
        "disabled:animate-pulse disabled:cursor-progress",
        className,
      )}
    >
      {pending ? "Connecting to Strava…" : "Connect with Strava"}
    </button>
  );
}
