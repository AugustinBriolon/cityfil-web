import { cn } from "@/lib/utils";

export type SegmentOption<T extends string> = { value: T; label: string };

/** Two-to-four option switch with radio semantics; the selected pill moves without animation (frequent action). */
export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
  stretch,
}: {
  label: string;
  value: T;
  options: readonly SegmentOption<T>[];
  onChange: (value: T) => void;
  disabled?: boolean;
  /** Fill the width, each option taking an equal share. */
  stretch?: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-busy={disabled}
      className={cn("gap-1 rounded-full bg-white/[0.08] p-1", stretch ? "flex" : "inline-flex")}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => !selected && onChange(option.value)}
            className={cn(
              "min-h-9 rounded-full px-4 text-sm font-semibold transition-[color,background-color,scale] duration-150 ease-out outline-none",
              "focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 motion-safe:active:not-disabled:scale-[0.96]",
              stretch && "flex-1",
              selected ? "bg-ember text-white" : "text-muted-foreground can-hover:hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
