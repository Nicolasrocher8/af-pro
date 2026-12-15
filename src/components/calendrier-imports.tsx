type ImportRecent = { created_at: string };

const paris = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const dateComplete = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "full",
  timeStyle: "short",
  timeZone: "Europe/Paris",
});
const jour = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "long" });
const joursSemaine = ["L", "M", "M", "J", "V", "S", "D"];

function cle(date: Date) {
  const morceaux = Object.fromEntries(paris.formatToParts(date).map((part) => [part.type, part.value]));
  return `${morceaux.year}-${morceaux.month}-${morceaux.day}`;
}

export function CalendrierImports({ imports }: { imports: ImportRecent[] }) {
  const maintenant = new Date();
  const aujourdhui = cle(maintenant);
  const [annee, mois, jourMois] = aujourdhui.split("-").map(Number);
  const midi = new Date(Date.UTC(annee, mois - 1, jourMois, 12));
  const decalageLundi = (midi.getUTCDay() + 6) % 7;
  const lundiSemaineCourante = new Date(midi);
  lundiSemaineCourante.setUTCDate(midi.getUTCDate() - decalageLundi);
  const debut = new Date(lundiSemaineCourante);
  debut.setUTCDate(debut.getUTCDate() - 28);

  const parJour = new Map<string, number>();
  for (const imp of imports) {
    const date = cle(new Date(imp.created_at));
    parJour.set(date, (parJour.get(date) ?? 0) + 1);
  }

  const cellules = Array.from({ length: 35 }, (_, i) => {
    const date = new Date(debut);
    date.setUTCDate(debut.getUTCDate() + i);
    const cleJour = cle(date);
    return { date, cle: cleJour, nombre: parJour.get(cleJour) ?? 0, futur: cleJour > aujourdhui };
  });

  const dernier = imports[0] ?? null;
  const joursDepuis = dernier ? Math.max(0, Math.floor((maintenant.getTime() - new Date(dernier.created_at).getTime()) / 86400000)) : null;
  const ancien = joursDepuis !== null && joursDepuis >= 14;

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-filet bg-carte p-4 sm:p-5" aria-labelledby="titre-calendrier-imports">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="titre-calendrier-imports" className="font-serif text-lg font-semibold">Derniers imports</h2>
          <p className="mt-1 text-xs text-doux">Jours où tu as importé un fichier, sur les 5 dernières semaines.</p>
        </div>
        {dernier ? (
          <div className={`rounded-full px-3 py-1.5 text-xs font-bold ${ancien ? "bg-corail/15 text-erreur" : "bg-vert/10 text-vert"}`}>
            {ancien ? "Import à actualiser" : "Import récent"}
          </div>
        ) : null}
      </div>
      {dernier ? (
        <div className="rounded-lg bg-surligneur px-3 py-2.5">
          <p className="text-xs font-semibold tracking-wide text-doux uppercase">Dernier import</p>
          <p className="mt-0.5 text-sm font-bold">{dateComplete.format(new Date(dernier.created_at))}</p>
          <p className={`mt-0.5 text-xs ${ancien ? "font-semibold text-erreur" : "text-doux"}`}>
            {joursDepuis === 0 ? "Fait aujourd’hui" : `Il y a ${joursDepuis} jour${joursDepuis === 1 ? "" : "s"}`}
            {ancien ? " · pense à exporter tes derniers résultats." : " · réimporte si tu as fait de nouveaux tests depuis."}
          </p>
        </div>
      ) : (
        <p className="rounded-lg bg-surligneur px-3 py-2.5 text-sm">Aucun import pour l&apos;instant. Importe ton premier CSV pour démarrer le suivi.</p>
      )}
      <div className="grid grid-cols-7 gap-1" role="group" aria-label="Calendrier des imports sur cinq semaines">
        {joursSemaine.map((nom, i) => <span key={`${nom}-${i}`} className="pb-1 text-center text-[0.65rem] font-semibold text-doux">{nom}</span>)}
        {cellules.map(({ date, cle: cleJour, nombre, futur }) => (
          <span
            key={cleJour}
            aria-label={`${dateComplete.format(date)}${nombre ? ` · ${nombre} import${nombre > 1 ? "s" : ""}` : " · aucun import"}`}
            title={`${jour.format(date)}${nombre ? ` · ${nombre} import${nombre > 1 ? "s" : ""}` : " · aucun import"}`}
            className={`grid aspect-square place-items-center rounded-md text-[0.68rem] ${futur ? "text-doux/35" : nombre ? "bg-vert font-bold text-white" : "bg-surligneur text-doux"}`}
          >
            {date.getUTCDate()}
          </span>
        ))}
      </div>
      <p className="text-[0.7rem] text-doux">Jour coloré = au moins un import</p>
    </section>
  );
}
