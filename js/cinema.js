/* =========================================================================
   LAHORE EXPLORE — HOME OPENING: one real photo, then the whole city
   1. A real photograph of Badshahi Mosque (Wikimedia Commons) fills the
      screen for a moment, slowly settling.
   2. It shrinks into one tile of a wall of real photos of Lahore (mostly
      places; a few shrines, people and festivals). The side columns start
      moving straight away; the middle one, which mostly shows the best of
      Lahore, joins as soon as the photo has landed. A photo that leaves the
      screen comes back later in another column.
   No text on the photos; credits are at the bottom of the home page.
   Scrolling, or a second visit in the same session, goes straight to the
   wall. Reduced motion: still wall, no opening shot.
   ========================================================================= */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const SEEN = "ll-cine-seen";
  const C = "assets/cinema/";
  const commons = (f) => "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(f.replace(/ /g, "_"));

  /* the opening shot: a real photograph (Wikimedia Commons) */
  const INTRO = { big: C + "badshahi-front.webp", small: C + "badshahi-front-1280.webp" };
  const introSrc = () => (innerWidth <= 900 ? INTRO.small : INTRO.big);
  /* credits for the photos in assets/cinema (shown at the bottom of the home page) */
  const CREDITS = [
    ["Badshahi Mosque (Front View).jpg", "Ch Humayun Hanif"],
    ["Lahore Fort At Sunset DSC 0086.jpg", "Noor Soban"],
    ["The last light of day in the courtyard of Wazir Khan Mosque.jpg", "Kaleem Ullah"],
    ["Lovely Evening at Minar-e-Pakistan.jpg", "Waqas Afzal"],
    ["Lahore sunrise seen from Wazir Khan Mosque.jpg", "Ehtasham Khan"],
  ];
  function credits() {
    return "Opening and wall photos: " + CREDITS.map(([f, by]) => `<a href="${commons(f)}" target="_blank" rel="noopener">${esc(by)}</a>`).join(", ") + " · Wikimedia Commons, CC BY-SA 4.0";
  }
  /* extra real photos for the wall (also Wikimedia Commons) */
  const L = {
    badshahi: { img: C + "badshahi-front-1280.webp", name: "Badshahi Mosque", tag: "History", href: "#/site/badshahi-mosque" },
    fort: { img: C + "fort-alamgiri-sunset.webp", name: "Lahore Fort", tag: "History", href: "#/site/lahore-fort" },
    wazir: { img: C + "wazir-khan-dusk.webp", name: "Wazir Khan Mosque", tag: "History", href: "#/site/wazir-khan-mosque" },
    minar: { img: C + "minar-e-pakistan-evening.webp", name: "Minar-e-Pakistan", tag: "Landmark", href: "#/site/minar-e-pakistan" },
    walled: { img: C + "walled-city-sunrise.webp", name: "The Walled City at sunrise", tag: "Old Lahore", href: "#/trail" },
  };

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
      food("f-gawalmandi"), site("shahi-hammam"), place("anarkali", "Bazaar"), site("jahangir-tomb"),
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
    const id = (it) => (it.img && it.img.indexOf("badshahi-front") >= 0 ? "badshahi-front" : it.img || it.key);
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
      const ph = tile.firstChild;
      ph.innerHTML = "";
      if (it.img) ph.innerHTML = `<img src="${esc(it.img)}" alt="${esc(it.name)}" loading="${it.target ? "eager" : "lazy"}" decoding="async">`;
      else if (LL.UI && LL.UI.media) ph.appendChild(LL.UI.media(it.key, { width: 500, start: it.start || 0 }));
      tile.lastChild.innerHTML = `<b>${esc(it.name)}</b>`;
    }
    function tileEl() {
      const a = document.createElement("div");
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
      cols.push({ c, el, track, tiles: [], off: 0, step: 0, up: c % 2 === 1, sec: Math.max(5.4, 8.8 - 2.2 * Math.abs(c - mid)) + ((c * 37) % 3) * 0.25, count: 0 });
    }
    // enough tiles to cover each column, filled row by row so neighbours differ
    const probe = tileEl(); cols[0].track.appendChild(probe);
    const step0 = probe.offsetHeight + parseFloat(getComputedStyle(probe).marginBottom || 0);
    probe.remove();
    const per = Math.max(4, Math.ceil(wall.clientHeight / Math.max(60, step0)) + 3);
    let target = null;
    shown.add(id({ img: targetSrc }));   // the opening photo is already on the wall: do not repeat it
    for (let r = 0; r < per; r++) cols.forEach((col) => {
      const t = tileEl();
      if (col.c === mid && r === 1) {
        const it = { ...L.badshahi, img: targetSrc, target: true };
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

    let raf = 0, last = 0, running = false, sinceFix = 0, push = 0, holdMid = false;
    function shift(col, d) {
      col.off += d;
      while (col.off <= -col.step) {
        const t = col.tiles.shift(); col.tiles.push(t);
        col.track.appendChild(t); col.off += col.step; recycle(col, t);
      }
      while (col.off > 0) {
        const t = col.tiles.pop(); col.tiles.unshift(t);
        col.track.prepend(t); col.off -= col.step; recycle(col, t);
      }
    }
    function frame(now) {
      raf = 0;
      if (!running) return;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      const p = push; push = 0;
      for (const col of cols) {
        if (!col.step || !col.tiles.length || (holdMid && col.c === mid)) continue;
        const v = col.step / col.sec;
        const d = v * dt + Math.min(col.step * 0.5, Math.abs(p) * (col.c === mid ? 0.22 : 0.32));
        shift(col, col.up ? -d : d);
        col.track.style.transform = `translate3d(0, ${col.off.toFixed(2)}px, 0)`;
      }
      if ((sinceFix += dt) > 1.5) { sinceFix = 0; fixBroken(); }
      raf = requestAnimationFrame(frame);
    }
    return {
      target,
      play() { if (still || running) return; running = true; last = 0; raf = requestAnimationFrame(frame); },
      pause() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; },
      nudge(dy) { if (running) push += dy; },
      hold(on) { holdMid = on; },
      measure,
      columns: n,
    };
  }

  function mount(sec) {
    const stage = $(".cine__stage", sec), wall = $(".cine__wall", sec), film = $(".cine__film", sec), poster = $(".cine__poster", sec);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false; try { seen = sessionStorage.getItem(SEEN) === "1"; } catch (e) {}
    let alive = true, revealed = false, revealTimer = 0, slowTimer = 0;
    let W = makeWall(wall, introSrc(), still);
    document.body.classList.add("cine-on", "cine-home");

    /* the photo shrinks into its tile; the side columns are already moving */
    function reveal(animate) {
      if (revealed || !alive) return;
      revealed = true;
      clearTimeout(revealTimer);
      try { sessionStorage.setItem(SEEN, "1"); } catch (e) {}
      sec.classList.add("cine--reveal");
      const target = W.target;
      const done = () => {
        if (!alive) return;
        W.hold(false);
        sec.classList.add("cine--wall");
        sec.classList.remove("cine--trailer");
        run();
      };
      if (!animate || !target || !film.animate) { film.style.opacity = "0"; done(); return; }
      W.hold(true);
      run();
      const S = stage.getBoundingClientRect(), R = target.getBoundingClientRect();
      const s = R.height / S.height;
      const tx = R.left + R.width / 2 - (S.left + S.width / 2), ty = R.top + R.height / 2 - (S.top + S.height / 2);
      const ix = Math.max(0, (S.width - R.width / s) / 2), rad = 14 / s;
      const anim = film.animate([
        { transform: "translate3d(0,0,0) scale(1)", clipPath: "inset(0px 0px 0px 0px round 0px)" },
        { transform: `translate3d(${tx}px, ${ty}px, 0) scale(${s})`, clipPath: `inset(0px ${ix}px 0px ${ix}px round ${rad}px)` },
      ], { duration: 1500, easing: "cubic-bezier(.65,0,.25,1)", fill: "forwards" });
      anim.onfinish = () => { film.style.transition = "opacity .35s ease"; film.style.opacity = "0"; done(); };
    }

    /* header: clear over the hero; the title fades and the wall moves a little with the scroll */
    let ticking = false, lastY = scrollY;
    function onScroll() {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const r = sec.getBoundingClientRect();
        document.body.classList.toggle("cine-on", r.bottom > 90);
        const room = r.height - innerHeight;
        const cp = room > 40 ? Math.min(1, Math.max(0, -r.top / room)) : 0;
        if (r.bottom > 0) W.nudge(scrollY - lastY);
        lastY = scrollY;
        sec.style.setProperty("--cp", cp.toFixed(3));
        sec.classList.toggle("cine--away", cp > 0.36);
        if (!revealed && scrollY > 30) reveal(true);
      });
    }
    addEventListener("scroll", onScroll, { passive: true });
    let rsT = 0, lastW = innerWidth;
    const onResize = () => {
      clearTimeout(rsT);
      rsT = setTimeout(() => {
        if (!alive) return;
        if (Math.abs(innerWidth - lastW) < 2) { W.measure(); return; }   // phone address bar: keep the wall as it is
        lastW = innerWidth;
        if (!revealed) return;
        W.pause(); W = makeWall(wall, introSrc(), still); run();
      }, 250);
    };
    addEventListener("resize", onResize);

    /* pause the wall when nobody can see it */
    const run = () => {
      const on = inView && !document.hidden;
      sec.classList.toggle("is-paused", !on);
      if (on && revealed) W.play(); else W.pause();
    };
    let inView = true;
    const io = new IntersectionObserver((es) => { inView = es[0].isIntersecting; run(); }, { threshold: 0 });
    io.observe(stage);
    document.addEventListener("visibilitychange", run);

    if (still || seen) {
      sec.classList.add("cine--reveal", "cine--wall");
      revealed = true;
      run();
    } else {
      // show the photo as soon as it has loaded, hold it for a moment, then open the wall
      sec.classList.add("cine--trailer");
      const src = introSrc();
      poster.style.backgroundImage = `url("${src}")`;
      const img = new Image();
      let started = false;
      const start = () => {
        if (started || !alive || revealed) return;
        started = true;
        sec.classList.add("cine--live");
        revealTimer = setTimeout(() => reveal(true), 1700);
      };
      img.onload = start; img.onerror = () => reveal(false);
      img.src = src;
      if (img.complete && img.naturalWidth) start();
      slowTimer = setTimeout(() => { if (!started) reveal(false); }, 6000);   // slow network: go straight to the wall
    }

    return () => {
      alive = false;
      clearTimeout(revealTimer); clearTimeout(slowTimer); clearTimeout(rsT);
      W.pause();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", run);
      io.disconnect();
      document.body.classList.remove("cine-on", "cine-home");
    };
  }

  window.LL = window.LL || {};
  LL.Cinema = { mount, credits };
})();
