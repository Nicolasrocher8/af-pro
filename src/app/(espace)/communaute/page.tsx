import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getUtilisateur } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Communauté · MyCadet" };

type ProfilPublic = {
  pseudo: string;
  avatar_path: string | null;
  avatar_pilote: "femme" | "homme";
  avatar_pilote_teint: string;
  psy0: number | null;
  psy1: number | null;
  psy2: number | null;
  rang: number | null;
};

type Reponse = { total: number; items: ProfilPublic[] };

const PORTRAITS_FICTIFS = [
  { peau: "#e8b28e", cheveux: "#34211d", haut: "#303cda", fond: "#d8eff5", coupe: "court" },
  { peau: "#f1c8a8", cheveux: "#6c3c2b", haut: "#d7795d", fond: "#f8e9c9", coupe: "long" },
  { peau: "#a96949", cheveux: "#251a18", haut: "#6e84a6", fond: "#e8def5", coupe: "boucle" },
  { peau: "#f0c6a1", cheveux: "#b17b42", haut: "#548a80", fond: "#e1f0e3", coupe: "carre" },
  { peau: "#d08d68", cheveux: "#211c22", haut: "#9a6689", fond: "#f6dfe7", coupe: "long" },
  { peau: "#efc6a2", cheveux: "#593a29", haut: "#526b8d", fond: "#dceafb", coupe: "court" },
  { peau: "#8d573f", cheveux: "#201a19", haut: "#c27748", fond: "#f2e5d1", coupe: "boucle" },
  { peau: "#dba582", cheveux: "#39251f", haut: "#657c63", fond: "#e2ecdc", coupe: "carre" },
  { peau: "#f2ceb1", cheveux: "#795035", haut: "#576a9b", fond: "#e8e7fa", coupe: "long" },
  { peau: "#bd7957", cheveux: "#2a2020", haut: "#b45c61", fond: "#fae5d8", coupe: "court" },
] as const;

