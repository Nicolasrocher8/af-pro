/* Écran d'accueil animé de l'espace connecté : le nom MyCadet s'écrit à l'écran. */

const CLE = "mycadet-intro";
const SCRIPT = `(function(){try{if(sessionStorage.getItem("${CLE}"))document.documentElement.classList.add("lancement-vu");else sessionStorage.setItem("${CLE}","1");}catch(e){}})();`;

const LETTRES: [string, number][] = [
  ["M", 74],
  ["y", 128],
  ["C", 160],
  ["a", 200],
  ["d", 233],
  ["e", 268],
  ["t", 300],
];

export function EcranLancement() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
      <div className="lancement" aria-hidden="true">
        <svg className="lancement__scene" viewBox="56 24 288 152">
          <defs>
            <linearGradient id="lancement-reflet" x1="0" x2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset=".5" stopColor="#fff" stopOpacity=".95" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <clipPath id="lancement-lettres">
              {LETTRES.map(([lettre, x]) => (
                <text key={lettre} x={x} y="122" className="lancement__lettre-forme">
                  {lettre}
                </text>
              ))}
            </clipPath>
          </defs>
          <g className="lancement__nom">
            {LETTRES.map(([lettre, x], index) => (
              <text
                key={lettre}
                x={x}
                y="122"
                className={`lancement__lettre ${index < 2 ? "lancement__my" : ""}`}
                style={{ animationDelay: `${0.08 + index * 0.065}s` }}
              >
                {lettre}
              </text>
            ))}
          </g>
          <g clipPath="url(#lancement-lettres)">
            <rect className="lancement__balayage" x="40" y="70" width="60" height="70" fill="url(#lancement-reflet)" />
          </g>
        </svg>
      </div>
    </>
  );
}
