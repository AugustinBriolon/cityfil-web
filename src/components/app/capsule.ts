import { cn } from "@/lib/utils";

/** The phone's large rounded action: ember for the one thing to do, quiet for the alternative. */
export function capsuleClassName(tone: "ember" | "quiet" = "ember", className?: string): string {
  return cn(
    "inline-flex min-h-[3.375rem] items-center justify-center gap-2 rounded-full px-6 text-base font-semibold",
    "transition-[background-color,opacity,scale] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring",
    "motion-safe:active:not-disabled:scale-[0.96] disabled:opacity-50",
    tone === "ember"
      ? "bg-ember text-white can-hover:hover:bg-ember/90"
      : "bg-white/[0.08] text-foreground can-hover:hover:bg-white/[0.14]",
    className,
  );
}
