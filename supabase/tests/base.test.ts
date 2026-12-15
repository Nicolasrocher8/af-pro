// Teste les migrations sur un PostgreSQL en mémoire (PGlite), avec une imitation minimale de Supabase.
import { PGlite } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";

const dossier = new URL("../migrations/", import.meta.url);
const migrations = readdirSync(dossier).filter((f) => f.endsWith(".sql")).sort();

const A = "11111111-1111-1111-1111-111111111111";
const B = "22222222-2222-2222-2222-222222222222";
const ADMIN = "33333333-3333-3333-3333-333333333333";

let db: PGlite;

async function en(uid: string | null, sql: string, params: unknown[] = []) {
  const claims = uid ? JSON.stringify({ sub: uid }) : "";
  await db.exec(`reset role; select set_config('request.jwt.claims', '${claims}', false); set role ${uid ? "authenticated" : "anon"};`);
  try {
    return await db.query<Record<string, unknown>>(sql, params);
  } finally {
    await db.exec("reset role;");
  }
}

async function echoue(uid: string | null, sql: string, params: unknown[] = []) {
  try {
    await en(uid, sql, params);
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}

const n = async (uid: string | null, sql: string, params: unknown[] = []) =>
  Number((await en(uid, sql, params)).rows[0].n);

/** Compte sans aucune règle d'accès (rôle propriétaire de la base), pour vérifier l'état réel. */
const reel = async (sql: string) => Number((await db.query<{ n: unknown }>(sql)).rows[0].n);

const lue = (epreuve: string, scorePct: number, stanine: number, faiteLe: string) => ({
  epreuve,
  scorePct,
  stanine,
  faiteLe,
  dateTexte: "texte d'origine",
  brut: `\t${epreuve},${scorePct}%,${stanine},texte d'origine`,
});

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin;
    create schema auth;
    create schema storage;
    create table storage.buckets (id text primary key, name text not null, public boolean not null default false, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
    create function storage.foldername(text) returns text[] language sql immutable as $$ select string_to_array($1, '/') $$;
    create table auth.users (id uuid primary key, email text, created_at timestamptz not null default now());
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claims', true)::jsonb ->> 'sub', '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
    grant usage on schema public to anon, authenticated, service_role;
    -- Comme un projet Supabase récent : aucun droit d'office sur les tables ni sur les fonctions.
    alter default privileges in schema public revoke execute on functions from public;
  `);
  for (const f of migrations) {
    const sql = readFileSync(new URL(f, dossier), "utf8");
    await db.exec(sql);
    await db.exec(sql); // relancer une migration ne doit rien casser
  }
  await db.exec(`insert into auth.users (id, email) values ('${A}','a@test'),('${B}','b@test'),('${ADMIN}','admin@test');`);
  await db.exec(`insert into public.administrateurs (user_id) values ('${ADMIN}');`);
});

describe("comptes", () => {
  it("crée un profil à l'inscription", async () => {
    expect(await reel("select count(*) n from public.profiles")).toBe(3);
  });
  it("chacun ne voit que son profil", async () => {
    expect(await n(A, "select count(*) n from public.profiles")).toBe(1);
    expect((await en(A, "update public.profiles set prenom = 'x' where id = $1 returning id", [B])).rows).toHaveLength(0);
  });
  it("chacun modifie son profil, mais seulement les champs prévus", async () => {
    const r = await en(A, "update public.profiles set prenom = 'Nico', profil_candidat = 'preparation', theme = 'sombre' where id = $1 returning prenom, theme", [A]);
    expect(r.rows[0]).toMatchObject({ prenom: "Nico", theme: "sombre" });
    expect(await echoue(A, "update public.profiles set created_at = now() where id = $1", [A])).not.toBeNull();
    expect(await echoue(A, "update public.profiles set theme = 'rose' where id = $1", [A])).not.toBeNull();
  });
  it("un visiteur non connecté n'a accès à rien", async () => {
    for (const table of ["profiles", "epreuves", "aptitudes", "imports", "tentatives", "echeances", "journal", "administrateurs", "analyses", "seances_faites", "contenus", "signalements", "quiz_questions", "quiz_reponses", "anglais_tests", "anglais_revisions", "abonnements", "demandes_amis"]) {
      expect(await echoue(null, `select count(*) n from public.${table}`)).toMatch(/permission denied/);
    }
  });
  it("personne ne peut se déclarer administrateur", async () => {
    expect(await echoue(A, "insert into public.administrateurs (user_id) values ($1)", [A])).not.toBeNull();
    expect(await en(A, "select public.est_admin() as v").then((r) => r.rows[0].v)).toBe(false);
    expect(await en(ADMIN, "select public.est_admin() as v").then((r) => r.rows[0].v)).toBe(true);
  });
});

describe("import Pilotest", () => {
  const premier = [
    lue("Objets 3D", 87, 6, "2026-12-10T05:08:00.000Z"),
    lue("Billes", 85, 6, "2026-12-07T06:54:00.000Z"),
    lue("Billes", 85, 6, "2026-12-07T06:54:00.000Z"),
  ];
  const second = [...premier, lue("Airways", 55, 4, "2026-12-10T05:12:00.000Z")];

  it("importe tout la première fois, deux lignes identiques comprises", async () => {
    const r = await en(A, "select public.importer_pilotest('export.csv', 'pilotest-csv-v1', $1::jsonb) as r", [JSON.stringify(premier)]);
    expect(r.rows[0].r).toMatchObject({ lues: 3, nouvelles: 3, deja_importees: 0 });
  });
  it("un export cumulatif n'ajoute que les nouvelles tentatives", async () => {
    const r = await en(A, "select public.importer_pilotest('export2.csv', 'pilotest-csv-v1', $1::jsonb) as r", [JSON.stringify(second)]);
    expect(r.rows[0].r).toMatchObject({ lues: 4, nouvelles: 1, deja_importees: 3 });
    expect(await n(A, "select count(*) n from public.tentatives")).toBe(4);
    expect(await reel(`select count(*) n from public.tentatives where user_id = '${A}'`)).toBe(4);
    expect(await n(A, "select count(*) n from public.imports")).toBe(2);
  });
  it("conserve la Stanine et la ligne d'origine", async () => {
    const t = (await en(A, "select stanine, ligne_origine from public.tentatives where epreuve = 'Airways'")).rows[0];
    expect(t.stanine).toBe(4);
    expect(t.ligne_origine).toContain("Airways,55%,4");
  });
  it("une tentative ne se modifie ni ne se supprime", async () => {
    // Le candidat n'a aucun droit d'écriture : refus net.
    expect(await echoue(A, "update public.tentatives set stanine = 9")).toMatch(/permission denied/);
    // Même le propriétaire de la base est arrêté par le déclencheur.
    await expect(db.query("update public.tentatives set stanine = 9")).rejects.toThrow(/ne peut pas être modifiée/);
    expect(await echoue(A, "delete from public.tentatives")).toMatch(/permission denied/);
    expect(await echoue(A, "insert into public.tentatives (user_id, import_id, epreuve, score_pct, stanine, faite_le, date_texte, ligne_origine, cle) select user_id, id, 'x', 1, 1, now(), '', '', '' from public.imports limit 1")).not.toBeNull();
    expect(await n(A, "select count(*) n from public.tentatives")).toBe(4);
  });
  it("B ne voit ni les tentatives ni les imports de A", async () => {
    expect(await n(B, "select count(*) n from public.tentatives")).toBe(0);
    expect(await n(B, "select count(*) n from public.imports")).toBe(0);
  });
  it("les tentatives de B ne comptent pas comme déjà importées pour A", async () => {
    const r = await en(B, "select public.importer_pilotest('b.csv', 'pilotest-csv-v1', $1::jsonb) as r", [JSON.stringify(second)]);
    expect(r.rows[0].r).toMatchObject({ nouvelles: 4 });
  });
  it("refuse un visiteur non connecté et des valeurs impossibles", async () => {
    expect(await echoue(null, "select public.importer_pilotest('x.csv', 'pilotest-csv-v1', '[]'::jsonb)")).not.toBeNull();
    const faux = JSON.stringify([lue("Billes", 50, 12, "2026-12-07T06:54:00.000Z")]);
    expect(await echoue(A, "select public.importer_pilotest('x.csv', 'pilotest-csv-v1', $1::jsonb)", [faux])).not.toBeNull();
  });
});

describe("référentiel et journal", () => {
  it("tout connecté lit les épreuves, seul l'administrateur les modifie", async () => {
    expect(await n(A, "select count(*) n from public.epreuves")).toBe(19);
    expect((await en(A, "update public.epreuves set note = 'x' returning nom_pilotest")).rows).toHaveLength(0);
    expect((await en(ADMIN, "update public.epreuves set note = 'vérifié' where nom_pilotest = 'Billes' returning nom_pilotest")).rows).toHaveLength(1);
  });
  it("le journal n'est lisible que par l'administrateur", async () => {
    expect(await n(A, "select count(*) n from public.journal")).toBe(0);
    expect(await n(ADMIN, "select count(*) n from public.journal where action = 'import_pilotest'")).toBe(3);
    expect(await echoue(A, "select public.journaliser('faux', '{}')")).not.toBeNull();
  });
});

describe("échéances", () => {
  it("refuse une nature de date inconnue et isole les comptes", async () => {
    await en(A, "insert into public.echeances (etape, libelle, date_cible, nature) values ('psy0', 'PSY0', '2027-09-04', 'personnelle')");
    expect(await echoue(A, "insert into public.echeances (etape, libelle, date_cible, nature) values ('psy0', 'PSY0', '2027-09-04', 'certaine')")).not.toBeNull();
    expect(await n(B, "select count(*) n from public.echeances")).toBe(0);
  });
});

describe("programme", () => {
  it("une date officielle sans source est refusée", async () => {
    expect(
      await echoue(A, "insert into public.echeances (etape, libelle, date_cible, nature) values ('psy0', 'PSY0', '2027-09-04', 'officielle')"),
    ).not.toBeNull();
    expect(
      (await en(A, "insert into public.echeances (etape, libelle, date_cible, nature, source_url) values ('psy0', 'PSY0', '2027-09-04', 'officielle', 'https://exemple.fr') returning id")).rows,
    ).toHaveLength(1);
  });
  it("disponibilités : chacun règle les siennes, dans les bornes", async () => {
    expect((await en(A, "update public.profiles set seances_par_semaine = 5, minutes_par_seance = 20 where id = $1 returning id", [A])).rows).toHaveLength(1);
    expect((await en(A, "update public.profiles set minutes_par_seance = 50 where id = $1 returning id", [A])).rows).toHaveLength(1);
    expect(await echoue(A, "update public.profiles set minutes_par_seance = 55 where id = $1", [A])).not.toBeNull();
  });
  it("séances : cocher, décocher, une seule fois par séance, chacun les siennes", async () => {
    const cocher = "insert into public.seances_faites (semaine, numero) values ('2026-12-07', 2)";
    await en(A, cocher);
    expect(await echoue(A, cocher)).not.toBeNull();
    expect(await echoue(A, "insert into public.seances_faites (semaine, numero) values ('2026-12-08', 1)")).not.toBeNull(); // pas un lundi
    expect(await n(B, "select count(*) n from public.seances_faites")).toBe(0);
    expect((await en(B, "delete from public.seances_faites where numero = 2 returning id")).rows).toHaveLength(0);
    expect(await echoue(A, "update public.seances_faites set numero = 3 where numero = 2")).toMatch(/permission denied/);
    expect((await en(A, "delete from public.seances_faites where semaine = '2026-12-07' and numero = 2 returning id")).rows).toHaveLength(1);
  });
});

describe("contenus", () => {
  const fiche = (slug: string, niveau: string, sources: string, publie = true) =>
    `insert into public.contenus (slug, rubrique, titre, corps, niveau_fiabilite, sources, publie)
     values ('${slug}', 'psy0', 'Titre', 'Corps.', '${niveau}', '${sources}', ${publie}) returning id`;
  const src = '[{"nom":"Air France","url":"https://exemple.fr","consulte_le":"2026-12-11"}]';
  it("seul un administrateur écrit ; les autres lisent les fiches publiées seulement", async () => {
    expect(await echoue(B, fiche("x-candidat", "N4", "[]"))).not.toBeNull();
    await en(ADMIN, fiche("publiee", "N1", src));
    await en(ADMIN, fiche("brouillon", "N4", "[]", false));
    expect(await n(B, "select count(*) n from public.contenus")).toBe(1); // les fiches livrées sont en brouillon
    expect(await n(ADMIN, "select count(*) n from public.contenus where slug in ('publiee', 'brouillon')")).toBe(2);
    expect((await en(B, "update public.contenus set titre = 'x' where slug = 'publiee' returning id")).rows).toHaveLength(0);
    expect(await n(ADMIN, "select count(*) n from public.journal where action = 'contenu_insert' and details->>'slug' in ('publiee', 'brouillon')")).toBe(2);
  });
  it("les fiches livrées sont toutes en brouillon et valides", async () => {
    expect(await reel("select count(*) n from public.contenus where slug like 'psy%' or slug like 'methode-%' or slug like 'selection-%'")).toBeGreaterThanOrEqual(15);
    expect(await reel("select count(*) n from public.contenus where publie and slug not in ('publiee')")).toBe(0);
  });
  it("une fiche N1 à N3 sans source, ou une source mal formée, est refusée", async () => {
    expect(await echoue(ADMIN, fiche("sans-source", "N1", "[]"))).not.toBeNull();
    expect(await echoue(ADMIN, fiche("http", "N2", '[{"nom":"x","url":"http://x.fr","consulte_le":"2026-12-11"}]'))).not.toBeNull();
    expect(await echoue(ADMIN, fiche("sans-date", "N3", '[{"nom":"x","url":"https://x.fr"}]'))).not.toBeNull();
  });
  it("signalements : chacun envoie et voit les siens, l'administrateur les traite", async () => {
    const id = (await en(ADMIN, "select id from public.contenus where slug = 'publiee'")).rows[0].id;
    await en(B, "insert into public.signalements (contenu_id, message) values ($1, 'Date erronée')", [id]);
    expect(await echoue(B, "insert into public.signalements (user_id, contenu_id, message) values ($1, $2, 'x')", [ADMIN, id])).toMatch(/permission denied/);
    expect(await n(B, "select count(*) n from public.signalements")).toBe(1);
    expect(await n(ADMIN, "select count(*) n from public.signalements")).toBe(1);
    expect((await en(B, "update public.signalements set traite = true where true returning id")).rows).toHaveLength(0);
    expect((await en(ADMIN, "update public.signalements set traite = true where contenu_id = $1 returning id", [id])).rows).toHaveLength(1);
    expect(await echoue(ADMIN, "update public.signalements set message = 'x' where true")).toMatch(/permission denied/);
  });
});

describe("quiz", () => {
  it("0011 ajoute trois fiches de culture en brouillon et 23 questions ; seule celle des instruments est gratuite", async () => {
    expect(await reel("select count(*) n from public.contenus where rubrique = 'culture'")).toBe(10);
    expect(await reel("select count(*) n from public.quiz_questions")).toBe(62);
    expect(await reel("select count(*) n from public.contenus where slug in ('culture-instruments-pression','culture-metar-taf','culture-espaces-aeriens') and publie")).toBe(0);
    expect(await reel("select count(*) n from public.contenus where slug in ('culture-metar-taf','culture-espaces-aeriens') and premium")).toBe(2);
    expect(await reel("select count(*) n from public.contenus where slug = 'culture-instruments-pression' and not premium")).toBe(1);
  });
  it("la bonne réponse n'est pas lisible ; une question de fiche en brouillon n'est ni lue ni répondue", async () => {
    expect(await echoue(B, "select bonne from public.quiz_questions")).toMatch(/permission denied/);
    expect(await n(B, "select count(*) n from public.quiz_questions")).toBe(0);
    expect(await reel("select count(*) n from public.quiz_questions")).toBeGreaterThanOrEqual(30);
    const id = (await db.query<{ id: string }>("select id from public.quiz_questions where cle = 'isa-1'")).rows[0].id;
    expect(await echoue(B, "select public.repondre_quiz($1, 1)", [id])).toMatch(/introuvable/);
  });
  it("répondre enregistre la réponse et renvoie la correction", async () => {
    await db.exec("update public.contenus set publie = true, premium = false where slug = 'culture-atmosphere-standard'");
    expect(await n(B, "select count(*) n from public.quiz_questions")).toBe(5);
    const id = (await db.query<{ id: string }>("select id from public.quiz_questions where cle = 'isa-1'")).rows[0].id;
    const r = (await en(B, "select public.repondre_quiz($1, 1) r", [id])).rows[0].r as { correcte: boolean; bonne: number };
    expect(r).toMatchObject({ correcte: true, bonne: 1 });
    const faux = (await en(B, "select public.repondre_quiz($1, 0) r", [id])).rows[0].r as { correcte: boolean };
    expect(faux.correcte).toBe(false);
    expect(await echoue(B, "select public.repondre_quiz($1, 9)", [id])).toMatch(/invalide/);
    expect(await n(B, "select count(*) n from public.quiz_reponses")).toBe(2);
    expect(await n(ADMIN, "select count(*) n from public.quiz_reponses")).toBe(0);
    expect(await echoue(B, "insert into public.quiz_reponses (question_id, choix, correcte) values ($1, 1, true)", [id])).toMatch(/permission denied/);
    expect(await echoue(null, "select public.repondre_quiz($1, 1)", [id])).not.toBeNull();
  });
});

describe("anglais", () => {
  it("objectif : trois valeurs possibles, chacun le sien", async () => {
    expect((await en(B, "update public.profiles set objectif_anglais = 'C1' where id = $1 returning id", [B])).rows).toHaveLength(1);
    expect(await echoue(B, "update public.profiles set objectif_anglais = 'A1' where id = $1", [B])).not.toBeNull();
  });
  it("tests de niveau : chacun ajoute et lit les siens, sans modifier", async () => {
    await en(B, "insert into public.anglais_tests (bonnes, total, niveau) values (15, 24, 'B2')");
    expect(await echoue(B, "insert into public.anglais_tests (bonnes, total, niveau) values (30, 24, 'C1')")).not.toBeNull();
    expect(await echoue(B, "insert into public.anglais_tests (user_id, bonnes, total, niveau) values ($1, 1, 24, 'A2')", [ADMIN])).toMatch(/permission denied/);
    expect(await n(B, "select count(*) n from public.anglais_tests")).toBe(1);
    expect(await n(ADMIN, "select count(*) n from public.anglais_tests")).toBe(0);
    expect(await echoue(B, "update public.anglais_tests set niveau = 'C1' where true")).toMatch(/permission denied/);
  });
  it("révisions : une ligne par mot, mise à jour possible, invisible des autres", async () => {
    await db.exec(`insert into public.abonnements (user_id, statut) values ('${B}', 'active') on conflict (user_id) do update set statut = 'active'`);
    const ajout = "insert into public.anglais_revisions (carte, boite, prochaine_le) values ('runway', 1, '2026-12-12')";
    await en(B, ajout);
    expect(await echoue(B, ajout)).not.toBeNull();
    expect((await en(B, "update public.anglais_revisions set boite = 2, prochaine_le = '2026-12-14' where carte = 'runway' returning carte")).rows).toHaveLength(1);
    expect(await echoue(B, "update public.anglais_revisions set boite = 9 where carte = 'runway'")).not.toBeNull();
    expect(await n(ADMIN, "select count(*) n from public.anglais_revisions")).toBe(0);
  });
});

describe("premium", () => {
  const stripe = async (sql: string, params: unknown[] = []) => {
    await db.exec(`reset role; select set_config('request.jwt.claims', '{"role":"service_role"}', false); set role service_role;`);
    try {
      return await db.query(sql, params);
    } finally {
      await db.exec("reset role;");
    }
  };
  const premium = async (uid: string) => (await en(uid, "select public.est_premium() p")).rows[0].p;

  it("personne ne modifie son abonnement soi-même", async () => {
    expect(await premium(A)).toBe(false);
    expect(await echoue(A, "insert into public.abonnements (user_id, statut) values ($1, 'active')", [A])).toMatch(/permission denied/);
    expect(await echoue(A, "select public.enregistrer_abonnement_stripe($1, null, null, 'active', null, null, false)", [A])).toMatch(/permission denied/);
    expect(await n(A, "select count(*) n from public.abonnements")).toBe(0);
  });
  it("Stripe : essai et actif ouvrent Premium ; résilié ou période passée le ferment", async () => {
    const ecrire = (statut: string, fin: string) =>
      stripe("select public.enregistrer_abonnement_stripe($1, 'cus_A1', 'sub_A1', $2, 'mensuel', $3, false)", [A, statut, fin]);
    await ecrire("trialing", "2099-01-01");
    expect(await premium(A)).toBe(true);
    await ecrire("active", "2000-01-01");
    expect(await premium(A)).toBe(false);
    await ecrire("canceled", "2099-01-01");
    expect(await premium(A)).toBe(false);
    expect((await stripe("select public.compte_du_client_stripe('cus_A1') u")).rows[0]).toEqual({ u: A });
    expect(await n(A, "select count(*) n from public.abonnements")).toBe(1);
    expect(await n(B, "select count(*) n from public.abonnements where user_id = $1", [A])).toBe(0);
    expect(await reel("select count(*) n from public.journal where action = 'abonnement_stripe'")).toBe(3);
  });
  it("Premium offert : administrateur seulement, un an au plus", async () => {
    expect(await echoue(A, "select public.offrir_premium('a@test', current_date + 30)")).toMatch(/administrateurs/);
    expect(await echoue(ADMIN, "select public.offrir_premium('a@test', current_date + 400)")).toMatch(/un an/);
    expect((await en(ADMIN, "select public.offrir_premium('inconnu@test', current_date + 30) r")).rows[0].r).toBe(false);
    expect((await en(ADMIN, "select public.offrir_premium(' A@test ', current_date + 30) r")).rows[0].r).toBe(true);
    expect(await premium(A)).toBe(true);
    expect(await n(ADMIN, "select count(*) n from public.liste_premium()")).toBeGreaterThanOrEqual(1);
    expect(await echoue(A, "select * from public.liste_premium()")).toMatch(/administrateurs/);
    await en(ADMIN, "select public.offrir_premium('a@test', null)");
    expect(await premium(A)).toBe(false);
  });
  it("fiches Premium : titre visible, texte réservé", async () => {
    await db.exec("update public.contenus set publie = true where slug in ('psy0-deroule', 'methode-vision-spatiale')");
    const id = async (slug: string) => (await db.query<{ id: string }>("select id from public.contenus where slug = $1", [slug])).rows[0].id;
    const [gratuite, payante] = [await id("psy0-deroule"), await id("methode-vision-spatiale")];
    expect(await echoue(A, "select corps from public.contenus limit 1")).toMatch(/permission denied/);
    expect(await n(A, "select count(*) n from public.contenus where id = $1 and premium", [payante])).toBe(1);
    const texte = async (uid: string, fiche: string) => (await en(uid, "select public.texte_fiche($1) t", [fiche])).rows[0].t;
    expect(await texte(A, gratuite)).toBeTruthy();
    expect(await texte(A, payante)).toBeNull();
    expect(await texte(ADMIN, payante)).toBeTruthy();
    await en(ADMIN, "select public.offrir_premium('a@test', current_date)");
    expect(await texte(A, payante)).toBeTruthy();
    await en(ADMIN, "select public.offrir_premium('a@test', null)");
  });
  it("quiz et vocabulaire Premium fermés sans abonnement", async () => {
    await db.exec("update public.contenus set publie = true where slug = 'culture-pionniers'");
    expect(await n(A, "select count(*) n from public.quiz_questions q join public.contenus c on c.id = q.contenu_id where c.slug = 'culture-pionniers'")).toBe(0);
    const q = (await db.query<{ id: string }>("select id from public.quiz_questions where cle = 'pionniers-1'")).rows[0].id;
    expect(await echoue(A, "select public.repondre_quiz($1, 0)", [q])).toMatch(/introuvable/);
    expect(await echoue(A, "insert into public.anglais_revisions (carte, boite, prochaine_le) values ('runway', 1, '2026-12-12')")).not.toBeNull();
    expect(await n(ADMIN, "select count(*) n from public.quiz_questions q join public.contenus c on c.id = q.contenu_id where c.slug = 'culture-pionniers'")).toBe(4);
  });
});

describe("sécurité d'ensemble", () => {
  it("toutes les tables ont des règles d'accès (RLS)", async () => {
    const r = await db.query<{ t: string }>(
      "select c.relname t from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity",
    );
    expect(r.rows.map((x) => x.t)).toEqual([]);
  });
  it("les visiteurs non connectés n'ont aucun droit sur les tables", async () => {
    const r = await db.query<{ t: string }>(
      "select distinct table_name t from information_schema.role_table_grants where table_schema = 'public' and grantee = 'anon'",
    );
    expect(r.rows).toEqual([]);
  });
  it("les fonctions à privilèges fixent leur chemin de recherche et ne sont pas ouvertes aux visiteurs", async () => {
    const r = await db.query<{ f: string; config: string[] | null; anon: boolean }>(
      `select p.proname f, p.proconfig config, has_function_privilege('anon', p.oid, 'execute') anon
       from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public' and p.prosecdef`,
    );
    expect(r.rows.length).toBeGreaterThan(5);
    for (const f of r.rows) {
      expect(f.config?.some((c) => c.startsWith("search_path=")), f.f).toBe(true);
      expect(f.anon, f.f).toBe(false);
    }
  });
});

