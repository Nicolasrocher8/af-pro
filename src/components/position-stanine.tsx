const TRANCHES = [
  "Dans les 4 % les moins bien classés",
  "Dans les 4–11 % les moins bien classés",
  "Dans les 11–23 % les moins bien classés",
  "Dans les 23–40 % les moins bien classés",
  "Dans la moitié centrale (40–60e percentile)",
  "Dans les 23–40 % les mieux classés",
  "Dans les 11–23 % les mieux classés",
  "Dans les 4–11 % les mieux classés",
  "Dans les 0–4 % les mieux classés",
] as const;

const couleur = (stanine: number) => stanine <= 3
  ? { texte: "text-corail", actif: "bg-stanine-bas", inactif: "bg-stanine-bas/20" }
  : stanine <= 6
    ? { texte: "text-ocre", actif: "bg-stanine-moyen", inactif: "bg-stanine-moyen/25" }
    : { texte: "text-vert", actif: "bg-stanine-haut", inactif: "bg-stanine-haut/25" };

export function PositionStanine({ stanine, compact = false }: { stanine: number; compact?: boolean }) {
  if (!Number.isInteger(stanine) || stanine < 1 || stanine > 9) return null;
  const style = couleur(stanine);

  return (
    <section
      aria-label={`Position estimée : classe Stanine ${stanine}, ${TRANCHES[stanine - 1]}`}
      className={compact ? "rounded-lg bg-surligneur px-3 py-3" : "rounded-2xl border border-filet bg-carte p-4 sm:p-5"}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-[.12em] text-doux uppercase">Position estimée · dernière Stanine</p>
          <p className={`mt-1 text-sm font-bold sm:text-base ${style.texte}`}>{TRANCHES[stanine - 1]}</p>
        </div>
        <span className={`rounded-full bg-carte px-3 py-1 font-mono text-sm font-bold ${style.texte}`}>Classe {stanine} / 9</span>
      </div>
      <div className="mt-3 grid grid-cols-9 gap-1" role="img" aria-label={`Échelle de Stanine, classe ${stanine} sur 9`}>
        {Array.from({ length: 9 }, (_, index) => {
          const n = index + 1;
          const token = couleur(n);
          return <span key={n} className={`h-2.5 rounded-full ${n === stanine ? token.actif : token.inactif}`} />;
        })}
      </div>
      {!compact ? <p className="mt-3 text-xs leading-5 text-doux">Fourchette indicative correspondant aux tranches Stanine usuelles. Le fichier Pilotest ne fournit pas le rang brut ni le nombre de candidats : un classement exact ne peut pas être calculé ici.</p> : null}
    </section>
  );
}
