// Scène 3D de la vitrine : un cockpit de ligne modélisé, des nuages en volume qu'on traverse, puis la mer de nuages à l'aube.
// Chargé seulement dans le navigateur (import dynamique), jamais côté serveur. Tout est dessiné par le code : aucune image externe.
import * as THREE from "three";
import { dessinerAltimetre, dessinerAnemometre, dessinerEcam, dessinerFcu, dessinerHorizonSecours, dessinerMcdu, dessinerNd, dessinerPfd, type Vol } from "@/components/vitrine/instruments-cockpit";

export type Ciel = {
  /** Lance la cinématique : cockpit, sortie par le pare-brise, montée à travers les nuages. */
  cinematique: () => void;
  /** Saute directement à la fin de la cinématique. */
  finir: () => void;
  /** Met en pause ou relance le rendu (hors écran, onglet caché). */
  actif: (oui: boolean) => void;
  detruire: () => void;
};

/** Durée de la cinématique, en secondes. */
export const DUREE_CINEMATIQUE = 6.6;

const lisse = (t: number) => t * t * (3 - 2 * t);
const entre = (a: number, b: number, t: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const melange = (a: number, b: number, t: number) => a + (b - a) * t;

/* ------------------------------------------------------------------ */
/* Bruit 3D pavable : forme des nuages (Perlin-Worley simplifié).      */
/* ------------------------------------------------------------------ */

function aleatoire(graine: number) {
  return () => {
    graine = (graine + 0x6d2b79f5) | 0;
    let t = Math.imul(graine ^ (graine >>> 15), 1 | graine);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function texture3D(n: number): THREE.Data3DTexture {
  const hasard = aleatoire(20261216);
  const mod = (a: number, p: number) => ((a % p) + p) % p;
  const reseau = (p: number) => Float32Array.from({ length: p * p * p }, hasard);
  const valeur = (g: Float32Array, p: number, x: number, y: number, z: number) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const fx = lisse(x - xi), fy = lisse(y - yi), fz = lisse(z - zi);
    const v = (a: number, b: number, c: number) => g[mod(a, p) + mod(b, p) * p + mod(c, p) * p * p];
    const l = melange;
    return l(
      l(l(v(xi, yi, zi), v(xi + 1, yi, zi), fx), l(v(xi, yi + 1, zi), v(xi + 1, yi + 1, zi), fx), fy),
      l(l(v(xi, yi, zi + 1), v(xi + 1, yi, zi + 1), fx), l(v(xi, yi + 1, zi + 1), v(xi + 1, yi + 1, zi + 1), fx), fy),
      fz,
    );
  };
  const points = (c: number) => Float32Array.from({ length: c * c * c * 3 }, hasard);
  const worley = (pts: Float32Array, c: number, x: number, y: number, z: number) => {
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
  const t = new THREE.Data3DTexture(donnees, n, n, n);
  t.format = THREE.RedFormat;
  t.type = THREE.UnsignedByteType;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}

/* ------------------------------------------------------------------ */
/* Ciel et nuages en volume (lancer de rayons, rendu en basse définition). */
/* ------------------------------------------------------------------ */

const SHADER_NUAGES = /* glsl */ `
  uniform sampler3D bruit;
  uniform mat4 projInv;
  uniform mat4 camMonde;
  uniform vec3 camPos;
  uniform vec3 soleil;
  uniform float temps;
  uniform float exposition;
  uniform int pas;
  varying vec2 vUv;

  const float BAS = 200.0;
  const float HAUT = 1050.0;
  const float LOIN = 11000.0;

  float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }

  vec3 ciel(vec3 d) {
    float s = max(dot(d, soleil), 0.0);
    float h = max(d.y, 0.0);
    vec3 zenith = vec3(0.09, 0.26, 0.78);
    vec3 milieu = vec3(0.3, 0.55, 1.0);
    vec3 horizon = vec3(0.86, 0.92, 1.05);
    vec3 c = mix(horizon, milieu, smoothstep(0.0, 0.2, h));
    c = mix(c, zenith, smoothstep(0.15, 0.75, h));
    float bas = 1.0 - smoothstep(0.0, 0.35, h);
    c += vec3(1.0, 0.9, 0.75) * pow(s, 6.0) * 0.25 * bas;
    c += vec3(1.0, 0.95, 0.85) * pow(s, 120.0) * 0.9;
    c += vec3(1.0, 0.97, 0.9) * pow(s, 1800.0) * 6.0;
    c += vec3(1.0, 0.99, 0.95) * smoothstep(0.99975, 0.99988, s) * 30.0;
    if (d.y < 0.0) c = mix(c, vec3(0.55, 0.64, 0.8), smoothstep(0.0, -0.06, d.y));
    return c;
  }

  float densite(vec3 p, bool detail) {
    float hN = (p.y - BAS) / (HAUT - BAS);
    if (hN < 0.0 || hN > 1.0) return 0.0;
    vec3 vent = vec3(temps * 7.0, 0.0, temps * 3.0);
    float cov = texture(bruit, vec3(p.x * 0.000105 + 0.21, 0.37, p.z * 0.000105 + 0.63)).r;
    cov = smoothstep(0.3, 0.72, cov);
    float sommet = mix(0.4, 1.0, cov);
    float profil = smoothstep(0.0, 0.1, hN) * (1.0 - smoothstep(sommet * 0.5, sommet, hN));
    float forme = texture(bruit, (p + vent) * 0.00058).r;
    float d = (forme * 0.75 + cov * 0.5) * profil - 0.44;
    // Couloir de vol pendant la cinématique : quelques voiles seulement sur la trajectoire.
    float couloir = (1.0 - smoothstep(140.0, 520.0, abs(p.x))) * smoothstep(-3200.0, -2000.0, p.z) * (1.0 - smoothstep(600.0, 1300.0, p.z));
    d -= couloir * 0.32;
    // Un nuage posé sur la trajectoire : on le traverse juste après être sorti du cockpit.
    vec3 q = (p - vec3(0.0, 780.0, -1300.0)) / vec3(420.0, 190.0, 330.0);
    d += max(0.0, 1.0 - dot(q, q)) * (0.35 + forme * 0.55);
    if (d <= 0.0) return 0.0;
    if (detail) {
      float det = texture(bruit, (p + vent * 2.5) * 0.0031).r;
      d -= det * 0.16 * (1.0 - d * 2.0);
    }
    return clamp(d * 4.0, 0.0, 1.0);
  }

  float hg(float c, float g) { float g2 = g * g; return 0.25 * (1.0 - g2) / pow(1.0 + g2 - 2.0 * g * c, 1.5); }

  vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

  void main() {
    vec4 vue = projInv * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
    vue /= vue.w;
    vec3 rd = normalize((camMonde * vec4(vue.xyz, 0.0)).xyz);
    vec3 ro = camPos;
    vec3 fond = ciel(rd);

    float t0 = 0.0, t1 = 0.0;
    if (abs(rd.y) > 1e-4) {
      float tb = (BAS - ro.y) / rd.y, th = (HAUT - ro.y) / rd.y;
      t0 = max(min(tb, th), 0.0);
      t1 = max(tb, th);
    } else if (ro.y > BAS && ro.y < HAUT) {
      t1 = LOIN;
    }
    t1 = min(t1, LOIN);

    vec3 couleur = vec3(0.0);
    float T = 1.0;
    if (t1 > t0) {
      float longueur = max((t1 - t0) / float(pas), 14.0);
      float t = t0 + longueur * hash12(gl_FragCoord.xy);
      float cosT = dot(rd, soleil);
      float phase = mix(hg(cosT, 0.7), hg(cosT, -0.2), 0.35) * 3.4;
      vec3 brumeCoul = ciel(normalize(vec3(rd.x, 0.015, rd.z)));
      for (int i = 0; i < 128; i++) {
        if (i >= pas || t > t1 || T < 0.025) break;
        vec3 p = ro + rd * t;
        float d = densite(p, false);
        if (d > 0.0) {
          d = densite(p, true);
          if (d > 0.002) {
            float dl = densite(p + soleil * 55.0, false) * 0.9 + densite(p + soleil * 190.0, false) * 1.4;
            float lum = exp(-dl * 2.6);
            float hN = (p.y - BAS) / (HAUT - BAS);
            vec3 amb = mix(vec3(0.32, 0.38, 0.55), vec3(0.62, 0.72, 0.95), hN);
            float poudre = 1.0 - exp(-d * 5.0);
            vec3 c = amb + vec3(1.0, 0.96, 0.88) * 4.2 * lum * phase * mix(0.5, 1.0, poudre);
            c = mix(c, brumeCoul, 1.0 - exp(-t * 0.00007));
            float a = 1.0 - exp(-d * longueur * 0.034);
            couleur += T * a * c;
            T *= 1.0 - a;
          }
        }
        t += longueur;
      }
    }
    vec3 fin = couleur + T * fond;
    fin = aces(fin * exposition);
    fin = pow(fin, vec3(1.0 / 2.2));
    fin += (hash12(gl_FragCoord.xy + 17.0) - 0.5) / 160.0;
    gl_FragColor = vec4(fin, 1.0);
  }
`;

const SHADER_PLEIN_ECRAN = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

/* ------------------------------------------------------------------ */
/* Écrans du cockpit : toiles 2D dessinées par `instruments-cockpit.ts`. */
/* ------------------------------------------------------------------ */

function toileEcran(l = 512, h = l) {
  const toile = document.createElement("canvas");
  toile.width = l;
  toile.height = h;
  const ctx = toile.getContext("2d")!;
  const texture = new THREE.CanvasTexture(toile);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return { ctx, texture };
}

/* ------------------------------------------------------------------ */
/* Cockpit modélisé.                                                     */
/* ------------------------------------------------------------------ */

function cheminArrondi(chemin: THREE.Path, l: number, h: number, r: number) {
  const x = -l / 2, y = -h / 2;
  chemin.moveTo(x + r, y);
  chemin.lineTo(x + l - r, y);
  chemin.quadraticCurveTo(x + l, y, x + l, y + r);
  chemin.lineTo(x + l, y + h - r);
  chemin.quadraticCurveTo(x + l, y + h, x + l - r, y + h);
  chemin.lineTo(x + r, y + h);
  chemin.quadraticCurveTo(x, y + h, x, y + h - r);
  chemin.lineTo(x, y + r);
  chemin.quadraticCurveTo(x, y, x + r, y);
  return chemin;
}

type Materiaux = {
  masque: THREE.Material;
  vitre: THREE.Material;
  cadre: THREE.Material;
  structure: THREE.Material;
  mat: THREE.Material;
  panneau: THREE.Material;
  lunette: THREE.Material;
};

function maillage(geo: THREE.BufferGeometry, mat: THREE.Material, ombres = true) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = ombres;
  m.receiveShadow = ombres;
  return m;
}

/** Une vitre : masque de profondeur (ouvre sur le ciel), verre, cadre épais et habillage autour. */
function fenetre(l: number, h: number, r: number, m: Materiaux) {
  const g = new THREE.Group();
  const forme = cheminArrondi(new THREE.Shape(), l, h, r) as THREE.Shape;
  const masque = new THREE.Mesh(new THREE.ShapeGeometry(forme, 12), m.masque);
  masque.renderOrder = -2;
  const vitre = new THREE.Mesh(new THREE.ShapeGeometry(forme, 12), m.vitre);
  vitre.renderOrder = 5;
  const cadre = cheminArrondi(new THREE.Shape(), l + 0.09, h + 0.09, r + 0.045) as THREE.Shape;
  cadre.holes.push(cheminArrondi(new THREE.Path(), l, h, r));
  const geoCadre = new THREE.ExtrudeGeometry(cadre, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 12 });
  const habillage = cheminArrondi(new THREE.Shape(), l + 0.32, h + 0.26, r + 0.12) as THREE.Shape;
  habillage.holes.push(cheminArrondi(new THREE.Path(), l + 0.05, h + 0.05, r + 0.03));
  const geoHabillage = new THREE.ExtrudeGeometry(habillage, { depth: 0.015, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.03, bevelSegments: 4, curveSegments: 12 });
  geoHabillage.translate(0, 0, -0.025);
  g.add(masque, vitre, maillage(geoCadre, m.cadre), maillage(geoHabillage, m.structure));
  return g;
}

function ecran(texture: THREE.Texture, l: number, h: number, m: Materiaux) {
  const g = new THREE.Group();
  const lunette = maillage(new THREE.BoxGeometry(l + 0.03, h + 0.03, 0.025), m.lunette);
  lunette.position.z = -0.012;
  const dalle = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false, color: new THREE.Color(0.82, 0.82, 0.82) }));
  dalle.position.z = 0.002;
  const reflet = new THREE.Mesh(new THREE.PlaneGeometry(l, h), m.vitre);
  reflet.position.z = 0.004;
  reflet.renderOrder = 6;
  g.add(lunette, dalle, reflet);
  return g;
}

