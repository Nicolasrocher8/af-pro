// Instruments du cockpit de la vitrine, dessinés à la main sur des toiles 2D (aucune image externe).
// Symbologie générique d'avion de ligne : horizon, bandes de vitesse et d'altitude, rose des caps, jauges moteur.

export type Vol = { tangage: number; roulis: number; altitude: number; vitesse: number; cap: number; vario: number; temps: number };

const VERT = "#3df28c";
const CYAN = "#5ee3ff";
const AMBRE = "#ffb02e";
const MAGENTA = "#ff5ef2";
const BLANC = "#eef1f7";
const JAUNE = "#ffdb2e";
const GRIS = "#5a5f6b";

const mod = (a: number, n: number) => ((a % n) + n) % n;

function texte(ctx: CanvasRenderingContext2D, t: string, x: number, y: number, couleur: string, taille: number, align: CanvasTextAlign = "center", gras = true) {
  ctx.fillStyle = couleur;
  ctx.font = `${gras ? 700 : 500} ${taille}px "SF Mono", ui-monospace, Menlo, Consolas, monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(t, x, y);
}

function ligne(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, couleur: string, epaisseur = 3) {
  ctx.strokeStyle = couleur;
  ctx.lineWidth = epaisseur;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** Léger voile lumineux sur une dalle, comme le rétroéclairage d'un écran réel. */
function voile(ctx: CanvasRenderingContext2D, l: number, h: number) {
  const g = ctx.createRadialGradient(l / 2, h * 0.45, 0, l / 2, h * 0.45, l * 0.75);
  g.addColorStop(0, "rgba(60,80,140,0.07)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, l, h);
}

/* ---------------- Écran de vol principal ---------------- */

export function dessinerPfd(ctx: CanvasRenderingContext2D, v: Vol) {
  const S = 512;
  ctx.fillStyle = "#020306";
  ctx.fillRect(0, 0, S, S);
  const cx = 236, cy = 246;
  const pixDeg = 8.2;

  // Horizon artificiel.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(128, 120);
  ctx.quadraticCurveTo(cx, 96, 344, 120);
  ctx.lineTo(344, 372);
  ctx.quadraticCurveTo(cx, 396, 128, 372);
  ctx.closePath();
  ctx.clip();
  ctx.translate(cx, cy);
  ctx.rotate(-v.roulis);
  ctx.translate(0, v.tangage * (180 / Math.PI) * pixDeg);
  const ciel = ctx.createLinearGradient(0, -400, 0, 0);
  ciel.addColorStop(0, "#0d5fc4");
  ciel.addColorStop(1, "#2b8bf0");
  ctx.fillStyle = ciel;
  ctx.fillRect(-500, -900, 1000, 900);
  const sol = ctx.createLinearGradient(0, 0, 0, 400);
  sol.addColorStop(0, "#8a5724");
  sol.addColorStop(1, "#5c3814");
  ctx.fillStyle = sol;
  ctx.fillRect(-500, 0, 1000, 900);
  ligne(ctx, -500, 0, 500, 0, BLANC, 3);
  for (let d = -30; d <= 30; d += 2.5) {
    if (d === 0) continue;
    const y = -d * pixDeg;
    const l = d % 10 === 0 ? 56 : d % 5 === 0 ? 32 : 14;
    ligne(ctx, -l, y, l, y, BLANC, d % 5 === 0 ? 3 : 2);
    if (d % 10 === 0) {
      texte(ctx, String(Math.abs(d)), -l - 22, y, BLANC, 20);
      texte(ctx, String(Math.abs(d)), l + 22, y, BLANC, 20);
    }
  }
  ctx.restore();

  // Échelle d'inclinaison et index.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = BLANC;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 132, Math.PI * 1.25, Math.PI * 1.75);
  ctx.stroke();
  [-45, -30, -20, -10, 10, 20, 30, 45].forEach((a) => {
    const r = ((a - 90) * Math.PI) / 180;
    const l = Math.abs(a) === 30 || Math.abs(a) === 45 ? 18 : 11;
    ligne(ctx, Math.cos(r) * 132, Math.sin(r) * 132, Math.cos(r) * (132 + l), Math.sin(r) * (132 + l), BLANC, 3);
  });
  ctx.fillStyle = JAUNE;
  ctx.beginPath();
  ctx.moveTo(0, -132);
  ctx.lineTo(-11, -150);
  ctx.lineTo(11, -150);
  ctx.fill();
  ctx.rotate(-v.roulis);
  ctx.fillStyle = BLANC;
  ctx.beginPath();
  ctx.moveTo(0, -128);
  ctx.lineTo(-11, -110);
  ctx.lineTo(11, -110);
  ctx.fill();
  ctx.fillRect(-12, -106, 24, 6);
  ctx.restore();

  // Directeur de vol et maquette avion.
  ligne(ctx, cx - 70, cy - 6, cx + 70, cy - 6, VERT, 4);
  ligne(ctx, cx + 4, cy - 70, cx + 4, cy + 70, VERT, 4);
  ctx.fillStyle = "#000";
  ctx.strokeStyle = JAUNE;
  ctx.lineWidth = 4;
  [-1, 1].forEach((s) => {
    ctx.beginPath();
    ctx.moveTo(cx + s * 96, cy - 5);
    ctx.lineTo(cx + s * 44, cy - 5);
    ctx.lineTo(cx + s * 44, cy + 18);
    ctx.lineTo(cx + s * 34, cy + 18);
    ctx.lineTo(cx + s * 34, cy + 5);
    ctx.lineTo(cx + s * 96, cy + 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
  ctx.fillRect(cx - 7, cy - 7, 14, 14);
  ctx.strokeRect(cx - 7, cy - 7, 14, 14);

  // Bande de vitesse.
  const vitX = 30, vitL = 74, haut = 104, bas = 388;
  ctx.fillStyle = GRIS;
  ctx.fillRect(vitX, haut, vitL, bas - haut);
  ctx.save();
  ctx.beginPath();
  ctx.rect(vitX, haut, vitL, bas - haut);
  ctx.clip();
  const pxKt = 4.4;
  for (let k = Math.floor((v.vitesse - 40) / 5) * 5; k <= v.vitesse + 40; k += 5) {
    const y = cy - (k - v.vitesse) * pxKt;
    ligne(ctx, vitX + vitL - (k % 10 === 0 ? 16 : 9), y, vitX + vitL, y, BLANC, 2.5);
    if (k % 20 === 0) texte(ctx, String(k), vitX + 30, y, BLANC, 21);
  }
  // Vitesse cible (magenta) et tendance.
  const cible = cy - (250 - v.vitesse) * pxKt;
  ctx.fillStyle = MAGENTA;
  ctx.beginPath();
  ctx.moveTo(vitX + vitL, cible);
  ctx.lineTo(vitX + vitL + 12, cible - 8);
  ctx.lineTo(vitX + vitL + 12, cible + 8);
  ctx.fill();
  ctx.restore();
  ligne(ctx, vitX + vitL + 4, cy, vitX + vitL + 4, cy - 34, JAUNE, 3);
  ligne(ctx, vitX + vitL - 2, cy - 28, vitX + vitL + 4, cy - 36, JAUNE, 3);
  ligne(ctx, vitX + vitL + 10, cy - 28, vitX + vitL + 4, cy - 36, JAUNE, 3);
  ligne(ctx, vitX - 4, cy, vitX + vitL + 14, cy, JAUNE, 4);

  // Bande d'altitude, tambour et variomètre.
  const altX = 380, altL = 72;
  ctx.fillStyle = GRIS;
  ctx.fillRect(altX, haut, altL, bas - haut);
  ctx.save();
  ctx.beginPath();
  ctx.rect(altX, haut, altL, bas - haut);
  ctx.clip();
  const pxFt = 0.3;
  for (let a = Math.floor((v.altitude - 500) / 100) * 100; a <= v.altitude + 500; a += 100) {
    const y = cy - (a - v.altitude) * pxFt;
    ligne(ctx, altX, y, altX + (a % 500 === 0 ? 14 : 8), y, BLANC, 2.5);
    if (a % 500 === 0) texte(ctx, String(Math.round(a / 100)).padStart(3, "0"), altX + 42, y, BLANC, 21);
  }
  ctx.restore();
  ctx.fillStyle = "#000";
  ctx.strokeStyle = JAUNE;
  ctx.lineWidth = 3;
  ctx.fillRect(altX - 6, cy - 22, altL + 18, 44);
  ctx.strokeRect(altX - 6, cy - 22, altL + 18, 44);
  const centaines = Math.floor(v.altitude / 100);
  const reste = mod(v.altitude, 100);
  texte(ctx, String(centaines), altX + 38, cy, VERT, 26, "right");
  ctx.save();
  ctx.beginPath();
  ctx.rect(altX + 40, cy - 22, 44, 44);
  ctx.clip();
  for (let k = -1; k <= 1; k++) {
    const val = mod(Math.floor(reste / 20) * 20 + k * 20, 100);
    texte(ctx, String(val).padStart(2, "0"), altX + 62, cy - k * 26 + ((reste % 20) / 20) * 26, VERT, 22);
  }
  ctx.restore();
  texte(ctx, "FL350", altX + 36, 84, CYAN, 20);
  texte(ctx, "STD", altX + 36, 410, CYAN, 20);
  // Variomètre.
  ctx.fillStyle = "#3d414b";
  ctx.beginPath();
  ctx.moveTo(458, 130);
  ctx.lineTo(486, 160);
  ctx.lineTo(486, 330);
  ctx.lineTo(458, 362);
  ctx.closePath();
  ctx.fill();
  [-2, -1, 0, 1, 2].forEach((k) => ligne(ctx, 458, cy - k * 50, 468, cy - k * 50, BLANC, 2));
  const yVario = cy - Math.max(-2, Math.min(2, v.vario / 1000)) * 50;
  ligne(ctx, 500, cy, 462, yVario, VERT, 4);
  texte(ctx, `+${Math.round(Math.abs(v.vario) / 100)}`, 482, yVario - 18, VERT, 18);

  // Cap.
  ctx.fillStyle = GRIS;
  ctx.fillRect(128, 420, 216, 56);
  ctx.save();
  ctx.beginPath();
  ctx.rect(128, 420, 216, 56);
  ctx.clip();
  for (let c = Math.floor((v.cap - 25) / 5) * 5; c <= v.cap + 25; c += 5) {
    const x = cx + (c - v.cap) * 8.4;
    ligne(ctx, x, 420, x, 420 + (c % 10 === 0 ? 16 : 9), BLANC, 2.5);
    if (c % 10 === 0) texte(ctx, String(Math.round(mod(c, 360) / 10)), x, 448, BLANC, 22);
  }
  ctx.restore();
  ligne(ctx, cx, 410, cx, 434, JAUNE, 4);

  // Annonces des modes (FMA).
  ctx.strokeStyle = "#6b7080";
  ctx.lineWidth = 2;
  [100, 200, 300, 400].forEach((x) => ligne(ctx, x, 8, x, 72, "#6b7080", 2));
  texte(ctx, "SPEED", 50, 26, VERT, 20);
  texte(ctx, "CLB", 150, 26, VERT, 20);
  texte(ctx, "NAV", 250, 26, VERT, 20);
  texte(ctx, "AP1", 350, 26, BLANC, 20);
  texte(ctx, "1FD2", 350, 52, BLANC, 20);
  texte(ctx, "A/THR", 450, 26, BLANC, 20);
  voile(ctx, S, S);
}

/* ---------------- Écran de navigation ---------------- */

export function dessinerNd(ctx: CanvasRenderingContext2D, v: Vol) {
  const S = 512;
  ctx.fillStyle = "#020306";
  ctx.fillRect(0, 0, S, S);
  const cx = 256, cy = 430, R = 330;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = BLANC;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, R, Math.PI * 1.22, Math.PI * 1.78);
  ctx.stroke();
  ctx.setLineDash([10, 12]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, R / 2, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.setLineDash([]);
  for (let c = Math.floor((v.cap - 45) / 5) * 5; c <= v.cap + 45; c += 5) {
    const a = ((c - v.cap) * Math.PI) / 180 - Math.PI / 2;
    if (Math.abs(a + Math.PI / 2) > 0.86) continue;
    const l = c % 10 === 0 ? 20 : 10;
    ligne(ctx, Math.cos(a) * R, Math.sin(a) * R, Math.cos(a) * (R - l), Math.sin(a) * (R - l), BLANC, 3);
    if (c % 30 === 0) texte(ctx, String(Math.round(mod(c, 360) / 10)), Math.cos(a) * (R - 40), Math.sin(a) * (R - 40), BLANC, 26);
  }
  texte(ctx, "40", -R / 2 * 0.72 - 22, -R / 2 * 0.69, CYAN, 20);
  // Route active et points tournants (noms fictifs).
  const pts: [number, number, string][] = [
    [0, 0, ""],
    [36, -150, "KORAL"],
    [-30, -255, "VENTA"],
    [64, -390, "ORBIX"],
  ];
  const dec = (v.temps * 9) % 150;
  ctx.strokeStyle = MAGENTA;
  ctx.lineWidth = 4;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + dec) : ctx.moveTo(x, y)));
  ctx.stroke();
  pts.slice(1).forEach(([x, y, nom], i) => {
    const c = i === 0 ? MAGENTA : BLANC;
    ctx.save();
    ctx.translate(x, y + dec);
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = c;
    ctx.lineWidth = 3;
    ctx.strokeRect(-7, -7, 14, 14);
    ctx.restore();
    texte(ctx, nom, x + 58, y + dec, c, 21);
  });
  ctx.restore();
  // Avion et curseur de cap.
  ctx.strokeStyle = JAUNE;
  ctx.lineWidth = 5;
  ligne(ctx, cx, cy - 34, cx, cy + 22, JAUNE, 5);
  ligne(ctx, cx - 28, cy - 10, cx + 28, cy - 10, JAUNE, 5);
  ligne(ctx, cx - 12, cy + 18, cx + 12, cy + 18, JAUNE, 5);
  ctx.fillStyle = JAUNE;
  ctx.beginPath();
  ctx.moveTo(cx, cy - R + 4);
  ctx.lineTo(cx - 12, cy - R - 18);
  ctx.lineTo(cx + 12, cy - R - 18);
  ctx.fill();
  // Informations.
  texte(ctx, "GS", 16, 22, BLANC, 18, "left", false);
  texte(ctx, "412", 50, 22, VERT, 22, "left");
  texte(ctx, "TAS", 104, 22, BLANC, 18, "left", false);
  texte(ctx, "438", 146, 22, VERT, 22, "left");
  texte(ctx, "275°/32", 16, 50, VERT, 20, "left");
  ctx.save();
  ctx.translate(40, 82);
  ctx.rotate(Math.PI * 0.62);
  ligne(ctx, -14, 0, 14, 0, VERT, 3);
  ligne(ctx, 14, 0, 6, -6, VERT, 3);
  ligne(ctx, 14, 0, 6, 6, VERT, 3);
  ctx.restore();
  texte(ctx, "KORAL", 496, 22, MAGENTA, 22, "right");
  texte(ctx, `${String(Math.round(mod(v.cap + 9, 360))).padStart(3, "0")}°`, 496, 50, VERT, 20, "right");
  texte(ctx, "62 NM", 496, 76, BLANC, 20, "right");
  texte(ctx, "08:42", 496, 102, BLANC, 20, "right");
  texte(ctx, "TCAS", 16, 488, CYAN, 18, "left");
  voile(ctx, S, S);
}

/* ---------------- Écran moteurs ---------------- */

export function dessinerEcam(ctx: CanvasRenderingContext2D, v: Vol) {
  const S = 512;
  ctx.fillStyle = "#020306";
  ctx.fillRect(0, 0, S, S);
  const n1 = 86.4 + Math.sin(v.temps * 0.7) * 0.4;
  [128, 384].forEach((x, i) => {
    const y = 128;
    const val = n1 + i * 0.3;
    ctx.lineWidth = 5;
    ctx.strokeStyle = BLANC;
    ctx.beginPath();
    ctx.arc(x, y, 78, Math.PI * 0.75, Math.PI * 2.05);
    ctx.stroke();
    ctx.strokeStyle = "#ff3b30";
    ctx.beginPath();
    ctx.arc(x, y, 78, Math.PI * 2.05, Math.PI * 2.2);
    ctx.stroke();
    for (let k = 0; k <= 10; k++) {
      const a = Math.PI * 0.75 + (k / 10) * Math.PI * 1.3;
      ligne(ctx, x + Math.cos(a) * 78, y + Math.sin(a) * 78, x + Math.cos(a) * 68, y + Math.sin(a) * 68, BLANC, 2.5);
    }
    const a = Math.PI * 0.75 + (val / 110) * Math.PI * 1.45;
    ctx.fillStyle = "rgba(61,242,140,0.18)";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, 76, Math.PI * 0.75, a);
    ctx.closePath();
    ctx.fill();
    ligne(ctx, x, y, x + Math.cos(a) * 74, y + Math.sin(a) * 74, VERT, 6);
    ctx.fillStyle = "#000";
    ctx.strokeStyle = BLANC;
    ctx.lineWidth = 2;
    ctx.fillRect(x - 6, y + 20, 92, 40);
    ctx.strokeRect(x - 6, y + 20, 92, 40);
    texte(ctx, val.toFixed(1), x + 40, y + 41, VERT, 28);
    // EGT
    const ye = 330;
    ctx.lineWidth = 4;
    ctx.strokeStyle = BLANC;
    ctx.beginPath();
    ctx.arc(x, ye, 54, Math.PI * 0.85, Math.PI * 2.05);
    ctx.stroke();
    const b = Math.PI * 0.85 + 0.6 * Math.PI * 1.2;
    ligne(ctx, x, ye, x + Math.cos(b) * 50, ye + Math.sin(b) * 50, VERT, 5);
    texte(ctx, String(612 + i * 7), x, ye + 36, VERT, 26);
    texte(ctx, (92.1 + i * 0.4).toFixed(1), x, 430, VERT, 24);
    texte(ctx, String(2480 + i * 20), x, 470, VERT, 24);
  });
  texte(ctx, "N1", 256, 128, CYAN, 22);
  texte(ctx, "%", 256, 154, CYAN, 18);
  texte(ctx, "EGT", 256, 330, CYAN, 22);
  texte(ctx, "N2", 256, 430, CYAN, 22);
  texte(ctx, "FF", 256, 470, CYAN, 22);
  texte(ctx, "CLB", 16, 22, CYAN, 22, "left");
  texte(ctx, "FOB 18 420 KG", 496, 22, VERT, 20, "right");
  voile(ctx, S, S);
}

/* ---------------- Boîtier de gestion du vol ---------------- */

export function dessinerMcdu(ctx: CanvasRenderingContext2D) {
  const S = 512;
  ctx.fillStyle = "#020306";
  ctx.fillRect(0, 0, S, S);
  texte(ctx, "F-PLN", 256, 34, BLANC, 28);
  const lignes: [string, string, string][] = [
    ["KORAL", "250/FL120", VERT],
    ["VENTA", "280/FL240", VERT],
    ["ORBIX", ".78/FL350", VERT],
    ["NELMA", ".78/FL350", BLANC],
    ["DEST", "18.4  0412", AMBRE],
  ];
  lignes.forEach(([a, b, c], i) => {
    texte(ctx, a, 24, 100 + i * 80, c, 30, "left");
    texte(ctx, b, 488, 100 + i * 80, c, 30, "right");
  });
}

/* ---------------- Panneau du pilote automatique ---------------- */

export function dessinerFcu(ctx: CanvasRenderingContext2D, v: Vol) {
  const L = 1024, H = 128;
  const fond = ctx.createLinearGradient(0, 0, 0, H);
  fond.addColorStop(0, "#5a6370");
  fond.addColorStop(1, "#47505c");
  ctx.fillStyle = fond;
  ctx.fillRect(0, 0, L, H);
  // Fenêtres à cristaux liquides, petites et en creux, avec le nom gravé au-dessus.
  const cases: [string, string, number][] = [
    ["SPD", String(Math.round(v.vitesse / 5) * 5), 30],
    ["HDG", String(Math.round(v.cap)).padStart(3, "0"), 240],
    ["ALT", "35000", 650],
    ["V/S", "+1800", 834],
  ];
  cases.forEach(([nom, val, x]) => {
    texte(ctx, nom, x + 52, 20, "#e9edf3", 18, "center", false);
    ctx.fillStyle = "#1b1e22";
    ctx.fillRect(x - 3, 37, 110, 54);
    const lcd = ctx.createLinearGradient(0, 40, 0, 88);
    lcd.addColorStop(0, "#0c0d0b");
    lcd.addColorStop(1, "#151612");
    ctx.fillStyle = lcd;
    ctx.fillRect(x, 40, 104, 48);
    texte(ctx, val, x + 52, 65, AMBRE, 30);
    // Témoin de mode géré sous la fenêtre.
    ctx.fillStyle = "#2a2d31";
    ctx.beginPath();
    ctx.arc(x + 146, 112, 5, 0, Math.PI * 2);
    ctx.fill();
  });
  // Touches du pilote automatique, voyant vert allumé.
  [["AP1", true], ["AP2", false], ["A/THR", true]].forEach(([nom, allume], i) => {
    const x = 492 + i * 60;
    texte(ctx, String(nom), x, 20, "#e9edf3", 15, "center", false);
    ctx.fillStyle = allume ? VERT : "#20342a";
    ctx.fillRect(x - 12, 104, 24, 4);
  });
  // Joints et vis du boîtier.
  ctx.strokeStyle = "rgba(0,0,0,0.5)";
  ctx.lineWidth = 2;
  [212, 432, 628].forEach((x) => ligne(ctx, x, 6, x, H - 6, "rgba(0,0,0,0.35)", 2));
  ctx.strokeRect(2, 2, L - 4, H - 4);
}

/* ---------------- Instruments de secours à aiguilles ---------------- */

function cadran(ctx: CanvasRenderingContext2D, S: number) {
  ctx.fillStyle = "#16171b";
  ctx.fillRect(0, 0, S, S);
  const g = ctx.createRadialGradient(S / 2, S / 2, S * 0.3, S / 2, S / 2, S / 2);
  g.addColorStop(0, "#0b0c0f");
  g.addColorStop(1, "#050507");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, S * 0.47, 0, Math.PI * 2);
  ctx.fill();
}

export function dessinerHorizonSecours(ctx: CanvasRenderingContext2D, v: Vol) {
  const S = 256, c = S / 2;
  cadran(ctx, S);
  ctx.save();
  ctx.beginPath();
  ctx.arc(c, c, S * 0.4, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(c, c);
  ctx.rotate(-v.roulis);
  ctx.translate(0, v.tangage * (180 / Math.PI) * 3.6);
  ctx.fillStyle = "#2a7fe0";
  ctx.fillRect(-200, -300, 400, 300);
  ctx.fillStyle = "#7a4c21";
  ctx.fillRect(-200, 0, 400, 300);
  ligne(ctx, -200, 0, 200, 0, BLANC, 3);
  [-20, -10, 10, 20].forEach((d) => ligne(ctx, -(Math.abs(d) === 10 ? 26 : 16), -d * 3.6, Math.abs(d) === 10 ? 26 : 16, -d * 3.6, BLANC, 2));
  ctx.restore();
  ligne(ctx, c - 54, c, c - 18, c, AMBRE, 6);
  ligne(ctx, c + 18, c, c + 54, c, AMBRE, 6);
  ctx.fillStyle = AMBRE;
  ctx.fillRect(c - 4, c - 4, 8, 8);
}

export function dessinerAltimetre(ctx: CanvasRenderingContext2D, v: Vol) {
  const S = 256, c = S / 2;
  cadran(ctx, S);
  for (let k = 0; k < 50; k++) {
    const a = (k / 50) * Math.PI * 2 - Math.PI / 2;
    const l = k % 5 === 0 ? 16 : 8;
    ligne(ctx, c + Math.cos(a) * 108, c + Math.sin(a) * 108, c + Math.cos(a) * (108 - l), c + Math.sin(a) * (108 - l), BLANC, k % 5 === 0 ? 3 : 1.5);
    if (k % 5 === 0) texte(ctx, String(k / 5), c + Math.cos(a) * 80, c + Math.sin(a) * 80, BLANC, 22);
  }
  ctx.fillStyle = "#000";
  ctx.fillRect(c - 44, c + 22, 88, 30);
  ctx.strokeStyle = "#555";
  ctx.strokeRect(c - 44, c + 22, 88, 30);
  texte(ctx, String(Math.round(v.altitude / 20) * 20).padStart(5, "0"), c, c + 38, BLANC, 22);
  const a = (mod(v.altitude, 1000) / 1000) * Math.PI * 2 - Math.PI / 2;
  ligne(ctx, c, c, c + Math.cos(a) * 96, c + Math.sin(a) * 96, BLANC, 6);
  ctx.fillStyle = "#222";
  ctx.beginPath();
  ctx.arc(c, c, 9, 0, Math.PI * 2);
  ctx.fill();
}

export function dessinerAnemometre(ctx: CanvasRenderingContext2D, v: Vol) {
  const S = 256, c = S / 2;
  cadran(ctx, S);
  for (let kt = 40; kt <= 400; kt += 10) {
    const a = ((kt - 40) / 380) * Math.PI * 1.8 - Math.PI / 2;
    const l = kt % 50 === 0 ? 16 : 8;
    ligne(ctx, c + Math.cos(a) * 108, c + Math.sin(a) * 108, c + Math.cos(a) * (108 - l), c + Math.sin(a) * (108 - l), BLANC, kt % 50 === 0 ? 3 : 1.5);
    if (kt % 100 === 0) texte(ctx, String(kt), c + Math.cos(a) * 76, c + Math.sin(a) * 76, BLANC, 20);
  }
  texte(ctx, "KNOTS", c, c + 40, BLANC, 14, "center", false);
  const a = ((v.vitesse - 40) / 380) * Math.PI * 1.8 - Math.PI / 2;
  ligne(ctx, c, c, c + Math.cos(a) * 98, c + Math.sin(a) * 98, BLANC, 6);
  ctx.fillStyle = "#222";
  ctx.beginPath();
  ctx.arc(c, c, 9, 0, Math.PI * 2);
  ctx.fill();
}
