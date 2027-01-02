import type { Metadata } from "next";
import { EnteteRubrique } from "@/components/fiches";
import { MarquerCoursTermine } from "@/components/progression-cours";
import { QuizHistoire } from "./quiz";

export const metadata: Metadata = { title: "Air France : histoire, flotte et réseau" };

const JALONS = [
  { date: "30 août 1933", titre: "La compagnie est créée", detail: "Sous l’impulsion du ministre de l’Air Pierre Cot, cinq grands transporteurs français se rapprochent : Air Orient, Air Union, les Lignes Farman, la CIDNA, puis l’Aéropostale. L’objectif est de réunir des moyens et des réseaux jusque-là dispersés au sein d’une compagnie nationale capable de compter à l’international." },
  { date: "7 octobre 1933", titre: "Inauguration au Bourget", detail: "La cérémonie officielle a lieu au Bourget. Le nom Air France est retenu après une proposition du journaliste Georges Raffalovitch. La compagnie reprend aussi l’emblème d’Air Orient, un cheval ailé à queue de dragon, surnommé ensuite la « Crevette » par le personnel." },
  { date: "1938", titre: "Un réseau déjà international", detail: "À la veille de la Seconde Guerre mondiale, le réseau compte 85 escales et figure parmi les plus étendus du monde. Paris-Londres est un axe majeur : les deux capitales sont reliées en environ 1 h 15 et la ligne représente une part importante du trafic de la compagnie." },
  { date: "1945–1946", titre: "Reconstruction et long-courrier", detail: "Nationalisée le 26 juin 1945, Air France reprend ses activités sous son nom le 1er janvier 1946. En juillet, la liaison Paris-New York est inaugurée avec un Douglas DC-4. Le voyage dure près de 24 heures et comporte des escales : le long-courrier n’a pas encore la vitesse ni la portée des appareils modernes." },
  { date: "1956–1959", titre: "La transition vers les avions à réaction", detail: "Air France commande dès 1956 des Caravelle et des Boeing 707. La Caravelle prend place sur des lignes européennes et régionales ; le 707 ouvre davantage de possibilités sur les longues distances. Vitesse, portée, capacité et productivité changent progressivement l’économie du réseau." },
  { date: "1970–1974", titre: "Les gros-porteurs et Roissy-CDG", detail: "Le Boeing 747 et l’Airbus A300 permettent d’emporter beaucoup plus de passagers ou de fret sur les axes majeurs. Cette évolution accompagne le développement du transport de masse. L’aéroport Paris-Charles de Gaulle est inauguré à Roissy en 1974, avec une capacité conçue pour accompagner la croissance du trafic." },
  { date: "1976–1977", titre: "Le chapitre Concorde", detail: "Le Concorde entre dans la flotte d’Air France en 1976. Le premier service commercial part de Paris pour Rio de Janeiro via Dakar ; la liaison régulière Paris-New York ouvre en 1977. Le supersonique devient une vitrine technologique et une expérience très haut de gamme, mais son exploitation reste limitée à quelques routes." },
  { date: "1982", titre: "Une nouvelle base à CDG", detail: "L’ouverture de Roissy-CDG 2 renforce le rôle de l’aéroport dans le développement d’Air France. La compagnie modernise aussi ses avions moyen-courriers, avec les Boeing 737 puis les Airbus A320, tandis que son réseau européen s’étoffe." },
  { date: "1993–1996", titre: "Rapprochement et naissance du hub", detail: "Après le rapprochement avec UTA et Air Inter, le Groupe Air France est constitué en 1993. Le 31 mars 1996, Air France lance son hub à Paris-CDG : les vols arrivent et repartent par plages horaires coordonnées afin de multiplier les correspondances entre réseaux court, moyen et long-courriers." },
  { date: "2000", titre: "Air France cofonde SkyTeam", detail: "Air France fait partie des compagnies fondatrices de SkyTeam, avec Aeromexico, Delta et Korean Air. Une alliance permet à des transporteurs indépendants de coordonner certains services et de proposer aux voyageurs un accès élargi aux destinations, aux correspondances et aux avantages de fidélité." },
  { date: "2004", titre: "Air France et KLM créent un groupe", detail: "Air France et KLM se rapprochent au sein d’un groupe commun. Les compagnies conservent leurs marques, leurs identités et leurs hubs principaux — Paris-CDG et Amsterdam-Schiphol — tout en coordonnant une partie de leur stratégie, de leurs réseaux et de leurs activités." },
  { date: "Depuis 2019", titre: "Renouveler la flotte", detail: "La modernisation s’appuie notamment sur l’Airbus A350 long-courrier et l’A220 moyen-courrier. Les avions de nouvelle génération visent une meilleure efficacité énergétique et sonore par rapport aux appareils remplacés. Leur arrivée suppose aussi de former les équipages et les équipes de maintenance et d’adapter l’exploitation." },
  { date: "2026–2027", titre: "Une bannière de groupe qui évolue", detail: "En décembre 2026, Air France-KLM annonce Aravel Group comme nouvelle identité corporate commune. Air France, KLM et Transavia restent des marques commerciales du groupe. Le changement de dénomination juridique est annoncé comme soumis au vote des actionnaires en avril 2027 : il faut donc distinguer l’annonce de marque de sa validation juridique." },
] as const;

