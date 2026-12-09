import type { Metadata } from "next";

import { RANKINGS_PATH } from "@/components/city/city-copy";
import { CityRankingsPage } from "@/components/city/city-rankings-page";
import { loadCityRankings } from "@/server/cities/public-city-pages";

// Read at request time (the build has no database); the rankings themselves are cached for a day.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Classement des villes les plus courues de France · Cityfil",
  description:
    "Quelle part de ses rues les coureurs de chaque ville ont-ils déjà courue ? Classement recalculé chaque jour, plus grands réseaux de rues et villes qui comptent le plus de coureurs.",
  alternates: { canonical: RANKINGS_PATH },
};

export default async function CityRankingsRoute() {
  return <CityRankingsPage data={await loadCityRankings()} />;
}
