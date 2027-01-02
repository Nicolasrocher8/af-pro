import type { Metadata } from "next";
import { chargerStats } from "@/lib/stats/donnees";
import { getUtilisateur } from "@/lib/supabase/server";
import { DashboardResultats } from "./dashboard";
import type { AnalyseEnregistree } from "./analyse";

export const metadata: Metadata = { title: "Mes résultats" };

export default async function Resultats() {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return <DashboardResultats stats={null} imports={[]} derniereAnalyse={null} />;

  const [stats, imports, analyse] = await Promise.all([
    chargerStats(),
    supabase
      .from("imports")
      .select("id, fichier_nom, lignes_lues, nouvelles, deja_importees, rejetees, identiques_dans_fichier, rejets, created_at")
      .order("created_at", { ascending: false })
      .limit(30),
    supabase
      .from("analyses")
      .select("created_at, tentatives, bilan, priorites")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return (
    <DashboardResultats
      stats={stats}
      imports={(imports.data ?? []) as { id: string; fichier_nom: string; lignes_lues: number; nouvelles: number; deja_importees: number; rejetees: number; identiques_dans_fichier: number; rejets: unknown; created_at: string }[]}
      derniereAnalyse={(analyse.data as AnalyseEnregistree | null) ?? null}
      premierExportManquant={!imports.error && (imports.data ?? []).length === 0}
    />
  );
}
