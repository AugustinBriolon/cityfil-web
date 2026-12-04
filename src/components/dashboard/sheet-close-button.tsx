import { X } from "lucide-react";

/** The round close control the phone's sheets use, shared by the globe's panels. */
export function SheetCloseButton({
  label,
  onClick,
  autoFocus,
}: {
  label: string;
  onClick: () => void;
  autoFocus?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      autoFocus={autoFocus}
      onClick={onClick}
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-muted-foreground transition-[color,background-color,scale] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96] can-hover:hover:bg-white/[0.14] can-hover:hover:text-foreground"
    >
      <X className="size-4" strokeWidth={2.5} aria-hidden="true" />
    </button>
  );
}
