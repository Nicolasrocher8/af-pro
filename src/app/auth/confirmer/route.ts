import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { suiteSure } from "@/lib/chemins";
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
    if (!error) return NextResponse.redirect(new URL(suite, request.url));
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