describe("amis et classement privé", () => {
  it("réserve un pseudo unique et ne partage les indices qu'après acceptation", async () => {
    await en(A, "update public.profiles set pseudo = 'pilote_a' where id = $1", [A]);
    await en(B, "update public.profiles set pseudo = 'pilote_b' where id = $1", [B]);
    expect(await echoue(ADMIN, "update public.profiles set pseudo = 'PILOTE_A' where id = $1", [ADMIN])).toMatch(/duplicate key/);
    expect((await en(A, "select public.demander_ami('pilote_b') as statut")).rows[0].statut).toBe("envoyee");
    expect((await en(A, "select public.demander_ami('pilote_b') as statut")).rows[0].statut).toBe("en_attente");
    const avantAcceptation = (await en(A, "select public.tableau_amis() as data")).rows[0].data as { classement: { pseudo: string }[] };
    expect(avantAcceptation.classement.map((r) => r.pseudo)).not.toContain("pilote_b");
    const demande = (await db.query<{ id: string }>("select id from public.demandes_amis where demandeur_id = $1 and destinataire_id = $2", [A, B])).rows[0].id;
    expect((await en(B, "select public.repondre_ami($1, true) as ok", [demande])).rows[0].ok).toBe(true);
    const tableauA = (await en(A, "select public.tableau_amis() as data")).rows[0].data as { classement: { pseudo: string; relation_id: string | null }[] };
    expect(tableauA.classement.map((r) => r.pseudo)).toContain("pilote_b");
    expect(tableauA.classement.find((r) => r.pseudo === "pilote_b")?.relation_id).toBe(demande);
    const tableauAdmin = (await en(ADMIN, "select public.tableau_amis() as data")).rows[0].data as { classement: unknown[] };
    expect(tableauAdmin.classement).toHaveLength(1);
    expect(await echoue(A, "select * from public.demandes_amis")).toMatch(/permission denied/);
    expect((await en(A, "select public.retirer_ami($1) as ok", [demande])).rows[0].ok).toBe(true);
  });
});

