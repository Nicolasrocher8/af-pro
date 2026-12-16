// Bruit 3D pavable qui donne leur forme aux nuages de la page d'accueil (Perlin-Worley simplifié).
// Fichier unique, sans dépendance : lancé comme fil de calcul (Worker) pour ne jamais figer la page,
// ou chargé comme simple script si les fils ne sont pas disponibles.
(function () {
  var lisse = function (t) { return t * t * (3 - 2 * t); };
  var melange = function (a, b, t) { return a + (b - a) * t; };

  function aleatoire(graine) {
    return () => {
      graine = (graine + 0x6d2b79f5) | 0;
      let t = Math.imul(graine ^ (graine >>> 15), 1 | graine);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Valeurs du bruit (0 à 255) sur une grille n×n×n, pavable dans les trois directions. */
  function genererBruit(n) {
    const hasard = aleatoire(20261216);
    const mod = (a, p) => ((a % p) + p) % p;
    const reseau = (p) => Float32Array.from({ length: p * p * p }, hasard);
    const valeur = (g, p, x, y, z) => {
      const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
      const fx = lisse(x - xi), fy = lisse(y - yi), fz = lisse(z - zi);
      const v = (a, b, c) => g[mod(a, p) + mod(b, p) * p + mod(c, p) * p * p];
      const l = melange;
      return l(
        l(l(v(xi, yi, zi), v(xi + 1, yi, zi), fx), l(v(xi, yi + 1, zi), v(xi + 1, yi + 1, zi), fx), fy),
        l(l(v(xi, yi, zi + 1), v(xi + 1, yi, zi + 1), fx), l(v(xi, yi + 1, zi + 1), v(xi + 1, yi + 1, zi + 1), fx), fy),
        fz,
      );
    };
    const points = (c) => Float32Array.from({ length: c * c * c * 3 }, hasard);
    const worley = (pts, c, x, y, z) => {
      const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
      let min = 9;
      for (let dz = -1; dz <= 1; dz++)
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const cx = xi + dx, cy = yi + dy, cz = zi + dz;
            const k = (mod(cx, c) + mod(cy, c) * c + mod(cz, c) * c * c) * 3;
            const ex = cx + pts[k] - x, ey = cy + pts[k + 1] - y, ez = cz + pts[k + 2] - z;
            const d = ex * ex + ey * ey + ez * ez;
            if (d < min) min = d;
          }
      return Math.min(1, Math.sqrt(min));
    };
    const g4 = reseau(4), g8 = reseau(8), g16 = reseau(16);
    const p4 = points(4), p9 = points(9);
    const donnees = new Uint8Array(n * n * n);
    let i = 0;
    for (let z = 0; z < n; z++)
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const u = x / n, v = y / n, w = z / n;
          const val = valeur(g4, 4, u * 4, v * 4, w * 4) * 0.5 + valeur(g8, 8, u * 8, v * 8, w * 8) * 0.3 + valeur(g16, 16, u * 16, v * 16, w * 16) * 0.2;
          const wor = 1 - (worley(p4, 4, u * 4, v * 4, w * 4) * 0.65 + worley(p9, 9, u * 9, v * 9, w * 9) * 0.35);
          const pw = Math.min(1, Math.max(0, (val * 0.45 + wor * 0.55 - 0.18) / 0.7));
          donnees[i++] = Math.round(pw * 255);
        }
    return donnees;
  }

  if (typeof window === "undefined") {
    self.onmessage = function (e) {
      var donnees = genererBruit(e.data);
      self.postMessage(donnees, [donnees.buffer]);
    };
  } else {
    window.genererBruitNuages = genererBruit;
  }
})();
