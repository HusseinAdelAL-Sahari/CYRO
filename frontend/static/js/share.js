/* Shareable result card (drawn locally on a canvas, nothing is uploaded). */
(function () {
  CG.add({
    ar: { sh_card: "حمّل بطاقة نتيجتي", sh_share: "شارك بطاقة نتيجتي", sh_busy: "جارٍ التجهيز…", sh_card_title: "تحدّي الوعي الأمني", sh_card_tag: "قبل أن تضغط، افحص." },
    en: { sh_card: "Download my result card", sh_share: "Share my result card", sh_busy: "Preparing…", sh_card_title: "Security awareness challenge", sh_card_tag: "Check before you click." }
  });
  const el = CG.el;
  // ---------- result card (1080 x 1350 PNG) ----------
  const CAPS = [["#2F8BE3", "#2078CF"], ["#1A63C9", "#0E4EB2"], ["#0A3590", "#011F65"], ["#05196F", "#020C47"], ["#020E4C", "#000521"]];
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  async function drawCard(o) {
    const F = '"Plex Arabic","Segoe UI",Tahoma,sans-serif', ar = CG.lang === "ar";
    try { await Promise.all([document.fonts.load('700 64px "Plex Arabic"'), document.fonts.load('500 40px "Plex Arabic"')]); } catch (e) { /* fall back to system fonts */ }
    const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const x = cv.getContext("2d");
    const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#020C47"); bg.addColorStop(1, "#000521"); x.fillStyle = bg; x.fillRect(0, 0, W, H);
    [[W, 380], [0, 980]].forEach(function (g) {
      const rg = x.createRadialGradient(g[0], g[1], 0, g[0], g[1], 560); rg.addColorStop(0, "rgba(32,120,207,.45)"); rg.addColorStop(1, "rgba(32,120,207,0)"); x.fillStyle = rg; x.fillRect(0, 0, W, H);
    });
    x.textAlign = "center"; x.textBaseline = "middle"; x.direction = ar ? "rtl" : "ltr";
    x.fillStyle = "rgba(109,182,255,.9)"; x.font = "700 40px " + F; x.direction = "ltr"; x.fillText("C Y R O   ·   HEXOUR Technology", W / 2, 110);
    x.direction = ar ? "rtl" : "ltr";
    x.fillStyle = "#9FB6DE"; x.font = "500 46px " + F; x.fillText(CG.t("sh_card_title"), W / 2, 230);
    x.fillStyle = "#FFFFFF"; x.font = "700 128px " + F; x.fillText(o.rank, W / 2, 380);
    x.direction = "ltr"; x.fillStyle = "#6DB6FF"; x.font = "700 170px " + F; x.fillText(o.score + " / " + o.total, W / 2, 560);
    x.direction = ar ? "rtl" : "ltr";
    if (o.name) {
      x.font = "700 44px " + F; const tw = x.measureText(o.name).width + 80;
      x.fillStyle = "rgba(0,5,33,.7)"; x.strokeStyle = "rgba(109,182,255,.5)"; x.lineWidth = 2; rr(x, W / 2 - tw / 2, 650, tw, 84, 42); x.fill(); x.stroke();
      x.fillStyle = "#EEF4FF"; x.fillText(o.name, W / 2, 693);
    }
    const w = 840, h = 168, step = 76, y0 = 800;
    CAPS.forEach(function (c, i) {
      const y = y0 + i * step, g = x.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]);
      x.save(); x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 24; x.shadowOffsetY = -8; x.fillStyle = g; rr(x, (W - w) / 2, y, w, h, h / 2); x.fill(); x.restore();
      x.strokeStyle = "rgba(160,205,255," + (i === 4 ? .35 : .28) + ")"; x.lineWidth = 2; rr(x, (W - w) / 2, y, w, h, h / 2); x.stroke();
    });
    x.fillStyle = "#FFFFFF"; x.font = "700 52px " + F; x.fillText(CG.t("sh_card_tag"), W / 2, y0 + 4 * step + 58);
    x.direction = "ltr"; x.fillStyle = "#9FB6DE"; x.font = "500 34px " + F; x.fillText(location.host, W / 2, y0 + 4 * step + 118);
    return cv;
  }
  CG.cardButton = function (info) {          // info: function returning {rank, score, total, name}
    const canFiles = !!(navigator.canShare && navigator.canShare({ files: [new File([""], "a.png", { type: "image/png" })] }));
    const b = el("button", "btn btn-ghost", CG.t(canFiles ? "sh_share" : "sh_card")); b.type = "button";
    b.addEventListener("click", async function () {
      b.disabled = true; const old = b.textContent; b.textContent = CG.t("sh_busy");
      try {
        const cv = await drawCard(info()), blob = await new Promise(function (res) { cv.toBlob(res, "image/png"); });
        const file = new File([blob], "cyro-result.png", { type: "image/png" });
        if (canFiles && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], text: CG.t("sh_card_title") }); } catch (e) { /* cancelled */ } }
        else { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "cyro-result.png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
      } finally { b.disabled = false; b.textContent = old; }
    });
    return b;
  };
})();
