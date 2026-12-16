import { NextResponse, type NextRequest } from "next/server";
import { normaliserAvionPrefere } from "@/lib/profil/avions-ligne";
import { enregistrerSessionPsy0 } from "@/lib/programme/enregistrer-session-psy0";
import { trouverSessionPsy0 } from "@/lib/programme/sessions-psy0";
import { getSupabaseServer } from "@/lib/supabase/server";

// Retour de la connexion Google.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const session = trouverSessionPsy0(request.nextUrl.searchParams.get("session_psy0") ?? "");
  const motivationBrute = Number(request.nextUrl.searchParams.get("motivation_preparation"));
  const motivation = Number.isInteger(motivationBrute) && motivationBrute >= 0 && motivationBrute <= 100 ? motivationBrute : null;
  const avionPrefere = normaliserAvionPrefere(request.nextUrl.searchParams.get("avion_prefere") ?? "");
  const visibilite = request.nextUrl.searchParams.get("visibilite_profil");
  const supabase = await getSupabaseServer();
  if (supabase && code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      if (session) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) await enregistrerSessionPsy0(supabase, user.id, session.date);
        if (user && session && motivation !== null) await supabase.from("profiles").update({ motivation_preparation: motivation }).eq("id", user.id);
        if (user && session && avionPrefere !== undefined) await supabase.from("profiles").update({ avion_prefere: avionPrefere }).eq("id", user.id);
        if (user && session && (visibilite === "public" || visibilite === "prive")) await supabase.from("profiles").update({ visibilite }).eq("id", user.id);
      }
      return NextResponse.redirect(new URL("/", request.url));
    }
  }
  return NextResponse.redirect(new URL("/connexion?erreur=google", request.url));
}
