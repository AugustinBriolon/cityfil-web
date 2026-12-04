import { ChevronLeft } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

/** The phone's navigation back control: a glass capsule naming where it goes. */
export function BackLink({ href, label, className }: { href: string; label: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "glass-panel inline-flex min-h-11 items-center gap-1 rounded-full pr-4 pl-2.5 text-sm font-semibold",
        "transition-[background-color,scale] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring",
        "motion-safe:active:scale-[0.96] can-hover:hover:bg-card/90",
        className,
      )}
    >
      <ChevronLeft className="size-5" strokeWidth={2.25} aria-hidden="true" />
      {label}
    </Link>
  );
}
