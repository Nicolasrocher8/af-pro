import "server-only";

import { getUtilisateur } from "@/lib/supabase/server";
import { statsGlobales, statsParAptitude, statsParEpreuve, type Tentative } from "./calculs";
import { calculerIndice } from "./indice";

/** Charge les tentatives du candidat connecté (par paquets de 1 000) et calcule les trois niveaux. */
export async function chargerStats() {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return null;

  const tentatives: Tentative[] = [];
  for (let debut = 0; ; debut += 1000) {
    const { data, error } = await supabase
      .from("tentatives")
      .select("epreuve, score_pct, stanine, faite_le")
      .order("faite_le")
      .order("id")
      .range(debut, debut + 999);
    if (error) throw new Error(error.message);
    tentatives.push(...data.map((d) => ({ epreuve: d.epreuve, scorePct: d.score_pct, stanine: d.stanine, faiteLe: d.faite_le })));
    if (data.length < 1000) break;
  }

  const [referentiel, aptitudes] = await Promise.all([
    supabase.from("epreuves").select("nom_pilotest, aptitude_id"),
    supabase.from("aptitudes").select("id, nom").order("ordre"),
  ]);
  const epreuves = statsParEpreuve(
    tentatives,
    (referentiel.data ?? []).map((r) => ({ epreuve: r.nom_pilotest, aptitudeId: r.aptitude_id })),
  );
  const parAptitude = statsParAptitude(epreuves, aptitudes.data ?? []);
  const global = statsGlobales(tentatives, epreuves);
  return {
    epreuves,
    aptitudes: parAptitude,
    global,
    indice: calculerIndice(epreuves, parAptitude, global, tentatives),
  };
}
