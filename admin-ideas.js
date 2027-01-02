/* Admin "Ideas" tab: what people send on contribute.html. Needs Steps 20 and 23 in sql-history.sql. */
(function () {
  var SB_URL = "https://aomgjisxqfnhmuhvgcrf.supabase.co";
  var SB_KEY = "sb_publishable_IZa8yZl1T15_Qg1GQ3show_e1H21x-u";   /* publishable key: safe to be public */
  var $ = function (i) { return document.getElementById(i); };
  if (!window.supabase || !$("tb-id")) return;
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: "implicit", detectSessionInUrl: false, persistSession: true, autoRefreshToken: false } });
  var list = [], draft = {}, saved = "", KIND = { training: "TRAINING", request: "REQUEST", website: "WEBSITE" };
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(label, cls, fn) { var b = h("button", cls, label); b.type = "button"; b.addEventListener("click", function (e) { e.stopPropagation(); fn(); }); return b; }
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  $("tb-id").addEventListener("click", function () {
    all('[id^="tab-"]').forEach(function (p) { p.hidden = p.id !== "tab-id"; });
    all('[id^="tb-"]').forEach(function (b) { b.className = "qn sm" + (b.id === "tb-id" ? "" : " alt"); });
  });
  all('[id^="tb-"]').forEach(function (b) { if (b.id !== "tb-id") b.addEventListener("click", function () { $("tab-id").hidden = true; $("tb-id").className = "qn sm alt"; }); });
  function fail() { $("id-err").textContent = "Something went wrong. Were Steps 20 and 23 run in Supabase?"; }
  function change(q) { q.then(function (r) { if (r.error) fail(); else load(); }, fail); }
  function set(x, st) { change(sb.from("suggestions").update({ status: st }).eq("id", x.id)); }
  function editor(x) {
    var w = h("div"), f = draft[x.id] || { st: x.status === "seen" ? "new" : x.status, ans: x.answer || "" }, bs = h("div", "b");
    [["new", "New"], ["planned", "Planned"], ["done", "Done"], ["notnow", "Not now"]].forEach(function (s) {
      var b = btn(s[1], "qn sm" + (f.st === s[0] ? "" : " alt"), function () {
        f.st = s[0]; draft[x.id] = f; saved = "";
        Array.prototype.forEach.call(bs.children, function (c) { c.className = "qn sm" + (c === b ? "" : " alt"); });
      });
      bs.appendChild(b);
    });
    var ta = h("textarea"); ta.rows = 2; ta.maxLength = 1000; ta.value = f.ans; ta.placeholder = "Your answer (the person sees it)"; ta.setAttribute("aria-label", "Your answer");
    ta.style.cssText = "width:100%;box-sizing:border-box;font:inherit;border:2px solid var(--ink);border-radius:14px;padding:10px;margin:8px 0";
    ta.addEventListener("input", function () { f.ans = ta.value; draft[x.id] = f; saved = ""; });
    var save = btn("Save", "qn sm", function () {
      var st = f.st === "new" ? "seen" : f.st;
      save.disabled = true;
      sb.from("suggestions").update({ status: st, answer: f.ans.trim() || null }).eq("id", x.id).then(function (r) {
        save.disabled = false;
        if (r.error) { fail(); return; }
        delete draft[x.id]; saved = x.id; load();
      }, function () { save.disabled = false; fail(); });
    });
    w.appendChild(bs); w.appendChild(ta); w.appendChild(save);
    if (saved === x.id) w.appendChild(h("span", "note", " Saved"));
    w.addEventListener("click", function (e) { e.stopPropagation(); });
    return w;
  }
  function draw() {
    var box = $("id-list"), n = 0; box.textContent = "";
    list.forEach(function (x) {
      var isNew = x.status === "new"; if (isNew) n++;
      var row = h("div", "row" + (isNew ? " new" : "") + (x.status === "done" || x.status === "notnow" ? " off" : "")), d = h("div", "t"), bt = h("div", "b");
      d.appendChild(h("b", "", (isNew ? "NEW · " : "") + KIND[x.kind]));
      var m = h("span", "", x.message); m.style.cssText = "white-space:pre-wrap;color:var(--ink)"; d.appendChild(m);
      d.appendChild(h("span", "", [x.display_name, x.email, x.phone || x.contact, new Date(x.created_at).toLocaleDateString("en-GB"), String(x.lang || "").toUpperCase()].filter(Boolean).join(" · ")));
      if (x.kind === "training") bt.appendChild(btn("Make it a training", "qn sm", function () { window.AD_NEW(x.message); }));
      if (x.email) bt.appendChild(btn("Email", "qn alt sm", function () { location.href = "mailto:" + x.email + "?subject=Random%20Trainer"; }));
      var wa = String(x.phone || (String(x.contact || "").indexOf("@") < 0 ? x.contact || "" : "")).replace(/\D/g, "");
      if (wa.length === 9) wa = "34" + wa;
      if (wa.length > 9) bt.appendChild(btn("WhatsApp", "qn alt sm", function () { window.open("https://wa.me/" + wa, "_blank", "noopener"); }));
      var sure = false, del = btn("Delete", "qn alt sm", function () { if (!sure) { sure = true; del.textContent = "Tap again to delete"; return; } change(sb.from("suggestions").delete().eq("id", x.id)); });
      bt.appendChild(del);
      row.addEventListener("click", function () { if (isNew) set(x, "seen"); });
      d.appendChild(editor(x)); row.appendChild(d); row.appendChild(bt); box.appendChild(row);
    });
    if (!list.length) box.appendChild(h("p", "note", "No ideas yet."));
    $("tb-id").textContent = n ? "Ideas (" + n + " new)" : "Ideas";
    window.AD_NEW_IDEAS = n; document.dispatchEvent(new Event("ad-ideas"));
  }
  function load() {
    sb.auth.getSession().then(function () { return sb.rpc("admin_suggestions"); }).then(function (r) {
      if (r.error) { fail(); return; }
      $("id-err").textContent = ""; list = r.data || []; draw();
    }, fail);
  }
  $("id-ref").addEventListener("click", load);
  load(); setInterval(function () { if (!$("id-list").contains(document.activeElement)) load(); }, 60000);
})();
