export const GROUPES_AVIONS_LIGNE = [
  {
    constructeur: "Airbus",
    avions: [
      ["airbus-a220-100", "A220-100"], ["airbus-a220-300", "A220-300"], ["airbus-a300", "A300"], ["airbus-a310", "A310"],
      ["airbus-a318", "A318"], ["airbus-a319", "A319"], ["airbus-a320", "A320"], ["airbus-a320neo", "A320neo"],
      ["airbus-a321", "A321"], ["airbus-a321neo", "A321neo"], ["airbus-a330", "A330"], ["airbus-a330neo", "A330neo"],
      ["airbus-a340", "A340"], ["airbus-a350", "A350"], ["airbus-a380", "A380"],
    ],
  },
  {
    constructeur: "Boeing",
    avions: [
      ["boeing-707", "707"], ["boeing-717", "717"], ["boeing-727", "727"], ["boeing-737", "737 Original"],
      ["boeing-737-classic", "737 Classic"], ["boeing-737-ng", "737 Next Generation"], ["boeing-737-max", "737 MAX"],
      ["boeing-747", "747"], ["boeing-757", "757"], ["boeing-767", "767"], ["boeing-777", "777"],
      ["boeing-777x", "777X"], ["boeing-787", "787 Dreamliner"],
    ],
  },
  {
    constructeur: "Embraer",
    avions: [
      ["embraer-erj-135", "ERJ-135"], ["embraer-erj-140", "ERJ-140"], ["embraer-erj-145", "ERJ-145"],
      ["embraer-e170", "E170"], ["embraer-e175", "E175"], ["embraer-e190", "E190"], ["embraer-e195", "E195"],
      ["embraer-e175-e2", "E175-E2"], ["embraer-e190-e2", "E190-E2"], ["embraer-e195-e2", "E195-E2"],
    ],
  },
  {
    constructeur: "ATR",
    avions: [["atr-42", "ATR 42"], ["atr-72", "ATR 72"]],
  },
  {
    constructeur: "De Havilland Canada",
    avions: [
      ["dash-8-100", "Dash 8-100"], ["dash-8-200", "Dash 8-200"], ["dash-8-300", "Dash 8-300"], ["dash-8-400", "Dash 8-400 / Q400"],
    ],
  },
  {
    constructeur: "Bombardier",
    avions: [
      ["bombardier-crj-100-200", "CRJ100 / CRJ200"], ["bombardier-crj-550", "CRJ550"], ["bombardier-crj-700", "CRJ700"],
      ["bombardier-crj-900", "CRJ900"], ["bombardier-crj-1000", "CRJ1000"],
    ],
  },
  {
    constructeur: "McDonnell Douglas",
    avions: [
      ["mcdonnell-douglas-dc-8", "DC-8"], ["mcdonnell-douglas-dc-9", "DC-9"], ["mcdonnell-douglas-dc-10", "DC-10"],
      ["mcdonnell-douglas-md-11", "MD-11"], ["mcdonnell-douglas-md-80", "MD-80"], ["mcdonnell-douglas-md-90", "MD-90"],
    ],
  },
  {
    constructeur: "Autres avions de ligne",
    avions: [
      ["fokker-f27", "Fokker F27"], ["fokker-f50", "Fokker 50"], ["fokker-f70", "Fokker 70"], ["fokker-f100", "Fokker 100"],
      ["saab-340", "Saab 340"], ["saab-2000", "Saab 2000"], ["dornier-328", "Dornier 328"],
      ["bae-146", "BAe 146"], ["avro-rj", "Avro RJ"], ["comac-c909", "COMAC C909 / ARJ21"], ["comac-c919", "COMAC C919"],
      ["sukhoi-superjet-100", "Sukhoi Superjet 100"], ["ilyushin-il-62", "Ilyushin Il-62"], ["ilyushin-il-86", "Ilyushin Il-86"],
      ["ilyushin-il-96", "Ilyushin Il-96"], ["tupolev-tu-134", "Tupolev Tu-134"], ["tupolev-tu-154", "Tupolev Tu-154"],
      ["tupolev-tu-204-214", "Tupolev Tu-204 / Tu-214"], ["yakovlev-yak-40", "Yakovlev Yak-40"], ["yakovlev-yak-42", "Yakovlev Yak-42"],
      ["lockheed-l-1011", "Lockheed L-1011 TriStar"], ["lockheed-l-188", "Lockheed L-188 Electra"],
      ["concorde", "Concorde"], ["caravelle", "Sud Aviation Caravelle"], ["de-havilland-comet", "De Havilland Comet"],
      ["vickers-viscount", "Vickers Viscount"], ["vickers-vc10", "Vickers VC10"], ["hawker-siddeley-trident", "Hawker Siddeley Trident"],
      ["bac-one-eleven", "BAC One-Eleven"], ["autre", "Un autre avion de ligne"],
    ],
  },
] as const;

export const AVION_PREFERE_AUCUN = "aucun";

const AVIONS_LIGNE = GROUPES_AVIONS_LIGNE.flatMap((groupe) => groupe.avions.map(([valeur]) => valeur));

/** Renvoie null pour « aucun », l'identifiant valide, ou undefined si la valeur est inconnue. */
export function normaliserAvionPrefere(valeur: string): string | null | undefined {
  if (valeur === AVION_PREFERE_AUCUN) return null;
  return AVIONS_LIGNE.includes(valeur as (typeof AVIONS_LIGNE)[number]) ? valeur : undefined;
}
