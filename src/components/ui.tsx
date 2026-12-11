import type { ComponentProps, ReactNode } from "react";
import { textes } from "@/i18n";

const t = textes();

/** Logo « Carnet » : balise de navigation hexagonale traversée par une route. */
export function Logo({ taille = 28, titre }: { taille?: number; titre?: string }) {
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 48 48"
      role={titre ? "img" : undefined}
      aria-label={titre}
      aria-hidden={titre ? undefined : true}
    >
      <path d="M24 4 L41 14 L41 34 L24 44 L7 34 L7 14 Z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="24" cy="24" r="4" className="fill-vert" />
      <path d="M2 38 L46 10" className="stroke-vert" strokeWidth="2.5" />
    </svg>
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
export function JaugeStanine({ valeur, libelle }: { valeur: number; libelle?: string }) {
  return (
    <span className="inline-flex items-center gap-2" role="img" aria-label={`Stanine ${libelle ?? valeur} sur 9`}>
      <span className="inline-flex gap-0.5" aria-hidden>
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className={`h-3.5 w-1.5 rounded-[1px] ${i < valeur ? (valeur >= 7 ? "bg-vert" : "bg-encre") : "bg-filet"}`} />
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

export function Fiabilite({ niveau, children }: { niveau: keyof typeof FIABILITE; children?: ReactNode }) {
  const f = FIABILITE[niveau];
  return (
    <p className={`border-l-2 pl-3 text-sm leading-5 ${f.couleur}`}>
      <span className="font-semibold">
        Fiabilité {niveau} · {f.nom}.
      </span>{" "}
      {children}
    </p>
  );
}

/** Espace pas encore construit : le dit clairement, sans fausse donnée. */
export function AVenir({ titre, phase, children }: { titre: string; phase: number; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h1 className="font-serif text-3xl font-medium leading-tight sm:text-4xl">{titre}</h1>
      <p className="text-xs font-semibold tracking-wider text-ocre uppercase">
        {t.aVenir.etiquette} · {t.aVenir.phase(phase)}
      </p>
      <div className="max-w-prose font-serif text-lg leading-7">{children}</div>
    </section>
  );
}
