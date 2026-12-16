/**
 * Pilote en 3D (style avatar 3D type « memoji »), entièrement construit par le code avec Three.js.
 * Uniforme générique : ailes et galons dorés, aucun logo ni couleur de compagnie réelle.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Teint } from "@/lib/avatar/teint";

export type OptionsPilote3D = { pilote: "femme" | "homme"; teint: Teint; salue: boolean; animer: boolean };
export type Pilote3D = { detruire: () => void; camera: THREE.PerspectiveCamera; rendre: () => void };

const PEAUX: Record<Teint, { peau: string; levre: string }> = {
  defaut: { peau: "#eebc95", levre: "#c96a6a" },
  clair: { peau: "#f5d3ba", levre: "#d67c7c" },
  clair_moyen: { peau: "#dfa77c", levre: "#bb625c" },
  moyen: { peau: "#bf8256", levre: "#9c5446" },
  fonce_moyen: { peau: "#8e5a37", levre: "#74392f" },
  fonce: { peau: "#5a3924", levre: "#4f281f" },
};

const BAS = new THREE.Vector3(0, 0, -1);

/** Pose une forme 2D (plan XY) sur la surface d'un objet, vue de face. */
function plaquer(geometrie: THREE.BufferGeometry, cible: THREE.Object3D, decalage: number) {
  const r = new THREE.Raycaster();
  const pos = geometrie.attributes.position as THREE.BufferAttribute;
  const n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    r.set(new THREE.Vector3(pos.getX(i), pos.getY(i), 20), BAS);
    const hit = r.intersectObject(cible, false)[0];
    if (!hit) continue;
    n.copy(hit.face?.normal ?? new THREE.Vector3(0, 0, 1)).transformDirection(cible.matrixWorld);
    pos.setXYZ(i, hit.point.x + n.x * decalage, hit.point.y + n.y * decalage, hit.point.z + n.z * decalage);
  }
  pos.needsUpdate = true;
  geometrie.computeVertexNormals();
  return geometrie;
}

/** Point de la surface d'un objet en face de (x, y), et sa normale. */
function surface(cible: THREE.Object3D, x: number, y: number) {
  const r = new THREE.Raycaster(new THREE.Vector3(x, y, 20), BAS);
  const hit = r.intersectObject(cible, false)[0];
  const normale = (hit?.face?.normal ?? new THREE.Vector3(0, 0, 1)).clone().transformDirection(cible.matrixWorld);
  return { point: hit ? hit.point.clone() : new THREE.Vector3(x, y, 0), normale };
}

function tube(points: THREE.Vector3[], rayon: number, mat: THREE.Material) {
  const courbe = new THREE.CatmullRomCurve3(points);
  return new THREE.Mesh(new THREE.TubeGeometry(courbe, 40, rayon, 10, false), mat);
}

function capsule(a: THREE.Vector3, b: THREE.Vector3, rayon: number, mat: THREE.Material) {
  const longueur = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(rayon, longueur, 10, 24), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return m;
}

function texture(largeur: number, dessiner: (c: CanvasRenderingContext2D, l: number) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = largeur;
  const c = canvas.getContext("2d")!;
  dessiner(c, largeur);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Contour d'une aile dorée générique (repris du dessin 2D). */
function formeAile(sens: 1 | -1) {
  const s = new THREE.Shape();
  const p = (x: number, y: number) => [x * sens * 0.01, -y * 0.01] as const;
  s.moveTo(...p(5, -1));
  s.bezierCurveTo(...p(12, -7), ...p(24, -9), ...p(34, -5));
  s.bezierCurveTo(...p(27, -4), ...p(21, -2), ...p(17, 0));
  s.bezierCurveTo(...p(23, 0), ...p(28, 1), ...p(31, 3));
  s.bezierCurveTo(...p(24, 4), ...p(18, 4), ...p(13, 3));
  s.bezierCurveTo(...p(17, 5), ...p(20, 7), ...p(21, 9));
  s.bezierCurveTo(...p(14, 8), ...p(9, 6), ...p(5, 3));
  s.closePath();
  return s;
}

function insigne(or: THREE.Material, fond: THREE.Material) {
  const g = new THREE.Group();
  const extrusion = { depth: 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.004, bevelSegments: 2 };
  for (const sens of [1, -1] as const) g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(formeAile(sens), extrusion), or));
  const disque = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 32), or);
  disque.rotation.x = Math.PI / 2;
  const centre = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.04, 32), fond);
  centre.rotation.x = Math.PI / 2;
  const etoile = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 0.012 : 0.03;
    if (i === 0) etoile.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else etoile.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const etoileMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(etoile, { depth: 0.01, bevelEnabled: false }), or);
  etoileMesh.position.z = 0.02;
  g.add(disque, centre, etoileMesh);
  return g;
}

