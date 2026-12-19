/* =========================================================================
   LAHORE EXPLORE — HOME OPENING: a short film, then the whole city
   1. Trailer: three real photographs of Lahore, each moving in 3D
      (depth parallax, js/cinema/scene.mjs), dissolving like a film.
   2. Reveal: the last shot shrinks into one tile of a wall of ~80 real
      photos of Lahore (history, food, shrines, parks, modern places,
      events, people), which then drifts slowly, column by column.
   Real photos only: the trailer photos are from Wikimedia Commons
   (credited on screen); the wall uses the same photos as the rest of the
   site. Skip button, scrolling, or a second visit in the same session go
   straight to the wall. Reduced motion: still wall, no trailer.
   No WebGL: straight to the wall.
   ========================================================================= */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const SEEN = "ll-cine-seen";
  const C = "assets/cinema/";
  const commons = (f) => "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(f.replace(/ /g, "_"));

  /* the trailer: real photographs (Wikimedia Commons) */
  const SHOTS = [
    { src: C + "badshahi-blue-hour.webp", depth: C + "badshahi-blue-hour-depth.webp", cap: "Badshahi Mosque · 1673", by: "Muhammad Ashar", file: "Blue Hour Reflection of Badshahi Mosque.jpg", lic: "CC BY-SA 4.0",
      focus: 0.3, move: { from: [-0.012, -0.002, 0.0, 1.06], to: [0.012, 0.004, 0.18, 1.15] } },
    { src: C + "fort-alamgiri-sunset.webp", depth: C + "fort-alamgiri-sunset-depth.webp", cap: "Alamgiri Gate, Lahore Fort · 1674", by: "Noor Soban", file: "Lahore Fort At Sunset DSC 0086.jpg", lic: "CC BY-SA 4.0",
      focus: 0.4, fy: 0.46, move: { from: [0.014, 0.0, 0.04, 1.14], to: [-0.012, 0.004, 0.16, 1.07] } },
    { src: C + "wazir-khan-dusk.webp", depth: C + "wazir-khan-dusk-depth.webp", cap: "Wazir Khan Mosque · 1641", by: "Kaleem Ullah", file: "The last light of day in the courtyard of Wazir Khan Mosque.jpg", lic: "CC BY-SA 4.0",
      focus: 0.5, move: { from: [-0.012, 0.004, 0.0, 1.1], to: [0.006, 0.0, 0.14, 1.04] } },
  ];
  /* extra real photos for the wall (also Wikimedia Commons) */
  const LOCAL = [
    { img: C + "minar-e-pakistan-evening.webp", name: "Minar-e-Pakistan", tag: "Landmark", href: "#/site/minar-e-pakistan" },
    { img: C + "walled-city-sunrise.webp", name: "The Walled City at sunrise", tag: "Old Lahore", href: "#/trail" },
    { img: C + "badshahi-blue-hour.webp", name: "Badshahi Mosque", tag: "History", href: "#/site/badshahi-mosque" },
    { img: C + "fort-alamgiri-sunset.webp", name: "Lahore Fort", tag: "History", href: "#/site/lahore-fort" },
  ];

  let mod = null;
  function canGL() { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl")); } catch (e) { return false; } }
  function load() {
    if (mod) return mod;
    const m = $('meta[name="ll-cinema"]');
    if (!m) return Promise.reject(new Error("no scene"));
    mod = import(new URL(m.content, location.href).href);
    mod.catch(() => { mod = null; });
    return mod;
  }

  /* everything with a real photo, mixed so every column shows a bit of all of Lahore */
  function wallItems() {
    const A = LL.ASSETS || { locations: {}, extras: {} };
    const has = (k) => !!(k && (A.locations[k] || A.extras[k]));
    const groups = [
      (LL.SITES || []).filter((s) => has(s.id) && !["badshahi-mosque", "lahore-fort", "minar-e-pakistan", "wazir-khan-mosque"].includes(s.id)).map((s) => ({ key: s.id, name: s.name.en, tag: "History", href: `#/site/${s.id}` })),
      (LL.FOOD || []).filter((f) => has(f.photo)).map((f) => ({ key: f.photo, start: f.ps, name: f.name, tag: "Food", href: "#/explore/food" })),
      (LL.PLACES || []).filter((p) => p.kind === "park" && has(p.photo)).map((p) => ({ key: p.photo, name: p.name.en, tag: "Parks", href: `#/place/${p.id}` })),
      (LL.PLACES || []).filter((p) => p.kind === "modern" && has(p.photo)).map((p) => ({ key: p.photo, name: p.name.en, tag: "Modern", href: `#/place/${p.id}` })),
      (LL.PLACES || []).filter((p) => p.kind === "rest" && has(p.photo)).map((p) => ({ key: p.photo, name: p.name.en, tag: "Shrines", href: `#/place/${p.id}` })),
      (LL.EVENTS || []).filter((e) => has(e.photo)).filter((e, i, a) => a.findIndex((x) => x.photo === e.photo) === i).map((e) => ({ key: e.photo, start: e.ps, name: e.title.replace(/\s+20\d\d.*$/, ""), tag: "Events", href: "#/events" })),
      (LL.PEOPLE || []).filter((p) => has(p.photo)).map((p) => ({ key: p.photo, name: p.name.en, tag: "People", href: `#/person/${p.id}` })),
      LOCAL,
    ];
    const out = [];
    for (let i = 0, more = true; more; i++) { more = false; groups.forEach((g) => { if (g[i]) { out.push(g[i]); more = true; } }); }
    return out;
  }
  function columnsFor(w) { return w >= 1500 ? 7 : w >= 1180 ? 6 : w >= 900 ? 5 : w >= 620 ? 4 : 3; }

  function buildWall(wall, targetSrc) {
    const items = wallItems();
    const n = columnsFor(innerWidth);
    const cols = Array.from({ length: n }, () => []);
    items.forEach((it, i) => cols[i % n].push(it));
    const mid = Math.floor(n / 2);
    // the trailer's last shot lands here: middle column, second tile
    cols[mid].splice(1, 0, { img: targetSrc, name: "Wazir Khan Mosque", tag: "History", href: "#/site/wazir-khan-mosque", target: true });
    wall.innerHTML = "";
    cols.forEach((list, c) => {
      const col = document.createElement("div");
      col.className = "wcol";
      col.style.setProperty("--d", `${70 + ((c * 37) % 5) * 9}s`);
      if (c % 2) col.classList.add("wcol--up");
      const track = document.createElement("div");
      track.className = "wcol__track";
      [0, 1].forEach((copy) => list.forEach((it) => {
        const a = document.createElement("a");
        a.className = "wtile";
        a.href = it.href;
        if (copy) { a.setAttribute("aria-hidden", "true"); a.tabIndex = -1; }
        if (it.target && !copy) a.dataset.target = "";
        const ph = document.createElement("span");
        ph.className = "wtile__ph";
        if (it.img) ph.innerHTML = `<img src="${esc(it.img)}" alt="${esc(it.name)}" loading="${it.target ? "eager" : "lazy"}" decoding="async">`;
        else if (LL.UI && LL.UI.media) ph.appendChild(LL.UI.media(it.key, { width: 500, start: it.start || 0 }));
        a.appendChild(ph);
        a.insertAdjacentHTML("beforeend", `<span class="wtile__body"><small>${esc(it.tag)}</small><b>${esc(it.name)}</b></span>`);
        track.appendChild(a);
      }));
      col.appendChild(track);
      wall.appendChild(col);
    });
    return wall.querySelector(".wtile[data-target]");
  }

  function mount(sec) {
    const stage = $(".cine__stage", sec), wall = $(".cine__wall", sec), film = $(".cine__film", sec), cvs = $(".cine__gl", sec);
    const cap = $("#cine-cap", sec), credit = $("#cine-credit", sec), skip = $(".cine__skip", sec);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const low = matchMedia("(max-width: 760px), (pointer: coarse)").matches || (navigator.hardwareConcurrency || 8) <= 4;
    let seen = false; try { seen = sessionStorage.getItem(SEEN) === "1"; } catch (e) {}
    let api = null, alive = true, revealed = false, capTimer = 0, revealTimer = 0;
    const target = buildWall(wall, SHOTS[2].src);
    document.body.classList.add("cine-on", "cine-home");

    /* caption + credit for each shot */
    function showShot(i) {
      const s = SHOTS[i]; if (!s || !cap) return;
      clearInterval(capTimer);
      if (credit) credit.innerHTML = `Photo: <a href="${commons(s.file)}" target="_blank" rel="noopener">${esc(s.by)}</a> · ${esc(s.lic)}`;
      if (still) { cap.textContent = s.cap; return; }
      let k = 0; cap.textContent = "";
      capTimer = setInterval(() => { if (!alive) return clearInterval(capTimer); cap.textContent = s.cap.slice(0, ++k); if (k >= s.cap.length) clearInterval(capTimer); }, 45);
      if (i === SHOTS.length - 1) { clearTimeout(revealTimer); revealTimer = setTimeout(() => reveal(true), 4600); }
    }

    /* the film shrinks into its tile, the wall appears around it, then everything drifts */
    function reveal(animate) {
      if (revealed || !alive) return;
      revealed = true;
      clearTimeout(revealTimer);
      try { sessionStorage.setItem(SEEN, "1"); } catch (e) {}
      sec.classList.add("cine--reveal");
      const done = () => {
        if (!alive) return;
        sec.classList.add("cine--wall");
        sec.classList.remove("cine--trailer");
        if (api) { const a = api; api = null; setTimeout(() => a.dispose(), 600); }
      };
      if (!animate || !target || !film.animate || !api) { film.style.opacity = "0"; done(); return; }
      const S = stage.getBoundingClientRect(), R = target.getBoundingClientRect();
      const s = R.height / S.height;
      const tx = R.left + R.width / 2 - (S.left + S.width / 2), ty = R.top + R.height / 2 - (S.top + S.height / 2);
      const ix = Math.max(0, (S.width - R.width / s) / 2), rad = 14 / s;
      const anim = film.animate([
        { transform: "translate3d(0,0,0) scale(1)", clipPath: "inset(0px 0px 0px 0px round 0px)" },
        { transform: `translate3d(${tx}px, ${ty}px, 0) scale(${s})`, clipPath: `inset(0px ${ix}px 0px ${ix}px round ${rad}px)` },
      ], { duration: 1700, easing: "cubic-bezier(.75,0,.2,1)", fill: "forwards" });
      anim.onfinish = () => { film.style.transition = "opacity .5s ease"; film.style.opacity = "0"; done(); };
    }

    /* header: clear over the hero */
    let ticking = false;
    function onScroll() {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const r = sec.getBoundingClientRect();
        document.body.classList.toggle("cine-on", r.bottom > 90);
        if (!revealed && scrollY > 30) reveal(true);
      });
    }
    addEventListener("scroll", onScroll, { passive: true });
    const onMove = (e) => { if (api) api.setPointer((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1)); };
    if (!low) addEventListener("pointermove", onMove, { passive: true });
    const onResize = () => api && api.resize();
    addEventListener("resize", onResize);
    if (skip) skip.addEventListener("click", () => reveal(true));

    /* pause the film or the drifting wall when nobody can see them */
    const run = () => {
      const on = inView && !document.hidden;
      sec.classList.toggle("is-paused", !on);
      if (api) (on ? api.resume() : api.pause());
    };
    let inView = true;
    const io = new IntersectionObserver((es) => { inView = es[0].isIntersecting; run(); }, { threshold: 0 });
    io.observe(stage);
    document.addEventListener("visibilitychange", run);

    if (still || seen || !canGL()) {
      sec.classList.add("cine--reveal", "cine--wall");
      revealed = true;
    } else {
      sec.classList.add("cine--trailer");
      const go = () => {
        if (!alive) return;
        load().then((m) => (alive ? m.start(cvs, { low, shots: SHOTS, hold: 3.6, first: 4.6, mix: 1.3, loop: false, onShot: showShot }) : null)).then((a) => {
          if (!a) return;
          if (!alive || revealed) { a.dispose(); return; }
          api = a;
          revealTimer = setTimeout(() => reveal(true), 17000);   // never longer than this, whatever happens
          requestAnimationFrame(() => sec.classList.add("cine--live"));
          run();
        }).catch((e) => { console.warn("Opening film unavailable:", e && e.message); reveal(false); });
      };
      setTimeout(go, 30);
    }

    return () => {
      alive = false;
      clearInterval(capTimer); clearTimeout(revealTimer);
      removeEventListener("scroll", onScroll);
      removeEventListener("pointermove", onMove);
      removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", run);
      io.disconnect();
      document.body.classList.remove("cine-on", "cine-home");
      if (api) { api.dispose(); api = null; }
    };
  }

  window.LL = window.LL || {};
  LL.Cinema = { mount, SHOTS };
})();
