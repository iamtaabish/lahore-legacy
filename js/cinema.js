/* =========================================================================
   LAHORE EXPLORE — CINEMATIC OPENING (home page)
   The page paints first (titles, dark sky). Then the Three.js scene loads
   on its own and fades in like the first shot of a film. Scrolling moves
   the camera up toward the domes and fades to black into the guide.
   Stops drawing when off screen or in a hidden tab, and is thrown away
   when the visitor leaves the home page.
   No WebGL, or the module fails: a real photo takes its place.
   Reduced motion: one still frame, no camera move.
   ========================================================================= */
(function () {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  let mod = null;

  function canGL() {
    try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; }
  }
  function load() {
    if (mod) return mod;
    const m = document.querySelector('meta[name="ll-cinema"]');
    if (!m) return Promise.reject(new Error("no scene"));
    mod = import(new URL(m.content, location.href).href);
    mod.catch(() => { mod = null; });
    return mod;
  }

  function mount(sec) {
    const stage = sec.querySelector(".cine__stage"), cvs = sec.querySelector(".cine__gl");
    const A = sec.querySelector("#cine-a"), C = sec.querySelector("#cine-c"), B = sec.querySelector("#cine-b"), fade = sec.querySelector("#cine-fade");
    const hint = sec.querySelector(".cine__scroll"), bars = sec.querySelectorAll(".cine__bar"), cap = sec.querySelector("#cine-cap");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const low = matchMedia("(max-width: 760px), (pointer: coarse)").matches || (navigator.hardwareConcurrency || 8) <= 4 || !!(navigator.connection && navigator.connection.saveData);
    let api = null, alive = true, inView = true, ticking = false;
    document.body.classList.add("cine-on", "cine-home");

    /* film caption, typed */
    const capT = setTimeout(() => {
      if (!cap) return;
      const txt = cap.dataset.text || "";
      if (still) { cap.textContent = txt; return; }
      let i = 0;
      const ty = setInterval(() => { if (!alive) return clearInterval(ty); cap.textContent = txt.slice(0, ++i); if (i >= txt.length) clearInterval(ty); }, 55);
    }, 2600);

    /* scroll: titles out, second line in, fade to black, camera rises */
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const span = Math.max(1, sec.offsetHeight - innerHeight);
        const p = clamp(-sec.getBoundingClientRect().top / span, 0, 1);
        if (A) { A.style.opacity = 1 - smooth(0.02, 0.24, p); A.style.transform = `translate3d(0, ${(-p * 90).toFixed(1)}px, 0)`; A.style.visibility = p > 0.3 ? "hidden" : ""; }
        if (C) { C.style.opacity = 1 - smooth(0.02, 0.16, p); C.style.visibility = p > 0.2 ? "hidden" : ""; }
        if (B) { const o = smooth(0.3, 0.44, p) * (1 - smooth(0.68, 0.82, p)); B.style.opacity = o; B.style.transform = `translate3d(-50%, -50%, 0) scale(${(0.94 + p * 0.1).toFixed(3)})`; }
        if (fade) fade.style.opacity = smooth(0.8, 1, p);
        if (hint) hint.style.opacity = 1 - smooth(0, 0.06, p);
        bars.forEach((b) => (b.style.transform = `scaleY(${(1 - smooth(0.05, 0.5, p)).toFixed(3)})`));
        document.body.classList.toggle("cine-on", p < 0.97);
        if (api) api.setProgress(p);
      });
    }
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const onMove = (e) => { if (api) api.setPointer((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1)); };
    if (!low) addEventListener("pointermove", onMove, { passive: true });
    const onResize = () => api && api.resize();
    addEventListener("resize", onResize);

    const run = () => { if (!api) return; if (inView && !document.hidden) api.resume(); else api.pause(); };
    const io = new IntersectionObserver((es) => { inView = es[0].isIntersecting; run(); }, { threshold: 0 });
    io.observe(stage);
    document.addEventListener("visibilitychange", run);

    function fallback() {
      sec.classList.add("cine--photo");
      const fb = sec.querySelector(".cine__fallback");
      if (fb && !fb.firstChild && LL.UI && LL.UI.media) fb.appendChild(LL.UI.media("badshahi-mosque", { width: innerWidth > 900 ? 1920 : 960, eager: true }));
    }

    /* load the scene once the first frame is on screen */
    const go = () => {
      if (!alive) return;
      if (!canGL()) return fallback();
      load().then((m) => (alive ? m.start(cvs, { low, still }) : null)).then((a) => {
        if (!a) return;
        if (!alive) { a.dispose(); return; }
        api = a;
        onScroll();
        requestAnimationFrame(() => sec.classList.add("cine--live"));
        run();
      }).catch((e) => { console.warn("Opening scene unavailable:", e && e.message); fallback(); });
    };
    const startT = setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(go, { timeout: 600 }) : go()), 60);

    return () => {
      alive = false;
      clearTimeout(capT); clearTimeout(startT);
      removeEventListener("scroll", onScroll);
      removeEventListener("pointermove", onMove);
      removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", run);
      io.disconnect();
      document.body.classList.remove("cine-on", "cine-home");
      if (api) { api.dispose(); api = null; }
    };
  }

  /* start fetching the scene early on the home page, without blocking anything */
  function warm() { if (canGL()) load().catch(() => {}); }

  window.LL = window.LL || {};
  LL.Cinema = { mount, warm };
})();
