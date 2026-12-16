// Bruit 3D des nuages : calculé par `public/bruit-nuages.js`, dans un fil à part pour ne jamais figer la page.

declare global {
  interface Window {
    genererBruitNuages?: (n: number) => Uint8Array;
  }
}

const SCRIPT = "/bruit-nuages.js";

/** Sans fil de calcul possible : charge le même script dans la page et calcule ici. */
function calculerIci(n: number): Promise<Uint8Array> {
  return new Promise((resoudre, rejeter) => {
    if (window.genererBruitNuages) return resoudre(window.genererBruitNuages(n));
    const balise = document.createElement("script");
    balise.src = SCRIPT;
    balise.onload = () => (window.genererBruitNuages ? resoudre(window.genererBruitNuages(n)) : rejeter(new Error("bruit indisponible")));
    balise.onerror = () => rejeter(new Error("bruit indisponible"));
    document.head.appendChild(balise);
  });
}

/** Calcule le bruit (n×n×n valeurs de 0 à 255) dans un fil à part. */
export function bruitEnArrierePlan(n: number): Promise<Uint8Array> {
  return new Promise((resoudre, rejeter) => {
    let fil: Worker;
    const ici = () => {
      fil?.terminate();
      calculerIci(n).then(resoudre, rejeter);
    };
    try {
      fil = new Worker(SCRIPT);
      fil.onmessage = (e: MessageEvent<Uint8Array>) => {
        fil.terminate();
        resoudre(e.data);
      };
      fil.onerror = ici;
      fil.postMessage(n);
    } catch {
      ici();
    }
  });
}