const SOURCES = [
  { titre: "L’histoire d’Air France — chronologie institutionnelle", url: "https://corporate.airfrance.com/fr/notre-histoire-legend" },
  { titre: "Le décollage : 1933–1945", url: "https://corporate.airfrance.com/fr/le-decollage-1933-1945" },
  { titre: "L’envolée : 1946–1958", url: "https://corporate.airfrance.com/fr/lenvolee-1946-1958" },
  { titre: "La maturité : 1970–1989", url: "https://corporate.airfrance.com/fr/la-maturite-1970-1989" },
  { titre: "Le renouveau : 1990–1999", url: "https://corporate.airfrance.com/fr/le-renouveau-1990-1999" },
  { titre: "Le hub Air France à Paris-Charles de Gaulle", url: "https://corporate.airfrance.com/fr/air-france-dans-lere-du-hub" },
  { titre: "Air France-KLM devient Aravel Group — communiqué du 3 décembre 2026", url: "https://www.airfranceklm.com/fr/newsroom/air-france-klm-ouvre-une-nouvelle-ere-et-devient-aravel-group" },
] as const;

function BlocCours({ id, etiquette, titre, children }: { id: string; etiquette: string; titre: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6 flex flex-col gap-3" aria-labelledby={`${id}-titre`}>
      <div>
        <p className="text-xs font-bold tracking-[.14em] text-ocre uppercase">{etiquette}</p>
        <h2 id={`${id}-titre`} className="mt-1 font-serif text-2xl font-semibold sm:text-3xl">{titre}</h2>
      </div>
      {children}
    </section>
  );
}

