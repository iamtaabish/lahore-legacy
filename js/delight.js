/* =========================================================================
   LAHORE LEGACY — DELIGHT (motion that invites people in)
   - headline(h)     page titles arrive word by word
   - counters(root)  numbers count up when they scroll into view
   Everything is skipped when the visitor asks for reduced motion.
   ========================================================================= */

window.LL = window.LL || {};

LL.Delight = (function () {
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = matchMedia("(pointer: coarse)").matches;

  /* ---------- titles: word by word ---------- */
  function headline(h) {
    if (!h || h.dataset.split || reduce()) return;
    h.dataset.split = "1";
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w.trim()) { frag.appendChild(document.createTextNode(w)); return; }
            const s = document.createElement("span");
            s.className = "w";
            s.style.setProperty("--w", i++);
            s.textContent = w;
            frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.matches("[lang='ur'], svg")) walk(n);
      });
    };
    walk(h);
    h.classList.add("is-split");
  }

  /* ---------- numbers run up, every time they come into view ---------- */
  function counters(root) {
    const els = root.querySelectorAll("[data-count]");
    if (!els.length) return;
    const run = (el) => {
      const to = +el.dataset.count, suffix = el.dataset.suffix || "";
      if (reduce()) { el.textContent = to + suffix; return; }
      if (el._running) return;
      el._running = true;
      const t0 = performance.now(), dur = 1500 + Math.min(900, to * 30);
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
        el.textContent = Math.round(to * e) + suffix;
        if (k < 1) requestAnimationFrame(step); else { el._running = false; el.classList.add("is-done"); setTimeout(() => el.classList.remove("is-done"), 600); }
      };
      requestAnimationFrame(step);
    };
    if (!("IntersectionObserver" in window)) { els.forEach(run); return; }
    const io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) run(x.target); else if (!x.target._running) x.target.textContent = "0" + (x.target.dataset.suffix || ""); }), { threshold: 0.6 });
    els.forEach((el) => io.observe(el));
  }

  function page(root) {
    headline(root.querySelector("h1"));
    counters(root);
  }

  return { headline, counters, page, reduce };
})();
