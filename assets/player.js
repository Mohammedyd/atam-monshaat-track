/* =====================================================================
   player.js · مشغّل البرنامج التدريبي (ATAM learning player) · الإصدار 2.0
   =====================================================================
   ماذا يفعل هذا الملف؟
     يقرأ محتوى البرنامج من data/course.js (المتغير window.ATAM_COURSE)
     ويبني منه الصفحات بالترتيب:
       البداية ← المقدمة ← الاختبار القبلي ← (الوحدة ثم اختبار نهايتها) × عدد الوحدات
       ← الورش والملخص ← الاختبار البعدي ← الختام
     ويسجل التقدم والدرجة في منصة التعلم عبر scorm12.js.

   What this file does:
     Reads the course from data/course.js and builds the pages in order:
       cover → intro → pre-test → (unit + activity → end-of-unit test, 3 attempts) × N, units unlock in order
       → workshops, summary → post-test → closing.
     Only the post-test score is reported to the LMS.

   قواعد الإتاحة (Unlock rules):
     - الوحدات تُفتح بعد تسليم الاختبار القبلي (لا يُحتسب ولا يُرسل للمنصة).
     - اختبار نهاية الوحدة يُفتح بعد فتح صفحة الوحدة، ويُعاد حتى تصح الإجابات كلها.
     - الاختبار البعدي يُفتح بعد فتح كل الصفحات واجتياز كل اختبارات الوحدات.

   قبل أن تعدّل:
     - لتعديل نص أو سؤال: عدّل data/course.js فقط، لا هذا الملف.
     - لتعديل عبارات الواجهة (أزرار، رسائل): عدّل الكائن TEXT أدناه.
     - لتعديل الألوان والخطوط: عدّل player.css.
     - افتح index.html?debug=1 في المتصفح لرؤية لوحة الفحص (القسم 10).

   الأقسام (Sections):
     1. TEXT: عبارات الواجهة            6. صفحات العرض (views)
     2. الإعداد وبناء قائمة الصفحات     7. الاختبارات الثلاثة
     3. الحفظ والاستئناف               8. قواعد الإتاحة
     4. القائمة الجانبية                9. التنقل والتشغيل
     5. عرض السؤال                     10. فحص المحتوى ولوحة التشخيص
   ===================================================================== */
