/** Shared type for the long public pages (guide, comparison, cities): one place to restyle them. */
export const PROSE_LINK =
  "text-foreground underline underline-offset-4 outline-none hover:text-ember focus-visible:ring-2 focus-visible:ring-ring";
export const PROSE_SECTION_TITLE = "text-2xl font-semibold tracking-tight";
export const PROSE_BODY = "text-base leading-relaxed text-muted-foreground";
/** Press feedback: a small give under the finger, only when motion is welcome. */
export const PRESSABLE =
  "motion-safe:transition-[scale] motion-safe:duration-150 motion-safe:ease-out motion-safe:active:scale-[0.96]";
/** The page column, clear of the notch and home indicator. */
export const PROSE_MAIN =
  "mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-12 px-6 pt-[max(3rem,env(safe-area-inset-top,0px))] pb-[max(3rem,env(safe-area-inset-bottom,0px))] sm:pt-[max(4rem,env(safe-area-inset-top,0px))]";
