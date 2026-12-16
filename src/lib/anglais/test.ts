// Test de niveau de MyCadet : 24 questions de grammaire et de vocabulaire, écrites pour MyCadet.
// Ce n'est pas l'épreuve d'Air France (dont le contenu n'est pas publié) ni une certification :
// le niveau obtenu est une estimation (N4). Il ne mesure ni l'écoute ni l'expression orale.

export const NIVEAUX_ANGLAIS = ["A2", "B1", "B2", "C1"] as const;
export type NiveauAnglais = (typeof NIVEAUX_ANGLAIS)[number];
export type Objectif = Exclude<NiveauAnglais, "A2">;

export type QuestionTest = { id: string; niveau: NiveauAnglais; enonce: string; choix: string[]; bonne: number };

export const QUESTIONS_TEST: QuestionTest[] = [
  { id: "a2-1", niveau: "A2", enonce: "The flight ___ at 10:30 tomorrow morning.", choix: ["leave", "leaves", "leaving", "is leave"], bonne: 1 },
  { id: "a2-2", niveau: "A2", enonce: "There aren't ___ seats left on this flight.", choix: ["some", "any", "no", "much"], bonne: 1 },
  { id: "a2-3", niveau: "A2", enonce: "I ___ to London last summer.", choix: ["go", "have gone", "went", "was go"], bonne: 2 },
  { id: "a2-4", niveau: "A2", enonce: "Please keep your seat belt fastened ___ the sign is on.", choix: ["while", "during", "for", "since"], bonne: 0 },
  { id: "a2-5", niveau: "A2", enonce: "The captain is ___ than the first officer.", choix: ["more experienced", "experienceder", "most experienced", "as experienced"], bonne: 0 },
  { id: "a2-6", niveau: "A2", enonce: "How ___ fuel do we need for this flight?", choix: ["many", "much", "lot", "few"], bonne: 1 },

  { id: "b1-1", niveau: "B1", enonce: "If the weather ___ bad, the flight will be delayed.", choix: ["is", "will be", "would be", "be"], bonne: 0 },
  { id: "b1-2", niveau: "B1", enonce: "She has been a pilot ___ 2019.", choix: ["for", "since", "from", "during"], bonne: 1 },
  { id: "b1-3", niveau: "B1", enonce: "The passengers were asked ___ their seats.", choix: ["return to", "to return to", "returning to", "returned to"], bonne: 1 },
  { id: "b1-4", niveau: "B1", enonce: "We couldn't land because the runway ___.", choix: ["was being repaired", "repaired", "was repairing", "has repaired"], bonne: 0 },
  { id: "b1-5", niveau: "B1", enonce: "I'm looking forward ___ you at the briefing.", choix: ["to see", "seeing", "to seeing", "see"], bonne: 2 },
  { id: "b1-6", niveau: "B1", enonce: "By the time we arrived at the gate, the aircraft ___.", choix: ["already left", "had already left", "has already left", "is already leaving"], bonne: 1 },

  { id: "b2-1", niveau: "B2", enonce: "If I ___ the forecast, I wouldn't have taken off.", choix: ["checked", "had checked", "have checked", "would check"], bonne: 1 },
  { id: "b2-2", niveau: "B2", enonce: "The crew ___ have noticed the warning light earlier: it was clearly visible.", choix: ["should", "must to", "ought", "need"], bonne: 0 },
  { id: "b2-3", niveau: "B2", enonce: "Not only ___ late, but it was also overbooked.", choix: ["the flight was", "was the flight", "the flight has been", "did the flight"], bonne: 1 },
  { id: "b2-4", niveau: "B2", enonce: "The engine damage was caused ___ a bird strike.", choix: ["from", "by", "of", "with"], bonne: 1 },
  { id: "b2-5", niveau: "B2", enonce: "She suggested ___ the departure until the storm had passed.", choix: ["to delay", "delaying", "delay", "us delay of"], bonne: 1 },
  { id: "b2-6", niveau: "B2", enonce: "The new checklist, ___ was introduced last year, has reduced errors.", choix: ["that", "which", "what", "who"], bonne: 1 },

  { id: "c1-1", niveau: "C1", enonce: "Hardly ___ the landing gear when the second alert sounded.", choix: ["we had retracted", "had we retracted", "we retracted", "did we retracted"], bonne: 1 },
  { id: "c1-2", niveau: "C1", enonce: "The investigators have ___ the possibility of a technical fault.", choix: ["ruled out", "ruled off", "put out", "taken off"], bonne: 0 },
  { id: "c1-3", niveau: "C1", enonce: "Had the crew been informed earlier, they ___ a different route.", choix: ["would choose", "would have chosen", "had chosen", "will have chosen"], bonne: 1 },
  { id: "c1-4", niveau: "C1", enonce: "Airlines are ___ constant pressure to cut costs.", choix: ["on", "under", "in", "at"], bonne: 1 },
  { id: "c1-5", niveau: "C1", enonce: "It's high time the procedure ___ updated.", choix: ["is", "was", "will be", "has been"], bonne: 1 },
  { id: "c1-6", niveau: "C1", enonce: "The captain's account was ___ by the flight data: every detail matched.", choix: ["corroborated", "collaborated", "contradicted", "corrupted"], bonne: 0 },
];

/** Questions envoyées au navigateur : sans la bonne réponse. */
export const questionsSansReponse = () => QUESTIONS_TEST.map(({ id, enonce, choix }) => ({ id, enonce, choix }));

/**
 * Niveau estimé : on part de A2 et on monte d'un niveau tant que 4 questions sur 6 au moins
 * de ce niveau sont justes. « A2 » veut dire « A2 ou moins ».
 */
export function corrigerTest(reponses: Record<string, number>) {
  const parNiveau = new Map<NiveauAnglais, number>();
  let bonnes = 0;
  const detail = QUESTIONS_TEST.map((q) => {
    const juste = reponses[q.id] === q.bonne;
    if (juste) {
      bonnes++;
      parNiveau.set(q.niveau, (parNiveau.get(q.niveau) ?? 0) + 1);
    }
    return { id: q.id, juste, bonne: q.bonne };
  });
  let niveau: NiveauAnglais = "A2";
  for (const n of ["B1", "B2", "C1"] as const) {
    const precedent = NIVEAUX_ANGLAIS[NIVEAUX_ANGLAIS.indexOf(n) - 1];
    if ((parNiveau.get(precedent) ?? 0) >= 4 && (parNiveau.get(n) ?? 0) >= 4) niveau = n;
    else break;
  }
  return { bonnes, total: QUESTIONS_TEST.length, niveau, detail };
}

/** Composante anglais de l'indice : niveau estimé rapporté à l'objectif, plafonné à 100. */
export function valeurAnglais(niveau: NiveauAnglais, objectif: Objectif) {
  const rang = (n: NiveauAnglais) => NIVEAUX_ANGLAIS.indexOf(n) + 1;
  return Math.min(100, Math.round((rang(niveau) / rang(objectif)) * 100));
}
