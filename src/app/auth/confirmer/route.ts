import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { suiteSure } from "@/lib/chemins";
import { normaliserAvionPrefere } from "@/lib/profil/avions-ligne";
import { enregistrerSessionPsy0 } from "@/lib/programme/enregistrer-session-psy0";
import { trouverSessionPsy0 } from "@/lib/programme/sessions-psy0";
import { getSupabaseServer } from "@/lib/supabase/server";

const TYPES: EmailOtpType[] = ["signup", "email", "recovery", "email_change", "invite", "magiclink"];

// Lien reçu par e-mail (confirmation d'inscription, nouveau mot de passe).
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const suite = suiteSure(searchParams.get("suite"));
  const supabase = await getSupabaseServer();

  if (supabase && tokenHash && type && TYPES.includes(type)) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) {
      if (type === "signup") {
        const { data: { user } } = await supabase.auth.getUser();
        const session = trouverSessionPsy0(String(user?.user_metadata.session_psy0 ?? ""));
        if (user && session) await enregistrerSessionPsy0(supabase, user.id, session.date);
        const motivation = Number(user?.user_metadata.motivation_preparation);
        if (user && Number.isInteger(motivation) && motivation >= 0 && motivation <= 100) {
          await supabase.from("profiles").update({ motivation_preparation: motivation }).eq("id", user.id);
        }
        const avionPrefere = normaliserAvionPrefere(String(user?.user_metadata.avion_prefere ?? ""));
        if (user && avionPrefere !== undefined) {
          await supabase.from("profiles").update({ avion_prefere: avionPrefere }).eq("id", user.id);
        }
        if (user) {
          const visibilite = user.user_metadata.visibilite_profil === "public" ? "public" : "prive";
          await supabase.from("profiles").update({ visibilite }).eq("id", user.id);
        }
      }
      return NextResponse.redirect(new URL(suite, request.url));
    }
  } else if (supabase && code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(suite, request.url));
    // Supabase ne renvoie un code qu'après avoir validé le lien. Si ce code ne sert pas ici, c'est que le lien
    // a été ouvert dans un autre navigateur que celui de la demande (ex. Mail ouvre Safari, pas l'appli installée).
    if (suite === "/nouveau-mot-de-passe") {
      return NextResponse.redirect(new URL("/mot-de-passe-oublie?erreur=navigateur", request.url));
    }
    return NextResponse.redirect(new URL("/connexion?info=confirmee", request.url));
  }
  return NextResponse.redirect(new URL("/connexion?erreur=lien", request.url));
}
