"use client";

import dynamic from "next/dynamic";

/**
 * The sign-in globe, loaded once the page is up. It is decoration, drawn on a canvas that has nothing to show
 * before its map library runs: the sign-in card, its links and its buttons never wait for that library (280 kB).
 */
export const LazyLoginGlobe = dynamic(() => import("./login-globe").then((module) => module.LoginGlobe), {
  ssr: false,
});
