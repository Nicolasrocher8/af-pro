"use client";

import { useOptimistic, useTransition } from "react";
import type { Seance } from "@/lib/programme/programme";
import { cocherSeance } from "./actions";

const jourLong = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

function quand(jour: string | null, aujourdhui: string) {
  if (!jour) return "Facultative cette semaine";
  if (jour === aujourdhui) return "Aujourd'hui";
  const t = jourLong.format(new Date(`${jour}T12:00:00Z`));
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function Seances({ semaine, seances, aujourdhui }: { semaine: string; seances: Seance[]; aujourdhui: string }) {
  const [, demarrer] = useTransition();
  const [affichees, basculer] = useOptimistic(seances, (etat, numero: number) =>
    etat.map((s) => (s.numero === numero ? { ...s, faite: !s.faite } : s)),
  );

  return (
    <ol className="flex flex-col gap-3">
      {affichees.map((s) => (
        <li
          key={s.numero}
          className={`flex flex-col gap-3 rounded-lg border p-4 ${s.faite ? "border-filet bg-papier" : "border-filet bg-carte"}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-xs font-semibold tracking-wider text-ocre uppercase">{s.faite ? "Faite cette semaine" : quand(s.jour, aujourdhui)}</span>
              <span className="font-serif text-lg">
                Séance {s.numero} · {s.minutes} min
              </span>
            </div>
            <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-5 accent-[var(--vert)]"
                checked={s.faite}
                onChange={() =>
                  demarrer(async () => {
                    basculer(s.numero);
                    await cocherSeance(semaine, s.numero, !s.faite);
                  })
                }
              />
              Faite
            </label>
          </div>
          {s.epreuves.length ? (
            <ul className="flex flex-col gap-1.5">
              {s.epreuves.map((e) => (
                <li key={e.nom} className="flex flex-col">
                  <span className={`text-sm ${s.faite ? "text-doux" : "font-semibold"}`}>{e.nom}</span>
                  <span className="text-xs text-doux">{e.pourquoi}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-doux">Choisis librement les épreuves que tu veux travailler.</p>
          )}
        </li>
      ))}
    </ol>
  );
}
