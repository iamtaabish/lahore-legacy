/* =========================================================================
   LAHORE EXPLORE — HOME OPENING: a short film, then the whole city
   1. Trailer: three real photographs of Lahore, each moving in 3D
      (depth parallax, js/cinema/scene.mjs), dissolving like a film.
   2. Reveal: the last shot shrinks into one tile of a wall of real photos
      of Lahore (mostly places: history, modern life, parks, food; a few
      shrines, people and festivals). Columns drift slowly; a photo that
      leaves the screen comes back later in another column. The middle
      column mostly shows the best of Lahore.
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
  const L = {
    badshahi: { img: C + "badshahi-blue-hour.webp", name: "Badshahi Mosque", tag: "History", href: "#/site/badshahi-mosque" },
    fort: { img: C + "fort-alamgiri-sunset.webp", name: "Lahore Fort", tag: "History", href: "#/site/lahore-fort" },
    wazir: { img: C + "wazir-khan-dusk.webp", name: "Wazir Khan Mosque", tag: "History", href: "#/site/wazir-khan-mosque" },
    minar: { img: C + "minar-e-pakistan-evening.webp", name: "Minar-e-Pakistan", tag: "Landmark", href: "#/site/minar-e-pakistan" },
    walled: { img: C + "walled-city-sunrise.webp", name: "The Walled City at sunrise", tag: "Old Lahore", href: "#/trail" },
  };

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

  /* what goes on the wall: real photos only, mostly places.
     BEST fills the middle column; the rest are shared by the other columns. */
  function wallSets() {
    const A = LL.ASSETS || { locations: {}, extras: {} };
    const has = (k) => !!(k && (A.locations[k] || A.extras[k]));
    const site = (id, tag = "History") => { const s = (LL.SITES || []).find((x) => x.id === id); return s && has(s.id) ? { key: s.id, name: s.name.en, tag, href: `#/site/${s.id}` } : null; };
    const place = (id, tag) => { const p = (LL.PLACES || []).find((x) => x.id === id); return p && has(p.photo) ? { key: p.photo, name: p.name.en, tag, href: `#/place/${p.id}` } : null; };
    const food = (photo) => { const f = (LL.FOOD || []).find((x) => x.photo === photo); return f && has(f.photo) ? { key: f.photo, start: f.ps, name: f.name, tag: "Food", href: "#/explore/food" } : null; };
    const person = (id) => { const p = (LL.PEOPLE || []).find((x) => x.id === id); return p && has(p.photo) ? { key: p.photo, name: p.name.en, tag: "People", href: `#/person/${p.id}` } : null; };
    const event = (photo) => { const e = (LL.EVENTS || []).find((x) => x.photo === photo); return e && has(e.photo) ? { key: e.photo, start: e.ps, name: e.title.replace(/\s+20\d\d.*$/, "").replace(/\s*\(.*\)$/, ""), tag: "Events", href: "#/events" } : null; };
    const ok = (a) => a.filter(Boolean);

    const best = ok([
      L.badshahi, site("lahore-fort"), L.minar, person("iqbal"), site("shalimar-gardens", "Gardens"), food("f-haveli"), L.walled,
      site("data-darbar", "Shrines"), L.wazir, site("lahore-museum", "Museum"), L.fort, place("wagah", "Landmark"),
      food("f-gawalmandi"), site("badshahi-mosque"), site("shahi-hammam"), place("anarkali", "Bazaar"), site("jahangir-tomb"),
      site("delhi-gate"), site("chauburji"),
    ]);
    const groups = {
      h: ok(["hazuri-bagh", "roshnai-gate", "gurdwara-dera-sahib", "mariam-zamani-mosque", "nau-nihal-haveli", "bhati-gate", "fakir-khana", "sunehri-masjid", "gcu", "iqbal-park",
        "railway-station", "quaid-library", "gulabi-bagh", "zamzammah", "kamrans-baradari", "niween-masjid", "iqbal-tomb"].map((id) => site(id))),
      m: ok([["alhamra", "Modern"], ["nca", "Modern"], ["liberty", "Shopping"], ["javed-manzil", "Museum"], ["tollinton", "Modern"], ["mm-alam", "Food & cafés"],
        ["packages-mall", "Shopping"], ["gaddafi", "Cricket"], ["emporium", "Shopping"], ["expo-centre", "Modern"]].map(([id, t]) => place(id, t))),
      p: ok(["bagh-e-jinnah", "jilani-park", "canal", "jallo", "lahore-zoo", "safari-zoo", "changa-manga", "bahria-eiffel"].map((id) => place(id, "Parks"))),
      f: ok(["f-coocos", "fort-road", "f-phajja", "f-tea-house", "f-lakshmi"].map(food)),
      x: ok([place("mian-mir", "Shrines"), person("faiz"), event("ev-llf"), place("madho-lal-hussain", "Shrines"), person("noor-jehan"), event("ev-basant")]),
    };
    // mostly places: history, modern life, parks and food, with a shrine, a person or a festival now and then
    const pattern = "hmpfhxmphfx";
    const rest = [];
    for (let i = 0, left = true; left; i++) {
      left = false;
      for (const g of pattern) { const it = groups[g].shift(); if (it) { rest.push(it); left = true; } }
    }
    const id = (it) => it.img || it.key;
    const seen = new Set();
    const uniq = (a) => a.filter((it) => !seen.has(id(it)) && seen.add(id(it)));
    return { best: uniq(best), rest: uniq(rest), id };
  }
  function columnsFor(w) { return w >= 1500 ? 7 : w >= 1180 ? 6 : w >= 900 ? 5 : w >= 620 ? 4 : 3; }

  /* The wall. Each column drifts slowly up or down; when a photo leaves the
     screen it goes back in the queue and the tile comes back in at the other
     end with the next photo, so photos keep moving from column to column.
     The middle column mostly shows the best of Lahore. */
  function makeWall(wall, targetSrc, still) {
    const { best, rest, id } = wallSets();
    const n = columnsFor(innerWidth), mid = Math.floor(n / 2);
    const shown = new Set(), lastCol = new Map(), bad = new Set();
    const queues = { best: best.slice(), rest: rest.slice() };
    function take(which, c) {
      const q = queues[which];
      let pick = -1;
      for (let i = 0; i < q.length; i++) {
        const it = q[i], k = id(it);
        if (shown.has(k) || bad.has(k)) continue;
        if (pick < 0) pick = i;
        if (lastCol.get(k) !== c) { pick = i; break; }   // prefer a photo that was last in another column
      }
      if (pick < 0) return which === "best" ? take("rest", c) : null;
      const it = q.splice(pick, 1)[0];
      q.push(it);
      shown.add(id(it)); lastCol.set(id(it), c);
      return it;
    }
    const nextFor = (col) => take(col.c === mid && (col.count++ % 4 !== 3) ? "best" : "rest", col.c);
    // a photo that just left one column hops into a neighbouring one soon after
    const restIds = new Set(rest.map(id)), handoff = [];
    let hops = 0;
    function recycle(col, t) {
      const out = t.__it;
      if (out) { shown.delete(id(out)); t.__it = null; if (restIds.has(id(out))) { handoff.push({ it: out, from: col.c }); if (handoff.length > n) handoff.shift(); } }
      let it = null;
      if ((col.c !== mid || col.count % 4 === 3) && hops++ % 3 !== 2) {
        const h = handoff.findIndex((e) => e.from !== col.c && Math.abs(e.from - col.c) <= 2 && !shown.has(id(e.it)) && !bad.has(id(e.it)));
        if (h >= 0) { it = handoff.splice(h, 1)[0].it; shown.add(id(it)); lastCol.set(id(it), col.c); if (col.c === mid) col.count++; }
      }
      if (!it) it = nextFor(col);
      if (it) fill(t, it);
    }

    function fill(tile, it) {
      if (tile.__it) shown.delete(id(tile.__it));
      tile.__it = it;
      tile.href = it.href;
      const ph = tile.firstChild;
      ph.innerHTML = "";
      if (it.img) ph.innerHTML = `<img src="${esc(it.img)}" alt="${esc(it.name)}" loading="${it.target ? "eager" : "lazy"}" decoding="async">`;
      else if (LL.UI && LL.UI.media) ph.appendChild(LL.UI.media(it.key, { width: 500, start: it.start || 0 }));
      tile.lastChild.innerHTML = `<small>${esc(it.tag)}</small><b>${esc(it.name)}</b>`;
    }
    function tileEl() {
      const a = document.createElement("a");
      a.className = "wtile";
      a.innerHTML = `<span class="wtile__ph"></span><span class="wtile__body"></span>`;
      return a;
    }

    wall.innerHTML = "";
    const cols = [];
    for (let c = 0; c < n; c++) {
      const el = document.createElement("div");
      el.className = "wcol";
      const track = document.createElement("div");
      track.className = "wcol__track";
      el.appendChild(track);
      wall.appendChild(el);
      cols.push({ c, el, track, tiles: [], off: 0, step: 0, up: c % 2 === 1, sec: 10.5 + ((c * 37) % 5) * 0.8, count: 0 });
    }
    // enough tiles to cover each column, filled row by row so neighbours differ
    const probe = tileEl(); cols[0].track.appendChild(probe);
    const step0 = probe.offsetHeight + parseFloat(getComputedStyle(probe).marginBottom || 0);
    probe.remove();
    const per = Math.max(4, Math.ceil(wall.clientHeight / Math.max(60, step0)) + 3);
    let target = null;
    for (let r = 0; r < per; r++) cols.forEach((col) => {
      const t = tileEl();
      if (col.c === mid && r === 1) {
        const it = { ...L.wazir, img: targetSrc, target: true };
        shown.add(id(it)); lastCol.set(id(it), col.c);
        fill(t, it); t.dataset.target = ""; target = t;
      } else {
        const it = nextFor(col); if (!it) return;
        fill(t, it);
      }
      col.track.appendChild(t); col.tiles.push(t);
    });
    function measure() {
      cols.forEach((col) => {
        const t = col.tiles[0]; if (!t) return;
        col.step = t.offsetHeight + parseFloat(getComputedStyle(t).marginBottom || 0);
      });
    }
    measure();
    cols.forEach((col) => {
      // the middle column starts still so the film can land on its tile; the rest start staggered
      col.off = col.c === mid ? 0 : -((col.c * 0.37) % 1) * col.step;
      col.track.style.transform = `translate3d(0, ${col.off}px, 0)`;
    });

    /* a photo that cannot load is swapped for another straight away */
    function fixBroken() {
      cols.forEach((col) => col.tiles.forEach((t) => {
        if (t.__it && t.querySelector(".is-placeholder")) { bad.add(id(t.__it)); const it = nextFor(col); if (it) fill(t, it); }
      }));
    }

    let raf = 0, last = 0, running = false, sinceFix = 0;
    function frame(now) {
      raf = 0;
      if (!running) return;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      for (const col of cols) {
        if (!col.step || !col.tiles.length) continue;
        const v = col.step / col.sec;
        if (col.up) {
          col.off -= v * dt;
          if (col.off <= -col.step) {
            const t = col.tiles.shift(); col.tiles.push(t);
            col.track.appendChild(t); col.off += col.step;
            recycle(col, t);
          }
        } else {
          col.off += v * dt;
          if (col.off >= 0) {
            const t = col.tiles.pop(); col.tiles.unshift(t);
            col.track.prepend(t); col.off -= col.step;
            recycle(col, t);
          }
        }
        col.track.style.transform = `translate3d(0, ${col.off.toFixed(2)}px, 0)`;
      }
      if ((sinceFix += dt) > 1.5) { sinceFix = 0; fixBroken(); }
      raf = requestAnimationFrame(frame);
    }
    return {
      target,
      play() { if (still || running) return; running = true; last = 0; raf = requestAnimationFrame(frame); },
      pause() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; },
      measure,
      columns: n,
    };
  }

  function mount(sec) {
    const stage = $(".cine__stage", sec), wall = $(".cine__wall", sec), film = $(".cine__film", sec), cvs = $(".cine__gl", sec);
    const cap = $("#cine-cap", sec), credit = $("#cine-credit", sec), skip = $(".cine__skip", sec);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const low = matchMedia("(max-width: 760px), (pointer: coarse)").matches || (navigator.hardwareConcurrency || 8) <= 4;
    let seen = false; try { seen = sessionStorage.getItem(SEEN) === "1"; } catch (e) {}
    let api = null, alive = true, revealed = false, capTimer = 0, revealTimer = 0;
    let W = makeWall(wall, SHOTS[2].src, still);
    document.body.classList.add("cine-on", "cine-home");

    /* caption + credit for each shot */
    function showShot(i) {
      const s = SHOTS[i]; if (!s || !cap) return;
      clearInterval(capTimer);
      if (credit) credit.innerHTML = `Photo: <a href="${commons(s.file)}" target="_blank" rel="noopener">${esc(s.by)}</a> · ${esc(s.lic)}`;
      if (still) { cap.textContent = s.cap; return; }
      let k = 0; cap.textContent = "";
      capTimer = setInterval(() => { if (!alive) return clearInterval(capTimer); cap.textContent = s.cap.slice(0, ++k); if (k >= s.cap.length) clearInterval(capTimer); }, 60);
      if (i === SHOTS.length - 1) { clearTimeout(revealTimer); revealTimer = setTimeout(() => reveal(true), 5600); }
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
        run();
        if (api) { const a = api; api = null; setTimeout(() => a.dispose(), 600); }
      };
      const target = W.target;
      if (!animate || !target || !film.animate || !api) { film.style.opacity = "0"; done(); return; }
      const S = stage.getBoundingClientRect(), R = target.getBoundingClientRect();
      const s = R.height / S.height;
      const tx = R.left + R.width / 2 - (S.left + S.width / 2), ty = R.top + R.height / 2 - (S.top + S.height / 2);
      const ix = Math.max(0, (S.width - R.width / s) / 2), rad = 14 / s;
      const anim = film.animate([
        { transform: "translate3d(0,0,0) scale(1)", clipPath: "inset(0px 0px 0px 0px round 0px)" },
        { transform: `translate3d(${tx}px, ${ty}px, 0) scale(${s})`, clipPath: `inset(0px ${ix}px 0px ${ix}px round ${rad}px)` },
      ], { duration: 2300, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" });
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
        // phones: the hero is taller and the wall stays put while the words fade away
        const room = r.height - innerHeight;
        const cp = room > 40 ? Math.min(1, Math.max(0, -r.top / room)) : 0;
        sec.style.setProperty("--cp", cp.toFixed(3));
        sec.classList.toggle("cine--away", cp > 0.36);
        if (!revealed && scrollY > 30) reveal(true);
      });
    }
    addEventListener("scroll", onScroll, { passive: true });
    const onMove = (e) => { if (api) api.setPointer((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1)); };
    if (!low) addEventListener("pointermove", onMove, { passive: true });
    let rsT = 0, lastW = innerWidth;
    const onResize = () => {
      if (api) api.resize();
      clearTimeout(rsT);
      rsT = setTimeout(() => {
        if (!alive) return;
        if (Math.abs(innerWidth - lastW) < 2) { W.measure(); return; }   // phone address bar: keep the wall as it is
        lastW = innerWidth;
        W.pause(); W = makeWall(wall, SHOTS[2].src, still); run();
      }, 250);
    };
    addEventListener("resize", onResize);
    if (skip) skip.addEventListener("click", () => reveal(true));

    /* pause the film or the drifting wall when nobody can see them */
    const run = () => {
      const on = inView && !document.hidden;
      sec.classList.toggle("is-paused", !on);
      if (api) (on ? api.resume() : api.pause());
      if (on && sec.classList.contains("cine--wall")) W.play(); else W.pause();
    };
    let inView = true;
    const io = new IntersectionObserver((es) => { inView = es[0].isIntersecting; run(); }, { threshold: 0 });
    io.observe(stage);
    document.addEventListener("visibilitychange", run);

    if (still || seen || !canGL()) {
      sec.classList.add("cine--reveal", "cine--wall");
      revealed = true;
      run();
    } else {
      sec.classList.add("cine--trailer");
      const go = () => {
        if (!alive) return;
        load().then((m) => (alive ? m.start(cvs, { low, shots: SHOTS, hold: 4.4, first: 5.4, mix: 1.6, loop: false, onShot: showShot }) : null)).then((a) => {
          if (!a) return;
          if (!alive || revealed) { a.dispose(); return; }
          api = a;
          revealTimer = setTimeout(() => reveal(true), 21000);   // never longer than this, whatever happens
          requestAnimationFrame(() => sec.classList.add("cine--live"));
          run();
        }).catch((e) => { console.warn("Opening film unavailable:", e && e.message); reveal(false); });
      };
      setTimeout(go, 30);
    }

    return () => {
      alive = false;
      clearInterval(capTimer); clearTimeout(revealTimer); clearTimeout(rsT);
      W.pause();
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
