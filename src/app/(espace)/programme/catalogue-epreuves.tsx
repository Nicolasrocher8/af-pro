import { lienPilotest } from "@/lib/programme/liens-pilotest";

const GROUPES = [
  { nom: "Numérique", symbole: "±", epreuves: ["Dominos", "Grilles de calculs", "Pair ou impair"] },
  { nom: "Psychomoteur", symbole: "⌘", epreuves: ["Psychomoteur psy0 AF cadet"] },
  { nom: "Attention", symbole: "◎", epreuves: ["Airways", "Formes et couleurs", "Memory 2 Back couleurs", "Pair ou impair", "Psychomoteur psy0 AF cadet"] },
  { nom: "Intellectuelle", symbole: "✳", epreuves: ["Airways", "Billes", "Dominos", "Formes glissées - II"] },
  { nom: "Spatiale", symbole: "⌖", epreuves: ["Billes", "Cubes 2D/3D - psy0 Air France", "Formes glissées - II", "Objets 3D", "Pair ou impair"] },
  { nom: "Connaissances aéronautiques", symbole: "✈", epreuves: ["Culture aéronautique psy0 cadets Air France"] },
  { nom: "Verbale", symbole: "▤", epreuves: ["Boîtes à mots"] },
  { nom: "Mémorisation", symbole: "▣", epreuves: ["Memory 2 Back couleurs"] },
  { nom: "Anglais", symbole: "◎", epreuves: ["Anglais présélection cadets Air France (VTest)"] },
] as const;

const RETIREES = [
  "Anglais présélection cadets Air France",
  "Empilements",
  "Formes glissées - I",
  "M2 Back numérique",
  "Mots en étoile",
  "Séries logiques",
  "Trouvez l’intrus @Air France",
  "Un mot sur deux",
] as const;

function PastilleEpreuve({ nom, retiree = false }: { nom: string; retiree?: boolean }) {
  const lien = lienPilotest(nom);
  return (
    <a
      href={lien.href}
      target="_blank"
      rel="noopener noreferrer"
      title={`${lien.action} : ${nom}`}
      className={`inline-flex min-h-10 items-center rounded-full border px-3.5 py-1.5 text-sm leading-5 transition-colors hover:border-bleu hover:bg-bleu/5 hover:text-bleu focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bleu ${retiree ? "border-filet text-doux" : "border-filet bg-carte text-encre"}`}
    >
      {nom}<span aria-hidden="true" className="ml-1.5 text-xs text-doux">↗</span>
    </a>
  );
}

export function CatalogueEpreuves() {
  return (
    <section id="catalogue-epreuves" className="scroll-mt-6 flex flex-col gap-5" aria-labelledby="titre-catalogue-epreuves">
      <header>
        <p className="text-xs font-bold tracking-[.14em] text-ocre uppercase">Catalogue Pilotest</p>
        <h2 id="titre-catalogue-epreuves" className="mt-1 font-serif text-2xl font-semibold sm:text-3xl">Tous les exercices de présélection</h2>
        <p className="mt-2 max-w-prose text-sm leading-6 text-doux">Retrouve les épreuves par aptitude. Chaque pastille ouvre sa page d’entraînement sur Pilotest ; une même épreuve peut apparaître dans plusieurs catégories.</p>
      </header>

      <div className="grid gap-x-7 gap-y-5 xl:grid-cols-2">
        {GROUPES.map((g) => (
          <section key={g.nom} className="min-w-0 border-l-[3px] border-cyan pl-4 sm:pl-5" aria-label={`${g.nom} : ${g.epreuves.length} exercice${g.epreuves.length === 1 ? "" : "s"}`}>
            <div className="mb-2.5 flex items-center gap-2.5">
              <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center text-xl leading-none text-doux">{g.symbole}</span>
              <h3 className="font-serif text-xl font-semibold">{g.nom}</h3>
              <span className="text-sm tabular-nums text-doux">{g.epreuves.length}</span>
            </div>
            <ul className="flex flex-wrap gap-2">
              {g.epreuves.map((nom) => <li key={`${g.nom}-${nom}`}><PastilleEpreuve nom={nom} /></li>)}
            </ul>
          </section>
        ))}
      </div>

      <section className="mt-2 border-l-[3px] border-filet pl-4 sm:pl-5" aria-labelledby="titre-epreuves-retirees">
        <div className="mb-2.5 flex items-center gap-2.5">
          <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center text-xl leading-none text-doux">—</span>
          <h3 id="titre-epreuves-retirees" className="font-serif text-xl font-semibold">Ces tests ne sont plus posés</h3>
          <span className="text-sm tabular-nums text-doux">{RETIREES.length}</span>
        </div>
        <p className="mb-3 text-sm leading-6 text-doux">Ils ont fait partie de la présélection par le passé. Ils restent accessibles à l’entraînement, mais sont séparés des épreuves actuellement répertoriées.</p>
        <ul className="flex flex-wrap gap-2">
          {RETIREES.map((nom) => <li key={nom}><PastilleEpreuve nom={nom} retiree /></li>)}
        </ul>
      </section>
      <p className="text-xs leading-5 text-doux">Le programme des sélections peut évoluer d’une session à l’autre. Cette liste est un repère d’entraînement et ne garantit pas les épreuves de la prochaine session.</p>
    </section>
  );
}