describe("analyses", () => {
  const ajout = `insert into public.analyses (modele, tentatives, resume, bilan, priorites)
    values ('claude-haiku-5-5', 10, '{}', 'Bilan.', '[{"titre":"t","justification":"j"}]') returning user_id`;
  it("chacun ajoute et lit les siennes, rattachées à son compte", async () => {
    expect((await en(A, ajout)).rows[0].user_id).toBe(A);
    expect(await n(A, "select count(*) n from public.analyses")).toBe(1);
    expect(await n(B, "select count(*) n from public.analyses")).toBe(0);
  });
  it("impossible d'écrire au nom d'un autre, de modifier ou de supprimer", async () => {
    expect(
      await echoue(B, `insert into public.analyses (user_id, modele, tentatives, resume, bilan, priorites) values ($1, 'm', 1, '{}', 'b', '[]')`, [A]),
    ).toMatch(/permission denied/);
    expect(await echoue(A, "update public.analyses set bilan = 'x' where true")).toMatch(/permission denied/);
    expect(await echoue(A, "delete from public.analyses where true")).toMatch(/permission denied/);
  });
  it("au plus 3 priorités", async () => {
    expect(
      await echoue(A, `insert into public.analyses (modele, tentatives, resume, bilan, priorites) values ('m', 1, '{}', 'b', '[1,2,3,4]')`),
    ).not.toBeNull();
  });
});

describe("suppression du compte", () => {
  it("efface tout ce qui appartient au compte, et seulement lui", async () => {
    await en(A, "select public.supprimer_mon_compte()");
    expect(await reel(`select count(*) n from auth.users where id = '${A}'`)).toBe(0);
    expect(await reel(`select count(*) n from public.tentatives where user_id = '${A}'`)).toBe(0);
    expect(await reel(`select count(*) n from public.imports where user_id = '${A}'`)).toBe(0);
    expect(await reel(`select count(*) n from public.echeances where user_id = '${A}'`)).toBe(0);
    expect(await reel(`select count(*) n from public.profiles where id = '${A}'`)).toBe(0);
    expect(await reel(`select count(*) n from public.analyses where user_id = '${A}'`)).toBe(0);
    expect(await reel(`select count(*) n from public.seances_faites where user_id = '${A}'`)).toBe(0);
    expect(await n(B, "select count(*) n from public.tentatives")).toBe(4);
    expect(await n(ADMIN, "select count(*) n from public.journal where action = 'suppression_compte'")).toBe(1);
  });
});
