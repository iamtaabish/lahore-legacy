/* =========================================================================
   LAHORE LEGACY — PROGRESS HELPERS
   Per-place status (opened, quiz passed, visited) worked out from progress
   saved in this browser, plus distance and location helpers. Nothing is
   sent anywhere.
   ========================================================================= */

window.LL = window.LL || {};

LL.Game = (function () {
  const P = () => LL.Progress.state;

  function status(id) {
    const s = P();
    const v = s.visited[id];
    return { seen: !!s.seen[id], stamp: !!s.stamps[id], visited: !!v, gps: !!(v && v.gps) };
  }
  /* the single most important state, for pins and labels */
  function level(id) {
    const st = status(id);
    return st.visited ? "visited" : st.stamp ? "stamp" : st.seen ? "seen" : "new";
  }

  /* an area counts as done when each of its places is stamped or visited */
  const done = (id) => { const st = status(id); return st.stamp || st.visited; };
  function area(areaId) {
    const list = LL.SITES.filter((x) => x.area === areaId);
    return { have: list.filter((x) => done(x.id)).length, need: list.length, seen: list.filter((x) => status(x.id).seen).length };
  }

  /* metres between two [lat, lon] points */
  function distance(a, b) {
    const R = 6371000, r = Math.PI / 180;
    const dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  const CHECKIN_RADIUS = 500;
  function locate() {
    return new Promise((res, rej) => {
      if (!navigator.geolocation) return rej(new Error("unsupported"));
      navigator.geolocation.getCurrentPosition((p) => res([p.coords.latitude, p.coords.longitude]), rej, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
    });
  }

  return { status, level, area, distance, locate, CHECKIN_RADIUS };
})();
