import Image from "next/image";
import type { ReactNode } from "react";

import { AppStoreButton } from "@/components/brand/app-store-button";
import { StravaConnectButton } from "@/components/brand/strava-connect-button";
import { FadeInItem, FadeInStagger } from "@/components/motion/fade-in-stagger";

export type SignInCardProps = {
  signInAction: () => Promise<void>;
  /** Notices shown above the buttons (account deleted, sign-in error). */
  notice?: ReactNode;
  /** The link that opens the privacy summary. */
  privacy: ReactNode;
};

// The map's own colors, in the order a runner meets them: what is theirs, what is left, the way through it.
const LEGEND = [
  { color: "bg-ember", label: "Streets you've run" },
  { color: "bg-gold", label: "Streets still to take" },
  { color: "bg-route", label: "A route through them, on iPhone" },
] as const;

/**
 * The sign-in drawer, laid out like the phone's: the brand, one sentence, the map's legend, then the two doors.
 * Both buttons keep their brands' own size (237 × 48) and sit centered, so neither looks lost in the card.
 */
export function SignInCard({ signInAction, notice, privacy }: SignInCardProps) {
  return (
    <FadeInStagger className="glass-panel pointer-events-auto flex max-h-[calc(100dvh-1rem)] scroll-fade flex-col gap-6 overflow-y-auto rounded-[1.625rem] px-6 pt-[1.625rem] pb-6 max-sm:rounded-b-2xl">
      <FadeInItem className="flex items-center gap-3">
        <Image
          src="/brand/cityfil/app-icon.svg"
          alt=""
          width={56}
          height={56}
          className="size-14 rounded-[22.5%]"
          priority
        />
        <div className="flex flex-col gap-0.5">
          <h1 className="text-2xl leading-tight font-bold tracking-tight">Cityfil</h1>
          <p className="text-sm text-muted-foreground">Conquer your city, street by street.</p>
        </div>
      </FadeInItem>

      <FadeInItem>
        <p className="text-base leading-relaxed text-pretty">
          Every run turns into streets you own. Connect Strava to see how much of each city is already yours.
        </p>
      </FadeInItem>

      <FadeInItem>
        <ul aria-label="On your map" className="flex flex-col gap-2.5 rounded-[1.375rem] bg-white/[0.07] p-4">
          {LEGEND.map(({ color, label }) => (
            <li key={label} className="flex items-center gap-3 text-sm">
              <span aria-hidden="true" className={`h-1.5 w-7 shrink-0 rounded-full ${color}`} />
              {label}
            </li>
          ))}
        </ul>
      </FadeInItem>

      <FadeInItem className="flex flex-col items-center gap-3">
        {notice}
        <form action={signInAction}>
          <StravaConnectButton />
        </form>
        <AppStoreButton />
      </FadeInItem>

      <FadeInItem>
        <p className="text-center text-xs leading-relaxed text-pretty text-muted-foreground">
          No account to create. Cityfil reads your Strava runs here and never posts. {privacy}
        </p>
      </FadeInItem>
    </FadeInStagger>
  );
}
