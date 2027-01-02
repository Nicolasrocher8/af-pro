import type { Metadata } from "next";
import Link from "next/link";
import { ProgressionTheme } from "@/components/progression-cours";
import { RechercheCours, type CoursCherche } from "./recherche-cours";
import { EXERCICES_PSY0 } from "@/lib/contenus/psy0-exercices";
import { EXERCICES_PSY1 } from "@/lib/contenus/psy1-exercices";
import { fichesDe } from "@/lib/contenus/donnees";
import { chargerStats } from "@/lib/stats/donnees";
import type { IndicePhase } from "@/lib/stats/indice";

export const metadata: Metadata = { title: "Cours" };

const COURS = [
  {
    href: "/cours/psy0",
    titre: "PSY0",
    texte: "Épreuves en ligne : comprendre les formats et s'organiser",
    categorie: "Épreuves en ligne",
    phase: "psy0",
    suivi: "psy0",
    image:
      "https://images.unsplash.com/photo-1713006616127-39b9c0ddaf26?auto=format&fit=crop&w=1600&q=80",
  },
  {
    href: "/cours/psy1",
    titre: "PSY1",
    texte: "Journée d'épreuves : déroulé et préparation",
    categorie: "Tests psychotechniques",
    phase: "psy1",
    suivi: "psy1",
    image:
      "https://images.unsplash.com/photo-1721646907778-ee40a69414ef?auto=format&fit=crop&w=1000&q=80",
  },
  {
    href: "/cours/psy2",
    titre: "PSY2",
    texte: "Entretien, inventaires de personnalité, épreuve de groupe",
    categorie: "Entretien et recrutement",
    phase: "psy2",
    suivi: "psy2",
    image: "/images/cours/psy2.png",
    imageAlt: "Deux pilotes en formation dans le cockpit d'un avion Air France",
  },
  {
    href: "/cours/culture",
    titre: "Culture aéronautique",
    texte: "Fiches sourcées pour mieux connaître le monde de l'aéronautique",
    categorie: "Le monde de l'aviation",
    suivi: "culture",
    image:
      "https://images.unsplash.com/photo-1741617804096-2359e67d49ae?auto=format&fit=crop&w=1000&q=80",
  },
  {
    href: "/cours/histoire-air-france",
    titre: "Air France : 90 ans et plus d'histoire",
    texte: "Des pionniers du Bourget au réseau mondial et aux avions qui ont marqué la compagnie",
    categorie: "Histoire de la compagnie",
    suivi: "histoire",
    image: "/images/cours/histoire-air-france.png",
    imageAlt: "Gros plan du nez d'un avion Air France",
  },
] as const;