function construireCockpit(m: Materiaux, textures: Record<"pfd" | "nd" | "ecam" | "mcdu" | "fcu" | "horizon" | "alti" | "anemo", THREE.Texture>) {
  const cockpit = new THREE.Group();

  // Fond intérieur : tout ce qui n'est pas une vitre reste dans l'ombre de la cabine.
  const fond = new THREE.Mesh(new THREE.SphereGeometry(3.2, 24, 16), new THREE.MeshBasicMaterial({ color: "#2a2e36", side: THREE.BackSide }));
  fond.renderOrder = -1;
  cockpit.add(fond);

  // Pare-brise en V, montant central, vitres latérales.
  const avantG = fenetre(0.84, 0.54, 0.07, m);
  avantG.position.set(-0.47, 0.15, -1.0);
  avantG.rotation.set(0.5, 0.27, 0, "YXZ");
  const avantD = fenetre(0.84, 0.54, 0.07, m);
  avantD.position.set(0.47, 0.15, -1.0);
  avantD.rotation.set(0.5, -0.27, 0, "YXZ");
  const coteG = fenetre(0.56, 0.42, 0.13, m);
  coteG.position.set(-1.08, 0.1, -0.5);
  coteG.rotation.set(0.22, 1.12, 0, "YXZ");
  const coteD = fenetre(0.56, 0.42, 0.13, m);
  coteD.position.set(1.08, 0.1, -0.5);
  coteD.rotation.set(0.22, -1.12, 0, "YXZ");
  const montant = maillage(new THREE.BoxGeometry(0.1, 0.78, 0.07), m.structure);
  montant.position.set(0, 0.15, -1.1);
  montant.rotation.x = 0.5;
  cockpit.add(avantG, avantD, coteG, coteD, montant);

  // Auvent (glareshield) : profil arrondi extrudé sur toute la largeur.
  const profil = new THREE.Shape();
  profil.moveTo(-0.98, -0.16);
  profil.lineTo(-0.62, -0.125);
  profil.quadraticCurveTo(-0.55, -0.12, -0.55, -0.17);
  profil.lineTo(-0.56, -0.25);
  profil.lineTo(-0.98, -0.27);
  const geoAuvent = new THREE.ExtrudeGeometry(profil, { depth: 2.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 3, curveSegments: 10 });
  // Le profil est dessiné avec x = profondeur : après rotation, x devient z et l'extrusion part selon -x.
  geoAuvent.rotateY(-Math.PI / 2);
  geoAuvent.translate(1.05, 0, 0);
  const auvent = maillage(geoAuvent, m.mat);
  cockpit.add(auvent);

  // Panneau de commande du pilote automatique sur l'auvent.
  const fcu = new THREE.Group();
  const boitier = maillage(new THREE.BoxGeometry(0.72, 0.09, 0.05), m.panneau);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.085), new THREE.MeshBasicMaterial({ map: textures.fcu, toneMapped: false, color: new THREE.Color(0.75, 0.75, 0.75) }));
  face.position.z = 0.026;
  fcu.add(boitier, face);
  fcu.position.set(0, -0.2, -0.535);
  fcu.rotation.x = -0.08;
  cockpit.add(fcu);
  [-0.62, 0.62].forEach((x) => {
    const efis = maillage(new THREE.BoxGeometry(0.26, 0.085, 0.05), m.panneau);
    efis.position.set(x, -0.2, -0.54);
    cockpit.add(efis);
    for (let k = 0; k < 3; k++) {
      const bouton = maillage(new THREE.CylinderGeometry(0.013, 0.015, 0.025, 16), m.lunette);
      bouton.rotation.x = Math.PI / 2;
      bouton.position.set(x - 0.08 + k * 0.08, -0.2, -0.508);
      cockpit.add(bouton);
    }
  });

  // Tableau de bord principal et ses écrans.
  const tableau = maillage(new THREE.BoxGeometry(2.0, 0.5, 0.06), m.panneau);
  tableau.position.set(0, -0.47, -0.63);
  tableau.rotation.x = -0.2;
  cockpit.add(tableau);
  const disposition: [number, number, THREE.Texture][] = [
    [-0.8, -0.39, textures.pfd],
    [-0.55, -0.39, textures.nd],
    [0, -0.39, textures.ecam],
    [0.55, -0.39, textures.nd],
    [0.8, -0.39, textures.pfd],
  ];
  disposition.forEach(([x, y, tex]) => {
    const e = ecran(tex, 0.21, 0.21, m);
    e.position.set(x, y, -0.59);
    e.rotation.x = -0.2;
    cockpit.add(e);
  });

  // Instruments de secours à aiguilles, sous verre bombé.
  const ronds: [number, number, THREE.Texture][] = [
    [-0.25, -0.345, textures.horizon],
    [-0.25, -0.46, textures.anemo],
    [0.25, -0.345, textures.alti],
  ];
  ronds.forEach(([x, y, tex]) => {
    const g = new THREE.Group();
    const bague = maillage(new THREE.CylinderGeometry(0.052, 0.056, 0.03, 40), m.lunette);
    bague.rotation.x = Math.PI / 2;
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.045, 40), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: new THREE.Color(0.85, 0.85, 0.85) }));
    face.position.z = 0.016;
    const verre = new THREE.Mesh(new THREE.SphereGeometry(0.09, 32, 12, 0, Math.PI * 2, 0, 0.52), m.vitre);
    verre.rotation.x = Math.PI / 2;
    verre.position.z = 0.016 - 0.09 * Math.cos(0.52);
    verre.renderOrder = 6;
    g.add(bague, face, verre);
    g.position.set(x, y, -0.585);
    g.rotation.x = -0.2;
    cockpit.add(g);
  });
  // Levier de train et voyants.
  const levier = new THREE.Group();
  const fente = maillage(new THREE.BoxGeometry(0.03, 0.1, 0.01), m.lunette);
  const tigeTrain = maillage(new THREE.CylinderGeometry(0.006, 0.006, 0.07, 10), m.cadre);
  tigeTrain.rotation.x = Math.PI / 2;
  tigeTrain.position.set(0, 0.03, 0.035);
  const roue = maillage(new THREE.CylinderGeometry(0.02, 0.02, 0.016, 24), new THREE.MeshStandardMaterial({ color: "#e8e8e8", roughness: 0.4 }));
  roue.rotation.z = Math.PI / 2;
  roue.position.set(0, 0.03, 0.072);
  levier.add(fente, tigeTrain, roue);
  levier.position.set(0.25, -0.47, -0.59);
  levier.rotation.x = -0.2;
  cockpit.add(levier);

  // Pylône central avec manettes des gaz et écrans de gestion du vol.
  const pylone = maillage(new THREE.BoxGeometry(0.42, 0.16, 0.9), m.panneau);
  pylone.position.set(0, -0.8, -0.28);
  pylone.rotation.x = 0.12;
  cockpit.add(pylone);
  [-0.12, 0.12].forEach((x) => {
    const e = ecran(textures.mcdu, 0.13, 0.11, m);
    e.position.set(x, -0.7, -0.5);
    e.rotation.x = -0.95;
    cockpit.add(e);
  });
  [-0.06, 0.06].forEach((x) => {
    const tige = maillage(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 12), m.cadre);
    tige.position.set(x, -0.66, -0.3);
    tige.rotation.x = -0.5;
    const poignee = maillage(new THREE.BoxGeometry(0.1, 0.03, 0.05), m.lunette);
    poignee.position.set(x, -0.57, -0.35);
    poignee.rotation.x = -0.5;
    cockpit.add(tige, poignee);
  });

  // Panneau supérieur : boutons et voyants.
  const plafond = maillage(new THREE.BoxGeometry(0.95, 0.04, 1.1), m.panneau);
  plafond.position.set(0, 0.62, -0.38);
  plafond.rotation.x = 0.28;
  cockpit.add(plafond);
  const boutons = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.012, 0.028), m.lunette, 96);
  const voyants = new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, 0.004, 0.01), new THREE.MeshBasicMaterial({ toneMapped: false }), 96);
  const matrice = new THREE.Matrix4();
  const hasard = aleatoire(99);
  const couleurs = [new THREE.Color("#ffb13b"), new THREE.Color("#d9f2ff"), new THREE.Color("#3ef08a"), new THREE.Color("#2a2d33")];
  let k = 0;
  for (let ligne = 0; ligne < 8; ligne++)
    for (let col = 0; col < 12; col++) {
      const x = -0.4 + col * 0.072;
      const z = -0.88 + ligne * 0.12;
      const y = 0.6 + (z + 0.38) * -0.29;
      matrice.makeRotationX(0.28).setPosition(x, y - 0.024, z);
      boutons.setMatrixAt(k, matrice);
      matrice.makeRotationX(0.28).setPosition(x, y - 0.031, z + 0.004);
      voyants.setMatrixAt(k, matrice);
      voyants.setColorAt(k, couleurs[Math.floor(hasard() * 4)]);
      k++;
    }
  boutons.castShadow = true;
  cockpit.add(boutons, voyants);

  // Consoles latérales sous les vitres.
  [-1, 1].forEach((s) => {
    const console = maillage(new THREE.BoxGeometry(0.3, 0.1, 0.9), m.structure);
    console.position.set(s * 0.92, -0.42, -0.2);
    console.rotation.y = s * -0.35;
    cockpit.add(console);
  });

  return cockpit;
}

