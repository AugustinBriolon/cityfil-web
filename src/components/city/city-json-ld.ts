import { SITE_URL } from "@/lib/site-url";
import type { CityPageData } from "@/server/cities/public-city-pages";

import { CITIES_PATH, cityPath, departmentPath, type CityCopy } from "./city-copy";

/** The page as schema.org: the place, its street figures as a dataset, the FAQ and the breadcrumb. */
export function cityJsonLd({ city }: CityPageData, copy: CityCopy) {
  const url = `${SITE_URL}${cityPath(city.slug)}`;
  const crumbs = [
    { name: "Cityfil", url: `${SITE_URL}/fr` },
    { name: "Courir", url: `${SITE_URL}${CITIES_PATH}` },
    ...(city.department
      ? [{ name: city.department.name, url: `${SITE_URL}${departmentPath(city.department.slug)}` }]
      : []),
    { name: city.name, url },
  ];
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
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map(({ name, url: item }, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name,
          item,
        })),
      },
    ],
  };
}
