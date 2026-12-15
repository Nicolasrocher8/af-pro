/** Écran d'accueil animé, affiché au chargement initial de l'application. */
export function EcranLancement() {
  return (
    <div className="ecran-lancement" aria-hidden="true">
      <div className="ecran-lancement__contenu">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logos/logo-clair.png" alt="" width={88} height={88} className="ecran-lancement__logo" />
        <p className="ecran-lancement__titre">AF Pro</p>
        <div className="ecran-lancement__piste">
          <span className="ecran-lancement__avion" aria-hidden>✈</span>
        </div>
      </div>
    </div>
  );
}
