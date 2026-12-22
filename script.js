/* ==========================================================================
   Finca Bugambilia — script.js (vanilla, sin librerías externas)
   ========================================================================== */
"use strict";

/* Número de WhatsApp: ÚNICO lugar donde vive (formato 52 + 10 dígitos) */
const WHATSAPP_NUMERO = "527712581284";

(function () {
  window.__ok = true;
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(pointer:fine)").matches;
  const isMobile = () => innerWidth < 640;
  const rnd = (a, b) => a + Math.random() * (b - a);
  let vw = innerWidth, vh = innerHeight;

  /* ---------------- WhatsApp ---------------- */
  function abrirWhatsApp(texto) {
    if (!WHATSAPP_NUMERO) return;
    window.open("https://wa.me/" + WHATSAPP_NUMERO + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
  }
  const waOn = !!WHATSAPP_NUMERO;
  $$("[data-wa]").forEach(a => {
    if (!waOn) { a.setAttribute("href", "#contacto"); return; }
    a.href = "https://wa.me/" + WHATSAPP_NUMERO + "?text=" + encodeURIComponent(a.dataset.wa);
    a.target = "_blank"; a.rel = "noopener";
  });
  if (!waOn) { const w = $("#wa"); if (w) w.hidden = true; const s = $("#form-send"); if (s) s.hidden = true; }

  /* ---------------- Cargador ---------------- */
  const loader = $("#loader");
  let readyDone = false;
  function ready() {
    if (readyDone) return; readyDone = true;
    root.classList.add("ready");
    if (loader) { loader.classList.add("out"); setTimeout(() => { loader.style.display = "none"; }, 700); }
    root.style.overflow = ""; document.body.style.overflow = "";
    startWaBubble();
  }
  if (loader && !RM) {
    root.style.overflow = "hidden";
    const num = $("#loader-num"), bar = $("#loader-bar"); const t0 = performance.now();
    (function cnt(t) {
      const k = clamp((t - t0) / 1700);
      if (num) num.textContent = String(Math.round(k * 100)).padStart(3, "0");
      if (bar) bar.style.transform = "scaleX(" + k + ")";
      if (k < 1) requestAnimationFrame(cnt);
    })(t0);
    setTimeout(ready, 1900);
  } else { ready(); }
  setTimeout(ready, 2300);

  /* ---------------- Burbuja WhatsApp ---------------- */
  function startWaBubble() {
    const b = $("#wa-bubble"); if (!b || !waOn) return;
    setTimeout(() => { b.classList.add("on"); setTimeout(() => b.classList.remove("on"), 6000); }, 5000);
  }

  /* ---------------- Reveal (IO + respaldo por geometría) ---------------- */
  const revealEls = $$("[data-reveal]");
  const showEl = el => el.classList.add("is-in");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { showEl(e.target); io.unobserve(e.target); } }), { threshold: .12, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(el => io.observe(el));
  }
  function revealByGeometry() {
    revealEls.forEach(el => {
      if (el.classList.contains("is-in")) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .96 && r.bottom > 0) showEl(el);
    });
  }
  let geoQueued = false;
  function queueGeo() { if (geoQueued) return; geoQueued = true; requestAnimationFrame(() => { geoQueued = false; revealByGeometry(); }); }
  addEventListener("scroll", queueGeo, { passive: true });
  addEventListener("resize", queueGeo);
  setTimeout(revealByGeometry, 2000);
  setTimeout(revealByGeometry, 3500);

  /* ---------------- Navegación ---------------- */
  const nav = $("#nav"), burger = $("#burger"), menu = $("#menu");
  function setMenu(open) {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    nav.classList.toggle("menu-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  }
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  $$("a", menu).forEach(a => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", e => { if (e.key === "Escape") { setMenu(false); closeLB(); } });
  const navSecs = $$("main section[id]");
  const navLinks = $$(".nav__links a");
  function updateNav(y) {
    nav.classList.toggle("is-scrolled", y > 80);
    const probe = 40; let theme = "dark", cur = null;
    for (const s of $$("[data-nav]")) {
      const r = s.getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) { theme = s.dataset.nav; }
    }
    nav.classList.toggle("is-light", theme === "light");
    for (const s of navSecs) { const r = s.getBoundingClientRect(); if (r.top <= vh * .45 && r.bottom > vh * .45) cur = s.id; }
    navLinks.forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === "#" + cur));
  }

  /* ---------------- Partículas: pétalos + luciérnagas ---------------- */
  const COLORS = ["#C8236B", "#E0457F", "#F27C38", "#F8D7E3", "#8E1450"];
  const glow = document.createElement("canvas"); glow.width = glow.height = 32;
  { const g = glow.getContext("2d"), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,230,150,1)"); gr.addColorStop(.35, "rgba(242,184,75,.55)"); gr.addColorStop(1, "rgba(242,184,75,0)"); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }
  let windX = 0, scrollVel = 0;
  class Petals {
    constructor(cv, n, nf) {
      this.cv = cv; this.ctx = cv.getContext("2d"); this.n = n; this.nf = nf; this.visible = true; this.t = 0;
      this.resize(); this.build();
      if ("IntersectionObserver" in window) new IntersectionObserver(es => { this.visible = es[0].isIntersecting; }).observe(cv);
      addEventListener("resize", () => { this.resize(); });
    }
    resize() { const d = Math.min(devicePixelRatio || 1, 2); this.w = this.cv.clientWidth || 300; this.h = this.cv.clientHeight || 300; this.cv.width = this.w * d; this.cv.height = this.h * d; this.ctx.setTransform(d, 0, 0, d, 0, 0); }
    build() {
      this.p = Array.from({ length: this.n }, () => this.spawn(true));
      this.f = Array.from({ length: this.nf }, () => ({ x: rnd(0, this.w), y: rnd(0, this.h), vx: rnd(-8, 8), vy: rnd(-8, 6), ph: rnd(0, 6.28), sp: rnd(1, 2.4), r: rnd(5, 11) }));
    }
    spawn(any) { const s = rnd(7, 15); return { x: rnd(0, this.w), y: any ? rnd(-20, this.h) : rnd(-40, -10), s, vy: rnd(22, 48), amp: rnd(14, 46), fr: rnd(.5, 1.3), ph: rnd(0, 6.28), rot: rnd(0, 6.28), vr: rnd(-1.4, 1.4), fl: rnd(0, 6.28), vf: rnd(1.2, 3), c: COLORS[(Math.random() * COLORS.length) | 0] }; }
    frame(dt) {
      if (!this.visible || document.hidden) return;
      const c = this.ctx, w = this.w, h = this.h; this.t += dt; c.clearRect(0, 0, w, h);
      for (const q of this.p) {
        q.y += (q.vy - scrollVel * .12) * dt; q.x += (Math.sin(this.t * q.fr + q.ph) * q.amp + windX) * dt;
        q.rot += q.vr * dt; q.fl += q.vf * dt;
        if (q.y > h + 30) Object.assign(q, this.spawn(false));
        if (q.y < -60) q.y = h + 20;
        if (q.x > w + 40) q.x = -30; if (q.x < -40) q.x = w + 30;
        this.drawPetal(c, q);
      }
      c.globalCompositeOperation = "lighter";
      for (const f of this.f) {
        f.x += f.vx * dt + Math.sin(this.t * .8 + f.ph) * .3; f.y += f.vy * dt + Math.cos(this.t * .7 + f.ph) * .3;
        if (f.x < -10) f.x = w + 10; if (f.x > w + 10) f.x = -10; if (f.y < -10) f.y = h + 10; if (f.y > h + 10) f.y = -10;
        c.globalAlpha = .25 + .75 * Math.abs(Math.sin(this.t * f.sp + f.ph));
        c.drawImage(glow, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
      }
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    }
    drawPetal(c, q) {
      const cs = Math.cos(q.fl), a = Math.abs(cs), s = q.s;
      c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.scale(Math.max(.12, a), 1);
      c.globalAlpha = .5 + .5 * a; c.fillStyle = q.c;
      c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(s * .95, -s * .15, 0, s * 1.1); c.quadraticCurveTo(-s * .95, -s * .15, 0, -s); c.fill();
      c.globalAlpha = .25 * (1 - a); c.fillStyle = "#000"; c.fill();
      c.restore();
    }
    still() { this.frame(.016); }
  }
  const engines = [];
  function mk(id, n, nm, nf) { const cv = $(id); if (!cv) return; const e = new Petals(cv, isMobile() ? nm : n, isMobile() ? Math.round(nf * .5) : nf); engines.push(e); if (RM) e.still(); }
  mk("#cv-hero", 34, 18, 40);
  mk("#cv-contact", 22, 12, 0);
  mk("#cv-foot", 12, 8, 0);

  /* ---------------- Guirnaldas de luz (hero) ---------------- */
  const garland = $("#garland"), hero = $("#inicio");
  function buildGarland() {
    if (!garland) return;
    const W = hero.clientWidth, H = hero.clientHeight * .36; garland.setAttribute("viewBox", "0 0 " + W + " " + H);
    const defs = '<defs><radialGradient id="bg"><stop offset="0" stop-color="#FFE9A6"/><stop offset=".4" stop-color="#F2B84B" stop-opacity=".8"/><stop offset="1" stop-color="#F2B84B" stop-opacity="0"/></radialGradient></defs>';
    const cfg = [{ y0: H * .06, y1: H * .1, sag: H * .22 }, { y0: H * .16, y1: H * .1, sag: H * .3 }, { y0: H * .08, y1: H * .2, sag: H * .26 }];
    let out = defs + '<g class="g">'; const nb = isMobile() ? 14 : 22;
    const tmp = document.createElementNS("http://www.w3.org/2000/svg", "path");
    cfg.forEach(c => {
      const d = "M-20 " + c.y0 + " Q " + (W / 2) + " " + (c.y0 + c.sag * 2) + " " + (W + 20) + " " + c.y1;
      out += '<path d="' + d + '" fill="none" stroke="rgba(247,239,228,.25)" stroke-width="1.2"/>';
      tmp.setAttribute("d", d); const L = tmp.getTotalLength();
      for (let i = 0; i < nb; i++) {
        const pt = tmp.getPointAtLength(L * (i + .5) / nb);
        out += '<g class="bulb" style="--t:' + rnd(2.4, 5).toFixed(2) + 's;--dl:-' + rnd(0, 5).toFixed(2) + 's"><circle cx="' + pt.x.toFixed(1) + '" cy="' + (pt.y + 5).toFixed(1) + '" r="13" fill="url(#bg)"/><circle cx="' + pt.x.toFixed(1) + '" cy="' + (pt.y + 5).toFixed(1) + '" r="2.8" fill="#FFE9A6"/></g>';
      }
    });
    garland.innerHTML = out + "</g>";
  }
  let rzT; buildGarland();

  /* ---------------- Pérgola de flores (hero) ---------------- */
  (function () {
    const g = $("#pergola-flores"); if (!g) return; const NS = "http://www.w3.org/2000/svg";
    const curves = [document.createElementNS(NS, "path"), document.createElementNS(NS, "path")];
    curves[0].setAttribute("d", "M390 640V210C390 90 300 20 190 30C110 38 40 90 10 170");
    curves[1].setAttribute("d", "M340 640V230C340 140 280 80 200 84C140 88 90 120 60 180");
    const n = isMobile() ? 40 : 90;
    for (let i = 0; i < n; i++) {
      const c = curves[i % 2], L = c.getTotalLength(), pt = c.getPointAtLength(L * (.12 + .88 * ((i / 2) / (n / 2))));
      const sz = rnd(10, 26), u = document.createElementNS(NS, "use");
      u.setAttribute("href", "#flor"); u.setAttribute("x", (pt.x + rnd(-14, 14) - sz / 2).toFixed(1)); u.setAttribute("y", (pt.y + rnd(-14, 14) - sz / 2).toFixed(1));
      u.setAttribute("width", sz.toFixed(1)); u.setAttribute("height", sz.toFixed(1));
      u.setAttribute("transform", "rotate(" + ((Math.random() * 360) | 0) + " " + pt.x.toFixed(1) + " " + pt.y.toFixed(1) + ")");
      u.style.setProperty("--t", rnd(6, 10).toFixed(1) + "s"); u.style.setProperty("--dl", "-" + rnd(0, 8).toFixed(1) + "s");
      g.appendChild(u);
    }
  })();

  /* ---------------- Tarjeta de invitación ---------------- */
  const tilt = $("#invite-tilt"), card = $(".invite__card");
  let tx = 0, ty = 0, cx = 0, cy = 0, pnx = 0, pny = 0;
  const flipEl = $("#flip"), words = ["Una boda", "Un cumpleaños", "Un aniversario", "Una graduación", "Tu ocasión especial"]; let wi = 0;
  if (flipEl && !RM) setInterval(() => {
    flipEl.style.transform = "rotateX(-90deg)"; flipEl.style.opacity = "0";
    setTimeout(() => {
      wi = (wi + 1) % words.length; flipEl.textContent = words[wi];
      flipEl.style.transition = "none"; flipEl.style.transform = "rotateX(90deg)"; void flipEl.offsetWidth;
      flipEl.style.transition = ""; flipEl.style.transform = "rotateX(0)"; flipEl.style.opacity = "1";
    }, 460);
  }, 2600);

  /* ---------------- Cursor / magnetismo ---------------- */
  const halo = $("#halo"); let hx = vw / 2, hy = vh / 2, mx = hx, my = hy, lastMx = mx;
  if (FINE) {
    addEventListener("pointermove", e => {
      windX = lerp(windX, clamp((e.clientX - lastMx) * 6, -140, 140), .3); lastMx = e.clientX; mx = e.clientX; my = e.clientY;
      pnx = (e.clientX / vw - .5) * 2; pny = (e.clientY / vh - .5) * 2;
      if (tilt) { const r = tilt.getBoundingClientRect(); const rx = (e.clientX - (r.left + r.width / 2)) / vw, ry = (e.clientY - (r.top + r.height / 2)) / vh; tx = clamp(-ry * 40, -10, 10); ty = clamp(rx * 40, -10, 10); if (card) { card.style.setProperty("--gx", clamp((e.clientX - r.left) / r.width * 100, 0, 100) + "%"); card.style.setProperty("--gy", clamp((e.clientY - r.top) / r.height * 100, 0, 100) + "%"); } }
    }, { passive: true });
    $$("[data-magnet]").forEach(b => {
      b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.transform = "translate(" + clamp((e.clientX - r.left - r.width / 2) * .18, -8, 8) + "px," + clamp((e.clientY - r.top - r.height / 2) * .25, -8, 8) + "px)"; });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
    $$("[data-spot]").forEach(c => c.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(); c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px"); }));
  }

  /* ---------------- Contadores ---------------- */
  const counters = $$("[data-count]"); let counted = false;
  function runCounters() {
    if (counted) return; counted = true;
    counters.forEach(el => {
      const end = +el.dataset.count, t0 = performance.now();
      if (RM) { el.textContent = end; return; }
      (function s(t) { const k = clamp((t - t0) / 1600); el.textContent = Math.round(easeOut(k) * end); if (k < 1) requestAnimationFrame(s); })(t0);
    });
  }
  const statsEl = $("#stats");
  if (statsEl && "IntersectionObserver" in window) { counters.forEach(el => { el.textContent = "0"; }); new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { runCounters(); o.disconnect(); } }, { threshold: .3 }).observe(statsEl); }
  function geoCounters() { if (!counted && statsEl) { const r = statsEl.getBoundingClientRect(); if (r.top < vh * .85 && r.bottom > 0) runCounters(); } }
  setTimeout(() => { counters.forEach(el => { if (!counted && el.textContent === "0") { const r = statsEl.getBoundingClientRect(); if (r.top > vh) return; runCounters(); } }); }, 2500);

  /* ---------------- Marquee (velocidad con el scroll) ---------------- */
  const marq = $$("[data-marquee]");
  function updateMarquee() {
    if (RM) return;
    const rate = 1 + Math.min(Math.abs(scrollVel) / 180, 7);
    marq.forEach(m => { const a = m.getAnimations && m.getAnimations()[0]; if (a) a.playbackRate = lerp(a.playbackRate, rate, .12); });
  }

  /* ---------------- Manifiesto ---------------- */
  const mani = $("#jardin"), maniText = $(".mani__text");
  let maniWords = [];
  if (maniText) {
    const walk = (node, key) => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const f = document.createDocumentFragment();
          n.textContent.split(/\s+/).filter(Boolean).forEach(w => { const s = document.createElement("span"); s.className = "mani__w"; s.textContent = w; f.appendChild(s); });
          n.replaceWith(f);
        } else if (n.nodeType === 1) walk(n, true);
      });
    };
    const label = maniText.textContent.trim().replace(/\s+/g, " ");
    maniText.setAttribute("aria-label", label);
    walk(maniText); maniWords = $$(".mani__w", maniText);
    maniWords.forEach(w => w.setAttribute("aria-hidden", "true"));
  }
  const branch = $("#mani-path"), maniFl = $("#mani-flores"); let bLen = 0, bFlores = [];
  if (branch && maniFl) {
    bLen = branch.getTotalLength(); branch.style.strokeDasharray = bLen; branch.style.strokeDashoffset = RM ? 0 : bLen;
    const NS = "http://www.w3.org/2000/svg";
    for (let i = 0; i < 12; i++) {
      const f = (i + 1) / 13, pt = branch.getPointAtLength(bLen * f), u = document.createElementNS(NS, "use");
      const sz = rnd(26, 40); u.setAttribute("href", "#flor"); u.setAttribute("x", pt.x - sz / 2); u.setAttribute("y", pt.y - sz / 2);
      u.setAttribute("width", sz); u.setAttribute("height", sz); u.style.transform = RM ? "none" : "scale(0)"; u.style.transition = "transform .6s cubic-bezier(.2,.8,.2,1)";
      maniFl.appendChild(u); bFlores.push({ u, f });
    }
  }
  function updateMani(p) {
    if (RM) return;
    const n = maniWords.length;
    maniWords.forEach((w, i) => { const o = .14 + .86 * clamp((p * 1.12 * n - i) / 2.2); w.style.opacity = o.toFixed(2); });
    if (branch) branch.style.strokeDashoffset = bLen * (1 - clamp(p * 1.1));
    bFlores.forEach(o => { o.u.style.transform = p * 1.1 >= o.f ? "scale(1)" : "scale(0)"; });
  }

  /* ---------------- Bento: cuadrícula de 100 puntos ---------------- */
  const dots = $("#dots");
  if (dots) { let h = ""; for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) h += '<i style="--r:' + r + ";--c:" + c + '"></i>'; dots.innerHTML = h; }

  /* ---------------- Portal ---------------- */
  const portal = $("#portal"), portalImg = $(".portal__img", portal), portalCap = $("#portal-cap");
  function updatePortal(p) {
    if (RM) return;
    const e = easeOut(clamp(p / .7));
    portalImg.style.setProperty("--e", e.toFixed(4));
    portalCap.classList.toggle("is-open", p > .55);
  }

  /* ---------------- Eventos 3D ---------------- */
  const evRoot = $("#ev"); const tabs = $$(".ev__tab"), panels = $$(".ev__panel"); let evIdx = 0;
  function setEv(i, focus) {
    if (i === evIdx) return; const prev = panels[evIdx];
    prev.classList.remove("is-active"); prev.classList.add("is-out"); setTimeout(() => prev.classList.remove("is-out"), 850);
    evIdx = i;
    tabs.forEach((t, k) => { const on = k === i; t.classList.toggle("is-active", on); t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; if (on) { const b = $(".ev__bar", t); b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; } });
    panels[i].classList.add("is-active");
    if (focus) tabs[i].focus();
    const t = tabs[i]; if (t.scrollIntoView && innerWidth < 900) t.parentElement.scrollTo({ left: t.offsetLeft - 24, behavior: "smooth" });
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => setEv(i));
    t.addEventListener("keydown", e => {
      if (["ArrowRight", "ArrowDown"].includes(e.key)) { e.preventDefault(); setEv((evIdx + 1) % tabs.length, true); }
      if (["ArrowLeft", "ArrowUp"].includes(e.key)) { e.preventDefault(); setEv((evIdx - 1 + tabs.length) % tabs.length, true); }
    });
  });
  if (!RM) tabs.forEach(t => $(".ev__bar", t).addEventListener("animationend", ev => { if (ev.animationName === "fill" && t.classList.contains("is-active")) setEv((evIdx + 1) % tabs.length); }));
  else $$(".ev__bar").forEach(b => { b.style.display = "none"; });
  { const st = $("#ev-stage"); let sx = 0; st.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true }); st.addEventListener("touchend", e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) setEv((evIdx + (d < 0 ? 1 : -1) + tabs.length) % tabs.length); }, { passive: true }); }

  /* ---------------- Un día en la finca ---------------- */
  const dia = $("#dia"), diaStage = $("#dia-stage"), diaTrack = $("#dia-track");
  const stars = $("#stars");
  if (stars) { let h = ""; for (let i = 0; i < 60; i++) h += '<i style="left:' + rnd(0, 100).toFixed(1) + "%;top:" + rnd(0, 62).toFixed(1) + "%;--t:" + rnd(1.8, 4.5).toFixed(1) + "s;--dl:-" + rnd(0, 4).toFixed(1) + 's"></i>'; stars.innerHTML = h; }
  const diaDots = $$("#dia-dots li");
  const SKY = [[[159, 211, 232], [246, 240, 220]], [[247, 199, 122], [232, 138, 90]], [[200, 35, 107], [75, 22, 66]], [[7, 21, 15], [12, 33, 24]]];
  const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
  const rgb = c => "rgb(" + c.join(",") + ")";
  function sizeDia() {
    if (RM) { dia.style.height = ""; return; }
    diaStage.style.setProperty("--trx", "0px");
    dia.style.height = Math.max(vh * 2, diaTrack.scrollWidth - vw + vh) + "px";
  }
  function updateDia(p) {
    if (RM) return;
    const max = diaTrack.scrollWidth - vw;
    diaStage.style.setProperty("--trx", (-p * max).toFixed(1) + "px");
    const f = p * 3, i = Math.min(2, Math.floor(f)), k = f - i;
    diaStage.style.setProperty("--sky1", rgb(mix(SKY[i][0], SKY[i + 1][0], k)));
    diaStage.style.setProperty("--sky2", rgb(mix(SKY[i][1], SKY[i + 1][1], k)));
    diaStage.style.setProperty("--sx", (8 + p * 84).toFixed(1) + "%");
    diaStage.style.setProperty("--sy", (72 - 54 * Math.sin(Math.PI * p)).toFixed(1) + "%");
    diaStage.style.setProperty("--moon", clamp((p - .68) / .2).toFixed(2));
    const sk = clamp((p - .6) / .25); diaStage.style.setProperty("--stars", sk.toFixed(2));
    diaStage.style.setProperty("--tx1", (-p * vw * .2).toFixed(1) + "px");
    diaStage.style.setProperty("--tx2", (-p * vw * .4).toFixed(1) + "px");
    diaStage.style.setProperty("--tx3", (-p * vw * .4).toFixed(1) + "px");
    diaDots.forEach((d, n) => d.style.setProperty("--f", clamp(p * 4 - n).toFixed(2)));
  }

  /* ---------------- Galería + lightbox ---------------- */
  const tiles = $$("button.tile"), lb = $("#lb"), lbImg = $("#lb-img"), lbC = $("#lb-c"); let lbI = 0, lbFrom = null;
  function showLB(i, animate) {
    lbI = (i + tiles.length) % tiles.length; const t = tiles[lbI], im = $("img", t);
    if (!im) return;
    lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt; lbC.textContent = (lbI + 1) + " / " + tiles.length + " · Imagen de referencia";
    if (animate && !RM && lbImg.animate) {
      const go = () => { const to = lbImg.getBoundingClientRect(), from = t.getBoundingClientRect(); if (!to.width) return; lbImg.animate([{ transform: "translate(" + (from.left - to.left) + "px," + (from.top - to.top) + "px) scale(" + (from.width / to.width) + "," + (from.height / to.height) + ")" }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.2,.8,.2,1)" }); };
      if (lbImg.complete) go(); else lbImg.onload = go;
    }
  }
  function openLB(i, from) { lbFrom = from; lb.hidden = false; requestAnimationFrame(() => lb.classList.add("on")); document.body.style.overflow = "hidden"; showLB(i, true); $("#lb-x").focus(); }
  function closeLB() { if (lb.hidden) return; lb.classList.remove("on"); setTimeout(() => { lb.hidden = true; }, 300); document.body.style.overflow = ""; if (lbFrom) lbFrom.focus(); }
  tiles.forEach((t, i) => t.addEventListener("click", () => openLB(i, t)));
  $("#lb-x").addEventListener("click", closeLB); $("#lb-p").addEventListener("click", () => showLB(lbI - 1)); $("#lb-n").addEventListener("click", () => showLB(lbI + 1));
  lb.addEventListener("click", e => { if (e.target === lb) closeLB(); });
  addEventListener("keydown", e => { if (lb.hidden) return; if (e.key === "ArrowRight") showLB(lbI + 1); if (e.key === "ArrowLeft") showLB(lbI - 1); });

  /* ---------------- Enredadera (cómo reservar) ---------------- */
  const resWrap = $("#res-wrap"), vine = $("#vine"), vPath = $("#vine-path"), vBg = $("#vine-bg"), vTip = $("#vine-tip"), pasos = $$(".paso");
  let vLen = 0;
  function buildVine() {
    if (!resWrap) return; const W = resWrap.clientWidth, H = resWrap.clientHeight; if (!W || !H) return;
    vine.setAttribute("viewBox", "0 0 " + W + " " + H); vine.setAttribute("width", W); vine.setAttribute("height", H);
    const x = innerWidth >= 900 ? W / 2 : 20, a = 16, n = Math.max(3, Math.round(H / 140)), st = H / n; let d = "M" + x + " 0";
    for (let i = 0; i < n; i++) { const y = i * st, s = i % 2 ? -1 : 1; d += " C" + (x + a * s) + " " + (y + st / 3) + " " + (x - a * s) + " " + (y + st * 2 / 3) + " " + x + " " + (y + st); }
    vPath.setAttribute("d", d); vBg.setAttribute("d", d); vLen = vPath.getTotalLength(); vPath.style.strokeDasharray = vLen; vPath.style.strokeDashoffset = RM ? 0 : vLen;
  }
  function updateVine() {
    if (!resWrap || !vLen) return; const r = resWrap.getBoundingClientRect();
    const k = RM ? 1 : clamp((vh * .62 - r.top) / r.height); vPath.style.strokeDashoffset = vLen * (1 - k);
    const pt = vPath.getPointAtLength(vLen * k); vTip.setAttribute("x", pt.x - 17); vTip.setAttribute("y", pt.y - 17);
    pasos.forEach(p => { const pr = p.getBoundingClientRect(); p.classList.toggle("is-on", RM || pr.top + 30 < vh * .62); });
  }

  /* ---------------- FAQ ---------------- */
  $$(".qa button").forEach(b => b.addEventListener("click", () => {
    const open = b.getAttribute("aria-expanded") === "true"; b.setAttribute("aria-expanded", String(!open)); b.closest(".qa").classList.toggle("is-open", !open);
  }));

  /* ---------------- Formulario → WhatsApp ---------------- */
  const form = $("#form"), msg = $("#form-msg");
  if (form) {
    const fecha = $("#f-fecha"); if (fecha) fecha.min = new Date().toISOString().slice(0, 10);
    form.addEventListener("submit", e => {
      e.preventDefault(); const nombre = $("#f-nombre"), inv = $("#f-inv");
      $$(".f", form).forEach(f => f.classList.remove("has-error")); msg.classList.remove("is-error");
      if (!nombre.value.trim()) { nombre.parentElement.classList.add("has-error"); msg.classList.add("is-error"); msg.textContent = "Escribe tu nombre para poder saludarte."; nombre.focus(); return; }
      if (inv.value && +inv.value < 1) { inv.parentElement.classList.add("has-error"); msg.classList.add("is-error"); msg.textContent = "Los invitados deben ser al menos 1."; inv.focus(); return; }
      if (!waOn) { msg.classList.add("is-error"); msg.textContent = "El envío por WhatsApp no está disponible por ahora."; return; }
      let t = "Hola, soy " + nombre.value.trim() + ". Quiero información para un evento en Finca Bugambilia. Tipo: " + $("#f-tipo").value + ".";
      if (fecha.value) { const [y, m, d] = fecha.value.split("-"); t += " Fecha: " + d + "/" + m + "/" + y + "."; }
      if (inv.value) t += " Invitados: " + inv.value + ".";
      const m = $("#f-msg").value.trim(); if (m) t += " " + m;
      msg.textContent = "Abriendo WhatsApp…"; abrirWhatsApp(t);
    });
  }

  /* ---------------- Pie ---------------- */
  const yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();
  $("#totop").addEventListener("click", () => scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }));

  /* ---------------- Motor de scroll (un solo bucle rAF) ---------------- */
  const pins = $$("[data-p]"); const hooks = { jardin: updateMani, portal: updatePortal, dia: updateDia };
  pins.forEach(el => { el._p = -1; el._t = 0; });
  function progOf(el, mode) {
    const r = el.getBoundingClientRect(), H = r.height;
    if (mode === "pin") return clamp(-r.top / Math.max(1, H - vh));
    if (mode === "hero") return clamp(-r.top / H);
    return clamp((vh - r.top) / (vh + H));
  }
  let last = performance.now(), lastY = scrollY;
  function tick(t) {
    const dt = Math.min(.05, (t - last) / 1000) || .016; last = t;
    const y = scrollY; scrollVel = lerp(scrollVel, (y - lastY) / Math.max(dt, .001), .15); lastY = y;
    windX = lerp(windX, 0, .03);
    root.style.setProperty("--prog", (y / Math.max(1, document.documentElement.scrollHeight - vh)).toFixed(4));
    pins.forEach(el => {
      const r = el.getBoundingClientRect(); if (r.bottom < -vh || r.top > vh * 2) return;
      const target = progOf(el, el.dataset.p); if (el._p < 0) el._p = target; el._t = target;
      el._p = lerp(el._p, target, RM ? 1 : .14); if (Math.abs(el._p - target) < .0005) el._p = target;
      el.style.setProperty("--p", el._p.toFixed(4));
      const h = hooks[el.id]; if (h) h(el._p);
    });
    if (!RM) {
      cx = lerp(cx, tx, .08); cy = lerp(cy, ty, .08);
      if (tilt && FINE) tilt.style.transform = "rotateX(" + cx.toFixed(2) + "deg) rotateY(" + cy.toFixed(2) + "deg)";
      hx = lerp(hx, mx, .12); hy = lerp(hy, my, .12);
      if (halo && FINE) halo.style.transform = "translate(" + hx.toFixed(1) + "px," + hy.toFixed(1) + "px)";
      if (hero) hero.style.setProperty("--px", (pnx * -1).toFixed(3));
      engines.forEach(e => e.frame(dt));
      updateMarquee();
    }
    updateNav(y); updateVine(); geoCounters();
    requestAnimationFrame(tick);
  }

  function onResize() {
    vw = innerWidth; vh = innerHeight; sizeDia(); buildVine();
    clearTimeout(rzT); rzT = setTimeout(buildGarland, 200);
  }
  addEventListener("resize", onResize);
  addEventListener("load", () => { sizeDia(); buildVine(); setTimeout(() => { sizeDia(); buildVine(); }, 800); });
  sizeDia(); buildVine(); revealByGeometry();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { sizeDia(); buildVine(); });
  requestAnimationFrame(tick);
})();
