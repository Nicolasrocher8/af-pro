import type { ExercicePsy0 } from "@/lib/contenus/psy0-exercices";

const BLOCS: Record<string, { etapes: string[]; couleurs: string[] }> = {
  "flow": { etapes: ["Observer", "Analyser", "Répondre"], couleurs: ["#a7e7f6", "#ffe16a", "#ffb3a8"] },
  "dominos": { etapes: ["Observer", "Tester", "Vérifier"], couleurs: ["#ffe16a", "#a7e7f6", "#ffb3a8"] },
  "grilles": { etapes: ["Lire", "Calculer", "Valider"], couleurs: ["#a7e7f6", "#ffe16a", "#ffb3a8"] },
  "pair": { etapes: ["Nombre", "Unité", "Réponse"], couleurs: ["#f0eadb", "#ffe16a", "#a7e7f6"] },
  "airways": { etapes: ["Balayer", "Comparer", "Agir"], couleurs: ["#a7e7f6", "#ffe16a", "#ffb3a8"] },
  "billes": { etapes: ["Observer", "Planifier", "Déplacer"], couleurs: ["#a7e7f6", "#ffe16a", "#ffb3a8"] },
  "formes": { etapes: ["Sélecteur", "Règle", "Touche"], couleurs: ["#ffe16a", "#a7e7f6", "#f0eadb"] },
  "memory": { etapes: ["t − 2", "t − 1", "maintenant"], couleurs: ["#a7e7f6", "#f0eadb", "#ffe16a"] },
  "spatial": { etapes: ["Repère", "Transformer", "Contrôler"], couleurs: ["#ffe16a", "#a7e7f6", "#ffb3a8"] },
  "mots": { etapes: ["Consigne", "Balayage", "Vérifier"], couleurs: ["#f0eadb", "#a7e7f6", "#ffe16a"] },
  "moteur": { etapes: ["Observer", "Ajuster", "Stabiliser"], couleurs: ["#a7e7f6", "#ffe16a", "#ffb3a8"] },
};