function subdiviser(g: THREE.BufferGeometry, passes = 3) {
  // Densifie la forme pour qu'elle épouse bien la courbure du buste.
  let geo = g.toNonIndexed();
  for (let k = 0; k < passes; k++) {
    const p = geo.attributes.position.array as Float32Array;
    const out: number[] = [];
    for (let i = 0; i < p.length; i += 9) {
      const a = [p[i], p[i + 1], p[i + 2]], b = [p[i + 3], p[i + 4], p[i + 5]], c = [p[i + 6], p[i + 7], p[i + 8]];
      const m = (u: number[], v: number[]) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, (u[2] + v[2]) / 2];
      const ab = m(a, b), bc = m(b, c), ca = m(c, a);
      out.push(...a, ...ab, ...ca, ...ab, ...b, ...bc, ...ca, ...bc, ...c, ...ab, ...bc, ...ca);
    }
    geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(out, 3));
  }
  return geo;
 }

export function creerPilote3D(canvas: HTMLCanvasElement, options: OptionsPilote3D): Pilote3D {
  const { pilote, teint, salue, animer } = options;
  const femme = pilote === "femme";
  const couleurs = PEAUX[teint] ?? PEAUX.defaut;
  const sombre = teint === "fonce" || teint === "fonce_moyen";

  const rendu = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  rendu.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  rendu.outputColorSpace = THREE.SRGBColorSpace;
  rendu.toneMapping = THREE.ACESFilmicToneMapping;
  rendu.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(rendu);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
  camera.position.set(0.3, 2.2, 19);
  camera.lookAt(0.3, 1.7, 0);

  const cle = new THREE.DirectionalLight("#fff1e0", 2.4);
  cle.position.set(4, 6, 8);
  const contre = new THREE.DirectionalLight("#9fd4ff", 1.6);
  contre.position.set(-5, 4, -6);
  const remplissage = new THREE.DirectionalLight("#cfe4ff", 0.6);
  remplissage.position.set(-6, 1, 5);
  scene.add(cle, contre, remplissage, new THREE.HemisphereLight("#dff3ff", "#2a2f4a", 0.5));

  // Matériaux.
  const peau = new THREE.MeshPhysicalMaterial({ color: couleurs.peau, roughness: 0.52, sheen: 0.5, sheenRoughness: 0.6, sheenColor: new THREE.Color("#ff9e8a"), clearcoat: 0.08, clearcoatRoughness: 0.6 });
  const tissu = new THREE.MeshPhysicalMaterial({ color: "#1e295c", roughness: 0.82, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color("#5566b8") });
  const tissuSombre = new THREE.MeshPhysicalMaterial({ color: "#141b44", roughness: 0.85, sheen: 0.8, sheenRoughness: 0.5, sheenColor: new THREE.Color("#3f4f9e") });
  const or = new THREE.MeshStandardMaterial({ color: "#e7b54c", metalness: 1, roughness: 0.28 });
  const chemise = new THREE.MeshPhysicalMaterial({ color: "#f4f6fb", roughness: 0.7, sheen: 0.4, sheenColor: new THREE.Color("#ffffff") });
  const visiere = new THREE.MeshPhysicalMaterial({ color: "#05060c", roughness: 0.4, envMapIntensity: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide });
  const cheveux = new THREE.MeshPhysicalMaterial({ color: sombre ? "#1b1310" : "#4b3324", roughness: 0.48, sheen: 0.9, sheenRoughness: 0.35, sheenColor: new THREE.Color(sombre ? "#5d4b42" : "#a5774f") });
  const blanc = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.2, clearcoat: 1 });
  const noir = new THREE.MeshBasicMaterial({ color: "#120a06" });
  const bouche = new THREE.MeshStandardMaterial({ color: "#5c1a22", roughness: 0.6 });
  const dents = new THREE.MeshStandardMaterial({ color: "#fbfbf8", roughness: 0.35 });
  const levre = new THREE.MeshStandardMaterial({ color: couleurs.levre, roughness: 0.45 });
  const textureIris = texture(128, (c, l) => {
    const g = c.createRadialGradient(l / 2, l * 0.42, 2, l / 2, l / 2, l / 2);
    g.addColorStop(0, "#c08a58");
    g.addColorStop(0.55, "#6e4325");
    g.addColorStop(1, "#2a170b");
    c.fillStyle = g;
    c.beginPath();
    c.arc(l / 2, l / 2, l / 2, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "rgba(255,220,170,.25)";
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      c.beginPath();
      c.moveTo(l / 2 + Math.cos(a) * l * 0.18, l / 2 + Math.sin(a) * l * 0.18);
      c.lineTo(l / 2 + Math.cos(a) * l * 0.45, l / 2 + Math.sin(a) * l * 0.45);
      c.stroke();
    }
  });
  const iris = new THREE.MeshStandardMaterial({ map: textureIris, roughness: 0.3 });
  const textureJoue = texture(64, (c, l) => {
    const g = c.createRadialGradient(l / 2, l / 2, 0, l / 2, l / 2, l / 2);
    g.addColorStop(0, "rgba(255,110,110,.45)");
    g.addColorStop(1, "rgba(255,110,110,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, l, l);
  });
  const joue = new THREE.MeshBasicMaterial({ map: textureJoue, transparent: true, depthWrite: false });

  const personnage = new THREE.Group();
  scene.add(personnage);

  // ——— Tête (construite à l'origine, puis placée) ———
  const tete = new THREE.Group();
  const geoTete = new THREE.SphereGeometry(1, 96, 72);
  {
    const p = geoTete.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (y < 0) {
        const f = 1 - 0.3 * Math.pow(-y, 1.6);
        x *= f;
        z *= 1 - 0.12 * Math.pow(-y, 2);
      }
      if (z > 0 && y < 0.2 && y > -0.6) z *= 1 + 0.04 * Math.cos(((y + 0.2) / 0.8) * Math.PI); // pommettes
      x *= 0.9; y *= 1.1; z *= 0.95;
      p.setXYZ(i, x, y, z);
    }
    geoTete.computeVertexNormals();
  }
  const visage = new THREE.Mesh(geoTete, peau);
  tete.add(visage);
  visage.updateMatrixWorld();

  for (const s of [1, -1]) {
    const oreille = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 24), peau);
    oreille.scale.set(0.45, 1, 0.75);
    oreille.position.set(0.88 * s, -0.08, -0.05);
    oreille.rotation.y = 0.3 * s;
    tete.add(oreille);
  }

  // Yeux avec paupières qui clignent.
  const paupieres: THREE.Group[] = [];
  for (const s of [1, -1]) {
    const { point, normale } = surface(visage, 0.34 * s, -0.04);
    const oeil = new THREE.Group();
    oeil.position.copy(point).addScaledVector(normale, -0.1);
    oeil.lookAt(oeil.position.clone().add(new THREE.Vector3(normale.x * 0.35, 0, 1)));
    oeil.scale.set(1, 0.8, 0.55);
    oeil.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 40, 30), blanc));
    const disque = new THREE.Mesh(new THREE.CircleGeometry(0.118, 40), iris);
    disque.position.z = 0.2;
    const pupille = new THREE.Mesh(new THREE.CircleGeometry(0.055, 32), noir);
    pupille.position.z = 0.202;
    const reflet = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
    reflet.position.set(0.045, 0.05, 0.21);
    const reflet2 = reflet.clone();
    reflet2.scale.setScalar(0.5);
    reflet2.position.set(-0.04, -0.04, 0.21);
    oeil.add(disque, pupille, reflet, reflet2);

    const paupiere = new THREE.Group();
    paupiere.add(new THREE.Mesh(new THREE.SphereGeometry(0.212, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), peau));
    const cils = new THREE.Mesh(new THREE.TorusGeometry(0.212, femme ? 0.026 : 0.02, 10, 48, Math.PI), noir);
    cils.rotation.x = Math.PI / 2;
    paupiere.add(cils);
    if (femme) {
      const pointe = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.12, 12), noir);
      pointe.position.set(0.2 * s, 0.02, 0.04);
      pointe.rotation.z = -1.1 * s;
      paupiere.add(pointe);
    }
    paupiere.rotation.x = -0.22;
    oeil.add(paupiere);
    paupieres.push(paupiere);
    tete.add(oeil);
  }

  // Sourcils.
  for (const s of [1, -1]) {
    const pts = [[0.14, 0.22], [0.28, 0.29], [0.44, 0.28], [0.55, 0.21]].map(([x, y]) => {
      const { point, normale } = surface(visage, x * s, y);
      return point.addScaledVector(normale, 0.03);
    });
    tete.add(tube(pts, 0.034, cheveux));
  }

  // Nez.
  {
    const { point, normale } = surface(visage, 0, -0.3);
    const nez = new THREE.Mesh(new THREE.SphereGeometry(0.12, 32, 24), peau);
    nez.scale.set(1, 1.15, 0.9);
    nez.position.copy(point).addScaledVector(normale, -0.02);
    tete.add(nez);
    for (const s of [1, -1]) {
      const aile = new THREE.Mesh(new THREE.SphereGeometry(0.065, 20, 16), peau);
      aile.position.copy(point).add(new THREE.Vector3(0.09 * s, -0.05, -0.05));
      tete.add(aile);
    }
    const arete = surface(visage, 0, -0.08);
    const ligne = capsule(arete.point.clone().addScaledVector(arete.normale, -0.01), point.clone().add(new THREE.Vector3(0, 0.05, 0.02)), 0.055, peau);
    tete.add(ligne);
  }

  // Sourire (bouche, dents, langue, lèvres).
  {
    const ouverte = new THREE.Shape();
    ouverte.moveTo(-0.27, -0.52);
    ouverte.quadraticCurveTo(0, -0.59, 0.27, -0.52);
    ouverte.quadraticCurveTo(0, -0.84, -0.27, -0.52);
    tete.add(new THREE.Mesh(plaquer(subdiviser(new THREE.ShapeGeometry(ouverte, 24), 2), visage, 0.008), bouche));
    const haut = new THREE.Shape();
    haut.moveTo(-0.235, -0.54);
    haut.quadraticCurveTo(0, -0.6, 0.235, -0.54);
    haut.quadraticCurveTo(0.2, -0.6, 0.17, -0.615);
    haut.quadraticCurveTo(0, -0.66, -0.17, -0.615);
    haut.quadraticCurveTo(-0.2, -0.6, -0.235, -0.54);
    tete.add(new THREE.Mesh(plaquer(subdiviser(new THREE.ShapeGeometry(haut, 24), 2), visage, 0.014), dents));
    const lg = new THREE.Shape();
    lg.moveTo(-0.13, -0.71);
    lg.quadraticCurveTo(0, -0.66, 0.13, -0.71);
    lg.quadraticCurveTo(0, -0.77, -0.13, -0.71);
    const bord = [[-0.3, -0.505], [-0.15, -0.545], [0, -0.555], [0.15, -0.545], [0.3, -0.505]].map(([x, y]) => {
      const { point, normale } = surface(visage, x, y);
      return point.addScaledVector(normale, 0.012);
    });
    tete.add(tube(bord, femme ? 0.024 : 0.016, levre));
    const bas = [[-0.16, -0.79], [0, -0.815], [0.16, -0.79]].map(([x, y]) => {
      const { point, normale } = surface(visage, x, y);
      return point.addScaledVector(normale, 0.01);
    });
    tete.add(tube(bas, femme ? 0.03 : 0.02, levre));
  }

  // Joues rosées.
  for (const s of [1, -1]) {
    const g = new THREE.CircleGeometry(0.2, 24);
    g.translate(0.5 * s, -0.38, 0);
    tete.add(new THREE.Mesh(plaquer(g, visage, 0.012), joue));
  }

  // Cheveux.
  {
    const coque = new THREE.Mesh(new THREE.SphereGeometry(1.04, 64, 40, Math.PI / 2 + 1.05, Math.PI * 2 - 2.1, 0, femme ? 2.1 : 1.85), cheveux);
    coque.scale.set(0.93, 1.12, 0.98);
    tete.add(coque);
    if (femme) {
      const longs = new THREE.Mesh(new THREE.SphereGeometry(1.05, 64, 40, Math.PI / 2 + 1.2, Math.PI * 2 - 2.4, 0.9, 1.6), cheveux);
      longs.scale.set(1.02, 1.75, 0.82);
      longs.position.set(0, -0.55, -0.12);
      tete.add(longs);
      for (const s of [1, -1]) {
        const meche = tube([new THREE.Vector3(0.8 * s, 0.35, 0.35), new THREE.Vector3(0.88 * s, -0.2, 0.32), new THREE.Vector3(0.92 * s, -0.8, 0.15), new THREE.Vector3(1.02 * s, -1.4, -0.05)], 0.17, cheveux);
        tete.add(meche);
      }
      const frange = tube([new THREE.Vector3(-0.78, 0.48, 0.5), new THREE.Vector3(-0.35, 0.6, 0.78), new THREE.Vector3(0.15, 0.58, 0.8), new THREE.Vector3(0.6, 0.44, 0.62)], 0.13, cheveux);
      tete.add(frange);
    } else {
      for (const s of [1, -1]) {
        const tempe = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 18), cheveux);
        tempe.scale.set(0.5, 1.1, 0.9);
        tempe.position.set(0.8 * s, 0.32, 0.18);
        tete.add(tempe);
      }
    }
  }

  // Casquette de pilote.
  {
    const casquette = new THREE.Group();
    const profil = [[0.0, 0.66], [0.55, 0.65], [1.0, 0.58], [1.17, 0.47], [1.16, 0.36], [1.04, 0.24], [0.97, 0.18]].map(([r, y]) => new THREE.Vector2(r, y));
    const calot = new THREE.Mesh(new THREE.LatheGeometry(profil, 96), tissu);
    calot.scale.z = 1.04;
    const bandeau = new THREE.Mesh(new THREE.CylinderGeometry(0.975, 0.965, 0.22, 96, 1, true), tissuSombre);
    bandeau.position.y = 0.08;
    bandeau.scale.z = 1.04;
    const dessus = new THREE.Mesh(new THREE.CircleGeometry(0.6, 48), tissu);
    dessus.rotation.x = -Math.PI / 2;
    dessus.position.y = 0.66;
    casquette.add(calot, bandeau, dessus);
    for (const y of [0.1]) {
      const cordon = new THREE.Mesh(new THREE.TorusGeometry(0.99, 0.026, 10, 120), or);
      cordon.rotation.x = Math.PI / 2;
      cordon.position.y = y;
      cordon.scale.y = 1.04;
      casquette.add(cordon);
    }
    // Visière : bande courbe et brillante qui descend vers l'avant.
    const n = 48;
    const positions: number[] = [];
    const indices: number[] = [];
    const bordAvant: THREE.Vector3[] = [];
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * Math.PI;
      const c = Math.cos(t), sn = Math.sin(t);
      positions.push(0.985 * c, -0.02, 1.02 * sn);
      const avance = 0.5 * Math.pow(sn, 1.2);
      const ext = new THREE.Vector3(1.02 * c, -0.03 - 0.26 * Math.pow(sn, 1.5), 1.02 * sn + avance);
      positions.push(ext.x, ext.y, ext.z);
      bordAvant.push(ext);
      if (i < n) {
        const a = i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const geoVisiere = new THREE.BufferGeometry();
    geoVisiere.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geoVisiere.setIndex(indices);
    geoVisiere.computeVertexNormals();
    casquette.add(new THREE.Mesh(geoVisiere, visiere));
    casquette.add(tube(bordAvant.slice(4, -4), 0.016, or));
    const badge = insigne(or, tissuSombre);
    badge.position.set(0, 0.36, 1.13);
    badge.rotation.x = -0.25;
    badge.scale.setScalar(1.45);
    casquette.add(badge);
    casquette.position.set(0, 0.52, -0.02);
    casquette.rotation.x = -0.1;
    tete.add(casquette);
  }

  tete.position.set(0, 2.98, 0);
  const pivotTete = new THREE.Group();
  pivotTete.position.set(0, 2.2, 0);
  tete.position.y -= 2.2;
  pivotTete.add(tete);

  // ——— Corps ———
  const corps = new THREE.Group();
  personnage.add(corps);
  corps.add(pivotTete);
  const cou = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.7, 32), peau);
  cou.position.y = 1.95;
  corps.add(cou);

  const profilBuste = [[0.0, 1.98], [0.45, 1.97], [1.0, 1.9], [1.5, 1.72], [1.78, 1.42], [1.88, 1.0], [1.9, 0.2], [1.84, -2.6], [1.8, -3.4]].map(([r, y]) => new THREE.Vector2(r, y));
  const buste = new THREE.Mesh(new THREE.LatheGeometry(profilBuste, 96), tissu);
  buste.scale.z = 0.62;
  corps.add(buste);
  buste.updateMatrixWorld();

  // Chemise, col, cravate, revers.
  const forme = (pts: number[][]) => {
    const s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (const [x, y] of pts.slice(1)) s.lineTo(x, y);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  };
  corps.add(new THREE.Mesh(plaquer(subdiviser(forme([[-0.56, 1.98], [0.56, 1.98], [0, 0.72]])), buste, 0.01), chemise));
  for (const s of [1, -1]) {
    corps.add(new THREE.Mesh(plaquer(subdiviser(forme([[0.02 * s, 1.84], [0.4 * s, 2.0], [0.3 * s, 1.5]])), buste, 0.035), chemise));
  }
  const cravate = new THREE.MeshPhysicalMaterial({ color: "#151c44", roughness: 0.5, sheen: 1, sheenColor: new THREE.Color("#4a5ab0") });
  corps.add(new THREE.Mesh(plaquer(subdiviser(forme([[-0.12, 1.98], [0.12, 1.98], [0.13, 1.74], [0, 1.66], [-0.13, 1.74]])), buste, 0.05), cravate));
  corps.add(new THREE.Mesh(plaquer(subdiviser(forme([[-0.1, 1.68], [0.1, 1.68], [0.17, 0.95], [0, 0.78], [-0.17, 0.95]])), buste, 0.045), cravate));
  for (const y of [1.45, 1.2]) {
    corps.add(new THREE.Mesh(plaquer(subdiviser(forme([[-0.14, y], [0.15, y + 0.09], [0.15, y + 0.13], [-0.14, y + 0.04]])), buste, 0.05), or));
  }
  for (const s of [1, -1]) {
    const pts = [[0.58, 1.98], [0.36, 1.45], [0.02, 0.72]].map(([x, y]) => {
      const { point, normale } = surface(buste, x * s, y);
      return point.addScaledVector(normale, 0.04);
    });
    corps.add(tube(pts, 0.045, tissuSombre));
  }
  {
    const { point, normale } = surface(buste, 1.0, 1.05);
    const badge = insigne(or, tissuSombre);
    badge.position.copy(point).addScaledVector(normale, 0.05);
    badge.lookAt(badge.position.clone().add(normale));
    badge.scale.setScalar(1.05);
    corps.add(badge);
    const plaque = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.1, 0.03, 2, 0.015), or);
    const pp = surface(buste, 1.0, 0.75);
    plaque.position.copy(pp.point).addScaledVector(pp.normale, 0.03);
    plaque.lookAt(plaque.position.clone().add(pp.normale));
    corps.add(plaque);
    for (const y of [0.45, -0.2]) {
      const b = surface(buste, 0.12, y);
      const bouton = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 14), or);
      bouton.scale.z = 0.5;
      bouton.position.copy(b.point).addScaledVector(b.normale, 0.03);
      corps.add(bouton);
    }
  }

  // Bras gauche, le long du corps.
  {
    const epaule = new THREE.Vector3(-1.58, 1.4, 0);
    corps.add(capsule(epaule, new THREE.Vector3(-1.98, -3.2, 0.15), 0.34, tissu));
  }

  // Bras droit : coucou (ou le long du corps).
  const avantBras = new THREE.Group();
  {
    const epaule = new THREE.Vector3(1.58, 1.4, 0);
    const coude = salue ? new THREE.Vector3(2.25, 0.3, 0.4) : new THREE.Vector3(2.02, -1.4, 0.1);
    corps.add(capsule(epaule, coude, 0.34, tissu));
    if (salue) {
      avantBras.position.copy(coude);
      corps.add(avantBras);
      const poignet = new THREE.Vector3(0.05, 1.5, 0.15);
      avantBras.add(capsule(new THREE.Vector3(0, 0, 0), poignet, 0.3, tissu));
      for (const k of [0, 1, 2]) {
        const galon = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.024, 8, 40), or);
        const t = 0.72 + k * 0.07;
        galon.position.copy(poignet).multiplyScalar(t);
        galon.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), poignet.clone().normalize());
        avantBras.add(galon);
      }
      const main = new THREE.Group();
      main.position.copy(poignet).add(new THREE.Vector3(0.02, 0.32, 0));
      main.rotation.z = -0.12;
      const paume = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.46, 0.2, 4, 0.09), peau);
      main.add(paume);
      [[-0.17, 0.33], [-0.06, 0.38], [0.06, 0.37], [0.17, 0.3]].forEach(([x, l], i) => {
        const doigt = capsule(new THREE.Vector3(x, 0.18, 0), new THREE.Vector3(x * (1 + i * 0.05), 0.18 + l, 0.02), 0.058, peau);
        main.add(doigt);
      });
      main.add(capsule(new THREE.Vector3(-0.2, -0.05, 0.04), new THREE.Vector3(-0.42, 0.18, 0.1), 0.065, peau));
      avantBras.add(main);
    }
  }

  personnage.position.set(0, 0, 0);

  // ——— Animation ———
  const taille = () => {
    const l = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    rendu.setSize(l, h, false);
    camera.aspect = l / h;
    camera.updateProjectionMatrix();
  };
  taille();
  const observateur = new ResizeObserver(taille);
  observateur.observe(canvas);

  const regard = new THREE.Vector2();
  const cible = new THREE.Vector2();
  const suivre = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    cible.set(
      THREE.MathUtils.clamp((e.clientX - (r.left + r.width / 2)) / 600, -1, 1),
      THREE.MathUtils.clamp((e.clientY - (r.top + r.height * 0.3)) / 600, -1, 1),
    );
  };
  window.addEventListener("pointermove", suivre, { passive: true });

  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(canvas);

  const debut = performance.now();
  let prochainClignement = 1.8;
  let raf = 0;
  const image = () => {
    const t = animer ? (performance.now() - debut) / 1000 : 0.6;
    regard.lerp(cible, 0.06);
    pivotTete.rotation.y = regard.x * 0.35 + (animer ? Math.sin(t * 0.7) * 0.05 : 0);
    pivotTete.rotation.x = regard.y * 0.18 + (animer ? Math.sin(t * 0.9) * 0.02 : 0);
    pivotTete.rotation.z = animer ? Math.sin(t * 0.6) * 0.03 : 0.02;
    buste.scale.x = 1 + (animer ? Math.sin(t * 1.6) * 0.008 : 0);
    if (salue) avantBras.rotation.z = animer ? Math.sin(t * 7) * 0.22 * Math.max(0, Math.sin(t * 0.9)) - 0.05 : -0.1;
    let ouverture = -0.22;
    if (animer && t > prochainClignement) {
      const k = (t - prochainClignement) / 0.16;
      ouverture = -0.22 + 1.5 * Math.sin(Math.min(k, 1) * Math.PI);
      if (k >= 1) prochainClignement = t + 2.5 + Math.random() * 3;
    }
    for (const p of paupieres) p.rotation.x = ouverture;
    rendu.render(scene, camera);
  };
  const boucle = () => {
    raf = requestAnimationFrame(boucle);
    if (visible && !document.hidden) image();
  };
  if (animer) boucle();
  else image();

  return {
    camera,
    rendre: image,
    detruire() {
      cancelAnimationFrame(raf);
      observateur.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", suivre);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const m = o.material as THREE.Material | THREE.Material[];
          (Array.isArray(m) ? m : [m]).forEach((x) => x.dispose());
        }
      });
      textureIris.dispose();
      textureJoue.dispose();
      env.dispose();
      pmrem.dispose();
      rendu.dispose();
    },
  };
}
