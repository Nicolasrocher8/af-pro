/**
 * Analyse rédigée par l'appli, sans IA (choix de Nicolas le 11 décembre 2026 : gratuit, aucune donnée envoyée).
 * Bilan et 3 priorités au plus, construits à partir du seul résumé chiffré : chaque nombre écrit vient du résumé.
 * Ton : constat factuel, sans culpabiliser ; l'entraînement renvoie toujours à Pilotest.
 */
import type { ReponseAnalyse } from "./controle";
import type { ResumeAnalyse } from "./resume";

type Mesuree = ResumeAnalyse["epreuves_mesurees"][number];

const nb = (x: number) => String(x).replace(".", ",");
const s = (n: number, mot: string, pluriel = `${mot}s`) => `${nb(n)} ${n > 1 ? pluriel : mot}`;
const liste = (mots: string[]) => (mots.length < 2 ? mots.join("") : `${mots.slice(0, -1).join(", ")} et ${mots.at(-1)}`);

/** Épreuves mesurées triées de la plus solide à la plus fragile (médiane, puis meilleure Stanine). */
function parNiveau(m: Mesuree[]) {
  return [...m].sort((a, b) => b.mediane_5_dernieres - a.mediane_5_dernieres || b.meilleure_stanine - a.meilleure_stanine);
}

function bilan(r: ResumeAnalyse): string {
  const g = r.global;
  const phrases: string[] = [];

  const sem = g.semaines_actives_sur_les_8_dernieres;
  const rythme = `${s(g.tentatives_30_derniers_jours, "exercice réalisé", "exercices réalisés")} sur les 30 derniers jours`;
  if (sem >= 6) phrases.push(`Ton rythme est régulier : ${s(sem, "semaine")} actives sur les 8 dernières, et ${rythme}.`);
  else if (sem >= 3) phrases.push(`Tu as réalisé des exercices pendant ${s(sem, "semaine")} sur les 8 dernières, avec ${rythme}.`);
  else phrases.push(`Les dernières semaines ont été plus calmes : ${s(sem, "semaine")} active${sem > 1 ? "s" : ""} sur les 8 dernières, ${rythme}.`);

  const tri = parNiveau(r.epreuves_mesurees);
  phrases.push(
    `${nb(g.epreuves_mesurees)} de tes ${nb(g.epreuves_travaillees)} épreuves ont assez d'exercices réalisés pour être mesurées (au moins ${nb(r.regles.tentatives_minimum_par_epreuve)}).`,
  );
  const fortes = tri.filter((e) => e.mediane_5_dernieres >= 6).slice(0, 2);
  if (fortes.length) {
    phrases.push(
      `Tes points d'appui : ${liste(fortes.map((e) => `${e.nom} (médiane ${nb(e.mediane_5_dernieres)})`))}.`,
    );
  }
  const fragiles = tri.filter((e) => e.mediane_5_dernieres <= 4).slice(-2).reverse();
  if (fragiles.length) {
    phrases.push(
      `Les plus fragiles pour l'instant : ${liste(fragiles.map((e) => `${e.nom} (médiane ${nb(e.mediane_5_dernieres)})`))}.`,
    );
  }
  // Au plus 3 noms par sens, les plus grands écarts d'abord.
  const sens = (t: "hausse" | "baisse") => {
    const e = r.epreuves_mesurees.filter((x) => x.tendance === t).sort((a, b) => Math.abs(b.ecart ?? 0) - Math.abs(a.ecart ?? 0));
    return `${e.length > 3 ? "notamment " : ""}sur ${liste(e.slice(0, 3).map((x) => x.nom))}`;
  };
  const hausses = r.epreuves_mesurees.some((e) => e.tendance === "hausse");
  const baisses = r.epreuves_mesurees.some((e) => e.tendance === "baisse");
  if (hausses || baisses) {
    const parties = [];
    if (hausses) parties.push(`en hausse ${sens("hausse")}`);
    if (baisses) parties.push(`en baisse ${sens("baisse")}`);
    phrases.push(`Par rapport aux résultats de tes 5 exercices réalisés précédemment, tu es ${parties.join(", et ")}.`);
  }
  return phrases.join(" ");
}

function priorites(r: ResumeAnalyse): ReponseAnalyse["priorites"] {
  const choisies: ReponseAnalyse["priorites"] = [];
  const prises = new Set<string>();
  const ajouter = (nom: string | null, titre: string, justification: string) => {
    if (choisies.length >= r.regles.nombre_maximum_de_priorites || (nom && prises.has(nom))) return;
    if (nom) prises.add(nom);
    choisies.push({ titre, justification });
  };

  // 1. Ce qui recule : médiane en baisse d'au moins 1 point, la plus basse d'abord.
  for (const e of r.epreuves_mesurees.filter((x) => x.tendance === "baisse").sort((a, b) => a.mediane_5_dernieres - b.mediane_5_dernieres)) {
    ajouter(
      e.nom,
      `Reprendre ${e.nom} sur Pilotest`,
      `Médiane des 5 derniers exercices réalisés : ${nb(e.mediane_5_dernieres)}, contre ${nb(e.mediane_5_precedentes!)} sur les 5 précédents.`,
    );
  }
  // 2. Le niveau le plus bas parmi les épreuves mesurées (4 ou moins).
  for (const e of [...r.epreuves_mesurees].sort((a, b) => a.mediane_5_dernieres - b.mediane_5_dernieres)) {
    if (e.mediane_5_dernieres > 4 || choisies.length >= 2) break;
    ajouter(
      e.nom,
      `Travailler ${e.nom} sur Pilotest`,
      `Médiane de ${nb(e.mediane_5_dernieres)} sur ${nb(r.regles.echelle_stanine[1])} sur tes 5 derniers exercices réalisés (meilleure : ${nb(e.meilleure_stanine)}).`,
    );
  }
  // 3. La régularité, si elle a baissé.
  const sem = r.global.semaines_actives_sur_les_8_dernieres;
  if (sem <= 4) {
    ajouter(
      null,
      "Retrouver un rythme régulier",
      `${s(sem, "semaine")} avec au moins un exercice réalisé sur les 8 dernières : de courtes séances fréquentes comptent davantage que de longues séances espacées.`,
    );
  }
  // 4. Compléter l'épreuve la plus proche du seuil de mesure.
  const proche = [...r.epreuves_trop_peu_de_donnees].sort((a, b) => b.tentatives - a.tentatives)[0];
  if (proche) {
    ajouter(
      proche.nom,
      `Compléter ${proche.nom}`,
      `${s(proche.tentatives, "exercice réalisé", "exercices réalisés")} pour l'instant : il en faut ${nb(r.regles.tentatives_minimum_par_epreuve)} pour mesurer ton niveau.`,
    );
  }
  // 5. Sinon, consolider l'épreuve mesurée la plus basse restante.
  for (const e of [...r.epreuves_mesurees].sort((a, b) => a.mediane_5_dernieres - b.mediane_5_dernieres)) {
    ajouter(e.nom, `Consolider ${e.nom} sur Pilotest`, `Médiane de ${nb(e.mediane_5_dernieres)} sur tes 5 derniers exercices réalisés.`);
  }
  return choisies;
}

export function redigerSansIA(r: ResumeAnalyse): ReponseAnalyse {
  return { bilan: bilan(r), priorites: priorites(r) };
}
