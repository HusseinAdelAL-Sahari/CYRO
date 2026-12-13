/* CYRO attack map. Offline dotted world map; arcs are drawn from the origin stored on each real
   engine event (simulated origins are illustrative SIM-NN nodes) to the protected server. */
(function () {
  CG.add({
    ar: { mp_attack: "هجوم نفذ", mp_blocked: "تم حظره", mp_local: "مستخدم محلي", mp_server: "الخادم المحمي",
          mp_note: "مصادر الهجوم في المحاكاة نقاط توضيحية (SIM) ولا تمثل مواقع أو دول حقيقية.",
          mp_origins: "المصادر", mp_passed: "نفذت", mp_blk: "حُظرت", mp_tip_allowed: "محاولات نفذت", mp_tip_blocked: "محاولات محظورة", mp_tip_last: "آخر نشاط",
          mp_empty: "ستظهر الهجمات هنا لحظة حدوثها. شغّل محاكاة من المختبر." },
    en: { mp_attack: "Attack passed", mp_blocked: "Blocked", mp_local: "Local user", mp_server: "Protected server",
          mp_note: "Attack origins in the simulation are illustrative SIM points and do not represent real locations or countries.",
          mp_origins: "Origins", mp_passed: "Passed", mp_blk: "Blocked", mp_tip_allowed: "Attempts passed", mp_tip_blocked: "Attempts blocked", mp_tip_last: "Last activity",
          mp_empty: "Attacks appear here the moment they happen. Run a simulation from the lab." }
  });

  const LON0 = -180, LON1 = 180, LAT0 = 80, LAT1 = -58, ASPECT = (LAT0 - LAT1) / (LON1 - LON0);
  const TAU = Math.PI * 2;
  let dotsPromise = null;
  const loadDots = function () {
    return dotsPromise || (dotsPromise = fetch("/static/data/world-dots.json").then(function (r) { return r.json(); })
      .then(function (j) { return j.dots; }).catch(function () { return []; }));
  };
  const rgba = function (hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  };
  const FONT = "'Plex Arabic','Segoe UI',Tahoma,sans-serif";
  const instances = [];

  function mount(box) {
    const server = [Number(box.dataset.lat), Number(box.dataset.lon)];
    const legendBox = box.parentNode.querySelector(".map-legend");
    const base = document.createElement("canvas"), over = document.createElement("canvas"), tip = document.createElement("div"), empty = document.createElement("div");
    base.className = "map-canvas"; over.className = "map-canvas over"; tip.className = "map-tip"; tip.hidden = true; empty.className = "map-empty";
    box.append(base, over, empty, tip);
    const bctx = base.getContext("2d"), octx = over.getContext("2d");
    const S = { w: 0, h: 0, dpr: 1, dots: [], nodes: new Map(), arcs: [], passed: 0, blocked: 0, dirty: true };
    // CYRO palette: land in brand blues, attacks coral, blocked green, protected server light blue
    const col = { danger: "#FF6B6B", safe: "#2FD38B", accent: "#6DB6FF", land: "#2078CF", grid: "#6DB6FF" };

    const proj = function (lon, lat) { return [((lon - LON0) / (LON1 - LON0)) * S.w, ((LAT0 - lat) / (LAT0 - LAT1)) * S.h]; };

    function drawBase() {
      bctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
      bctx.clearRect(0, 0, S.w, S.h);
      // faint graticule every 30 degrees; the equator is slightly stronger
      bctx.lineWidth = 1;
      for (let lon = -150; lon <= 150; lon += 30) { const x = proj(lon, 0)[0]; bctx.strokeStyle = rgba(col.grid, 0.06); bctx.beginPath(); bctx.moveTo(x, 0); bctx.lineTo(x, S.h); bctx.stroke(); }
      for (let lat = -30; lat <= 60; lat += 30) { const y = proj(0, lat)[1]; bctx.strokeStyle = rgba(col.grid, lat === 0 ? 0.13 : 0.06); bctx.beginPath(); bctx.moveTo(0, y); bctx.lineTo(S.w, y); bctx.stroke(); }
      // land dots in two tones so the continents have depth
      const r = Math.max(1.15, S.w / 620);
      [[0, 0.34], [1, 0.62]].forEach(function (tone) {
        bctx.fillStyle = rgba(col.land, tone[1]); bctx.beginPath();
        S.dots.forEach(function (d) {
          const bright = ((Math.round(d[0] * 3) * 7 + Math.round(d[1] * 3) * 13) % 6 + 6) % 6 === 0 ? 1 : 0;
          if (bright !== tone[0]) return;
          const p = proj(d[0], d[1]); bctx.moveTo(p[0] + r, p[1]); bctx.arc(p[0], p[1], r, 0, TAU);
        });
        bctx.fill();
      });
    }
    function resize() {
      const w = Math.floor(box.getBoundingClientRect().width);
      if (w < 100) return;
      S.w = w; S.h = Math.round(w * ASPECT); S.dpr = window.devicePixelRatio || 1;
      box.style.height = S.h + "px";
      [base, over].forEach(function (c) { c.width = Math.round(S.w * S.dpr); c.height = Math.round(S.h * S.dpr); });
      drawBase();
    }

    function colorFor(node) { return node.local ? col.accent : node.last === "dropped" ? col.safe : col.danger; }
    function pill(ctx, x, y, text, size) {
      ctx.font = "600 " + size + "px " + FONT;
      const tw = ctx.measureText(text).width, pw = tw + 18, ph = size + 10, px = x - pw / 2, py = y - ph / 2, rr = ph / 2;
      ctx.fillStyle = "rgba(0,5,33,.82)"; ctx.strokeStyle = rgba(col.accent, 0.55); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(px + rr, py); ctx.arcTo(px + pw, py, px + pw, py + ph, rr); ctx.arcTo(px + pw, py + ph, px, py + ph, rr);
      ctx.arcTo(px, py + ph, px, py, rr); ctx.arcTo(px, py, px + pw, py, rr); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#EEF4FF"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(text, x, y + 0.5);
    }

    let lastPaint = 0, onScreen = true;
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; }).observe(box);
    function frame(now) {
      if (!box.isConnected) return;
      // full speed only while something is moving; a calm map redraws ~11 times a second
      let busy = S.arcs.length > 0;
      if (!busy) S.nodes.forEach(function (n) { if (now - n.ts < 2600) busy = true; });
      if (document.hidden || !onScreen || now - lastPaint < (busy ? 33 : 120)) { requestAnimationFrame(frame); return; }
      lastPaint = now;
      octx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
      octx.clearRect(0, 0, S.w, S.h);
      const sp = proj(server[1], server[0]), u = Math.max(0.75, S.w / 1000);

      // nodes: soft halo + core + expanding ripple on fresh activity
      S.nodes.forEach(function (n) {
        const p = proj(n.lon, n.lat), c = colorFor(n), age = now - n.ts, vol = Math.min(4, Math.log2(n.passed + n.blocked + 1) / 2);
        const halo = octx.createRadialGradient(p[0], p[1], 0, p[0], p[1], (10 + vol * 3) * u);
        halo.addColorStop(0, rgba(c, 0.38)); halo.addColorStop(1, rgba(c, 0));
        octx.fillStyle = halo; octx.beginPath(); octx.arc(p[0], p[1], (10 + vol * 3) * u, 0, TAU); octx.fill();
        if (age < 2600) {
          octx.strokeStyle = rgba(c, 0.7 * (1 - age / 2600)); octx.lineWidth = 1.4;
          octx.beginPath(); octx.arc(p[0], p[1], (4 + (age / 2600) * 16) * u, 0, TAU); octx.stroke();
        }
        octx.fillStyle = c; octx.beginPath(); octx.arc(p[0], p[1], (2.6 + vol * 0.7) * u, 0, TAU); octx.fill();
      });

      // arcs: gradient comet tail + glowing head, impact ring on arrival
      S.arcs = S.arcs.filter(function (a) {
        const age = now - a.t0, dur = 1000, fade = 1500;
        if (age > dur + fade) return false;
        const head = Math.min(1, age / dur) * a.reach, f = age > dur ? 1 - (age - dur) / fade : 1;
        const tailT = age > dur ? head * Math.min(0.9, (age - dur) / fade) : Math.max(0, head - 0.5);
        const x0 = a.from[0], y0 = a.from[1], x1 = a.to[0], y1 = a.to[1];
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - Math.hypot(x1 - x0, y1 - y0) * 0.28;
        const at = function (t) { const q = 1 - t; return [q * q * x0 + 2 * q * t * mx + t * t * x1, q * q * y0 + 2 * q * t * my + t * t * y1]; };
        const t0p = at(tailT), h = at(head);
        const g = octx.createLinearGradient(t0p[0], t0p[1], h[0], h[1]);
        g.addColorStop(0, rgba(a.color, 0)); g.addColorStop(1, rgba(a.color, 0.95 * f));
        octx.strokeStyle = g; octx.lineWidth = (a.thin ? 1 : 1.9) * u; octx.lineCap = "round";
        octx.beginPath();
        for (let i = 0; i <= 28; i++) { const t = tailT + (head - tailT) * (i / 28), q = at(t); if (i === 0) octx.moveTo(q[0], q[1]); else octx.lineTo(q[0], q[1]); }
        octx.stroke();
        octx.save(); octx.shadowColor = a.color; octx.shadowBlur = 10; octx.fillStyle = rgba(a.color, f);
        octx.beginPath(); octx.arc(h[0], h[1], 2.6 * u, 0, TAU); octx.fill(); octx.restore();
        if (age > dur) {
          octx.strokeStyle = rgba(a.color, 0.75 * f); octx.lineWidth = 2;
          octx.beginPath(); octx.arc(h[0], h[1], (4 + ((age - dur) / fade) * 14) * u, 0, TAU); octx.stroke();
        }
        return true;
      });

      // protected server: two radar rings, solid core, label pill (drawn last so it stays on top)
      [0, 0.5].forEach(function (ph) {
        const ring = (((now % 2800) / 2800) + ph) % 1;
        octx.strokeStyle = rgba(col.accent, 0.55 * (1 - ring)); octx.lineWidth = 1.5;
        octx.beginPath(); octx.arc(sp[0], sp[1], (6 + ring * 20) * u, 0, TAU); octx.stroke();
      });
      octx.save(); octx.shadowColor = col.accent; octx.shadowBlur = 14; octx.fillStyle = col.accent;
      octx.beginPath(); octx.arc(sp[0], sp[1], 5.5 * u, 0, TAU); octx.fill(); octx.restore();
      octx.strokeStyle = "#FFFFFF"; octx.lineWidth = 1.6; octx.beginPath(); octx.arc(sp[0], sp[1], 5.5 * u, 0, TAU); octx.stroke();
      pill(octx, Math.min(S.w - 60, Math.max(60, sp[0])), sp[1] - 22 * u, CG.t("mp_server"), Math.max(10, S.w / 88));

      if (S.dirty) { S.dirty = false; legend(); }
      requestAnimationFrame(frame);
    }

    function legend() {
      empty.textContent = CG.t("mp_empty");
      empty.hidden = S.nodes.size > 0;
      if (!legendBox) return;
      const item = function (color, text) {
        const s = document.createElement("span"); s.className = "lg-item";
        const d = document.createElement("i"); d.style.background = color; d.style.boxShadow = "0 0 8px " + color;
        s.append(d, document.createTextNode(text)); return s;
      };
      const stat = document.createElement("span"); stat.className = "lg-stat";
      [["mp_origins", S.nodes.size], ["mp_passed", S.passed], ["mp_blk", S.blocked]].forEach(function (x) {
        const b = document.createElement("b"); b.textContent = CG.num(x[1]);
        const w = document.createElement("span"); w.append(document.createTextNode(CG.t(x[0]) + " "), b); stat.appendChild(w);
      });
      legendBox.replaceChildren(item(col.danger, CG.t("mp_attack")), item(col.safe, CG.t("mp_blocked")), item(col.accent, CG.t("mp_local")), stat);
    }

    function add(e, animate) {
      const g = e.details && e.details.geo;
      if (!g) return;
      const code = (e.details && e.details.origin) || e.source, local = code === "LOCAL", key = local ? "L:" + e.source : code;
      let n = S.nodes.get(key);
      if (!n) { n = { code: code, lon: g[1], lat: g[0], passed: 0, blocked: 0, ts: -1e9, kind: null, last: null, local: local }; S.nodes.set(key, n); }
      n.lon = g[1]; n.lat = g[0]; n.kind = e.kind; n.last = e.outcome;
      if (e.outcome === "dropped") { n.blocked++; S.blocked++; } else { n.passed++; S.passed++; }
      S.dirty = true;
      if (!animate) return;
      const now = performance.now();
      n.ts = now;
      const a = { from: proj(g[1], g[0]), to: proj(server[1], server[0]), t0: now, thin: local,
                  color: local ? col.accent : e.outcome === "dropped" ? col.safe : col.danger, reach: e.outcome === "dropped" ? 0.86 : 1 };
      S.arcs.push(a);
      if (S.arcs.length > 120) S.arcs.shift();
    }
    function set(list) {
      S.nodes.clear(); S.arcs = []; S.passed = S.blocked = 0;
      (list || []).forEach(function (e) { add(e, false); });
      S.dirty = true;
    }
    function clear() { set([]); }

    over.addEventListener("pointermove", function (ev) {
      const r = over.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
      let best = null, bd = 16;
      S.nodes.forEach(function (n) { const p = proj(n.lon, n.lat), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = n; } });
      if (!best) { tip.hidden = true; return; }
      const title = document.createElement("strong"); title.textContent = best.local ? CG.t("mp_local") : best.code;
      const l1 = document.createElement("div"); l1.textContent = CG.t("mp_tip_allowed") + ": " + CG.num(best.passed);
      const l2 = document.createElement("div"); l2.textContent = CG.t("mp_tip_blocked") + ": " + CG.num(best.blocked);
      const l3 = document.createElement("div"); l3.className = "dim"; l3.textContent = CG.t("mp_tip_last") + ": " + (best.kind ? CG.t("k_" + best.kind) : "-");
      tip.replaceChildren(title, l1, l2, l3); tip.hidden = false;
      tip.style.left = Math.min(S.w - 170, Math.max(4, x + 12)) + "px"; tip.style.top = Math.max(4, y - 10) + "px";
    });
    over.addEventListener("pointerleave", function () { tip.hidden = true; });

    new ResizeObserver(resize).observe(box);
    document.addEventListener("cg:lang", function () { S.dirty = true; });
    loadDots().then(function (d) { S.dots = d; resize(); });
    resize(); legend(); requestAnimationFrame(frame);
    const api = { add: function (e) { add(e, true); }, set: set, clear: clear };
    instances.push(api);
    return api;
  }

  window.AttackMap = { mount: mount };
})();
