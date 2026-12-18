/* =========================================================================
   ARCHIVED — "Me" page, points, ranks and badges (from js/app.js)
   Not loaded by the site. Kept for reference only. See ../README.md.
   ========================================================================= */

/* ---- header with the points pill (before points were removed) ---- */
  /* ---------------- header ---------------- */
  function header() {
    [["places", "Explore"], ["plan", "Plan"], ["events", "Events"], ["me", null]].forEach(([k, label]) => {
      const a = $(`#nav-${k}`); if (a) a.innerHTML = `${ico(k === "events" ? "flag" : k)}<span>${label || t(k)}</span>`;
    });
    $("#footer-lang").textContent = "";
    const n = LL.Progress.stampCount(), rk = LL.Game.rank();
    const pct = Math.round(rk.pct * 100);
    const toNextTxt = rk.next ? ` · ${rk.toNext} pts to ${rk.next.en}` : "";
    $("#progress-pill").innerHTML = `<span class="pill__seal">${ico("crown")}</span><span class="pill__score"><b>${rk.points}</b><small class="pill__pts-label">pts</small></span><span class="pill__rank">${esc(rk.en)}</span><span class="pill__bar" style="--pct:${pct}%"></span>`;
    $("#progress-pill").title = `${rk.en} · ${rk.points} pts${toNextTxt} · ` + t("progressLine", LL.Progress.seenCount(), n, TOTAL());
    $("#progress-pill").classList.toggle("pill--near-rank", pct > 80 && !!rk.next);
    const ft = $("#footer-text"); if (ft) ft.textContent = t("footer");
    const r = route();
    const navOf = { site: "home", learn: "home", explore: "home", place: "home", placeall: "home", person: "home", personall: "home", visit: "plan" };
    document.querySelectorAll(".nav a").forEach((a) => a.classList.toggle("is-active", a.dataset.r === (navOf[r.page] || r.page)));
  }

/* ---- nudge under a place: stamps still needed for the area badge ---- */
  /* nudge showing how many more stamps needed for the area badge */
  function badgeNudge(id) {
    const s = site(id);
    if (!s) return;
    const b = LL.Game.BADGES.find((x) => x.id === `area-${s.area}`);
    if (!b) return;
    const [have, need] = b.prog();
    const left = need - have;
    if (left <= 0 || have === 0) return; // done or not started at all yet
    const box = $("#been");
    if (!box) return;
    const nudge = document.createElement("p");
    nudge.className = "badge-nudge";
    nudge.innerHTML = `${ico("stamp")} <b>${left}</b> more stamp${left === 1 ? "" : "s"} to earn <b>${esc(b.en)}</b>`;
    box.appendChild(nudge);
  }

