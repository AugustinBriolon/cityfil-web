import { Navigation, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";

/**
 * An iPhone drawn in markup, with a see-through screen: whatever sits behind it (the map) is its display.
 * Radii are concentric: the frame's corner is the screen's plus the bezel, the sheet's is the screen's minus its
 * inset. Sized by its height; everything else follows from the 9:19.5 screen.
 */
export function PhoneMockup({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative aspect-[9/19.5] ${className}`}>
      {/* Side buttons: action and volume on the left, power on the right. */}
      <span className="absolute top-[17%] -left-[1.1%] h-[4%] w-[1.2%] rounded-l-sm bg-[#3a3c42]" />
      <span className="absolute top-[24.5%] -left-[1.1%] h-[7.5%] w-[1.2%] rounded-l-sm bg-[#3a3c42]" />
      <span className="absolute top-[33.5%] -left-[1.1%] h-[7.5%] w-[1.2%] rounded-l-sm bg-[#3a3c42]" />
      <span className="absolute top-[28%] -right-[1.1%] h-[11.5%] w-[1.2%] rounded-r-sm bg-[#3a3c42]" />

      {/* Titanium band, then the black bezel, both drawn as borders so the screen stays see-through. The band's
          bright top edge is the light catching the metal. */}
      <div className="absolute inset-0 rounded-[13.5%/6.2%] border-[0.2rem] border-[#4b4e56] border-t-[#9296a0] border-b-[#2a2c31] shadow-[0_0_0_200vmax_rgb(7_8_15/0.86),0_30px_60px_-12px_rgb(0_0_0/0.7)]">
        <div className="size-full rounded-[12.6%/5.8%] border-[0.55rem] border-black sm:border-[0.7rem]">
          <div className="relative size-full overflow-hidden rounded-[10%/4.6%]">
            {/* Status bar: the time Apple always shows, signal, Wi-Fi, battery. */}
            <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/55 to-transparent px-[9%] pt-[5%] pb-[6%] text-[0.7rem] font-semibold text-white sm:text-sm">
              <span className="tabular-nums">9:41</span>
              <span className="flex items-center gap-1.5">
                <svg viewBox="0 0 18 12" className="h-2.5 w-auto fill-current sm:h-3">
                  <rect x="0" y="8" width="3" height="4" rx="0.7" />
                  <rect x="5" y="5.5" width="3" height="6.5" rx="0.7" />
                  <rect x="10" y="3" width="3" height="9" rx="0.7" />
                  <rect x="15" y="0" width="3" height="12" rx="0.7" />
                </svg>
                <svg
                  viewBox="0 0 16 12"
                  className="h-2.5 w-auto fill-none stroke-current sm:h-3"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                >
                  <path d="M1.5 4.2a9.5 9.5 0 0 1 13 0" />
                  <path d="M4.2 7a5.6 5.6 0 0 1 7.6 0" />
                  <circle cx="8" cy="10" r="1" className="fill-current stroke-none" />
                </svg>
                <svg viewBox="0 0 27 12" className="h-2.5 w-auto sm:h-3">
                  <rect
                    x="0.5"
                    y="0.5"
                    width="23"
                    height="11"
                    rx="3.2"
                    className="fill-none stroke-current opacity-40"
                  />
                  <rect x="2" y="2" width="20" height="8" rx="2" className="fill-current" />
                  <path d="M25 4v4c.8-.3 1.500-1.100 1.500-2S25.800 4.300 25 4Z" className="fill-current opacity-45" />
                </svg>
              </span>
            </div>
            {/* Dynamic Island, with the camera's glint. */}
            <span className="absolute top-[2.2%] left-1/2 flex h-[3.6%] w-[31%] -translate-x-1/2 items-center justify-end rounded-full bg-black pr-[4%]">
              <span className="size-[18%] rounded-full bg-[#1b1f3a] ring-1 ring-white/5" />
            </span>
            {children}
            {/* Home indicator. */}
            <span className="absolute bottom-[1.1%] left-1/2 h-1 w-[35%] -translate-x-1/2 rounded-full bg-white/85" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** The app's ready-route sheet, as the phone shows a route about to be run: its length, what it adds, and Go. */
export function ReadyRouteSheet({
  label,
  distance,
  meta,
  go,
}: {
  label: string;
  distance: string;
  meta: string;
  go: string;
}) {
  return (
    <div className="absolute inset-x-[3%] bottom-[2.8%] flex flex-col gap-2 rounded-[1.7rem] border-t border-white/15 bg-[oklch(0.3_0.03_250/0.72)] px-4 pt-3 pb-4 backdrop-blur-xl sm:gap-3 sm:rounded-[2rem] sm:px-5 sm:pt-4 sm:pb-6">
      <span className="mx-auto h-1 w-9 rounded-full bg-white/30" />
      <p className="text-xs text-white/60 sm:text-sm">{label}</p>
      <p className="text-3xl leading-none font-extrabold tracking-tight text-white tabular-nums sm:text-5xl">
        {distance}
      </p>
      <p className="text-[0.7rem] text-white/60 tabular-nums sm:text-sm">{meta}</p>
      <div className="mt-1 flex items-center gap-2 sm:gap-3">
        <span className="flex min-h-10 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#ff9d5c] to-ember text-sm font-semibold text-white sm:min-h-[3.375rem] sm:text-base">
          <Navigation className="size-4" aria-hidden="true" />
          {go}
        </span>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white sm:size-[3.375rem]">
          <RefreshCw className="size-4 sm:size-5" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}
