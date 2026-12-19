/* =========================================================================
   LAHORE EXPLORE — OPENING SCENE (Three.js)
   A night at Badshahi Mosque: lit red sandstone, white marble domes,
   a long reflecting pool, sky lanterns, a flock of pigeons, a crescent moon.
   Built from simple shapes and canvas-drawn textures, so there are no
   model or image downloads. Bundled by tools/build.mjs into dist/cinema.*.js
   and loaded on the home page only, after the page has painted.
   ========================================================================= */
import {
  WebGLRenderer, Scene, PerspectiveCamera, FogExp2, Color, Vector2, Vector3, Object3D,
  MeshStandardMaterial, ShaderMaterial, SpriteMaterial,
  BoxGeometry, CylinderGeometry, LatheGeometry, PlaneGeometry, SphereGeometry, BufferGeometry, BufferAttribute,
  InstancedBufferAttribute, Mesh, InstancedMesh, Points, Group, Sprite, CanvasTexture,
  HemisphereLight, DirectionalLight, PointLight,
  ACESFilmicToneMapping, SRGBColorSpace, RepeatWrapping, AdditiveBlending, BackSide, DoubleSide,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------------- canvas textures ---------------- */
function cv(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  return c;
}
function tex(c, rx, ry) {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  if (rx) { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(rx, ry || 1); }
  return t;
}
function grain(g, w, h, n = 0.06) {
  for (let i = 0; i < (w * h) / 50; i++) {
    g.fillStyle = Math.random() < 0.5 ? `rgba(40,14,4,${Math.random() * n})` : `rgba(255,220,190,${Math.random() * n})`;
    g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 2);
  }
}
/* a pointed Mughal arch: x,y = top-left of its box, apex at y */
function arch(g, x, y, w, h) {
  const spring = y + Math.min(h * 0.45, w * 0.8);
  g.beginPath();
  g.moveTo(x, y + h);
  g.lineTo(x, spring);
  g.bezierCurveTo(x, spring - w * 0.38, x + w * 0.3, y + w * 0.14, x + w / 2, y);
  g.bezierCurveTo(x + w * 0.7, y + w * 0.14, x + w, spring - w * 0.38, x + w, spring);
  g.lineTo(x + w, y + h);
  g.closePath();
}
const STONE = "#a64b30", MARBLE = "#f4e9d8";

