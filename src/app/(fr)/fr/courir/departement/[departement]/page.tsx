import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { departmentPath } from "@/components/city/city-copy";
import { ALL_CITIES, CityListPage } from "@/components/city/city-list-page";
import { departmentBySlug } from "@/lib/cities/departments";
import { listCityPages } from "@/server/cities/public-city-pages";

export const revalidate = 86400;

export async function generateStaticParams() {
  return [];
}

/** Indexed from this many city pages on: below that a département page is only a link list. */
const MIN_CITIES_TO_INDEX = 3;

async function load(slug: string) {
  const department = departmentBySlug(slug);
  if (!department) return null;
  const cities = (await listCityPages()).filter((city) => city.indexable && city.department?.code === department.code);
  return cities.length > 0 ? { department, cities } : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/fr/courir/departement/[departement]">): Promise<Metadata> {
  const loaded = await load((await params).departement);
  if (!loaded) return {};
  const { department, cities } = loaded;
  return {
    title: `${department.name} (${department.code}) : courir dans ${cities.length} villes · Cityfil`,
    description: `${department.name} (${department.code}) : les rues de ${cities.length} villes, ville par ville. Kilomètres de rues, nombre de rues et coureurs.`,
    alternates: { canonical: departmentPath(department.slug) },
    robots: cities.length >= MIN_CITIES_TO_INDEX ? undefined : { index: false, follow: true },
  };
}

export default async function DepartmentPage({ params }: PageProps<"/fr/courir/departement/[departement]">) {
  const loaded = await load((await params).departement);
  if (!loaded) notFound();
  const { department, cities } = loaded;
  return (
    <CityListPage
      title={`${department.name} : courir ville par ville`}
      intro={`Département ${department.code} : ${cities.length} villes cartographiées par Cityfil. Pour chacune : ses kilomètres de rues, combien de sorties pour toutes les courir, et qui court déjà.`}
      groups={[{ title: `Les villes (${department.code})`, cities }]}
      back={ALL_CITIES}
    />
  );
}