function PortraitFictif({ index }: { index: number }) {
  const portrait = PORTRAITS_FICTIFS[index];
  const cheveux = portrait.coupe === "long"
    ? <path d="M17 39C13 20 23 9 40 9s28 12 23 31v24H17Z" fill={portrait.cheveux} />
    : portrait.coupe === "carre"
      ? <path d="M16 41C13 20 23 9 40 9s28 12 24 32l-4 19H20Z" fill={portrait.cheveux} />
      : portrait.coupe === "boucle"
        ? <path d="M17 39c-8-11 0-22 7-22 0-11 16-13 20-6 10-6 21 3 18 12 9 4 4 15 2 17l-7 3H22Z" fill={portrait.cheveux} />
        : <path d="M18 38C14 19 24 9 40 9s27 11 22 30l-6-6c-9 2-15-3-19-8-4 7-10 11-19 10Z" fill={portrait.cheveux} />;
  return (
    <svg aria-hidden="true" viewBox="0 0 80 80" className="size-full">
      <rect width="80" height="80" fill={portrait.fond} />
      <circle cx="66" cy="15" r="18" fill="white" opacity=".22" />
      <path d="M7 80c2-16 15-24 33-24s31 8 33 24Z" fill={portrait.haut} />
      <path d="M33 51h14v13H33z" fill={portrait.peau} />
      {cheveux}
      <ellipse cx="40" cy="36" rx="18" ry="22" fill={portrait.peau} />
      <path d="M22 31c1-15 9-22 20-22 11 0 18 8 18 21-7-2-12-6-15-11-5 7-13 11-23 12Z" fill={portrait.cheveux} />
      <path d="M30 36h.1m19 0h.1" stroke="#392a27" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M35 46c3 3 7 3 10 0" fill="none" stroke="#8c5142" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M34 37c1 4 2 6 0 7" fill="none" stroke="#bd8265" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function emojiPilote(profil: ProfilPublic) {
  const personne = profil.avatar_pilote === "homme" ? "👨" : "👩";
  const teints: Record<string, string> = { clair: "🏻", clair_moyen: "🏼", moyen: "🏽", fonce_moyen: "🏾", fonce: "🏿" };
  return `${personne}${teints[profil.avatar_pilote_teint] ?? ""}\u200d✈️`;
}

function Score({ nom, valeur }: { nom: string; valeur: number | null }) {
  return <div className="rounded-md bg-fond px-2 py-2 text-center"><p className="text-[11px] font-semibold tracking-wide text-doux">{nom}</p><p className="font-semibold tabular-nums">{valeur === null ? "—" : `${valeur}/100`}</p></div>;
}

export default async function Communaute({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { supabase, user } = await getUtilisateur();
  if (!supabase || !user) redirect("/connexion");
  const params = await searchParams;
  const recherche = (params.q ?? "").trim().replace(/^@/, "").slice(0, 20);
  const page = Math.min(Math.max(Number.parseInt(params.page ?? "1", 10) || 1, 1), 101);
  const limite = 30;
  const { data, error } = await supabase.rpc("profils_publics", {
    p_recherche: recherche,
    p_limite: limite,
    p_offset: (page - 1) * limite,
  });
  const resultat = !error && data ? data as Reponse : { total: 0, items: [] };
  const profils = await Promise.all(resultat.items.map(async (profil) => {
    if (!profil.avatar_path) return { ...profil, avatarUrl: null };
    const { data: avatar } = await supabase.storage.from("avatars").createSignedUrl(profil.avatar_path, 10 * 60);
    return { ...profil, avatarUrl: avatar?.signedUrl ?? null };
  }));
  const totalPages = Math.max(1, Math.ceil(resultat.total / limite));
  const lienPage = (numero: number) => `/communaute?${new URLSearchParams({ ...(recherche ? { q: recherche } : {}), page: String(numero) })}`;

  return (
    <>
      <header className="flex flex-col gap-2">
        <p className="text-xs font-bold tracking-wider text-ocre uppercase">Entraîne-toi à plusieurs</p>
        <h1 className="font-serif text-3xl font-medium sm:text-4xl">Communauté MyCadet</h1>
        <p className="max-w-2xl text-sm leading-6 text-doux">Découvre les profils publics et compare les indices de préparation partagés. Le classement porte uniquement sur les membres ayant choisi un profil public et renseigné un pseudo.</p>
      </header>

      {!resultat.total && !recherche && !error ? (
        <section aria-label="Aperçu des profils de la communauté" className="flex flex-col gap-3 rounded-xl border border-filet bg-carte p-4 sm:flex-row sm:items-center sm:gap-6 sm:px-5">
          <div className="shrink-0">
            <p className="text-xs font-bold tracking-wider text-ocre uppercase">La communauté se prépare</p>
            <p className="mt-1 text-xs text-doux">Portraits fictifs en attendant les premiers profils publics</p>
          </div>
          <ul className="flex min-w-0 items-center gap-2 overflow-x-auto py-1" aria-label="Dix portraits fictifs">
            {PORTRAITS_FICTIFS.map((_, index) => (
              <li key={index} className="size-12 shrink-0 overflow-hidden rounded-full border-2 border-carte ring-1 ring-filet sm:size-14">
                <PortraitFictif index={index} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <form action="/communaute" className="flex max-w-2xl flex-col gap-3 sm:flex-row">
        <label className="flex min-h-11 flex-1 items-center gap-2 rounded-md border border-filet bg-carte px-3 text-sm">
          <span aria-hidden="true" className="text-doux">@</span>
          <input name="q" defaultValue={recherche} autoComplete="off" maxLength={20} placeholder="Rechercher un pseudo" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-doux" />
        </label>
        <button className="min-h-11 rounded-full bg-bleu px-5 text-sm font-semibold text-white">Rechercher</button>
        {recherche ? <Link href="/communaute" className="flex min-h-11 items-center justify-center px-3 text-sm text-doux underline">Effacer</Link> : null}
      </form>

      {error ? <p role="alert" className="rounded-md border border-filet bg-carte p-4 text-sm text-doux">L’annuaire est indisponible pour le moment. La migration Supabase des profils publics doit être appliquée.</p> : null}
      <p className="text-sm text-doux">{resultat.total} profil{resultat.total === 1 ? "" : "s"}{recherche ? ` trouvé${resultat.total === 1 ? "" : "s"}` : resultat.total === 1 ? " public" : "s publics"} · page {page} sur {totalPages}</p>

      {profils.length ? <section aria-label="Profils publics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {profils.map((profil) => (
          <article key={profil.pseudo} className="flex flex-col gap-4 rounded-lg border border-filet bg-carte p-4">
            <header className="flex items-center gap-3">
              <div role="img" aria-label={profil.avatarUrl ? `Photo de @${profil.pseudo}` : `Avatar pilote de @${profil.pseudo}`} className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-filet bg-fond text-3xl">
                {profil.avatarUrl ? <img src={profil.avatarUrl} alt="" className="size-full object-cover" /> : emojiPilote(profil)}
              </div>
              <div className="min-w-0 flex-1"><p className="truncate font-semibold">@{profil.pseudo}</p><p className="text-xs text-doux">{profil.rang ? `Rang public nº ${profil.rang}` : "Résultats à compléter"}</p></div>
              {profil.rang ? <span aria-label={`Rang ${profil.rang}`} className="flex size-9 shrink-0 items-center justify-center rounded-full bg-jaune text-sm font-bold text-encre">{profil.rang}</span> : null}
            </header>
            <div className="grid grid-cols-3 gap-2"><Score nom="PSY0" valeur={profil.psy0} /><Score nom="PSY1" valeur={profil.psy1} /><Score nom="PSY2" valeur={profil.psy2} /></div>
          </article>
        ))}
      </section> : <p className="rounded-lg border border-filet bg-carte p-5 text-sm text-doux">{error ? "Réessaie plus tard." : recherche ? "Aucun profil public ne correspond à cette recherche." : "Aucun profil public pour le moment. Tu peux choisir Public dans ton profil pour apparaître ici."}</p>}

      <nav aria-label="Pagination des profils" className="flex items-center justify-center gap-4 text-sm">
        {page > 1 ? <Link href={lienPage(page - 1)} className="rounded-full border border-filet px-4 py-2 underline">Page précédente</Link> : null}
        {page < totalPages ? <Link href={lienPage(page + 1)} className="rounded-full border border-filet px-4 py-2 underline">Page suivante</Link> : null}
      </nav>
    </>
  );
}