function IndiceTheme({ phaseId, phases }: { phaseId: IndicePhase["id"]; phases: IndicePhase[] }) {
  const phase = phases.find((item) => item.id === phaseId);
  const valeur = phase?.valeur ?? null;
  const couleur = phaseId === "psy0" ? "var(--bleu)" : phaseId === "psy1" ? "var(--corail)" : "var(--ocre)";
  const rayon = 39;
  const circonference = 2 * Math.PI * rayon;
  const affiche = valeur === null ? 0 : Math.max(0, Math.min(100, valeur));

  return (
    <span className="flex items-center justify-between gap-3 rounded-xl bg-surligneur px-3 py-2.5">
      <span className="flex flex-col gap-1">
        <span className="text-xs font-semibold text-doux">Indice {phaseId.toUpperCase()}</span>
        <span className="text-[0.68rem] leading-4 text-doux">{phase ? `${phase.partMesuree}% des critères mesurés` : "Importe tes résultats pour commencer"}</span>
      </span>
      <svg viewBox="0 0 100 100" className="size-14 shrink-0" role="img" aria-label={`Indice ${phaseId.toUpperCase()} : ${valeur === null ? "pas encore mesuré" : `${valeur} sur 100`}`}>
        <circle cx="50" cy="50" r={rayon} fill="none" stroke="var(--filet)" strokeWidth="9" />
        {valeur === null ? null : <circle cx="50" cy="50" r={rayon} fill="none" stroke={couleur} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${circonference * affiche / 100} ${circonference}`} transform="rotate(-90 50 50)" />}
        <text x="50" y="48" textAnchor="middle" fill="var(--encre)" fontSize="22" fontWeight="700">{valeur ?? "—"}</text>
        <text x="50" y="64" textAnchor="middle" fill="var(--doux)" fontSize="9">{valeur === null ? "à mesurer" : "/ 100"}</text>
      </svg>
    </span>
  );
}

export default async function Cours() {
  const [psy0, ...autresCours] = COURS;
  const [stats, fichesPsy0, fichesPsy1, fichesPsy2, fichesCulture] = await Promise.all([
    chargerStats(),
    fichesDe("psy0"),
    fichesDe("psy1"),
    fichesDe("psy2"),
    fichesDe("culture"),
  ]);
  const phases = stats?.indice.phases ?? [];
  const totaux = {
    psy0: EXERCICES_PSY0.length,
    psy1: EXERCICES_PSY1.length,
    psy2: fichesPsy2.filter((fiche) => fiche.publie).length,
    culture: fichesCulture.filter((fiche) => fiche.publie).length,
    histoire: 1,
  };
  const depuisFiches = (fiches: typeof fichesPsy0, rubrique: string, theme?: "psy2" | "culture"): CoursCherche[] =>
    fiches
      .filter((fiche) => fiche.publie)
      .map((fiche) => ({ href: `/cours/fiche/${fiche.slug}`, titre: fiche.titre, resume: fiche.resume ?? "", rubrique, premium: fiche.premium, suivi: theme ? { theme, slug: fiche.slug } : undefined }));
  const catalogue: CoursCherche[] = [
    ...EXERCICES_PSY0.map((e): CoursCherche => ({ href: `/cours/psy0/exercices/${e.slug}`, titre: e.titre, resume: e.resume, rubrique: "PSY0", mots: e.famille, suivi: { theme: "psy0", slug: e.slug } })),
    ...depuisFiches(fichesPsy0, "PSY0"),
    ...EXERCICES_PSY1.map((e): CoursCherche => ({ href: `/cours/psy1/exercices/${e.slug}`, titre: e.titre, resume: e.resume, rubrique: "PSY1", mots: e.famille, suivi: { theme: "psy1", slug: e.slug } })),
    ...depuisFiches(fichesPsy1, "PSY1"),
    ...depuisFiches(fichesPsy2, "PSY2", "psy2"),
    ...depuisFiches(fichesCulture, "Culture aéronautique", "culture"),
    { href: "/cours/histoire-air-france", titre: "Air France : 90 ans et plus d'histoire", resume: "Des pionniers du Bourget au réseau mondial", rubrique: "Histoire", suivi: { theme: "histoire", slug: "histoire-air-france" } },
  ];

  return (
    <section className="flex flex-col gap-7 sm:gap-9">
      <div>
        <h1 className="font-serif text-3xl font-medium sm:text-4xl">Cours</h1>
        <p className="mt-2 max-w-prose text-sm leading-6 text-doux">
          Prépare chaque étape des sélections à ton rythme.
        </p>
      </div>

      <RechercheCours catalogue={catalogue} />

      <Link
        href={psy0.href}
        className="group flex flex-col overflow-hidden rounded-3xl bg-carte text-encre shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
      >
        <span className="relative block h-[19rem] overflow-hidden bg-bleu sm:h-[24rem]">
          <img
            src={psy0.image}
            alt="Un candidat prépare ses épreuves sur ordinateur"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            fetchPriority="high"
          />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#071936]/90 via-[#071936]/55 to-transparent" />
          <span className="absolute bottom-6 left-6 text-xs font-bold tracking-[.16em] text-white/90 uppercase sm:bottom-9 sm:left-9">{psy0.categorie}</span>
        </span>
        <span className="flex flex-col gap-3 p-4 sm:p-6">
          <IndiceTheme phaseId={psy0.phase} phases={phases} />
          <ProgressionTheme theme={psy0.suivi} total={totaux[psy0.suivi]} />
          <span className="font-serif text-3xl font-medium sm:text-4xl">{psy0.titre}</span>
          <span className="max-w-xl text-sm leading-6 text-doux sm:text-base">{psy0.texte}</span>
          <span className="mt-1 inline-flex items-center gap-2 text-sm font-bold text-bleu">
            Découvrir le cours <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
          </span>
        </span>
      </Link>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {autresCours.map((cours) => (
          <li key={cours.href}>
            <Link
              href={cours.href}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-filet bg-carte transition hover:-translate-y-1 hover:border-bleu hover:shadow-lg"
            >
              <span className="relative block aspect-[16/10] overflow-hidden bg-surligneur">
                <img
                  src={cours.image}
                  alt={"imageAlt" in cours ? cours.imageAlt : ""}
                  aria-hidden={"imageAlt" in cours ? undefined : true}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#071936]/60 to-transparent" />
                <span className="absolute bottom-4 left-5 text-xs font-bold tracking-[.14em] text-white uppercase">{cours.categorie}</span>
              </span>
              <span className="flex flex-1 flex-col gap-2 p-5">
                {"phase" in cours ? <IndiceTheme phaseId={cours.phase} phases={phases} /> : null}
                <ProgressionTheme theme={cours.suivi} total={totaux[cours.suivi]} />
                <span className="font-serif text-2xl font-medium text-encre">{cours.titre}</span>
                <span className="text-sm leading-6 text-doux">{cours.texte}</span>
                <span className="mt-3 text-sm font-bold text-bleu group-hover:underline">Découvrir le cours →</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
