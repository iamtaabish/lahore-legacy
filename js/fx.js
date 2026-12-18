/* =========================================================================
   LAHORE LEGACY — CELEBRATION
   A short burst of confetti in brick, kashi blue and haldi. Skipped when
   "reduce motion" is on.
   ========================================================================= */

window.LL = window.LL || {};

LL.FX = (function () {
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* confetti from a point (defaults to the screen centre) */
  function confetti(x = innerWidth / 2, y = innerHeight * 0.4, n = 90) {
    if (reduce()) return;
    const cv = document.createElement("canvas");
    cv.className = "fx-confetti";
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    document.body.appendChild(cv);
    const ctx = cv.getContext("2d");
    ctx.scale(dpr, dpr);
    const cols = ["#9A3A1F", "#1F5A78", "#D49A2A", "#F6EEDC", "#4F6B3A", "#C4683A"];
    const ps = Array.from({ length: n }, () => {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1, sp = 6 + Math.random() * 9;
      return { x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3 + Math.random() * 5, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: cols[(Math.random() * cols.length) | 0], s: Math.random() < 0.5 };
    });
    const t0 = performance.now();
    const step = (t) => {
      const k = (t - t0) / 1700;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ps.forEach((p) => {
        p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.save(); ctx.globalAlpha = Math.max(0, 1 - k * k); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
        if (p.s) ctx.fillRect(-p.r, -p.r / 3, p.r * 2, p.r / 1.5); else { ctx.beginPath(); ctx.arc(0, 0, p.r / 1.6, 0, 7); ctx.fill(); }
        ctx.restore();
      });
      if (k < 1) requestAnimationFrame(step); else cv.remove();
    };
    requestAnimationFrame(step);
  }

  return { confetti };
})();
