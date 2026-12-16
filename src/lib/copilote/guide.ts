/**
 * Mode « guide » du copilote : réponses gratuites, rédigées à la main, qui expliquent
 * l'application et renvoient vers ses pages. Aucune information de sélection n'y est
 * inventée : pour le déroulement des épreuves, le guide renvoie vers les fiches Cours,
 * qui portent leur niveau de fiabilité (N1 à N4), leur source et leur date.
 */

export type Lien = { href: string; libelle: string };
export type ReponseGuide = { texte: string; liens: Lien[] };

type Sujet = { motsCles: string[]; texte: string; liens: Lien[] };

const SUJETS: Sujet[] = [
  {
    motsCles: ["import", "importer", "csv", "fichier", "telecharger", "resultat pilotest", "ajouter mes resultats", "export"],
    texte:
      "Pour importer tes résultats : sur Pilotest, ouvre « Tous mes résultats », descends tout en bas et clique sur « Télécharger le fichier CSV ». Ensuite, dans Résultats, choisis ce fichier. Tu peux réimporter tout ton historique : seuls les nouveaux exercices sont ajoutés. MyCadet ne se connecte jamais à Pilotest et ne te demande jamais ton mot de passe.",
    liens: [{ href: "/resultats", libelle: "Importer mes résultats" }],
  },
  {
    motsCles: ["mot de passe pilotest", "identifiant", "connecter pilotest", "synchroniser", "automatique"],
    texte:
      "MyCadet ne se connecte pas à Pilotest à ta place et ne te demandera jamais ton mot de passe Pilotest. C'est toi qui télécharges ton fichier CSV et qui l'importes : tu gardes la main sur tes données.",
    liens: [{ href: "/resultats", libelle: "Voir comment importer" }],
  },
  {
    motsCles: ["stanine", "note", "score", "sur 9", "niveau"],
    texte:
      "Une stanine est une note de 1 à 9 que Pilotest donne à chaque tentative. MyCadet les affiche telles quelles, sans jamais les modifier, puis calcule ta moyenne et ta tendance par épreuve. Une tendance n'est calculée que s'il y a assez de tentatives.",
    liens: [{ href: "/resultats", libelle: "Mes résultats par épreuve" }],
  },
  {
    motsCles: ["indice", "preparation", "pourcentage", "chance", "chances", "probabilite", "reussir", "admis", "prêt", "pret"],
    texte:
      "L'indice de préparation résume ton entraînement (résultats Pilotest, épreuves couvertes, régularité, anglais, culture). C'est une aide pour t'organiser, jamais une probabilité de réussite : personne ne peut prédire le résultat d'une sélection. Le détail de chaque composante est affiché sous l'indice.",
    liens: [{ href: "/", libelle: "Voir mon indice dans le Carnet" }],
  },
  {
    motsCles: ["programme", "seance", "seances", "planning", "organiser", "semaine", "jour", "combien de temps", "minutes"],
    texte:
      "Ton programme propose des séances courtes sur Pilotest, réparties sur la semaine selon le nombre de séances et la durée que tu as choisis. Il met en avant les épreuves à consolider. Rien n'est imposé : coche une séance quand tu l'as faite, décale-la si besoin, sans pression.",
    liens: [{ href: "/programme", libelle: "Ouvrir mon programme" }],
  },
  {
    motsCles: ["compte a rebours", "date", "session", "quand", "echeance", "calendrier"],
    texte:
      "Choisis la session PSY0 que tu vises dans Programme : le compte à rebours du Carnet se règle dessus. Les dates affichées viennent des sources indiquées à côté de chaque échéance.",
    liens: [{ href: "/programme#echeances", libelle: "Choisir ma session" }],
  },
  {
    motsCles: ["psy0", "psy 0", "premiere epreuve", "tests psychotechniques", "psychotechnique"],
    texte:
      "Pour savoir comment se déroule la PSY0, lis les fiches Cours : chacune indique son niveau de fiabilité (N1 à N4), sa source et sa date. Je ne te donne pas d'exercice de test : l'entraînement se fait sur Pilotest.",
    liens: [{ href: "/cours/psy0", libelle: "Cours PSY0" }],
  },
  {
    motsCles: ["psy1", "psy 1", "deuxieme epreuve"],
    texte:
      "Tout ce que MyCadet sait de la PSY1 est dans les fiches Cours, avec leur niveau de fiabilité, leur source et leur date. Je n'invente rien sur les sélections.",
    liens: [{ href: "/cours/psy1", libelle: "Cours PSY1" }],
  },
  {
    motsCles: ["psy2", "psy 2", "entretien", "groupe", "epreuve de groupe", "motivation"],
    texte:
      "Les fiches PSY2 t'aident à préparer ce qui peut l'être (ton parcours, ta motivation). L'épreuve de groupe est confidentielle : MyCadet n'en donne aucun contenu.",
    liens: [{ href: "/cours/psy2", libelle: "Cours PSY2" }],
  },
  {
    motsCles: ["fiabilite", "n1", "n2", "n3", "n4", "source", "officiel", "temoignage", "vrai"],
    texte:
      "Chaque information de sélection porte un niveau : N1 pour une source officielle, puis N2 à N4 pour des sources de moins en moins sûres (jusqu'aux témoignages). Un témoignage n'est jamais présenté comme officiel. Regarde toujours la source et la date de la fiche.",
    liens: [{ href: "/cours", libelle: "Parcourir les cours" }],
  },
  {
    motsCles: ["anglais", "english", "vocabulaire", "ecoute", "oral", "toeic"],
    texte:
      "L'espace Anglais propose un test de niveau, du vocabulaire aéronautique, de l'écoute et de l'oral. Ton niveau d'anglais compte dans ton indice de préparation.",
    liens: [{ href: "/anglais", libelle: "Ouvrir l'anglais" }],
  },
  {
    motsCles: ["culture", "aeronautique", "avion", "quiz", "aviation"],
    texte:
      "La culture aéronautique se travaille avec les fiches et le quiz de Cours. Le quiz compte aussi dans ton indice.",
    liens: [{ href: "/cours/culture", libelle: "Culture aéronautique" }],
  },
  {
    motsCles: ["premium", "prix", "abonnement", "payer", "gratuit", "tarif", "resilier", "essai", "carte bancaire"],
    texte:
      "Le suivi de tes résultats reste gratuit. Premium ouvre tous les cours, toute la culture aéronautique et tout l'anglais, avec un essai gratuit. Tu peux résilier à tout moment depuis ton profil. Le paiement passe par Stripe : MyCadet ne garde aucune donnée bancaire.",
    liens: [
      { href: "/tarifs", libelle: "Voir les tarifs" },
      { href: "/profil", libelle: "Mon abonnement" },
    ],
  },
  {
    motsCles: ["installer", "installation", "iphone", "ecran d'accueil", "application", "telephone", "android", "pwa"],
    texte:
      "MyCadet s'installe comme une appli : sur iPhone, ouvre le site dans Safari, touche Partager puis « Sur l'écran d'accueil ». Le tutoriel complet est dans ton profil.",
    liens: [{ href: "/installer", libelle: "Tutoriel d'installation" }],
  },
  {
    motsCles: ["notification", "rappel", "alerte", "prevenir"],
    texte: "Les rappels d'entraînement t'envoient un petit message après trois jours sans séance ni import, et s'arrêtent dès que tu reprends. Tu les actives ou les coupes depuis ton profil, quand tu veux.",
    liens: [{ href: "/profil", libelle: "Réglages du profil" }],
  },
  {
    motsCles: ["avatar", "personnage", "photo", "teint", "pilote femme", "pilote homme"],
    texte:
      "Ton personnage pilote suit l'avatar choisi dans ton profil : pilote femme ou homme, et teint de peau. Change-le quand tu veux.",
    liens: [{ href: "/profil", libelle: "Choisir mon avatar" }],
  },
  {
    motsCles: ["ami", "amis", "classement", "communaute", "pseudo"],
    texte:
      "Ajoute des amis avec leur pseudo pour comparer votre régularité dans le classement du Carnet. Tu décides de ce que tu partages.",
    liens: [{ href: "/communaute", libelle: "Communauté" }],
  },
  {
    motsCles: ["donnees", "confidentialite", "supprimer mon compte", "rgpd", "vie privee", "securite"],
    texte:
      "Tes données sont hébergées dans l'Union européenne. Tu peux supprimer ton compte et tes données depuis ton profil. Tout est détaillé dans la page Confidentialité.",
    liens: [
      { href: "/confidentialite", libelle: "Confidentialité" },
      { href: "/profil", libelle: "Mon profil" },
    ],
  },
  {
    motsCles: ["air france", "officiel", "partenaire", "affilie", "lien avec"],
    texte:
      "MyCadet est une application indépendante : elle n'a aucun lien avec Air France et ne parle pas en son nom. Pour les informations officielles, réfère-toi toujours au site de recrutement de la compagnie.",
    liens: [{ href: "/cours", libelle: "Fiches et sources" }],
  },
  {
    motsCles: ["stress", "motivation", "decourage", "fatigue", "peur", "doute", "rate", "echec"],
    texte:
      "C'est normal d'avoir des hauts et des bas. Mieux vaut des séances courtes et régulières que de longues séances épuisantes. Si une semaine passe sans entraînement, reprends simplement là où tu en es : ton programme s'adapte.",
    liens: [{ href: "/programme", libelle: "Reprendre mon programme" }],
  },
];

