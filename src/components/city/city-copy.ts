import { ROUTE_KILOMETRES, routeSegment } from "@/lib/cities/city-routes";
import { formatLongDate, formatPercent } from "@/lib/format";
import type { CityPageData } from "@/server/cities/public-city-pages";
import { typesetFrench } from "@/lib/typography/french-spacing";

/** Root of the French city pages. */
export const CITIES_PATH = "/fr/courir";
/** The public loop generator. */
export const GENERATOR_PATH = "/fr/generateur-parcours";
/** Cities ranked, recomputed daily. */
export const RANKINGS_PATH = "/fr/courir/classement";

export const cityPath = (slug: string) => `${CITIES_PATH}/${slug}`;
export const departmentPath = (slug: string) => `${CITIES_PATH}/departement/${slug}`;

const wholeNumber = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** Kilometres in French: one decimal below 10 km ("7,4") or when `precise` (a loop's length), else whole ("1 531"). */
export function kilometres(meters: number, { precise = false } = {}): string {
  const km = meters / 1000;
  return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: precise || km < 10 ? 1 : 0 }).format(km);
}

export const count = (value: number) => wholeNumber.format(value);

/** The words a city page is built from: one function per sentence, so the page, its metadata and FAQ agree. */
export function cityCopy({ city, communityShare, runsToFinish }: CityPageData) {
  const km = kilometres(city.streetLengthMeters);
  const streets = count(city.streetCount);
  const runs = count(runsToFinish);
  const share = communityShare === null ? null : formatPercent(communityShare, "fr");
  const date = formatLongDate(city.updatedAt, "fr");
  const runners =
    city.runnerCount === 0
      ? "Aucun coureur"
      : `${count(city.runnerCount)} ${city.runnerCount > 1 ? "coureurs" : "coureur"}`;

  const sizeAnswer = `${city.name} compte ${km} km de rues praticables à pied, réparties sur ${streets} rues (OpenStreetMap, ${date}).`;
  const timeAnswer = `À raison d'une sortie de 10 km, il faut environ ${runs} sorties pour courir toutes les rues de ${city.name}. Une sortie qui ne passe que par des rues nouvelles avance plus vite : c'est ce que Cityfil trace pour toi.`;
  const communityAnswer =
    share === null
      ? `Aucun coureur Cityfil n'a encore couru à ${city.name} : toutes les rues sont à prendre.`
      : `${runners} Cityfil ${city.runnerCount > 1 ? "courent" : "court"} à ${city.name}. Ensemble, ils en ont déjà couru ${share} des rues.`;

  return typesetFrench({
    metaTitle: `Courir à ${city.name} : ${km} km de rues à découvrir · Cityfil`,
    metaDescription: `${city.name} : ${km} km de rues, ${streets} rues, environ ${runs} sorties de 10 km pour tout courir. Vois celles que tu as déjà courues et cours celles qui te manquent.`,
    // No preposition before a département: French says "en Gironde" but "dans les Hauts-de-Seine".
    eyebrow: city.department ? `${city.department.name} (${city.department.code})` : "Courir en ville",
    title: `Courir à ${city.name} : ${km} km de rues à découvrir`,
    lead: `${sizeAnswer} ${share === null ? "Personne n'y a encore couru avec Cityfil." : `Les coureurs Cityfil en ont déjà couru ${share}.`} Pour toutes les courir à raison de 10 km par sortie, compte environ ${runs} sorties.`,
    facts: [
      { label: "Rues", value: streets },
      { label: "Longueur des rues", value: `${km} km` },
      { label: "Coureurs Cityfil", value: count(city.runnerCount) },
      { label: "Déjà couru par la communauté", value: share ?? "—" },
      { label: "Sorties de 10 km pour tout courir", value: `≈ ${runs}` },
      { label: "Rues mises à jour le", value: date },
    ],
    factsCaption: `Les rues de ${city.name} en chiffres`,
    /** The title in two parts: the city first, its size underneath. */
    titleCity: `Courir à ${city.name}`,
    titleTail: `${km} km de rues à découvrir`,
    /** The four figures the page shows big; `facts` keeps the full set for crawlers. */
    stats: [
      { label: "km de rues", value: km },
      { label: "rues", value: streets },
      { label: "déjà courues par la communauté", value: share ?? "—" },
      { label: "sorties de 10 km pour tout courir", value: `≈ ${runs}` },
    ],
    statsFootnote: `${runners} Cityfil · rues mises à jour le ${date}`,
    mapTitle: `Les rues de ${city.name}`,
    guideTitle: `Où courir à ${city.name}`,
    guideByline: (author: string, updated: string) => `Par ${author}, mis à jour le ${formatLongDate(updated, "fr")}`,
    routesTitle: `Parcours running à ${city.name}`,
    routesBody: `Trois boucles prêtes à courir, par les rues de ${city.name}, avec leur fichier GPX pour ta montre.`,
    routes: ROUTE_KILOMETRES.map((distance) => ({
      label: `Boucle de ${distance} km`,
      href: `${cityPath(city.slug)}/${routeSegment(distance)}`,
    })),
    mapAlt: `Carte des ${streets} rues de ${city.name}, ${km} km au total`,
    streetsTitle: {
      neverRun: "Les plus longues rues que personne n'a encore courues",
      longest: `Les plus longues rues de ${city.name}`,
    },
    boardTitle: `Classement et titres de ${city.name}`,
    boardEmpty: `Personne n'est encore classé à ${city.name}. Le premier à courir toutes ses rues devient son Fondateur, pour toujours.`,
    titles: { founder: "Fondateur", conqueror: "Conquérant", keeper: "Gardien" },
    vacantTitle: "À prendre",
    anonymous: "Coureur anonyme",
    rankingCaption: `${runners} classé${city.runnerCount > 1 ? "s" : ""} à ${city.name}`,
    faqTitle: "Questions fréquentes",
    faq: [
      { question: `Combien de kilomètres de rues y a-t-il à ${city.name} ?`, answer: sizeAnswer },
      { question: `Combien de temps faut-il pour courir toutes les rues de ${city.name} ?`, answer: timeAnswer },
      { question: `Combien de coureurs courent à ${city.name} ?`, answer: communityAnswer },
      {
        question: `Où courir à ${city.name} ?`,
        answer: `Partout où il y a des rues que tu n'as jamais courues. Connecte Strava : Cityfil te montre les rues de ${city.name} que tu as déjà courues et trace une boucle de la distance que tu veux par celles qui te manquent.`,
      },
      {
        question: `Quel parcours de 10 km faire à ${city.name} ?`,
        answer: `Cityfil propose une boucle de 10 km à ${city.name}, ainsi que des boucles de 5 et 15 km, toutes par les rues de la ville et téléchargeables en GPX. Avec ton compte Strava, l'app en trace une par les rues que tu n'as pas encore courues.`,
      },
      {
        question: `Quelle appli pour suivre les rues courues à ${city.name} ?`,
        answer: `Cityfil, gratuit sur iPhone et sur le web, lit ton historique Strava et affiche le pourcentage de ${city.name} que tu as couru, rue par rue. D'autres outils existent, comme CityStrides ou Wandrer.`,
      },
    ],
    neighboursTitle: `Courir autour de ${city.name}`,
    departmentLink: city.department ? `Toutes les villes du département : ${city.department.name}` : null,
    allCities: "Toutes les villes",
    badgeTitle: "Intégrer le badge de la ville",
    badgeBody: "Pour un club, un blog ou une asso : colle ce code dans ta page, le badge se met à jour chaque jour.",
    badgeAlt: `Cityfil · ${city.name}`,
    ctaTitle: `Tes rues à ${city.name}`,
    ctaBody: `Connecte Strava pour voir les rues de ${city.name} que tu as déjà courues, puis cours celles qui te manquent.`,
    ctaWeb: "Ouvrir la carte sur le web",
    source: `Rues : © contributeurs OpenStreetMap (ODbL), mises à jour le ${date}. Une rue compte quand 85 % de chaque tronçon de 50 m est à moins de 20 m d'une de tes sorties.`,
    method: "Comment courir toutes les rues de sa ville",
  });
}

export type CityCopy = ReturnType<typeof cityCopy>;