function TypeVisuel({ type }: { type: string }) {
  if (type === "grilles") return <g>{[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}-${c}`} x={34 + c * 49} y={28 + r * 42} width="39" height="32" rx="8" fill={(r === 0 && c === 1) || (r === 2 && c === 0) ? "#ffe16a" : "white"} stroke="#e3dccb" />))}<path d="m94 44 8 8m0-8-8 8" stroke="#1d1d32" strokeWidth="3" strokeLinecap="round" /><path d="m53 128 8 8m0-8-8 8" stroke="#1d1d32" strokeWidth="3" strokeLinecap="round" /></g>;
  if (type === "memory") return <g>{[0, 1, 2].map((i) => <g key={i}><rect x={22 + i * 94} y="45" width="78" height="75" rx="20" fill={i === 0 ? "#a7e7f6" : i === 2 ? "#ffe16a" : "#fff"} stroke="#e3dccb" /><circle cx={61 + i * 94} cy="82" r="16" fill={i === 1 ? "#303cda" : "#ff5b46"} /><text x={61 + i * 94} y="152" textAnchor="middle" fill="#77738b" fontSize="12">{["t − 2", "t − 1", "maintenant"][i]}</text></g>)}<path d="M61 35V20h188v15" fill="none" stroke="#303cda" strokeWidth="3" strokeDasharray="5 5" /></g>;
  if (type === "airways") return <g>{[0, 1, 2, 3].map((i) => <g key={i}><path d={`M25 ${38 + i * 28}h248`} stroke="#c9c4b8" strokeWidth="4" strokeLinecap="round" />{i < 3 && <circle cx={82 + i * 55} cy={38 + i * 28} r="8" fill={i === 1 ? "#303cda" : "#ff5b46"} />}</g>)}<rect x="207" y="23" width="55" height="84" rx="12" fill="#ffe16a" opacity=".8" /><text x="235" y="70" textAnchor="middle" fill="#1d1d32" fontSize="12" fontWeight="700">SEUIL</text></g>;
  if (type === "spatial") return <g><path d="M70 45 131 18l61 27v72l-61 34-61-34z" fill="#fff" stroke="#303cda" strokeWidth="3" /><path d="M131 18v72l61 27M131 90 70 117" fill="none" stroke="#303cda" strokeWidth="3" /><circle cx="93" cy="60" r="10" fill="#ff5b46" /><text x="226" y="66" fill="#77738b" fontSize="13">repère</text><path d="M202 81h68" stroke="#ffe16a" strokeWidth="8" strokeLinecap="round" /><text x="226" y="111" fill="#77738b" fontSize="13">rotation</text></g>;
  if (type === "moteur") return <g><circle cx="78" cy="82" r="43" fill="#a7e7f6" /><circle cx="78" cy="82" r="22" fill="#fff" /><path d="M135 82h55m0 0-13-12m13 12-13 12" stroke="#303cda" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M210 50q29 8 39 31t-2 42" fill="none" stroke="#ff5b46" strokeWidth="5" strokeLinecap="round" /><circle cx="247" cy="126" r="7" fill="#ff5b46" /></g>;
  if (type === "formes") return <g><circle cx="57" cy="77" r="27" fill="#ffe16a" /><text x="57" y="82" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1d32">couleur</text><path d="M88 77h49m0 0-10-9m10 9-10 9" stroke="#303cda" strokeWidth="3" fill="none" strokeLinecap="round" /><rect x="146" y="49" width="65" height="56" rx="12" fill="#a7e7f6" /><text x="178" y="83" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1d32">règle</text><path d="M214 77h43" stroke="#303cda" strokeWidth="3" /><rect x="255" y="61" width="39" height="32" rx="10" fill="#303cda" /><text x="274" y="82" textAnchor="middle" fontSize="12" fontWeight="700" fill="white">X</text></g>;
  if (type === "mots") return <g>{[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => <g key={`${r}-${c}`}><rect x={55 + c * 39} y={26 + r * 36} width="33" height="30" rx="7" fill={(r === 2 && c < 3) ? "#ffe16a" : "white"} stroke="#e3dccb" /><text x={71 + c * 39} y={46 + r * 36} textAnchor="middle" fill="#1d1d32" fontSize="12" fontWeight="700">{"AERO"[c]}</text></g>))}<path d="M68 116h81" stroke="#303cda" strokeWidth="3" strokeLinecap="round" /></g>;
  return <g><rect x="24" y="50" width="72" height="63" rx="18" fill="#fff" stroke="#e3dccb" /><text x="60" y="87" textAnchor="middle" fill="#1d1d32" fontSize="13" fontWeight="700">{type === "pair" ? "58" : "A B"}</text><path d="M103 81h36m0 0-9-9m9 9-9 9" stroke="#303cda" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /><rect x="148" y="50" width="72" height="63" rx="18" fill="#ffe16a" /><text x="184" y="87" textAnchor="middle" fill="#1d1d32" fontSize="13" fontWeight="700">{type === "pair" ? "8" : "?"}</text><path d="M226 81h34m0 0-9-9m9 9-9 9" stroke="#303cda" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /><circle cx="282" cy="81" r="18" fill="#a7e7f6" /></g>;
}

const IMAGES_PILOTEST: Record<string, string> = {
  dominos: "https://www.pilotest.com/images/tests_img/dominos/fr-640.png?v=tpwh2s",
  "grilles-de-calculs": "https://www.pilotest.com/images/tests_img/grille_calculs/fr-640.png?v=tpwh2t",
  "pair-ou-impair": "/images/psy0/pair-ou-impair.png",
  airways: "https://www.pilotest.com/images/tests_img/airways/fr-640.png?v=tpwh2s",
  "formes-et-couleurs": "https://www.pilotest.com/images/tests_img/formes/fr-640.png?v=tpwh2s",
  "memory-2-back-couleurs": "https://www.pilotest.com/images/tests_img/m2back_color/fr-640.png?v=tpwh2t",
  billes: "https://www.pilotest.com/images/tests_img/billes/fr-640.png?v=tpwgnv",
  "cubes-2d-3d": "https://www.pilotest.com/images/tests_img/cubes_psy0/fr-640.png?v=tpwgnv",
  "formes-glissees-ii": "https://www.pilotest.com/images/tests_img/formes_glissees2/fr-640.png?v=tqz5so",
  "objets-3d": "https://www.pilotest.com/images/tests_img/objets3d/fr-640.png?v=tpwh2s",
  "boites-a-mots": "https://www.pilotest.com/images/tests_img/boxes/fr-640.png?v=tpwgnv",
  "psychomoteur-psy0": "https://www.pilotest.com/images/tests_img/psychomot0/fr-640.png?v=tpwgnw",
};

/** Affiche la capture Pilotest associée à chaque exercice PSY0. */
export function SchemaPsy0({ exercice, compact = false }: { exercice: ExercicePsy0; compact?: boolean }) {
  const type = exercice.slug.includes("grilles") || exercice.slug.includes("matrice-changeante") || exercice.slug.includes("raven") || exercice.slug.includes("efg") ? "grilles" : exercice.slug.includes("memory") || exercice.slug.includes("memoire") || exercice.slug.includes("suite-inversee") ? "memory" : exercice.slug === "airways" ? "airways" : exercice.slug === "billes" ? "billes" : ["cubes-2d-3d", "formes-glissees-ii", "objets-3d", "patrons-de-cubes-psy1", "piece-3d-rotations", "angles-a-saisir"].includes(exercice.slug) ? "spatial" : exercice.slug.includes("psychomoteur") ? "moteur" : exercice.slug.includes("formes-et-couleurs") ? "formes" : exercice.slug.includes("boites") || exercice.slug.includes("lecture-de-textes") ? "mots" : exercice.slug.includes("pair") ? "pair" : "flow";
  const config = BLOCS[type] ?? BLOCS.flow;
  const image = IMAGES_PILOTEST[exercice.slug];
  return (
    <figure className={`${compact ? "overflow-hidden rounded-lg bg-surligneur p-2" : "overflow-hidden rounded-xl border border-filet bg-carte p-4 sm:p-6"}`}>
      {!compact ? <figcaption className="mb-3 text-xs font-bold tracking-wider text-ocre uppercase">Exemple visuel · Pilotest</figcaption> : null}
      {image ? (
        <img
          src={image}
          alt={`Capture d’exemple du test ${exercice.titre}`}
          loading="lazy"
          className={`w-full rounded-md object-contain ${compact ? "aspect-[16/9]" : "max-h-[28rem]"}`}
        />
      ) : (
        <svg viewBox="0 0 320 170" role="img" aria-label={`Schéma illustratif de la méthode pour ${exercice.titre}`} className={`h-auto w-full ${compact ? "max-h-24" : ""}`}>
          <TypeVisuel type={type} />
        </svg>
      )}
      {!compact ? <>
        {image ? <p className="mt-3 text-xs leading-5 text-doux">Capture d’exemple du test. Les consignes Pilotest peuvent évoluer.</p> : <>
          <ol className="mt-3 grid grid-cols-3 gap-2">
            {config.etapes.map((etape, i) => <li key={etape} className="rounded-lg px-2 py-2 text-center text-xs font-bold sm:text-sm" style={{ backgroundColor: config.couleurs[i] }}>{String(i + 1).padStart(2, "0")} · {etape}</li>)}
          </ol>
          <p className="mt-3 text-xs leading-5 text-doux">Illustration pédagogique créée pour MyCadet. Elle montre une démarche, pas une question d&apos;examen.</p>
        </>}
      </> : null}
    </figure>
  );
}
