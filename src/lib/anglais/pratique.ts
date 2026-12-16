// Écoute et expression orale : textes et situations écrits pour MyCadet.
// Les textes sont fictifs ; ils ne reproduisent aucune épreuve d'Air France.

export type QuestionEcoute = { enonce: string; choix: string[]; bonne: number };
export type Ecoute = { id: string; titre: string; niveau: "B1" | "B2" | "C1"; texte: string; questions: QuestionEcoute[] };

export const ECOUTES: Ecoute[] = [
  {
    id: "annonce-bienvenue",
    titre: "Une annonce à bord",
    niveau: "B1",
    texte:
      "Good morning, ladies and gentlemen, and welcome aboard this flight to Dublin. Our flight time today will be one hour and forty minutes. " +
      "The weather in Dublin is cloudy, with a temperature of nine degrees. Shortly after take-off, the cabin crew will serve drinks and a light snack. " +
      "Please make sure your seat belt is fastened whenever you are seated, as we may encounter some turbulence during the climb. " +
      "We wish you a pleasant flight.",
    questions: [
      { enonce: "How long is the flight?", choix: ["One hour", "One hour and forty minutes", "Two hours and fourteen minutes"], bonne: 1 },
      { enonce: "What is the weather like at the destination?", choix: ["Sunny and warm", "Cloudy, nine degrees", "Rainy, nineteen degrees"], bonne: 1 },
      { enonce: "When might there be turbulence?", choix: ["During the climb", "During the landing", "During the meal"], bonne: 0 },
    ],
  },
  {
    id: "retard-porte",
    titre: "Un retard à la porte",
    niveau: "B1",
    texte:
      "This is an announcement for passengers travelling to Lisbon. Due to a technical check on the aircraft, departure will be delayed by approximately forty-five minutes. " +
      "Boarding is now expected to start at eleven fifteen from gate twenty-two, instead of gate eighteen. " +
      "Passengers with connecting flights in Lisbon are kindly asked to speak to a member of staff at the desk. We apologise for the inconvenience.",
    questions: [
      { enonce: "Why is the flight delayed?", choix: ["Bad weather", "A technical check", "A missing crew member"], bonne: 1 },
      { enonce: "Which gate will passengers board from?", choix: ["Gate eighteen", "Gate twenty", "Gate twenty-two"], bonne: 2 },
      { enonce: "Who should go to the desk?", choix: ["All passengers", "Passengers with connecting flights", "Passengers with children"], bonne: 1 },
    ],
  },
  {
    id: "parcours-pilote",
    titre: "Une pilote raconte son parcours",
    niveau: "B2",
    texte:
      "I didn't always want to be a pilot. At university I studied mechanical engineering, and it was only during an internship at an airport that I realised how much I enjoyed operations. " +
      "What surprised me most during training was not the flying itself, but the amount of teamwork involved. You constantly cross-check each other, and you learn to speak up when something doesn't look right. " +
      "If I had one piece of advice, it would be to stay curious and to accept feedback, even when it's hard to hear.",
    questions: [
      { enonce: "What did she study at university?", choix: ["Aviation management", "Mechanical engineering", "Foreign languages"], bonne: 1 },
      { enonce: "What surprised her most during training?", choix: ["How difficult the flying was", "How much teamwork was involved", "How short the training was"], bonne: 1 },
      { enonce: "What is her advice?", choix: ["Study as much theory as possible", "Stay curious and accept feedback", "Fly as many hours as possible"], bonne: 1 },
    ],
  },
  {
    id: "briefing-meteo",
    titre: "Un point météo avant le départ",
    niveau: "C1",
    texte:
      "Before we go, a quick word on the weather. The front that caused yesterday's disruption has moved east, but it has left behind low cloud and patches of fog along the coast. " +
      "Our destination is currently reporting visibility of around one thousand metres, which is expected to improve steadily as the morning goes on. " +
      "That said, we'll carry some extra fuel in case we need to hold or divert, and we'll review the latest report again before starting our descent.",
    questions: [
      { enonce: "What has the front left behind?", choix: ["Strong winds and rain", "Low cloud and patches of fog", "Thunderstorms inland"], bonne: 1 },
      { enonce: "How is the visibility at destination expected to change?", choix: ["It should improve during the morning", "It should get worse", "It will stay the same all day"], bonne: 0 },
      { enonce: "Why will they carry extra fuel?", choix: ["Because the aircraft is heavier", "In case they need to hold or divert", "Because fuel is cheaper at departure"], bonne: 1 },
    ],
  },
];

export type Situation = { id: string; consigne: string; pistes: string[]; modele: string };

export const SITUATIONS: Situation[] = [
  {
    id: "presentation",
    consigne: "Introduce yourself in about one minute: your background, your studies, and one thing you enjoy outside work.",
    pistes: ["Your name and where you are from", "What you study or do now", "A hobby, with one concrete detail"],
    modele:
      "Hello, my name is Alex and I'm from Nantes. I'm currently in my second year of an engineering degree, where I focus on mechanics. " +
      "Outside my studies, I play in a football team every weekend, which taught me a lot about communication under pressure.",
  },
  {
    id: "motivation",
    consigne: "Explain why you want to become an airline pilot.",
    pistes: ["When the idea came to you", "What attracts you in the job", "What you have done to find out more"],
    modele:
      "I first thought about it when I visited a cockpit as a teenager. What attracts me is the combination of technical skills and teamwork. " +
      "Since then, I've talked to several pilots and read a lot about the training, and I'm aware it's demanding, which motivates me even more.",
  },
  {
    id: "travail-equipe",
    consigne: "Describe a situation where you solved a problem as part of a team.",
    pistes: ["The situation", "What you did yourself", "The result and what you learned"],
    modele:
      "During a student project, our prototype failed two days before the deadline. I suggested we split the tests between us and share results every two hours. " +
      "We found the fault in time, and I learned that clear, regular communication matters more than working longer hours.",
  },
  {
    id: "erreur",
    consigne: "Tell me about a mistake you made and what you learned from it.",
    pistes: ["What happened", "How you realised it", "What you changed afterwards"],
    modele:
      "Last year I misread the date of an exam and arrived unprepared for one subject. I realised it the day before. " +
      "Since then, I always double-check important dates and write them in a shared calendar. It sounds simple, but it has worked.",
  },
  {
    id: "dernier-voyage",
    consigne: "Describe your last trip by plane or by train.",
    pistes: ["Where and when", "How it went", "Something you noticed or remember"],
    modele:
      "Last summer I flew to Rome to visit a friend. The flight was slightly delayed because of a storm, but the crew kept us informed, " +
      "which made the wait much easier. I remember being impressed by how calm the captain sounded during the announcements.",
  },
  {
    id: "desaccord",
    consigne: "What would you do if you disagreed with a colleague's decision?",
    pistes: ["Listen first", "Explain your point with facts", "Find a decision together"],
    modele:
      "First, I would make sure I understood their reasoning by asking questions. Then I would explain my concern with facts, not feelings. " +
      "If we still disagreed, I would suggest a way to check who is right, or follow the agreed procedure.",
  },
];
