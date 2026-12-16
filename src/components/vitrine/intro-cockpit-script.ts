// Script de l'intro cockpit, exécuté par le navigateur avant React (voir intro-cockpit.tsx).
// Déjà vue ou « réduire les animations » : l'intro est masquée tout de suite.
// Sinon : l'entrée de la page d'accueil attend la fin de l'intro.
export const CLE_INTRO = "afpro-intro-vue";

export const SCRIPT_INTRO = `(function(){try{var vue=sessionStorage.getItem("${CLE_INTRO}")||matchMedia("(prefers-reduced-motion: reduce)").matches;var s=document.createElement("style");s.id="intro-cockpit-style";s.textContent=vue?".intro-cockpit{display:none!important}":".entree-hero{animation-play-state:paused!important}";document.head.appendChild(s);}catch(e){}})();`;