export const SUGGESTIONS = [
  "Comment importer mes résultats ?",
  "C'est quoi une stanine ?",
  "Que veut dire mon indice ?",
  "Comment marche mon programme ?",
];

const RACCOURCIS: Lien[] = [
  { href: "/resultats", libelle: "Résultats" },
  { href: "/programme", libelle: "Programme" },
  { href: "/cours", libelle: "Cours" },
];

export function normaliser(texte: string) {
  return texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Choisit la réponse dont les mots-clés correspondent le mieux à la question. */
export function repondreGuide(question: string): ReponseGuide {
  const q = ` ${normaliser(question)} `;
  let meilleur: Sujet | null = null;
  let score = 0;
  for (const sujet of SUJETS) {
    let s = 0;
    for (const mot of sujet.motsCles) {
      const m = normaliser(mot);
      if (q.includes(` ${m} `)) s += m.includes(" ") ? 3 : 2;
      else if (m.length >= 5 && q.includes(m)) s += 1;
    }
    if (s > score) {
      score = s;
      meilleur = sujet;
    }
  }
  if (meilleur) return { texte: meilleur.texte, liens: meilleur.liens };
  if (/^(salut|bonjour|hello|coucou|hey|yo)\b/.test(q.trim())) {
    return {
      texte: "Salut ! Je suis ton copilote. Pose-moi une question sur l'appli : importer tes résultats, ton programme, ton indice, les cours…",
      liens: RACCOURCIS,
    };
  }
  if (/\bmerci\b/.test(q)) return { texte: "Avec plaisir ! Bon vol et bon entraînement.", liens: [] };
  return {
    texte:
      "Je n'ai pas encore de réponse précise à cette question. Je connais bien l'appli : l'import de tes résultats Pilotest, les stanines, ton indice, ton programme, les cours, l'anglais et l'abonnement. Essaie de reformuler, ou ouvre directement une page :",
    liens: RACCOURCIS,
  };
}
