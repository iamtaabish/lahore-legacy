/* =========================================================================
   LAHORE UNVEILED — CITY PAGES
   #/explore[/<cat>]   hub + one category (historical, modern, parks, events,
                       food, people, rest)
   #/place/<id>        a place: a teaser (one photo, a hint, practical info)
   #/placeall/<id>     everything about it
   #/person/<id>       a personality teaser, #/personall/<id> in full
   #/events[/past]     cultural events, upcoming / past, with filters
   #/visit             plan a visit: dates, time, interests, budget, mode
   ========================================================================= */

window.LL = window.LL || {};

LL.City = (function () {
  const { esc, media, cap, lightbox } = LL.UI;
  const $ = (s, r = document) => r.querySelector(s);
  const site = (id) => LL.SITES.find((s) => s.id === id);
  const place = (id) => LL.PLACES.find((p) => p.id === id);
  const person = (id) => LL.PEOPLE.find((p) => p.id === id);
  const maps = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  const hasPhoto = (k) => !!(k && (LL.ASSETS.locations[k] || LL.ASSETS.extras[k]));
  const siteZone = (s) => LL.SITE_ZONE[s.id] || LL.SITE_ZONE[s.area] || "mall";
  let ico = () => "";

  const CATS = {
    historical: { en: "Historical Places", ur: "تاریخی مقامات", line: "Mughal, Sikh and British Lahore — every monument worth the trip.", icon: "fort" },
    modern: { en: "Modern Places", ur: "جدید لاہور", line: "Arts centres, museums, markets, malls and cafés.", icon: "star" },
    parks: { en: "Parks & Famous Spots", ur: "پارک اور مشہور مقامات", line: "Gardens, zoos, forests and the spots everyone talks about.", icon: "leaf" },
    events: { en: "Cultural Events", ur: "ثقافتی تقریبات", line: "Festivals, book fairs, literature and ceremonies.", icon: "flag" },
    food: { en: "Food near Heritage", ur: "تاریخی جگہوں کے قریب کھانا", line: "Where to eat after the monuments.", icon: "cash" },
    people: { en: "Lahore Personalities", ur: "لاہور کی شخصیات", line: "The poets, saints, rulers and builders of the city.", icon: "me" },
    rest: { en: "Graveyards & Shrines", ur: "قبرستان اور مزارات", line: "Where Lahore's great names rest.", icon: "tomb" },
  };
  const KIND_CAT = { modern: "modern", park: "parks", rest: "rest" };
  const ENTRY_LABEL = { free: "Free entry", paid: "Paid entry", varies: "Varies by event", unknown: "Fee not confirmed" };

  /* ---------------- shared bits ---------------- */
  const initials = (n) => n.replace(/\(.*?\)/g, "").replace(/^(Allama|Hazrat|Madam|Sir|Maharaja|Shrine of|Tomb of)\s+/i, "").split(/[\s&]+/).filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join("");
  function art(name, icon) {
    return `<div class="xart" aria-hidden="true"><span class="xart__mark">${esc(initials(name))}</span>${icon ? `<span class="xart__ico">${ico(icon)}</span>` : ""}</div>`;
  }
  /* photo if we have one, otherwise a drawn card; photos never block the page */
  function photo(el) {
    el.querySelectorAll("[data-xph]").forEach((box) => {
      const k = box.dataset.xph;
      if (!hasPhoto(k)) return;
      const m = media(k, { width: +box.dataset.w || 500, start: +box.dataset.start || 0, eager: box.hasAttribute("data-eager") });
      box.appendChild(m);
    });
  }
  /* a row of real photos: gallery items from..from+n, each opens full size */
  function gallery(key, from = 1, n = 3, more) {
    const total = hasPhoto(key) ? LL.Photos.candidates(key, 500).length : 0;
    if (total < 2) return "";
    const start = total > n ? from : Math.min(from, Math.max(0, total - n));
    const shown = Math.min(n, total - start);
    const extra = more && total > start + shown ? total - start - shown : 0;
    return `<section class="xgal"><h2 class="xgal__h">${ico("eye")} Photos</h2>
      <div class="strip xgal__strip" data-xgal="${esc(key)}" data-from="${start}" data-n="${shown}">${extra ? `<a class="strip__item strip__more" href="${more}"><span class="strip__veil">${ico("eye")}<b>+${extra}</b><small>more photos</small></span></a>` : ""}</div></section>`;
  }
  function fillGalleries(el) {
    el.querySelectorAll("[data-xgal]").forEach((box) => {
      const key = box.dataset.xgal, from = +box.dataset.from, n = +box.dataset.n;
      const list = LL.Photos.candidates(key, 500);
      const moreTile = box.querySelector(".strip__more");
      for (let i = from; i < from + n; i++) {
        const b = document.createElement("button");
        b.type = "button"; b.className = "strip__item";
        b.setAttribute("aria-label", cap(list[i]) || "Photo");
        b.appendChild(media(key, { width: 500, start: i, label: false }));
        if (cap(list[i])) b.insertAdjacentHTML("beforeend", `<span>${esc(cap(list[i]))}</span>`);
        b.addEventListener("click", () => lightbox(key, i));
        box.insertBefore(b, moreTile);
        // a file that will not load makes the resolver fall through to the next one:
        // drop that tile instead of showing a repeat
        const want = list[i];
        LL.Photos.resolve(key, 500, i).then((got) => { if (!got || (got.url !== want.url && got.url !== want.alt)) b.remove(); });
      }
      if (moreTile && list[from + n]) { const m = media(key, { width: 330, start: from + n, label: false }); m.classList.add("strip__blur"); moreTile.prepend(m); }
    });
  }
  const href = (it) => it.kind ? `#/place/${it.id}` : `#/site/${it.id}`;
  function card(it, opt = {}) {
    const isSite = !it.kind;
    const name = it.name.en, ur = it.name.ur;
    const chip = isSite ? (it.era && it.era.en) : it.cat;
    const line = isSite ? (it.line && it.line.en) : it.hint;
    const ph = isSite ? it.id : it.photo;
    const free = !isSite && it.entry === "free";
    return `<a class="xc${opt.wide ? " xc--wide" : ""}" href="${href(it)}">
      <span class="xc__ph" data-xph="${esc(ph || "")}">${art(name, CATS[KIND_CAT[it.kind] || "historical"].icon)}</span>
      <span class="xc__shade" aria-hidden="true"></span>
      <span class="xc__top"><span class="xc__chip">${esc(chip || "")}</span>${free ? `<span class="xc__chip xc__chip--free">Free</span>` : ""}</span>
      <span class="xc__body">
        <b class="xc__name">${esc(name)}</b>
        <span class="xc__line">${esc(line || "")}</span>
      </span></a>`;
  }
  function personCard(p) {
    return `<a class="pc" href="#/person/${p.id}">
      <span class="pc__ph" data-xph="${esc(p.photo || "")}">${art(p.name.en)}</span>
      <span class="pc__body"><small>${esc(p.role)} · ${esc(p.years)}</small><b>${esc(p.name.en)}</b></span></a>`;
  }
  function foodCard(f) {
    const near = f.near.map(site).filter(Boolean);
    const ph = f.photo || (near[0] && near[0].id);
    return `<div class="fc">
      <span class="fc__ph" data-xph="${esc(ph || "")}"${f.ps ? ` data-start="${f.ps}"` : ""}>${art(f.name, "cash")}<span class="fc__shade" aria-hidden="true"></span>
        <span class="fc__over"><b>${esc(f.name)}</b><small>${esc(f.where)}</small></span></span>
      <p class="fc__known">${esc(f.known)}</p>
      <span class="fc__near">Near ${near.map((s) => `<a href="#/site/${s.id}">${esc(s.name.en)}</a>`).join(", ")}</span>
      <span class="fc__hours">${ico("clock")} ${esc(f.hours)}</span>
      <span class="fc__foot"><a class="fc__map" href="${maps(f.name + ", " + f.where + ", Lahore")}" target="_blank" rel="noopener">${ico("pin")} Directions ↗</a>
        <button type="button" class="fc__add" data-dayadd="${esc(f.id)}">+ My day</button></span>
    </div>`;
  }

  /* ---------------- events: dates ---------------- */
  const DAY = 86400000;
  const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const D = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d || 1); };
  const fmt = (d, o) => d.toLocaleDateString("en-GB", o || { day: "numeric", month: "short", year: "numeric" });
  function nextDate(e, from = today0()) {
    if (e.daily) return from;
    if (e.weekly != null) { const d = new Date(from); d.setDate(d.getDate() + ((e.weekly - d.getDay() + 7) % 7)); return d; }
    if (e.start) { const s = D(e.start), en = e.end ? D(e.end) : s; return en < from ? null : (s < from ? from : s); }
    if (e.month) { const s = D(e.month + "-01"), en = new Date(s.getFullYear(), s.getMonth() + 1, 0); return en < from ? null : s; }
    return null;
  }
  const isPast = (e) => !e.daily && e.weekly == null && nextDate(e) === null;
  function when(e) {
    if (e.daily || e.weekly != null) return e.time;
    const moon = e.moon ? " · expected, by moon sighting" : "";
    if (e.start) { const s = D(e.start); return (e.end ? `${fmt(s, { day: "numeric", month: "short" })} – ${fmt(D(e.end))}` : fmt(s)) + moon; }
    if (e.month) return `${fmt(D(e.month + "-01"), { month: "long", year: "numeric" })} · ${e.moon ? "expected, by moon sighting" : "dates TBA"}`;
    return "Date TBA";
  }
  const STATUS = {
    verified: ["Verified", "ok"], listed: ["Listed — not yet confirmed", "warn"], tradition: ["Regular tradition", "trad"],
  };
  const PRICE = { free: "Free", paid: "Ticketed", unknown: "Price not confirmed", varies: "Varies" };
  function eventCard(e, opt = {}) {
    const nd = nextDate(e), st = STATUS[e.status];
    const d = nd && !e.daily && e.weekly == null ? nd : e.start ? D(e.start) : null;
    const link = e.place ? `#/place/${e.place}` : e.site ? `#/site/${e.site}` : null;
    const ph = e.photo || (e.place ? (place(e.place) || {}).photo : e.site) || "day";
    return `<article class="ec${opt.compact ? " ec--compact" : ""}">
      <div class="ec__ph" data-xph="${esc(ph || "day")}" data-w="500"${e.ps ? ` data-start="${e.ps}"` : ""}>${art(e.title, "flag")}</div>
      <div class="ec__date">${d ? `<b>${d.getDate()}</b><span>${fmt(d, { month: "short" })}</span>` : e.weekly != null || e.daily ? `<b>${ico("clock")}</b><span>${e.daily ? "Daily" : "Weekly"}</span>` : `<b>?</b><span>TBA</span>`}</div>
      <div class="ec__body">
        <span class="ec__cat">${esc(e.cat)}</span>
        <h3>${esc(e.title)}</h3>
        <p class="ec__when">${ico("clock")} ${esc(when(e))}</p>
        <p class="ec__venue">${ico("pin")} ${link ? `<a href="${link}">${esc(e.venue)}</a>` : esc(e.venue)}</p>
        ${opt.compact ? "" : `<p class="ec__about">${esc(e.about)}</p>`}
        <div class="ec__tags">
          <span class="tag tag--${st[1]}">${st[0]}</span>
          <span class="tag">${PRICE[e.price] || "Price not confirmed"}</span>
          ${opt.compact ? "" : `<span class="tag" title="Family/solo access is shown only when the organiser confirms it">Access: ${esc(e.access)}</span>`}
          ${e.source && !opt.compact ? `<a class="tag tag--src" href="${esc(e.source)}" target="_blank" rel="noopener">Source ↗</a>` : ""}
        </div>
      </div></article>`;
  }
  function upcoming() {
    return LL.EVENTS.filter((e) => !isPast(e)).map((e) => ({ e, d: nextDate(e) })).sort((a, b) => a.d - b.d || (a.e.daily ? 1 : 0) - (b.e.daily ? 1 : 0)).map((x) => x.e);
  }
  /* only verified events or standing traditions, in the next 7 days */
  function thisWeek() {
    const end = new Date(today0().getTime() + 7 * DAY);
    return upcoming().filter((e) => (e.status === "verified" || e.status === "tradition") && nextDate(e) < end);
  }

  /* ---------------- home sections ---------------- */
  function row(id, cat, cards, more) {
    const c = CATS[cat];
    return `<section class="row xrow" id="${id}">
      <div class="row__head wrap"><div><h2>${esc(c.en)}</h2><p>${esc(c.line)}</p></div>
      <a class="row__more" href="${more}">See all ${ico("route")}</a></div>
      <div class="row__scroll">${cards}</div></section>`;
  }
  function homeSections() {
    const H = ["badshahi-mosque", "lahore-fort", "wazir-khan-mosque", "shalimar-gardens", "jahangir-tomb", "minar-e-pakistan"].map(site).filter(Boolean);
    const by = (k) => LL.PLACES.filter((p) => p.kind === k);
    const wk = thisWeek();
    const soon = wk.length ? wk : upcoming().slice(0, 3);
    return `
      <section class="wrap week" id="week">
        <div class="week__head"><div><p class="eyebrow">${wk.length ? "Coming up this week" : "Coming up next"}</p><h2>What's on in Lahore</h2></div>
          <a class="row__more" href="#/events">All events ${ico("route")}</a></div>
        ${soon.length ? `<div class="week__list">${soon.map((e) => eventCard(e, { compact: true })).join("")}</div>` : `<p class="hint"><a href="#/events">See everything listed →</a></p>`}
        <p class="week__checked">Only verified events and standing traditions · last checked ${esc(LL.BRAND.checked)}</p>
      </section>

      ${row("h-hist", "historical", H.map((s) => card(s)).join(""), "#/explore/historical")}

      <section class="wrap dpband" id="plan-weekend">
        <div class="dpband__head"><div><p class="eyebrow">Plan your day</p><h2>Pick a day out, then make it yours</h2></div>
          <a class="row__more" href="#/visit">Build your own ${ico("route")}</a></div>
        <div class="dpband__grid">${LL.DayPlan.PRESETS.slice(0, 6).map((p) => `<a class="dpb" href="#/visit/preset-${p.id}"><span class="dpb__ph" data-xph="${esc(p.photo)}" data-w="500">${art(p.name)}</span><span class="dpb__shade" aria-hidden="true"></span><span class="dpb__body"><small>${esc(p.len)} · ${p.stops.length} stops</small><b>${esc(p.name)}</b></span></a>`).join("")}</div>
      </section>

      <section class="row xrow" id="h-food">
        <div class="row__head wrap"><div><h2>${CATS.food.en}</h2><p>${CATS.food.line}</p></div>
        <a class="row__more" href="#/explore/food">See all ${ico("route")}</a></div>
        <div class="row__scroll row__scroll--food">${LL.FOOD.slice(0, 6).map(foodCard).join("")}</div></section>
      ${row("h-modern", "modern", by("modern").slice(0, 6).map((p) => card(p)).join(""), "#/explore/modern")}
      ${row("h-parks", "parks", by("park").slice(0, 6).map((p) => card(p)).join(""), "#/explore/parks")}
      ${row("h-people", "people", LL.PEOPLE.slice(0, 8).map(personCard).join(""), "#/explore/people")}
      ${row("h-rest", "rest", by("rest").slice(0, 6).map((p) => card(p)).join(""), "#/explore/rest")}`;
  }
  function wireHome(root) {
    photo(root);
  }

  /* ---------------- explore ---------------- */
  function page(head, body) {
    return `<div class="xpage">
      <header class="xhead wrap"><a class="back" href="${head.back || "#/explore"}">← ${esc(head.backLabel || "Explore")}</a>
        <p class="eyebrow">${esc(head.eyebrow || "")}</p><h1>${esc(head.title)}</h1>
        ${head.lead ? `<p class="lead">${esc(head.lead)}</p>` : ""}</header>${body}</div>`;
  }
  function explore(cat) {
    const main = $("#main");
    if (cat === "events") { location.hash = "#/events"; return; }
    if (!cat || !CATS[cat]) {
      main.innerHTML = page({ back: "#/", backLabel: "Home", eyebrow: "Explore Lahore", title: "Every side of the city", lead: LL.BRAND.tagline }, `
        <div class="hub wrap">${Object.entries(CATS).map(([k, c]) => {
          const n = k === "historical" ? LL.SITES.length : k === "events" ? upcoming().length : k === "food" ? LL.FOOD.length : k === "people" ? LL.PEOPLE.length : LL.PLACES.filter((p) => KIND_CAT[p.kind] === k).length;
          return `<a class="hub__tile" href="${k === "events" ? "#/events" : "#/explore/" + k}"><span class="hub__ico">${ico(c.icon)}</span><b>${esc(c.en)}</b><small>${n} ${k === "events" ? "upcoming" : k === "people" ? "people" : "places"}</small><p>${esc(c.line)}</p></a>`;
        }).join("")}</div>`);
      return;
    }
    const c = CATS[cat];
    let items, body;
    if (cat === "historical") {
      body = `<div class="wrap">${toolbar(false)}${LL.AREAS.map((a) => {
        const list = LL.SITES.filter((s) => s.area === a.id);
        return list.length ? `<h3 class="xgroup">${esc(a.name.en)} <small>${list.length} places</small></h3><div class="xgrid">${list.map((s) => card(s)).join("")}</div>` : "";
      }).join("")}</div>`;
    } else if (cat === "people") {
      body = `<div class="wrap"><div class="pgrid">${LL.PEOPLE.map(personCard).join("")}</div></div>`;
    } else if (cat === "food") {
      body = `<div class="wrap"><p class="notice">${ico("cash")} We don't list menu prices, as they change often. Hours are as listed by the restaurants; confirm before you go.</p>
        <div class="fgrid">${LL.FOOD.map(foodCard).join("")}</div></div>`;
    } else {
      items = LL.PLACES.filter((p) => KIND_CAT[p.kind] === cat);
      const zones = [...new Set(items.map((p) => p.zone))];
      body = `<div class="wrap">${toolbar(true, zones)}<div class="xgrid" id="xgrid">${items.map((p) => card(p)).join("")}</div>
        <p class="hint" id="xnone" hidden>Nothing matches. Try another filter.</p></div>`;
    }
    main.innerHTML = page({ back: "#/explore", eyebrow: "Explore", title: c.en, ur: c.ur, lead: c.line }, body);
    photo(main);
    if (items) wireFilters(items);
    else wireSearchOnly();
  }
  function toolbar(withFilters, zones) {
    return `<div class="xbar">
      <label class="xbar__search">${ico("search")}<input type="search" id="xq" placeholder="Search by name" aria-label="Search by name"></label>
      ${withFilters ? `<div class="chips" id="xzones" role="group" aria-label="Area"><button data-z="" aria-pressed="true">All areas</button>${zones.map((z) => `<button data-z="${z}" aria-pressed="false">${esc(LL.ZONES[z].en)}</button>`).join("")}</div>
      <label class="xbar__free"><input type="checkbox" id="xfree"> Free entry only</label>` : ""}</div>`;
  }
  function wireSearchOnly() {
    const q = $("#xq"); if (!q) return;
    q.addEventListener("input", () => {
      const k = q.value.trim().toLowerCase();
      document.querySelectorAll(".xgrid .xc").forEach((a) => { a.hidden = k && !a.textContent.toLowerCase().includes(k); });
      document.querySelectorAll(".xgroup").forEach((h) => { h.hidden = [...h.nextElementSibling.children].every((c) => c.hidden); h.nextElementSibling.hidden = h.hidden; });
    });
  }
  function wireFilters(items) {
    let zone = "";
    const q = $("#xq"), free = $("#xfree"), grid = $("#xgrid");
    const draw = () => {
      const k = q.value.trim().toLowerCase();
      [...grid.children].forEach((el, i) => {
        const p = items[i];
        el.hidden = !!((zone && p.zone !== zone) || (free.checked && p.entry !== "free") || (k && !(p.name.en + " " + p.name.ur + " " + p.cat).toLowerCase().includes(k)));
      });
      $("#xnone").hidden = [...grid.children].some((c) => !c.hidden);
    };
    $("#xzones").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      zone = b.dataset.z;
      $("#xzones").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      draw();
    });
    q.addEventListener("input", draw); free.addEventListener("change", draw);
  }

  /* ---------------- a place: teaser, then everything ---------------- */
  function info(p) {
    return `<dl class="quick xquick">
      <div><dt>Area</dt><dd>${esc(LL.ZONES[p.zone].en)}</dd></div>
      <div><dt>Hours</dt><dd>${esc(p.hours)}</dd></div>
      <div><dt>Entry</dt><dd>${esc(p.fee || ENTRY_LABEL[p.entry])}</dd></div>
      <div><dt>Best time</dt><dd>${esc(p.best)}</dd></div></dl>`;
  }
  function placePage(id) {
    const p = place(id);
    if (!p) { location.hash = "#/explore"; return; }
    const cat = CATS[KIND_CAT[p.kind]];
    const ev = LL.EVENTS.filter((e) => e.place === p.id && !isPast(e));
    $("#main").innerHTML = `<article class="xplace">
      <header class="xplace__hero"><div class="xplace__ph" data-xph="${esc(p.photo || "")}" data-w="1280" data-eager>${art(p.name.en, cat.icon)}</div>
        <div class="xplace__title wrap-narrow"><a class="back" href="#/explore/${KIND_CAT[p.kind]}">← ${esc(cat.en)}</a>
          <p class="eyebrow">${esc(p.cat)} · ${esc(LL.ZONES[p.zone].en)}</p><h1>${esc(p.name.en)}</h1></div></header>
      <div class="wrap-narrow xplace__body">
        <p class="teaser">${esc(p.about)}</p>
        ${gallery(p.photo, 1, 3, `#/placeall/${p.id}`)}
        <div class="mystery"><span class="mystery__ico">${ico("eye")}</span><div><small>A clue before you go</small><p>${esc(p.hint)}</p></div></div>
        ${info(p)}
        <div class="actions"><a class="btn btn--gold btn--sm" href="${maps(p.q)}" target="_blank" rel="noopener">${ico("pin")} Directions ↗</a>
          <button type="button" class="btn btn--ghost btn--sm" data-dayadd="${esc(p.id)}">${ico("plan")} + Add to my day</button></div>
        ${ev.length ? `<section class="block"><h2>Happening here</h2>${ev.map((e) => eventCard(e)).join("")}</section>` : ""}
        <section class="sealed"><h2>Some things are better seen in person</h2>
          <p>We have kept the full story, ${p.notable ? "the notable names, " : ""}and our visiting tips for the end — or for the day you get there.</p>
          <ul class="sealed__list"><li>${ico("book")} The full story</li>${p.notable ? `<li>${ico("me")} ${p.notable.length} notable names</li>` : ""}<li>${ico("star")} ${p.tips.length} insider tip${p.tips.length === 1 ? "" : "s"}</li></ul></section>
        ${nearby(p)}
        <a class="reveal-link" href="#/placeall/${p.id}">Show all information →</a>
      </div></article>`;
    photo($("#main"));
    fillGalleries($("#main"));
  }
  function placeAll(id) {
    const p = place(id);
    if (!p) { location.hash = "#/explore"; return; }
    const linked = p.link && site(p.link);
    const who = LL.PEOPLE.filter((x) => x.places.some(([t, i]) => t === "place" && i === p.id));
    $("#main").innerHTML = page({ back: `#/place/${p.id}`, backLabel: p.name.en, eyebrow: "All information", title: p.name.en, ur: p.name.ur }, `
      <div class="wrap-narrow learn__body">
        <div class="xall__ph" data-xph="${esc(p.photo || "")}" data-w="960">${art(p.name.en)}</div>
        <section class="learn__section"><h2 class="learn__h2">The full story</h2><p>${esc(p.more)}</p></section>
        ${gallery(p.photo, 1, 99)}
        ${p.notable ? `<section class="learn__section"><h2 class="learn__h2">Notable names</h2><ul class="xlist">${p.notable.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></section>` : ""}
        ${who.length ? `<section class="learn__section"><h2 class="learn__h2">People linked to this place</h2><div class="pgrid pgrid--sm">${who.map(personCard).join("")}</div></section>` : ""}
        <section class="learn__section"><h2 class="learn__h2">Before you go</h2>${info(p)}<ul class="xlist">${p.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          ${linked ? `<p>Inside: <a href="#/site/${linked.id}">${esc(linked.name.en)} →</a></p>` : ""}
          <p class="hint">Checked ${esc(LL.BRAND.checked)}. Timings and fees change — confirm locally.</p></section>
        <div class="learn__back-cta"><a class="btn btn--gold" href="${maps(p.q)}" target="_blank" rel="noopener">${ico("pin")} Directions ↗</a></div>
      </div>`);
    photo($("#main"));
    fillGalleries($("#main"));
  }
  function nearby(p) {
    const list = LL.PLACES.filter((x) => x.id !== p.id && x.zone === p.zone).slice(0, 4);
    const sites = LL.SITES.filter((s) => siteZone(s) === p.zone).slice(0, 4 - Math.min(list.length, 2));
    const all = list.slice(0, 2).concat(sites).concat(list.slice(2)).slice(0, 4);
    if (!all.length) return "";
    return `<section class="block"><h2>Also in ${esc(LL.ZONES[p.zone].en)}</h2><div class="xgrid xgrid--4">${all.map((x) => card(x)).join("")}</div></section>`;
  }

  /* ---------------- personalities ---------------- */
  function meet(p) {
    return p.places.map(([t, id]) => t === "site" ? site(id) : place(id)).filter(Boolean);
  }
  function personPage(id) {
    const p = person(id);
    if (!p) { location.hash = "#/explore/people"; return; }
    const m = meet(p);
    $("#main").innerHTML = `<article class="xperson wrap-narrow">
      <a class="back" href="#/explore/people">← Lahore Personalities</a>
      <div class="xperson__card"><div class="xperson__ph" data-xph="${esc(p.photo || "")}" data-w="960">${art(p.name.en)}</div>
        <div><p class="eyebrow">${esc(p.role)} · ${esc(p.years)}</p><h1>${esc(p.name.en)}</h1></div></div>
      <p class="teaser">${esc(p.about)}</p>
      ${gallery(p.photo, 1, 3, `#/personall/${p.id}`)}
      <div class="mystery"><span class="mystery__ico">${ico("eye")}</span><div><small>Did you know?</small><p>${esc(p.hint)}</p></div></div>
      ${m.length ? `<section class="block"><h2>Find ${esc(p.name.en.split(" (")[0])} in Lahore</h2><div class="xgrid xgrid--4">${m.map((x) => card(x)).join("")}</div></section>` : ""}
      <a class="reveal-link" href="#/personall/${p.id}">Read the full life story →</a>
    </article>`;
    photo($("#main"));
    fillGalleries($("#main"));
  }
  function personAll(id) {
    const p = person(id);
    if (!p) { location.hash = "#/explore/people"; return; }
    $("#main").innerHTML = page({ back: `#/person/${p.id}`, backLabel: p.name.en, eyebrow: `${p.role} · ${p.years}`, title: p.name.en, ur: p.name.ur }, `
      <div class="wrap-narrow learn__body">${p.photo ? `<div class="xall__ph" data-xph="${esc(p.photo)}" data-w="960">${art(p.name.en)}</div>` : ""}<section class="learn__section"><h2 class="learn__h2">Life & legacy</h2><p>${esc(p.more)}</p></section>
      ${gallery(p.photo, 1, 99)}
      ${meet(p).length ? `<section class="learn__section"><h2 class="learn__h2">Places connected to them</h2><ul class="xlist">${meet(p).map((x) => `<li><a href="${href(x)}">${esc(x.name.en)}</a></li>`).join("")}</ul></section>` : ""}
      <p class="hint">Written from published biographies.</p></div>`);
    photo($("#main"));
    fillGalleries($("#main"));
  }

  /* ---------------- events page ---------------- */
  function eventsPage(tab) {
    const past = tab === "past";
    const list = past ? LL.EVENTS.filter(isPast).sort((a, b) => D(b.start || b.month + "-01") - D(a.start || a.month + "-01")) : upcoming();
    const cats = [...new Set(LL.EVENTS.map((e) => e.cat))];
    const venues = [...new Set(LL.EVENTS.map((e) => e.venue))];
    $("#main").innerHTML = page({ back: "#/", backLabel: "Home", eyebrow: "What's on", title: "Cultural Events", ur: "ثقافتی تقریبات", lead: "Festivals, book fairs, literature and ceremonies. We mark what is verified, and never guess who can attend." }, `
      <div class="wrap">
        <div class="tabs" role="tablist"><a role="tab" href="#/events" aria-selected="${!past}">Upcoming</a><a role="tab" href="#/events/past" aria-selected="${past}">Past</a></div>
        <div class="xbar xbar--ev">
          <label>Date<select id="ef-date"><option value="">Any time</option><option value="7">Next 7 days</option><option value="30">Next 30 days</option><option value="90">Next 3 months</option></select></label>
          <label>Category<select id="ef-cat"><option value="">All</option>${cats.map((c) => `<option>${esc(c)}</option>`).join("")}</select></label>
          <label>Price<select id="ef-price"><option value="">Any</option><option value="free">Free only</option><option value="paid">Ticketed</option></select></label>
          <label>Venue<select id="ef-venue"><option value="">All venues</option>${venues.map((v) => `<option>${esc(v)}</option>`).join("")}</select></label>
          <label>Access<select id="ef-access"><option value="">Family or solo</option><option value="family">Family</option><option value="solo">Solo</option></select></label>
        </div>
        <p class="notice" id="ef-note" hidden>${ico("me")} Access rules are shown only when the organiser confirms them. None are confirmed yet, so this filter shows events with access <b>Not confirmed</b>.</p>
        <div class="elist" id="elist">${list.map((e) => eventCard(e)).join("") || `<p class="hint">Nothing here yet.</p>`}</div>
        <p class="hint" id="enone" hidden>No events match these filters.</p>
        <section class="block cinemas"><h2>${ico("eye")} Cinemas in Lahore</h2><p class="hint">Check each cinema's own app or website for showtimes.</p>
          <ul class="cinema-list">${LL.CINEMAS.map((c) => `<li><b>${esc(c.name)}</b><span>${esc(c.where)}</span></li>`).join("")}</ul></section>
        <p class="hint">Last checked ${esc(LL.BRAND.checked)}. Listings marked "not yet confirmed" come from public calendars — confirm with the organiser or venue before you go.</p>
      </div>`);
    const els = $("#elist");
    const f = () => {
      const days = +$("#ef-date").value, cat = $("#ef-cat").value, price = $("#ef-price").value, venue = $("#ef-venue").value, acc = $("#ef-access").value;
      $("#ef-note").hidden = !acc;
      const lim = days ? new Date(today0().getTime() + days * DAY) : null;
      [...els.querySelectorAll(".ec")].forEach((el, i) => {
        const e = list[i];
        const nd = nextDate(e);
        el.hidden = !!((lim && (!nd || nd > lim)) || (cat && e.cat !== cat) || (price && e.price !== price) || (venue && e.venue !== venue));
      });
      $("#enone").hidden = [...els.children].some((c) => !c.hidden);
    };
    photo($("#main"));
    ["#ef-date", "#ef-cat", "#ef-price", "#ef-venue", "#ef-access"].forEach((s) => $(s).addEventListener("change", f));
    if (past) $("#ef-date").disabled = true;
  }

  /* ---------------- search across the whole city ---------------- */
  function search(term) {
    const k = String(term || "").toLowerCase().trim();
    if (!k) return [];
    const hits = [];
    LL.PLACES.forEach((p) => { const n = p.name.en.toLowerCase(); if (n.includes(k) || p.name.ur.includes(k) || p.cat.toLowerCase().includes(k)) hits.push({ href: `#/place/${p.id}`, name: p.name.en, sub: p.cat, score: n.startsWith(k) ? 3 : 1, ph: p.photo }); });
    LL.PEOPLE.forEach((p) => { const n = p.name.en.toLowerCase(); if (n.includes(k) || p.name.ur.includes(k)) hits.push({ href: `#/person/${p.id}`, name: p.name.en, sub: p.role, score: n.startsWith(k) ? 3 : 1, ph: p.photo }); });
    LL.EVENTS.filter((e) => !isPast(e)).forEach((e) => { if (e.title.toLowerCase().includes(k)) hits.push({ href: "#/events", name: e.title, sub: "Event · " + when(e), score: 1 }); });
    return hits.sort((a, b) => b.score - a.score);
  }

  function render(r, helpers) {
    ico = helpers.ico;
    if (r.page === "explore") return explore(r.param);
    if (r.page === "place") return placePage(r.param);
    if (r.page === "placeall") return placeAll(r.param);
    if (r.page === "person") return personPage(r.param);
    if (r.page === "personall") return personAll(r.param);
    if (r.page === "events") return eventsPage(r.param);
    if (r.page === "visit") return LL.DayPlan.page($("#main"), r.param, { ico });
  }
  const PAGES = ["explore", "place", "placeall", "person", "personall", "events", "visit"];
  function title(r) {
    const B = LL.BRAND.name;
    if (r.page === "place" || r.page === "placeall") { const p = place(r.param); if (p) return [`${p.name.en}, Lahore — ${p.cat} | ${B}`, `${p.name.en}: ${p.about}`]; }
    if (r.page === "person" || r.page === "personall") { const p = person(r.param); if (p) return [`${p.name.en} — ${p.role} of Lahore | ${B}`, p.about]; }
    if (r.page === "events") return [`Cultural Events in Lahore — What's On | ${B}`, "Upcoming festivals, book fairs, literature events and ceremonies in Lahore, with what is verified clearly marked."];
    if (r.page === "visit") return [`Plan a Visit to Lahore — 2 Hours to a Week | ${B}`, "Build your own Lahore plan by dates, time, interests, budget and travel mode."];
    if (r.page === "explore") { const c = CATS[r.param]; return [`${c ? c.en + " in Lahore" : "Explore Lahore"} | ${B}`, c ? c.line : LL.BRAND.tagline]; }
    return null;
  }
  return { render, PAGES, title, homeSections, wireHome, search, setIco: (f) => { ico = f; }, photo, foodCard };
})();
