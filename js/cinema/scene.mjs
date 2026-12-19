/* =========================================================================
   LAHORE EXPLORE — OPENING FILM (real photos, moving in 3D)
   Each shot is a real photograph plus a depth map made from it
   (Depth Anything V2, see assets/cinema/README.md). A small WebGL shader
   shifts every pixel by its depth as the camera drifts and pushes in, so
   the photo gains real parallax: near things slide past far things.
   Shots dissolve into each other like a film montage.
   Plain WebGL, no libraries. Bundled by tools/build.mjs into dist/cinema.*.js.
   ========================================================================= */

const VERT = `attribute vec2 a; varying vec2 vUv; void main(){ vUv = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime, uMix, uFade, uGrain;
uniform sampler2D uImgA, uDepA, uImgB, uDepB;
uniform vec4 uCamA, uCamB;      // x, y: camera shift (image units) · z: depth push · w: zoom
uniform vec4 uFitA, uFitB;      // x: image aspect · y, z: crop centre · w: depth focus

vec2 coverScale(float asp){ float sa = uRes.x / uRes.y; return sa > asp ? vec2(1.0, asp / sa) : vec2(sa / asp, 1.0); }

vec3 shot(sampler2D img, sampler2D dep, vec4 cam, vec4 fit){
  vec2 c = fit.yz;
  vec2 q = (vUv - 0.5) * coverScale(fit.x) / cam.w;
  q.y = -q.y;                                   // images are stored top-down
  vec2 p = c + q;
  for (int i = 0; i < 6; i++) {                 // find the pixel that lands here after the depth shift
    float k = texture2D(dep, p).r - fit.w;
    p = c + q / (1.0 + cam.z * k) - cam.xy * k;
  }
  return texture2D(img, clamp(p, 0.001, 0.999)).rgb;
}

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main(){
  vec3 col = shot(uImgA, uDepA, uCamA, uFitA);
  if (uMix > 0.001) {
    vec3 b = shot(uImgB, uDepB, uCamB, uFitB);
    float m = smoothstep(0.0, 1.0, uMix);
    col = mix(col, b, m) + vec3(1.0, 0.72, 0.45) * 0.10 * sin(m * 3.14159);   // a warm breath at the cut
  }
  // film grade: a touch of contrast, teal shadows, warm highlights
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, col * col * (3.0 - 2.0 * col), 0.22);
  col += vec3(-0.012, 0.004, 0.02) * (1.0 - l) + vec3(0.025, 0.01, -0.02) * l;
  // drifting embers, nearest layer of the shot
  vec2 sp = vUv * vec2(uRes.x / uRes.y, 1.0);
  float glow = 0.0;
  for (int i = 0; i < 14; i++) {
    float f = float(i);
    vec2 o = vec2(fract(sin(f * 91.7) * 47.3), fract(uTime * (0.012 + 0.01 * fract(f * 0.37)) + fract(f * 0.61)));
    o.x = o.x * uRes.x / uRes.y + sin(uTime * 0.3 + f) * 0.03;
    float r = 0.004 + 0.006 * fract(f * 0.53);
    glow += smoothstep(r, 0.0, length(sp - o)) * (0.35 + 0.65 * fract(f * 0.71)) * smoothstep(0.0, 0.25, o.y) * smoothstep(1.0, 0.7, o.y);
  }
  col += vec3(1.0, 0.62, 0.3) * glow * 0.55;
  // vignette, grain, fade to black
  vec2 v = vUv - 0.5; col *= 1.0 - dot(v, v) * 0.9;
  col += (hash(vUv * uRes + fract(uTime) * 91.0) - 0.5) * uGrain;
  gl_FragColor = vec4(col * (1.0 - uFade), 1.0);
}`;

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ease = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

function loadImage(src) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.decoding = "async";
    im.onload = () => (im.decode ? im.decode().catch(() => {}).then(() => res(im)) : res(im));
    im.onerror = () => rej(new Error("image failed: " + src));
    im.src = src;
  });
}