(function () {
  "use strict";

  /* ------------------------------------------------------------------
     1. TEXT · عبارات الواجهة
     كل نص ثابت يظهر للمتدرب موجود هنا. غيّر النص بين علامتي التنصيص فقط.
     ------------------------------------------------------------------ */
  var TEXT = {
    coverPage: "البداية",
    closingPage: "الختام",
    assessment: "التقييم",
    start: "ابدأ البرنامج",
    resume: "متابعة التعلم",
    prev: "السابق",
    next: "التالي",
    question: "السؤال",
    correct: "إجابة صحيحة",
    correctIs: "الإجابة الصحيحة: ",
    submit: "تسليم الإجابات",
    retryTest: "إعادة المحاولة",
    toClosing: "إلى صفحة الختام",
    passMark: "درجة النجاح",
    attempts: "المحاولات السابقة: ",
    lastScore: "آخر درجة: ",
    answered: "أجبت عن ",
    of: " من ",
    unit: "الوحدة ",
    section: "القسم ",
    // الاختبار القبلي
    preTitleShort: "الاختبار القبلي",
    preDone: "سلّمت الاختبار القبلي. درجتك: ",
    preNote: "هذه الدرجة لقياس معرفتك قبل الدراسة فقط، ولا تُحتسب في نتيجة البرنامج. ستجد الإجابات وشرحها في وحدات البرنامج.",
    toFirstUnit: "ابدأ الوحدة الأولى",
    // اختبار نهاية الوحدة
    unitTestTitle: "اختبار نهاية الوحدة",
    unitTestIntro: "اختبار قصير على هذه الوحدة. أجب عن الأسئلة كلها ثم سلّم. تُفتح الوحدة التالية بعد اجتيازه، وتُحتسب أعلى درجة لك فيه ضمن الدرجة النهائية.",
    unitPassed: "أحسنت، اجتزت اختبار الوحدة.",
    unitPassedNext: "تُفتح لك الآن الخطوة التالية في البرنامج.",
    unitRetry: "لم تبلغ درجة النجاح",
    unitRetryNote: "راجع الشرح تحت كل سؤال، ثم أعد المحاولة.",
    unitExhausted: "استنفدت المحاولات الثلاث",
    unitExhaustedNote: "ارجع إلى بداية الوحدة وراجعها، ثم تُتاح لك ثلاث محاولات جديدة.",
    backToUnit: "العودة إلى بداية الوحدة",
    attemptsLeft: "المحاولات المتبقية: ",
    unitPassMark: "النجاح من ",
    bestScore: "أعلى درجة: ",
    unitShort: "اختبار ",
    // الاختبار البعدي
    passedNow: "اجتزت الاختبار",
    passedBefore: "سبق أن اجتزت هذا الاختبار",
    failed: "لم تبلغ درجة النجاح",
    passedNote: "سُجّل اجتيازك في المنصة. يمكنك مراجعة الإجابات أو إعادة الاختبار دون أن يتأثر اجتيازك.",
    failedNote: "راجع الشرح تحت كل سؤال، ثم أعد المحاولة.",
    postExhausted: "استنفدت المحاولات الثلاث",
    postExhaustedNote: "ارجع إلى بداية البرنامج وراجع الوحدات. يُفتح لك الاختبار البعدي بثلاث محاولات جديدة بعد فتح صفحات الوحدات من جديد.",
    examExhaustedNote: "راجع البرامج الأربعة، ثم تُتاح لك ثلاث محاولات جديدة.",
    backToStart: "العودة إلى بداية البرنامج",
    postScore: "درجة الاختبار البعدي: ",
    unitsScore: "متوسط اختبارات الوحدات: ",
    finalScore: "الدرجة النهائية",
    weightsNote: function (u, t) { return "الدرجة النهائية = " + u + "% من متوسط اختبارات الوحدات + " + t + "% من الاختبار البعدي."; },
    // تسلسل البرنامج والنشاط التفاعلي
    seqTitle: "تسلسل البرنامج",
    seqRule: "تُدرس الوحدات بالترتيب. لا تُفتح الوحدة التالية إلا بعد اجتياز اختبار الوحدة التي قبلها.",
    seqWork: "الورش والملخص",
    seqWithTest: " واختبارها",
    flipHint: "اضغط البطاقة لقلبها",
    flipped: "البطاقات التي قلبتها: ",
    sideHide: "إخفاء المحتويات",
    sideShow: "إظهار المحتويات",
    // الإقفال
    lockedTitle: "هذه الصفحة غير متاحة بعد",
    lockPre: "تُفتح الوحدات بعد تسليم الاختبار القبلي.",
    lockUnitTest: "يُفتح هذا الاختبار بعد مراجعة صفحة الوحدة.",
    lockPrevUnit: "تُفتح هذه الصفحة بعد اجتياز اختبار الوحدة السابقة.",
    lockPost: "يُفتح الاختبار البعدي بعد فتح كل صفحات البرنامج واجتياز اختبارات الوحدات. المتبقي: ",
    goRequired: "انتقل إلى الخطوة المطلوبة",
    steps: " خطوات",
    // الختام
    doneTitle: "أتممت البرنامج",
    notDoneTitle: "لم يكتمل البرنامج بعد",
    notDoneNote: "يكتمل البرنامج بإكمال الوحدات واختباراتها واجتياز الاختبار البعدي بدرجة ",
    partnerLine: "إعداد المحتوى: أتام محامون ومستشارون",
    dataError: "تعذّر تحميل محتوى البرنامج. يوجد خطأ في الملف data/course.js. افتح الصفحة في المتصفح واضغط F12 ثم تبويب Console لمعرفة رقم السطر."
  };

  var LETTERS = ["أ", "ب", "ج", "د", "هـ", "و"];   // حروف الخيارات بالترتيب
  var ORD = ["الأولى", "الثانية", "الثالثة", "الرابعة", "الخامسة", "السادسة", "السابعة", "الثامنة", "التاسعة", "العاشرة"];

  /* صياغة الأعداد بالعربية. Arabic count wording. */
  function arCount(n, one, two, few, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    return n + " " + (n >= 3 && n <= 10 ? few : many);
  }
  function arQ(n) { return arCount(n, "سؤال واحد", "سؤالان", "أسئلة", "سؤالاً"); }

  /* ------------------------------------------------------------------
     2. الإعداد وبناء قائمة الصفحات · Setup and page list
     ------------------------------------------------------------------ */
  var C = window.ATAM_COURSE;   // محتوى البرنامج من data/course.js
  var S = window.ATAM_SCORM;    // واجهة المنصة من scorm12.js

  // إذا فشل تحميل ملف المحتوى (خطأ كتابة مثلاً) نعرض رسالة واضحة ونتوقف.
  if (!C || !C.test) {
    document.addEventListener("DOMContentLoaded", function () {
      var v = document.getElementById("view");
      if (v) v.innerHTML = '<div class="debug-box bad"><b>خطأ في المحتوى</b><p>' + TEXT.dataError + "</p></div>";
    });
    if (window.console) console.error("[ATAM] window.ATAM_COURSE is missing. Check data/course.js for a syntax error.");
    return;
  }

  // pages: قائمة الصفحات بالترتيب. كل عنصر: {kind, title, item}
  // kind = cover | lesson | pretest | unittest | test | closing
  var pages = [];
  var items = C.items || [];
  var hasPre = !!(C.preTest && C.preTest.questions && C.preTest.questions.length);
  // الاختبار القبلي يأتي قبل أول وحدة لها اختبار نهاية (أي بعد المقدمة).
  var firstUnit = -1;
  items.forEach(function (it, i) { if (firstUnit < 0 && it.unitTest && it.unitTest.length) firstUnit = i; });

  pages.push({ kind: "cover", title: TEXT.coverPage });
  items.forEach(function (it, i) {
    if (hasPre && i === firstUnit) pages.push({ kind: "pretest", title: C.preTest.title });
    pages.push({ kind: "lesson", title: it.title, item: it, n: i + 1 });
    if (it.unitTest && it.unitTest.length) pages.push({ kind: "unittest", title: TEXT.unitTestTitle, item: it });
  });
  if (hasPre && firstUnit < 0) pages.splice(1, 0, { kind: "pretest", title: C.preTest.title });
  pages.push({ kind: "test", title: C.test.title });
  pages.push({ kind: "closing", title: TEXT.closingPage });

  // قواعد الاختبارات من data/course.js (rules)، وإلا القيم الافتراضية.
  var RULES = C.rules || {};
  var ATTEMPTS = RULES.attempts || 3;            // عدد المحاولات في كل جولة
  var UNIT_PASS = RULES.unitPass || 60;          // درجة النجاح في اختبار الوحدة
  var unitItems = items.filter(function (it) { return it.unitTest && it.unitTest.length; });
  var UW = unitItems.length ? (RULES.unitWeight != null ? RULES.unitWeight : 30) : 0;   // وزن اختبارات الوحدات
  var PW = unitItems.length ? (RULES.postWeight != null ? RULES.postWeight : 70) : 100; // وزن الاختبار البعدي

  function idxOf(kind) { for (var i = 0; i < pages.length; i++) if (pages[i].kind === kind) return i; return -1; }
  var preIdx = idxOf("pretest");
  var testIdx = idxOf("test");
  var closeIdx = idxOf("closing");

  // حالة المتدرب
  var visited = {};                         // صفحات المحتوى المفتوحة: {رقم الصفحة: 1}
  var pre = { s: null, d: false };          // الاختبار القبلي: s الدرجة، d سُلّم؟
  var ut = {};                              // اختبارات الوحدات: {معرّف الوحدة: {p اجتاز؟، b أعلى درجة، a محاولات الجولة الحالية}}
  var test = { s: null, p: false, a: 0, r: 0, f: null, bf: null };   // البعدي: s آخر درجة، p اجتاز؟، a كل المحاولات، r محاولات الجولة، f آخر درجة نهائية، bf أعلى درجة نهائية
  var flips = {};                           // بطاقات النشاط التي قُلبت (للعرض فقط)
  var cur = 0;                              // الصفحة المعروضة الآن
  var view;                                 // العنصر #view

  /* أدوات صغيرة · Small helpers */
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) { if (k === "class") e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function btn(label, cls, fn) {
    var b = el("button", { type: "button", class: "btn" + (cls ? " " + cls : "") }, label);
    if (fn) b.addEventListener("click", fn);
    return b;
  }

  /* ------------------------------------------------------------------
     3. الحفظ والاستئناف · Save and resume
     يُحفظ في المنصة (cmi.suspend_data) وفي المتصفح احتياطاً، بهذا الشكل:
     {"v":[صفحات مفتوحة], "q":{s,d}, "u":{وحدة:{p,b,a}}, "t":{s,p,a,r,f,bf}, "l":الصفحة}
     ------------------------------------------------------------------ */
  function save() {
    var data = JSON.stringify({ v: Object.keys(visited).map(Number), q: pre, u: ut, t: test, l: cur });
    try { localStorage.setItem("atam.v2." + C.id, data); } catch (e) {}
    if (S.available) { S.setSuspend(data); S.setLocation(String(cur)); S.commit(); }
  }
  function load() {
    var raw = S.available ? S.suspend() : "";
    if (!raw) { try { raw = localStorage.getItem("atam.v2." + C.id) || ""; } catch (e) {} }
    if (!raw) return;
    try {
      var d = JSON.parse(raw);
      (d.v || []).forEach(function (i) { visited[i] = 1; });
      if (d.u && d.u.length !== undefined) d.u.forEach(function (id) { ut[id] = { p: 1, b: 100, a: 0 }; });   // صيغة الإصدار 2.0
      else if (d.u) ut = d.u;
      if (d.q) pre = d.q;
      if (d.t) { test = d.t; if (test.r == null) test.r = 0; }
    } catch (e) {
      if (window.console) console.warn("[ATAM] Saved progress could not be read and was ignored.", e);
    }
  }

  function U(id) { return ut[id] || (ut[id] = { p: 0, b: 0, a: 0 }); }
  function unitsAvg() {
    if (!unitItems.length) return 0;
    var t = 0; unitItems.forEach(function (it) { t += ut[it.id] ? ut[it.id].b : 0; });
    return Math.round(t / unitItems.length);
  }
  function finalOf(post) { return Math.round((UW * unitsAvg() + PW * post) / (UW + PW)); }
  function lessonIdxOf(item) { for (var i = 0; i < pages.length; i++) if (pages[i].kind === "lesson" && pages[i].item === item) return i; return -1; }

  /* ------------------------------------------------------------------
     4. القائمة الجانبية · Sidebar
     ------------------------------------------------------------------ */
  function buildSide() {
    document.getElementById("sideNum").textContent = C.eyebrow;
    document.getElementById("sideTitle").textContent = C.title;
    var toc = document.getElementById("toc");
    toc.innerHTML = "";
    pages.forEach(function (p, i) {
      if (p.kind === "test") toc.appendChild(el("li", { class: "sep", "aria-hidden": "true" }, TEXT.assessment));
      if (p.kind === "closing") return;
      if (p.kind === "lesson" && p.item.unitTest && p.item.unitTest.length) {
        var k = unitItems.indexOf(p.item);
        toc.appendChild(el("li", { class: "sep unit-sep", "aria-hidden": "true" }, TEXT.unit + (ORD[k] || k + 1)));
      }
      var um = p.kind === "lesson" ? /^الوحدة\s*(\d+)\s*:\s*/.exec(p.title) : null;
      var label = p.kind === "test" || p.kind === "pretest" ? "✓" : um ? two(+um[1]) : "·";
      var shown = um ? p.title.slice(um[0].length) : p.title;
      var cls = p.kind === "unittest" ? "sub" : "";
      var b = el("button", { type: "button", "data-i": i },
        '<span class="idx">' + (p.kind === "unittest" ? "" : label) + '</span><span class="t">' + esc(shown) + '</span><span class="dot" aria-hidden="true"></span>');
      b.addEventListener("click", function () { go(i); closeSide(); });
      var li = el("li", cls ? { class: cls } : null);
      li.appendChild(b);
      toc.appendChild(li);
    });
    refreshSide();
  }

  function pageDone(i) {
    var p = pages[i];
    if (p.kind === "cover") return cur > 0;
    if (p.kind === "lesson") return !!visited[i];
    if (p.kind === "pretest") return !!pre.d;
    if (p.kind === "unittest") return !!(ut[p.item.id] && ut[p.item.id].p);
    if (p.kind === "test") return !!test.p;
    return false;
  }
  // المهام التي تُحتسب في شريط التقدم: كل صفحة ما عدا البداية والختام.
  function progressSteps() { return pages.map(function (p, i) { return i; }).filter(function (i) { return i !== 0 && i !== closeIdx; }); }

  function refreshSide() {
    each(document.querySelectorAll("#toc button"), function (b) {
      var i = +b.getAttribute("data-i");
      b.setAttribute("aria-current", i === cur ? "true" : "false");
      var cls = [];
      if (pages[i].kind === "unittest") cls.push("sub");
      if (pageDone(i)) cls.push("done");
      if (lockReason(i)) { cls.push("locked"); b.title = lockReason(i); } else b.removeAttribute("title");
      b.parentNode.className = cls.join(" ");
    });
    var st = progressSteps();
    var n = st.filter(pageDone).length;
    var pct = Math.round(n / st.length * 100);
    document.querySelector(".progress i").style.width = pct + "%";
    document.getElementById("progTxt").textContent = pct + "%";
    document.getElementById("progDesc").textContent = n + TEXT.of + st.length + TEXT.steps;
  }
  function openSide() { document.getElementById("side").classList.add("open"); document.getElementById("scrim").classList.add("show"); }
  function closeSide() { document.getElementById("side").classList.remove("open"); document.getElementById("scrim").classList.remove("show"); }

  /* ------------------------------------------------------------------
     5. عرض السؤال · Rendering one question
     يختار المتدرب فقط، وتظهر النتيجة بعد التسليم عبر box._reveal().
     ------------------------------------------------------------------ */
  function renderQuestion(q, num, onAnswer) {
    var box = el("div", { class: "test-q", "data-qid": q.id });
    box.appendChild(el("span", { class: "q-num" }, TEXT.question + " " + num));
    box.appendChild(el("p", { class: "q-text" }, esc(q.text)));
    var opts = el("div", { class: "opts", role: "radiogroup" });
    var chosen = null, locked = false;
    q.options.forEach(function (o, i) {
      var b = el("button", { type: "button", class: "opt", role: "radio", "aria-checked": "false" },
        '<span class="k">' + LETTERS[i] + "</span><span>" + esc(o) + "</span>");
      b.addEventListener("click", function () {
        if (locked) return;
        chosen = i;
        each(opts.children, function (c, j) { c.setAttribute("aria-checked", j === i ? "true" : "false"); });
        if (onAnswer) onAnswer(q, i);
      });
      opts.appendChild(b);
    });
    box.appendChild(opts);
    // showAnswer=false: يقفل الأسئلة دون كشف الصحيح (للاختبار القبلي).
    box._reveal = function (showAnswer) {
      locked = true;
      each(opts.children, function (c) { c.setAttribute("aria-disabled", "true"); });
      if (showAnswer === false) return;
      each(opts.children, function (c, j) {
        if (j === q.correctIndex) c.classList.add("is-right");
        else if (j === chosen) c.classList.add("is-wrong");
      });
      var ok = chosen === q.correctIndex;
      box.appendChild(el("div", { class: "fb" + (ok ? "" : " no"), role: "status" },
        "<b>" + (ok ? TEXT.correct : TEXT.correctIs + LETTERS[q.correctIndex]) + "</b>" + esc(q.explanation || "")));
    };
    return box;
  }

  // quizBlock: يبني قائمة أسئلة مع زر تسليم يُفعَّل عند الإجابة عن الكل.
  // onSubmit(right, total, nodes) يُستدعى عند التسليم.
  function quizBlock(questions, onSubmit) {
    var wrap = el("div"), answers = {}, nodes = [];
    var list = el("div");
    questions.forEach(function (q, k) {
      var n = renderQuestion(q, k + 1, function (qq, i) { answers[qq.id] = i; upd(); });
      nodes.push(n); list.appendChild(n);
    });
    wrap.appendChild(list);
    var bar = el("div", { class: "pager" });
    var info = el("span", { class: "answered" });
    var submit = btn(TEXT.submit, "primary");
    function upd() {
      var n = Object.keys(answers).length;
      info.textContent = TEXT.answered + n + TEXT.of + questions.length;
      submit.disabled = n < questions.length;
    }
    upd();
    submit.addEventListener("click", function () {
      var right = 0;
      questions.forEach(function (q) { if (answers[q.id] === q.correctIndex) right++; });
      submit.remove();
      onSubmit(right, questions.length, nodes, wrap, list);
    });
    bar.appendChild(info); bar.appendChild(submit);
    wrap.appendChild(bar);
    return wrap;
  }

  /* ------------------------------------------------------------------
     6. صفحات العرض · Views
     ------------------------------------------------------------------ */
  function head(eyebrow, title) {
    var h = el("header", { class: "lesson-head" });
    if (eyebrow) h.appendChild(el("span", { class: "eyebrow" }, esc(eyebrow)));
    h.appendChild(el("h1", null, esc(title)));
    return h;
  }

  function pager() {
    var p = el("nav", { class: "pager sl-bar", "aria-label": "التنقل بين الصفحات" });
    var isCover = pages[cur].kind === "cover";
    var prev = btn(TEXT.prev, "", function () { if (!SL.prev()) go(cur - 1, true); });
    var cnt = el("span", { class: "sl-count", "aria-live": "polite" });
    var next = btn(TEXT.next + ' <span class="arr">←</span>', "primary", function () {
      if (SL.next()) return;
      if (isCover) { var started = Object.keys(visited).length > 0 || pre.d || test.a > 0; go(started ? nextStep() : 1); }
      else go(cur + 1);
    });
    p._upd = function (k, n) {
      prev.disabled = cur === 0 && k === 0;
      prev.style.visibility = prev.disabled ? "hidden" : "visible";
      cnt.textContent = n > 1 ? (k + 1) + " / " + n : "";
      var end = k >= n - 1;
      var block = !isCover && (cur + 1 >= closeIdx || pages[cur].kind === "pretest" && !pre.d);
      next.style.visibility = end && block ? "hidden" : "visible";
    };
    p.appendChild(prev); p.appendChild(cnt); p.appendChild(next);
    return p;
  }

  function coverView() {
    var c = el("section", { class: "cover" });
    c.style.backgroundImage = "url(" + C.cover + ")";
    c.appendChild(el("div", { class: "brackets", "aria-hidden": "true" }));
    var inn = el("div", { class: "cover-in" });
    inn.appendChild(el("div", { class: "num" }, esc(C.eyebrow)));
    inn.appendChild(el("h1", null, esc(C.title)));
    inn.appendChild(el("p", { class: "tag" }, esc(C.tagline)));
    var f = el("div", { class: "facts" });
    C.facts.forEach(function (x) { f.appendChild(el("div", null, "<b>" + esc(x[0]) + "</b><span>" + esc(x[1]) + "</span>")); });
    inn.appendChild(f);
    var started = Object.keys(visited).length > 0 || pre.d || test.a > 0;
    var row = el("div", { class: "row" });
    row.appendChild(btn((started ? TEXT.resume : TEXT.start) + ' <span class="arr">←</span>', "primary", function () {
      go(started ? nextStep() : 1);
    }));
    inn.appendChild(row);
    if (unitItems.length) inn.appendChild(seqView());
    inn.appendChild(el("div", { class: "content", style: "margin-top:36px;max-width:680px" }, C.welcomeHtml));
    inn.appendChild(el("div", { class: "partner" },
      '<img src="../assets/img/atam-wordmark-white.png" alt="atam"><span>·</span><span>' + TEXT.partnerLine + "</span>"));
    c.appendChild(inn);
    return c;
  }

  // تسلسل البرنامج على صفحة البداية: القبلي، ثم الوحدات بالترتيب، ثم الورش والبعدي.
  function seqView() {
    var box = el("div", { class: "seq" });
    box.appendChild(el("b", null, TEXT.seqTitle));
    var ol = el("ol");
    if (hasPre) ol.appendChild(el("li", null, esc(TEXT.preTitleShort)));
    unitItems.forEach(function (it, k) {
      var done = ut[it.id] && ut[it.id].p;
      ol.appendChild(el("li", done ? { class: "done" } : null, TEXT.unit + (ORD[k] || k + 1) + TEXT.seqWithTest));
    });
    ol.appendChild(el("li", null, TEXT.seqWork));
    ol.appendChild(el("li", test.p ? { class: "done" } : null, esc(C.test.title.replace(/ للبرنامج.*$/, ""))));
    box.appendChild(ol);
    box.appendChild(el("p", null, TEXT.seqRule));
    return box;
  }

  // النشاط التفاعلي في آخر الوحدة: بطاقات تُقلب، ولا يُحتسب في الدرجة.
  function activityView(it) {
    var a = it.activity, sec = el("section", { class: "activity" });
    sec.appendChild(el("h3", null, esc(a.title)));
    if (a.intro) sec.appendChild(el("p", { class: "act-intro" }, esc(a.intro)));
    var grid = el("div", { class: "cards" });
    var cnt = el("p", { class: "act-count", role: "status" });
    var seen = flips[it.id] || (flips[it.id] = {});
    function upd() { cnt.textContent = TEXT.flipped + Object.keys(seen).length + TEXT.of + a.cards.length; }
    a.cards.forEach(function (c, k) {
      var b = el("button", { type: "button", class: "card", "aria-pressed": "false" },
        '<span class="face front"><span class="n">' + (k + 1) + '</span><span class="f">' + esc(c.f) + '</span><span class="hint">' + TEXT.flipHint + '</span></span>' +
        '<span class="face back">' + esc(c.b) + "</span>");
      b.addEventListener("click", function () {
        var on = b.getAttribute("aria-pressed") !== "true";
        b.setAttribute("aria-pressed", on ? "true" : "false");
        if (on) { seen[k] = 1; upd(); }
      });
      grid.appendChild(b);
    });
    sec.appendChild(grid); upd(); sec.appendChild(cnt);
    return sec;
  }

  // صفحة محتوى: item.html، وأسئلة الورش item.quizzes مكان @@QUIZ0@@ و@@QUIZ1@@ ...
  function lessonView(p) {
    var w = el("article", { class: "page" });
    var um = /^الوحدة\s*(\d+)/.exec(p.title);
    w.appendChild(head(C.shortName + " · " + (um ? TEXT.unit + two(+um[1]) : TEXT.section + two(p.n)),
      p.title.replace(/^الوحدة\s*\d+\s*:\s*/, "")));
    var body = el("div", { class: "content" }, p.item.html.replace(/@@QUIZ(\d+)@@/g, '<div data-q="$1"></div>'));
    each(body.querySelectorAll("[data-q]"), function (slot) {
      var set = (p.item.quizzes || [])[+slot.getAttribute("data-q")] || [];
      var frag = document.createDocumentFragment();
      set.forEach(function (q, k) { frag.appendChild(checkQuestion(q, k + 1)); });
      slot.parentNode.replaceChild(frag, slot);
    });
    each(body.querySelectorAll("a[href^='http']"), function (a) { a.target = "_blank"; a.rel = "noopener"; });
    w.appendChild(body);
    if (p.item.activity && p.item.activity.cards && p.item.activity.cards.length) w.appendChild(activityView(p.item));
    return w;
  }

  // سؤال ورشة: تظهر إجابته فور الاختيار، ولا يُحتسب.
  function checkQuestion(q, num) {
    var n = renderQuestion(q, num, function () {
      n._reveal(true);
      var again = el("div", { class: "actions" });
      again.appendChild(btn("إعادة السؤال", "", function () { n.parentNode.replaceChild(checkQuestion(q, num), n); }));
      n.appendChild(again);
    });
    n.className = "kq";
    return n;
  }

  function closingView() {
    var w = el("section", { class: "page" });
    w.appendChild(head(TEXT.closingPage, test.p ? TEXT.doneTitle : TEXT.notDoneTitle));
    w.appendChild(el("div", { class: "content" }, C.closingHtml));
    if (!test.p) w.appendChild(el("p", { class: "notice" }, TEXT.notDoneNote + C.test.passMark + "% فأكثر."));
    return w;
  }

  function lockedView(reason) {
    var w = el("section", { class: "page" });
    w.appendChild(head("", TEXT.lockedTitle));
    w.appendChild(el("div", { class: "test-intro" }, "<p style='margin:0'>" + esc(reason) + "</p>"));
    w.appendChild(btn(TEXT.goRequired, "primary", function () { go(nextStep()); }));
    return w;
  }

  /* ------------------------------------------------------------------
     7. الاختبارات الثلاثة · Pre-test, end-of-unit tests, post-test
     ------------------------------------------------------------------ */
  // 7أ. الاختبار القبلي: يُسلَّم مرة واحدة، تظهر الدرجة فقط، ولا يُرسل للمنصة.
  function preView() {
    var w = el("section", { class: "page" });
    w.appendChild(head("", C.preTest.title));
    if (pre.d) {
      w.appendChild(el("div", { class: "result pass" }, "<div class='score'>" + pre.s + "<small>%</small></div><div><h2>" +
        TEXT.preDone + pre.s + "%</h2><p>" + TEXT.preNote + "</p></div>"));
      w.appendChild(btn(TEXT.toFirstUnit + ' <span class="arr">←</span>', "primary", function () { go(preIdx + 1); }));
      return w;
    }
    w.appendChild(el("div", { class: "test-intro" }, "<p style='margin:0 0 6px'>" + esc(C.preTest.instructions) + "</p><p class='meta'>" + arQ(C.preTest.questions.length) + "</p>"));
    w.appendChild(quizBlock(C.preTest.questions, function (right, total, nodes) {
      nodes.forEach(function (n) { n._reveal(false); });
      pre = { s: Math.round(right / total * 100), d: true };
      save(); render();
    }));
    return w;
  }

  // 7ب. اختبار نهاية الوحدة: ثلاث محاولات في كل جولة، والنجاح من UNIT_PASS.
  // عند الاجتياز تُفتح الخطوة التالية. بعد ثلاث محاولات غير ناجحة يعود المتدرب إلى بداية الوحدة.
  function unitTestView(p) {
    var it = p.item, u = U(it.id);
    var w = el("section", { class: "page" });
    var um = /^الوحدة\s*(\d+)/.exec(it.title);
    w.appendChild(head(C.shortName + " · " + (um ? TEXT.unit + two(+um[1]) : ""), TEXT.unitTestTitle + ": " + it.title.replace(/^الوحدة\s*\d+\s*:\s*/, "")));
    function metaTxt() {
      return arQ(it.unitTest.length) + " · " + TEXT.unitPassMark + UNIT_PASS + "%" +
        (u.p ? " · " + TEXT.bestScore + u.b + "%" : " · " + TEXT.attemptsLeft + (ATTEMPTS - u.a) + TEXT.of + ATTEMPTS);
    }
    var intro = el("div", { class: "test-intro" }, "<p style='margin:0 0 6px'>" + TEXT.unitTestIntro + "</p><p class='meta'>" + metaTxt() + "</p>");
    w.appendChild(intro);
    if (u.p) w.appendChild(el("p", { class: "notice ok" }, TEXT.unitPassed + " " + TEXT.bestScore + u.b + "%"));
    w.appendChild(quizBlock(it.unitTest, function (right, total, nodes, wrap, list) {
      nodes.forEach(function (n) { n._reveal(true); });
      var score = Math.round(right / total * 100), passed = score >= UNIT_PASS, wasPassed = !!u.p;
      u.b = Math.max(u.b || 0, score);
      var exhausted = false;
      if (passed) { u.p = 1; u.a = 0; }
      else if (!wasPassed) {
        u.a += 1;
        if (u.a >= ATTEMPTS) { exhausted = true; u.a = 0; delete visited[lessonIdxOf(it)]; }
      }
      save(); refreshSide();
      intro.querySelector(".meta").textContent = metaTxt();
      var title = passed ? TEXT.unitPassed : exhausted ? TEXT.unitExhausted : TEXT.unitRetry;
      var note = passed ? TEXT.unitPassedNext : exhausted ? TEXT.unitExhaustedNote
        : wasPassed ? TEXT.unitRetryNote : TEXT.unitRetryNote + " " + TEXT.attemptsLeft + (ATTEMPTS - u.a) + TEXT.of + ATTEMPTS + ".";
      var msg = el("div", { class: "result " + (passed ? "pass" : "fail"), role: "status" },
        "<div class='score'>" + score + "<small>%</small></div><div><h2>" + title + "</h2><p>" + note + "</p></div>");
      wrap.insertBefore(msg, list);
      var row = el("div", { class: "row", style: "display:flex;gap:12px;margin:0 0 20px" });
      if (passed || wasPassed) row.appendChild(btn(TEXT.next + ' <span class="arr">←</span>', "primary", function () { go(cur + 1); }));
      if (exhausted) row.appendChild(btn(TEXT.backToUnit + ' <span class="arr">←</span>', "primary", function () { go(lessonIdxOf(it)); }));
      else if (!passed) row.appendChild(btn(TEXT.retryTest, wasPassed ? "" : "primary", render));
      wrap.insertBefore(row, list);
      SL.show(msg);
    }));
    return w;
  }

  // 7ج. الاختبار البعدي: ثلاث محاولات في كل جولة.
  // الدرجة النهائية = UW% من متوسط أعلى درجات اختبارات الوحدات + PW% من درجة البعدي، والنجاح من passMark.
  // يُرسل للمنصة: cmi.core.score.raw = أعلى درجة نهائية، و lesson_status = passed عند الاجتياز و incomplete قبله.
  // بعد ثلاث محاولات غير ناجحة: تُغلق صفحات الوحدات (تُراجع من جديد) ويعود المتدرب إلى بداية البرنامج.
  function postMeta() {
    return arQ(C.test.questions.length) + " · " + TEXT.passMark + " " + C.test.passMark + "%" +
      (test.p ? "" : " · " + TEXT.attemptsLeft + (ATTEMPTS - test.r) + TEXT.of + ATTEMPTS) +
      (test.f != null ? " · " + TEXT.lastScore + test.f + "%" : "");
  }
  function testView() {
    var w = el("section", { class: "page" });
    w.appendChild(head("", C.test.title));
    var pm = C.test.passMark;
    w.appendChild(el("div", { class: "test-intro" },
      "<p style='margin:0 0 6px'>" + esc(C.test.instructions) + "</p>" +
      (UW ? "<p style='margin:0 0 6px'>" + TEXT.weightsNote(UW, PW) + "</p>" : "") +
      "<p class='meta'>" + postMeta() + "</p>"));
    if (test.p) w.appendChild(resultBox(test.bf, test.s, true, true, false));
    w.appendChild(quizBlock(C.test.questions, function (right, total, nodes, wrap, list) {
      var score = Math.round(right / total * 100);
      var fin = finalOf(score);
      var passed = fin >= pm, wasPassed = test.p;
      test.a += 1; test.s = score; test.f = fin; test.bf = Math.max(test.bf || 0, fin); test.p = test.p || passed;
      var exhausted = false;
      if (!passed && !wasPassed) {
        test.r += 1;
        if (test.r >= ATTEMPTS) {
          exhausted = true; test.r = 0;
          pages.forEach(function (pg, i) { if (pg.kind === "lesson") delete visited[i]; });
        }
      }
      if (passed) test.r = 0;
      nodes.forEach(function (n) { n._reveal(true); });
      if (S.available) { S.setScore(test.bf); S.setStatus(test.p ? "passed" : "incomplete"); }
      save(); refreshSide();
      var mt = w.querySelector(".test-intro .meta"); if (mt) mt.textContent = postMeta();
      var res = resultBox(fin, score, passed, false, exhausted);
      wrap.insertBefore(res, list);
      var row = el("div", { class: "row", style: "display:flex;gap:12px;margin:0 0 20px" });
      if (passed || wasPassed) row.appendChild(btn(TEXT.toClosing + ' <span class="arr">←</span>', "primary", function () { go(closeIdx); }));
      else if (exhausted) row.appendChild(btn(TEXT.backToStart + ' <span class="arr">←</span>', "primary", function () { go(unitItems.length ? lessonIdxOf(unitItems[0]) : 0); }));
      else row.appendChild(btn(TEXT.retryTest, "primary", render));
      wrap.insertBefore(row, list);
      SL.show(res);
    }));
    return w;
  }

  function resultBox(fin, post, passed, previous, exhausted) {
    var r = el("div", { class: "result " + (passed ? "pass" : "fail"), role: "status" });
    r.appendChild(el("div", { class: "score" }, fin + "<small>%</small>"));
    var title = passed ? (previous ? TEXT.passedBefore : TEXT.passedNow) : exhausted ? TEXT.postExhausted : TEXT.failed;
    var note = passed ? TEXT.passedNote
      : exhausted ? (unitItems.length ? TEXT.postExhaustedNote : TEXT.examExhaustedNote)
      : TEXT.passMark + " " + C.test.passMark + "%. " + TEXT.failedNote + " " + TEXT.attemptsLeft + (ATTEMPTS - test.r) + TEXT.of + ATTEMPTS + ".";
    var parts = UW && post != null ? "<p class='meta'>" + TEXT.finalScore + " · " + TEXT.postScore + post + "% · " + TEXT.unitsScore + unitsAvg() + "%</p>" : "";
    r.appendChild(el("div", null, "<h2>" + title + "</h2><p>" + note + "</p>" + parts));
    return r;
  }

  /* ------------------------------------------------------------------
     8. قواعد الإتاحة · Unlock rules
     lockReason(i) يعيد سبب الإقفال نصاً، أو "" إذا كانت الصفحة متاحة.
     ------------------------------------------------------------------ */
  function remainingBeforePost() {
    var n = 0;
    pages.forEach(function (p, i) {
      if ((p.kind === "lesson" || p.kind === "unittest" || p.kind === "pretest") && !pageDone(i)) n++;
    });
    return n;
  }
  function lockReason(i) {
    var p = pages[i];
    if (p.kind === "cover" || p.kind === "closing") return "";
    if (preIdx >= 0 && i > preIdx && !pre.d) return TEXT.lockPre;
    // الوحدات بالترتيب: كل صفحة بعد اختبار وحدة لم يُجتز تبقى مقفلة.
    for (var j = 1; j < i; j++) {
      if (pages[j].kind === "unittest" && !(ut[pages[j].item.id] && ut[pages[j].item.id].p)) return TEXT.lockPrevUnit;
    }
    if (p.kind === "unittest" && !visited[lessonIdxOf(p.item)]) return TEXT.lockUnitTest;
    if (p.kind === "test") {
      var r = remainingBeforePost();
      if (r) return TEXT.lockPost + r + ".";
    }
    return "";
  }
  // nextStep: أول خطوة لم تكتمل، وإلا الاختبار البعدي.
  function nextStep() {
    for (var i = 1; i < closeIdx; i++) { if (!pageDone(i) && !lockReason(i)) return i; }
    return testIdx;
  }


  /* ------------------------------------------------------------------
     8ب. عرض الشرائح · Slide mode (الإصدار 2.4)
     الصفحة لا تُمرَّر. يُقسَّم محتواها إلى شرائح بارتفاع الشاشة عند حدود
     الفقرات والأسطر، ويتنقل المتدرب بزري التالي والسابق.
     ------------------------------------------------------------------ */
  var SL = (function () {
    var clip, flow, bar, offs = [0], k = 0, total = 0, ro = null, pend = 0;
    var SEL = ".lesson-head,.content > *,.content li,.content tr,.callout-label,.callout-body,.test-intro,.test-q,.q-text,.opts,.opt,.fb,.result,.row,.pager,.activity,.activity h3,.cards,.card,.act-count,.seq,.seq li,.facts,.cover-in > *,.notice,.unit-video,.uv-note,h1,h2,h3,h4,.debug-box";
    function H() { return Math.max(160, view.clientHeight - 8); }
    function mount(node, pg) {
      if (ro) { ro.disconnect(); ro = null; }
      view.innerHTML = "";
      clip = el("div", { class: "sl-clip" }); flow = el("div", { class: "sl-flow" });
      flow.appendChild(node); clip.appendChild(flow); view.appendChild(clip);
      clip.addEventListener("scroll", function () { clip.scrollTop = 0; });
      view.addEventListener("scroll", function () { view.scrollTop = 0; });
      bar = pg;
      var host = document.getElementById("slideBar"); host.innerHTML = ""; if (pg) host.appendChild(pg);
      offs = [0]; k = 0;
    }
    var LN = [], HB = [];
    function cands() {
      var base = flow.getBoundingClientRect().top, out = [0], ln = [];
      each(flow.querySelectorAll(SEL), function (e) {
        var r = e.getBoundingClientRect(); if (r.height > 0) out.push(r.top - base - 6);
      });
      var w = document.createTreeWalker(flow, NodeFilter.SHOW_TEXT, null), n, rg = document.createRange();
      while ((n = w.nextNode())) {
        if (!n.nodeValue.trim()) continue;
        rg.selectNodeContents(n);
        var rs = rg.getClientRects();
        for (var i = 0; i < rs.length; i++) { if (rs[i].height > 0) { out.push(rs[i].top - base - 4); ln.push([rs[i].top - base, rs[i].bottom - base]); } }
      LN = ln.slice();
      HB = []; each(flow.querySelectorAll(".activity"), function (e) { var r = e.getBoundingClientRect(); if (r.height) HB.push(Math.max(0, Math.round(r.top - base - 6))); });
      }
      // الصناديق تبقى كاملة في شريحة واحدة متى اتسعت لها
      each(flow.querySelectorAll("img,video,iframe,svg,.cards .card,tr,.unit-video,.callout-label,.uv-head,.callout,.activity,table,.facts,.seq,.test-intro,.test-q,.result,.fb,.notice,.lesson-head"), function (e) {
        var r = e.getBoundingClientRect(); if (r.height > 0 && r.height < H() - 20) ln.push([r.top - base, r.bottom - base]);
      });
      // عداد البطاقات يبقى مع آخر صف من البطاقات
      each(flow.querySelectorAll(".activity"), function (a) {
        var cs = a.querySelectorAll(".card"), ct = a.querySelector(".act-count");
        if (cs.length && ct) { var r1 = cs[cs.length - 1].getBoundingClientRect(), r2 = ct.getBoundingClientRect(); if (r2.height) ln.push([r1.top - base, r2.bottom - base]); }
      });
      // الفقرات والبنود القصيرة لا تنقسم
      each(flow.querySelectorAll(".content p,.content li,.callout-body p,.activity p"), function (e) {
        var r = e.getBoundingClientRect(); if (r.height > 0 && r.height < H() * 0.35) ln.push([r.top - base, r.bottom - base]);
      });
      // لا تنتهي شريحة بعنوان منفرد: العنوان يبقى مع أول سطر بعده
      each(flow.querySelectorAll("h2,h3,h4,.lesson-head"), function (e) {
        var r = e.getBoundingClientRect(); if (!r.height) return;
        var nx = e.nextElementSibling, nb = r.bottom + 30;
        if (nx) { var q = nx.getBoundingClientRect(); if (q.height) nb = q.top + Math.min(q.height, 40); }
        ln.push([r.top - base, nb - base]);
      });
      out = out.map(function (x) { return Math.max(0, Math.round(x)); }).sort(function (a, b) { return a - b; });
      return out.filter(function (c, i) {
        if (i && c === out[i - 1]) return false;
        for (var j = 0; j < ln.length; j++) if (ln[j][0] < c - 0.5 && ln[j][1] > c + 0.5) return false;
        return true;
      });
    }
    function compute() {
      var h = H(), c = cands(), o = 0, g = 0;
      total = flow.scrollHeight; offs = [0];
      while (o + h < total - 4 && g++ < 400) {
        var best = -1;
        for (var i = 0; i < c.length; i++) if (c[i] > o + 40 && c[i] <= o + h) best = c[i];
        for (var i = HB.length - 1; i >= 0; i--) if (HB[i] > o + 40 && HB[i] <= o + h) best = HB[i];
        if (best < 0) {
          best = o + h;
          for (var ch = true, t = 0; ch && t < 50; t++) {
            ch = false;
            for (var j = 0; j < LN.length; j++) if (LN[j][0] < best - 0.5 && LN[j][1] > best + 0.5 && LN[j][0] - 2 > o + 40) { best = Math.floor(LN[j][0] - 2); ch = true; }
          }
        }
        offs.push(best); o = best;
      }
      if (k > offs.length - 1) k = offs.length - 1;
    }
    function apply() {
      var end = k + 1 < offs.length ? offs[k + 1] : total;
      flow.style.transform = "translateY(" + (-offs[k]) + "px)";
      clip.style.height = Math.max(0, Math.min(H(), end - offs[k])) + "px";
      clip.scrollTop = 0; view.scrollTop = 0;
      flow.classList.remove("sl-in"); void flow.offsetWidth; flow.classList.add("sl-in");
      if (bar && bar._upd) bar._upd(k, offs.length);
    }
    function at(y) { var j = 0; for (var i = 0; i < offs.length; i++) if (offs[i] <= y) j = i; return j; }
    function offsetOf(node) { return node.getBoundingClientRect().top - flow.getBoundingClientRect().top; }
    function layout(toEnd) {
      view.style.setProperty("--stageH", H() + "px");
      compute(); k = toEnd ? offs.length - 1 : 0; apply();
      if (window.ResizeObserver) {
        ro = new ResizeObserver(function () { cancelAnimationFrame(pend); pend = requestAnimationFrame(function () { relayout(); }); });
        ro.observe(flow);
      }
    }
    function relayout(node) {
      if (!flow) return;
      var keep = node ? offsetOf(node) : offs[k];
      view.style.setProperty("--stageH", H() + "px");
      compute(); k = at(keep); apply();
    }
    return {
      mount: mount, layout: layout, relayout: relayout,
      show: function (node) { relayout(node); },
      next: function () { if (k < offs.length - 1) { k++; apply(); return true; } return false; },
      prev: function () { if (k > 0) { k--; apply(); return true; } return false; },
      flowEl: function () { return flow; }
    };
  })();

  /* ------------------------------------------------------------------
     9. التنقل والتشغيل · Navigation and boot
     ------------------------------------------------------------------ */
  function render() {
    var p = pages[cur];
    view.innerHTML = "";
    var reason = lockReason(cur);
    var node = reason ? lockedView(reason)
             : p.kind === "cover" ? coverView()
             : p.kind === "lesson" ? lessonView(p)
             : p.kind === "pretest" ? preView()
             : p.kind === "unittest" ? unitTestView(p)
             : p.kind === "test" ? testView()
             : closingView();
    SL.mount(node, pager());
    document.getElementById("crumb").textContent = C.shortName + "  ·  " + p.title;
    refreshSide();
    window.scrollTo(0, 0);
    var h = view.querySelector("h1");
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    showProblems();
    var toEnd = goEnd; goEnd = false;
    SL.layout(toEnd);
  }

  // go: ينتقل إلى الصفحة i. فتح صفحة محتوى متاحة يعني إكمالها.
  var goEnd = false;
  function go(i, toEnd) {
    if (i < 0 || i >= pages.length) return;
    goEnd = !!toEnd;
    cur = i;
    if (pages[i].kind === "lesson" && !lockReason(i)) visited[i] = 1;
    save();
    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.title = C.title + " · أكاديمية منشآت";
    S.init();
    view = document.getElementById("view");
    load();
    buildSide();
    // زر المحتويات: يفتح القائمة في الجوال، ويخفيها أو يظهرها في الشاشات الكبيرة.
    var mb = document.getElementById("menuBtn");
    try { if (localStorage.getItem("atam.sideOff") === "1") document.body.classList.add("side-off"); } catch (e) {}
    function wide() { return window.matchMedia && window.matchMedia("(min-width: 981px)").matches; }
    function mbLabel() { mb.setAttribute("aria-label", wide() && document.body.classList.contains("side-off") ? TEXT.sideShow : TEXT.sideHide); }
    mbLabel();
    mb.addEventListener("click", function () {
      if (!wide()) { openSide(); return; }
      var off = document.body.classList.toggle("side-off");
      try { localStorage.setItem("atam.sideOff", off ? "1" : "0"); } catch (e) {}
      mbLabel();
    });
    document.getElementById("scrim").addEventListener("click", closeSide);
    document.getElementById("tocBtn").addEventListener("click", function () { go(0); });
    document.addEventListener("keydown", function (e) {
      if (e.target && /input|textarea/i.test(e.target.tagName)) return;
      if (e.altKey && e.key === "ArrowLeft") go(cur + 1);
      if (e.altKey && e.key === "ArrowRight") go(cur - 1);
      if (!e.altKey && !e.ctrlKey && !e.metaKey && /^(ArrowLeft|ArrowRight|PageDown|PageUp)$/.test(e.key)) {
        var b = document.querySelector("#slideBar .sl-bar");
        if (!b) return;
        var fwd = e.key === "ArrowLeft" || e.key === "PageDown";
        var t = b.querySelectorAll("button")[fwd ? 1 : 0];
        if (t && t.style.visibility !== "hidden" && !t.disabled) { e.preventDefault(); t.click(); }
      }
      if (e.key === "Escape") closeSide();
    });
    document.documentElement.classList.add("slides");
    var sb = el("div", { id: "slideBar" }); view.parentNode.insertBefore(sb, view.nextSibling);
    var rt = 0;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { SL.relayout(); }, 120); });
    // سحب باللمس على الجوال: إلى اليمين للتالي، وإلى اليسار للسابق
    var tx = null, ty = null;
    view.addEventListener("touchstart", function (e) { if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } }, { passive: true });
    view.addEventListener("touchend", function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      var b = document.querySelector("#slideBar .sl-bar"); if (!b) return;
      var t = b.querySelectorAll("button")[dx > 0 ? 1 : 0];
      if (t && t.style.visibility !== "hidden" && !t.disabled) t.click();
    }, { passive: true });
    cur = 0;
    render();
    if (S.available && test.p && S.status() !== "passed") { S.setStatus("passed"); S.commit(); }
  });

  /* ------------------------------------------------------------------
     10. فحص المحتوى ولوحة التشخيص · Content check and debug panel
     يفحص data/course.js عند كل تشغيل، ويفحص معايير أكاديمية منشآت للأسئلة:
       اختبار قبلي وبعدي 10 أسئلة على الأقل، واختبار كل وحدة من 3 إلى 10،
       والوحدات من 3 إلى 6، وعدم تكرار الأسئلة.
     تظهر النتيجة على الشاشة خارج المنصة عند وجود مشاكل، أو دائماً مع ?debug=1.
     ------------------------------------------------------------------ */
  function checkCourse() {
    var errs = [];
    function need(cond, msg) { if (!cond) errs.push(msg); }
    var ids = {}, texts = {};
    function checkQ(q, where) {
      var w = where + (q && q.id ? " (" + q.id + ")" : "");
      need(q && typeof q.text === "string" && q.text.trim(), w + ": نص السؤال (text) فارغ");
      need(q && q.options && q.options.length >= 2, w + ": يحتاج خيارين على الأقل (options)");
      need(q && q.options && q.options.length <= LETTERS.length, w + ": الحد الأعلى " + LETTERS.length + " خيارات");
      need(q && typeof q.correctIndex === "number" && q.options && q.correctIndex >= 0 && q.correctIndex < q.options.length,
        w + ": correctIndex يجب أن يكون رقماً من 0 إلى " + ((q && q.options ? q.options.length : 1) - 1) + " (0 = الخيار الأول)");
      need(q && q.explanation, w + ": لا يوجد شرح (explanation)");
      if (q && q.id) { need(!ids[q.id], w + ": المعرّف id مكرر"); ids[q.id] = 1; }
      if (q && q.text) { var t = q.text.replace(/\s+/g, " ").trim(); need(!texts[t], w + ": نص السؤال مكرر مع " + texts[t]); texts[t] = q.id || w; }
    }
    need(C.id, "id البرنامج فارغ");
    need(typeof C.test.passMark === "number" && C.test.passMark > 0 && C.test.passMark <= 100, "test.passMark يجب أن يكون رقماً بين 1 و100");
    need(C.test.questions && C.test.questions.length, "الاختبار بلا أسئلة (test.questions)");
    need(ATTEMPTS >= 1 && UNIT_PASS > 0 && UNIT_PASS <= 100, "rules: attempts وunitPass غير صالحة");
    need(UW + PW > 0, "rules: مجموع unitWeight وpostWeight يجب أن يكون أكبر من صفر");
    var units = 0;
    items.forEach(function (it, i) {
      var where = "الصفحة " + (i + 1) + " «" + it.title + "»";
      need(typeof it.html === "string", where + ": html مفقود");
      var marks = (it.html || "").match(/@@QUIZ(\d+)@@/g) || [];
      marks.forEach(function (m) {
        var n = +m.replace(/\D/g, "");
        need(it.quizzes && it.quizzes[n], where + ": العلامة " + m + " لا يقابلها quizzes[" + n + "]");
      });
      (it.quizzes || []).forEach(function (set, k) {
        need(marks.indexOf("@@QUIZ" + k + "@@") >= 0, where + ": quizzes[" + k + "] لا تظهر لأن العلامة @@QUIZ" + k + "@@ غير موجودة في html");
        (set || []).forEach(function (q, j) { checkQ(q, where + " سؤال ورشة " + (j + 1)); });
      });
      if (it.unitTest && it.unitTest.length) {
        units++;
        need(it.unitTest.length >= 3 && it.unitTest.length <= 10, where + ": اختبار الوحدة يجب أن يكون من 3 إلى 10 أسئلة (الحالي " + it.unitTest.length + ")");
        it.unitTest.forEach(function (q, j) { checkQ(q, where + " اختبار الوحدة سؤال " + (j + 1)); });
        if (it.activity) need(it.activity.cards && it.activity.cards.length >= 3, where + ": النشاط التفاعلي يحتاج 3 بطاقات على الأقل (activity.cards)");
      }
    });
    if (items.length) {
      need(units >= 3 && units <= 6, "عدد الوحدات يجب أن يكون من 3 إلى 6 (الحالي " + units + ")");
      need(hasPre && C.preTest.questions.length >= 10, "الاختبار القبلي يجب ألا يقل عن 10 أسئلة");
      need(C.test.questions.length >= 10, "الاختبار البعدي يجب ألا يقل عن 10 أسئلة");
    }
    if (hasPre) C.preTest.questions.forEach(function (q, k) { checkQ(q, "الاختبار القبلي سؤال " + (k + 1)); });
    (C.test.questions || []).forEach(function (q, k) { checkQ(q, "الاختبار البعدي سؤال " + (k + 1)); });
    return errs;
  }

  var DEBUG = /[?&]debug=1/.test(location.search);
  var problems = checkCourse();
  if (problems.length && window.console) {
    console.warn("[ATAM] " + problems.length + " content problem(s) in data/course.js:");
    problems.forEach(function (p) { console.warn(" - " + p); });
  }

  function showProblems() {
    var old = document.getElementById("debugPanel");
    if (old) old.remove();
    if (!DEBUG && !(!S.available && problems.length)) return;
    var box = el("div", { id: "debugPanel", class: "debug-box " + (problems.length ? "bad" : "ok") });
    var h = problems.length
      ? "<b>فحص المحتوى: " + arCount(problems.length, "مشكلة واحدة", "مشكلتان", "مشاكل", "مشكلة") + " في data/course.js</b><ul>" + problems.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>"
      : "<b>فحص المحتوى: لا توجد مشاكل، والأسئلة مطابقة لمعايير الأكاديمية</b>";
    if (DEBUG) {
      h += "<p>المنصة: " + (S.available ? "متصلة (SCORM 1.2)" : "غير متصلة، معاينة محلية") +
        " · الحالة: " + esc(S.status() || "-") + " · الدرجة: " + esc(S.get("cmi.core.score.raw") || "-") +
        " · الصفحة: " + cur + " · القبلي: " + esc(JSON.stringify(pre)) + " · الوحدات: " + esc(JSON.stringify(ut)) +
        " · البعدي: " + esc(JSON.stringify(test)) + "</p>" +
        "<p>سجل SCORM:</p><pre>" + esc((S.log || []).slice(-15).join("\n")) + "</pre>";
    }
    box.innerHTML = h;
    var fl = SL.flowEl() || view; fl.insertBefore(box, fl.firstChild);
  }
})();
