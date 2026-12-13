/* Booth (kiosk) mode: open any page with ?kiosk=1 once. After 90 s without touch the page returns to the
   start screen so the next visitor never sees the previous one's result. ?kiosk=0 turns it off. */
(function () {
  let on = false;
  try {
    const q = new URLSearchParams(location.search).get("kiosk");
    if (q === "1") localStorage.setItem("cyro_kiosk", "1"); else if (q === "0") localStorage.removeItem("cyro_kiosk");
    on = localStorage.getItem("cyro_kiosk") === "1";
  } catch (e) { return; }
  if (!on) return;
  document.documentElement.classList.add("kiosk");
  const IDLE = 90000, WARN = 10000;
  let idle = null, tick = null, box = null;
  const t = function (ar, en) { return document.documentElement.lang === "en" ? en : ar; };
  function reset() {
    if (box) { box.remove(); box = null; }
    clearTimeout(idle); clearInterval(tick);
    idle = setTimeout(warn, IDLE - WARN);
  }
  function warn() {
    let left = WARN / 1000;
    box = document.createElement("div"); box.className = "kiosk-warn"; box.setAttribute("role", "alertdialog");
    const p = document.createElement("p"), b = document.createElement("button");
    b.className = "btn"; b.type = "button"; b.addEventListener("click", reset);
    const paint = function () { p.textContent = t("هل ما زلت هنا؟ سنعود للبداية خلال " + left + " ث", "Still there? Returning to the start in " + left + " s"); b.textContent = t("نعم، أكمل", "Yes, continue"); };
    paint(); box.append(p, b); document.body.appendChild(box);
    tick = setInterval(function () { left -= 1; if (left <= 0) { clearInterval(tick); location.replace("/"); } else paint(); }, 1000);
  }
  ["pointerdown", "keydown", "touchstart", "wheel"].forEach(function (ev) { document.addEventListener(ev, function () { if (!box) reset(); }, { passive: true }); });
  reset();
})();
