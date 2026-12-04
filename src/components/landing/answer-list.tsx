"use client";

import { useId, useState } from "react";

import { cn } from "@/lib/utils";

export type Answer = { question: string; answer: string };

/**
 * Questions that open in place. The answer's row grows from 0fr to 1fr, so its height animates without being
 * measured and a click mid-way simply turns the transition around. Opening takes 300 ms with the app's reveal
 * curve; closing takes 200 ms: what goes makes room. The text fades in once there is room for it and fades out
 * first. Reduced motion keeps the fade and drops the growth. A closed answer stays in the page for search engines
 * but is inert: neither focusable nor read out.
 */
export function AnswerList({ items }: { items: Answer[] }) {
  const [open, setOpen] = useState<ReadonlySet<number>>(() => new Set());
  const baseId = useId();

  const toggle = (index: number) =>
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(index)) next.add(index);
      return next;
    });

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, index) => {
        const isOpen = open.has(index);
        const buttonId = `${baseId}-q${index}`;
        const panelId = `${baseId}-a${index}`;
        return (
          <div
            key={item.question}
            data-reveal
            className={cn(
              "rounded-[1.375rem] transition-[background-color] duration-200 ease-out",
              isOpen ? "bg-white/[0.1]" : "bg-white/[0.07] hover:bg-white/[0.09]",
            )}
          >
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(index)}
                className="flex w-full items-center justify-between gap-4 rounded-[1.375rem] px-5 py-4 text-left text-lg font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {item.question}
                {/* A plus that turns into a cross: one shape, rotated, so it can stop and reverse anywhere. */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative size-4 shrink-0 text-ember transition-[rotate] duration-300 ease-[var(--ease-out)] motion-reduce:transition-none",
                    isOpen && "rotate-45",
                  )}
                >
                  <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-current" />
                  <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 rounded-full bg-current" />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={cn(
                "grid transition-[grid-template-rows] motion-reduce:transition-none",
                isOpen
                  ? "grid-rows-[1fr] duration-300 ease-[var(--ease-out)]"
                  : "grid-rows-[0fr] duration-200 ease-out",
              )}
            >
              <div className="min-h-0 overflow-hidden" inert={!isOpen}>
                <p
                  className={cn(
                    "px-5 pb-5 leading-relaxed text-pretty text-muted-foreground transition-[opacity,translate]",
                    isOpen
                      ? "translate-y-0 opacity-100 delay-100 duration-300 ease-[var(--ease-out)]"
                      : "-translate-y-1 opacity-0 duration-150 ease-out motion-reduce:translate-y-0",
                  )}
                >
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
