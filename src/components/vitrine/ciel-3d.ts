// Scène 3D de la vitrine : ciel d'aube physique, mer de nuages et nuages traversés.
// Chargé seulement dans le navigateur (import dynamique), jamais côté serveur.
import * as THREE from "three";
import { Sky } from "three/examples/jsm/objects/Sky.js";

export type Ciel = {
  /** Lance la cinématique (montée à travers les nuages). */
  cinematique: () => void;
  /** Saute directement à la fin de la cinématique. */
  finir: () => void;
  /** Met en pause ou relance le rendu (hors écran, onglet caché). */
  actif: (oui: boolean) => void;
  detruire: () => void;
};

export const DUREE_CINEMATIQUE = 5.2;

const BRUIT = /* glsl */ `
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float bruit(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0; float a = 0.5;
    for (int k = 0; k < 6; k++) { v += a * bruit(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
    return v;
  }
`;

/** Texture de nuage dessinée à la volée : un amas de bouffées douces. */
function textureNuage(): THREE.Texture {
  const taille = 256;
  const toile = document.createElement("canvas");
  toile.width = toile.height = taille;
  const ctx = toile.getContext("2d")!;
  for (let i = 0; i < 70; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rayon = Math.random() * taille * 0.26;
    const x = taille / 2 + Math.cos(angle) * rayon;
    const y = taille / 2 + Math.sin(angle) * rayon * 0.55;
    const r = taille * (0.06 + Math.random() * 0.14);
    const g = ctx.createRadialGradient(x, y - r * 0.2, 0, x, y, r);
    g.addColorStop(0, "rgba(255,255,255,0.5)");
    g.addColorStop(0.7, "rgba(255,255,255,0.22)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(toile);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const lisse = (t: number) => t * t * (3 - 2 * t);
const entre = (a: number, b: number, t: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

export function creerCiel(toile: HTMLCanvasElement, { mobile }: { mobile: boolean }): Ciel {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: !mobile, powerPreference: "high-performance" });
  rendu.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75));
  rendu.toneMapping = THREE.ACESFilmicToneMapping;
  rendu.toneMappingExposure = 0.42;
  rendu.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(mobile ? 70 : 58, 1, 1, 20000);

  // Soleil bas sur l'horizon, droit devant (vers -z).
  const elevation = THREE.MathUtils.degToRad(3.2);
  const soleil = new THREE.Vector3(0.12, Math.sin(elevation), -Math.cos(elevation)).normalize();

  const ciel = new Sky();
  ciel.scale.setScalar(15000);
  const u = ciel.material.uniforms;
  u.turbidity.value = 4.5;
  u.rayleigh.value = 1.7;
  u.mieCoefficient.value = 0.005;
  u.mieDirectionalG.value = 0.9;
  u.sunPosition.value.copy(soleil);
  if (u.cloudCoverage) {
    u.cloudCoverage.value = 0.42;
    u.cloudDensity.value = 0.55;
    u.cloudElevation.value = 0.6;
  }
  scene.add(ciel);

  // Mer de nuages : un plan qui suit la caméra, éclairé par le soleil levant.
  const mer = new THREE.Mesh(
    new THREE.PlaneGeometry(13000, 13000, 1, 1),
    new THREE.ShaderMaterial({
      uniforms: {
        temps: { value: 0 },
        soleil: { value: soleil },
        cameraPos: { value: new THREE.Vector3() },
      },
      vertexShader: /* glsl */ `
        varying vec3 vMonde;
        void main() {
          vec4 m = modelMatrix * vec4(position, 1.0);
          vMonde = m.xyz;
          gl_Position = projectionMatrix * viewMatrix * m;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float temps; uniform vec3 soleil; uniform vec3 cameraPos;
        varying vec3 vMonde;
        ${BRUIT}
        void main() {
          vec2 p = vMonde.xz * 0.0016 + vec2(temps * 0.006, temps * 0.012);
          float h = fbm(p);
          float hs = fbm(p + normalize(soleil.xz) * 0.035);
          float relief = clamp((h - hs) * 5.0 + 0.5, 0.0, 1.0);
          vec3 ombre = vec3(0.2, 0.2, 0.4);
          vec3 lumiere = vec3(1.0, 0.86, 0.7);
          vec3 coul = mix(ombre, lumiere, smoothstep(0.38, 0.72, h) * 0.6 + relief * 0.4);
          vec3 dir = normalize(vMonde - cameraPos);
          float versSoleil = pow(max(dot(normalize(vec3(dir.x, 0.0, dir.z)), normalize(vec3(soleil.x, 0.0, soleil.z))), 0.0), 4.0);
          vec3 horizon = mix(vec3(0.55, 0.58, 0.82), vec3(1.0, 0.72, 0.5), versSoleil);
          float d = length(vMonde.xz - cameraPos.xz);
          float brume = 1.0 - exp(-d * 0.00032);
          coul = mix(coul, horizon, brume);
          coul += vec3(1.0, 0.75, 0.45) * versSoleil * 0.35 * relief;
          gl_FragColor = vec4(coul, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    }),
  );
  mer.rotation.x = -Math.PI / 2;
  scene.add(mer);

  // Nuages traversés pendant la montée, recyclés devant la caméra.
  const texture = textureNuage();
  const nuages: THREE.Sprite[] = [];
  const nombre = mobile ? 90 : 150;
  const chaud = new THREE.Color("#ffd2a8");
  const froid = new THREE.Color("#9b97c9");
  for (let i = 0; i < nombre; i++) {
    const y = 15 + Math.random() * 150;
    const teinte = froid.clone().lerp(chaud, Math.min(1, y / 170) * 0.85 + Math.random() * 0.15);
    const materiau = new THREE.SpriteMaterial({ map: texture, color: teinte, transparent: true, depthWrite: false, opacity: 0.35 + Math.random() * 0.35, fog: false });
    const nuage = new THREE.Sprite(materiau);
    const echelle = 120 + Math.random() * 240;
    nuage.scale.set(echelle * 1.6, echelle, 1);
    nuage.position.set((Math.random() - 0.5) * 1900, y, -Math.random() * 3600);
    nuage.material.rotation = (Math.random() - 0.5) * 0.4;
    scene.add(nuage);
    nuages.push(nuage);
  }

  // Trajectoire : sortie du cockpit, montée à travers les nuages, mise en palier face au soleil.
  const position = new THREE.Vector3();
  const cible = new THREE.Vector3();
  let debut = -1;
  let fini = false;
  let derive = 0;
  const pointeur = { x: 0, y: 0, lx: 0, ly: 0 };

  const placer = (t: number) => {
    const montee = lisse(entre(0.18, 0.82, t));
    const avance = lisse(entre(0, 1, t));
    position.set(0, 55 + montee * 175, -avance * 1900 - derive);
    const tangage = 0.16 * Math.sin(Math.PI * entre(0.15, 0.9, t)) + 0.035;
    const roulis = Math.sin(t * Math.PI) * 0.05;
    camera.position.copy(position);
    cible.set(position.x + soleil.x * 400 + pointeur.lx * 160, position.y + tangage * 400 + pointeur.ly * 60, position.z - 400);
    camera.up.set(Math.sin(roulis), Math.cos(roulis), 0);
    camera.lookAt(cible);
  };

  const redimensionner = () => {
    const { clientWidth: l, clientHeight: h } = toile;
    if (!l || !h) return;
    rendu.setSize(l, h, false);
    camera.aspect = l / h;
    camera.updateProjectionMatrix();
  };
  const observateur = new ResizeObserver(redimensionner);
  observateur.observe(toile);
  redimensionner();

  const bouger = (e: PointerEvent) => {
    pointeur.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointeur.y = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  window.addEventListener("pointermove", bouger, { passive: true });

  let enMarche = true;
  let image = 0;
  let precedent = performance.now();
  const depart = performance.now();

  const boucle = () => {
    image = requestAnimationFrame(boucle);
    if (!enMarche) return;
    const maintenant = performance.now();
    const dt = Math.min(0.05, (maintenant - precedent) / 1000);
    precedent = maintenant;
    const temps = (maintenant - depart) / 1000;

    let t = 0;
    if (fini) t = 1;
    else if (debut >= 0) {
      t = Math.min(1, (maintenant - debut) / 1000 / DUREE_CINEMATIQUE);
      if (t >= 1) fini = true;
    }
    if (fini) derive += dt * 38;

    pointeur.lx += (pointeur.x - pointeur.lx) * 0.04;
    pointeur.ly += (pointeur.y - pointeur.ly) * 0.04;
    placer(t);
    if (fini) camera.position.y += Math.sin(temps * 0.6) * 1.5;

    mer.position.set(camera.position.x, 0, camera.position.z);
    (mer.material as THREE.ShaderMaterial).uniforms.temps.value = temps;
    (mer.material as THREE.ShaderMaterial).uniforms.cameraPos.value.copy(camera.position);
    if (u.time) u.time.value = temps;

    for (const nuage of nuages) {
      if (nuage.position.z > camera.position.z + 120) {
        nuage.position.z -= 3700;
        nuage.position.x = (Math.random() - 0.5) * 1900;
      }
    }
    rendu.render(scene, camera);
  };
  placer(0);
  boucle();

  return {
    cinematique: () => {
      debut = performance.now();
      fini = false;
    },
    finir: () => {
      fini = true;
    },
    actif: (oui) => {
      enMarche = oui;
      precedent = performance.now();
    },
    detruire: () => {
      cancelAnimationFrame(image);
      observateur.disconnect();
      window.removeEventListener("pointermove", bouger);
      texture.dispose();
      nuages.forEach((n) => n.material.dispose());
      mer.geometry.dispose();
      (mer.material as THREE.ShaderMaterial).dispose();
      ciel.geometry.dispose();
      (ciel.material as THREE.ShaderMaterial).dispose();
      rendu.dispose();
    },
  };
}
