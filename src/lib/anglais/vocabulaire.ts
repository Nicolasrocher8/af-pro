// Vocabulaire aéronautique en révisions espacées (système de Leitner, 6 boîtes).
// Liste écrite pour MyCadet ; les traductions sont celles d'usage courant en français.

export type Carte = { id: string; theme: string; en: string; fr: string; exemple: string };

export const CARTES: Carte[] = [
  // Au sol
  { id: "runway", theme: "Au sol", en: "runway", fr: "piste", exemple: "The aircraft lined up on the runway." },
  { id: "taxiway", theme: "Au sol", en: "taxiway", fr: "voie de circulation", exemple: "Follow the taxiway to the holding point." },
  { id: "apron", theme: "Au sol", en: "apron", fr: "aire de trafic", exemple: "The aircraft is parked on the apron." },
  { id: "gate", theme: "Au sol", en: "gate", fr: "porte d'embarquement", exemple: "Boarding will start at gate 32." },
  { id: "holding-point", theme: "Au sol", en: "holding point", fr: "point d'attente", exemple: "Hold short at the holding point." },
  { id: "pushback", theme: "Au sol", en: "pushback", fr: "repoussage", exemple: "We are ready for pushback." },
  { id: "refuelling", theme: "Au sol", en: "refuelling", fr: "avitaillement en carburant", exemple: "Refuelling will take twenty minutes." },
  { id: "ground-crew", theme: "Au sol", en: "ground crew", fr: "personnel au sol", exemple: "The ground crew removed the chocks." },

  // L'avion
  { id: "wing", theme: "L'avion", en: "wing", fr: "aile", exemple: "Most of the lift is produced by the wings." },
  { id: "fuselage", theme: "L'avion", en: "fuselage", fr: "fuselage", exemple: "The fuselage was inspected for damage." },
  { id: "landing-gear", theme: "L'avion", en: "landing gear", fr: "train d'atterrissage", exemple: "The landing gear is down and locked." },
  { id: "flaps", theme: "L'avion", en: "flaps", fr: "volets", exemple: "Set flaps for take-off." },
  { id: "rudder", theme: "L'avion", en: "rudder", fr: "gouverne de direction", exemple: "The rudder controls the aircraft around the yaw axis." },
  { id: "elevator", theme: "L'avion", en: "elevator", fr: "gouverne de profondeur", exemple: "The elevator controls pitch." },
  { id: "aileron", theme: "L'avion", en: "aileron", fr: "aileron", exemple: "The ailerons control roll." },
  { id: "cockpit", theme: "L'avion", en: "flight deck", fr: "poste de pilotage", exemple: "Only crew members are allowed on the flight deck." },
  { id: "engine", theme: "L'avion", en: "engine", fr: "moteur", exemple: "The aircraft has two engines under the wings." },
  { id: "fuel-tank", theme: "L'avion", en: "fuel tank", fr: "réservoir de carburant", exemple: "Part of the fuel is stored in the wing tanks." },

  // Le vol
  { id: "take-off", theme: "Le vol", en: "take-off", fr: "décollage", exemple: "Take-off is planned for 8:45." },
  { id: "climb", theme: "Le vol", en: "climb", fr: "montée", exemple: "Climb to flight level 120." },
  { id: "cruise", theme: "Le vol", en: "cruise", fr: "croisière", exemple: "Our cruising altitude will be 36,000 feet." },
  { id: "descent", theme: "Le vol", en: "descent", fr: "descente", exemple: "We will start our descent in ten minutes." },
  { id: "approach", theme: "Le vol", en: "approach", fr: "approche", exemple: "The approach was stable." },
  { id: "landing", theme: "Le vol", en: "landing", fr: "atterrissage", exemple: "The landing was smooth despite the wind." },
  { id: "go-around", theme: "Le vol", en: "go-around", fr: "remise des gaz", exemple: "The crew decided to go around." },
  { id: "diversion", theme: "Le vol", en: "diversion", fr: "déroutement", exemple: "Fog forced a diversion to Lyon." },
  { id: "holding", theme: "Le vol", en: "holding pattern", fr: "circuit d'attente", exemple: "We entered a holding pattern over the beacon." },
  { id: "altitude", theme: "Le vol", en: "altitude", fr: "altitude", exemple: "Maintain your present altitude." },
  { id: "heading", theme: "Le vol", en: "heading", fr: "cap", exemple: "Turn right heading 270." },
  { id: "airspeed", theme: "Le vol", en: "airspeed", fr: "vitesse air", exemple: "Reduce airspeed to 220 knots." },

  // Météo
  { id: "headwind", theme: "Météo", en: "headwind", fr: "vent de face", exemple: "A strong headwind slowed us down." },
  { id: "tailwind", theme: "Météo", en: "tailwind", fr: "vent arrière", exemple: "A tailwind shortened the flight." },
  { id: "crosswind", theme: "Météo", en: "crosswind", fr: "vent de travers", exemple: "The crosswind made the landing difficult." },
  { id: "turbulence", theme: "Météo", en: "turbulence", fr: "turbulences", exemple: "We expect light turbulence during the descent." },
  { id: "visibility", theme: "Météo", en: "visibility", fr: "visibilité", exemple: "Visibility is down to 800 metres in fog." },
  { id: "icing", theme: "Météo", en: "icing", fr: "givrage", exemple: "Icing conditions are reported above 5,000 feet." },
  { id: "thunderstorm", theme: "Météo", en: "thunderstorm", fr: "orage", exemple: "We deviated to avoid a thunderstorm." },
  { id: "forecast", theme: "Météo", en: "forecast", fr: "prévision", exemple: "The forecast shows rain this afternoon." },

  // Radio et procédures
  { id: "clearance", theme: "Radio et procédures", en: "clearance", fr: "autorisation (du contrôle)", exemple: "We received our departure clearance." },
  { id: "readback", theme: "Radio et procédures", en: "readback", fr: "collationnement", exemple: "A correct readback confirms the instruction." },
  { id: "air-traffic-control", theme: "Radio et procédures", en: "air traffic control", fr: "contrôle aérien", exemple: "Air traffic control cleared us to land." },
  { id: "mayday", theme: "Radio et procédures", en: "mayday", fr: "message de détresse", exemple: "Mayday is used only in a distress situation." },
  { id: "checklist", theme: "Radio et procédures", en: "checklist", fr: "liste de vérification", exemple: "Complete the before take-off checklist." },
  { id: "briefing", theme: "Radio et procédures", en: "briefing", fr: "briefing, exposé préparatoire", exemple: "The crew briefing starts one hour before departure." },
  { id: "delay", theme: "Radio et procédures", en: "delay", fr: "retard", exemple: "We apologise for the delay." },
  { id: "boarding", theme: "Radio et procédures", en: "boarding", fr: "embarquement", exemple: "Boarding is now complete." },
  { id: "first-officer", theme: "Radio et procédures", en: "first officer", fr: "copilote, officier pilote de ligne", exemple: "The first officer is flying this leg." },
  { id: "captain", theme: "Radio et procédures", en: "captain", fr: "commandant de bord", exemple: "The captain has overall authority on board." },

  // Notions avancées
  { id: "situational-awareness", theme: "Notions avancées", en: "situational awareness", fr: "conscience de la situation", exemple: "Good situational awareness helps the crew anticipate changing conditions." },
  { id: "task-saturation", theme: "Notions avancées", en: "task saturation", fr: "surcharge de tâches", exemple: "The crew declared task saturation and requested a moment to review the plan." },
  { id: "wake-turbulence", theme: "Notions avancées", en: "wake turbulence", fr: "turbulence de sillage", exemple: "Maintain the required separation to avoid wake turbulence." },
  { id: "wind-shear", theme: "Notions avancées", en: "wind shear", fr: "cisaillement du vent", exemple: "The warning system alerted the pilots to wind shear on short final." },
  { id: "microburst", theme: "Notions avancées", en: "microburst", fr: "rafale descendante intense", exemple: "A microburst can cause a sudden loss of airspeed close to the ground." },
  { id: "structural-icing", theme: "Notions avancées", en: "structural icing", fr: "givrage de la cellule", exemple: "Structural icing may affect the aircraft's lift and handling." },
  { id: "hydraulic-failure", theme: "Notions avancées", en: "hydraulic failure", fr: "panne hydraulique", exemple: "The crew followed the checklist after a hydraulic failure." },
  { id: "rejected-takeoff", theme: "Notions avancées", en: "rejected take-off", fr: "décollage interrompu", exemple: "The captain ordered a rejected take-off after an engine warning." },
  { id: "emergency-descent", theme: "Notions avancées", en: "emergency descent", fr: "descente d'urgence", exemple: "The pilots initiated an emergency descent following a cabin pressure warning." },
  { id: "minimum-equipment-list", theme: "Notions avancées", en: "minimum equipment list", fr: "liste minimale d'équipements", exemple: "The defect was assessed against the aircraft's minimum equipment list." },
  { id: "runway-excursion", theme: "Notions avancées", en: "runway excursion", fr: "sortie de piste", exemple: "Investigators examined the runway excursion after the aircraft came to a stop." },
  { id: "controlled-flight-terrain", theme: "Notions avancées", en: "controlled flight into terrain", fr: "impact sans perte de contrôle avec le relief", exemple: "Terrain awareness systems are designed to reduce the risk of controlled flight into terrain." },
  { id: "decision-making", theme: "Notions avancées", en: "decision-making", fr: "prise de décision", exemple: "Effective decision-making depends on clear communication and reliable information." },
  { id: "mitigate", theme: "Notions avancées", en: "to mitigate", fr: "atténuer, réduire (un risque)", exemple: "The crew took steps to mitigate the effects of the crosswind." },
  { id: "fatigue-risk-management", theme: "Notions avancées", en: "fatigue risk management", fr: "gestion du risque lié à la fatigue", exemple: "Fatigue risk management helps operators identify and reduce fatigue-related hazards." },
  { id: "divert", theme: "Notions avancées", en: "to divert", fr: "dériver vers un autre aérodrome", exemple: "The aircraft had to divert because the destination airport was closed." },
];

