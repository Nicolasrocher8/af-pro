// Mise en forme légère des fiches, sans HTML : le texte est découpé en blocs que React affiche.
// Syntaxe acceptée : « ## titre », « ### sous-titre », « - puce », « 1. étape », « > encadré »,
// **gras**, `code` (codes météo, messages radio) et [lien](https://… ou /chemin-interne). Tout le reste reste du texte brut.

export type Segment =
  | { type: "texte"; texte: string }
  | { type: "gras"; texte: string }
  | { type: "code"; texte: string }
  | { type: "lien"; texte: string; url: string };

export type Bloc =
  | { type: "titre"; niveau: 2 | 3; segments: Segment[] }
  | { type: "paragraphe"; segments: Segment[] }
  | { type: "encadre"; segments: Segment[] }
  | { type: "liste"; ordonnee: boolean; elements: Segment[][] };

const LIEN_SUR = /^(https:\/\/[^\s)]+|\/[a-z0-9\-/#?=&]*)$/i;

export function segments(ligne: string): Segment[] {
  const sortie: Segment[] = [];
  const motif = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`/g;
  let dernier = 0;
  for (const m of ligne.matchAll(motif)) {
    if (m.index > dernier) sortie.push({ type: "texte", texte: ligne.slice(dernier, m.index) });
    if (m[1] !== undefined) sortie.push({ type: "gras", texte: m[1] });
    else if (m[4] !== undefined) sortie.push({ type: "code", texte: m[4] });
    else if (LIEN_SUR.test(m[3])) sortie.push({ type: "lien", texte: m[2], url: m[3] });
    else sortie.push({ type: "texte", texte: m[0] }); // lien refusé (javascript:, http:…) : affiché tel quel
    dernier = m.index + m[0].length;
  }
  if (dernier < ligne.length) sortie.push({ type: "texte", texte: ligne.slice(dernier) });
  return sortie;
}

export function blocs(corps: string): Bloc[] {
  const sortie: Bloc[] = [];
  let paragraphe: string[] = [];
  let encadre: string[] = [];
  let liste: { ordonnee: boolean; elements: Segment[][] } | null = null;

  const fermer = () => {
    if (paragraphe.length) sortie.push({ type: "paragraphe", segments: segments(paragraphe.join(" ")) });
    if (encadre.length) sortie.push({ type: "encadre", segments: segments(encadre.join(" ")) });
    if (liste) sortie.push({ type: "liste", ...liste });
    paragraphe = [];
    encadre = [];
    liste = null;
  };

  for (const brute of corps.replace(/\r\n?/g, "\n").split("\n")) {
    const ligne = brute.trim();
    if (!ligne) {
      fermer();
      continue;
    }
    const titre = /^(#{2,3})\s+(.+)$/.exec(ligne);
    const puce = /^[-*]\s+(.+)$/.exec(ligne);
    const etape = /^\d+[.)]\s+(.+)$/.exec(ligne);
    const citation = /^>\s?(.*)$/.exec(ligne);
    if (titre) {
      fermer();
      sortie.push({ type: "titre", niveau: titre[1].length as 2 | 3, segments: segments(titre[2]) });
    } else if (puce || etape) {
      const ordonnee = Boolean(etape);
      if (paragraphe.length || encadre.length || (liste && liste.ordonnee !== ordonnee)) fermer();
      liste ??= { ordonnee, elements: [] };
      liste.elements.push(segments((puce ?? etape)![1]));
    } else if (citation) {
      if (paragraphe.length || liste) fermer();
      encadre.push(citation[1]);
    } else if (liste && /^\s{2,}/.test(brute)) {
      // Suite d'une puce sur la ligne suivante, indentée.
      const dernier = liste.elements[liste.elements.length - 1];
      dernier.push({ type: "texte", texte: " " }, ...segments(ligne));
    } else {
      if (liste || encadre.length) fermer();
      paragraphe.push(ligne);
    }
  }
  fermer();
  return sortie;
}
