"use client";

import { useSyncExternalStore } from "react";

const disponible = () => typeof window !== "undefined" && "speechSynthesis" in window;

/** Lit un texte avec la voix anglaise de l'appareil (gratuite, rien n'est envoyé à MyCadet). */
export function parler(texte: string, vitesse = 0.95) {
  if (!disponible()) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texte);
  u.lang = "en-GB";
  u.rate = vitesse;
  const voix = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith("en-GB")) ?? window.speechSynthesis.getVoices().find((v) => v.lang.startsWith("en"));
  if (voix) u.voice = voix;
  window.speechSynthesis.speak(u);
}

const rien = () => () => {};

export function BoutonEcouter({ texte, libelle = "Écouter", vitesse }: { texte: string; libelle?: string; vitesse?: number }) {
  const ok = useSyncExternalStore(rien, disponible, () => false);
  if (!ok) return <span className="text-xs text-doux">Lecture à voix haute indisponible sur cet appareil.</span>;
  return (
    <button
      type="button"
      onClick={() => parler(texte, vitesse)}
      className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-encre px-4 py-2 text-sm font-semibold"
    >
      <span aria-hidden>▶</span> {libelle}
    </button>
  );
}
