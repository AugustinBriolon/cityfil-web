import type { Metadata } from "next";

import { CITIES_PATH } from "@/components/city/city-copy";
import { CityListPage, groupByDepartment } from "@/components/city/city-list-page";
import { listCityPages } from "@/server/cities/public-city-pages";

// Read at request time (the build has no database); the list itself is cached for a day.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Courir en ville : toutes les rues, ville par ville · Cityfil",
  description:
    "Les villes cartographiées par Cityfil : kilomètres de rues, nombre de rues et coureurs, pour chaque ville. Choisis la tienne et cours les rues qui te manquent.",
  alternates: { canonical: CITIES_PATH },
};

export default async function CitiesHubPage() {
  const cities = (await listCityPages()).filter((city) => city.indexable);
  return (
    <CityListPage
      title="Courir en ville, rue par rue"
      intro={`${cities.length} villes cartographiées, rue par rue, depuis OpenStreetMap. Choisis la tienne : combien de kilomètres de rues elle compte, combien de sorties pour toutes les courir, et qui court déjà.`}
      groups={groupByDepartment(cities)}
      back={{ href: "/fr", label: "Accueil" }}
    />
  );
}
