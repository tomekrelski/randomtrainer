/* Live sessions in the profile: sessions I did with the person, plus their feedback.
   Needs auth.js (RT_SB, RT_USER, "rt-auth") and app.js (T). The data comes from the database functions my_sessions and save_session_feedback. */
(function () {
  var box = document.getElementById("ses"); if (!box) return;
  var $ = function (i) { return document.getElementById(i); };
  var list = $("ses-list"), none = $("ses-none"), book = $("ses-book");
  var rows = null, openId = null;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function fmt(s) {
    var d = new Date(String(s).slice(0, 10) + "T12:00:00"); if (isNaN(d.getTime())) return String(s).slice(0, 10);
    var l = document.documentElement.lang || "en";
    try { return d.toLocaleDateString(l === "en" ? "en-GB" : l, { day: "numeric", month: "long", year: "numeric" }); } catch (x) { return String(s).slice(0, 10); }
  }
  function load() {
    var c = window.RT_SB, u = window.RT_USER;
    if (!c || !u) { rows = null; box.hidden = true; return; }
    c.rpc("my_sessions").then(function (r) {
      if (!window.RT_USER) return;
      if (r.error) { console.warn("Random Trainer sessions:", r.error.message); rows = null; box.hidden = true; return; }   /* not set up yet: show nothing */
      rows = r.data || []; draw();
    }, function () { box.hidden = true; });
  }
  function draw() {
    if (!rows) return;
    box.hidden = false; list.innerHTML = ""; none.hidden = rows.length > 0;
    book.querySelector("span").textContent = T(rows.length ? "ses_book2" : "ses_book");
    rows.forEach(function (s) {
      var c = el("div", "sc"), fb = el("div", "scf");
      c.appendChild(el("b", "", fmt(s.s_date)));
      if (s.s_desc) c.appendChild(el("span", "scd", s.s_desc));
      c.appendChild(fb); drawFb(fb, s); list.appendChild(c);
    });
  }
  function drawFb(fb, s) {
    fb.innerHTML = "";
    if (openId !== s.s_id) {
      if (s.s_feedback) { fb.appendChild(el("span", "scl", T("ses_fb_lbl"))); fb.appendChild(el("span", "scq", s.s_feedback)); }
      var eb = el("button", "qb", T(s.s_feedback ? "ses_fb_edit" : "ses_fb_add")); eb.type = "button";
      eb.addEventListener("click", function () { s._ok = false; openId = s.s_id; drawFb(fb, s); });
      fb.appendChild(eb);
      if (s._ok) fb.appendChild(el("span", "scok", T("ses_fb_ok")));
      return;
    }
    var ta = el("textarea"); ta.maxLength = 1000; ta.value = s.s_feedback || ""; ta.placeholder = T("ses_fb_ph");
    var lab = el("label", "fld"); lab.appendChild(el("span", "", T("ses_fb_lbl"))); lab.appendChild(ta); fb.appendChild(lab);
    var msg = el("p", "err"); msg.setAttribute("role", "alert"); fb.appendChild(msg);
    var acts = el("div", "acts"), sv = el("button", "qn", T("ses_fb_save")), cn = el("button", "qb", T("ses_fb_cancel"));
    sv.type = "button"; cn.type = "button"; acts.appendChild(sv); acts.appendChild(cn); fb.appendChild(acts);
    cn.addEventListener("click", function () { openId = null; drawFb(fb, s); });
    sv.addEventListener("click", function () {
      var c = window.RT_SB; if (!c) { msg.textContent = T("ses_fb_err"); return; }
      sv.disabled = true; msg.textContent = "";
      c.rpc("save_session_feedback", { p_id: s.s_id, p_text: ta.value }).then(function (r) {
        sv.disabled = false;
        if (r.error || r.data !== true) { msg.textContent = T("ses_fb_err"); return; }
        s.s_feedback = ta.value.trim().slice(0, 1000); s._ok = true; openId = null; drawFb(fb, s);
        try { if (window.haptic) window.haptic("success"); } catch (x) {}
      }, function () { sv.disabled = false; msg.textContent = T("ses_fb_err"); });
    });
  }
  document.addEventListener("rt-auth", load);
  var prev = window.__qrefresh; window.__qrefresh = function () { if (prev) prev(); draw(); };
  if (window.RT_USER) load();
})();
