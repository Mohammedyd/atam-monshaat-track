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
       cover → intro → pre-test → (unit → end-of-unit test) × N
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
    unitTestIntro: "اختبار قصير للمراجعة، لا يُحتسب في نتيجة البرنامج. أجب عن الأسئلة كلها ثم سلّم. تكتمل الوحدة عندما تصح الإجابات كلها، ويمكنك الإعادة دون حد.",
    unitPassed: "أحسنت. صحت إجاباتك كلها واكتملت الوحدة.",
    unitRetry: "بعض الإجابات غير صحيحة. راجع الشرح تحت كل سؤال، ثم أعد الاختبار.",
    unitShort: "اختبار ",
    // الاختبار البعدي
    passedNow: "اجتزت الاختبار",
    passedBefore: "سبق أن اجتزت هذا الاختبار",
    failed: "لم تبلغ درجة النجاح",
    passedNote: "سُجّل اجتيازك في المنصة. يمكنك مراجعة الإجابات أو إعادة الاختبار دون أن يتأثر اجتيازك.",
    failedNote: "راجع الشرح تحت كل سؤال، ثم أعد المحاولة.",
    // الإقفال
    lockedTitle: "هذه الصفحة غير متاحة بعد",
    lockPre: "تُفتح الوحدات بعد تسليم الاختبار القبلي.",
    lockUnitTest: "يُفتح هذا الاختبار بعد فتح صفحة الوحدة.",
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

  function idxOf(kind) { for (var i = 0; i < pages.length; i++) if (pages[i].kind === kind) return i; return -1; }
  var preIdx = idxOf("pretest");
  var testIdx = idxOf("test");
  var closeIdx = idxOf("closing");

  // حالة المتدرب
  var visited = {};                         // صفحات المحتوى المفتوحة: {رقم الصفحة: 1}
  var pre = { s: null, d: false };          // الاختبار القبلي: s الدرجة، d سُلّم؟
  var ut = {};                              // اختبارات الوحدات المجتازة: {معرّف الوحدة: 1}
  var test = { s: null, p: false, a: 0 };   // الاختبار البعدي: s آخر درجة، p اجتاز؟، a المحاولات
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
     {"v":[صفحات مفتوحة], "q":{s,d}, "u":[وحدات مجتازة], "t":{s,p,a}, "l":الصفحة}
     ------------------------------------------------------------------ */
  function save() {
    var data = JSON.stringify({ v: Object.keys(visited).map(Number), q: pre, u: Object.keys(ut), t: test, l: cur });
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
      (d.u || []).forEach(function (id) { ut[id] = 1; });
      if (d.q) pre = d.q;
      if (d.t) test = d.t;
    } catch (e) {
      if (window.console) console.warn("[ATAM] Saved progress could not be read and was ignored.", e);
    }
  }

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
    if (p.kind === "unittest") return !!ut[p.item.id];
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
    h.appendChild(el("span", { class: "eyebrow" }, esc(eyebrow)));
    h.appendChild(el("h1", null, esc(title)));
    return h;
  }

  function pager() {
    var p = el("nav", { class: "pager", "aria-label": "التنقل بين الصفحات" });
    var prev = btn(TEXT.prev, "", function () { go(cur - 1); });
    prev.disabled = cur === 0;
    var next = btn(TEXT.next + ' <span class="arr">←</span>', "primary", function () { go(cur + 1); });
    if (cur + 1 >= closeIdx || pages[cur].kind === "pretest" && !pre.d) next.style.visibility = "hidden";
    p.appendChild(prev); p.appendChild(next);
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
    inn.appendChild(el("div", { class: "content", style: "margin-top:36px;max-width:680px" }, C.welcomeHtml));
    inn.appendChild(el("div", { class: "partner" },
      '<img src="../assets/img/atam-wordmark-white.png" alt="atam"><span>·</span><span>' + TEXT.partnerLine + "</span>"));
    c.appendChild(inn);
    return c;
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
    w.appendChild(head(TEXT.assessment, TEXT.lockedTitle));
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
    w.appendChild(head(TEXT.assessment, C.preTest.title));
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

  // 7ب. اختبار نهاية الوحدة: تظهر الإجابات بعد التسليم، ويكتمل عند صحة الكل.
  function unitTestView(p) {
    var it = p.item;
    var w = el("section", { class: "page" });
    var um = /^الوحدة\s*(\d+)/.exec(it.title);
    w.appendChild(head(C.shortName + " · " + (um ? TEXT.unit + two(+um[1]) : ""), TEXT.unitTestTitle + ": " + it.title.replace(/^الوحدة\s*\d+\s*:\s*/, "")));
    w.appendChild(el("div", { class: "test-intro" }, "<p style='margin:0 0 6px'>" + TEXT.unitTestIntro + "</p><p class='meta'>" + arQ(it.unitTest.length) + "</p>"));
    if (ut[it.id]) w.appendChild(el("p", { class: "notice ok" }, TEXT.unitPassed));
    w.appendChild(quizBlock(it.unitTest, function (right, total, nodes, wrap, list) {
      nodes.forEach(function (n) { n._reveal(true); });
      var all = right === total;
      if (all) ut[it.id] = 1;
      save(); refreshSide();
      var msg = el("div", { class: "result " + (all ? "pass" : "fail"), role: "status" },
        "<div class='score'>" + right + "<small>/" + total + "</small></div><div><h2>" + (all ? TEXT.unitPassed : TEXT.unitRetry) + "</h2></div>");
      wrap.insertBefore(msg, list);
      var row = el("div", { class: "row", style: "display:flex;gap:12px;margin:0 0 20px" });
      if (all) row.appendChild(btn(TEXT.next + ' <span class="arr">←</span>', "primary", function () { go(cur + 1); }));
      else row.appendChild(btn(TEXT.retryTest, "primary", render));
      wrap.insertBefore(row, list);
      msg.scrollIntoView({ behavior: "smooth", block: "start" });
    }));
    return w;
  }

  // 7ج. الاختبار البعدي: الدرجة = الصحيح ÷ عدد الأسئلة × 100.
  // يُرسل للمنصة: cmi.core.score.raw، و lesson_status = passed عند الاجتياز و incomplete قبله.
  function testView() {
    var w = el("section", { class: "page" });
    w.appendChild(head(TEXT.assessment, C.test.title));
    var pm = C.test.passMark;
    w.appendChild(el("div", { class: "test-intro" },
      "<p style='margin:0 0 6px'>" + esc(C.test.instructions) + "</p><p class='meta'>" +
      arQ(C.test.questions.length) + " · " + TEXT.passMark + " " + pm + "% · " + TEXT.attempts + test.a +
      (test.s != null ? " · " + TEXT.lastScore + test.s + "%" : "") + "</p>"));
    if (test.p) w.appendChild(resultBox(test.s, true, true));
    w.appendChild(quizBlock(C.test.questions, function (right, total, nodes, wrap, list) {
      var score = Math.round(right / total * 100);
      var passed = score >= pm;
      test.a += 1; test.s = score; test.p = test.p || passed;
      nodes.forEach(function (n) { n._reveal(true); });
      if (S.available) { S.setScore(score); S.setStatus(test.p ? "passed" : "incomplete"); }
      save(); refreshSide();
      var res = resultBox(score, passed, false);
      wrap.insertBefore(res, list);
      var row = el("div", { class: "row", style: "display:flex;gap:12px;margin:0 0 20px" });
      if (!passed) row.appendChild(btn(TEXT.retryTest, "primary", render));
      else row.appendChild(btn(TEXT.toClosing + ' <span class="arr">←</span>', "primary", function () { go(closeIdx); }));
      wrap.insertBefore(row, list);
      res.scrollIntoView({ behavior: "smooth", block: "start" });
    }));
    return w;
  }

  function resultBox(score, passed, previous) {
    var r = el("div", { class: "result " + (passed ? "pass" : "fail"), role: "status" });
    r.appendChild(el("div", { class: "score" }, score + "<small>%</small>"));
    var title = passed ? (previous ? TEXT.passedBefore : TEXT.passedNow) : TEXT.failed;
    var note = passed ? TEXT.passedNote : TEXT.passMark + " " + C.test.passMark + "%. " + TEXT.failedNote;
    r.appendChild(el("div", null, "<h2>" + title + "</h2><p>" + note + "</p>"));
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
    if (p.kind === "unittest") {
      var li = pages.indexOf(pages.filter(function (x) { return x.kind === "lesson" && x.item === p.item; })[0]);
      if (!visited[li]) return TEXT.lockUnitTest;
    }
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
    view.appendChild(node);
    if (p.kind !== "cover") view.appendChild(pager());
    document.getElementById("crumb").textContent = C.shortName + "  ·  " + p.title;
    refreshSide();
    window.scrollTo(0, 0);
    var h = view.querySelector("h1");
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    showProblems();
  }

  // go: ينتقل إلى الصفحة i. فتح صفحة محتوى متاحة يعني إكمالها.
  function go(i) {
    if (i < 0 || i >= pages.length) return;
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
    document.getElementById("menuBtn").addEventListener("click", openSide);
    document.getElementById("scrim").addEventListener("click", closeSide);
    document.getElementById("tocBtn").addEventListener("click", function () { go(0); });
    document.addEventListener("keydown", function (e) {
      if (e.target && /input|textarea/i.test(e.target.tagName)) return;
      if (e.altKey && e.key === "ArrowLeft") go(cur + 1);
      if (e.altKey && e.key === "ArrowRight") go(cur - 1);
      if (e.key === "Escape") closeSide();
    });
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
        " · الصفحة: " + cur + " · القبلي: " + esc(JSON.stringify(pre)) + " · الوحدات المجتازة: " + Object.keys(ut).length +
        " · البعدي: " + esc(JSON.stringify(test)) + "</p>" +
        "<p>سجل SCORM:</p><pre>" + esc((S.log || []).slice(-15).join("\n")) + "</pre>";
    }
    box.innerHTML = h;
    view.insertBefore(box, view.firstChild);
  }
})();
