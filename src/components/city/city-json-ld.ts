import { SITE_URL } from "@/lib/site-url";
import type { CityListing, CityPageData } from "@/server/cities/public-city-pages";

import { CITIES_PATH, cityPath, departmentPath, type CityCopy } from "./city-copy";

type Crumb = { name: string; url: string };

/** Cityfil › Courir › département › city: the trail every city and route page starts with. */
export function cityCrumbs(city: CityListing): Crumb[] {
  return [
    { name: "Cityfil", url: `${SITE_URL}/fr` },
    { name: "Courir", url: `${SITE_URL}${CITIES_PATH}` },
    ...(city.department
      ? [{ name: city.department.name, url: `${SITE_URL}${departmentPath(city.department.slug)}` }]
      : []),
    { name: city.name, url: `${SITE_URL}${cityPath(city.slug)}` },
  ];
}

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(({ name, url }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: url,
    })),
  };
}

/** The page as schema.org: the place, its street figures as a dataset, the FAQ and the breadcrumb. */
export function cityJsonLd({ city, guide }: CityPageData, copy: CityCopy) {
  const url = `${SITE_URL}${cityPath(city.slug)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: copy.title,
        description: copy.metaDescription,
        inLanguage: "fr",
        dateModified: city.updatedAt,
        about: { "@id": `${url}#ville` },
        ...(guide ? { author: { "@type": "Person", name: guide.author } } : {}),
      },
      {
        "@type": "City",
        "@id": `${url}#ville`,
        name: city.name,
        ...(city.department ? { containedInPlace: { "@type": "AdministrativeArea", name: city.department.name } } : {}),
        ...(city.inseeCode
          ? { identifier: { "@type": "PropertyValue", propertyID: "INSEE", value: city.inseeCode } }
          : {}),
      },
      {
        "@type": "Dataset",
        name: copy.factsCaption,
        description: copy.lead,
        url,
        dateModified: city.updatedAt,
        license: "https://opendatacommons.org/licenses/odbl/1-0/",
        isBasedOn: "https://www.openstreetmap.org",
        creator: { "@type": "Organization", name: "Cityfil", url: SITE_URL },
        spatialCoverage: { "@id": `${url}#ville` },
        variableMeasured: copy.facts.map(({ label, value }) => ({ "@type": "PropertyValue", name: label, value })),
      },
      {
        "@type": "FAQPage",
        mainEntity: copy.faq.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
      breadcrumbJsonLd(cityCrumbs(city)),
    ],
  };
}
