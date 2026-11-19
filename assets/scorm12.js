/* =====================================================================
   scorm12.js · الربط مع منصة التعلم (SCORM 1.2 runtime wrapper)
   =====================================================================
   ماذا يفعل؟
     يبحث عن واجهة المنصة (window.API) في الإطارات الأعلى أو في النافذة
     التي فتحت البرنامج، ثم يوفّر دوال بسيطة للمشغّل: init, setScore,
     setStatus, setSuspend, commit, finish.
     إذا لم توجد منصة (فتح الملف مباشرة في المتصفح) تصبح كل الدوال آمنة
     ولا تفعل شيئاً، فيعمل البرنامج للمعاينة.

   What it does:
     Finds the LMS API (window.API) in parent frames or the opener window and
     exposes small helpers to player.js. Without an LMS every call is a safe
     no-op, so the course still runs as a local preview.

   قيم SCORM التي تُكتب (CMI elements written):
     cmi.core.lesson_status   incomplete عند البدء، passed عند اجتياز الاختبار
     cmi.core.score.raw/min/max   الدرجة من 0 إلى 100
     cmi.core.lesson_location     رقم آخر صفحة
     cmi.suspend_data             التقدم المحفوظ (أقل من 4096 حرفاً)
     cmi.core.session_time        مدة الجلسة HHHH:MM:SS عند الخروج
     cmi.core.exit                "suspend" إن لم يكتمل البرنامج، و"" إن اكتمل

   لا تحتاج تعديل هذا الملف عادة. You normally do not need to edit this file.
   ===================================================================== */
(function (w) {
  "use strict";
  var api = null;          // واجهة المنصة بعد العثور عليها
  var started = false;     // نجح LMSInitialize؟
  var finished = false;    // استُدعي LMSFinish؟ (يُستدعى مرة واحدة فقط)
  var t0 = new Date();     // بداية الجلسة لحساب session_time
  var log = [];            // سجل آخر الاستدعاءات، يظهر في لوحة التشخيص (?debug=1)

  function note(s) { log.push(new Date().toTimeString().slice(0, 8) + "  " + s); if (log.length > 200) log.shift(); }

  // البحث عن API في الإطارات الأعلى (حتى 12 مستوى كما توصي مواصفة SCORM).
  function find(win) {
    var hops = 0;
    while (win && !win.API && win.parent && win.parent !== win && hops < 12) { hops++; win = win.parent; }
    return (win && win.API) ? win.API : null;
  }
  function locate() {
    var a = null;
    try { a = find(w); } catch (e) {}
    if (!a) { try { if (w.opener) a = find(w.opener); } catch (e) {} }
    if (!a) { try { if (w.top && w.top.opener) a = find(w.top.opener); } catch (e) {} }
    return a;
  }

  // مدة الجلسة بصيغة SCORM 1.2: HHHH:MM:SS
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function sessionTime() {
    var s = Math.max(0, Math.round((new Date() - t0) / 1000));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return ("000" + h).slice(-4) + ":" + pad(m) + ":" + pad(sec);
  }

  // الاستدعاءات الأساسية. كل خطأ يُلتقط حتى لا يتوقف البرنامج.
  function get(k) {
    if (!api) return "";
    try { return String(api.LMSGetValue(k) || ""); } catch (e) { return ""; }
  }
  function set(k, v) {
    if (!api) return false;
    var ok = false;
    try { ok = api.LMSSetValue(k, String(v)) === "true"; } catch (e) {}
    note("Set " + k + " = " + String(v).slice(0, 60) + (ok ? "" : "   ← رُفض"));
    if (!ok && api.LMSGetLastError) { try { note("   error " + api.LMSGetLastError() + ": " + api.LMSGetErrorString(api.LMSGetLastError())); } catch (e) {} }
    return ok;
  }
  function commit() {
    if (!api) return false;
    var ok = false;
    try { ok = api.LMSCommit("") === "true"; } catch (e) {}
    note("Commit " + (ok ? "ok" : "failed"));
    return ok;
  }

  var S = {
    available: false,   // true عند الاتصال بالمنصة
    log: log,
    init: function () {
      api = locate();
      if (!api) { note("No LMS API found: local preview mode"); return false; }
      try { started = api.LMSInitialize("") === "true"; } catch (e) { started = false; }
      note("Initialize " + (started ? "ok" : "failed"));
      if (!started) { api = null; return false; }
      S.available = true;
      var st = get("cmi.core.lesson_status");
      if (!st || st === "not attempted") set("cmi.core.lesson_status", "incomplete");
      commit();
      return true;
    },
    get: get,
    set: set,
    commit: commit,
    status: function () { return get("cmi.core.lesson_status"); },
    setStatus: function (s) { set("cmi.core.lesson_status", s); },
    setScore: function (raw) {
      set("cmi.core.score.min", 0);
      set("cmi.core.score.max", 100);
      set("cmi.core.score.raw", Math.round(raw));
    },
    suspend: function () { return get("cmi.suspend_data"); },
    // الحد الأعلى في SCORM 1.2 هو 4096 حرفاً. البيانات هنا أقل من 200 حرف عادة.
    setSuspend: function (s) {
      if (s.length > 4096) { note("suspend_data too long (" + s.length + "), not saved"); return; }
      set("cmi.suspend_data", s);
    },
    location: function () { return get("cmi.core.lesson_location"); },
    setLocation: function (s) { set("cmi.core.lesson_location", s); },
    learnerName: function () { return get("cmi.core.student_name"); },
    // يُستدعى تلقائياً عند إغلاق الصفحة.
    finish: function () {
      if (!api || finished) return;
      finished = true;
      set("cmi.core.session_time", sessionTime());
      var st = get("cmi.core.lesson_status");
      set("cmi.core.exit", (st === "passed" || st === "completed") ? "" : "suspend");
      commit();
      try { api.LMSFinish(""); } catch (e) {}
    }
  };

  w.ATAM_SCORM = S;
  w.addEventListener("beforeunload", S.finish);
  w.addEventListener("pagehide", S.finish);
})(window);
