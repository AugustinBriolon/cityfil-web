"use client";

import Image, { type ImageLoader } from "next/image";

import type { LandingLocale } from "./landing-copy";

/** Two pre-made sizes: a phone at 2x or 3x needs the small one, a tall desktop screen at 2x the large one. */
const SMALL_WIDTH = 640;

// The files are already sized and compressed: re-encoding them would only blur the app's text, so the loader
// picks one of the two files instead of asking the image optimizer for a size.
const pickFile: ImageLoader = ({ src, width }) => (width <= SMALL_WIDTH ? src.replace(".webp", "-640.webp") : src);

/**
 * Apple's iPhone 17 Pro Max bezel (Cosmic Orange) around a real capture of the app's ready route, composed once
 * into one image per language: see ADR 0035 for how to rebuild it.
 */
export function IphoneShot({ locale }: { locale: LandingLocale }) {
  return (
    <Image
      src={`/marketing/${locale}/iphone-route.webp`}
      loader={pickFile}
      alt=""
      width={1100}
      height={2245}
      // Its height follows the free area: at most 44svh upright, the full height beside the words.
      sizes="(min-aspect-ratio: 4/3) 40vh, 22vh"
      className="relative h-full w-auto"
    />
  );
}
