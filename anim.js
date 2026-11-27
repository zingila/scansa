/* Scansa · animations du site (26 novembre 2026)
   Héros : des pages de contrat arrivent des bords, passent le faisceau rouge
   et entrent dans le téléphone ; les lignes du rapport apparaissent une à une.
   Section « analyse » : une ligne de lecture parcourt le rapport.
   Ailleurs : apparitions douces au défilement.
   Rien n'est caché si ce fichier ne s'exécute pas : les états masqués
   dépendent de la classe html.anim, posée ici seulement. */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;
  root.classList.add("anim");

  /* ---------- apparitions au défilement ---------- */
  var SEL = [
    ".section-head", ".rule-col", ".steps > li", ".family", ".proof-list > li",
    ".principle", ".duo-card", ".blog-liste > *", ".faq-list > details",
    ".legal-head", ".gist", ".clause", ".related > li", ".tool", ".price-card",
    ".cta .wrap > *"
  ].join(",");
  var items = Array.prototype.slice.call(document.querySelectorAll(SEL));
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      // décalage selon la place parmi les frères visés
      var sib = 0, p = el.previousElementSibling;
      while (p && sib < 6) { if (p.classList.contains("rv")) sib++; p = p.previousElementSibling; }
      el.style.transitionDelay = (sib * 70) + "ms";
      el.classList.add("in");
      io.unobserve(el);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  items.forEach(function (el) {
    if (el.closest(".hero")) return;
    var r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.92 && r.bottom > 0) return; // déjà à l'écran : on n'y touche pas
    el.classList.add("rv");
    io.observe(el);
  });

  /* ---------- rapport : ligne de lecture ---------- */
  var report = document.querySelector("#analyse .report");
  if (report) {
    var rows = report.querySelectorAll(".report-row");
    report.classList.add("scan-ready");
    var ro = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      ro.disconnect();
      report.classList.add("scanning");
      Array.prototype.forEach.call(rows, function (row, i) {
        setTimeout(function () { row.classList.add("on"); }, 260 + i * 210);
      });
      setTimeout(function () { report.classList.remove("scanning"); report.classList.add("scanned"); }, 260 + rows.length * 210 + 700);
    }, { threshold: 0.18 });
    ro.observe(report);
  }

  /* ---------- héros : envol des contrats ---------- */
  var visual = document.querySelector(".hero-visual");
  var device = visual && visual.querySelector(".device");
  if (!visual || !device) return;
  var list = Array.prototype.slice.call(visual.querySelectorAll(".scr-list li"));
  var sum = visual.querySelector(".scr-sum");
  visual.classList.add("hero-anim");

  var cv = document.createElement("canvas");
  cv.className = "hero-sky";
  cv.setAttribute("aria-hidden", "true");
  visual.insertBefore(cv, visual.firstChild);
  var ctx = cv.getContext("2d");
  if (!ctx) { list.forEach(function (li) { li.classList.add("on"); }); return; }

  var W = 0, H = 0, dpr = 1, dev = null, sheets = [], t0 = 0, delivered = 0, lastSpawn = 0, running = true;
  var RED = "#c8282e", INK = "rgba(20,17,20,", LINE = "rgba(20,17,20,.13)";

  function layout() {
    var vr = visual.getBoundingClientRect();
    var r = cv.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var d = device.getBoundingClientRect();
    dev = { x: d.left - r.left, y: d.top - r.top, w: d.width, h: d.height };
    dev.cx = dev.x + dev.w / 2; dev.cy = dev.y + dev.h * 0.42;
    void vr;
  }

  function rnd(a, b) { return a + Math.random() * (b - a); }

  function spawn(i) {
    var fromLeft = (i === undefined ? Math.random() < 0.5 : i % 2 === 0);
    var s = {
      x: fromLeft ? rnd(4, W * 0.06) : rnd(W * 0.9, W + 30),
      y: rnd(H * 0.08, H * 0.92),
      w: rnd(50, 66), rot: rnd(-0.5, 0.5), vr: rnd(-0.6, 0.6),
      side: fromLeft ? -1 : 1, age: 0, life: rnd(2.2, 2.9),
      bad: [Math.floor(rnd(1, 6)), Math.floor(rnd(1, 6))], checked: false, flash: 0
    };
    s.h = s.w * 1.32;
    s.sx = s.x; s.sy = s.y;
    sheets.push(s);
  }

  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function drawSheet(s, k) {
    var p = ease(Math.min(1, s.age / s.life));
    // trajectoire courbe vers le centre du téléphone
    var mx = (s.sx + dev.cx) / 2, my = Math.min(s.sy, dev.cy) - H * 0.18;
    var x = (1 - p) * (1 - p) * s.sx + 2 * (1 - p) * p * mx + p * p * dev.cx;
    var y = (1 - p) * (1 - p) * s.sy + 2 * (1 - p) * p * my + p * p * dev.cy;
    var scale = 1 - 0.75 * Math.max(0, (p - 0.7) / 0.3);
    var alpha = Math.min(1, s.age / 0.35) * (1 - Math.max(0, (p - 0.86) / 0.14));
    // passage du faisceau : bord du téléphone côté arrivée
    var beamX = s.side < 0 ? dev.x - 14 : dev.x + dev.w + 14;
    if (!s.checked && ((s.side < 0 && x >= beamX) || (s.side > 0 && x <= beamX))) { s.checked = true; s.flash = 1; }
    if (s.flash > 0) s.flash = Math.max(0, s.flash - k * 2.2);
    s.rot += s.vr * k * (1 - p);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y); ctx.rotate(s.rot * (1 - p)); ctx.scale(scale, scale);
    var w = s.w, h = s.h;
    ctx.shadowColor = "rgba(20,17,20,.16)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-w / 2, -h / 2, w, h, 4); else ctx.rect(-w / 2, -h / 2, w, h);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = LINE; ctx.lineWidth = 1; ctx.stroke();
    // lignes de texte ; deux clauses en rouge, soulignées après le faisceau
    for (var l = 0; l < 7; l++) {
      var ly = -h / 2 + 10 + l * (h - 18) / 7;
      var lw = (l === 0 ? 0.5 : (l % 3 === 2 ? 0.62 : 0.8)) * (w - 14);
      var isBad = s.bad.indexOf(l) >= 0;
      ctx.fillStyle = isBad ? (s.checked ? RED : "rgba(200,40,46,.55)") : (l === 0 ? INK + ".55)" : INK + ".16)");
      ctx.fillRect(-w / 2 + 7, ly, lw, l === 0 ? 3 : 2);
      if (isBad && s.checked) {
        ctx.fillStyle = "rgba(200,40,46,.12)";
        ctx.fillRect(-w / 2 + 5, ly - 3, w - 10, 8);
      }
    }
    if (s.flash > 0) {
      ctx.globalAlpha = alpha * s.flash * 0.5;
      ctx.fillStyle = RED;
      ctx.fillRect(-w / 2, -h / 2, w, h);
    }
    ctx.restore();
  }

  function drawBeam(now) {
    var pulse = 0.55 + 0.25 * Math.sin(now / 520);
    [dev.x - 14, dev.x + dev.w + 14].forEach(function (bx) {
      var g = ctx.createLinearGradient(0, dev.y, 0, dev.y + dev.h);
      g.addColorStop(0, "rgba(200,40,46,0)");
      g.addColorStop(0.5, "rgba(200,40,46," + (0.5 * pulse) + ")");
      g.addColorStop(1, "rgba(200,40,46,0)");
      ctx.fillStyle = g;
      ctx.fillRect(bx - 1, dev.y + dev.h * 0.05, 2, dev.h * 0.9);
      var g2 = ctx.createLinearGradient(bx - 16, 0, bx + 16, 0);
      g2.addColorStop(0, "rgba(200,40,46,0)");
      g2.addColorStop(0.5, "rgba(200,40,46," + (0.08 * pulse) + ")");
      g2.addColorStop(1, "rgba(200,40,46,0)");
      ctx.fillStyle = g2;
      ctx.fillRect(bx - 16, dev.y + dev.h * 0.12, 32, dev.h * 0.76);
    });
  }

  function deliver() {
    if (delivered < list.length) {
      list[delivered].classList.add("on");
      if (delivered === 0 && sum) sum.classList.add("on");
      delivered++;
      if (delivered === list.length) visual.classList.add("done");
    }
    device.classList.remove("gulp"); void device.offsetWidth; device.classList.add("gulp");
  }

  var last = 0;
  function tick(now) {
    if (!running) return;
    if (!t0) t0 = now;
    if (!last) last = now;
    var k = Math.min(0.05, (now - last) / 1000); last = now;
    ctx.clearRect(0, 0, W, H);
    drawBeam(now);
    var el = (now - t0) / 1000;
    // ouverture : quatre pages espacées, une par ligne du rapport ; ensuite une page toutes les 4 s
    var interval = delivered < list.length ? 0.55 : 4;
    if (el - lastSpawn > interval && (delivered + sheets.length < list.length || delivered >= list.length)) {
      spawn(delivered + sheets.length); lastSpawn = el;
    }
    for (var i = sheets.length - 1; i >= 0; i--) {
      var s = sheets[i];
      s.age += k;
      drawSheet(s, k);
      if (s.age >= s.life) { sheets.splice(i, 1); deliver(); }
    }
    requestAnimationFrame(tick);
  }

  // pause hors écran (pas document.hidden : il est vrai dans certains aperçus)
  var vo = new IntersectionObserver(function (e) {
    var vis = e[0].isIntersecting;
    if (vis && !running) { running = true; last = 0; requestAnimationFrame(tick); }
    else if (!vis) running = false;
  });

  function start() {
    layout();
    if (W < 10 || H < 10) { list.forEach(function (li) { li.classList.add("on"); }); return; }
    vo.observe(visual);
    requestAnimationFrame(tick);
  }
  var rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(layout, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
  // filet de sécurité : le rapport du téléphone est complet au bout de 6 s quoi qu'il arrive
  setTimeout(function () { list.forEach(function (li) { li.classList.add("on"); }); if (sum) sum.classList.add("on"); }, 6000);
})();