/* the long front wall of the prayer hall: five arches either side */
function facadeTex() {
  const W = 1536, H = 292;
  const bays = [];
  const L = 30, R = 548, bw = (R - L) / 5;
  for (let i = 0; i < 5; i++) bays.push(L + i * bw, W - R + i * bw);
  const map = cv(W, H, (g) => {
    g.fillStyle = STONE; g.fillRect(0, 0, W, H); grain(g, W, H);
    g.fillStyle = MARBLE;
    g.fillRect(0, 8, W, 5); g.fillRect(0, 22, W, 3); g.fillRect(0, H - 22, W, 4);
    bays.forEach((x) => {
      g.strokeStyle = MARBLE; g.lineWidth = 3; g.strokeRect(x + 8, 40, bw - 16, H - 70);
      g.fillStyle = "#3a1409"; arch(g, x + 18, 58, bw - 36, H - 88); g.fill();
      g.lineWidth = 4; g.stroke();
      g.fillStyle = MARBLE; [[x + 14, 50], [x + bw - 14, 50]].forEach(([cx, cy]) => { g.beginPath(); g.arc(cx, cy, 3, 0, 7); g.fill(); });
    });
  });
  const glow = cv(W, H, (g) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    bays.forEach((x) => {
      const gr = g.createLinearGradient(0, 58, 0, H - 30);
      gr.addColorStop(0, "#2a0e04"); gr.addColorStop(1, "#c86a28");
      g.fillStyle = gr; arch(g, x + 22, 62, bw - 44, H - 92); g.fill();
      g.fillStyle = "#ffbe78"; arch(g, x + bw / 2 - 12, H - 96, 24, 66); g.fill();
    });
  });
  return { map: tex(map), glow: tex(glow) };
}
/* the great central gateway (iwan) */
function iwanTex() {
  const W = 480, H = 520;
  const map = cv(W, H, (g) => {
    g.fillStyle = STONE; g.fillRect(0, 0, W, H); grain(g, W, H);
    g.strokeStyle = MARBLE; g.lineWidth = 7; g.strokeRect(16, 16, W - 32, H - 16);
    g.lineWidth = 3; g.strokeRect(40, 40, W - 80, H - 40);
    g.fillStyle = MARBLE; g.fillRect(16, 16, W - 32, 10);
    g.fillStyle = "#2c0f07"; arch(g, 78, 86, W - 156, H - 86); g.fill();
    g.lineWidth = 6; g.stroke();
    g.lineWidth = 2; arch(g, 92, 104, W - 184, H - 104); g.stroke();
    [[60, 64], [W - 60, 64]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 12, 0, 7); g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); });
  });
  const glow = cv(W, H, (g) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    const gr = g.createLinearGradient(0, 100, 0, H);
    gr.addColorStop(0, "#1c0802"); gr.addColorStop(0.6, "#7a3610"); gr.addColorStop(1, "#d77a30");
    g.fillStyle = gr; arch(g, 96, 108, W - 192, H - 108); g.fill();
    g.fillStyle = "#ffcf8c"; arch(g, 176, 300, W - 352, H - 300); g.fill();
    g.fillStyle = "#ffe2b0"; arch(g, 206, 360, W - 412, H - 360); g.fill();
  });
  return { map: tex(map), glow: tex(glow) };
}
/* octagonal shafts: sandstone with marble bands and edges */
function minaretTex() {
  return tex(cv(128, 512, (g, W, H) => {
    g.fillStyle = STONE; g.fillRect(0, 0, W, H); grain(g, W, H, 0.08);
    g.fillStyle = MARBLE;
    for (let i = 0; i < 8; i++) g.fillRect(i * 16, 0, 1.5, H);
    for (let y = 0; y < H; y += 128) { g.fillRect(0, y, W, 5); g.fillRect(0, y + 12, W, 2); }
    for (let y = 64; y < H; y += 128) for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 16 + 8, y - 10); g.lineTo(i * 16 + 14, y); g.lineTo(i * 16 + 8, y + 10); g.lineTo(i * 16 + 2, y); g.closePath(); g.fill(); }
  }), 1, 3);
}
/* the long side arcades that frame the courtyard */
function arcadeTex() {
  const W = 512, H = 128;
  const map = cv(W, H, (g) => {
    g.fillStyle = STONE; g.fillRect(0, 0, W, H); grain(g, W, H);
    g.fillStyle = MARBLE; g.fillRect(0, 6, W, 4); g.fillRect(0, H - 8, W, 3);
    for (let i = 0; i < 4; i++) { g.fillStyle = "#3a1409"; arch(g, i * 128 + 22, 26, 84, H - 34); g.fill(); g.strokeStyle = MARBLE; g.lineWidth = 3; g.stroke(); }
  });
  const glow = cv(W, H, (g) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) { if (i % 2) continue; g.fillStyle = "#6a2c0c"; arch(g, i * 128 + 28, 32, 72, H - 40); g.fill(); }
  });
  return { map: tex(map, 24, 1), glow: tex(glow, 24, 1) };
}
function groundTex() {
  return tex(cv(256, 256, (g, W, H) => {
    g.fillStyle = "#6e3423"; g.fillRect(0, 0, W, H); grain(g, W, H, 0.1);
    g.fillStyle = "rgba(240,210,180,0.22)";
    for (let i = 0; i <= 4; i++) { g.fillRect(i * 64 - 1, 0, 2, H); g.fillRect(0, i * 64 - 1, W, 2); }
  }), 90, 90);
}
function glowTex() {
  const t = new CanvasTexture(cv(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }));
  return t;
}
function crescentTex() {
  return new CanvasTexture(cv(256, 256, (g) => {
    g.fillStyle = "#fff6dc"; g.beginPath(); g.arc(128, 128, 96, 0, 7); g.fill();
    g.globalCompositeOperation = "destination-out";
    g.beginPath(); g.arc(168, 104, 88, 0, 7); g.fill();
  }));
}
function cloudTex() {
  return new CanvasTexture(cv(512, 192, (g) => {
    for (let i = 0; i < 70; i++) {
      const x = rnd(70, 442), y = 96 + rnd(-30, 30) * (1 - Math.abs(x - 256) / 256), r = rnd(22, 70);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, "rgba(255,255,255,0.10)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }));
}

/* ---------------- shapes ---------------- */
function domeGeo(R, seg) {
  const P = [[1.0, 0], [1.1, 0.1], [1.17, 0.24], [1.19, 0.4], [1.13, 0.57], [0.99, 0.74], [0.79, 0.91], [0.57, 1.06], [0.37, 1.2], [0.21, 1.32], [0.11, 1.43], [0.05, 1.51], [0.0, 1.55]];
  return new LatheGeometry(P.map(([r, y]) => new Vector2(r * R, y * R)), seg);
}
function finialGeo(h, seg = 12) {
  const P = [[0.001, 0], [0.16, 0.02], [0.24, 0.1], [0.2, 0.2], [0.07, 0.27], [0.15, 0.36], [0.17, 0.42], [0.08, 0.5], [0.03, 0.56], [0.025, 0.95], [0.001, 1.0]];
  return new LatheGeometry(P.map(([r, y]) => new Vector2(r * h, y * h)), seg);
}
function add(parent, geo, mat, x, y, z) {
  const m = new Mesh(geo, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
/* merge every plain mesh under root into one mesh per material: far fewer draw calls */
function bake(root) {
  root.updateMatrixWorld(true);
  const buckets = new Map(), drop = [];
  root.traverse((o) => {
    if (!o.isMesh || o.userData.keep) return;
    const g = o.geometry.index ? o.geometry.clone() : o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
    if (!buckets.has(o.material)) buckets.set(o.material, []);
    buckets.get(o.material).push(g.index ? g.toNonIndexed() : g);
    drop.push(o);
  });
  drop.forEach((o) => o.parent.remove(o));
  const out = new Group();
  buckets.forEach((list, mat) => out.add(new Mesh(mergeGeometries(list, false), mat)));
  return out;
}

export async function start(canvas, opt = {}) {
  const low = !!opt.low, still = !!opt.still;
  const SEG = low ? 24 : 40;
  const renderer = new WebGLRenderer({ canvas, antialias: !low, powerPreference: "high-performance", alpha: false, stencil: false });
  let pr = Math.min(window.devicePixelRatio || 1, low ? 1.25 : 1.6);
  renderer.setPixelRatio(pr);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x05060f, 1);

  const scene = new Scene();
  scene.fog = new FogExp2(0x0b0d20, 0.0034);
  const camera = new PerspectiveCamera(38, 1, 0.5, 2400);

  /* ---------- materials ---------- */
  const F = facadeTex(), I = iwanTex(), A = arcadeTex();
  const mStone = new MeshStandardMaterial({ color: 0xffffff, map: (() => { const t = tex(cv(128, 128, (g, w, h) => { g.fillStyle = STONE; g.fillRect(0, 0, w, h); grain(g, w, h, 0.08); }), 4, 4); return t; })(), roughness: 0.86 });
  const mMinaret = new MeshStandardMaterial({ map: minaretTex(), roughness: 0.84 });
  const mMarble = new MeshStandardMaterial({ color: 0xf6eee2, roughness: 0.42, metalness: 0.0 });
  const mDome = new MeshStandardMaterial({ color: 0xfff8ef, roughness: 0.34, emissive: 0x3a2416, emissiveIntensity: 0.4 });
  const mGold = new MeshStandardMaterial({ color: 0xe0ac4a, roughness: 0.3, metalness: 0.85, emissive: 0x6a3d08, emissiveIntensity: 0.5 });
  const mFacade = new MeshStandardMaterial({ map: F.map, emissiveMap: F.glow, emissive: 0xffffff, emissiveIntensity: 1.6, roughness: 0.82 });
  const mIwan = new MeshStandardMaterial({ map: I.map, emissiveMap: I.glow, emissive: 0xffffff, emissiveIntensity: 1.8, roughness: 0.82 });
  const mArcade = new MeshStandardMaterial({ map: A.map, emissiveMap: A.glow, emissive: 0xffffff, emissiveIntensity: 1.2, roughness: 0.86 });
  const mGround = new MeshStandardMaterial({ map: groundTex(), roughness: 0.92 });
  const mDark = new MeshStandardMaterial({ color: 0x1a1410, roughness: 0.6, metalness: 0.4 });

  /* ---------- the mosque ---------- */
  const mosque = new Group();
  const PL = 1.6;                                    // plinth height
  add(mosque, new BoxGeometry(98, PL, 36), mStone, 0, PL / 2, -15);
  add(mosque, new BoxGeometry(98.4, 0.25, 0.4), mMarble, 0, PL, 3.05);
  // prayer hall: textured front face only
  const hall = new Mesh(new BoxGeometry(84, 16, 25), [mStone, mStone, mStone, mStone, mFacade, mStone]);
  hall.position.set(0, PL + 8, -12.5); hall.userData.keep = true; mosque.add(hall);
  add(mosque, new BoxGeometry(84.6, 0.6, 0.5), mMarble, 0, PL + 16.1, 0.1);
  // the great gateway
  const iwan = new Mesh(new BoxGeometry(23, 25, 4), [mStone, mStone, mStone, mStone, mIwan, mStone]);
  iwan.position.set(0, PL + 12.5, 1.6); iwan.userData.keep = true; mosque.add(iwan);
  add(mosque, new BoxGeometry(23.6, 0.7, 4.6), mMarble, 0, PL + 25.2, 1.6);
  // parapet pinnacles along the roof line, and on the gateway
  const pin = new CylinderGeometry(0.2, 0.26, 1.3, 6), pinTop = domeGeo(0.3, 8);
  for (let x = -40; x <= 40; x += 3.2) {
    if (Math.abs(x) < 12.5) continue;
    add(mosque, pin, mMarble, x, PL + 17.05, 0.1); add(mosque, pinTop, mMarble, x, PL + 17.7, 0.1);
  }
  for (let x = -10; x <= 10.01; x += 2.5) { add(mosque, pin, mMarble, x, PL + 26.2, 3.3); add(mosque, pinTop, mMarble, x, PL + 26.85, 3.3); }
  // slim turrets at the gateway corners
  [-11.3, 11.3].forEach((x) => {
    add(mosque, new CylinderGeometry(0.55, 0.6, 29, 8), mMinaret, x, PL + 14.5, 3.4);
    add(mosque, domeGeo(0.75, 12), mMarble, x, PL + 29, 3.4);
    add(mosque, finialGeo(1.4), mGold, x, PL + 30.1, 3.4);
  });
  // three domes on drums
  [[0, 1, -12], [-24, 0.7, -12.5], [24, 0.7, -12.5]].forEach(([x, s, z]) => {
    const R = 8.4 * s, top = PL + 16;
    add(mosque, new CylinderGeometry(R * 1.04, R * 1.08, 0.8, SEG), mStone, x, top + 0.4, z);
    add(mosque, new CylinderGeometry(R, R, 5 * s, SEG), mMarble, x, top + 0.8 + 2.5 * s, z);
    add(mosque, new CylinderGeometry(R * 1.05, R * 1.05, 0.5, SEG), mMarble, x, top + 0.8 + 5 * s, z);
    add(mosque, domeGeo(R, SEG), mDome, x, top + 0.8 + 5 * s, z);
    add(mosque, finialGeo(5.5 * s), mGold, x, top + 0.8 + 5 * s + R * 1.5, z);
  });
  // chhatri: an open pavilion that crowns every minaret
  function chhatri(parent, x, y, z, r, h) {
    add(parent, new CylinderGeometry(r * 1.3, r * 1.2, h * 0.08, 8), mMarble, x, y + h * 0.04, z);
    const p = new CylinderGeometry(r * 0.07, r * 0.07, h * 0.5, 6);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; add(parent, p, mMarble, x + Math.cos(a) * r, y + h * 0.33, z + Math.sin(a) * r); }
    add(parent, new CylinderGeometry(r * 1.38, r * 1.22, h * 0.08, 8), mMarble, x, y + h * 0.62, z);
    add(parent, domeGeo(r * 1.0, 16), mDome, x, y + h * 0.66, z);
    add(parent, finialGeo(h * 0.45), mGold, x, y + h * 0.66 + r * 1.5, z);
  }
  // four slim minarets at the corners of the prayer hall
  [[-42.6, 0.8], [42.6, 0.8], [-42.6, -25.6], [42.6, -25.6]].forEach(([x, z]) => {
    add(mosque, new CylinderGeometry(1.45, 1.75, 24, 8), mMinaret, x, PL + 12, z);
    [8, 16].forEach((y) => add(mosque, new CylinderGeometry(2.0, 2.0, 0.45, 8), mMarble, x, PL + y, z));
    add(mosque, new CylinderGeometry(2.2, 1.9, 0.6, 8), mMarble, x, PL + 24.2, z);
    chhatri(mosque, x, PL + 24.5, z, 1.25, 5);
  });
  // the two great minarets: tapering, three balconies, pavilion on top
  [-68, 68].forEach((x) => {
    const z = -4, g = mosque;
    add(g, new CylinderGeometry(4.6, 4.8, 4, 8), mStone, x, 2, z);
    add(g, new CylinderGeometry(4.9, 4.9, 0.4, 8), mMarble, x, 4.1, z);
    [[4, 21, 3.4, 3.05, 4.5], [21.6, 37, 2.95, 2.65, 4.0], [37.6, 50, 2.55, 2.3, 3.6]].forEach(([y0, y1, rb, rt, rb2]) => {
      add(g, new CylinderGeometry(rt, rb, y1 - y0, 8), mMinaret, x, (y0 + y1) / 2, z);
      add(g, new CylinderGeometry(rb2, rt * 1.05, 0.9, 8), mMarble, x, y1 + 0.25, z);
      const rail = new CylinderGeometry(rb2, rb2, 1.0, 8, 1, true);
      add(g, rail, mMarble, x, y1 + 1.2, z);
    });
    chhatri(g, x, 51.2, z, 2.0, 7.2);
  });
  // side arcades that frame the courtyard, running toward the camera
  [-1, 1].forEach((sd) => {
    const w = new Mesh(new BoxGeometry(5, 9, 200), sd < 0 ? [mArcade, mStone, mStone, mStone, mStone, mStone] : [mStone, mArcade, mStone, mStone, mStone, mStone]);
    w.position.set(sd * 79, 4.5, 92); w.userData.keep = true; mosque.add(w);
    add(mosque, new BoxGeometry(5.4, 0.5, 200), mMarble, sd * 79, 9.2, 92);
    for (let z = 0; z <= 190; z += 8) { add(mosque, pin, mMarble, sd * 76.8, 10.05, z); add(mosque, pinTop, mMarble, sd * 76.8, 10.7, z); }
  });
  const baked = bake(mosque);
  scene.add(mosque, baked);

  /* ---------- courtyard, pool, lamps ---------- */
  const ground = new Mesh(new PlaneGeometry(900, 900), mGround);
  ground.rotation.x = -Math.PI / 2; ground.position.z = 120;
  scene.add(ground);

  const waterShader = {
    name: "LahorePool",
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTime: { value: 0 } },
    vertexShader: `
      uniform mat4 textureMatrix; varying vec4 vUv; varying vec2 vU;
      #include <common>
      #include <logdepthbuf_pars_vertex>
      void main(){ vU = uv; vUv = textureMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      #include <logdepthbuf_vertex>
      }`,
    fragmentShader: `
      uniform vec3 color; uniform sampler2D tDiffuse; uniform float uTime; varying vec4 vUv; varying vec2 vU;
      #include <logdepthbuf_pars_fragment>
      void main(){
        #include <logdepthbuf_fragment>
        vec2 p = vU * vec2(9.0, 38.0);
        float n = sin(p.x * 2.7 + uTime * 1.1) * 0.5 + sin(p.y * 1.9 - uTime * 1.5 + p.x * 0.7) * 0.5 + sin((p.x - p.y) * 1.3 + uTime * 0.8) * 0.35;
        vec4 uv = vUv; uv.x += n * 0.0035 * uv.w; uv.y += n * 0.0012 * uv.w;
        vec3 base = texture2DProj(tDiffuse, uv).rgb;
        float sh = 0.5 + 0.5 * sin(p.y * 0.9 + n * 2.0 + uTime * 0.6);
        gl_FragColor = vec4(base * color * (0.86 + 0.14 * sh) + vec3(0.003, 0.005, 0.012), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  };
  const rw = Math.round(Math.min(innerWidth, 1600) * pr * (low ? 0.35 : 0.5)), rh = Math.round(Math.min(innerHeight, 1000) * pr * (low ? 0.35 : 0.5));
  const water = new Reflector(new PlaneGeometry(20, 84), { shader: waterShader, color: 0x7a84a0, textureWidth: rw, textureHeight: rh, clipBias: 0.003, multisample: low ? 0 : 4 });
  water.rotation.x = -Math.PI / 2; water.position.set(0, 0.06, 62);
  scene.add(water);
  const rim = new Group();
  add(rim, new BoxGeometry(1, 0.4, 86), mMarble, -10.5, 0.2, 62);
  add(rim, new BoxGeometry(1, 0.4, 86), mMarble, 10.5, 0.2, 62);
  add(rim, new BoxGeometry(22, 0.4, 1), mMarble, 0, 0.2, 19.5);
  add(rim, new BoxGeometry(22, 0.4, 1), mMarble, 0, 0.2, 104.5);
  const lampPos = [];
  const pole = new CylinderGeometry(0.07, 0.1, 3.4, 6), lantern = new BoxGeometry(0.42, 0.6, 0.42);
  for (let z = 26; z <= 100; z += 12.5) for (const x of [-13.5, 13.5]) {
    add(rim, pole, mDark, x, 1.7, z); add(rim, lantern, mDark, x, 3.6, z); lampPos.push(x, 3.6, z);
  }
  for (let x = -40; x <= 40; x += 8) if (Math.abs(x) > 6) lampPos.push(x, PL + 0.5, 3.6);
  scene.add(bake(rim));
  const G = glowTex();
  const lamps = new BufferGeometry();
  lamps.setAttribute("position", new BufferAttribute(new Float32Array(lampPos), 3));
  const lampMat = new ShaderMaterial({
    uniforms: { uScale: { value: 500 } }, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `uniform float uScale; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = min(2.6 * uScale / -mv.z, 120.0); }`,
    fragmentShader: `void main(){ float d = length(gl_PointCoord - 0.5); vec3 c = vec3(1.0, 0.58, 0.26) * (pow(smoothstep(0.5, 0.0, d), 2.2) * 1.1 + smoothstep(0.1, 0.0, d) * 2.4); gl_FragColor = vec4(c, 1.0); }`,
  });
  scene.add(new Points(lamps, lampMat));

  /* ---------- light ---------- */
  scene.add(new HemisphereLight(0x3b4a8c, 0x1c0d07, 0.7));
  const moonL = new DirectionalLight(0xa8b8ff, 0.9); moonL.position.set(140, 170, -240); scene.add(moonL);
  const flood = new DirectionalLight(0xffa35a, 1.75); flood.position.set(-40, 22, 130); flood.target.position.set(0, 14, 0); scene.add(flood, flood.target);
  const flood2 = new DirectionalLight(0xffd2a6, 1.25); flood2.position.set(60, 46, 110); flood2.target.position.set(0, 30, -12); scene.add(flood2, flood2.target);
  const ups = low ? [-30, 30] : [-36, -16, 16, 36];
  ups.forEach((x) => { const p = new PointLight(0xff9448, low ? 260 : 170, 46, 1.6); p.position.set(x, 1.2, 7); scene.add(p); });
  [-68, 68].forEach((x) => { const p = new PointLight(0xff9a52, 300, 40, 1.5); p.position.set(x, 1.5, 4); scene.add(p); });
  const gate = new PointLight(0xffb36b, 220, 30, 1.6); gate.position.set(0, 3, 10); scene.add(gate);

  /* ---------- sky ---------- */
  const sky = new Group(); scene.add(sky);
  const moonDir = new Vector3(0.6, 0.5, -1).normalize();
  const skyMat = new ShaderMaterial({
    uniforms: { uMoon: { value: moonDir } }, side: BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform vec3 uMoon; varying vec3 vD;
      void main(){
        vec3 d = normalize(vD); float h = d.y;
        vec3 zen = vec3(0.003, 0.005, 0.020), mid = vec3(0.014, 0.017, 0.060), hor = vec3(0.17, 0.07, 0.06);
        vec3 col = mix(mid, zen, smoothstep(0.06, 0.65, h));
        col = mix(hor, col, smoothstep(-0.04, 0.24, h));
        col += vec3(1.0, 0.42, 0.16) * exp(-abs(h - 0.01) * 22.0) * 0.14;
        float m = max(dot(d, normalize(uMoon)), 0.0);
        col += vec3(0.5, 0.58, 0.9) * (pow(m, 14.0) * 0.08 + pow(m, 120.0) * 0.4);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  sky.add(new Mesh(new SphereGeometry(1100, 32, 16), skyMat));
  // stars
  const S = low ? 900 : 1900, sp = new Float32Array(S * 3), ss = new Float32Array(S), sd = new Float32Array(S);
  for (let i = 0; i < S; i++) {
    const u = Math.random() * Math.PI * 2, v = Math.pow(Math.random(), 0.8) * 0.95 + 0.04;
    const r = 1000, c = Math.sqrt(1 - v * v);
    sp.set([Math.cos(u) * c * r, v * r, Math.sin(u) * c * r], i * 3);
    ss[i] = Math.random() < 0.06 ? rnd(2.6, 4) : rnd(0.8, 2.0); sd[i] = Math.random();
  }
  const starG = new BufferGeometry();
  starG.setAttribute("position", new BufferAttribute(sp, 3));
  starG.setAttribute("aS", new BufferAttribute(ss, 1));
  starG.setAttribute("aD", new BufferAttribute(sd, 1));
  const starMat = new ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPR: { value: pr } }, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false,
    vertexShader: `attribute float aS; attribute float aD; uniform float uTime; uniform float uPR; varying float vA;
      void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = aS * uPR;
        vA = (0.55 + 0.45 * sin(uTime * (0.6 + aD * 2.4) + aD * 60.0)) * smoothstep(0.02, 0.2, normalize(position).y); }`,
    fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(0.85, 0.9, 1.0) * smoothstep(0.5, 0.0, d) * vA, 1.0); }`,
  });
  sky.add(new Points(starG, starMat));
  // crescent moon with a soft halo
  const halo = new Sprite(new SpriteMaterial({ map: G, color: 0x6f80c0, opacity: 0.5, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }));
  halo.position.copy(moonDir).multiplyScalar(880); halo.scale.setScalar(380); sky.add(halo);
  const halo2 = new Sprite(new SpriteMaterial({ map: G, color: 0xffe6b8, opacity: 0.35, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }));
  halo2.position.copy(moonDir).multiplyScalar(875); halo2.scale.setScalar(120); sky.add(halo2);
  const moon = new Sprite(new SpriteMaterial({ map: crescentTex(), color: 0xfff0cc, transparent: true, depthWrite: false, fog: false }));
  moon.material.color.multiplyScalar(2.2);
  moon.material.rotation = -0.5;
  moon.position.copy(moonDir).multiplyScalar(870); moon.scale.setScalar(52); sky.add(moon);
  // drifting clouds
  const CT = cloudTex(), clouds = [];
  for (let i = 0; i < (low ? 4 : 7); i++) {
    const c = new Sprite(new SpriteMaterial({ map: CT, color: 0x56628f, opacity: rnd(0.35, 0.6), transparent: true, depthWrite: false, fog: false }));
    const a = rnd(-1.2, 1.2) - Math.PI / 2, e = rnd(0.12, 0.42);
    c.position.set(Math.cos(a) * 800, Math.sin(e) * 800 + 40, Math.sin(a) * 800);
    c.scale.set(rnd(420, 700), rnd(130, 210), 1);
    c.userData.v = rnd(2, 5); clouds.push(c); sky.add(c);
  }

  /* ---------- sky lanterns ---------- */
  const N = low ? 90 : 210, lp = new Float32Array(N * 3), ls = new Float32Array(N);
  for (let i = 0; i < N; i++) { lp.set([rnd(-95, 95), rnd(0, 150), rnd(-60, 160)], i * 3); ls[i] = Math.random(); }
  const lanG = new BufferGeometry();
  lanG.setAttribute("position", new BufferAttribute(lp, 3));
  lanG.setAttribute("aSeed", new BufferAttribute(ls, 1));
  const lanMat = new ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uScale: { value: 500 }, uFade: { value: 0 } }, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `attribute float aSeed; uniform float uTime; uniform float uScale; varying float vA; varying float vF;
      void main(){
        vec3 p = position; float sp = 1.0 + aSeed * 1.5;
        p.y = mod(position.y + uTime * sp, 155.0) - 4.0;
        p.x += sin(uTime * 0.22 + aSeed * 30.0) * 3.0 + p.y * 0.18;
        p.z += cos(uTime * 0.18 + aSeed * 20.0) * 2.0;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = min((1.1 + aSeed * 1.2) * uScale / -mv.z, 80.0);
        vA = smoothstep(-4.0, 12.0, p.y) * (1.0 - smoothstep(115.0, 150.0, p.y));
        vF = 0.78 + 0.22 * sin(uTime * 5.0 + aSeed * 50.0);
      }`,
    fragmentShader: `varying float vA; varying float vF; uniform float uFade;
      void main(){
        vec2 c = gl_PointCoord - 0.5; c.y *= 0.78; float d = length(c);
        vec3 col = vec3(1.0, 0.52, 0.18) * (smoothstep(0.2, 0.0, d) * 2.4 + pow(smoothstep(0.5, 0.0, d), 2.0) * 0.7)
                 + vec3(1.0, 0.88, 0.62) * smoothstep(0.07, 0.0, d) * 1.6;
        gl_FragColor = vec4(col * vF * vA * uFade, 1.0);
      }`,
  });
  scene.add(new Points(lanG, lanMat));

  /* ---------- a flock of pigeons ---------- */
  const B = low ? 18 : 34;
  const bird = new BufferGeometry();
  bird.setAttribute("position", new BufferAttribute(new Float32Array([0, 0, 0.45, -1, 0, -0.15, 0, 0, -0.35, 0, 0, 0.45, 0, 0, -0.35, 1, 0, -0.15]), 3));
  const phase = new Float32Array(B); for (let i = 0; i < B; i++) phase[i] = Math.random();
  bird.setAttribute("aPhase", new InstancedBufferAttribute(phase, 1));
  const birdMat = new ShaderMaterial({
    uniforms: { uTime: { value: 0 } }, side: DoubleSide,
    vertexShader: `attribute float aPhase; uniform float uTime;
      void main(){ vec3 p = position; float f = sin(uTime * (8.0 + aPhase * 3.0) + aPhase * 6.28);
        p.y += abs(p.x) * f * 0.75; p.x *= 1.0 - abs(f) * 0.15;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.0); }`,
    fragmentShader: `void main(){ gl_FragColor = vec4(0.015, 0.016, 0.03, 1.0); }`,
  });
  const flock = new InstancedMesh(bird, birdMat, B);
  flock.frustumCulled = false;
  const offs = []; for (let i = 0; i < B; i++) offs.push(new Vector3(rnd(-14, 14), rnd(-4, 4), rnd(-14, 14)));
  scene.add(flock);
  const dummy = new Object3D(), fc = new Vector3(), fn = new Vector3();
  function flockAt(t, out) { return out.set(Math.sin(t * 0.045) * 150, 66 + Math.sin(t * 0.13) * 10, -30 + Math.cos(t * 0.045) * 70); }

  /* ---------- post ---------- */
  let bloomOn = !low;
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new Vector2(256, 256), 0.85, 0.6, 0.8);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ---------- size ---------- */
  let W = 1, H = 1, fov = 38, far = 1;
  function resize() {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight;
    renderer.setSize(W, H, false);
    composer.setPixelRatio(pr); composer.setSize(W, H);
    const a = W / H;
    camera.aspect = a;
    fov = a >= 1.35 ? 42 : a >= 0.95 ? 48 : 60;
    far = a >= 0.95 ? 1 : 1.32;
    camera.fov = fov; camera.updateProjectionMatrix();
    const sc = (H * pr * 0.5) / Math.tan((fov * Math.PI) / 360);
    lanMat.uniforms.uScale.value = sc; lampMat.uniforms.uScale.value = sc;
    dirty = true;
  }

  /* ---------- motion ---------- */
  let t = still ? 14 : 0, prog = 0, progS = 0, dirty = true;
  const ptr = new Vector2(), ptrS = new Vector2();
  const pa = new Vector3(), pb = new Vector3(), la = new Vector3(), lb = new Vector3(), look = new Vector3();
  function pose(dt) {
    const k = easeOut(clamp(t / 11, 0, 1));
    const sm = 1 - Math.exp(-dt * 3.2);
    progS = still ? prog : progS + (prog - progS) * sm;
    ptrS.lerp(ptr, 1 - Math.exp(-dt * 2.2));
    pa.set(lerp(-10, 0, k) + Math.sin(t * 0.055) * 4 * k + ptrS.x * 5, lerp(1.8, 5.6, k) + Math.sin(t * 0.09) * 0.4 + ptrS.y * 1.4, lerp(215, 128, k) * far);
    la.set(ptrS.x * 1.5, lerp(38, far > 1 ? 35 : 32, k), 0);
    const s = easeIO(clamp(progS, 0, 1));
    pb.set(ptrS.x * 3, 44, 30); lb.set(0, 31, -22);
    camera.position.lerpVectors(pa, pb, s);
    look.lerpVectors(la, lb, s);
    camera.lookAt(look);
    sky.position.copy(camera.position);
  }
  function update(dt) {
    t += dt;
    pose(dt);
    const u = t;
    lanMat.uniforms.uTime.value = u + 40;
    lanMat.uniforms.uFade.value = clamp((t - 1.2) / 4, 0, 1);
    starMat.uniforms.uTime.value = u;
    birdMat.uniforms.uTime.value = u;
    water.material.uniforms.uTime.value = u;
    clouds.forEach((c) => { c.position.x += c.userData.v * dt; if (c.position.x > 900) c.position.x = -900; });
    flockAt(u + 60, fc); flockAt(u + 60.2, fn).sub(fc).normalize();
    for (let i = 0; i < B; i++) {
      const o = offs[i];
      dummy.position.set(fc.x + o.x + Math.sin(u * 0.7 + i) * 1.5, fc.y + o.y + Math.sin(u * 1.1 + i * 2) * 0.8, fc.z + o.z);
      dummy.lookAt(dummy.position.x + fn.x, dummy.position.y + fn.y, dummy.position.z + fn.z);
      dummy.scale.setScalar(0.85 + (i % 5) * 0.06);
      dummy.updateMatrix();
      flock.setMatrixAt(i, dummy.matrix);
    }
    flock.instanceMatrix.needsUpdate = true;
  }
  function render() { if (bloomOn) composer.render(); else renderer.render(scene, camera); }

  /* ---------- loop, with a gentle quality step-down on slow devices ---------- */
  let raf = 0, running = false, last = 0, frames = 0, slow = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (still) { if (!dirty) return; dirty = false; pose(1); render(); return; }
    update(dt); render();
    if (++frames > 40 && frames < 400) {
      slow = slow * 0.95 + (dt > 1 / 38 ? 1 : 0) * 0.05;
      if (slow > 0.5) {
        slow = 0;
        if (bloomOn) bloomOn = false;
        else if (pr > 0.9) { pr = Math.max(0.85, pr * 0.75); renderer.setPixelRatio(pr); resize(); }
      }
    }
  }
  function resume() { if (running) return; running = true; last = 0; raf = requestAnimationFrame(frame); }
  function pause() { running = false; cancelAnimationFrame(raf); }

  resize();
  pose(0.016);
  try { await renderer.compileAsync(scene, camera); } catch (e) { /* older browsers compile on first draw */ }
  update(0.001); render();

  return {
    resize,
    resume, pause,
    setProgress(p) { prog = clamp(p, 0, 1); dirty = true; },
    setPointer(x, y) { ptr.set(clamp(x, -1, 1), clamp(y, -1, 1)); },
    dispose() {
      pause();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        ms.forEach((m) => { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); });
      });
      water.dispose && water.dispose();
      composer.dispose && composer.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
