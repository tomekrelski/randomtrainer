/* Admin "Ideas" tab: what people send on contribute.html. Needs Step 20 in sql-history.sql. */
(function () {
  var SB_URL = "https://aomgjisxqfnhmuhvgcrf.supabase.co";
  var SB_KEY = "sb_publishable_IZa8yZl1T15_Qg1GQ3show_e1H21x-u";   /* publishable key: safe to be public */
  var $ = function (i) { return document.getElementById(i); };
  if (!window.supabase || !$("tb-id")) return;
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: "implicit", detectSessionInUrl: false, persistSession: true, autoRefreshToken: false } });
  var list = [], KIND = { training: "TRAINING", request: "REQUEST", website: "WEBSITE" };
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(label, cls, fn) { var b = h("button", cls, label); b.type = "button"; b.addEventListener("click", function (e) { e.stopPropagation(); fn(); }); return b; }
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  $("tb-id").addEventListener("click", function () {
    all('[id^="tab-"]').forEach(function (p) { p.hidden = p.id !== "tab-id"; });
    all('[id^="tb-"]').forEach(function (b) { b.className = "qn sm" + (b.id === "tb-id" ? "" : " alt"); });
  });
  all('[id^="tb-"]').forEach(function (b) { if (b.id !== "tb-id") b.addEventListener("click", function () { $("tab-id").hidden = true; $("tb-id").className = "qn sm alt"; }); });
  function fail() { $("id-err").textContent = "Something went wrong. Was Step 20 run in Supabase?"; }
  function change(q) { q.then(function (r) { if (r.error) fail(); else load(); }, fail); }
  function set(x, st) { change(sb.from("suggestions").update({ status: st }).eq("id", x.id)); }
  function draw() {
    var box = $("id-list"), n = 0; box.textContent = "";
    list.forEach(function (x) {
      var isNew = x.status === "new"; if (isNew) n++;
      var row = h("div", "row" + (isNew ? " new" : "") + (x.status === "done" ? " off" : "")), d = h("div", "t"), bt = h("div", "b");
      d.appendChild(h("b", "", (isNew ? "NEW · " : "") + KIND[x.kind]));
      var m = h("span", "", x.message); m.style.cssText = "white-space:pre-wrap;color:var(--ink)"; d.appendChild(m);
      d.appendChild(h("span", "", [x.display_name, x.email, x.phone || x.contact, new Date(x.created_at).toLocaleDateString("en-GB"), String(x.lang || "").toUpperCase()].filter(Boolean).join(" · ")));
      if (x.kind === "training") bt.appendChild(btn("Make it a training", "qn sm", function () { window.AD_NEW(x.message); }));
      if (x.email) bt.appendChild(btn("Email", "qn alt sm", function () { location.href = "mailto:" + x.email + "?subject=Random%20Trainer"; }));
      var wa = String(x.phone || (String(x.contact || "").indexOf("@") < 0 ? x.contact || "" : "")).replace(/\D/g, "");
      if (wa.length === 9) wa = "34" + wa;
      if (wa.length > 9) bt.appendChild(btn("WhatsApp", "qn alt sm", function () { window.open("https://wa.me/" + wa, "_blank", "noopener"); }));
      bt.appendChild(btn(x.status === "done" ? "Reopen" : "Done", "qn alt sm", function () { set(x, x.status === "done" ? "seen" : "done"); }));
      var sure = false, del = btn("Delete", "qn alt sm", function () { if (!sure) { sure = true; del.textContent = "Tap again to delete"; return; } change(sb.from("suggestions").delete().eq("id", x.id)); });
      bt.appendChild(del);
      row.addEventListener("click", function () { if (isNew) set(x, "seen"); });
      row.appendChild(d); row.appendChild(bt); box.appendChild(row);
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
  load(); setInterval(load, 60000);
})();
