import type { Metadata } from "next";
import { EnteteRubrique } from "@/components/fiches";

export const metadata: Metadata = { title: "Air France : 90 ans et plus d'histoire" };

const JALONS = [
  {
    date: "1933",
    titre: "Naissance d'Air France",
    texte: "La compagnie est créée dans le mouvement de regroupement des principales entreprises françaises de transport aérien. La cérémonie officielle d'inauguration a lieu le 7 octobre au Bourget. Son réseau couvre déjà plus de 37 000 kilomètres, répartis entre l'Europe, la Méditerranée, l'Amérique, l'Afrique et l'Orient.",
  },
  {
    date: "1946",
    titre: "Paris–New York",
    texte: "Air France inaugure la liaison Paris–New York en juillet, avec des escales à Shannon et Gander. Le Douglas DC-4 ouvre une nouvelle étape du long-courrier : la traversée de l'Atlantique devient une ligne commerciale régulière, même si le voyage reste bien plus long qu'aujourd'hui.",
  },
  {
    date: "1959",
    titre: "L'âge des jets",
    texte: "Air France met en service neuf Caravelle et trois Boeing 707. La Caravelle est surtout présente en Europe et autour de la Méditerranée ; le 707 prend les grandes routes long-courriers. Paris–New York passe à environ huit heures en 707, contre plus de quatorze heures en Super Constellation.",
  },
  {
    date: "1976",
    titre: "Le Concorde entre en service",
    texte: "Le 21 janvier, le premier vol commercial d'Air France en Concorde part de Paris vers Rio de Janeiro avec une escale à Dakar. La ligne régulière Paris–New York ouvre en 1977. Le supersonique reste dans la flotte jusqu'en 2003, après 27 ans d'exploitation.",
  },
  {
    date: "1996",
    titre: "Le hub de Paris-Charles de Gaulle",
    texte: "Le 31 mars, le vol AF2816 vers Genève inaugure le hub d'Air France à CDG. Les vols sont organisés en vagues d'arrivées et de départs synchronisées : un passager peut changer d'avion et poursuivre son voyage avec une correspondance organisée autour de ces plages.",
  },
  {
    date: "2004",
    titre: "Air France et KLM se rapprochent",
    texte: "Air France et KLM créent le groupe Air France-KLM. Les deux compagnies gardent leurs marques et leurs grands hubs, à Paris-Charles de Gaulle et Amsterdam-Schiphol, tout en coordonnant une partie de leurs réseaux et de leurs activités.",
  },
  {
    date: "2026",
    titre: "Une nouvelle bannière pour le groupe",
    texte: "Le groupe Air France-KLM annonce le nom Aravel Group pour son identité corporate. Air France, KLM et Transavia restent ses marques commerciales : Air France continue donc d'exister comme compagnie et marque sous cette bannière commune.",
  },
] as const;

const SOURCES = [
  {
    titre: "Notre histoire — Air France",
    url: "https://corporate.airfrance.com/fr/notre-histoire-legend",
  },
  {
    titre: "Un réseau mondial historique — Air France",
    url: "https://corporate.airfrance.com/fr/un-reseau-mondial-historique",
  },
  {
    titre: "Une flotte de légende — Air France",
    url: "https://corporate.airfrance.com/fr/une-flotte-de-legende",
  },
  {
    titre: "Le hub Air France à Paris-Charles de Gaulle",
    url: "https://corporate.airfrance.com/fr/air-france-dans-lere-du-hub",
  },
  {
    titre: "Air France-KLM devient Aravel Group — communiqué du 3 décembre 2026",
    url: "https://www.airfranceklm.com/fr/newsroom/air-france-klm-ouvre-une-nouvelle-ere-et-devient-aravel-group",
  },
  {
    titre: "90 ans d'Air France — dossier de presse",
    url: "https://corporate.airfrance.com/fr/communiques-presse/air-france-celebre-90-ans-delegance-travers-le-monde-entier",
  },
] as const;

