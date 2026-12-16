// Script de la cinématique d'accueil, exécuté par le navigateur avant React (voir cinematique-accueil.tsx).
// Déjà vue ou « réduire les animations » : le voile de la cinématique est masqué tout de suite.
// Sinon : l'entrée de la page d'accueil et la barre de navigation attendent la fin de la cinématique.
// Dans tous les cas, l'écran de lancement générique est masqué : la cinématique le remplace.
export const CLE_INTRO = "afpro-intro-vue";

export const SCRIPT_INTRO = `(function(){try{var vue=sessionStorage.getItem("${CLE_INTRO}")||matchMedia("(prefers-reduced-motion: reduce)").matches;var s=document.createElement("style");s.id="intro-cockpit-style";s.textContent=(vue?".cinematique-voile{display:none!important}":".entree-hero,.mot-hero>span,.titre-hero::after{animation-play-state:paused!important}.entete-public{opacity:0!important;transform:translateY(-14px)}");document.head.appendChild(s);}catch(e){}})();`;
