/* =========================================================================
   LAHORE EXPLORE — BUILD YOUR DAY  (#/visit)
   Pick your own places (or start from a ready plan), set the day, start time,
   starting point and how you get around. The page works out:
     - arrival and leaving time at every stop (stay time can be changed),
     - travel time between stops, slower in rush hour (an estimate: the
       "Google Maps" button opens the same route with live traffic),
     - the shortest order, if you want it,
     - things to watch: sunset closing, Friday prayers at mosques, Thursday
       crowds at shrines, Wagah timing, no lunch stop, very long days.
   The plan is saved in this browser and can be shared as a link.
   ========================================================================= */

window.LL = window.LL || {};

LL.DayPlan = (function () {
  const esc = (s) => LL.UI.esc(s);
  let ico = () => "";
  const KEY = "ll-day";

  /* Approximate positions (within about 1 km) for places that are not on the
     heritage map. Good enough for travel-time estimates, not for navigation. */
  const POS = {
    alhamra: [31.5594, 74.327], nca: [31.5694, 74.3086], tollinton: [31.5676, 74.3103], "javed-manzil": [31.562, 74.335],
    liberty: [31.5106, 74.3446], "mm-alam": [31.5165, 74.3511], anarkali: [31.5704, 74.3086], "packages-mall": [31.471, 74.3555],
    emporium: [31.4672, 74.266], gaddafi: [31.5133, 74.3335], "expo-centre": [31.4598, 74.2694], "pak-tea-house": [31.5686, 74.3101],
    "bagh-e-jinnah": [31.5555, 74.3283], "jilani-park": [31.5404, 74.336], "lahore-zoo": [31.5562, 74.3255], "safari-zoo": [31.3946, 74.2286],
    jallo: [31.5795, 74.4746], wagah: [31.6047, 74.5728], canal: [31.523, 74.338], "bahria-eiffel": [31.3672, 74.1859],
    "changa-manga": [31.083, 73.967], "miani-sahib": [31.5425, 74.307], "gora-kabristan": [31.5422, 74.3365], "model-town-graveyard": [31.4819, 74.3241],
    "mian-mir": [31.5373, 74.3601], "shah-jamal": [31.5497, 74.3236], "madho-lal-hussain": [31.5806, 74.3772], "bibi-pak-daman": [31.566, 74.338],
  };
  const FOODPOS = {
    "haveli-restaurant": [31.5866, 74.3087], "coocos-den": [31.5866, 74.3087], andaaz: [31.5866, 74.3087], phajja: [31.5848, 74.3093],
    gawalmandi: [31.5753, 74.3135], "old-anarkali": [31.5703, 74.309], "pak-tea-house-food": [31.5686, 74.3101],
    "delhi-gate-street": [31.5818, 74.325], "lakshmi-chowk": [31.5713, 74.322],
  };
  const STARTS = [
    ["walled", "Walled City (Delhi Gate)", [31.5822, 74.3264]], ["mall", "The Mall / Charing Cross", [31.5562, 74.327]],
    ["station", "Railway Station", [31.5772, 74.3363]], ["gulberg", "Gulberg / Liberty", [31.5106, 74.3446]],
    ["dha", "DHA", [31.472, 74.402]], ["johar", "Johar Town", [31.4697, 74.2728]], ["model", "Model Town", [31.4836, 74.3239]],
    ["airport", "Airport", [31.5216, 74.4036]], ["bahria", "Bahria Town", [31.367, 74.186]], ["me", "My location", null],
  ];
  const MODES = {
    car: { label: "Car", icon: "car", v: [30, 22, 14], wait: 6, gm: "driving" },
    rickshaw: { label: "Rickshaw", icon: "car", v: [26, 18, 12], wait: 4, gm: "driving" },
    walk: { label: "Walk", icon: "foot", v: [4.5, 4.5, 4.5], wait: 0, gm: "walking" },
  };
  const PRESETS = [
    { id: "old", name: "Old Lahore in a day", len: "Full day", photo: "wazir-khan-mosque", from: "walled", start: "09:00", stops: ["delhi-gate", "shahi-hammam", "wazir-khan-mosque", "lahore-fort", "badshahi-mosque", "haveli-restaurant", "minar-e-pakistan"] },
    { id: "fort", name: "Fort & Badshahi", len: "Half day", photo: "badshahi-mosque", from: "walled", start: "09:30", stops: ["lahore-fort", "badshahi-mosque", "hazuri-bagh", "iqbal-tomb", "coocos-den"] },
    { id: "tombs", name: "Mughal tombs", len: "Half day", photo: "jahangir-tomb", from: "mall", start: "09:30", stops: ["jahangir-tomb", "asif-khan-tomb", "nur-jahan-tomb", "kamrans-baradari"] },
    { id: "mall", name: "The Mall & museums", len: "Half day", photo: "lahore-museum", from: "mall", start: "10:00", stops: ["lahore-museum", "zamzammah", "nca", "anarkali", "pak-tea-house-food", "bagh-e-jinnah"] },
    { id: "gardens", name: "Shalimar & Wagah", len: "Afternoon", photo: "shalimar-gardens", from: "mall", start: "12:30", stops: ["shalimar-gardens", "gulabi-bagh", "wagah"] },
    { id: "family", name: "Family day out", len: "Full day", photo: "lahore-zoo", from: "mall", start: "10:00", stops: ["lahore-zoo", "bagh-e-jinnah", "andaaz", "iqbal-park", "minar-e-pakistan"] },
    { id: "shrines", name: "Shrines & prayer", len: "Half day", photo: "data-darbar", from: "walled", start: "09:00", stops: ["data-darbar", "badshahi-mosque", "iqbal-tomb", "mian-mir"] },
    { id: "modern", name: "Modern Lahore", len: "Afternoon", photo: "alhamra", from: "gulberg", start: "15:00", stops: ["alhamra", "liberty", "mm-alam", "packages-mall"] },
  ];
  const OUTDOOR = ["lahore-fort", "shalimar-gardens", "jahangir-tomb", "asif-khan-tomb", "nur-jahan-tomb", "hazuri-bagh", "gulabi-bagh", "kamrans-baradari", "lahore-zoo", "safari-zoo", "jallo", "changa-manga"];
  const MOSQUES = ["badshahi-mosque", "wazir-khan-mosque", "mariam-zamani-mosque", "sunehri-masjid", "niween-masjid"];
  const SHRINES = ["data-darbar", "mian-mir", "shah-jamal", "madho-lal-hussain", "bibi-pak-daman"];
  /* sunset in Lahore by month, local time in hours (rough, ±10 min) */
  const SUNSET = [17.6, 18.0, 18.4, 18.7, 19.0, 19.3, 19.3, 19.0, 18.5, 17.9, 17.3, 17.2];

  /* ---------- places ---------- */
  function siteMins(id) {
    const q = (LL.QUICK[id] || []).find(([k]) => k === "time");
    const t = q ? q[1].en : "";
    const h = /(\d+(?:\.\d+)?)\s*[–-]?\s*\d*\s*hour/.exec(t);
    const m = h ? Math.round(+h[1] * 60) : /min/.test(t) ? parseInt(t, 10) || 45 : 45;
    return Math.min(150, Math.max(20, m));
  }
  const fee = (id) => { const f = (LL.ENTRY_FEES || {})[id]; return f === 0 ? "Free" : f ? `Rs ${f}` : ""; };
  function item(id) {
    const s = LL.SITES.find((x) => x.id === id);
    if (s) return { id, kind: "site", name: s.name.en, at: LL.GEO[id], photo: id, href: `#/site/${id}`, stay: siteMins(id), sub: s.era.en, fee: fee(id), q: s.name.en + ", Lahore" };
    const p = LL.PLACES.find((x) => x.id === id);
    if (p) return { id, kind: p.kind, name: p.name.en, at: POS[id], photo: p.photo, href: `#/place/${id}`, stay: id === "wagah" ? 150 : p.kind === "park" ? 75 : /Mall|Market|Bazaar/i.test(p.cat) ? 90 : p.kind === "rest" ? 40 : 60, sub: p.cat, fee: p.entry === "free" ? "Free" : fee(id), q: p.q };
    const f = LL.FOOD.find((x) => x.id === id);
    if (f) return { id, kind: "food", name: f.name, at: FOODPOS[id] || LL.GEO[f.near[0]], photo: f.photo || f.near[0], ps: f.ps, href: null, stay: 60, sub: f.where, fee: "", q: `${f.name}, ${f.where}, Lahore` };
    return null;
  }
  const ALL = () => LL.SITES.map((s) => s.id).concat(LL.PLACES.map((p) => p.id), LL.FOOD.map((f) => f.id));

  /* ---------- time and travel ---------- */
  const R = Math.PI / 180;
  function km(a, b) {
    const dLat = (b[0] - a[0]) * R, dLon = (b[1] - a[1]) * R;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * R) * Math.cos(b[0] * R) * Math.sin(dLon / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  }
  /* 0 = quiet (night), 1 = normal, 2 = rush hour (weekday mornings and evenings) */
  function band(min, dow) {
    const h = min / 60;
    if (h >= 21.5 || h < 7) return 0;
    if (dow !== 0 && ((h >= 8 && h < 10) || (h >= 17 && h < 20))) return 2;
    return 1;
  }
  function leg(a, b, mode, min, dow) {
    if (!a || !b) return { min: 20, km: 0, mode, band: 1, unknown: true };
    const d = km(a, b);
    if (d < 0.4) return { min: 5, km: d * 1.3, mode: "walk", band: 1, near: true };
    let m = mode, tooFar = false;
    if (m === "walk" && d > 2.2) { m = "rickshaw"; tooFar = true; }
    const road = d * (m === "walk" ? 1.25 : 1.35);
    const bd = m === "walk" ? 1 : band(min, dow);
    const t = (road / MODES[m].v[bd]) * 60 + MODES[m].wait;
    return { min: Math.max(5, Math.round(t / 5) * 5), km: road, mode: m, band: bd, tooFar };
  }
  const clock = (min) => {
    min = Math.round(min) % 1440;
    const h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? "pm" : "am", h12 = h % 12 || 12;
    return `${h12}:${String(m).padStart(2, "0")} ${ap}`;
  };
  const dur = (min) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ""}`);
  const toMin = (hhmm) => { const [h, m] = String(hhmm || "09:00").split(":").map(Number); return (h || 0) * 60 + (m || 0); };

  /* ---------- state ---------- */
  const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  let S = null, here = null;
  function load() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}
    S = Object.assign({ date: todayStr(), start: "09:00", from: "walled", mode: "car", stops: [] }, s);
    if (S.date < todayStr()) S.date = todayStr();
    S.stops = (S.stops || []).filter((x) => item(x.id));
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function usePreset(id) {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    S.stops = p.stops.filter(item).map((x) => ({ id: x }));
    S.from = p.from; S.start = p.start;
    save();
  }
  /* home page shortcut: how long + what you like -> a ready plan */
  function suggest(len, interest) {
    load();
    const id = { history: "old", modern: "modern", parks: "family", food: "old", spiritual: "shrines" }[interest] || "old";
    usePreset(len === "2h" || len === "4h" ? (id === "old" ? "fort" : id) : id);
    if (len === "2h") S.stops = S.stops.slice(0, 2);
    else if (len === "4h") S.stops = S.stops.slice(0, 4);
    save();
  }
  function fromParam(param) {
    if (!param) return;
    if (param.startsWith("preset-")) { usePreset(param.slice(7)); return; }
    const [ids, start, mode, from] = decodeURIComponent(param).split("~");
    const list = (ids || "").split(",").filter(item);
    if (!list.length) return;
    S.stops = list.map((id) => ({ id }));
    if (/^\d{4}$/.test(start || "")) S.start = start.slice(0, 2) + ":" + start.slice(2);
    if (MODES[mode]) S.mode = mode;
    if (STARTS.some(([k]) => k === from)) S.from = from;
    save();
  }
  const startPos = () => (S.from === "me" ? here : (STARTS.find(([k]) => k === S.from) || STARTS[0])[2]);
  const startName = () => (STARTS.find(([k]) => k === S.from) || STARTS[0])[1];

  /* ---------- the timeline ---------- */
  function compute() {
    const dow = new Date(S.date + "T12:00").getDay();
    const month = +S.date.slice(5, 7) - 1;
    const sunset = Math.round(SUNSET[month] * 60);
    let t = toMin(S.start), pos = startPos(), roadMin = 0, roadKm = 0;
    const rows = S.stops.map((st) => {
      const it = item(st.id);
      const lg = leg(pos, it.at, S.mode, t, dow);
      t += lg.min; roadMin += lg.min; roadKm += lg.km;
      const stay = st.stay || it.stay;
      const arrive = t, leave = t + stay;
      t = leave; pos = it.at || pos;
      const warn = [];
      if (OUTDOOR.includes(it.id) && leave > sunset - 15) warn.push(`Sunset is around ${clock(sunset)} and this place usually closes about then. Move it earlier.`);
      if (MOSQUES.includes(it.id) && dow === 5 && arrive < 14 * 60 + 30 && leave > 12 * 60 + 45) warn.push("Friday prayers fill the mosque from about 1 to 2:30 pm. Visitors may have to wait outside.");
      if (SHRINES.includes(it.id) && dow === 4 && arrive >= 17 * 60) warn.push("Thursday evenings are the busiest at shrines. Expect big crowds.");
      if (it.id === "wagah" && arrive > sunset - 90) warn.push(`The flag ceremony is just before sunset (about ${clock(sunset)}). Get there by ${clock(sunset - 100)} for a seat.`);
      if (arrive >= 22 * 60 && it.kind !== "food") warn.push("This is late at night. Most places are closed by now.");
      if (lg.tooFar) warn.push("Too far to walk from the last stop, so the time assumes a rickshaw.");
      return { st, it, lg, arrive, leave, stay, warn };
    });
    const startMin = toMin(S.start), end = t;
    const tips = [];
    const hasFood = rows.some((r) => r.it.kind === "food");
    const lunchRow = rows.find((r) => r.arrive <= 13 * 60 + 30 && r.leave >= 12 * 60 + 30) || null;
    if (!hasFood && rows.length && startMin < 13 * 60 && end > 14 * 60) tips.push({ k: "lunch", text: "No lunch stop yet.", act: "Add lunch nearby" });
    if (S.mode === "car" && rows.some((r) => r.it.kind === "site" && ["walled", "fort"].includes((LL.SITES.find((s) => s.id === r.it.id) || {}).area))) tips.push({ text: "In the Walled City, park near the Fort or Delhi Gate and walk. Cars can't get through most lanes." });
    if (end - startMin > 600) tips.push({ text: "That's a long day. Think about moving a few stops to another day." });
    if (S.from === "me" && !here) tips.push({ text: "Waiting for your location. Until then, the first leg is a rough guess." });
    return { rows, end, roadMin, roadKm, sunset, dow, tips, lunchRow };
  }

  function lunchNear(c) {
    const ref = (c.lunchRow || c.rows[Math.floor(c.rows.length / 2)]).it;
    if (!ref.at) return null;
    return LL.FOOD.map((f) => ({ f, d: km(ref.at, FOODPOS[f.id] || LL.GEO[f.near[0]] || ref.at) })).sort((a, b) => a.d - b.d)[0].f.id;
  }

  /* shortest order: nearest neighbour from the start, then 2-opt */
  function optimise() {
    const pts = S.stops.map((s) => ({ s, at: item(s.id).at }));
    if (pts.length < 3 || pts.some((p) => !p.at)) return;
    const st = startPos() || pts[0].at;
    const left = pts.slice(), out = [];
    let cur = st;
    while (left.length) { left.sort((a, b) => km(cur, a.at) - km(cur, b.at)); const n = left.shift(); out.push(n); cur = n.at; }
    const cost = (o) => o.reduce((a, p, i) => a + km(i ? o[i - 1].at : st, p.at), 0);
    let best = out, improved = true;
    while (improved) {
      improved = false;
      for (let i = 0; i < best.length - 1; i++) for (let j = i + 1; j < best.length; j++) {
        const cand = best.slice(0, i).concat(best.slice(i, j + 1).reverse(), best.slice(j + 1));
        if (cost(cand) + 0.01 < cost(best)) { best = cand; improved = true; }
      }
    }
    S.stops = best.map((p) => p.s);
  }

  function mapsUrl() {
    const qs = S.stops.map((s) => item(s.id).q);
    if (!qs.length) return "#";
    const sp = startPos();
    const origin = sp ? `&origin=${sp[0]},${sp[1]}` : "";
    const way = qs.slice(0, -1).slice(0, 9);
    return `https://www.google.com/maps/dir/?api=1${origin}&destination=${encodeURIComponent(qs[qs.length - 1])}${way.length ? `&waypoints=${encodeURIComponent(way.join("|"))}` : ""}&travelmode=${MODES[S.mode].gm}`;
  }
  const shareUrl = () => `${location.origin}${location.pathname}#/visit/${encodeURIComponent([S.stops.map((s) => s.id).join(","), S.start.replace(":", ""), S.mode, S.from].join("~"))}`;

  /* ---------- page ---------- */
  function page(main, param, helpers) {
    ico = helpers.ico;
    load();
    fromParam(param);
    main.innerHTML = `
      <div class="dp wrap">
        <header class="dp__head">
          <p class="eyebrow">Plan a visit</p>
          <h1>Build your day</h1>
          <p class="lead">Pick the places, in your order. We work out the timings, the travel between stops and anything to watch out for.</p>
        </header>
        <section class="dp__presets" aria-label="Ready plans">
          ${PRESETS.map((p) => `<button type="button" class="dpp" data-preset="${p.id}"><span class="dpp__ph" data-ph="${p.photo}"></span><b>${esc(p.name)}</b><small>${esc(p.len)}</small></button>`).join("")}
        </section>
        <section class="dp__set" aria-label="Your day">
          <label><span>Day</span><input type="date" id="dp-date" min="${todayStr()}"></label>
          <label><span>Start</span><input type="time" id="dp-start" step="900"></label>
          <label class="dp__from"><span>From</span><select id="dp-from">${STARTS.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join("")}</select></label>
          <div class="dp__mode seg" role="group" aria-label="Getting around">${Object.entries(MODES).map(([k, m]) => `<button type="button" data-mode="${k}">${esc(m.label)}</button>`).join("")}</div>
        </section>
        <section class="dp__plan" id="dp-plan" aria-live="polite"></section>
        <div class="dp__picker" id="dp-picker" hidden>
          <div class="dp__pickhead"><b>Add places</b><input type="search" id="dp-q" placeholder="Search places and food" aria-label="Search places"><button type="button" class="btn btn--gold btn--sm" id="dp-done">Done</button></div>
          <div class="chips dp__tabs" role="tablist">${[["site", "Heritage"], ["modern", "Modern"], ["park", "Parks"], ["rest", "Shrines"], ["food", "Food"]].map(([k, l], i) => `<button type="button" data-tab="${k}"${i ? "" : ' class="is-on"'}>${l}</button>`).join("")}</div>
          <div class="dp__grid" id="dp-grid"></div>
        </div>
      </div>`;
    const $ = (s) => main.querySelector(s);
    main.querySelectorAll("[data-ph]").forEach((el) => el.appendChild(LL.UI.media(el.dataset.ph, { width: 330 })));
    $("#dp-date").value = S.date; $("#dp-start").value = S.start; $("#dp-from").value = S.from;
    const setMode = () => main.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("is-on", b.dataset.mode === S.mode));
    setMode();

    const locate = () => {
      if (S.from !== "me" || here || !navigator.geolocation) return;
      navigator.geolocation.getCurrentPosition((p) => { here = [p.coords.latitude, p.coords.longitude]; draw(); }, () => { S.from = "walled"; $("#dp-from").value = "walled"; save(); draw(); }, { timeout: 10000, maximumAge: 300000 });
    };
    const change = () => { S.date = $("#dp-date").value || todayStr(); S.start = $("#dp-start").value || "09:00"; S.from = $("#dp-from").value; save(); locate(); draw(); };
    ["#dp-date", "#dp-start", "#dp-from"].forEach((s) => $(s).addEventListener("change", change));
    main.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => { S.mode = b.dataset.mode; save(); setMode(); draw(); }));
    main.querySelectorAll("[data-preset]").forEach((b) => b.addEventListener("click", () => {
      if (S.stops.length && !confirm("Replace your current plan with this one?")) return;
      usePreset(b.dataset.preset); $("#dp-start").value = S.start; $("#dp-from").value = S.from; draw();
      $("#dp-plan").scrollIntoView({ behavior: "smooth", block: "start" });
    }));

    /* picker */
    let tab = "site";
    const picker = $("#dp-picker");
    const grid = () => {
      const q = $("#dp-q").value.trim().toLowerCase();
      const ids = ALL().filter((id) => { const it = item(id); return q ? it.name.toLowerCase().includes(q) : (tab === "site" ? it.kind === "site" : it.kind === tab); });
      const on = new Set(S.stops.map((s) => s.id));
      $("#dp-grid").innerHTML = ids.map((id) => { const it = item(id); return `<button type="button" class="dpg${on.has(id) ? " is-on" : ""}" data-add="${id}" aria-pressed="${on.has(id)}"><span class="dpg__ph" data-ph="${esc(it.photo)}"></span><span class="dpg__tick" aria-hidden="true">${on.has(id) ? "✓" : "+"}</span><b>${esc(it.name)}</b></button>`; }).join("") || `<p class="hint">Nothing found.</p>`;
      $("#dp-grid").querySelectorAll("[data-ph]").forEach((el) => el.appendChild(LL.UI.media(el.dataset.ph, { width: 330 })));
    };
    $("#dp-grid").addEventListener("click", (e) => {
      const b = e.target.closest("[data-add]"); if (!b) return;
      const id = b.dataset.add, i = S.stops.findIndex((s) => s.id === id);
      if (i >= 0) S.stops.splice(i, 1); else S.stops.push({ id });
      const on = i < 0;
      b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on); b.querySelector(".dpg__tick").textContent = on ? "✓" : "+";
      save(); draw();
    });
    main.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.tab; main.querySelectorAll("[data-tab]").forEach((x) => x.classList.toggle("is-on", x === b)); $("#dp-q").value = ""; grid(); }));
    $("#dp-q").addEventListener("input", grid);
    const openPicker = () => { picker.hidden = false; grid(); picker.scrollIntoView({ behavior: "smooth", block: "start" }); };
    $("#dp-done").addEventListener("click", () => { picker.hidden = true; $("#dp-plan").scrollIntoView({ behavior: "smooth", block: "start" }); });

    /* plan */
    const plan = $("#dp-plan");
    function draw() {
      if (!S.stops.length) {
        plan.innerHTML = `<div class="dp__empty"><b>Your day is empty</b><p>Tap a ready plan above, or add the places you want.</p><button type="button" class="btn btn--gold" data-act="add">+ Add places</button></div>`;
        return;
      }
      const c = compute();
      const m = MODES[S.mode];
      plan.innerHTML = `
        <div class="dp__sum">
          <div><b>${clock(toMin(S.start))} – ${clock(c.end)}</b><span>${S.stops.length} stop${S.stops.length > 1 ? "s" : ""} · about ${dur(Math.round(c.roadMin))} on the road</span></div>
          <a class="btn btn--gold btn--sm" href="${mapsUrl()}" target="_blank" rel="noopener">${ico("route")} Live traffic in Google Maps ↗</a>
        </div>
        ${c.tips.map((tp) => `<p class="dp__tip">${ico("eye")}<span>${esc(tp.text)}${tp.act ? ` <button type="button" class="linkish" data-act="${tp.k}">${esc(tp.act)}</button>` : ""}</span></p>`).join("")}
        <ol class="dpt">
          <li class="dpt__start"><span class="dpt__dot"></span><b>${esc(startName())}</b><time>${clock(toMin(S.start))}</time></li>
          ${c.rows.map((r, i) => `
            <li class="dpt__leg${r.lg.band === 2 ? " is-rush" : ""}">${ico(r.lg.mode === "walk" ? "foot" : "car")} ${r.lg.near ? `Walk · ${r.lg.min} min` : `≈ ${r.lg.min} min${r.lg.km ? ` · ${r.lg.km.toFixed(1)} km` : ""}${r.lg.band === 2 ? " · rush hour" : ""}`}</li>
            <li class="dpt__stop">
              <span class="dpt__ph" data-ph="${esc(r.it.photo)}"${r.it.ps ? ` data-start="${r.it.ps}"` : ""}></span>
              <div class="dpt__body">
                <time>${clock(r.arrive)} – ${clock(r.leave)}</time>
                <b>${r.it.href ? `<a href="${r.it.href}">${esc(r.it.name)}</a>` : esc(r.it.name)}</b>
                <small>${esc(r.it.sub || "")}${r.it.fee ? ` · ${esc(r.it.fee)}` : ""}</small>
                <div class="dpt__stay"><button type="button" data-act="less" data-i="${i}" aria-label="Less time here">−</button><span>${dur(r.stay)}</span><button type="button" data-act="more" data-i="${i}" aria-label="More time here">+</button></div>
                ${r.warn.map((w) => `<p class="dpt__warn">${esc(w)}</p>`).join("")}
              </div>
              <div class="dpt__ctl">
                <button type="button" data-act="up" data-i="${i}" aria-label="Move up"${i ? "" : " disabled"}>↑</button>
                <button type="button" data-act="down" data-i="${i}" aria-label="Move down"${i < c.rows.length - 1 ? "" : " disabled"}>↓</button>
                <button type="button" data-act="del" data-i="${i}" aria-label="Remove">✕</button>
              </div>
            </li>`).join("")}
          <li class="dpt__end"><span class="dpt__dot"></span><b>Done around ${clock(c.end)}</b><small>${c.roadKm ? `${Math.round(c.roadKm)} km of travel · ` : ""}travel times are estimates by ${esc(m.label.toLowerCase())}</small></li>
        </ol>
        <div class="dp__acts">
          <button type="button" class="btn btn--ghost btn--sm" data-act="add">+ Add places</button>
          ${S.stops.length > 2 ? `<button type="button" class="btn btn--ghost btn--sm" data-act="opt">Shortest order</button>` : ""}
          <button type="button" class="btn btn--ghost btn--sm" data-act="share">Share plan</button>
          <button type="button" class="btn btn--ghost btn--sm" data-act="clear">Clear</button>
        </div>
        <p class="hint">Timings and fees can change, so check with the place before you go. Hours on each place's page.</p>`;
      plan.querySelectorAll("[data-ph]").forEach((el) => el.appendChild(LL.UI.media(el.dataset.ph, { width: 330, start: +el.dataset.start || 0 })));
      plan._c = c;
    }
    plan.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-act]"); if (!b) return;
      const a = b.dataset.act, i = +b.dataset.i;
      if (a === "add") return openPicker();
      if (a === "up" && i > 0) [S.stops[i - 1], S.stops[i]] = [S.stops[i], S.stops[i - 1]];
      if (a === "down" && i < S.stops.length - 1) [S.stops[i + 1], S.stops[i]] = [S.stops[i], S.stops[i + 1]];
      if (a === "del") S.stops.splice(i, 1);
      if (a === "less" || a === "more") { const it = item(S.stops[i].id); const cur = S.stops[i].stay || it.stay; S.stops[i].stay = Math.max(15, Math.min(300, cur + (a === "more" ? 15 : -15))); }
      if (a === "opt") optimise();
      if (a === "clear") { if (!confirm("Clear your plan?")) return; S.stops = []; }
      if (a === "lunch") {
        const id = lunchNear(plan._c);
        if (id && !S.stops.some((s) => s.id === id)) { const at = plan._c.lunchRow ? plan._c.rows.indexOf(plan._c.lunchRow) + 1 : Math.ceil(S.stops.length / 2); S.stops.splice(at, 0, { id }); }
      }
      if (a === "share") {
        const url = shareUrl();
        try { if (navigator.share) { await navigator.share({ title: "My day in Lahore", url }); return; } await navigator.clipboard.writeText(url); b.textContent = "Link copied ✓"; } catch (err) { prompt("Copy this link:", url); }
        return;
      }
      save(); draw();
    });
    locate();
    draw();
  }

  /* add one place to the plan from anywhere (place pages, food cards) */
  function add(id) {
    load();
    if (item(id) && !S.stops.some((s) => s.id === id)) S.stops.push({ id });
    save();
    return S.stops.length;
  }
  const has = (id) => { load(); return S.stops.some((s) => s.id === id); };
  let toastT = 0;
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-dayadd]");
    if (!b) return;
    e.preventDefault();
    const n = add(b.dataset.dayadd);
    b.classList.add("is-on");
    b.textContent = "✓ In my day";
    let t = document.getElementById("dp-toast");
    if (!t) { t = document.createElement("div"); t.id = "dp-toast"; t.className = "dp-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.innerHTML = `Added. Your day has ${n} stop${n > 1 ? "s" : ""}. <a href="#/visit">See the plan →</a>`;
    t.classList.add("is-on");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("is-on"), 4000);
  });

  return { page, suggest, add, has, PRESETS };
})();
