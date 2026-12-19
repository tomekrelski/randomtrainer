/* Admin "Reports" tab: problems that logged-in people reported on a rolled training.
   Needs step14-reports.sql (table training_reports and function admin_reports()). */
(function () {
  var SB_URL = "https://aomgjisxqfnhmuhvgcrf.supabase.co";
  var SB_KEY = "sb_publishable_IZa8yZl1T15_Qg1GQ3show_e1H21x-u";   /* publishable key: safe to be public */
  var $ = function (i) { return document.getElementById(i); };
  if (!window.supabase || !$("tb-rp")) return;

  /* second client, same login as admin.js (reads the saved session) */
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: "implicit", detectSessionInUrl: false, persistSession: true, autoRefreshToken: false } });

  var reps = [], OTHERS = ["ov", "rq", "se", "cl", "us", "tr", "mk"];
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(label, cls, fn) { var b = h("button", cls, label); b.type = "button"; b.addEventListener("click", fn); return b; }
  function digits(x) { return String(x || "").replace(/\D/g, ""); }

  /* tab switching: admin.js does not know this tab, so we hide and show it here */
  function openTab() {
    OTHERS.forEach(function (x) { var p = $("tab-" + x), b = $("tb-" + x); if (p) p.hidden = true; if (b) b.className = "qn sm alt"; });
    $("tab-rp").hidden = false; $("tb-rp").className = "qn sm"; draw();
  }
  $("tb-rp").addEventListener("click", openTab);
  OTHERS.forEach(function (x) {
    var b = $("tb-" + x); if (!b) return;
    b.addEventListener("click", function () { $("tab-rp").hidden = true; $("tb-rp").className = "qn sm alt"; });
  });

  function newCount() { return reps.filter(function (r) { return r.status === "new"; }).length; }
  function badge() {
    var n = newCount();
    $("tb-rp").textContent = n ? "Reports (" + n + " new)" : "Reports";
    window.AD_NEW_REPORTS = n;
    document.dispatchEvent(new Event("ad-reports"));   /* admin.js adds it to the Overview */
  }

  function load() {
    sb.auth.getSession().then(function () { return sb.rpc("admin_reports"); }).then(function (r) {
      if (r.error) { console.warn("Reports:", r.error.message); $("rp-err").textContent = "Could not load the reports. Was step14-reports.sql run?"; return; }
      $("rp-err").textContent = ""; reps = r.data || []; draw(); badge();
    }, function () { $("rp-err").textContent = "Could not load the reports."; });
  }

  function fdt(v) { return new Date(v).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); }
  function waNumber(r) {
    var raw = r.phone || (String(r.contact || "").indexOf("@") < 0 ? r.contact : ""), d = digits(raw);
    if (d.length === 9) d = "34" + d;   /* Spanish number without country code */
    return d.length >= 9 ? d : "";
  }
  var HI = { en: ["Hi", "Thank you for your report about", "Random Trainer: your report"], es: ["Hola", "Gracias por tu informe sobre", "Random Trainer: tu informe"], pl: ["Cześć", "Dziękuję za Twoje zgłoszenie dotyczące", "Random Trainer: Twoje zgłoszenie"] };
  function reply(r) {
    var w = HI[r.lang] || HI.en, name = r.display_name ? " " + r.display_name : "";
    return { subject: w[2], text: w[0] + name + ",\n\n" + w[1] + " \"" + (r.training_title || "") + "\":\n> " + r.message + "\n\n" };
  }

  function setStatus(r, st) {
    sb.from("training_reports").update({ status: st }).eq("id", r.id).select("id").then(function (x) {
      if (x.error || !x.data || !x.data.length) { $("rp-err").textContent = "Could not change it."; return; }
      r.status = st; $("rp-err").textContent = ""; draw(); badge();
    }, function () { $("rp-err").textContent = "Could not change it."; });
  }

  function draw() {
    var f = $("rp-st").value, box = $("rp-list"), n = 0; box.textContent = "";
    reps.forEach(function (r) {
      if (f === "open" && r.status === "done") return; if (f === "new" && r.status !== "new") return; if (f === "done" && r.status !== "done") return;
      n++;
      var isNew = r.status === "new";
      var row = h("div", "row" + (isNew ? " new" : "") + (r.status === "done" ? " off" : "")), d = h("div", "t"), b = h("b");
      if (isNew) b.appendChild(h("i", "tag", "NEW")), b.lastChild.style.fontStyle = "normal";
      b.appendChild(document.createTextNode((r.training_title || "(training removed)") + (r.training_id != null ? "  #" + r.training_id : "")));
      d.appendChild(b);
      var m = h("span", "", r.message); m.style.cssText = "white-space:pre-wrap;color:var(--ink);font-size:.95rem;margin:4px 0"; d.appendChild(m);
      d.appendChild(h("span", "", [r.display_name, r.email, r.phone || r.contact].filter(Boolean).join(" · ") + " · " + fdt(r.created_at) + (r.lang ? " · " + r.lang.toUpperCase() : "") + (r.status === "done" ? " · done" : "")));
      row.appendChild(d);
      var bt = h("div", "b");
      bt.appendChild(r.status === "done" ? btn("Reopen", "qn alt sm", function () { setStatus(r, "seen"); }) : btn("Mark as done", "qn sm", function () { setStatus(r, "done"); }));
      if (r.training_id != null) bt.appendChild(btn("Edit training", "qn alt sm", function () {
        if (!(window.AD_EDIT && window.AD_EDIT(r.training_id, r.lang))) $("rp-err").textContent = "That training was not found (maybe it was deleted).";
      }));
      if (r.email) bt.appendChild(btn("Email", "qn alt sm", function () { var x = reply(r); location.href = "mailto:" + r.email + "?subject=" + encodeURIComponent(x.subject) + "&body=" + encodeURIComponent(x.text); }));
      var wa = waNumber(r);
      if (wa) bt.appendChild(btn("WhatsApp", "qn alt sm", function () { window.open("https://wa.me/" + wa + "?text=" + encodeURIComponent(reply(r).text), "_blank", "noopener"); }));
      row.appendChild(bt); box.appendChild(row);
      row.addEventListener("click", function () { if (r.status === "new") setStatus(r, "seen"); });   /* a click on the report = seen */
    });
    $("rp-count").textContent = "(" + n + " of " + reps.length + ")";
    if (!n) box.appendChild(h("p", "note", "No reports here."));
  }

  $("rp-st").addEventListener("change", draw); $("rp-ref").addEventListener("click", load);
  load(); setInterval(load, 60000);
})();
