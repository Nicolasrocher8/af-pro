import "server-only";

import { getUtilisateur } from "@/lib/supabase/server";
import { statsGlobales, statsParAptitude, statsParEpreuve, type Tentative } from "./calculs";
import { bilanAnglais } from "@/lib/anglais/donnees";
import { bilanQuiz, bilanTempsCoursPsy2 } from "@/lib/contenus/donnees";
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

  const [referentiel, aptitudes, culture, anglais, tempsCoursPsy2Secondes] = await Promise.all([
    supabase.from("epreuves").select("nom_pilotest, aptitude_id, phases"),
    supabase.from("aptitudes").select("id, nom").order("ordre"),
    bilanQuiz(),
    bilanAnglais(),
    bilanTempsCoursPsy2(),
  ]);
  const epreuves = statsParEpreuve(
    tentatives,
    (referentiel.data ?? []).map((r) => ({ epreuve: r.nom_pilotest, aptitudeId: r.aptitude_id })),
  );
  const parAptitude = statsParAptitude(epreuves, aptitudes.data ?? []);
  // Épreuves du référentiel rattachées à une aptitude encore jamais travaillée (pour le programme).
  const nomAptitude = new Map((aptitudes.data ?? []).map((a) => [a.id, a.nom]));
  const sansTentative = new Set(parAptitude.filter((a) => a.tentatives === 0 && a.id !== "non-classee").map((a) => a.id));
  const aDecouvrir = (referentiel.data ?? [])
    .filter((r) => r.aptitude_id && sansTentative.has(r.aptitude_id))
    .map((r) => ({ epreuve: r.nom_pilotest, aptitudeId: r.aptitude_id as string, aptitude: nomAptitude.get(r.aptitude_id) ?? "" }))
    .sort((a, b) => a.epreuve.localeCompare(b.epreuve));
  const global = statsGlobales(tentatives, epreuves);
  return {
    epreuves,
    aptitudes: parAptitude,
    global,
    indice: calculerIndice(epreuves, parAptitude, global, tentatives, new Date(), {
      culture,
      anglais,
      tempsCoursPsy2Secondes,
      phasesParEpreuve: Object.fromEntries((referentiel.data ?? []).map((r) => [r.nom_pilotest, r.phases ?? []])),
    }),
    culture,
    aDecouvrir,
  };
}
