export type LandingLocale = "en" | "fr";

export type LandingChapter = {
  id: string;
  /** Which app capture the pinned phone shows for this chapter (a file in `public/marketing/<locale>/`). */
  shot: string;
  shotAlt: string;
  eyebrow: string;
  title: string;
  body: string;
};

export type LandingCopy = {
  metaTitle: string;
  metaDescription: string;
  nav: { support: string; signIn: string; otherLocale: string };
  hero: { title: string; body: string; facts: string; mapAlt: string };
  legend: { covered: string; remaining: string; route: string };
  chapters: LandingChapter[];
  titles: { eyebrow: string; title: string; body: string; items: { name: string; body: string }[] };
  answers: { title: string; items: { question: string; answer: string }[] };
  closing: { title: string; body: string };
  footer: { support: string; privacy: string; web: string };
};

/**
 * The home page's words. French speaks to the runner as the app does ("tu"). The answers section takes the doubts
 * runners actually raise (another street app exists, nobody they know is on it, what Strava access is used for).
 */
export const landingCopy: Record<LandingLocale, LandingCopy> = {
  en: {
    metaTitle: "Cityfil · Every street you've run, on one map",
    metaDescription:
      "Connect Strava and Cityfil shows how much of each city you've already run, then plans a route through the streets you haven't.",
    nav: { support: "Support", signIn: "Sign in on the web", otherLocale: "Français" },
    hero: {
      title: "Every street you've run, on one map.",
      body: "Connect Strava and Cityfil turns years of runs into streets you own. Then it plans the run that takes the ones you're missing.",
      facts: "Free · iPhone · Compatible with Strava",
      mapAlt: "The streets of Montreuil, some lit in orange where a runner has been",
    },
    legend: { covered: "Streets you've run", remaining: "Streets still to take", route: "Your next route" },
    chapters: [
      {
        id: "cities",
        shot: "01-home",
        shotAlt: "Cityfil home: kilometres conquered and each city with its percentage",
        eyebrow: "Your cities",
        title: "Each city, as a percentage.",
        body: "Cityfil reads all your past Strava runs and finds every street they went through. Nothing to log twice: your first map is already years old.",
      },
      {
        id: "city",
        shot: "02-city",
        shotAlt: "A city with run streets in orange and remaining streets in gold",
        eyebrow: "Your map",
        title: "Orange is yours. Gold is left.",
        body: "Open a city and see exactly which streets you've run and which you haven't, down to the dead end you always skip.",
      },
      {
        id: "route",
        shot: "03-route",
        shotAlt: "A planned loop through unfinished streets",
        eyebrow: "Your next run",
        title: "A route through the streets you're missing.",
        body: "Pick a distance. Cityfil links unrun streets into one loop that starts where you stand, and tells you when a single run can finish the city.",
      },
      {
        id: "draw",
        shot: "08-draw",
        shotAlt: "A route drawn by hand on the map, snapped to the streets",
        eyebrow: "Or yours",
        title: "Or draw your own with a finger.",
        body: "Trace the run you have in mind. It snaps to the streets, shows its length and what it adds to your city, and you go.",
      },
      {
        id: "handoff",
        shot: "03-route",
        shotAlt: "A saved route opened on the phone, ready to run",
        eyebrow: "Web to phone",
        title: "Plan at your desk. Run it from your pocket.",
        body: "Plan a route on the web, on a screen where you can see the whole city. Save it: it is waiting on your iPhone, with voice directions, even with the screen locked.",
      },
      {
        id: "rivals",
        shot: "05-podium",
        shotAlt: "A city podium with three runners and their share of the streets",
        eyebrow: "Rivals",
        title: "Every city has a podium.",
        body: "See where you stand among the runners of the same streets, and invite the friend who always beats you on segments. New scoreboard.",
      },
    ],
    titles: {
      eyebrow: "Three titles a city",
      title: "Finish first. Finish short. Or hold it.",
      body: "Finishing a city is not the end of it.",
      items: [
        { name: "Founder", body: "The first runner to run every street. Nobody can take it after that." },
        { name: "Conqueror", body: "Finished the city in the fewest kilometres." },
        { name: "Keeper", body: "Ran the most of the city this month. It starts over each month." },
      ],
    },
    answers: {
      title: "Before you ask",
      items: [
        {
          question: "I already track my streets elsewhere.",
          answer:
            "Then your Strava history gives you the same map here in a few minutes. What Cityfil adds is the run itself: the route through what is left, spoken turn by turn, and runners to beat.",
        },
        {
          question: "Nobody I know is on Cityfil.",
          answer:
            "Your city's board already has runners on it, and one invite link makes a friend your rival there. Many cities still have no Founder.",
        },
        {
          question: "What does Cityfil do with my Strava account?",
          answer:
            "On the web it only reads your runs. The iPhone app can also send a run you recorded with it to Strava, when you end it. It never posts anything else.",
        },
        {
          question: "Who sees me?",
          answer:
            "On leaderboards you are an anonymous runner until you choose a public profile. You can leave rankings entirely, and delete your account and data at any time.",
        },
      ],
    },
    closing: {
      title: "See how much of your city is already yours.",
      body: "It takes a Strava account and about two minutes.",
    },
    footer: { support: "Support", privacy: "Privacy", web: "Web app" },
  },
  fr: {
    metaTitle: "Cityfil · Toutes les rues que tu as courues, sur une carte",
    metaDescription:
      "Connecte Strava : Cityfil te montre la part de chaque ville que tu as déjà courue, puis trace un parcours par les rues qui te manquent.",
    nav: { support: "Aide", signIn: "Connexion web", otherLocale: "English" },
    hero: {
      title: "Toutes les rues que tu as courues, sur une seule carte.",
      body: "Connecte Strava : Cityfil transforme des années de sorties en rues qui t'appartiennent. Puis il trace la sortie qui prend celles qui te manquent.",
      facts: "Gratuit · iPhone · Compatible avec Strava",
      mapAlt: "Les rues de Montreuil, certaines allumées en orange là où un coureur est passé",
    },
    legend: { covered: "Rues courues", remaining: "Rues à prendre", route: "Ton prochain parcours" },
    chapters: [
      {
        id: "cities",
        shot: "01-home",
        shotAlt: "Accueil de Cityfil : kilomètres conquis et chaque ville avec son pourcentage",
        eyebrow: "Tes villes",
        title: "Chaque ville, en pourcentage.",
        body: "Cityfil reprend toutes tes anciennes courses Strava et retrouve chaque rue où elles sont passées. Rien à saisir deux fois : ta première carte a déjà des années.",
      },
      {
        id: "city",
        shot: "02-city",
        shotAlt: "Une ville avec les rues courues en orange et les rues restantes en doré",
        eyebrow: "Ta carte",
        title: "L'orange est à toi. Le doré reste à prendre.",
        body: "Ouvre une ville et vois exactement quelles rues tu as courues et lesquelles il te reste, jusqu'à l'impasse que tu évites toujours.",
      },
      {
        id: "route",
        shot: "03-route",
        shotAlt: "Une boucle tracée par des rues pas encore courues",
        eyebrow: "Ta prochaine sortie",
        title: "Un parcours par les rues qui te manquent.",
        body: "Choisis une distance. Cityfil relie des rues jamais courues en une boucle qui part de là où tu es, et te dit quand une seule sortie suffit à finir la ville.",
      },
      {
        id: "draw",
        shot: "08-draw",
        shotAlt: "Un parcours dessiné à la main sur la carte, recalé sur les rues",
        eyebrow: "Ou le tien",
        title: "Ou dessine le tien au doigt sur la carte.",
        body: "Trace la sortie que tu as en tête. Elle se cale sur les rues, affiche sa longueur et ce qu'elle ajoute à ta ville, et tu pars.",
      },
      {
        id: "handoff",
        shot: "03-route",
        shotAlt: "Un parcours enregistré ouvert sur le téléphone, prêt à être couru",
        eyebrow: "Du web au téléphone",
        title: "Prépare ta sortie au bureau. Cours-la depuis ta poche.",
        body: "Trace un parcours sur le web, sur un écran où tu vois toute la ville. Enregistre-le : il t'attend sur ton iPhone, guidé à la voix, même téléphone verrouillé.",
      },
      {
        id: "rivals",
        shot: "05-podium",
        shotAlt: "Le podium d'une ville avec trois coureurs et leur part des rues",
        eyebrow: "Rivaux",
        title: "Chaque ville a son podium.",
        body: "Vois ta place parmi ceux qui courent les mêmes rues, et invite l'ami qui te bat toujours sur les segments. Nouveau classement.",
      },
    ],
    titles: {
      eyebrow: "Trois titres par ville",
      title: "Finis le premier. Finis court. Ou tiens-la.",
      body: "Finir une ville n'est pas la fin.",
      items: [
        { name: "Fondateur", body: "Le premier à courir toutes les rues. Personne ne peut le reprendre ensuite." },
        { name: "Conquérant", body: "A fini la ville avec le moins de kilomètres." },
        { name: "Gardien", body: "A le plus couru la ville ce mois-ci. Tout repart chaque mois." },
      ],
    },
    answers: {
      title: "Avant que tu demandes",
      items: [
        {
          question: "Je suis déjà mes rues ailleurs.",
          answer:
            "Alors ton historique Strava te donne la même carte ici en quelques minutes. Ce que Cityfil ajoute, c'est la sortie elle-même : le parcours par ce qui reste, annoncé virage par virage, et des coureurs à battre.",
        },
        {
          question: "Personne que je connais n'est sur Cityfil.",
          answer:
            "Le classement de ta ville a déjà des coureurs, et un lien d'invitation suffit à faire d'un ami ton rival. Beaucoup de villes n'ont pas encore de Fondateur.",
        },
        {
          question: "Que fait Cityfil de mon compte Strava ?",
          answer:
            "Sur le web, il lit seulement tes courses. L'app iPhone peut aussi envoyer sur Strava une course enregistrée avec elle, quand tu la termines. Elle ne publie rien d'autre.",
        },
        {
          question: "Qui me voit ?",
          answer:
            "Dans les classements, tu es un coureur anonyme tant que tu ne choisis pas un profil public. Tu peux quitter les classements, et supprimer ton compte et tes données à tout moment.",
        },
      ],
    },
    closing: {
      title: "Vois quelle part de ta ville est déjà à toi.",
      body: "Il te faut un compte Strava et environ deux minutes.",
    },
    footer: { support: "Aide", privacy: "Confidentialité", web: "App web" },
  },
};