/* ------------------------------------------------------------------ */
/* Scène complète.                                                       */
/* ------------------------------------------------------------------ */

export function creerCiel(toile: HTMLCanvasElement, { mobile }: { mobile: boolean }): Ciel {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: "high-performance" });
  rendu.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 2 : 1.75));
  rendu.toneMapping = THREE.ACESFilmicToneMapping;
  rendu.toneMappingExposure = 0.9;
  rendu.outputColorSpace = THREE.SRGBColorSpace;
  rendu.shadowMap.enabled = true;
  rendu.shadowMap.type = THREE.PCFShadowMap;
  rendu.autoClear = false;

  // Soleil bas sur l'horizon, un peu à droite de l'axe de vol.
  const elevation = THREE.MathUtils.degToRad(17);
  const soleil = new THREE.Vector3(0.2, Math.sin(elevation), -1).normalize();

  // 1. Ciel et nuages, rendus dans une image réduite puis agrandie.
  const bruit = texture3D(mobile ? 56 : 64);
  const cible = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const camVol = new THREE.PerspectiveCamera(60, 1, 1, 20000);
  const uniformes = {
    bruit: { value: bruit },
    projInv: { value: new THREE.Matrix4() },
    camMonde: { value: new THREE.Matrix4() },
    camPos: { value: new THREE.Vector3() },
    soleil: { value: soleil },
    temps: { value: 0 },
    exposition: { value: 0.85 },
    pas: { value: mobile ? 40 : 64 },
  };
  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const sceneNuages = new THREE.Scene();
  const triangle = new THREE.PlaneGeometry(2, 2);
  sceneNuages.add(new THREE.Mesh(triangle, new THREE.ShaderMaterial({ uniforms: uniformes, vertexShader: SHADER_PLEIN_ECRAN, fragmentShader: SHADER_NUAGES, depthTest: false, depthWrite: false })));
  const sceneFond = new THREE.Scene();
  sceneFond.add(
    new THREE.Mesh(
      triangle,
      new THREE.ShaderMaterial({
        uniforms: { carte: { value: cible.texture } },
        vertexShader: SHADER_PLEIN_ECRAN,
        fragmentShader: /* glsl */ `uniform sampler2D carte; varying vec2 vUv; void main() { gl_FragColor = texture2D(carte, vUv); }`,
        depthTest: false,
        depthWrite: false,
      }),
    ),
  );

  // 2. Cockpit, éclairé par le même soleil.
  const sceneCockpit = new THREE.Scene();
  const camCockpit = new THREE.PerspectiveCamera(60, 1, 0.01, 10);
  const pmrem = new THREE.PMREMGenerator(rendu);
  const toileEnv = document.createElement("canvas");
  toileEnv.width = 64;
  toileEnv.height = 32;
  const cEnv = toileEnv.getContext("2d")!;
  const degrade = cEnv.createLinearGradient(0, 0, 0, 32);
  degrade.addColorStop(0, "#2f6fe0");
  degrade.addColorStop(0.45, "#a9c8ff");
  degrade.addColorStop(0.5, "#f2f6ff");
  degrade.addColorStop(0.56, "#6e7890");
  degrade.addColorStop(1, "#0b0b12");
  cEnv.fillStyle = degrade;
  cEnv.fillRect(0, 0, 64, 32);
  const texEnv = new THREE.CanvasTexture(toileEnv);
  texEnv.mapping = THREE.EquirectangularReflectionMapping;
  texEnv.colorSpace = THREE.SRGBColorSpace;
  const env = pmrem.fromEquirectangular(texEnv).texture;
  sceneCockpit.environment = env;
  sceneCockpit.environmentIntensity = 0.3;

  const masque = new THREE.MeshBasicMaterial({ colorWrite: false });
  const materiaux: Materiaux = {
    masque,
    vitre: new THREE.MeshStandardMaterial({ color: "#a9bddc", transparent: true, opacity: 0.08, roughness: 0.06, metalness: 0, depthWrite: false, envMapIntensity: 1.6 }),
    cadre: new THREE.MeshStandardMaterial({ color: "#a3a8b0", roughness: 0.42, metalness: 0.3 }),
    structure: new THREE.MeshStandardMaterial({ color: "#8e939b", roughness: 0.7, metalness: 0.05 }),
    mat: new THREE.MeshStandardMaterial({ color: "#222329", roughness: 0.93, metalness: 0 }),
    panneau: new THREE.MeshStandardMaterial({ color: "#5d636c", roughness: 0.72, metalness: 0.08 }),
    lunette: new THREE.MeshStandardMaterial({ color: "#121318", roughness: 0.42, metalness: 0.2 }),
  };
  const ecrans = {
    pfd: toileEcran(),
    nd: toileEcran(),
    ecam: toileEcran(),
    mcdu: toileEcran(),
    fcu: toileEcran(1024, 128),
    horizon: toileEcran(256),
    alti: toileEcran(256),
    anemo: toileEcran(256),
  };
  dessinerMcdu(ecrans.mcdu.ctx);
  ecrans.mcdu.texture.needsUpdate = true;
  const cockpit = construireCockpit(materiaux, {
    pfd: ecrans.pfd.texture,
    nd: ecrans.nd.texture,
    ecam: ecrans.ecam.texture,
    mcdu: ecrans.mcdu.texture,
    fcu: ecrans.fcu.texture,
    horizon: ecrans.horizon.texture,
    alti: ecrans.alti.texture,
    anemo: ecrans.anemo.texture,
  });
  sceneCockpit.add(cockpit);

  const lumiereSoleil = new THREE.DirectionalLight("#fff3e0", 7);
  lumiereSoleil.castShadow = true;
  lumiereSoleil.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  lumiereSoleil.shadow.camera.left = lumiereSoleil.shadow.camera.bottom = -1.6;
  lumiereSoleil.shadow.camera.right = lumiereSoleil.shadow.camera.top = 1.6;
  lumiereSoleil.shadow.camera.near = 0.1;
  lumiereSoleil.shadow.camera.far = 8;
  lumiereSoleil.shadow.bias = -0.0006;
  lumiereSoleil.shadow.normalBias = 0.01;
  sceneCockpit.add(lumiereSoleil, lumiereSoleil.target);
  sceneCockpit.add(new THREE.HemisphereLight("#e6e9ef", "#3a342e", 1.1));
  const lueurEcrans = new THREE.PointLight("#8fb2ff", 0.9, 1.4, 2);
  lueurEcrans.position.set(-0.3, -0.3, -0.45);
  sceneCockpit.add(lueurEcrans);

  // Position de l'œil : siège de gauche, regard légèrement vers l'axe.
  const oeil = new THREE.Vector3(-0.47, 0.0, 0.08);
  const sortie = new THREE.Vector3(-0.3, 0.13, -1.7);

  /* --- État du vol --- */
  let debut = -1;
  let fini = false;
  const etat = { x: 0, y: 560, z: 0, vitesse: 300 };
  const pointeur = { x: 0, y: 0, lx: 0, ly: 0 };
  const qAvion = new THREE.Quaternion();
  const qTete = new THREE.Quaternion();
  const eAvion = new THREE.Euler(0, 0, 0, "YXZ");
  const eTete = new THREE.Euler(0, 0, 0, "YXZ");
  const soleilLocal = new THREE.Vector3();
  const vol: Vol = { tangage: 0, roulis: 0, altitude: 11200, vitesse: 248, cap: 92, vario: 1800, temps: 0 };

  let largeur = 1, hauteur = 1, echelle = mobile ? 0.5 : 0.55;
  const appliquerTailles = () => {
    rendu.setSize(largeur, hauteur, false);
    const fov = largeur / hauteur < 0.8 ? 76 : 64;
    camCockpit.fov = camVol.fov = fov;
    camCockpit.aspect = camVol.aspect = largeur / hauteur;
    camCockpit.updateProjectionMatrix();
    camVol.updateProjectionMatrix();
    const max = mobile ? 560 : 1000;
    const l = Math.max(64, Math.round(Math.min(max, largeur * echelle)));
    cible.setSize(l, Math.max(64, Math.round(l * (hauteur / largeur))));
  };
  const redimensionner = () => {
    const { clientWidth: l, clientHeight: h } = toile;
    if (!l || !h) return;
    largeur = l;
    hauteur = h;
    appliquerTailles();
  };
  const observateur = new ResizeObserver(redimensionner);
  observateur.observe(toile);
  redimensionner();

  const bouger = (e: PointerEvent) => {
    pointeur.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointeur.y = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  window.addEventListener("pointermove", bouger, { passive: true });

  /** Place l'avion et la tête du pilote à l'instant t (secondes depuis le début de la cinématique). */
  const placer = (t: number, temps: number, dt: number) => {
    const montee = lisse(entre(2.0, 5.8, t));
    etat.vitesse = 300 + 260 * lisse(entre(1.4, 3.6, t)) - 200 * entre(5.6, 7.5, t);
    etat.z -= etat.vitesse * dt;
    etat.y = 560 + 820 * montee + (fini ? Math.sin(temps * 0.5) * 6 : 0);
    etat.x = Math.sin(temps * 0.15) * 30;

    const dansNuage = 1 - entre(4.6, 5.6, t);
    const secousse = (Math.sin(temps * 13.1) * 0.6 + Math.sin(temps * 7.3 + 1.2) * 0.4) * 0.006 * dansNuage;
    const tangage = 0.03 + 0.15 * Math.sin(Math.PI * entre(1.7, 6.2, t)) + secousse;
    const roulis = Math.sin(temps * 0.45) * 0.045 + secousse * 0.8;
    eAvion.set(tangage, Math.sin(temps * 0.1) * 0.03, roulis);
    qAvion.setFromEuler(eAvion);

    // Tête : siège gauche, puis traversée du pare-brise.
    const s = entre(1.6, 3.0, t);
    const avance = s * s * s;
    camCockpit.position.lerpVectors(oeil, sortie, avance);
    camCockpit.position.y += Math.sin(temps * 9.7) * 0.0025 * (1 - s);
    pointeur.lx += (pointeur.x - pointeur.lx) * 0.04;
    pointeur.ly += (pointeur.y - pointeur.ly) * 0.04;
    eTete.set(melange(-0.11, 0.04, lisse(s)) + pointeur.ly * 0.05, melange(-0.12, 0, lisse(s)) - pointeur.lx * 0.09, 0);
    qTete.setFromEuler(eTete);
    camCockpit.quaternion.copy(qTete);
    const largeurPlus = Math.sin(Math.PI * s) * 9;
    const baseFov = largeur / hauteur < 0.8 ? 76 : 64;
    if (Math.abs(camCockpit.fov - (baseFov + largeurPlus)) > 0.01) {
      camCockpit.fov = camVol.fov = baseFov + largeurPlus;
      camCockpit.updateProjectionMatrix();
      camVol.updateProjectionMatrix();
    }
    cockpit.visible = camCockpit.position.z > -1.06;

    camVol.position.set(etat.x, etat.y, etat.z);
    camVol.quaternion.copy(qAvion).multiply(qTete);
    camVol.updateMatrixWorld();

    // Le soleil, vu depuis l'avion.
    soleilLocal.copy(soleil).applyQuaternion(qAvion.clone().invert());
    lumiereSoleil.position.copy(soleilLocal).multiplyScalar(4);
    lumiereSoleil.target.position.set(0, 0, 0);

    vol.tangage = tangage;
    vol.roulis = roulis;
    vol.altitude = 11200 + montee * 2600 + Math.sin(temps) * 4;
    vol.vitesse = 248 + 22 * lisse(entre(1.4, 3.6, t));
    vol.cap = 92 + Math.sin(temps * 0.1) * 2;
    vol.vario = 1200 + 1600 * Math.sin(Math.PI * entre(1.7, 6.2, t));
    vol.temps = temps;
  };

  let enMarche = true;
  let image = 0;
  let precedent = performance.now();
  const depart = performance.now();
  let compteur = 0;
  let moyenne = 16;

  const boucle = () => {
    image = requestAnimationFrame(boucle);
    if (!enMarche) return;
    const maintenant = performance.now();
    const dtMs = maintenant - precedent;
    const dt = Math.min(0.05, dtMs / 1000);
    precedent = maintenant;
    const temps = (maintenant - depart) / 1000;

    // Résolution des nuages adaptée à la machine.
    moyenne = moyenne * 0.92 + dtMs * 0.08;
    if (++compteur % 30 === 0) {
      const avant = echelle;
      if (moyenne > 24 && echelle > 0.28) echelle *= 0.85;
      else if (moyenne < 15 && echelle < (mobile ? 0.5 : 0.62)) echelle *= 1.08;
      if (avant !== echelle) appliquerTailles();
    }

    let t = 0;
    if (fini) t = DUREE_CINEMATIQUE + 1;
    else if (debut >= 0) {
      t = (maintenant - debut) / 1000;
      if (t >= DUREE_CINEMATIQUE) fini = true;
    }
    placer(t, temps, dt);

    uniformes.temps.value = temps;
    uniformes.camPos.value.copy(camVol.position);
    uniformes.camMonde.value.copy(camVol.matrixWorld);
    uniformes.projInv.value.copy(camVol.projectionMatrixInverse);

    rendu.setRenderTarget(cible);
    rendu.render(sceneNuages, ortho);
    rendu.setRenderTarget(null);
    rendu.clear();
    rendu.render(sceneFond, ortho);

    if (cockpit.visible) {
      if (compteur % 2 === 0) {
        dessinerPfd(ecrans.pfd.ctx, vol);
        dessinerNd(ecrans.nd.ctx, vol);
        dessinerEcam(ecrans.ecam.ctx, vol);
        dessinerFcu(ecrans.fcu.ctx, vol);
        dessinerHorizonSecours(ecrans.horizon.ctx, vol);
        dessinerAltimetre(ecrans.alti.ctx, vol);
        dessinerAnemometre(ecrans.anemo.ctx, vol);
        Object.values(ecrans).forEach((e) => (e.texture.needsUpdate = true));
      }
      rendu.clearDepth();
      rendu.render(sceneCockpit, camCockpit);
    }
  };
  placer(0, 0, 0);
  boucle();

  return {
    cinematique: () => {
      debut = performance.now();
      fini = false;
      etat.z = 0;
    },
    finir: () => {
      fini = true;
      etat.z = -2600;
    },
    actif: (oui) => {
      enMarche = oui;
      precedent = performance.now();
    },
    detruire: () => {
      cancelAnimationFrame(image);
      observateur.disconnect();
      window.removeEventListener("pointermove", bouger);
      [sceneNuages, sceneFond, sceneCockpit].forEach((scene) =>
        scene.traverse((objet) => {
          const m = objet as THREE.Mesh;
          m.geometry?.dispose();
          const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
          mats.forEach((x) => x.dispose());
        }),
      );
      Object.values(ecrans).forEach((e) => e.texture.dispose());
      Object.values(materiaux).forEach((x) => x.dispose());
      bruit.dispose();
      texEnv.dispose();
      env.dispose();
      pmrem.dispose();
      cible.dispose();
      rendu.dispose();
    },
  };
}
