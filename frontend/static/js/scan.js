/* URL scanner + phishing detector page logic. */
(function () {
  CG.add({
    ar: { url_label: "الرابط المراد فحصه", url_ph: "https://example.com/login", url_btn: "فحص الرابط",
          url_hint: "لا يُحمَّل محتوى الموقع ولا يُفتح. يفحص الخادم شكل الرابط ويتحقق من النطاق وشهادة HTTPS فقط، ولا يُرسل رابطك إلى أي خدمة خارجية.",
          ph_label: "نص الرسالة أو البريد", ph_ph: "الصق هنا نص الرسالة المشبوهة…", ph_btn: "تحليل الرسالة",
          ph_hint: "التحليل قائم على قواعد لغوية معلنة (عربي وإنجليزي)، وليس نموذج ذكاء اصطناعي." },
    en: { url_label: "Link to scan", url_ph: "https://example.com/login", url_btn: "Scan link",
          url_hint: "The page is never loaded or opened. The server only checks the link's structure, the domain and its HTTPS certificate, and your link is not sent to any third-party service.",
          ph_label: "Message or email text", ph_ph: "Paste the suspicious message here…", ph_btn: "Analyze message",
          ph_hint: "Analysis uses declared language rules (Arabic and English), not an AI model." }
  });
  CG.add({
    ar: { ex_label: "جرّب مثالًا جاهزًا:", ex_clear: "مسح", url_lead: "الصق أي رابط وصلك قبل أن تضغط عليه، وسنخبرك إن كان فيه علامات احتيال ولماذا.", ph_lead: "الصق نص رسالة SMS أو واتساب أو بريد وصلك، وسنبيّن العبارات والروابط التي تدل على تصيّد.",
          ex_u1: "رابط سليم", ex_u2: "انتحال PayPal", ex_u3: "رابط مختصر", ex_p1: "رسالة بنك مزيفة", ex_p2: "رسالة جائزة", ex_p3: "رسالة عادية" },
    en: { ex_label: "Try a ready example:", ex_clear: "Clear", url_lead: "Paste any link you received before you click it, and we will tell you if it shows scam signs and why.", ph_lead: "Paste the text of an SMS, WhatsApp or email you received, and we will show the phrases and links that point to phishing.",
          ex_u1: "Safe link", ex_u2: "PayPal look-alike", ex_u3: "Shortened link", ex_p1: "Fake bank alert", ex_p2: "Prize scam", ex_p3: "Normal message" }
  });
  const EXAMPLES = {
    url: [["ex_u1", "https://github.com/"], ["ex_u2", "http://paypal.com.account-verify.xyz/login?update=1"], ["ex_u3", "http://bit.ly/3xYzAbC"]],
    phishing: [["ex_p1", { ar: "عاجل: تم تعليق حسابك البنكي. اضغط هنا وأدخل رمز التحقق خلال 24 ساعة وإلا سيتم إغلاق الحساب: http://alrajhi-secure-login.top/verify", en: "URGENT: your bank account has been suspended. Click here and enter your verification code within 24 hours or it will be closed: http://alrajhi-secure-login.top/verify" }],
               ["ex_p2", { ar: "مبروك لقد فزت بجائزة قيمتها 5000 ريال! أرسل رقم بطاقتك الائتمانية لاستلام الجائزة الآن.", en: "Congratulations, you won a 5000 prize! Send your credit card number to claim your prize right now." }],
               ["ex_p3", { ar: "مرحبًا سارة، تم نقل اجتماع الغد إلى الساعة العاشرة صباحًا في قاعة 2. شكرًا.", en: "Hi Sara, tomorrow's meeting has moved to 10 AM in room 2. Thanks." }]]
  };
  const form = document.getElementById("scanForm");
  const kind = form.dataset.kind;
  const input = document.getElementById("scanInput");
  const btn = document.getElementById("scanBtn");
  const out = document.getElementById("result");

  const ex = document.createElement("div"); ex.className = "examples";
  const lead = document.createElement("p"); lead.className = "tool-lead"; form.parentNode.insertBefore(lead, form);
  const exLabel = document.createElement("span"); exLabel.className = "ex-label"; ex.appendChild(exLabel);
  const exBtns = [];
  EXAMPLES[kind].forEach(function (e) {
    const b = document.createElement("button"); b.type = "button"; b.className = "chip chip-btn";
    b.addEventListener("click", function () { input.value = typeof e[1] === "string" ? e[1] : e[1][CG.lang]; input.focus(); });
    exBtns.push([b, e[0]]); ex.appendChild(b);
  });
  form.appendChild(ex);
  function labels() {
    lead.textContent = CG.t(kind === "url" ? "url_lead" : "ph_lead"); exLabel.textContent = CG.t("ex_label");
    exBtns.forEach(function (x) { x[0].textContent = CG.t(x[1]); });
  }
  document.addEventListener("cg:lang", labels); labels();

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    const v = input.value.trim();
    if (!v) { CG.showError(out, "empty"); return; }
    btn.disabled = true; CG.showLoading(out);
    const r = await CG.api("/api/scan/" + kind, kind === "url" ? { url: v } : { text: v });
    btn.disabled = false;
    if (r.ok) CG.renderResult(out, r.result, kind); else CG.showError(out, r.error);
  });
  CG.apply();
})();
