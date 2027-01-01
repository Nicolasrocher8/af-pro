"use client";

import { useEffect, useState } from "react";

const CLE = "mycadet-profil-aeronautique";

type DonneesAero = {
  langue: string;
  sexe: string;
  annee: string;
  niveau: string;
  situation: string;
  licences: string;
  qualification: string;
  heures: string;
  recherche: boolean;
  mot: string;
};

const VIDE: DonneesAero = {
  langue: "francophone", sexe: "", annee: "", niveau: "", situation: "", licences: "", qualification: "", heures: "", recherche: false, mot: "",
};

export function ProfilAeronautique() {
  const [donnees, setDonnees] = useState(VIDE);
  const [enregistre, setEnregistre] = useState(false);

  useEffect(() => {
    try {
      const valeur = localStorage.getItem(CLE);
      if (valeur) setDonnees({ ...VIDE, ...JSON.parse(valeur) as Partial<DonneesAero> });
    } catch {
      localStorage.removeItem(CLE);
    }
  }, []);

  function modifier(champ: keyof DonneesAero, valeur: string | boolean) {
    setDonnees((courant) => ({ ...courant, [champ]: valeur }));
    setEnregistre(false);
  }

  function sauvegarder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    localStorage.setItem(CLE, JSON.stringify(donnees));
    setEnregistre(true);
  }

  const champ = "flex min-w-0 flex-col gap-1.5 text-sm font-medium";
  const select = "w-full";
  return (
    <section id="profil-aeronautique" className="scroll-mt-6 flex flex-col gap-4 rounded-3xl border border-filet bg-carte p-5 sm:p-7" aria-labelledby="titre-profil-aeronautique">
      <header className="flex items-start gap-4">
        <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-bleu/10 text-2xl text-bleu">✈</span>
        <div>
          <p className="text-xs font-bold tracking-wider text-ocre uppercase">Quelques repères sur toi</p>
          <h2 id="titre-profil-aeronautique" className="mt-1 font-serif text-2xl font-semibold sm:text-3xl">Mon profil aéronautique</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-doux">Rassemble ici ton parcours et tes informations de candidat. Ces renseignements restent sur cet appareil.</p>
        </div>
      </header>

      <form onSubmit={sauvegarder} className="flex flex-col gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={champ}>Langue habituelle
            <select className={select} value={donnees.langue} onChange={(e) => modifier("langue", e.target.value)}>
              <option value="francophone">Je suis francophone</option><option value="anglophone">Je suis anglophone</option><option value="autre">Autre</option>
            </select>
          </label>
          <label className={champ}>Sexe
            <select className={select} value={donnees.sexe} onChange={(e) => modifier("sexe", e.target.value)}>
              <option value="">Je préfère ne pas préciser</option><option value="femme">Femme</option><option value="homme">Homme</option><option value="autre">Autre</option>
            </select>
          </label>
          <label className={champ}>Année de naissance
            <input inputMode="numeric" type="number" min="1920" max={new Date().getFullYear()} value={donnees.annee} onChange={(e) => modifier("annee", e.target.value)} placeholder="Ex. 2008" />
          </label>
          <label className={champ}>Niveau scolaire validé
            <select className={select} value={donnees.niveau} onChange={(e) => modifier("niveau", e.target.value)}>
              <option value="">Sélectionner</option><option>Brevet</option><option>Bac</option><option>Bac +1</option><option>Bac +2</option><option>Bac +3</option><option>Bac +4</option><option>Bac +5 ou plus</option>
            </select>
          </label>
          <label className={`${champ} sm:col-span-2`}>Situation actuelle
            <select className={select} value={donnees.situation} onChange={(e) => modifier("situation", e.target.value)}>
              <option value="">Sélectionner</option><option>Étudiant</option><option>En activité</option><option>En recherche d’emploi</option><option>En reconversion</option><option>Autre</option>
            </select>
          </label>
        </div>

        <div className="border-t border-filet pt-5">
          <p className="mb-4 text-sm font-bold text-ocre">Expérience aéronautique</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={champ}>Licences détenues
              <input value={donnees.licences} onChange={(e) => modifier("licences", e.target.value)} placeholder="Ex. BIA, LAPL, PPL" />
            </label>
            <label className={champ}>Qualification de type
              <input value={donnees.qualification} onChange={(e) => modifier("qualification", e.target.value)} placeholder="Facultatif" />
            </label>
            <label className={`${champ} sm:max-w-sm`}>Heures de vol total
              <input inputMode="numeric" type="number" min="0" max="99999" value={donnees.heures} onChange={(e) => modifier("heures", e.target.value)} placeholder="0" />
            </label>
          </div>
        </div>

        <label className="flex items-start gap-3 border-t border-filet pt-5 text-sm leading-6 text-doux">
          <input type="checkbox" checked={donnees.recherche} onChange={(e) => modifier("recherche", e.target.checked)} className="mt-1 size-4 accent-[var(--vert)]" />
          Je recherche activement un emploi ou une formation dans l’aéronautique.
        </label>
        <label className={champ}>Un petit mot sur toi
          <textarea rows={4} maxLength={500} value={donnees.mot} onChange={(e) => modifier("mot", e.target.value)} placeholder="Ton parcours, tes envies, ce qui te motive…" />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="min-h-11 rounded-full bg-bleu px-5 text-sm font-bold text-white">Enregistrer mon profil aéronautique</button>
          {enregistre ? <p role="status" className="text-sm font-semibold text-ocre">Enregistré sur cet appareil.</p> : null}
        </div>
      </form>
    </section>
  );
}