export default function HistoireAirFrance() {
  return (
    <article className="flex flex-col gap-8 sm:gap-10">
      <EnteteRubrique titre="Air France : 90 ans et plus d'histoire">
        <p>
          Née en 1933, Air France a traversé l'essor des lignes internationales, l'arrivée des avions à réaction et l'ère du hub. Voici les dates, les avions et les évolutions qui aident à comprendre la compagnie — et le groupe auquel elle appartient aujourd'hui.
        </p>
      </EnteteRubrique>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Repères historiques">
        {[
          ["7 octobre 1933", "Inauguration officielle au Bourget"],
          ["37 000 km", "Longueur du réseau dès 1933"],
          ["1996", "Lancement du hub de Paris-CDG"],
          ["2004", "Création du groupe avec KLM"],
        ].map(([repere, description]) => (
          <div key={repere} className="rounded-xl border border-filet bg-carte p-4">
            <p className="font-serif text-xl font-medium text-bleu">{repere}</p>
            <p className="mt-1 text-sm leading-5 text-doux">{description}</p>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="chronologie-air-france">
        <div>
          <p className="text-xs font-bold tracking-[.14em] text-ocre uppercase">Les grandes étapes</p>
          <h2 id="chronologie-air-france" className="mt-1 font-serif text-2xl font-medium sm:text-3xl">Une compagnie façonnée par son époque</h2>
        </div>
        <ol className="grid gap-3 md:grid-cols-2">
          {JALONS.map((jalon) => (
            <li key={jalon.date} className="rounded-2xl border border-filet bg-carte p-5 sm:p-6">
              <p className="font-mono text-sm font-bold tracking-wide text-bleu">{jalon.date}</p>
              <h3 className="mt-1 font-serif text-xl font-medium">{jalon.titre}</h3>
              <p className="mt-2 text-sm leading-6 text-doux">{jalon.texte}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl bg-bleu p-5 text-white sm:p-6">
          <p className="text-xs font-bold tracking-[.14em] text-white/70 uppercase">Au-delà des vols passagers</p>
          <h2 className="mt-1 font-serif text-2xl font-medium">Trois grands métiers</h2>
          <p className="mt-3 text-sm leading-6 text-white/85">
            Air France ne fait pas que transporter des voyageurs. Ses activités comprennent aussi le fret aérien et la maintenance : des équipes entretiennent des avions et des équipements, y compris pour d'autres compagnies. Ces métiers relient les opérations aériennes à la logistique et à l'ingénierie.
          </p>
        </div>
        <div className="rounded-2xl border border-filet bg-carte p-5 sm:p-6">
          <p className="text-xs font-bold tracking-[.14em] text-ocre uppercase">À quoi sert un hub ?</p>
          <h2 className="mt-1 font-serif text-2xl font-medium">Connecter plusieurs vols</h2>
          <p className="mt-3 text-sm leading-6 text-doux">
            Un hub est une plateforme où des vols arrivent et repartent selon des horaires coordonnés. À Paris-CDG, cette organisation permet de relier des vols régionaux, européens et long-courriers. L'aéroport est une pièce centrale de l'exploitation, mais le hub désigne surtout une façon d'organiser le réseau et les correspondances.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-filet bg-carte p-5 sm:p-6" aria-labelledby="repere-avions">
        <p className="text-xs font-bold tracking-[.14em] text-ocre uppercase">Des avions qui marquent les époques</p>
        <h2 id="repere-avions" className="mt-1 font-serif text-2xl font-medium">De l'hélice au supersonique</h2>
        <p className="mt-3 max-w-prose text-sm leading-6 text-doux">
          Les DC-4 et Constellation accompagnent l'expansion de l'après-guerre. La Caravelle et le Boeing 707 symbolisent ensuite l'entrée dans l'ère des jets. Les Boeing 747 et Airbus A300 permettent de transporter davantage de passagers sur les grands axes ; le Concorde, lui, incarne la vitesse supersonique. Plus tard, l'A380 marque une autre étape avec son très grand format. Ces appareils racontent aussi des choix de réseau, de capacité et de technologie.
        </p>
      </section>

      <section className="flex flex-col gap-3 border-t border-filet pt-5" aria-labelledby="sources-air-france">
        <h2 id="sources-air-france" className="font-serif text-xl font-medium">Sources pour aller plus loin</h2>
        <p className="text-sm leading-6 text-doux">Les dates et repères historiques de cette fiche s'appuient sur les pages institutionnelles d'Air France et du groupe. Les informations sur l'organisation actuelle peuvent évoluer.</p>
        <ul className="flex flex-col gap-2">
          {SOURCES.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-bleu underline underline-offset-2">
                {source.titre} ↗
              </a>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
