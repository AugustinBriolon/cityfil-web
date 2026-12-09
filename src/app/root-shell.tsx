import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";

import { MotionProvider } from "@/components/motion/motion-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { IOS_APP_ID } from "@/lib/ios-app-store";
import { SITE_URL } from "@/lib/site-url";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const DESCRIPTION = "Cityfil shows every street you've run on one map and plans runs through the ones you haven't.";

// Matches --space so Safari Liquid Glass / status-bar tint samples the night sky, not a flat black strip.
const THEME_COLOR = "#0c0e18";

// Named here: with two root layouts, `app/opengraph-image.tsx` no longer reaches pages by file convention.
const SHARE_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: "Cityfil" };

export const rootViewport: Viewport = {
  themeColor: THEME_COLOR,
  width: "device-width",
  initialScale: 1,
  // viewport-fit=cover → paint under notch / home indicator; safe-area-inset-* keeps UI clear.
  viewportFit: "cover",
  colorScheme: "dark",
};

export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Cityfil",
  description: DESCRIPTION,
  // Safari's Smart App Banner: offers the iPhone app above the page.
  itunes: { appId: IOS_APP_ID },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Cityfil",
  },
  openGraph: {
    title: "Cityfil",
    description: DESCRIPTION,
    siteName: "Cityfil",
    type: "website",
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cityfil",
    description: DESCRIPTION,
    images: [SHARE_IMAGE],
  },
};

/** The `<html>` both root layouts share; only the document language differs (route groups `(en)` and `(fr)`). */
export function RootShell({ lang, children }: { lang: "en" | "fr"; children: ReactNode }) {
  return (
    // Browser extensions (e.g. LanguageTool) inject attributes on <html> before hydration.
    <html
      lang={lang}
      suppressHydrationWarning
      className={`dark ${geistSans.variable} ${geistMono.variable} h-dvh antialiased`}
    >
      <body className="min-h-dvh overscroll-none bg-space text-foreground">
        <MotionProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </MotionProvider>
        <Toaster theme="dark" position="top-center" />
      </body>
    </html>
  );
}