/* ---- "I've been here" box with GPS check-in and points ---- */
  async function beenBox(id) {
    const box = $("#been");
    if (!box) return;
    /* Check if geolocation permission is already denied so we can show the right UI */
    let locDenied = false;
    if (navigator.permissions) {
      try {
        const perm = await navigator.permissions.query({ name: "geolocation" });
        locDenied = perm.state === "denied";
        perm.onchange = () => beenBox(id);
      } catch {}
    }
    const st = LL.Game.status(id), G = LL.Game.PTS;
    if (st.visited) {
      box.className = "been is-done";
      box.innerHTML = `<span class="been__icon">${ico("check")}</span>
        <div><b>${t(st.gps ? "beenVerified" : "beenDone")}</b><p>${t("beenDate", LL.Progress.state.visited[id].d)}${st.gps ? "" : ` · <button class="linkish" data-a="gps">${t("beenVerify")}</button>`}${st.gps ? "" : ` · <button class="linkish" data-a="undo">${t("undo")}</button>`}</p></div>`;
    } else {
      const gpsBtn = locDenied
        ? `<button class="btn btn--ghost btn--sm been__loc-off" disabled title="${t("locDeniedTip")}">${ico("pin")} ${t("locDeniedBtn")}</button>`
        : `<button class="btn btn--gold btn--sm" data-a="gps">${ico("pin")} ${t("beenGps")}</button>`;
      box.className = "been";
      box.innerHTML = `<span class="been__icon">${ico("pin")}</span>
        <div><b>${t("beenQ")}</b><p>${t("beenLead2", G.visited, G.gps)}</p></div>
        <div class="been__btns">${gpsBtn}<button class="btn btn--ghost btn--sm" data-a="self">${t("beenSelf")}</button></div>`;
    }
    box.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("click", async () => {
      const a = b.dataset.a;
      if (a === "self") { LL.FX.points(b, G.visited); LL.Progress.visit(id); toast(t("beenDone")); }
      if (a === "undo") LL.Progress.unvisit(id);
      if (a === "gps") {
        b.disabled = true; b.textContent = t("locating");
        try {
          const here = await LL.Game.locate();
          const d = LL.Game.distance(here, LL.GEO[id]);
          if (d <= LL.Game.CHECKIN_RADIUS) { LL.FX.points(b, G.visited + G.gps); LL.FX.confetti(); LL.Progress.visit(id, true); toast(t("beenVerified")); }
          else toast(t("tooFar", d < 10000 ? `${(d / 1000).toFixed(1)} km` : `${Math.round(d / 1000)} km`));
        } catch (e) {
          if (e && e.code === 1) toast(t("locPermDenied"));
          else toast(t("noLocation"));
          b.disabled = false;
          b.innerHTML = `${ico("pin")} ${t("beenGps")}`;
        }
      }
      beenBox(id);
    }));
  }

/* ---- Me page with rank, badges and points table (original) ---- */
  /* ---------------- me: progress, rank, badges ---------------- */
  function mePage() {
    const G = LL.Game, P = LL.Progress, rk = G.rank();
    const earnedN = G.BADGES.filter((b) => P.state.badges[b.id]).length;
    main().innerHTML = `
      <section class="me wrap">
        <header class="me__head">
          <div><p class="eyebrow">${t("meEyebrow")}</p><h1>${t("mapTitle")}</h1><p class="lead">${t("mapLead")}</p></div>
          <div class="rank">
            <span class="rank__icon">${ico("crown")}</span>
            <div class="rank__body">
              <small>${rk.points} pts</small>
              <b>${esc(rk.en)}</b>
              <span class="bar"><i style="width:${Math.round(rk.pct * 100)}%"></i></span>
              <small>${rk.next ? t("ptsTo", rk.toNext, esc(rk.next.en)) : t("maxRank")}</small>
            </div>
          </div>
        </header>
        <div class="stats">
          <div><b class="count">${P.seenCount()}</b><small>/${TOTAL()}</small><span>${t("statSeen")}</span></div>
          <div><b>${P.stampCount()}</b><span>${t("statStamps")}</span></div>
          <div><b>${P.visitedCount()}</b><span>${t("statVisited")}</span></div>
          <div><b>${earnedN}</b><small>/${G.BADGES.length}</small><span>${t("statBadges")}</span></div>
        </div>
        <div class="me__links">
          <a class="btn btn--gold" href="#/map">${ico("map")} ${t("openMap")}</a>
          <a class="btn btn--ghost" href="#/quiz">${ico("quiz")} ${t("quizTitle")}</a>
        </div>

        <h2 class="me__h">${t("areasTitle")}</h2>
        <div class="areas-prog">${LL.AREAS.map((a) => {
          const g = G.area(a.id), list = LL.SITES.filter((x) => x.area === a.id);
          return `<div class="ap">
            <div class="ap__top"><b>${esc(a.name.en)}</b><span>${g.have}/${g.need}</span></div>
            <span class="bar"><i style="width:${(g.have / g.need) * 100}%"></i></span>
            <div class="ap__thumbs">${list.map((x) => `<a href="#/site/${x.id}" class="ap__t is-${G.level(x.id)}" data-ph="${x.id}" title="${esc(x.name.en)}" aria-label="${esc(x.name.en)}"></a>`).join("")}</div>
          </div>`;
        }).join("")}</div>

        <h2 class="me__h">${t("badgesTitle")} <small>${earnedN}/${G.BADGES.length}</small></h2>
        <div class="badges">${G.BADGES.map((b) => {
          const [h, n] = b.prog(), got = P.state.badges[b.id] || (h >= n);
          return `<div class="badge ${got ? "is-on" : ""}">
            <span class="badge__icon">${ico(b.icon)}</span>
            <b>${esc(b.en)}</b>
            <p>${esc(b.how)}</p>
            ${got ? `<small class="badge__got">${ico("check")} ${P.state.badges[b.id] ? t("badgeEarned", P.state.badges[b.id]) : ""}</small>` : `<span class="bar"><i style="width:${(h / n) * 100}%"></i></span><small>${h}/${n}</small>`}
          </div>`;
        }).join("")}</div>

        <details class="pts"><summary>${t("pointsTitle")}</summary>
          <table>${t("pointsRows").map(([k, v]) => `<tr><td>${k}</td><td>+${v}</td></tr>`).join("")}</table>
          <p class="hint">${G.RANKS.map((r) => `${esc(r.en)} ${r.min}+`).join(" · ")}</p>
        </details>
      </section>`;
    main().querySelectorAll("[data-ph]").forEach((el) => el.appendChild(media(el.dataset.ph, { width: 330 })));
    LL.Motion.reveal(main(), ".stats > div, .ap, .badge, .me__h");
  }

