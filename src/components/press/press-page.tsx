import Link from "next/link";

import { BackLink } from "@/components/app/back-link";
import { JsonLd } from "@/components/app/json-ld";
import { PROSE_BODY, PROSE_LINK, PROSE_MAIN, PROSE_SECTION_TITLE } from "@/components/app/prose";
import { CityfilLogo } from "@/components/brand/cityfil-logo";
import { FounderQuote } from "@/components/brand/founder-quote";
import { CITIES_PATH, count, RANKINGS_PATH } from "@/components/city/city-copy";
import { PRIVACY_CONTACT_EMAIL } from "@/components/privacy/privacy-policy";
import { cityFiguresDate, cityStreetKilometersList } from "@/lib/city-figures";
import { IOS_APP_STORE_URL } from "@/lib/ios-app-store";
import { SITE_URL } from "@/lib/site-url";
import { typesetFrench } from "@/lib/typography/french-spacing";

export const PRESS_PATH = "/fr/presse";

/** Facts a journalist can quote as they are: each one checked, the dated ones dated. */
const FACTS = typesetFrench([
  "Cityfil est une application gratuite de course à pied, sur iPhone et sur le web.",
  "Elle lit l’historique Strava d’un coureur et affiche, ville par ville, le pourcentage des rues qu’il a courues.",
  "Elle trace une boucle de la distance choisie par les rues qu’il n’a jamais courues, et annonce les virages à voix haute sur iPhone.",
  "Chaque ville a son classement et trois titres : Fondateur, Conquérant et Gardien.",
  "Les rues viennent d’OpenStreetMap ; une rue compte quand 85 % de chaque tronçon de 50 m passe à moins de 20 m d’une sortie.",
  "Cityfil est né à Paris en 2026, sans financement extérieur.",
  "Limites : pas d’app Android (l’app web fonctionne sur Android, sans guidage vocal), et un compte Strava est nécessaire.",
]);

/** What a journalist or a blogger needs to write about Cityfil without asking. Props only. */
export function PressPage({ cityCount }: { cityCount: number }) {
  return (
    <main className={PROSE_MAIN}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Cityfil",
          url: SITE_URL,
          logo: `${SITE_URL}/brand/cityfil/app-icon.svg`,
          foundingDate: "2026",
          foundingLocation: { "@type": "Place", name: "Paris, France" },
          founder: { "@type": "Person", name: "Augustin" },
          email: PRIVACY_CONTACT_EMAIL,
          sameAs: [IOS_APP_STORE_URL],
        }}
      />
      <header className="flex items-center justify-between gap-4">
        <CityfilLogo className="text-base" />
        <BackLink href="/fr" label="Accueil" />
      </header>
      <div className="flex flex-col gap-3">
        <p className="eyebrow text-ember">Presse</p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance">Cityfil pour la presse</h1>
        <p className={PROSE_BODY}>
          Tout ce qu’il faut pour parler de Cityfil&nbsp;: les faits, les chiffres, une citation, les visuels et un
          contact. Tout peut être repris tel quel.
        </p>
      </div>

      <section aria-labelledby="en-bref" className="flex flex-col gap-3">
        <h2 id="en-bref" className={PROSE_SECTION_TITLE}>
          Cityfil en bref
        </h2>
        <ul className={`${PROSE_BODY} flex list-disc flex-col gap-2 pl-6`}>
          {FACTS.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="chiffres" className="flex flex-col gap-3">
        <h2 id="chiffres" className={PROSE_SECTION_TITLE}>
          Chiffres
        </h2>
        <p className={PROSE_BODY}>
          {count(cityCount)} villes ont une page sur Cityfil aujourd’hui (
          <Link href={CITIES_PATH} className={PROSE_LINK}>
            liste
          </Link>
          ). Longueur des rues au {cityFiguresDate("fr")} : {cityStreetKilometersList("fr")}. Le{" "}
          <Link href={RANKINGS_PATH} className={PROSE_LINK}>
            classement des villes les plus courues
          </Link>{" "}
          est recalculé chaque jour&nbsp;; ses chiffres peuvent être repris en citant Cityfil et OpenStreetMap.
        </p>
      </section>

      <section aria-labelledby="citation" className="flex flex-col gap-3">
        <h2 id="citation" className={PROSE_SECTION_TITLE}>
          Citation
        </h2>
        <FounderQuote locale="fr" className="text-lg" />
      </section>

      <section aria-labelledby="visuels" className="flex flex-col gap-3">
        <h2 id="visuels" className={PROSE_SECTION_TITLE}>
          Visuels
        </h2>
        <ul className={`${PROSE_BODY} flex list-disc flex-col gap-2 pl-6`}>
          <li>
            <a href="/brand/cityfil/app-icon.svg" download className={PROSE_LINK}>
              Logo (icône de l’app, SVG)
            </a>
          </li>
          <li>
            <a href="/marketing/fr/iphone-route.webp" download className={PROSE_LINK}>
              Capture iPhone&nbsp;: une boucle par les rues jamais courues
            </a>
          </li>
          <li>
            <a href={IOS_APP_STORE_URL} className={PROSE_LINK}>
              Fiche App Store, avec toutes les captures
            </a>
          </li>
        </ul>
      </section>

      <section aria-labelledby="contact" className="flex flex-col gap-3">
        <h2 id="contact" className={PROSE_SECTION_TITLE}>
          Contact
        </h2>
        <p className={PROSE_BODY}>
          Augustin, fondateur :{" "}
          <a href={`mailto:${PRIVACY_CONTACT_EMAIL}`} className={PROSE_LINK}>
            {PRIVACY_CONTACT_EMAIL}
          </a>
          . Réponse sous 48 heures.
        </p>
      </section>
    </main>
  );
}