export default function HistoireAirFrance() {
  return (
    <article className="flex flex-col gap-9 sm:gap-12">
      <EnteteRubrique titre="Air France : histoire, flotte et réseau">
        <p>
          Comprends comment une compagnie créée en 1933 est devenue une marque aérienne mondiale : rapprochements, progrès techniques, organisation du réseau et évolution de son groupe. Cette fiche donne des repères utiles pour parler d’Air France avec précision, sans confondre compagnie, groupe, alliance et aéroport.
        </p>
      </EnteteRubrique>

      <nav aria-label="Sommaire du cours" className="rounded-2xl border border-filet bg-carte p-4 sm:p-5">
        <p className="text-xs font-bold tracking-wider text-ocre uppercase">Dans cette fiche</p>
        <ul className="mt-3 flex flex-wrap gap-2 text-sm">
          {[["chronologie", "Chronologie"], ["comprendre", "Les grandes transformations"], ["metiers", "Les métiers"], ["reperes", "Repères pour l’entretien"], ["quiz-histoire", "Quiz de révision"], ["sources", "Sources"]].map(([id, nom]) => (
            <li key={id}><a href={`#${id}`} className="inline-flex min-h-9 items-center rounded-full bg-surligneur px-3 text-encre underline-offset-2 hover:underline">{nom}</a></li>
          ))}
        </ul>
      </nav>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Repères historiques essentiels">
        {[
          ["1933", "Création d’Air France par regroupement de compagnies françaises"],
          ["1946", "Ouverture de la liaison Paris–New York en DC-4"],
          ["1996", "Lancement du hub Air France à Paris-CDG"],
          ["2004", "Création du groupe Air France-KLM"],
        ].map(([repere, description]) => (
          <div key={repere} className="rounded-2xl border border-filet bg-carte p-4">
            <p className="font-serif text-2xl font-bold text-bleu">{repere}</p>
            <p className="mt-1 text-sm leading-5 text-doux">{description}</p>
          </div>
        ))}
      </section>

      <BlocCours id="chronologie" etiquette="Repères datés" titre="Une histoire en treize étapes">
        <ol className="relative grid gap-3 md:grid-cols-2">
          {JALONS.map((jalon, i) => (
            <li key={jalon.date} className="relative rounded-2xl border border-filet bg-carte p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-jaune text-xs font-bold text-encre">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="font-mono text-xs font-bold tracking-wide text-bleu">{jalon.date}</p>
                  <h3 className="mt-1 font-serif text-lg font-bold sm:text-xl">{jalon.titre}</h3>
                  <p className="mt-2 text-sm leading-6 text-doux">{jalon.detail}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </BlocCours>

      <BlocCours id="comprendre" etiquette="Prendre du recul" titre="Les grandes transformations">
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-filet bg-carte p-5 sm:p-6" aria-labelledby="transformer-flotte">
            <p className="text-xs font-bold tracking-wider text-ocre uppercase">Technologie et modèle économique</p>
            <h3 id="transformer-flotte" className="mt-1 font-serif text-xl font-semibold">De l’hélice aux avions de nouvelle génération</h3>
            <p className="mt-3 text-sm leading-6 text-doux">Chaque génération d’avions modifie les possibilités du réseau. Les avions à hélice de l’après-guerre ouvrent les grandes lignes, mais les escales et la durée limitent les rotations. Les jets rendent les trajets plus rapides et favorisent l’augmentation du trafic. Puis les gros-porteurs permettent de concentrer davantage de sièges et de fret sur les grands axes. Aujourd’hui, le renouvellement vers des appareils comme l’A220 et l’A350 vise notamment à améliorer l’efficacité énergétique et le confort.</p>
            <p className="mt-3 rounded-xl bg-surligneur p-3 text-sm leading-5"><strong>À retenir :</strong> un nouvel avion n’est pas seulement une prouesse technique ; il change les coûts, les capacités, les destinations possibles et la façon d’organiser le travail.</p>
          </section>
          <section className="rounded-2xl border border-filet bg-carte p-5 sm:p-6" aria-labelledby="transformer-reseau">
            <p className="text-xs font-bold tracking-wider text-ocre uppercase">Réseau et correspondances</p>
            <h3 id="transformer-reseau" className="mt-1 font-serif text-xl font-semibold">Pourquoi le hub de CDG compte</h3>
            <p className="mt-3 text-sm leading-6 text-doux">Un hub organise des vagues d’arrivées et de départs pour mettre en relation des vols qui, pris séparément, n’auraient peut-être pas assez de passagers pour être exploités avec la même fréquence. Le hub peut donc connecter des villes régionales ou européennes à des destinations long-courriers. Il exige une coordination serrée entre horaires, portes, équipages, bagages, opérations au sol et gestion des perturbations.</p>
            <p className="mt-3 rounded-xl bg-surligneur p-3 text-sm leading-5"><strong>À retenir :</strong> CDG est l’aéroport ; le hub est l’organisation des vols et des correspondances autour de cet aéroport.</p>
          </section>
          <section className="rounded-2xl border border-filet bg-carte p-5 sm:p-6" aria-labelledby="transformer-groupe">
            <p className="text-xs font-bold tracking-wider text-ocre uppercase">Marques et structure</p>
            <h3 id="transformer-groupe" className="mt-1 font-serif text-xl font-semibold">Air France n’est pas le nom de tout le groupe</h3>
            <p className="mt-3 text-sm leading-6 text-doux">Air France est une compagnie et une marque. Air France-KLM a été créé en 2004 pour réunir les compagnies Air France et KLM au sein d’un même groupe, sans effacer leurs identités commerciales. En décembre 2026, le groupe a annoncé Aravel Group comme bannière corporate commune. Cette annonce ne signifie pas qu’Air France disparaît : Air France reste une marque commerciale du groupe. La dénomination juridique doit suivre son propre processus de validation.</p>
            <p className="mt-3 rounded-xl bg-surligneur p-3 text-sm leading-5"><strong>À retenir :</strong> distingue toujours la compagnie, la marque commerciale et la société mère du groupe.</p>
          </section>
          <section className="rounded-2xl bg-bleu p-5 text-white sm:p-6" aria-labelledby="transformer-concorde">
            <p className="text-xs font-bold tracking-wider text-white/75 uppercase">Innovation et limites</p>
            <h3 id="transformer-concorde" className="mt-1 font-serif text-xl font-semibold">Le Concorde : un symbole, pas un modèle universel</h3>
            <p className="mt-3 text-sm leading-6 text-white/90">Le Concorde représente une ambition technique exceptionnelle : transporter des passagers à vitesse supersonique sur quelques routes. Mais sa capacité, ses coûts, les contraintes de bruit et les possibilités limitées de desserte empêchent d’en faire un avion adapté à l’ensemble du réseau. Son histoire montre qu’une innovation doit aussi être viable en exploitation pour devenir un modèle généralisable.</p>
          </section>
        </div>
      </BlocCours>

      <BlocCours id="metiers" etiquette="Comprendre l’entreprise" titre="Trois métiers qui se complètent">
        <div className="grid gap-3 md:grid-cols-3">
          {[
            ["Transport de passagers", "Concevoir le réseau et le programme de vols, vendre des voyages, accueillir les clients et assurer les opérations avant, pendant et après le vol."],
            ["Fret aérien", "Acheminer des marchandises dans les soutes des avions passagers et, selon les besoins, dans des appareils cargo. Le fret répond à des contraintes de délais, de sûreté, de température et de manutention."],
            ["Ingénierie et maintenance", "Maintenir les avions et équipements en état de navigabilité, préparer les visites et réparations, gérer les pièces et contribuer à la fiabilité de l’exploitation."],
          ].map(([nom, texte]) => (
            <section key={nom} className="rounded-2xl border border-filet bg-carte p-5" aria-label={nom}>
              <h3 className="font-serif text-lg font-semibold">{nom}</h3>
              <p className="mt-2 text-sm leading-6 text-doux">{texte}</p>
            </section>
          ))}
        </div>
        <p className="max-w-prose text-sm leading-6 text-doux">Ces activités ont des clients, des contraintes et des savoir-faire distincts, mais elles sont liées : la maintenance soutient la disponibilité de la flotte, tandis que le réseau et les opérations déterminent où et comment les avions sont utilisés.</p>
      </BlocCours>

      <BlocCours id="reperes" etiquette="Préparer les sélections" titre="Les repères à savoir expliquer">
        <div className="grid gap-3 lg:grid-cols-2">
          {[
            ["Compagnie", "L’entreprise qui exploite des vols sous une marque et un certificat d’exploitation."],
            ["Groupe", "Un ensemble d’entreprises piloté par une société mère. Les compagnies qui le composent peuvent garder leur marque et leur fonctionnement commercial."],
            ["Hub", "Une plateforme aéroportuaire où des vols sont coordonnés en vagues pour faciliter les correspondances."],
            ["Alliance", "Un accord entre compagnies distinctes qui coopèrent sur certains aspects du réseau et des services. Ce n’est pas une fusion."],
            ["Gros-porteur", "Un avion de grande capacité, généralement utilisé sur des lignes à forte demande ou long-courrier."],
            ["Renouvellement de flotte", "Remplacer progressivement des avions par des appareils plus récents pour répondre à des objectifs de capacité, d’efficacité, de fiabilité et d’expérience passager."],
          ].map(([terme, definition]) => (
            <div key={terme} className="rounded-xl border border-filet bg-carte p-4 sm:p-5">
              <h3 className="font-semibold text-bleu">{terme}</h3><p className="mt-1 text-sm leading-6 text-doux">{definition}</p>
            </div>
          ))}
        </div>
        <aside className="rounded-2xl border border-jaune bg-jaune/25 p-5 sm:p-6" aria-label="Conseil d'entretien">
          <h3 className="font-serif text-lg font-semibold">Comment en parler à l’entretien&nbsp;?</h3>
          <p className="mt-2 text-sm leading-6">Ne récite pas seulement une liste de dates. Choisis un exemple et explique ce qu’il a changé : la Caravelle et le 707 pour la vitesse et les distances ; le 747 pour la capacité ; le hub pour les correspondances ; le rapprochement avec KLM pour la coopération entre réseaux. Tu peux ensuite relier l’évolution à un enjeu actuel — qualité de service, sécurité, efficacité des opérations ou transition environnementale — en restant précis sur ce qui relève des faits et des objectifs annoncés.</p>
        </aside>
      </BlocCours>

      <QuizHistoire />

      <BlocCours id="sources" etiquette="Vérifier et approfondir" titre="Sources institutionnelles">
        <p className="max-w-prose text-sm leading-6 text-doux">Les dates historiques ci-dessus s’appuient sur les pages d’histoire d’Air France. Les informations de groupe et de marque sont susceptibles d’évoluer ; la source la plus récente est indiquée séparément.</p>
        <ul className="flex flex-col gap-2">
          {SOURCES.map((source) => (
            <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-bleu underline underline-offset-2">{source.titre} ↗</a></li>
          ))}
        </ul>
      </BlocCours>
      <MarquerCoursTermine theme="histoire" slug="histoire-air-france" />
    </article>
  );
}
