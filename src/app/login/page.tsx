import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CityfilLogo } from "@/components/brand/cityfil-logo";
import { AccountDeletedNotice } from "@/components/login/account-deleted-notice";
import { LoginGlobe } from "@/components/login/login-globe";
import { PrivacyTrigger } from "@/components/login/privacy-trigger";
import { SignInCard } from "@/components/login/sign-in-card";
import { SignInError } from "@/components/login/sign-in-error";
import { getSignInErrorMessage } from "@/lib/sign-in-error-message";
import { getCurrentUser } from "@/server/session";

import { signInWithStrava } from "./actions";

export const metadata: Metadata = {
  title: "Sign in · Cityfil",
  description: "See every street you've run on one map. Connect Strava to start.",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await getCurrentUser()) redirect("/globe");
  const { error, deleted } = await searchParams;
  const errorMessage = getSignInErrorMessage(error);

  return (
    <main className="starfield relative h-dvh overflow-hidden">
      <section
        aria-label="Planet preview"
        className="absolute inset-0 max-sm:-translate-y-[22dvh] sm:left-[12rem] lg:left-[20rem]"
      >
        <LoginGlobe />
      </section>

      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-4 px-4 pt-[max(1rem,env(safe-area-inset-top,0px))] pb-4 sm:px-6 sm:pt-[max(1.5rem,env(safe-area-inset-top,0px))] sm:pb-6">
        <CityfilLogo className="pointer-events-auto text-base" />
        <p className="eyebrow text-muted-foreground">48.8566° N · 2.3522° E</p>
      </header>

      {/* The phone's drawer: along the bottom on a phone, docked at the leading edge on a wide screen. */}
      <div className="pointer-events-none absolute inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom,0px))] sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-6 sm:w-[23.4375rem] sm:-translate-y-1/2 lg:left-10">
        <SignInCard
          signInAction={signInWithStrava}
          privacy={<PrivacyTrigger />}
          notice={
            <>
              {deleted === "1" && <AccountDeletedNotice />}
              {errorMessage && <SignInError message={errorMessage} />}
            </>
          }
        />
      </div>
    </main>
  );
}
