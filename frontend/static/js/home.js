/* Home: stacked tool capsules + inline quick link check. */
(function () {
  CG.add({
    ar: { url_label: "الرابط المراد فحصه", url_ph: "https://example.com/login", ex_label: "جرّب مثالًا:", ex_u1: "رابط سليم", ex_u2: "انتحال PayPal", h_title: "قبل أن تضغط، افحص.", h_lead: "أدوات مجانية تعمل في متصفحك لتكشف الروابط والرسائل والملفات المشبوهة، وتدرّبك على التصرف الصحيح. ابدأ بفحص أي رابط وصلك الآن.", h_check: "افحص الرابط",
          h_url_d: "هل الرابط الذي وصلك آمن؟", h_ph_d: "الصق رسالة مشبوهة واكشف حيلتها", h_file_d: "بصمة الملف ونوعه الحقيقي", h_quiz_d: "12 موقفًا بنقاط ومؤقت", h_pass_d: "قوة كلمة مرورك دون إرسالها",
          h_habits: "ثلاث عادات تحميك يوميًا", h1_t: "توقّف", h1_d: "الاستعجال والتهديد وعرض الجوائز هي أدوات المحتال. خذ نفسًا قبل أي ضغطة.",
          h2_t: "تحقّق", h2_d: "افتح التطبيق أو الموقع الرسمي بنفسك، ولا تستخدم الرابط الذي وصلك.", h3_t: "أبلغ", h3_d: "أخبر من حولك وأبلغ الجهة الرسمية، فرسالة واحدة قد تحمي عشرة أشخاص.",
          h_adv: "للمتقدمين: مختبرات ومراقبة", h_open: "تفاصيل أكثر في فاحص الروابط", h_empty: "الصق رابطًا أولًا." },
    en: { url_label: "Link to scan", url_ph: "https://example.com/login", ex_label: "Try an example:", ex_u1: "Safe link", ex_u2: "PayPal look-alike", h_title: "Check before you click.", h_lead: "Free tools that run in your browser to spot suspicious links, messages and files, and train you to react the right way. Start by checking any link you just received.", h_check: "Check link",
          h_url_d: "Is the link you got safe?", h_ph_d: "Paste a message and expose the trick", h_file_d: "File fingerprint and real type", h_quiz_d: "12 situations with points and a timer", h_pass_d: "Password strength, never sent anywhere",
          h_habits: "Three daily habits that protect you", h1_t: "Pause", h1_d: "Urgency, threats and prizes are a scammer's tools. Take a breath before any click.",
          h2_t: "Verify", h2_d: "Open the official app or site yourself instead of using the link you were sent.", h3_t: "Report", h3_d: "Tell people around you and report it. One message can protect ten people.",
          h_adv: "Advanced: labs and monitoring", h_open: "More detail in the link scanner", h_empty: "Paste a link first." }
  });
  const form = document.getElementById("quickForm"), input = document.getElementById("quickInput");
  const btn = document.getElementById("quickBtn"), out = document.getElementById("quickOut"), ex = document.getElementById("quickEx");
  [["ex_u1", "https://github.com/"], ["ex_u2", "http://paypal.com.account-verify.xyz/login?update=1"]].forEach(function (e) {
    const b = CG.el("button", "chip chip-btn"); b.type = "button"; b.dataset.i18n = e[0];
    b.addEventListener("click", function () { input.value = e[1]; form.requestSubmit(); });
    ex.appendChild(b);
  });
  let last = null;
  function draw() {
    if (!last) return;
    const r = last, wrap = CG.el("div", "quick-res v-" + r.verdict);
    const head = CG.el("div", "qr-head");
    head.append(CG.el("strong", "", CG.t("v_" + r.verdict)), CG.el("span", "qr-score", CG.t("score") + ": " + CG.num(r.score) + " / 100"));
    wrap.appendChild(head);
    const top = r.findings.filter(function (f) { return f.points > 0; }).slice(0, 3);
    if (!top.length) wrap.appendChild(CG.el("p", "note", CG.t("no_findings")));
    top.forEach(function (f) {
      const row = CG.el("div", "qr-row"); row.append(CG.el("b", "", f.title[CG.lang]), CG.el("span", "", f.why[CG.lang])); wrap.appendChild(row);
    });
    const more = CG.el("a", "qr-more", CG.t("h_open")); more.href = "/url-scanner"; wrap.appendChild(more);
    out.replaceChildren(wrap);
  }
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    const v = input.value.trim();
    if (!v) { last = null; out.replaceChildren(CG.el("div", "alert alert-warn", CG.t("h_empty"))); return; }
    btn.disabled = true; out.replaceChildren(CG.el("p", "empty", CG.t("analyzing")));
    const r = await CG.api("/api/scan/url", { url: v });
    btn.disabled = false;
    if (r.ok) { last = r.result; draw(); } else { last = null; out.replaceChildren(CG.el("div", "alert alert-danger", CG.t("err_" + r.error))); }
  });
  document.addEventListener("cg:lang", draw);
  CG.apply();
})();
