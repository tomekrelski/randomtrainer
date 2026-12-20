/* Admin "Reviews" tab: reviews that people wrote on a training. The admin can hide and show them.
   Needs step16-reviews.sql (table training_reviews and function admin_reviews()). */
(function () {
  var SB_URL = "https://aomgjisxqfnhmuhvgcrf.supabase.co";
  var SB_KEY = "sb_publishable_IZa8yZl1T15_Qg1GQ3show_e1H21x-u";   /* publishable key: safe to be public */
  var $ = function (i) { return document.getElementById(i); };
  if (!window.supabase || !$("tb-rv")) return;

  /* second client, same login as admin.js (reads the saved session) */
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: "implicit", detectSessionInUrl: false, persistSession: true, autoRefreshToken: false } });

  var revs = [], OTHERS = ["ov", "rq", "rp", "se", "cl", "us", "tr", "mk"];
  var BELT = ["White belt", "Yellow belt", "Green belt", "Blue belt", "Red belt", "Black belt"];
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(label, cls, fn) { var b = h("button", cls, label); b.type = "button"; b.addEventListener("click", fn); return b; }

  /* tab switching: admin.js does not know this tab, so we hide and show it here */
  function openTab() {
    OTHERS.forEach(function (x) { var p = $("tab-" + x), b = $("tb-" + x); if (p) p.hidden = true; if (b) b.className = "qn sm alt"; });
    $("tab-rv").hidden = false; $("tb-rv").className = "qn sm"; draw();
  }
  $("tb-rv").addEventListener("click", openTab);
  OTHERS.forEach(function (x) {
    var b = $("tb-" + x); if (!b) return;
    b.addEventListener("click", function () { $("tab-rv").hidden = true; $("tb-rv").className = "qn sm alt"; });
  });

  function load() {
    sb.auth.getSession().then(function () { return sb.rpc("admin_reviews"); }).then(function (r) {
      if (r.error) { console.warn("Reviews:", r.error.message); $("rv-err").textContent = "Could not load the reviews. Was step16-reviews.sql run?"; return; }
      $("rv-err").textContent = ""; revs = r.data || []; draw();
    }, function () { $("rv-err").textContent = "Could not load the reviews."; });
  }

  function fdt(v) { return new Date(v).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }

  function setHidden(r, v) {
    sb.from("training_reviews").update({ hidden: v }).eq("id", r.id).select("id").then(function (x) {
      if (x.error || !x.data || !x.data.length) { $("rv-err").textContent = "Could not change it."; return; }
      r.hidden = v; $("rv-err").textContent = ""; draw();
    }, function () { $("rv-err").textContent = "Could not change it."; });
  }

  function draw() {
    var f = $("rv-st").value, box = $("rv-list"), n = 0; box.textContent = "";
    revs.forEach(function (r) {
      if (f === "vis" && r.hidden) return; if (f === "hid" && !r.hidden) return;
      n++;
      var row = h("div", "row" + (r.hidden ? " off" : "")), d = h("div", "t"), b = h("b");
      b.appendChild(document.createTextNode((r.training_title || "(training removed)") + (r.training_id != null ? "  #" + r.training_id : "") + "  \u00b7  " + r.rating + " / 5 pandas"));
      d.appendChild(b);
      if (r.comment) { var m = h("span", "", r.comment); m.style.cssText = "white-space:pre-wrap;color:var(--ink);font-size:.95rem;margin:4px 0"; d.appendChild(m); }
      d.appendChild(h("span", "", [r.display_name, r.email, BELT[r.belt] || BELT[0]].filter(Boolean).join(" \u00b7 ") + " \u00b7 " + fdt(r.created_at) + (r.updated_at && r.updated_at !== r.created_at ? " (edited " + fdt(r.updated_at) + ")" : "") + (r.hidden ? " \u00b7 hidden" : "")));
      row.appendChild(d);
      var bt = h("div", "b");
      bt.appendChild(r.hidden ? btn("Show", "qn sm", function () { setHidden(r, false); }) : btn("Hide", "qn alt sm", function () { setHidden(r, true); }));
      if (r.training_id != null) bt.appendChild(btn("Edit training", "qn alt sm", function () {
        if (!(window.AD_EDIT && window.AD_EDIT(r.training_id, "en"))) $("rv-err").textContent = "That training was not found (maybe it was deleted).";
      }));
      row.appendChild(bt); box.appendChild(row);
    });
    $("rv-count").textContent = "(" + n + " of " + revs.length + ")";
    if (!n) box.appendChild(h("p", "note", "No reviews here."));
  }

  $("rv-st").addEventListener("change", draw); $("rv-ref").addEventListener("click", load);
  load(); setInterval(load, 60000);
})();