/* ---- Me page, simple version (points removed, before the page was dropped) ---- */
  /* ---------------- me: places seen and visited (this browser only) ---------------- */
  function mePage() {
    const G = LL.Game, P = LL.Progress;
    main().innerHTML = `
      <section class="me wrap">
        <header class="me__head">
          <div><p class="eyebrow">${t("meEyebrow")}</p><h1>${t("mapTitle")}</h1><p class="lead">${t("mapLead")}</p></div>
        </header>
        <div class="stats">
          <div><b class="count">${P.seenCount()}</b><small>/${TOTAL()}</small><span>${t("statSeen")}</span></div>
          <div><b>${P.visitedCount()}</b><span>${t("statVisited")}</span></div>
          <div><b>${P.stampCount()}</b><span>${t("statStamps")}</span></div>
        </div>
        <div class="me__links">
          <a class="btn btn--gold" href="#/map">${ico("map")} ${t("openMap")}</a>
          <a class="btn btn--ghost" href="#/quiz">${ico("quiz")} ${t("quizTitle")}</a>
        </div>

        <h2 class="me__h">${t("areasTitle")}</h2>
        <div class="areas-prog">${LL.AREAS.map((a) => {
          const g = G.area(a.id), list = LL.SITES.filter((x) => x.area === a.id);
          return `<div class="ap">
            <div class="ap__top"><b>${esc(a.name.en)}</b><span>${g.have}/${g.need}</span></div>
            <span class="bar"><i style="width:${(g.have / g.need) * 100}%"></i></span>
            <div class="ap__thumbs">${list.map((x) => `<a href="#/site/${x.id}" class="ap__t is-${G.level(x.id)}" data-ph="${x.id}" title="${esc(x.name.en)}" aria-label="${esc(x.name.en)}"></a>`).join("")}</div>
          </div>`;
        }).join("")}</div>
      </section>`;
    main().querySelectorAll("[data-ph]").forEach((el) => el.appendChild(media(el.dataset.ph, { width: 330 })));
    LL.Motion.reveal(main(), ".stats > div, .ap, .me__h");
  }

/* ---- line from home() that read the rank ---- */
    const seen = P.seenCount(), stamps = P.stampCount(), rk = LL.Game.rank();
