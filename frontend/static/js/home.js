/* Home: stacked tool capsules + inline quick link check. */
(function () {
  CG.add({
    ar: { h_take_t: "خذ المشروع معك على جوالك", h_take_d: "امسح الرمز بكاميرا جوالك لتجرّب الأدوات وتلعب التحدّي وتشارك أصدقاءك، وتكمل لاحقًا في أي وقت.", h_play: "ابدأ تحدّي الـ12 سؤالًا", h_live: "اليوم على المنصة: {n} عملية فحص · {p} جولة في التحدّي", url_label: "الرابط المراد فحصه", url_ph: "https://example.com/login", ex_label: "جرّب مثالًا:", ex_u1: "رابط سليم", ex_u2: "انتحال PayPal", h_title_a: "أهلًا بك في", h_title_b: "CYRO", d_app: "الرسائل", d_from1: "رقم مجهول", d_msg1: "عاجل: تم تعليق حسابك البنكي. أكّد بياناتك خلال ساعة وإلا سيُغلق الحساب:", d_link1: "alrajhi-secure-login.top/verify", d_v1: "خطر", d_c1a: "نطاق مريب", d_c1b: "استعجال وتهديد", d_c1c: "يطلب بياناتك", d_from2: "سارة", d_msg2: "مرحبًا، تم نقل اجتماع الغد إلى العاشرة صباحًا في القاعة 2. شكرًا لك.", d_v2: "آمن", d_c2a: "بلا روابط", d_c2b: "لا يطلب بيانات", h_lead: "مبادرة توعوية من فريق HEXOUR Technology تعلّمك كيف تحمي نفسك وأسرتك من الاحتيال الإلكتروني. أدواتنا مجانية، وتجربتك لن تستغرق أكثر من 3 دقائق.", h_s1: "افحص", h_s2: "العب وتعلّم", h_s3: "شارك من تحب", h_try: "جرّب فحص رابط", h_try_t: "جرّب الآن: هل هذا الرابط آمن؟", h_try_d: "الصق أي رابط وصلك وسنخبرك إن كان فيه علامات احتيال، ولماذا.", g_m: "صباح الخير", g_a: "طاب يومك", g_e: "مساء الخير", g_sub: "يسعدنا أنك هنا", h_check: "افحص الرابط",
          h_url_d: "هل الرابط الذي وصلك آمن؟", h_ph_d: "الصق رسالة مشبوهة واكشف حيلتها", h_file_d: "بصمة الملف ونوعه الحقيقي", h_quiz_d: "12 موقفًا بنقاط ومؤقت", h_pass_d: "قوة كلمة مرورك دون إرسالها",
          h_habits: "ثلاث عادات تحميك يوميًا", h1_t: "توقّف", h1_d: "الاستعجال والتهديد وعرض الجوائز هي أدوات المحتال. خذ نفسًا قبل أي ضغطة.",
          h2_t: "تحقّق", h2_d: "افتح التطبيق أو الموقع الرسمي بنفسك، ولا تستخدم الرابط الذي وصلك.", h3_t: "أبلغ", h3_d: "أخبر من حولك وأبلغ الجهة الرسمية، فرسالة واحدة قد تحمي عشرة أشخاص.",
          h_adv: "للمتقدمين: مختبرات ومراقبة", h_open: "تفاصيل أكثر في فاحص الروابط", h_empty: "الصق رابطًا أولًا." },
    en: { h_take_t: "Take it with you on your phone", h_take_d: "Scan the code with your phone camera to try the tools, play the challenge and share it with friends, any time later.", h_play: "Start the 12-question challenge", h_live: "Today on the platform: {n} checks · {p} challenge rounds", url_label: "Link to scan", url_ph: "https://example.com/login", ex_label: "Try an example:", ex_u1: "Safe link", ex_u2: "PayPal look-alike", h_title_a: "Welcome to", h_title_b: "CYRO", d_app: "Messages", d_from1: "Unknown number", d_msg1: "URGENT: your bank account is suspended. Confirm your details within one hour or it will be closed:", d_link1: "alrajhi-secure-login.top/verify", d_v1: "Danger", d_c1a: "Suspicious domain", d_c1b: "Urgency and threat", d_c1c: "Asks for your data", d_from2: "Sara", d_msg2: "Hi, tomorrow's meeting has moved to 10 AM in room 2. Thank you.", d_v2: "Safe", d_c2a: "No links", d_c2b: "Asks for no data", h_lead: "An awareness initiative by the HEXOUR Technology team that shows you how to protect yourself and your family from online scams. The tools are free and your visit takes about 3 minutes.", h_s1: "Check", h_s2: "Play and learn", h_s3: "Share", h_try: "Try a link check", h_try_t: "Try it now: is this link safe?", h_try_d: "Paste any link you received and we will tell you if it shows scam signs, and why.", g_m: "Good morning", g_a: "Good afternoon", g_e: "Good evening", g_sub: "glad you are here", h_check: "Check link",
          h_url_d: "Is the link you got safe?", h_ph_d: "Paste a message and expose the trick", h_file_d: "File fingerprint and real type", h_quiz_d: "12 situations with points and a timer", h_pass_d: "Password strength, never sent anywhere",
          h_habits: "Three daily habits that protect you", h1_t: "Pause", h1_d: "Urgency, threats and prizes are a scammer's tools. Take a breath before any click.",
          h2_t: "Verify", h2_d: "Open the official app or site yourself instead of using the link you were sent.", h3_t: "Report", h3_d: "Tell people around you and report it. One message can protect ten people.",
          h_adv: "Advanced: labs and monitoring", h_open: "More detail in the link scanner", h_empty: "Paste a link first." }
  });
  const greet = document.getElementById("greetText");
  function paintGreet() {
    const h = new Date().getHours(), k = h >= 5 && h < 12 ? "g_m" : h >= 12 && h < 17 ? "g_a" : "g_e";
    greet.textContent = CG.t(k) + " · " + CG.t("g_sub");
  }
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
  const live = document.getElementById("live"); let stats = null;
  function paintLive() {
    if (!stats) return;
    const n = stats.url + stats.phishing + stats.file;
    live.hidden = n + stats.quiz === 0;
    live.textContent = CG.t("h_live").replace("{n}", CG.num(n)).replace("{p}", CG.num(stats.quiz));
  }
  CG.apiGet("/api/visits").then(function (r) { if (r.ok) { stats = r.stats; paintLive(); } });
  paintGreet();
  document.addEventListener("cg:lang", function () { draw(); paintLive(); paintGreet(); });
  CG.apply();
})();