export async function start(canvas, opt = {}) {
  const shots = opt.shots || [];
  const low = !!opt.low, still = !!opt.still;
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: "high-performance" });
  if (!gl || !shots.length) throw new Error("WebGL unavailable");

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aLoc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(aLoc);
  gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  ["uRes", "uTime", "uMix", "uFade", "uGrain", "uImgA", "uDepA", "uImgB", "uDepB", "uCamA", "uCamB", "uFitA", "uFitB"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
  gl.uniform1i(U.uImgA, 0); gl.uniform1i(U.uDepA, 1); gl.uniform1i(U.uImgB, 2); gl.uniform1i(U.uDepB, 3);

  function texture(img) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    return t;
  }
  let dead = false;
  /* shots load one after another; the montage only moves on to a shot that is ready */
  const ready = shots.map(() => null);
  async function prepare(i) {
    if (ready[i]) return ready[i];
    const s = shots[i];
    const [img, dep] = await Promise.all([loadImage(s.src), loadImage(s.depth)]);
    ready[i] = { img: texture(img), dep: texture(dep), asp: img.naturalWidth / img.naturalHeight };
    return ready[i];
  }
  await prepare(0);
  (async () => { for (let i = 1; i < shots.length; i++) { if (dead) return; try { await prepare(i); } catch (e) { /* skip a shot that fails */ } } })();

  let pr = Math.min(window.devicePixelRatio || 1, low ? 1.25 : 1.6);
  let W = 1, H = 1;
  function resize() {
    W = Math.max(1, Math.round((canvas.clientWidth || innerWidth) * pr));
    H = Math.max(1, Math.round((canvas.clientHeight || innerHeight) * pr));
    canvas.width = W; canvas.height = H;
    gl.viewport(0, 0, W, H);
    dirty = true;
  }

  /* timing */
  const HOLD = opt.hold || 8.2, MIX = opt.mix || 1.9, FIRST = opt.first || HOLD, LOOP = opt.loop !== false;
  let looped = false, cur = 0, nxt = -1, shotT = still ? 3 : 0, mixT = 0, t = 0, prog_ = 0, progS = 0, dirty = true;
  const ptr = { x: 0, y: 0, sx: 0, sy: 0 };

  function cam(s, k, extra) {
    const m = s.move || {};
    const from = m.from || [-0.01, 0, 0.0, 1.08], to = m.to || [0.01, 0.004, 0.12, 1.16];
    const e = ease(clamp(k, 0, 1));
    return [
      lerp(from[0], to[0], e) + ptr.sx * 0.008,
      lerp(from[1], to[1], e) + ptr.sy * 0.005,
      lerp(from[2], to[2], e) + extra * 0.18,
      lerp(from[3], to[3], e) * (1 + extra * 0.32),
    ];
  }
  function bind(slot, r) {
    gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, r.img);
    gl.activeTexture(gl.TEXTURE0 + slot + 1); gl.bindTexture(gl.TEXTURE_2D, r.dep);
  }
  function draw() {
    const sA = shots[cur], rA = ready[cur];
    const len = HOLD + MIX;
    const extra = ease(clamp(progS, 0, 1));
    bind(0, rA);
    gl.uniform4fv(U.uCamA, cam(sA, shotT / len, extra));
    gl.uniform4f(U.uFitA, rA.asp, sA.fx != null ? sA.fx : 0.5, sA.fy != null ? sA.fy : 0.5, sA.focus != null ? sA.focus : 0.35);
    let m = 0;
    if (nxt >= 0 && ready[nxt]) {
      const sB = shots[nxt], rB = ready[nxt];
      m = clamp(mixT / MIX, 0, 1);
      bind(2, rB);
      gl.uniform4fv(U.uCamB, cam(sB, mixT / len, extra));
      gl.uniform4f(U.uFitB, rB.asp, sB.fx != null ? sB.fx : 0.5, sB.fy != null ? sB.fy : 0.5, sB.focus != null ? sB.focus : 0.35);
    }
    gl.uniform2f(U.uRes, W, H);
    gl.uniform1f(U.uTime, t);
    gl.uniform1f(U.uMix, m);
    gl.uniform1f(U.uGrain, low ? 0.035 : 0.045);
    gl.uniform1f(U.uFade, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function step(dt) {
    t += dt;
    ptr.sx += (ptr.x - ptr.sx) * (1 - Math.exp(-dt * 2));
    ptr.sy += (ptr.y - ptr.sy) * (1 - Math.exp(-dt * 2));
    progS += (prog_ - progS) * (1 - Math.exp(-dt * 4));
    shotT += dt;
    if (nxt < 0 && shotT > (cur === 0 && !looped ? FIRST : HOLD) && shots.length > 1) {
      for (let k = 1; k < shots.length; k++) {
        const j = (cur + k) % shots.length;
        if (!LOOP && j <= cur) break;
        if (ready[j]) { nxt = j; mixT = 0; if (j < cur) looped = true; opt.onShot && opt.onShot(j); break; }
      }
    }
    if (nxt >= 0) {
      mixT += dt;
      if (mixT >= MIX) { cur = nxt; nxt = -1; shotT = mixT; mixT = 0; }
    }
  }

  let raf = 0, running = false, last = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const real = Math.min(0.25, (now - (last || now)) / 1000); last = now;   // the film keeps real time, even on a slow device
    if (still) { progS = prog_; if (!dirty) return; dirty = false; draw(); return; }
    step(real); draw();
  }
  function resume() { if (running || dead) return; running = true; last = 0; raf = requestAnimationFrame(frame); }
  function pause() { running = false; cancelAnimationFrame(raf); }

  resize();
  draw();
  opt.onShot && opt.onShot(0);

  return {
    resize, resume, pause,
    setProgress(p) { prog_ = clamp(p, 0, 1); dirty = true; },
    setPointer(x, y) { ptr.x = clamp(x, -1, 1); ptr.y = clamp(y, -1, 1); },
    dispose() {
      dead = true; pause();
      ready.forEach((r) => { if (r) { gl.deleteTexture(r.img); gl.deleteTexture(r.dep); } });
      gl.deleteBuffer(buf); gl.deleteProgram(prog);
      const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext();
    },
  };
}