/** Intervalle en jours avant le prochain passage, selon la boîte (1 à 6). */
export const INTERVALLES = [1, 2, 4, 8, 16, 32] as const;
export const NOUVELLES_PAR_JOUR = 10;

const plusJours = (jour: string, n: number) => {
  const d = new Date(`${jour}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** Après une réponse : su → boîte suivante ; pas su → retour en boîte 1, revu demain. */
export function apresReponse(boite: number | null, su: boolean, aujourdhui: string) {
  const nouvelle = su ? Math.min(6, (boite ?? 0) + 1) : 1;
  return { boite: nouvelle, prochaine_le: plusJours(aujourdhui, INTERVALLES[nouvelle - 1]) };
}

export type Revision = { carte: string; boite: number; prochaine_le: string };

/** Cartes à revoir aujourd'hui (dues), puis de nouvelles cartes jamais vues, dans l'ordre de la liste. */
export function sessionDuJour(revisions: Revision[], aujourdhui: string, nouvellesVuesAujourdhui = 0) {
  const vues = new Map(revisions.map((r) => [r.carte, r]));
  const dues = CARTES.filter((c) => {
    const r = vues.get(c.id);
    return r && r.prochaine_le <= aujourdhui;
  });
  const place = Math.max(0, NOUVELLES_PAR_JOUR - nouvellesVuesAujourdhui);
  const nouvelles = CARTES.filter((c) => !vues.has(c.id)).slice(0, place);
  return { dues, nouvelles, apprises: revisions.filter((r) => r.boite >= 4).length };
}
