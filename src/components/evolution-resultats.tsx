type Jour = { date: string; secondes: number };
type Tentative = { faiteLe: string; stanine: number };

const dateParis = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const semaineCourte = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });

function dateCleParis(date: Date) {
  return dateParis.format(date);
}

function dureeLisible(secondes: number) {
  const minutes = Math.round(secondes / 60);
  const heures = Math.floor(minutes / 60);
  const reste = minutes % 60;
  return heures ? `${heures} h${reste ? ` ${String(reste).padStart(2, "0")}` : ""}` : `${minutes} min`;
}

export function EvolutionResultats({ jours, tentatives }: { jours: Jour[]; tentatives: Tentative[] }) {
  const aujourdHui = dateCleParis(new Date()).split("-").map(Number);
  const lundiActuel = new Date(Date.UTC(aujourdHui[0], aujourdHui[1] - 1, aujourdHui[2], 12));
  lundiActuel.setUTCDate(lundiActuel.getUTCDate() - ((lundiActuel.getUTCDay() + 6) % 7));
  const lundiInitial = new Date(lundiActuel);
  lundiInitial.setUTCDate(lundiInitial.getUTCDate() - 7 * 7);

  const semaines = Array.from({ length: 8 }, (_, index) => {
    const debut = new Date(lundiInitial);
    debut.setUTCDate(debut.getUTCDate() + index * 7);
    return { debut, secondes: 0, stanines: [] as number[] };
  });
  const indexSemaine = (cleDate: string) => {
    const date = new Date(`${cleDate}T12:00:00Z`);
    const lundi = new Date(date);
    lundi.setUTCDate(lundi.getUTCDate() - ((lundi.getUTCDay() + 6) % 7));
    return Math.floor((lundi.getTime() - lundiInitial.getTime()) / (7 * 24 * 60 * 60 * 1000));
  };

  for (const jour of jours) {
    const index = indexSemaine(jour.date);
    if (index >= 0 && index < semaines.length) semaines[index].secondes += jour.secondes;
  }
  for (const tentative of tentatives) {
    const index = indexSemaine(dateCleParis(new Date(tentative.faiteLe)));
    if (index >= 0 && index < semaines.length) semaines[index].stanines.push(tentative.stanine);
  }

  const totalSecondes = semaines.reduce((somme, semaine) => somme + semaine.secondes, 0);
  const derniersStanines = [...semaines].reverse().find((semaine) => semaine.stanines.length)?.stanines ?? [];
  const moyenneRecente = derniersStanines.length
    ? derniersStanines.reduce((somme, valeur) => somme + valeur, 0) / derniersStanines.length
    : null;
  const maximumMinutes = Math.max(30, Math.ceil(Math.max(...semaines.map((semaine) => semaine.secondes / 60), 0) / 30) * 30);
  const graphique = { gauche: 38, haut: 18, largeur: 624, hauteur: 136 };
  const espacement = graphique.largeur / semaines.length;
  const pointStanine = (index: number) => {
    const moyenne = semaines[index].stanines.length
      ? semaines[index].stanines.reduce((somme, valeur) => somme + valeur, 0) / semaines[index].stanines.length
      : null;
    if (moyenne === null) return null;
    return {
      x: graphique.gauche + espacement * (index + 0.5),
      y: graphique.haut + ((9 - moyenne) / 8) * graphique.hauteur,
      moyenne,
    };
  };

  return (
    <section aria-labelledby="evolution-resultats-titre" className="flex flex-col gap-4 rounded-xl border border-filet bg-carte p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="evolution-resultats-titre" className="font-serif text-2xl font-medium">Ton rythme et ta progression</h2>
          <p className="mt-1 text-sm text-doux">Vue rapide des 8 dernières semaines</p>
        </div>
        <div className="flex gap-5">
          <div>
            <p className="text-xs text-doux">Temps estimé sur Pilotest</p>
            <p className="font-mono text-xl font-semibold">{dureeLisible(totalSecondes)}</p>
          </div>
          {moyenneRecente !== null ? (
            <div>
              <p className="text-xs text-doux">Stanine moyen récent</p>
              <p className="font-mono text-xl font-semibold">{moyenneRecente.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}<span className="text-sm text-doux">/9</span></p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="overflow-x-auto">
        <svg data-resultat-courbe="" role="img" aria-labelledby="evolution-svg-titre evolution-svg-description" viewBox="0 0 700 205" className="block min-w-[36rem] w-full">
          <title id="evolution-svg-titre">Temps estimé sur Pilotest et évolution des Stanines</title>
          <desc id="evolution-svg-description">Les barres représentent le temps estimé chaque semaine. La ligne représente la moyenne des Stanines des résultats importés.</desc>
          {[0, 0.5, 1].map((fraction) => {
            const y = graphique.haut + graphique.hauteur * fraction;
            return <g key={fraction}>
              <line x1={graphique.gauche} x2={graphique.gauche + graphique.largeur} y1={y} y2={y} stroke="var(--filet)" strokeDasharray={fraction ? "3 5" : undefined} />
              <text x={graphique.gauche - 8} y={y + 4} textAnchor="end" fill="var(--doux)" fontSize="10">{Math.round(maximumMinutes * (1 - fraction))}m</text>
            </g>;
          })}
          {semaines.map((semaine, index) => {
            const minutes = semaine.secondes / 60;
            const barreH = minutes ? Math.max(3, (minutes / maximumMinutes) * graphique.hauteur) : 0;
            const x = graphique.gauche + espacement * (index + 0.5);
            const dateLabel = semaineCourte.format(semaine.debut);
            return <g key={dateLabel}>
              <rect x={x - 17} y={graphique.haut + graphique.hauteur - barreH} width="34" height={barreH} rx="8" fill="var(--bleu)" opacity="0.24">
                <title>{dateLabel} : {dureeLisible(semaine.secondes)} estimées</title>
              </rect>
              <text x={x} y={graphique.haut + graphique.hauteur + 22} textAnchor="middle" fill="var(--doux)" fontSize="10">{dateLabel}</text>
            </g>;
          })}
          {semaines.slice(0, -1).map((_, index) => {
            const debut = pointStanine(index);
            const fin = pointStanine(index + 1);
            return debut && fin ? <line key={index} x1={debut.x} y1={debut.y} x2={fin.x} y2={fin.y} stroke="var(--ocre)" strokeWidth="3" strokeLinecap="round" /> : null;
          })}
          {semaines.map((_, index) => {
            const point = pointStanine(index);
            return point ? <circle key={index} cx={point.x} cy={point.y} r="4.5" fill="var(--ocre)" stroke="var(--carte)" strokeWidth="2">
              <title>{semaineCourte.format(semaines[index].debut)} : Stanine moyen {point.moyenne.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}</title>
            </circle> : null;
          })}
        </svg>
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-doux">
        <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="size-3 rounded-sm bg-bleu/30" />Temps estimé sur Pilotest</span>
        <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="h-0.5 w-4 bg-ocre" />Moyenne des Stanines importées</span>
      </div>
      <p className="text-xs leading-5 text-doux">Le temps est estimé à partir des exercices importés ; les Stanines moyennes peuvent refléter des épreuves différentes selon les semaines.</p>
    </section>
  );
}
