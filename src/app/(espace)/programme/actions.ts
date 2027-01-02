"use server";

import { revalidatePath } from "next/cache";
import { depuisChampParis } from "@/lib/programme/echeances";
import { DUREES_SEANCE, jourParis, lundiDe } from "@/lib/programme/programme";
import { trouverSessionPsy0 } from "@/lib/programme/sessions-psy0";
import { getUtilisateur } from "@/lib/supabase/server";

export type EtatFormulaire = { erreur?: string; info?: string };

const ERREUR = "Enregistrement impossible pour le moment. Réessaie dans un instant.";

export async function cocherSeance(semaine: string, numero: number, faite: boolean): Promise<boolean> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user || !/^\d{4}-\d{2}-\d{2}$/.test(semaine) || !(numero >= 1 && numero <= 7)) return false;
  const { error } = faite
    ? await supabase.from("seances_faites").upsert({ semaine, numero }, { onConflict: "user_id,semaine,numero", ignoreDuplicates: true })
    : await supabase.from("seances_faites").delete().eq("semaine", semaine).eq("numero", numero);
  if (error) console.error("cocherSeance", { code: error.code, message: error.message });
  revalidatePath("/programme");
  revalidatePath("/");
  return !error;
}

export async function deplacerSeance(semaine: string, numero: number, jour: string): Promise<boolean> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user || !(numero >= 1 && numero <= 7)) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(semaine) || !/^\d{4}-\d{2}-\d{2}$/.test(jour)) return false;
  const dateSemaine = new Date(`${semaine}T12:00:00Z`);
  const dateCible = new Date(`${jour}T12:00:00Z`);
  if (
    Number.isNaN(dateSemaine.getTime()) ||
    Number.isNaN(dateCible.getTime()) ||
    dateSemaine.toISOString().slice(0, 10) !== semaine ||
    dateCible.toISOString().slice(0, 10) !== jour ||
    dateSemaine.getUTCDay() !== 1
  ) return false;
  const ecart = (dateCible.getTime() - dateSemaine.getTime()) / 86_400_000;
  const aujourdhui = jourParis(new Date());
  if (!Number.isInteger(ecart) || ecart < 0 || ecart > 6 || semaine !== lundiDe(aujourdhui) || jour < aujourdhui) return false;

  const [profil, faite] = await Promise.all([
    supabase.from("profiles").select("seances_par_semaine").eq("id", user.id).maybeSingle(),
    supabase.from("seances_faites").select("numero").eq("semaine", semaine).eq("numero", numero).maybeSingle(),
  ]);
  if (profil.error || !profil.data || numero > profil.data.seances_par_semaine || faite.error || faite.data) return false;

  const { error } = await supabase
    .from("seances_planifiees")
    .upsert({ semaine, numero, jour }, { onConflict: "user_id,semaine,numero" });
  if (error) {
    console.error("deplacerSeance", { code: error.code, message: error.message });
    return false;
  }
  revalidatePath("/programme");
  revalidatePath("/");
  return true;
}

export async function enregistrerReglages(_: EtatFormulaire, f: FormData): Promise<EtatFormulaire> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { erreur: ERREUR };
  const seances = Number(f.get("seances"));
  const minutes = Number(f.get("minutes"));
  if (!(seances >= 1 && seances <= 7) || !DUREES_SEANCE.includes(minutes as (typeof DUREES_SEANCE)[number])) {
    return { erreur: "Choisis de 1 à 7 séances et une durée de 10 à 50 minutes, par tranches de 5 minutes." };
  }
  const { error } = await supabase
    .from("profiles")
    .update({ seances_par_semaine: seances, minutes_par_seance: minutes })
    .eq("id", user.id);
  if (error) {
    console.error("enregistrerReglages", { code: error.code, message: error.message });
    return { erreur: ERREUR };
  }
  revalidatePath("/programme");
  revalidatePath("/");
  return { info: "Disponibilités enregistrées : le programme est mis à jour." };
}

export async function choisirSessionPsy0(_: EtatFormulaire, f: FormData): Promise<EtatFormulaire> {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) return { erreur: ERREUR };
  const session = trouverSessionPsy0(String(f.get("sessionPsy0") ?? ""));
  if (!session) return { erreur: "Choisis une des sessions PSY0 proposées." };
  const date = depuisChampParis(`${session.date}T12:00`);
  if (!date) return { erreur: ERREUR };
  const echeance = {
    etape: "psy0",
    libelle: `Session PSY0 visée · ${session.libelle}`,
    date_cible: date,
    nature: "personnelle",
    source_url: null,
  };
  const { data: existante, error: erreurLecture } = await supabase
    .from("echeances")
    .select("id")
    .eq("etape", "psy0")
    .like("libelle", "Session PSY0 visée · %")
    .limit(1)
    .maybeSingle();
  if (erreurLecture) return { erreur: ERREUR };
  const { error } = existante
    ? await supabase.from("echeances").update(echeance).eq("id", existante.id)
    : await supabase.from("echeances").insert(echeance);
  if (error) {
    console.error("choisirSessionPsy0", { code: error.code, message: error.message });
    return { erreur: ERREUR };
  }
  revalidatePath("/programme");
  revalidatePath("/profil");
  revalidatePath("/");
  return { info: "Ta session PSY0 est enregistrée." };
}
