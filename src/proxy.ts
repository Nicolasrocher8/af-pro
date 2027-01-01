import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseConfigured, supabaseKey, supabaseUrl } from "@/lib/supabase/config";

// Pages accessibles sans être connecté.
const PAGES_PUBLIQUES = [
  "/connexion",
  "/inscription",
  "/mot-de-passe-oublie",
  "/auth",
  "/confidentialite",
  "/conditions",
  "/decouvrir",
  "/demo",
  "/installer",
  "/tarifs",
  "/mentions-legales",
  "/conditions-de-vente",
  "/api/stripe/webhook", // appelée par Stripe, protégée par sa signature
  "/bruit-nuages.js", // calcul des nuages de la page d’accueil
];

const estPublique = (chemin: string) => PAGES_PUBLIQUES.some((p) => chemin === p || chemin.startsWith(p + "/"));

/**
 * Avant chaque page : rafraîchit la session Supabase et renvoie vers /connexion les visiteurs
 * non connectés. Sans Supabase configuré, laisse passer : les pages disent alors clairement
 * que les comptes ne sont pas encore branchés.
 */
export async function proxy(request: NextRequest) {
  if (request.nextUrl.hostname === "af-pro-three.vercel.app") {
    const url = request.nextUrl.clone();
    url.hostname = "my-cadet.vercel.app";
    return NextResponse.redirect(url, 308);
  }

  if (request.nextUrl.pathname === "/anglais" || request.nextUrl.pathname.startsWith("/anglais/")) {
    const url = request.nextUrl.clone();
    url.pathname = "/cours";
    url.search = "";
    return NextResponse.redirect(url, 308);
  }

  if (!supabaseConfigured) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Ne rien placer entre la création du client et cet appel.
  const { data } = await supabase.auth.getClaims();
  const connecte = Boolean(data?.claims?.sub);
  const chemin = request.nextUrl.pathname;

  if (!connecte && chemin === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/decouvrir";
    url.search = "";
    return NextResponse.redirect(url);
  }
  if (!connecte && chemin.startsWith("/api/") && !estPublique(chemin)) {
    return NextResponse.json({ erreur: "Connexion requise." }, { status: 401 });
  }
  if (!connecte && !estPublique(chemin)) {
    const url = request.nextUrl.clone();
    url.pathname = "/connexion";
    url.search = "";
    return NextResponse.redirect(url);
  }
  if (connecte && (chemin === "/connexion" || chemin === "/inscription")) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|webp|ico|woff2?)$).*)"],
};
