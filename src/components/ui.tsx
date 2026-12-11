import type { ComponentProps, ReactNode } from "react";

/** Logo « Carnet » : balise de navigation hexagonale traversée par une route. */
export function Logo({ taille = 28, titre }: { taille?: number; titre?: string }) {
  // Deux versions dessinées par Nicolas : la claire en mode clair, la sombre en mode sombre (voir globals.css).
  const commun = { width: taille, height: taille, "aria-hidden": titre ? undefined : true } as const;
  return (
    <span className="inline-flex shrink-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logos/logo-clair.png" alt={titre ?? ""} className="logo-clair rounded-[22%]" {...commun} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logos/logo-sombre.png" alt="" className="logo-sombre rounded-[22%]" {...commun} />
    </span>
  );
}

type BoutonProps = ComponentProps<"button"> & { variante?: "plein" | "contour" };

export function Bouton({ variante = "plein", className = "", ...props }: BoutonProps) {
  const style =
    variante === "plein"
      ? "bg-encre text-sur-encre hover:opacity-90"
      : "border border-encre text-encre hover:bg-surligneur";
  return (
    <button
      className={`min-h-11 rounded-full px-5 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${style} ${className}`}
      {...props}
    />
  );
}

export function Champ({ label, aide, id, ...props }: ComponentProps<"input"> & { label: string; aide?: string; id: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm text-doux">
        {label}
      </label>
      <input
        id={id}
        className="min-h-11 border-0 border-b border-encre bg-transparent px-0 py-2 text-base text-encre outline-none placeholder:text-doux focus:border-vert"
        {...props}
      />
      {aide ? <p className="text-xs text-doux">{aide}</p> : null}
    </div>
  );
}

export function Message({ type = "info", children }: { type?: "info" | "erreur"; children: ReactNode }) {
  return (
    <p
      role={type === "erreur" ? "alert" : "status"}
      className={
        type === "erreur"
          ? "border-l-2 border-erreur pl-3 text-sm leading-5 text-erreur"
          : "rounded bg-surligneur px-3 py-2.5 text-sm leading-5"
      }
    >
      {children}
    </p>
  );
}

/** Jauge Stanine (reprise de la direction Instrument) : 9 cases, valeur Pilotest affichée telle quelle. */
// Chaque case prend la couleur de sa classe : 1 à 3, 4 à 6, 7 à 9.
const CLASSE_STANINE = [
  "bg-stanine-bas",
  "bg-stanine-bas",
  "bg-stanine-bas",
  "bg-stanine-moyen",
  "bg-stanine-moyen",
  "bg-stanine-moyen",
  "bg-stanine-haut",
  "bg-stanine-haut",
  "bg-stanine-haut",
];

export function JaugeStanine({ valeur, libelle }: { valeur: number; libelle?: string }) {
  return (
    <span className="inline-flex items-center gap-2" role="img" aria-label={`Stanine ${libelle ?? valeur} sur 9`}>
      <span className="inline-flex gap-0.5" aria-hidden>
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className={`h-3.5 w-1.5 rounded-[1px] ${i < valeur ? CLASSE_STANINE[i] : "bg-filet"}`} />
        ))}
      </span>
      <span className="font-mono text-sm font-semibold">{libelle ?? valeur}</span>
    </span>
  );
}

const FIABILITE = {
  N1: { nom: "Fait officiel ou documenté", couleur: "border-vert" },
  N2: { nom: "Témoignage direct de candidat", couleur: "border-ocre" },
  N3: { nom: "Consensus des communautés", couleur: "border-ocre" },
  N4: { nom: "Hypothèse ou interprétation", couleur: "border-filet" },
} as const;

/** Niveau de fiabilité en une pastille discrète (les sources et leurs dates sont listées en bas de la fiche). */
export function PastilleFiabilite({ niveau }: { niveau: keyof typeof FIABILITE }) {
  const f = FIABILITE[niveau];
  return (
    <span className={`self-start rounded-full border px-2.5 py-0.5 text-xs text-doux ${f.couleur}`}>
      {niveau} · {f.nom}
    </span>
  );
}

