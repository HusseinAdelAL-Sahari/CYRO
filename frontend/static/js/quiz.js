/* Security awareness game: 12 questions, instant feedback, streak + speed points, rank at the end.
   Correctness is always decided on the server (/api/quiz/check and /api/quiz/submit). */
(function () {
  CG.add({
    ar: { q_start: "ابدأ التحدي", q_intro_t: "تحدّي الوعي الأمني", q_intro: "12 موقفًا حقيقيًا من التصيد والهندسة الاجتماعية وكلمات المرور والشبكات. أجب بسرعة تكسب نقاطًا أكثر، وحافظ على سلسلة الإجابات الصحيحة.",
          q_r1: "12 سؤالًا", q_r2: "20 ثانية لكل سؤال", q_r3: "شرح فوري بعد كل إجابة",
          q_of: "السؤال", q_next: "السؤال التالي", q_finish: "اعرض نتيجتي", q_retry: "العب مرة أخرى", q_review: "مراجعة الإجابات",
          q_right_t: "إجابة صحيحة", q_wrong_t: "إجابة غير صحيحة", q_time_t: "انتهى الوقت", q_correct_is: "الإجابة الصحيحة", q_pts: "نقطة",
          q_streak: "سلسلة", q_score: "النقاط", q_time: "ث", q_final: "نتيجتك النهائية", q_rank: "رتبتك", q_bycat: "أداؤك حسب المجال",
          q_share: "انسخ نتيجتي", q_copied: "تم النسخ", q_best: "أفضل سلسلة", q_yours: "إجابتك", q_skipped: "لم تُجب", q_keys: "اختصار: اضغط 1 أو 2 أو 3",
          rk_0: "متدرّب", rk_1: "يقظ", rk_2: "حارس", rk_3: "خبير", rk_4: "أسطورة الأمن",
          rkd_0: "بداية جيدة، راجع الشروحات وأعد المحاولة.", rkd_1: "تعرف الأساسيات، وما زال أمامك بعض الفخاخ.", rkd_2: "وعي أمني جيد، تلتقط معظم محاولات الاحتيال.", rkd_3: "وعي عالٍ، قلّ أن يخدعك مهاجم.", rkd_4: "أداء كامل تقريبًا. شارك ما تعلمته مع من حولك.",
          cat_phishing: "التصيد", cat_social: "الهندسة الاجتماعية", cat_passwords: "كلمات المرور", cat_network: "أمن الشبكات", cat_general: "أمن عام",
          q_load: "جارٍ تحميل الأسئلة…", fb_title: "رأيك يهمنا (سؤالان فقط)", fb_learned: "هل تعلّمت شيئًا جديدًا؟", fb_habit: "هل ستفحص الروابط قبل الضغط عليها من الآن؟", fb_yes: "نعم", fb_some: "قليلًا", fb_maybe: "ربما", fb_no: "لا", fb_thanks: "شكرًا لك!", q_share_txt: "حصلت على رتبة «{r}» ({s}/{t}) في تحدّي الوعي الأمني من CYRO، فريق HEXOUR Technology. جرّب أنت أيضًا!" },
    en: { q_start: "Start the challenge", q_intro_t: "Security awareness challenge", q_intro: "12 real-life situations on phishing, social engineering, passwords and networks. Answer fast for more points and keep your streak alive.",
          q_r1: "12 questions", q_r2: "20 seconds each", q_r3: "Instant explanation after each answer",
          q_of: "Question", q_next: "Next question", q_finish: "Show my result", q_retry: "Play again", q_review: "Answer review",
          q_right_t: "Correct", q_wrong_t: "Not quite", q_time_t: "Time is up", q_correct_is: "Correct answer", q_pts: "pts",
          q_streak: "Streak", q_score: "Points", q_time: "s", q_final: "Your final result", q_rank: "Your rank", q_bycat: "Performance by topic",
          q_share: "Copy my result", q_copied: "Copied", q_best: "Best streak", q_yours: "Your answer", q_skipped: "No answer", q_keys: "Shortcut: press 1, 2 or 3",
          rk_0: "Trainee", rk_1: "Alert", rk_2: "Guardian", rk_3: "Expert", rk_4: "Security legend",
          rkd_0: "A good start. Read the explanations and try again.", rkd_1: "You know the basics, a few traps remain.", rkd_2: "Solid awareness, you catch most scams.", rkd_3: "High awareness, attackers rarely fool you.", rkd_4: "Near-perfect. Share what you learned with others.",
          cat_phishing: "Phishing", cat_social: "Social engineering", cat_passwords: "Passwords", cat_network: "Network security", cat_general: "General security",
          q_load: "Loading questions…", fb_title: "Your opinion matters (two quick questions)", fb_learned: "Did you learn something new?", fb_habit: "Will you check links before clicking from now on?", fb_yes: "Yes", fb_some: "A little", fb_maybe: "Maybe", fb_no: "No", fb_thanks: "Thank you!", q_share_txt: "I reached the “{r}” rank ({s}/{t}) in the CYRO security awareness challenge by the HEXOUR Technology team. Try it!" }
  });
  const SECONDS = 20, el = CG.el;
  const box = document.getElementById("quiz");
  let questions = [], answers = {}, idx = 0, result = null, view = "intro", error = null;
  let fbDone = {}, points = 0, streak = 0, best = 0, fb = null, left = SECONDS, timer = null, locked = false, log = [];

  const rankOf = function (pct) { return pct >= 95 ? 4 : pct >= 80 ? 3 : pct >= 60 ? 2 : pct >= 35 ? 1 : 0; };
  const stop = function () { if (timer) { clearInterval(timer); timer = null; } };

  function intro() {
    const w = el("div", "game-intro");
    const badge = el("div", "game-badge"); badge.innerHTML = ""; 
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("class", "ico xl");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use"); use.setAttribute("href", "#i-shield"); svg.appendChild(use); badge.appendChild(svg);
    w.append(badge, el("h2", "game-title", CG.t("q_intro_t")), el("p", "game-lead", CG.t("q_intro")));
    const rules = el("div", "chips");
    ["q_r1", "q_r2", "q_r3"].forEach(function (k) { rules.appendChild(el("span", "chip on", CG.t(k))); });
    w.appendChild(rules);
    const b = el("button", "btn btn-lg", CG.t("q_start")); b.type = "button"; b.addEventListener("click", start);
    w.appendChild(b);
    return w;
  }

  async function start() {
    stop();
    box.replaceChildren(el("p", "empty", CG.t("q_load")));
    const r = await CG.apiGet("/api/quiz");
    if (!r.ok) { error = r.error; view = "error"; draw(); return; }
    questions = r.questions; answers = {}; idx = 0; result = null; points = 0; streak = 0; best = 0; fb = null; log = [];
    view = "ask"; beginQuestion();
  }

  function beginQuestion() { fb = null; locked = false; left = SECONDS; draw(); stop(); timer = setInterval(tick, 1000); }
  function tick() {
    left -= 1; paintTimer();
    if (left <= 0) { stop(); choose(null); }
  }
  function paintTimer() {
    const t = document.getElementById("gTime"), bar = document.getElementById("gBar");
    if (t) t.textContent = CG.num(Math.max(left, 0)) + CG.t("q_time");
    if (bar) { bar.style.width = Math.max(0, (left / SECONDS) * 100) + "%"; bar.classList.toggle("low", left <= 5); }
  }

  async function choose(i) {
    if (locked) return; locked = true; stop();
    const q = questions[idx], remaining = Math.max(left, 0);
    const r = await CG.api("/api/quiz/check", { id: q.id, pick: i });
    if (!r.ok) { error = r.error; view = "error"; draw(); return; }
    const c = r.result; i = c.picked; answers[q.id] = i === null ? undefined : i;
    let gain = 0;
    if (c.ok) { streak += 1; best = Math.max(best, streak); gain = 100 + Math.round(remaining * 2.5) + Math.min(streak - 1, 5) * 20; points += gain; }
    else { streak = 0; }
    log.push({ q: q, picked: i, c: c });
    fb = { c: c, picked: i, gain: gain, timeout: i === null };
    draw();
  }

  function stats() {
    const w = el("div", "game-stats");
    [["q_score", CG.num(points)], ["q_streak", CG.num(streak)]].forEach(function (p) {
      const s = el("div", "gstat"); s.append(el("span", "k", CG.t(p[0])), el("strong", "", p[1])); w.appendChild(s);
    });
    return w;
  }

  function dots() {
    const w = el("div", "gdots", ""); w.setAttribute("aria-hidden", "true");
    questions.forEach(function (q, i) {
      const d = el("i", "");
      const l = log[i];
      if (l) d.className = l.c.ok ? "ok" : "bad"; else if (i === idx) d.className = "now";
      w.appendChild(d);
    });
    return w;
  }

  function ask() {
    const q = questions[idx], w = el("div", "game");
    const top = el("div", "game-top");
    top.append(el("span", "chip on", CG.t("cat_" + q.cat)), el("span", "meta", CG.t("q_of") + " " + CG.num(idx + 1) + " / " + CG.num(questions.length)), stats());
    w.appendChild(top); w.appendChild(dots());
    if (!fb) {
      const row = el("div", "gtimer"), tr = el("div", "gtrack"), bar = el("div", "gfill"); bar.id = "gBar";
      tr.appendChild(bar); const t = el("span", "gtime", ""); t.id = "gTime"; row.append(tr, t); w.appendChild(row);
    }
    w.appendChild(el("h2", "q-text", q.q[CG.lang]));
    const opts = el("div", "gopts");
    q.options[CG.lang].forEach(function (text, i) {
      let cls = "gopt";
      if (fb) { if (i === fb.c.correct) cls += " right"; else if (i === fb.picked) cls += " wrong"; else cls += " dim"; }
      const b = el("button", cls); b.type = "button"; b.disabled = !!fb;
      b.append(el("span", "gkey", CG.num(i + 1)), el("span", "gtext", text));
      b.addEventListener("click", function () { choose(i); });
      opts.appendChild(b);
    });
    w.appendChild(opts);
    if (!fb) { w.appendChild(el("p", "note", CG.t("q_keys"))); return w; }
    const ok = fb.c.ok, box2 = el("div", "gfeed " + (ok ? "ok" : "bad"));
    box2.setAttribute("role", "status");
    const head = el("div", "gfeed-head");
    head.appendChild(el("strong", "", CG.t(ok ? "q_right_t" : fb.timeout ? "q_time_t" : "q_wrong_t")));
    if (ok) head.appendChild(el("span", "gain", "+" + CG.num(fb.gain) + " " + CG.t("q_pts")));
    box2.appendChild(head);
    if (!ok) box2.appendChild(el("p", "gans", CG.t("q_correct_is") + ": " + q.options[CG.lang][fb.c.correct]));
    box2.appendChild(el("p", "", fb.c.explain[CG.lang]));
    w.appendChild(box2);
    const last = idx === questions.length - 1;
    const next = el("button", "btn", CG.t(last ? "q_finish" : "q_next")); next.type = "button"; next.id = "gNext";
    next.addEventListener("click", last ? finish : function () { idx++; beginQuestion(); });
    w.appendChild(next);
    return w;
  }

  async function finish() {
    const r = await CG.api("/api/quiz/submit", { answers: answers });
    if (!r.ok) { error = r.error; view = "error"; draw(); return; }
    result = r.result; view = "result"; draw();
  }

  function feedbackBlock() {
    const box = el("div", "fb");
    box.appendChild(el("strong", "", CG.t("fb_title")));
    [["learned", ["yes", "some", "no"]], ["habit", ["yes", "maybe", "no"]]].forEach(function (q) {
      const row = el("div", "fb-row"), chips = el("div", "chips");
      row.appendChild(el("span", "", CG.t("fb_" + q[0])));
      if (fbDone[q[0]]) { chips.appendChild(el("span", "chip on", CG.t("fb_thanks"))); }
      else q[1].forEach(function (a) {
        const b = el("button", "chip chip-btn", CG.t("fb_" + a)); b.type = "button";
        b.addEventListener("click", async function () {
          chips.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
          const r = await CG.api("/api/feedback", { kind: q[0], answer: a });
          if (r.ok) { fbDone[q[0]] = true; draw(); } else chips.querySelectorAll("button").forEach(function (x) { x.disabled = false; });
        });
        chips.appendChild(b);
      });
      row.appendChild(chips); box.appendChild(row);
    });
    return box;
  }

  function resultView() {
    const w = el("div", "game"), rk = rankOf(result.percent);
    const hero = el("div", "game-hero rk" + rk);
    hero.append(el("span", "k", CG.t("q_rank")), el("h2", "", CG.t("rk_" + rk)), el("p", "", CG.t("rkd_" + rk)));
    const big = el("div", "game-score"); big.dir = "ltr";
    big.append(el("strong", "", CG.num(result.score) + " / " + CG.num(result.total)), el("span", "", CG.num(result.percent) + "%"));
    hero.appendChild(big);
    w.appendChild(hero);
    const m = el("div", "oc-grid");
    [["q_score", CG.num(points)], ["q_best", CG.num(best)]].forEach(function (p) {
      const c = el("div", "oc-card ok"); c.append(el("span", "k", CG.t(p[0])), el("strong", "", p[1])); m.appendChild(c);
    });
    w.appendChild(m);
    w.appendChild(el("h3", "", CG.t("q_bycat")));
    const cats = {};
    result.review.forEach(function (rv, i) { const c = questions[i].cat; (cats[c] = cats[c] || [0, 0]); cats[c][1]++; if (rv.ok) cats[c][0]++; });
    const bars = el("div", "hbars");
    Object.keys(cats).forEach(function (c) {
      const row = el("div", "hbar"), tr = el("div", "htrack"), f = el("div", "hfill");
      f.style.width = Math.round(100 * cats[c][0] / cats[c][1]) + "%"; tr.appendChild(f);
      row.append(el("span", "", CG.t("cat_" + c)), tr, el("span", "hv", CG.num(cats[c][0]) + "/" + CG.num(cats[c][1])));
      bars.appendChild(row);
    });
    w.appendChild(bars);
    w.appendChild(feedbackBlock());
    const acts = el("div", "btn-row");
    const again = el("button", "btn", CG.t("q_retry")); again.type = "button"; again.addEventListener("click", start);
    const card = CG.cardButton(function () { return { rank: CG.t("rk_" + rk), score: CG.num(result.score), total: CG.num(result.total), name: "" }; });
    acts.append(again, card);
    w.appendChild(acts);
    w.appendChild(el("h3", "", CG.t("q_review")));
    const list = el("div", "list");
    result.review.forEach(function (rv, i) {
      const q = questions[i], card = el("div", "review " + (rv.ok ? "ok" : "bad")), opts = q.options[CG.lang];
      card.appendChild(el("strong", "", CG.num(i + 1) + ". " + q.q[CG.lang]));
      card.appendChild(el("p", "", CG.t("q_yours") + ": " + (rv.picked === null ? CG.t("q_skipped") : opts[rv.picked])));
      if (!rv.ok) card.appendChild(el("p", "", CG.t("q_correct_is") + ": " + opts[rv.correct]));
      card.appendChild(el("p", "note", rv.explain[CG.lang]));
      list.appendChild(card);
    });
    w.appendChild(list);
    return w;
  }

  function draw() {
    if (view === "intro") box.replaceChildren(intro());
    else if (view === "ask") { box.replaceChildren(ask()); if (!fb) paintTimer(); else { const n = document.getElementById("gNext"); if (n) n.focus({ preventScroll: true }); } }
    else if (view === "result") { stop(); box.replaceChildren(resultView()); }
    else { stop(); box.replaceChildren(el("div", "alert alert-danger", CG.t("err_" + error))); }
  }
  document.addEventListener("keydown", function (e) {
    if (view !== "ask" || fb || locked || e.ctrlKey || e.metaKey || e.altKey) return;
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 3) choose(n - 1);
  });
  document.addEventListener("cg:lang", draw);
  draw();
  CG.apply();
})();
