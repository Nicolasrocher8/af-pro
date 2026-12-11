import Link from "next/link";
import { blocs, type Segment } from "@/lib/contenus/texte";

function Segments({ liste }: { liste: Segment[] }) {
  return liste.map((s, i) => {
    if (s.type === "gras") return <strong key={i} className="font-semibold">{s.texte}</strong>;
    if (s.type === "code") {
      return (
        <code key={i} className="rounded bg-surligneur px-1 py-0.5 font-mono text-[0.9em] break-all">
          {s.texte}
        </code>
      );
    }
    if (s.type === "lien") {
      return s.url.startsWith("/") ? (
        <Link key={i} href={s.url} className="text-vert underline underline-offset-2">
          {s.texte}
        </Link>
      ) : (
        <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" className="text-vert underline underline-offset-2">
          {s.texte}
        </a>
      );
    }
    return s.texte;
  });
}

/** Affiche le texte d'une fiche (syntaxe légère, aucun HTML interprété). */
export function TexteRiche({ corps }: { corps: string }) {
  return (
    <div className="flex max-w-prose flex-col gap-4 text-base leading-7">
      {blocs(corps).map((b, i) => {
        if (b.type === "titre") {
          return b.niveau === 2 ? (
            <h2 key={i} className="mt-4 font-serif text-2xl font-medium">
              <Segments liste={b.segments} />
            </h2>
          ) : (
            <h3 key={i} className="mt-2 font-serif text-xl font-medium">
              <Segments liste={b.segments} />
            </h3>
          );
        }
        if (b.type === "encadre") {
          return (
            <p key={i} className="rounded bg-surligneur px-4 py-3 text-sm leading-6">
              <Segments liste={b.segments} />
            </p>
          );
        }
        if (b.type === "liste") {
          const Balise = b.ordonnee ? "ol" : "ul";
          return (
            <Balise key={i} className={`flex flex-col gap-1.5 pl-5 ${b.ordonnee ? "list-decimal" : "list-disc"}`}>
              {b.elements.map((e, j) => (
                <li key={j}>
                  <Segments liste={e} />
                </li>
              ))}
            </Balise>
          );
        }
        return (
          <p key={i}>
            <Segments liste={b.segments} />
          </p>
        );
      })}
    </div>
  );
}
