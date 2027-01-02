(function () {
  var SB_URL = "https://aomgjisxqfnhmuhvgcrf.supabase.co";
  var SB_KEY = "sb_publishable_IZa8yZl1T15_Qg1GQ3show_e1H21x-u";   /* publishable key: safe to be public */
  var $ = function (i) { return document.getElementById(i); };
  var CATS = ["Body", "Mind", "Calm", "Attention", "Social", "Skills", "Creative", "Nature", "Courage", "Food & Rest"];
  var LVLS = ["Easy", "Medium", "Difficult"], HZ = ["none", "low", "medium"];
  var LAB = ["Title", "Try it today (short task)", "Description", "Panda tip", "Careful (warning)", "Progression",
    "What you get: day 1", "What you get: day 3", "What you get: week", "What you get: month", "What you get: for life"];
  var list = [], stats = {}, sel = {}, editing = null;   /* editing = training id, or 0 for a new one */

  if (!window.supabase) { $("ad-load").innerHTML = "<p class='who'>Could not load the page tools. Reload the page.</p>"; return; }
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: "implicit", detectSessionInUrl: false, persistSession: true, autoRefreshToken: true } });

  function show(id) { ["ad-load", "ad-out", "ad-in"].forEach(function (x) { $(x).hidden = x !== id; }); }
  function out(msg) { $("ad-msg").textContent = msg; show("ad-out"); }
  function fill(sel, arr) { arr.forEach(function (v) { var o = document.createElement("option"); o.value = v; o.textContent = v; sel.appendChild(o); }); }

  /* build the form once */
  fill($("f-cat"), CATS); fill($("f-lvl"), LVLS); fill($("f-hz"), HZ);
  LAB.forEach(function (l, i) {
    var lb = document.createElement("label"); lb.className = "fld";
    var sp = document.createElement("span"); sp.textContent = l;
    var ta = document.createElement(i === 0 ? "input" : "textarea"); ta.id = "e" + i; if (i === 0) ta.type = "text"; else ta.rows = 2;
    lb.appendChild(sp); lb.appendChild(ta); $("f-en").appendChild(lb);
  });

  /* ---- access check ---- */
  sb.auth.getSession().then(function (r) {
    var s = r.data && r.data.session;
    if (!s) { out("Log in on the main page first, then open this page again."); return; }
    return sb.rpc("is_admin").then(function (a) {
      if (a.error || a.data !== true) { out("This account has no admin access."); return; }
      $("ad-mail").textContent = s.user.email; show("ad-in"); setTab("ov"); load(); loadClients(); loadSessions(); loadReq(); loadAccts(); loadClicks(); loadToday(); loadProfs(); setInterval(function () { loadReq(); loadAccts(); loadToday(); }, 60000);
    });
  }, function () { out("Could not check the login. Please try again."); });

  /* ---- list ---- */
  function load() {
    $("ad-err").textContent = "";
    sb.from("trainings").select("id,category,difficulty,hazard,extend,video_url,active,en,es,pl").order("id").then(function (r) {
      if (r.error) { $("ad-err").textContent = "Could not load the trainings."; console.warn(r.error.message); return; }
      list = r.data || []; fillCats(); draw();
      sb.from("training_counts").select("id,shown,accepted,skipped").then(function (s) {
        if (s.error || !s.data) return;
        stats = {}; s.data.forEach(function (x) { stats[x.id] = x; }); draw();
      }, function () {});
    }, function () { $("ad-err").textContent = "Could not load the trainings."; });
  }
  function fillCats() {   /* category dropdown with the number of trainings in each category */
    var sel = $("ad-cat"), cur = sel.value, cnt = {}, names = [];
    list.forEach(function (t) { var c = t.category || "(none)"; if (!(c in cnt)) { cnt[c] = 0; names.push(c); } cnt[c]++; });
    names.sort(function (a, b) { var i = CATS.indexOf(a), j = CATS.indexOf(b); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j) || (a < b ? -1 : 1); });
    sel.innerHTML = "";
    var o = document.createElement("option"); o.value = "all"; o.textContent = "All categories (" + list.length + ")"; sel.appendChild(o);
    names.forEach(function (c) { var p = document.createElement("option"); p.value = c; p.textContent = c + " (" + cnt[c] + ")"; sel.appendChild(p); });
    sel.value = (cur && (cur === "all" || cur in cnt)) ? cur : "all";
  }
  function draw() {
    var q = $("ad-q").value.trim().toLowerCase(), st = $("ad-st").value, vd = $("ad-vd").value, cg = $("ad-cat").value, box = $("ad-list"); box.innerHTML = "";
    var n = 0; shown = [];
    list.forEach(function (t) {
      var title = (t.en && t.en[0]) || "(no title)";
      if (cg !== "all" && (t.category || "(none)") !== cg) return;
      if (st === "on" && !t.active) return; if (st === "off" && t.active) return;
      var hasVid = !!(t.video_url && String(t.video_url).trim());
      if (vd === "yes" && !hasVid) return; if (vd === "no" && hasVid) return;
      if (q && (title + " " + t.category + " " + t.id).toLowerCase().indexOf(q) < 0) return;
      n++; shown.push(t);
      var row = document.createElement("div"); row.className = "row" + (t.active ? "" : " off");
      var d = document.createElement("div"); d.className = "t";
      row.appendChild(pick(t, title, row));
      var b = document.createElement("b"); b.textContent = "#" + t.id + "  " + title;
      if (hasVid) { var yt = document.createElement("a"); yt.className = "yt"; yt.textContent = "YT"; yt.title = "Open the video"; var vu = String(t.video_url).trim(); if (/^https:\/\//.test(vu)) { yt.href = vu; yt.target = "_blank"; yt.rel = "noopener noreferrer"; } b.appendChild(yt); }
      var s = document.createElement("span"), x = stats[t.id];
      s.textContent = t.category + " · " + t.difficulty + (t.active ? "" : " · hidden") + untr(t) + (x ? " · shown " + x.shown + ", accepted " + x.accepted + ", skipped " + x.skipped : "");
      d.appendChild(b); d.appendChild(s); row.appendChild(d);
      var bt = document.createElement("div"); bt.className = "b";
      bt.appendChild(btn("Edit EN", "qn alt sm", function () { openEd(t, "en"); }));
      bt.appendChild(btn("Edit ES", "qn alt sm", function () { openEd(t, "es"); }));
      bt.appendChild(btn("Edit PL", "qn alt sm", function () { openEd(t, "pl"); }));
      bt.appendChild(btn(t.active ? "Hide" : "Show", "qn alt sm", function () { toggle(t); }));
      bt.appendChild(btn("Delete", "qn alt sm", function () { remove([t]); }));
      row.appendChild(bt); box.appendChild(row);
    });
    $("ad-count").textContent = "(" + n + " of " + list.length + ")";
    drawBar();
    drawTr();
  }
  function btn(label, cls, fn) { var b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = label; b.addEventListener("click", fn); return b; }
  $("ad-q").addEventListener("input", draw); $("ad-cat").addEventListener("change", draw); $("ad-st").addEventListener("change", draw); $("ad-vd").addEventListener("change", draw);

  /* ---- hide / show / delete ---- */
  function toggle(t) {
    sb.from("trainings").update({ active: !t.active, updated_at: new Date().toISOString() }).eq("id", t.id).select("id").then(function (r) {
      if (r.error || !r.data || !r.data.length) { $("ad-err").textContent = "Could not change it. No permission?"; return; }
      t.active = !t.active; draw();
    }, function () { $("ad-err").textContent = "Could not change it. Please try again."; });
  }
  /* ---- select several (only the rows shown now count) ---- */
  function picked() { return shown.filter(function (t) { return sel[t.id]; }); }
  function pick(t, title, row) {
    var l = document.createElement("label"); l.className = "pick";
    var c = document.createElement("input"); c.type = "checkbox"; c.checked = !!sel[t.id]; c.setAttribute("aria-label", "Select " + title);
    if (c.checked) row.classList.add("sel");
    c.addEventListener("change", function () { sel[t.id] = c.checked; row.classList.toggle("sel", c.checked); $("ad-bmsg").textContent = ""; drawBar(); });
    l.appendChild(c); return l;
  }
  function drawBar() {
    var n = picked().length, all = $("ad-all");
    $("ad-bar").hidden = !n; $("ad-seln").textContent = n + " selected";
    all.checked = n > 0 && n === shown.length; all.indeterminate = n > 0 && n < shown.length;
  }
  function busy(on) { ["ad-bhide", "ad-bshow", "ad-bdel", "ad-bx"].forEach(function (i) { $(i).disabled = on; }); }
  function setActive(on) {
    var ids = picked().map(function (t) { return t.id; });
    if (!ids.length) return;
    $("ad-err").textContent = ""; busy(true);
    sb.from("trainings").update({ active: on, updated_at: new Date().toISOString() }).in("id", ids).select("id").then(function (r) {
      busy(false);
      if (r.error || !r.data || !r.data.length) { $("ad-err").textContent = "Could not change them. No permission?"; return; }
      var ok = {}; r.data.forEach(function (x) { ok[x.id] = true; });
      list.forEach(function (t) { if (ok[t.id]) t.active = on; });
      sel = {}; $("ad-bmsg").textContent = (on ? "Shown again: " : "Hidden: ") + r.data.length + "."; draw();
    }, function () { busy(false); $("ad-err").textContent = "Could not change them. Please try again."; });
  }
  /* delete: trainings that somebody accepted are never deleted, so nobody loses progress */
  function remove(items) {
    if (!items.length) return;
    var ids = items.map(function (t) { return t.id; });
    var fail = function () { busy(false); $("ad-err").textContent = "Could not delete. Please try again."; };
    $("ad-err").textContent = ""; $("ad-bmsg").textContent = ""; busy(true);
    sb.from("enrollments").select("training_id").in("training_id", ids).then(function (u) {
      if (u.error) { fail(); return; }
      var used = {}; (u.data || []).forEach(function (x) { used[x.training_id] = true; });
      var free = ids.filter(function (i) { return !used[i]; }), kept = ids.length - free.length;
      var keptText = kept ? kept + " kept because people use " + (kept === 1 ? "it" : "them") + ". Hide instead." : "";
      if (!free.length) { busy(false); $("ad-bmsg").textContent = "Nothing deleted. " + keptText; return; }
      var what = free.length === 1 ? "training #" + free[0] : free.length + " trainings";
      if (!window.confirm("Delete " + what + " for good?" + (keptText ? "\n" + keptText : ""))) { busy(false); return; }
      sb.from("trainings").delete().in("id", free).select("id").then(function (r) {
        busy(false);
        if (r.error) { $("ad-err").textContent = "Could not delete. Hide instead."; console.warn(r.error.message); return; }
        if (!r.data || !r.data.length) { $("ad-err").textContent = "Nothing was deleted. No permission?"; return; }
        var gone = {}; r.data.forEach(function (x) { gone[x.id] = true; });
        list = list.filter(function (t) { return !gone[t.id]; });
        sel = {}; $("ad-bmsg").textContent = "Deleted: " + r.data.length + ". " + keptText; fillCats(); draw();
      }, fail);
    }, fail);
  }
  $("ad-all").addEventListener("change", function () { var on = this.checked; shown.forEach(function (t) { sel[t.id] = on; }); $("ad-bmsg").textContent = ""; draw(); });
  $("ad-bhide").addEventListener("click", function () { setActive(false); });
  $("ad-bshow").addEventListener("click", function () { setActive(true); });
  $("ad-bdel").addEventListener("click", function () { remove(picked()); });
  $("ad-bx").addEventListener("click", function () { sel = {}; draw(); });

  /* ---- add / edit ---- */
  function openEd(t, lang) {
    editing = t ? t.id : 0; $("ed-err").textContent = "";
    $("ed-h").textContent = t ? "Edit training #" + t.id : "New training";
    $("f-cat").value = t ? t.category : CATS[0]; $("f-lvl").value = t ? t.difficulty : "Easy"; $("f-hz").value = t ? (t.hazard || "none") : "none";
    $("f-ext").value = t ? (t.extend || "") : "3;7;30"; $("f-vid").value = t ? (t.video_url || "") : ""; $("f-act").checked = t ? !!t.active : true;
    TX = { en: pad(t && t.en), es: pad(t && (t.es || t.en)), pl: pad(t && (t.pl || t.en)) }; curL = lang || "en"; loadLang();
    $("ed").showModal();
  }
  $("ad-new").addEventListener("click", function () { openEd(null); });
  window.AD_EDIT = function (id, lang) {   /* used by the Reports tab: opens one training in the editor */
    for (var i = 0; i < list.length; i++) if (String(list[i].id) === String(id)) { openEd(list[i], lang === "es" || lang === "pl" ? lang : "en"); return true; }
    return false;
  };
  window.AD_NEW = function (text) {   /* used by the Ideas tab: new training with the idea as a draft */
    openEd(null); for (var i = 0; i < 2; i++) $("e" + i).value = i ? text : text.slice(0, 60);
  };
  $("ed-x").addEventListener("click", function () { $("ed").close(); });

  $("ed-save").addEventListener("click", function () {
    var err = $("ed-err"), b = this; err.textContent = "";
    storeLang();
    if (!editing) ["es", "pl"].forEach(function (l) { if (TX[l].every(function (x) { return !String(x).trim(); })) TX[l] = TX.en.slice(); });
    var NAMES = { en: "English", es: "Spanish", pl: "Polish" }, bad = null;
    ["en", "es", "pl"].forEach(function (l) { if (!bad && TX[l].some(function (x) { return !String(x).trim(); })) bad = l; });
    if (bad) { curL = bad; loadLang(); err.textContent = "Please fill every " + NAMES[bad] + " text."; return; }
    var trim = function (a) { return a.map(function (x) { return String(x).trim(); }); };
    var en = trim(TX.en), es = trim(TX.es), pl = trim(TX.pl);
    var ext = $("f-ext").value.trim().replace(/\s+/g, "").toLowerCase();
    if (ext && !/^(\d+|life)([;,](\d+|life))*$/.test(ext)) { err.textContent = "Extend options: numbers of days or life, like 3;7;30;life"; return; }
    var vid = $("f-vid").value.trim();
    if (vid && !/^https:\/\//.test(vid)) { err.textContent = "The video link must start with https://"; return; }
    var row = { category: $("f-cat").value, difficulty: $("f-lvl").value, hazard: $("f-hz").value, extend: ext.replace(/,/g, ";"), video_url: vid, active: $("f-act").checked, en: en, es: es, pl: pl, updated_at: new Date().toISOString() };
    b.disabled = true;
    var done = function (r) {
      b.disabled = false;
      if (r.error || !r.data || !r.data.length) { err.textContent = "Not saved. " + (r.error ? r.error.message : "No permission?"); return; }
      $("ed").close(); load();
    };
    var fail = function () { b.disabled = false; err.textContent = "Not saved. Please try again."; };
    if (editing) {
      sb.from("trainings").update(row).eq("id", editing).select("id").then(done, fail);
    } else {
      var next = list.reduce(function (m, x) { return Math.max(m, x.id); }, 0) + 1;
      row.id = next;
      sb.from("trainings").insert(row).select("id").then(done, fail);
    }
  });

  /* ================= tabs ================= */
  function setTab(t) {
    ["ov", "rq", "tr", "cl", "se"].forEach(function (x) { $("tab-" + x).hidden = x !== t; $("tb-" + x).className = "qn sm" + (x === t ? "" : " alt"); });
  }
  ["ov", "rq", "tr", "cl", "se"].forEach(function (x) { $("tb-" + x).addEventListener("click", function () { setTab(x); }); });

  /* ================= clients + sessions ================= */
  var clients = [], sessions = [], priv = {}, METHODS = ["Cash", "Bizum", "Revolut", "Other"], cEd = null, sEd = null;
  function eur(n) { return "€" + (Number(n) || 0).toFixed(2).replace(/\.00$/, ""); }
  function today() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function clientById(id) { for (var i = 0; i < clients.length; i++) if (clients[i].id === id) return clients[i]; return null; }
  function uid() { return window.crypto && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16); }); }
  fill($("s-me"), METHODS); var em = document.createElement("option"); em.value = ""; em.textContent = "—"; $("s-me").insertBefore(em, $("s-me").firstChild);

  function loadClients() {
    sb.from("clients").select("id,name,phone,email,source,notes,user_id,seen").order("name").then(function (r) {
      if (r.error) { $("cl-err").textContent = "Could not load clients. Was the SQL for clients run?"; console.warn(r.error.message); return; }
      $("cl-err").textContent = ""; clients = r.data || []; cLoaded = true; drawClients(); fillClientFilter(); drawSessions(); drawReq();
    }, function () { $("cl-err").textContent = "Could not load clients."; });
  }
  function loadSessions() {
    sb.from("bookings").select("id,client_ref,client_name,session_date,description,client_feedback,fb_seen").order("session_date", { ascending: false }).then(function (r) {
      if (r.error) { $("se-err").textContent = "Could not load sessions."; console.warn(r.error.message); return; }
      sessions = r.data || [];
      sb.from("booking_private").select("booking_id,price,paid,method,admin_note").then(function (p) {
        priv = {}; if (!p.error && p.data) p.data.forEach(function (x) { priv[x.booking_id] = x; });
        $("se-err").textContent = ""; drawSessions(); drawClients(); drawIncome(); drawReq(); badge();
      }, function () { $("se-err").textContent = "Could not load prices."; });
    }, function () { $("se-err").textContent = "Could not load sessions."; });
  }
  function fillClientFilter() {
    var sel = $("se-cl"), keep = sel.value; sel.innerHTML = "";
    var a = document.createElement("option"); a.value = "all"; a.textContent = "All clients"; sel.appendChild(a);
    clients.forEach(function (c) { var o = document.createElement("option"); o.value = c.id; o.textContent = c.name; sel.appendChild(o); });
    sel.value = keep && clientById(keep) ? keep : "all";
  }

  /* ---- account details (phone, city, about me) from admin_users(), shown in Clients and Today (step 17) ---- */
  var profs = {};
  function digitsOf(v) { return String(v || "").replace(/[^\d]/g, ""); }
  function waOf(v) {   /* WhatsApp number from a phone text, or "" if it is not a phone */
    var c = String(v || "").trim(), d = digitsOf(c);
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c) || d.length < 9 || !/^[+\d\s().-]+$/.test(c)) return "";
    return /^(\+|00)/.test(c) ? d.replace(/^00/, "") : (d.length === 9 ? "34" + d : d);
  }
  function samePhone(a, b) { var x = digitsOf(a), y = digitsOf(b); return !!x && !!y && x.slice(-9) === y.slice(-9); }
  function addMore(parent, u, skipPhone, prefix) {   /* up to two small lines: city + phone, then about me */
    if (!u) return;
    var a = [];
    if (u.city) a.push("\uD83D\uDCCD " + u.city);
    if (u.phone && !skipPhone) a.push("\uD83D\uDCDE " + u.phone);
    if (a.length) { var s1 = document.createElement("span"); s1.textContent = (prefix || "") + a.join(" · "); parent.appendChild(s1); }
    var t = String(u.about || "").replace(/\s+/g, " ").trim();
    if (t) { if (t.length > 80) t = t.slice(0, 79) + "\u2026"; var s2 = document.createElement("span"); s2.textContent = (a.length || !prefix ? "" : prefix) + "\u201C" + t + "\u201D"; parent.appendChild(s2); }
  }
  function loadProfs() {   /* needs admin_users() (step10-users.sql); without it the extra lines are simply not shown */
    sb.rpc("admin_users").then(function (r) {
      if (r.error || !r.data) { console.warn("profiles:", r.error ? r.error.message : "no data"); return; }
      profs = {}; r.data.forEach(function (u) { profs[u.id] = u; });
      drawClients(); drawToday();
    }, function () {});
  }

  /* ---- clients list ---- */
  function drawClients() {
    var q = $("cl-q").value.trim().toLowerCase(), box = $("cl-list"), n = 0; box.innerHTML = "";
    clients.forEach(function (c) {
      if (q && ((c.name || "") + " " + (c.phone || "") + " " + (c.email || "")).toLowerCase().indexOf(q) < 0) return;
      n++;
      var cnt = 0, got = 0, owed = 0;
      sessions.forEach(function (s) { if (s.client_ref !== c.id) return; cnt++; var p = priv[s.id]; if (p && p.price) { if (p.paid) got += Number(p.price); else owed += Number(p.price); } });
      var row = document.createElement("div"); row.className = "row" + (c.seen === false ? " new" : "");
      var d = document.createElement("div"); d.className = "t";
      var b = document.createElement("b"); if (c.seen === false) b.appendChild(newTag("NEW")); b.appendChild(document.createTextNode(c.name));
      var s1 = document.createElement("span"); s1.textContent = [c.phone, c.email, c.source].filter(Boolean).join(" · ");
      var s2 = document.createElement("span"); s2.textContent = cnt + " session" + (cnt === 1 ? "" : "s") + " · paid " + eur(got) + (owed ? " · unpaid " + eur(owed) : "") + (c.user_id ? " · account linked ✓" : c.email ? " · not linked yet" : " · no email, cannot link");
      d.appendChild(b); if (s1.textContent) d.appendChild(s1); d.appendChild(s2);
      addMore(d, c.user_id ? profs[c.user_id] : null, samePhone(c.phone, c.user_id && profs[c.user_id] ? profs[c.user_id].phone : ""), "Account: ");
      if (c.notes) { var s3 = document.createElement("span"); s3.textContent = c.notes; d.appendChild(s3); }
      row.appendChild(d);
      var bt = document.createElement("div"); bt.className = "b";
      bt.appendChild(btn("Add session", "qn sm", function () { openSe(null, c.id); }));
      bt.appendChild(btn("Sessions", "qn alt sm", function () { $("se-cl").value = c.id; drawSessions(); setTab("se"); }));
      bt.appendChild(btn("Edit", "qn alt sm", function () { openCl(c); }));
      bt.appendChild(btn("Delete", "qn alt sm", function () { delCl(c); }));
      row.appendChild(bt); box.appendChild(row);
      row.addEventListener("click", function () { markClient(c, row); });
    });
    $("cl-count").textContent = "(" + n + " of " + clients.length + ")";
    tabLabels();
  }
  $("cl-q").addEventListener("input", drawClients);

  function openCl(c) {
    cEd = c ? c.id : 0; $("cd-err").textContent = ""; $("cd-h").textContent = c ? "Edit client" : "New client";
    $("c-name").value = c ? c.name || "" : ""; $("c-phone").value = c ? c.phone || "" : ""; $("c-mail").value = c ? c.email || "" : "";
    $("c-src").value = c ? c.source || "" : ""; $("c-note").value = c ? c.notes || "" : "";
    $("cd").showModal();
  }
  $("cl-new").addEventListener("click", function () { openCl(null); });
  $("cd-x").addEventListener("click", function () { $("cd").close(); });
  $("cd-save").addEventListener("click", function () {
    var err = $("cd-err"), b = this; err.textContent = "";
    var row = { name: $("c-name").value.trim(), phone: $("c-phone").value.trim(), email: $("c-mail").value.trim(), source: $("c-src").value.trim(), notes: $("c-note").value.trim() };
    if (!row.name) { err.textContent = "Please write the name."; return; }
    b.disabled = true;
    var fail = function () { b.disabled = false; err.textContent = "Not saved. Please try again."; };
    var done = function (r) {
      b.disabled = false;
      if (r.error || !r.data || !r.data.length) { err.textContent = "Not saved. " + (r.error ? r.error.message : "No permission?"); return; }
      var id = cEd;
      $("cd").close();
      if (id) sb.from("bookings").update({ client_name: row.name }).eq("client_ref", id).then(function () { loadClients(); loadSessions(); }, function () { loadClients(); });
      else loadClients();
    };
    if (cEd) sb.from("clients").update(row).eq("id", cEd).select("id").then(done, fail);
    else sb.from("clients").insert(row).select("id").then(done, fail);
  });
  function delCl(c) {
    if (!window.confirm("Delete client “" + c.name + "”? Their sessions stay in the list, but are no longer linked to a client.")) return;
    sb.from("clients").delete().eq("id", c.id).select("id").then(function (r) {
      if (r.error || !r.data || !r.data.length) { $("cl-err").textContent = "Could not delete the client."; return; }
      loadClients(); loadSessions();
    }, function () { $("cl-err").textContent = "Could not delete the client."; });
  }

  /* ---- sessions list ---- */
  function drawSessions() {
    var q = $("se-q").value.trim().toLowerCase(), cf = $("se-cl").value, pf = $("se-pd").value, box = $("se-list"), n = 0, got = 0, owed = 0, nfb = 0; box.innerHTML = "";
    sessions.forEach(function (s) {
      var p = priv[s.id] || {};
      if (cf !== "all" && s.client_ref !== cf) return;
      if (pf === "paid" && !p.paid) return; if (pf === "unpaid" && p.paid) return; if (pf === "fb" && !s.client_feedback) return;
      if (q && ((s.client_name || "") + " " + (s.description || "")).toLowerCase().indexOf(q) < 0) return;
      n++; if (s.client_feedback) nfb++; if (p.price) { if (p.paid) got += Number(p.price); else owed += Number(p.price); }
      var row = document.createElement("div"); row.className = "row" + (fbNew(s) ? " new" : "");
      var d = document.createElement("div"); d.className = "t";
      var b = document.createElement("b"); if (fbNew(s)) b.appendChild(newTag("NEW FEEDBACK")); b.appendChild(document.createTextNode(s.session_date + "  " + s.client_name));
      var s1 = document.createElement("span"); s1.textContent = s.description || "(no description)";
      var s2 = document.createElement("span"); s2.textContent = (p.price ? eur(p.price) : "no price") + " · " + (p.paid ? "paid" + (p.method ? " " + p.method : "") : "unpaid") + (s.client_feedback ? " · client wrote feedback" : "") + (p.admin_note ? " · private note" : "");
      d.appendChild(b); d.appendChild(s1); d.appendChild(s2);
      if (s.client_feedback) { var s3 = document.createElement("span"); s3.style.cssText = "color:#000;white-space:pre-wrap;border-left:3px solid #000;padding-left:8px;margin-top:4px"; s3.textContent = "Client feedback: " + s.client_feedback; d.appendChild(s3); }
      row.appendChild(d);
      var bt = document.createElement("div"); bt.className = "b";
      bt.appendChild(btn("Edit", "qn alt sm", function () { openSe(s); }));
      bt.appendChild(btn("Delete", "qn alt sm", function () { delSe(s); }));
      row.appendChild(bt); box.appendChild(row);
      row.addEventListener("click", function () { markFb(s, row); });
    });
    $("se-count").textContent = "(" + n + " of " + sessions.length + ")";
    $("se-sum").textContent = "Paid " + eur(got) + " · Unpaid " + eur(owed) + (nfb ? " · With feedback " + nfb : "");
  }
  $("se-q").addEventListener("input", drawSessions); $("se-cl").addEventListener("change", drawSessions); $("se-pd").addEventListener("change", drawSessions);

  function openSe(s, clientId, pre) {
    pendingReq = pre ? pre.reqId : null;
    sEd = s ? s.id : 0; $("sd-err").textContent = ""; $("sd-h").textContent = s ? "Edit session" : "New session";
    var sel = $("s-cl"); sel.innerHTML = "";
    var o0 = document.createElement("option"); o0.value = ""; o0.textContent = "Choose a client…"; sel.appendChild(o0);
    clients.forEach(function (c) { var o = document.createElement("option"); o.value = c.id; o.textContent = c.name; sel.appendChild(o); });
    var p = s ? (priv[s.id] || {}) : {};
    sel.value = s ? (s.client_ref || "") : (clientId || (clients.length === 1 ? clients[0].id : ""));
    $("s-date").value = s ? s.session_date : today(); $("s-desc").value = s ? s.description || "" : "";
    $("s-pr").value = p.price != null ? p.price : ""; $("s-paid").checked = !!p.paid; $("s-me").value = p.method || ""; $("s-note").value = p.admin_note || "";
    $("s-fbk").hidden = !(s && s.client_feedback); $("s-fb").textContent = s && s.client_feedback ? s.client_feedback : "";
    if (pre) { $("s-date").value = pre.date || today(); $("s-note").value = pre.note || ""; }
    $("sd").showModal();
  }
  $("se-new").addEventListener("click", function () {
    if (!clients.length) { setTab("cl"); $("cl-err").textContent = "Add a client first, then add the session."; return; }
    openSe(null, $("se-cl").value !== "all" ? $("se-cl").value : null);
  });
  $("sd-x").addEventListener("click", function () { $("sd").close(); });
  $("sd-save").addEventListener("click", function () {
    var err = $("sd-err"), b = this; err.textContent = "";
    var c = clientById($("s-cl").value), date = $("s-date").value;
    if (!c) { err.textContent = "Please choose a client."; return; }
    if (!date) { err.textContent = "Please choose the date."; return; }
    var pr = $("s-pr").value.trim().replace(",", "."), price = null;
    if (pr !== "") { price = Number(pr); if (isNaN(price) || price < 0) { err.textContent = "Price must be a number, like 40"; return; } }
    var paid = $("s-paid").checked, me = $("s-me").value;
    if (paid && !me) { err.textContent = "Choose how it was paid (Cash, Bizum, Revolut or Other)."; return; }
    var main = { client_ref: c.id, client_id: c.user_id || null, client_name: c.name, session_date: date, description: $("s-desc").value.trim() };
    var pv = { price: price, paid: paid, method: me || null, admin_note: $("s-note").value.trim() || null };
    b.disabled = true;
    var fail = function (m) { b.disabled = false; err.textContent = "Not saved. " + (m || "Please try again."); };
    function savePriv(id) {
      sb.from("booking_private").update(pv).eq("booking_id", id).select("booking_id").then(function (r) {
        if (r.error) { fail(r.error.message); return; }
        if (r.data && r.data.length) { fin(); return; }
        var row = { booking_id: id }; for (var k in pv) row[k] = pv[k];
        sb.from("booking_private").insert(row).select("booking_id").then(function (r2) { if (r2.error) fail(r2.error.message); else fin(); }, function () { fail(); });
      }, function () { fail(); });
    }
    function fin() {
      b.disabled = false; var rid = pendingReq; $("sd").close(); loadSessions();
      if (rid) sb.from("booking_requests").update({ status: "done", client_ref: c.id }).eq("id", rid).then(function () { loadReq(); }, function () {});
    }
    if (sEd) {
      sb.from("bookings").update(main).eq("id", sEd).select("id").then(function (r) {
        if (r.error || !r.data || !r.data.length) { fail(r.error ? r.error.message : "No permission?"); return; }
        savePriv(sEd);
      }, function () { fail(); });
    } else {
      main.id = uid();
      sb.from("bookings").insert(main).select("id").then(function (r) {
        if (r.error || !r.data || !r.data.length) { fail(r.error ? r.error.message : "No permission?"); return; }
        savePriv(main.id);
      }, function () { fail(); });
    }
  });
  function delSe(s) {
    if (!window.confirm("Delete the session of " + s.client_name + " on " + s.session_date + " for good?")) return;
    sb.from("booking_private").delete().eq("booking_id", s.id).then(function () {
      sb.from("bookings").delete().eq("id", s.id).select("id").then(function (r) {
        if (r.error || !r.data || !r.data.length) { $("se-err").textContent = "Could not delete the session."; return; }
        loadSessions();
      }, function () { $("se-err").textContent = "Could not delete the session."; });
    }, function () { $("se-err").textContent = "Could not delete the session."; });
  }

  /* ================= edit by language + PDF ================= */
  var shown = [], TX = { en: [], es: [], pl: [] }, curL = "en";
  var LNAME = { en: "English texts", es: "Spanish texts", pl: "Polish texts" };
  var PLAB = {
    en: LAB,
    es: ["Título", "Pruébalo hoy (tarea corta)", "Descripción", "Consejo del panda", "Cuidado (aviso)", "Progresión", "Qué obtienes: día 1", "Qué obtienes: día 3", "Qué obtienes: semana", "Qué obtienes: mes", "Qué obtienes: para toda la vida"],
    pl: ["Tytuł", "Spróbuj dziś (krótkie zadanie)", "Opis", "Wskazówka pandy", "Uwaga (ostrzeżenie)", "Progresja", "Co zyskujesz: dzień 1", "Co zyskujesz: 3 dni", "Co zyskujesz: tydzień", "Co zyskujesz: miesiąc", "Co zyskujesz: na całe życie"]
  };
  var PNOTE = { en: "My notes", es: "Mis notas", pl: "Moje notatki" };
  function pad(a) { a = (a || []).slice(); while (a.length < 11) a.push(""); return a; }
  function storeLang() { for (var i = 0; i < 11; i++) TX[curL][i] = $("e" + i).value; }
  function loadLang() {
    for (var i = 0; i < 11; i++) $("e" + i).value = TX[curL][i] || "";
    $("f-sec").textContent = LNAME[curL];
    Array.prototype.forEach.call($("f-lang").querySelectorAll("button"), function (b) { b.className = "qn sm" + (b.getAttribute("data-l") === curL ? "" : " alt"); });
  }
  Array.prototype.forEach.call($("f-lang").querySelectorAll("button"), function (b) {
    b.addEventListener("click", function () { storeLang(); curL = b.getAttribute("data-l"); loadLang(); });
  });


  function same(a, b) { a = pad(a); b = pad(b); for (var i = 0; i < 11; i++) if (String(a[i]).trim() !== String(b[i]).trim()) return false; return true; }
  function untr(t) { return (same(t.es, t.en) ? " · ES not translated" : "") + (same(t.pl, t.en) ? " · PL not translated" : ""); }

  /* ---- real PDF download (one training per page) ---- */
  var fontCache = null;
  function b64(buf) { var s = "", u = new Uint8Array(buf), n = 0x8000; for (var i = 0; i < u.length; i += n) s += String.fromCharCode.apply(null, u.subarray(i, i + n)); return btoa(s); }
  function getFonts() {
    if (fontCache) return Promise.resolve(fontCache);
    var base = "https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/";
    return Promise.all(["DejaVuSans.ttf", "DejaVuSans-Bold.ttf"].map(function (f) {
      return fetch(base + f).then(function (r) { if (!r.ok) throw new Error("font"); return r.arrayBuffer(); });
    })).then(function (a) { fontCache = [b64(a[0]), b64(a[1])]; return fontCache; });
  }
  function buildPdf(JsPDF, regB64, boldB64, items, labs, note) {
    var doc = new JsPDF({ unit: "pt", format: "a4" });
    doc.addFileToVFS("DV.ttf", regB64); doc.addFont("DV.ttf", "DV", "normal");
    doc.addFileToVFS("DVB.ttf", boldB64); doc.addFont("DVB.ttf", "DV", "bold");
    var W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 54, TW = W - 2 * M, y;
    function put(text, size, bold, gray, gap) {
      doc.setFont("DV", bold ? "bold" : "normal"); doc.setFontSize(size); doc.setTextColor(gray, gray, gray);
      var lh = size * 1.4, lines = doc.splitTextToSize(String(text), TW);
      lines.forEach(function (ln) { if (y + lh > H - M) { doc.addPage(); y = M; } y += lh; doc.text(ln, M, y); });
      y += gap;
    }
    items.forEach(function (it, n) {
      if (n) doc.addPage();
      y = M - 6;
      put("#" + it.id + (it.hidden ? " (hidden)" : ""), 10, false, 110, 2);
      put(it.tx[0], 21, true, 0, 4);
      put(it.meta, 10, false, 110, 10);
      for (var i = 1; i < 11; i++) {
        if (!it.tx[i]) continue;
        put(labs[i].toUpperCase(), 8, true, 110, 1);
        put(it.tx[i], 12, false, 0, 9);
      }
      var bh = 150, by = H - M - bh;
      if (y < by - 8) {
        doc.setDrawColor(0); doc.setLineWidth(1.2); doc.roundedRect(M, by, TW, bh, 8, 8);
        doc.setFont("DV", "bold"); doc.setFontSize(8); doc.setTextColor(110, 110, 110); doc.text(note.toUpperCase(), M + 10, by + 16);
      }
    });
    return doc;
  }
  $("ad-pdf").addEventListener("click", function () {
    var b = this, L = $("ad-pdfl").value, err = $("ad-err"); err.textContent = "";
    if (!shown.length) { err.textContent = "Nothing to put in the PDF."; return; }
    if (!window.jspdf) { err.textContent = "Could not load the PDF tool. Reload the page."; return; }
    var label = b.textContent; b.disabled = true; b.textContent = "Making PDF…";
    var items = shown.map(function (t) {
      return { id: t.id, hidden: !t.active, tx: pad(t[L] && t[L].length ? t[L] : t.en), meta: t.category + " · " + t.difficulty + (t.hazard && t.hazard !== "none" ? " · hazard: " + t.hazard : "") };
    });
    getFonts().then(function (f) {
      var doc = buildPdf(window.jspdf.jsPDF, f[0], f[1], items, PLAB[L], PNOTE[L]);
      doc.save("Random-Trainer-trainings-" + L.toUpperCase() + ".pdf");
    }).then(function () { b.disabled = false; b.textContent = label; }, function (e) {
      b.disabled = false; b.textContent = label; err.textContent = "Could not make the PDF. Check your internet and try again."; console.warn(e);
    });
  });

  /* ================= overview + "new" markers ================= */
  var clk = [], accts = [];
  function newTag(t) { var x = document.createElement("span"); x.className = "tag"; x.textContent = t; return x; }
  function newClients() { return clients.filter(function (c) { return c.seen === false; }); }
  function fbNew(s) { return !!s.client_feedback && s.client_feedback !== s.fb_seen; }
  function newFb() { return sessions.filter(fbNew); }
  function dropTag(row) { row.classList.remove("new"); var t = row.querySelector(".tag"); if (t) t.parentNode.removeChild(t); }
  function markClient(c, row) {   /* a click on the client = seen */
    if (c.seen !== false) return;
    c.seen = true; dropTag(row); tabLabels();
    sb.from("clients").update({ seen: true }).eq("id", c.id).then(function (r) { if (r.error) console.warn("seen:", r.error.message); }, function () {});
  }
  function markFb(s, row) {
    if (!fbNew(s)) return;
    s.fb_seen = s.client_feedback; dropTag(row); tabLabels();
    sb.from("bookings").update({ fb_seen: s.client_feedback }).eq("id", s.id).then(function (r) { if (r.error) console.warn("seen:", r.error.message); }, function () {});
  }
  function tabLabels() {
    var nc = newClients().length, nf = newFb().length, nr = newCount(), na = accts.length, nrp = window.AD_NEW_REPORTS || 0, t = nc + nf + nr + na + nrp + (window.AD_NEW_IDEAS || 0);
    $("tb-cl").textContent = nc ? "Clients (" + nc + " new)" : "Clients";
    $("tb-se").textContent = nf ? "Sessions (" + nf + " new)" : "Sessions";
    $("tb-ov").textContent = t ? "Overview (" + t + " new)" : "Overview";
    drawAtt();
  }
  document.addEventListener("ad-ideas", function () { tabLabels(); });
  document.addEventListener("ad-reports", function () { tabLabels(); });   /* the Reports tab changed its number */
  function loadAccts() {
    sb.rpc("admin_accounts").then(function (r) {
      if (r.error) { console.warn("accounts:", r.error.message); $("ov-err").textContent = "Could not load new accounts. Was the step 5 SQL run?"; return; }
      accts = r.data || []; tabLabels();
    }, function () {});
  }
  function drawAtt() {
    var box = $("ov-att"); box.innerHTML = "";
    var items = [[newCount(), "new booking request", "rq"], [newClients().length, "new client", "cl"], [newFb().length, "new session feedback", "se"], [window.AD_NEW_REPORTS || 0, "new report", "rp"], [window.AD_NEW_IDEAS || 0, "new idea", "id"]], any = false;
    items.forEach(function (it) {
      if (!it[0]) return; any = true;
      var row = document.createElement("div"); row.className = "row";
      var d = document.createElement("div"); d.className = "t"; var b = document.createElement("b");
      b.textContent = it[0] + " " + it[1] + (it[0] > 1 && it[2] !== "se" ? "s" : ""); d.appendChild(b); row.appendChild(d);
      var bt = document.createElement("div"); bt.className = "b";
      bt.appendChild(btn("Open", "qn alt sm", function () { if (it[2] === "id") { $("tb-id").click(); return; } if (it[2] === "rp") { $("tb-rp").click(); return; } if (it[2] === "se") { $("se-pd").value = "fb"; $("se-cl").value = "all"; $("se-q").value = ""; drawSessions(); } setTab(it[2]); }));
      row.appendChild(bt); box.appendChild(row);
    });
    accts.forEach(function (a) {
      any = true;
      var row = document.createElement("div"); row.className = "row new";
      var d = document.createElement("div"); d.className = "t";
      var b = document.createElement("b"); b.appendChild(newTag("NEW ACCOUNT")); b.appendChild(document.createTextNode(a.email || "(no email)"));
      var s1 = document.createElement("span"); s1.textContent = [a.display_name, "joined " + String(a.created_at || "").slice(0, 10)].filter(Boolean).join(" · ");
      d.appendChild(b); d.appendChild(s1); row.appendChild(d);
      row.addEventListener("click", function () {   /* a click on the account = seen */
        sb.rpc("admin_mark_account_seen", { p_id: a.id }).then(function (r) {
          if (r.error || r.data !== true) { console.warn("seen:", r.error ? r.error.message : "no permission"); return; }
          accts = accts.filter(function (x) { return x.id !== a.id; }); tabLabels();
        }, function () {});
      });
      box.appendChild(row);
    });
    if (!any) { var p = document.createElement("p"); p.className = "sum"; p.textContent = "Nothing new."; box.appendChild(p); }
  }

  /* income per month + unpaid list (data comes from sessions + priv, loaded in loadSessions) */
  function drawIncome() {
    var box = $("ov-inc"), ub = $("ov-unp"); box.innerHTML = ""; ub.innerHTML = "";
    var MN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], by = {}, np = 0, owed = 0, list = [], first = null, last = today().slice(0, 7);
    sessions.forEach(function (s) {
      var k = String(s.session_date).slice(0, 7), o = by[k] || (by[k] = { n: 0, got: 0, owed: 0, me: {} }), p = priv[s.id] || {}, pr = Number(p.price) || 0;
      o.n++; if (!first || k < first) first = k; if (k > last) last = k;
      if (pr > 0) { if (p.paid) { o.got += pr; var m = p.method || "Other"; o.me[m] = (o.me[m] || 0) + pr; } else o.owed += pr; } else np++;
      if (!p.paid) { list.push(s); owed += pr; }
    });
    function p(t) { var e = document.createElement("p"); e.className = "sum"; e.textContent = t; return e; }
    if (!first) { box.appendChild(p("No sessions yet.")); ub.appendChild(p("No unpaid sessions.")); $("ov-unc").textContent = ""; return; }
    var rows = [], y = Number(first.slice(0, 4)), mo = Number(first.slice(5, 7)), tn = 0, tg = 0, to = 0;
    for (;;) {
      var k = y + "-" + ("0" + mo).slice(-2), o = by[k] || { n: 0, got: 0, owed: 0, me: {} };
      rows.push([MN[mo - 1] + " " + y, o.n, eur(o.got), o.owed ? eur(o.owed) : "–"]); tn += o.n; tg += o.got; to += o.owed;
      if (k >= last) break; mo++; if (mo > 12) { mo = 1; y++; }
    }
    rows.reverse(); rows.push(["Total", tn, eur(tg), to ? eur(to) : "–"]);
    var tb = document.createElement("table"); tb.className = "ov"; tb.innerHTML = "<tr><th>Month</th><th>Sessions</th><th>Paid</th><th>Unpaid</th></tr>";
    rows.forEach(function (r, i) {
      var tr = document.createElement("tr"); if (i === rows.length - 1) tr.style.fontWeight = "600";
      r.forEach(function (v) { var td = document.createElement("td"); td.textContent = v; tr.appendChild(td); }); tb.appendChild(tr);
    });
    box.appendChild(tb);
    var cur = by[today().slice(0, 7)], parts = [];
    if (cur) METHODS.forEach(function (m) { if (cur.me[m]) parts.push(m + " " + eur(cur.me[m])); });
    if (parts.length) box.appendChild(p("This month by method: " + parts.join(" · ")));
    if (np) box.appendChild(p(np + " session" + (np === 1 ? " has" : "s have") + " no price and " + (np === 1 ? "is" : "are") + " not in the money columns."));
    list.sort(function (a, b) { return String(a.session_date) < String(b.session_date) ? -1 : 1; });
    $("ov-unc").textContent = list.length ? "(" + list.length + ") · owed " + eur(owed) : "";
    if (!list.length) { ub.appendChild(p("No unpaid sessions.")); return; }
    list.forEach(function (s) {
      var pr = Number((priv[s.id] || {}).price) || 0, row = document.createElement("div"); row.className = "row";
      var d = document.createElement("div"), b = document.createElement("b"), sp = document.createElement("span"); d.className = "t";
      b.textContent = String(s.session_date).slice(0, 10) + "  " + s.client_name; sp.textContent = pr ? eur(pr) : "no price";
      d.appendChild(b); d.appendChild(sp); row.appendChild(d);
      var bt = document.createElement("div"); bt.className = "b"; bt.appendChild(btn("Open", "qn alt sm", function () { openSe(s); })); row.appendChild(bt); ub.appendChild(row);
    });
  }

  /* who did which training today (admin_today(): day, display_name, contact, training, created_at, user_id; step17-admin-details.sql) */
  var todayList = [];
  function loadToday() {
    function ok(list) { todayList = list || []; drawToday(); }
    function fail() { $("ov-tdc").textContent = ""; $("ov-td").textContent = ""; var e = document.createElement("p"); e.className = "sum"; e.textContent = "Could not load today's activity."; $("ov-td").appendChild(e); }
    sb.rpc("admin_today").then(function (r) {
      if (!r.error) { ok(r.data); return; }
      console.warn("admin_today:", r.error.message, "(using the old view; run step17-admin-details.sql)");
      sb.from("today_activity").select("display_name,contact,training,created_at").order("created_at", { ascending: true }).then(function (o) {
        if (o.error) { console.warn("today:", o.error.message); fail(); return; }
        ok(o.data);
      }, fail);
    }, fail);
  }
  function drawToday() {
    var box = $("ov-td"); box.innerHTML = "";
    function note(t) { var e = document.createElement("p"); e.className = "sum"; e.textContent = t; box.appendChild(e); }
    var list = todayList; $("ov-tdc").textContent = list.length ? "(" + list.length + ")" : "";
    if (!list.length) { note("Nobody has done a training today yet."); return; }
    list.forEach(function (x) {
      var d = new Date(String(x.created_at).replace(" ", "T").replace(/(\.\d{3})\d*/, "$1").replace(/([+-]\d\d)$/, "$1:00")), tm = isNaN(d.getTime()) ? "" : ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
      var c = String(x.contact || "").trim(), mail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c), wa = waOf(c), u = x.user_id ? profs[x.user_id] : null;
      var row = document.createElement("div"), t = document.createElement("div"), b = document.createElement("b"), sp = document.createElement("span"), bt = document.createElement("div");
      row.className = "row"; t.className = "t"; bt.className = "b";
      b.textContent = (tm ? tm + "  " : "") + (x.display_name || "Someone"); sp.textContent = "did \u201C" + (x.training || "a training") + "\u201D" + (c ? " · " + c : "");
      t.appendChild(b); t.appendChild(sp);
      addMore(t, u, !!(u && (samePhone(u.phone, c) || !u.phone)) , "");
      row.appendChild(t);
      function link(label, href) { var a = document.createElement("a"); a.className = "qn alt sm"; a.textContent = label; a.href = href; a.target = "_blank"; a.rel = "noopener"; bt.appendChild(a); }
      if (!wa && u) wa = waOf(u.phone);   /* contact is an email or empty: use the phone from My details */
      if (wa) link("WhatsApp", "https://wa.me/" + wa);
      if (mail) link("Email", "mailto:" + c);
      if (bt.children.length) row.appendChild(bt);
      box.appendChild(row);
    });
  }
  function loadClicks() {
    sb.from("click_days").select("day,kind,n").then(function (r) {
      if (r.error) { console.warn("clicks:", r.error.message); $("ov-err").textContent = "Could not load clicks. Was the step 5 SQL run?"; return; }
      $("ov-err").textContent = ""; clk = r.data || []; drawClicks();
    }, function () { $("ov-err").textContent = "Could not load clicks."; });
  }
  function ymd(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function drawClicks() {
    var by = {};
    clk.forEach(function (x) { var k = String(x.day).slice(0, 10), o = by[k] || (by[k] = { b: 0, r: 0 }); o[x.kind === "book_click" ? "b" : "r"] += Number(x.n); });
    var now = new Date(), days = [], i;
    for (i = 29; i >= 0; i--) { var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i); days.push(ymd(d)); }
    function sum(keys, f) { var t = 0; keys.forEach(function (k) { if (by[k]) t += by[k][f]; }); return t; }
    var month = ymd(now).slice(0, 7), mk = Object.keys(by).filter(function (k) { return k.slice(0, 7) === month; });
    var box = $("ov-clk"); box.innerHTML = "";
    var tb = document.createElement("table"); tb.className = "ov";
    tb.innerHTML = "<tr><th></th><th>Today</th><th>7 days</th><th>This month</th></tr>";
    [["Book now", "b"], ["Random training", "r"]].forEach(function (x) {
      var tr = document.createElement("tr"), vals = [x[0], sum(days.slice(-1), x[1]), sum(days.slice(-7), x[1]), sum(mk, x[1])];
      vals.forEach(function (v) { var td = document.createElement("td"); td.textContent = v; tr.appendChild(td); }); tb.appendChild(tr);
    });
    box.appendChild(tb);
    var per = [], mode = $("ov-gr").value;
    if (mode === "m") {
      for (i = 11; i >= 0; i--) {
        var m = new Date(now.getFullYear(), now.getMonth() - i, 1), key = ymd(m).slice(0, 7), ks = Object.keys(by).filter(function (k) { return k.slice(0, 7) === key; });
        per.push({ l: key, b: sum(ks, "b"), r: sum(ks, "r") });
      }
    } else days.forEach(function (k) { per.push({ l: k.slice(5), b: sum([k], "b"), r: sum([k], "r") }); });
    drawChart(per);
  }
  function svgEl(n, a) { var e = document.createElementNS("http://www.w3.org/2000/svg", n); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function drawChart(per) {
    var W = 360, H = 190, L = 30, B = 22, T = 10, iw = W - L, ih = H - B - T, max = 1;
    per.forEach(function (p) { max = Math.max(max, p.b, p.r); });
    var box = $("ov-chart"); box.innerHTML = "";
    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Clicks per " + ($("ov-gr").value === "m" ? "month" : "day") });
    var gw = iw / per.length, bw = Math.max(2, gw * 0.38);
    svg.appendChild(svgEl("line", { x1: L, y1: T + ih, x2: W, y2: T + ih, stroke: "currentColor", "stroke-width": 1 }));
    [[0, T + ih], [max, T]].forEach(function (y) { var t = svgEl("text", { x: L - 4, y: y[1] + 3, "text-anchor": "end", "font-size": 10, fill: "currentColor" }); t.textContent = y[0]; svg.appendChild(t); });
    per.forEach(function (p, i) {
      var x0 = L + i * gw + gw * 0.1, g = svgEl("g", {});
      var t = svgEl("title", {}); t.textContent = p.l + ": Book now " + p.b + ", Random training " + p.r; g.appendChild(t);
      var hb = p.b / max * ih, hr = p.r / max * ih;
      g.appendChild(svgEl("rect", { x: x0, y: T + ih - hb, width: bw, height: hb, style: "fill:var(--ink)" }));
      g.appendChild(svgEl("rect", { x: x0 + bw + 1, y: T + ih - hr, width: bw, height: hr, style: "fill:var(--bg);stroke:var(--ink);stroke-width:1.5" }));
      svg.appendChild(g);
    });
    [0, Math.floor((per.length - 1) / 2), per.length - 1].forEach(function (i, k) {
      var t = svgEl("text", { x: L + i * gw + gw / 2, y: H - 6, "text-anchor": k === 0 ? "start" : k === 2 ? "end" : "middle", "font-size": 10, fill: "currentColor" }); t.textContent = per[i].l; svg.appendChild(t);
    });
    box.appendChild(svg);
  }
  $("ov-gr").addEventListener("change", drawClicks);
  $("ov-refresh").addEventListener("click", function () { load(); loadClients(); loadSessions(); loadReq(); loadAccts(); loadClicks(); loadToday(); loadProfs(); });

  function drawTr() {
    var box = $("ov-tr"); box.innerHTML = "";
    var rows = list.map(function (t) { var x = stats[t.id] || {}; return { t: t, sh: x.shown || 0, ac: x.accepted || 0, sk: x.skipped || 0 }; });
    var tot = { sh: 0, ac: 0, sk: 0 }; rows.forEach(function (r) { tot.sh += r.sh; tot.ac += r.ac; tot.sk += r.sk; });
    var p0 = document.createElement("p"); p0.className = "sum"; box.appendChild(p0);
    if (!tot.sh && !tot.ac && !tot.sk) { p0.textContent = "No data yet. It fills up as people roll trainings on the site."; return; }
    p0.textContent = "All time: shown " + tot.sh + " · accepted " + tot.ac + " · skipped " + tot.sk;
    function top(title, f, word) {
      var h = document.createElement("p"); h.className = "sec"; h.style.marginTop = "6px"; h.textContent = title; box.appendChild(h);
      var arr = rows.filter(function (r) { return r[f] > 0; }).sort(function (a, b) { return b[f] - a[f]; }).slice(0, 5);
      if (!arr.length) { var n = document.createElement("p"); n.className = "sum"; n.textContent = "None yet."; box.appendChild(n); return; }
      var ol = document.createElement("ol"); ol.className = "top";
      arr.forEach(function (r) { var li = document.createElement("li"); li.textContent = ((r.t.en && r.t.en[0]) || "(no title)") + " · " + r[f] + " " + word + " · shown " + r.sh; ol.appendChild(li); });
      box.appendChild(ol);
    }
    top("Most accepted", "ac", "accepted"); top("Most skipped", "sk", "skipped");
  }

  /* ================= booking requests ================= */
  var reqs = [], pendingReq = null, firstReq = true, cLoaded = false;
  function digits(x) { return String(x || "").replace(/\D/g, ""); }
  function newCount() { markCal(); return reqs.filter(function (x) { return x.status === "new"; }).length; }
  function badge() { var n = newCount(); $("tb-rq").textContent = n ? "Requests (" + n + " new)" : "Requests"; document.title = (n ? "(" + n + ") " : "") + "Admin – Random Trainer"; tabLabels(); }
  function loadReq() {
    sb.from("booking_requests").select("*").order("created_at", { ascending: false }).then(function (r) {
      if (r.error) { $("rq-err").textContent = "Could not load requests. Was the SQL for requests run?"; console.warn(r.error.message); return; }
      var rows = r.data || [];
      function fin(cal) {
        $("rq-err").textContent = cal.error ? "Could not load calendar bookings." : "";
        reqs = rows.concat((cal.data || []).map(calReq)).sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
        drawReq(); badge(); firstReq = false;
      }
      sb.from("cal_bookings").select("*").gte("day", today()).then(fin, function () { fin({ error: true }); });
    }, function () { $("rq-err").textContent = "Could not load requests."; });
  }
  function calReq(k) {
    return { cal: true, id: k.id, name: k.name, contact: k.contact, created_at: k.created_at, pref_date: k.day, seen: k.seen,
      time: k.hours[0] + ":00–" + (k.hours[k.hours.length - 1] + 1) + ":00" };
  }
  /* a calendar booking is done when that client has a session on that day */
  function markCal() {
    reqs.forEach(function (q) {
      if (!q.cal) return;
      var c = cLoaded ? matchClient(q) : null;
      var done = c && sessions.some(function (s) { return s.client_ref === c.id && s.session_date === q.pref_date; });
      q.status = done ? "done" : q.seen ? "seen" : "new";
    });
  }
  document.addEventListener("ad-cal", loadReq);
  function matchClient(q) {
    var nm = (q.name || "").trim().toLowerCase(), ct = (q.contact || "").trim().toLowerCase(), cd = digits(ct).slice(-9);
    for (var i = 0; i < clients.length; i++) {
      var c = clients[i];
      if ((c.name || "").trim().toLowerCase() === nm) return c;
      if (ct && c.email && c.email.trim().toLowerCase() === ct) return c;
      if (cd.length >= 7 && digits(c.phone).slice(-9) === cd) return c;
    }
    return null;
  }
  function reqSummary(q) {
    if (q.cal) return "Calendar booking " + q.time + "\nContact: " + q.contact;
    var l = ["Booking request (" + (q.via || "?") + ")"];
    if (q.likes) l.push("Likes: " + q.likes);
    if (q.kind) l.push("Training: " + q.kind);
    if (q.inform) l.push("Tell me: " + q.inform);
    if (q.part || q.pref_time) l.push("Time: " + [q.part, q.pref_time].filter(Boolean).join(", "));
    if (q.duration) l.push("Duration: " + q.duration);
    if (q.budget_min != null || q.budget_max != null) l.push("Budget: €" + (q.budget_min != null ? q.budget_min : "?") + " – €" + (q.budget_max != null ? q.budget_max : "?"));
    if (q.contact) l.push("Contact: " + q.contact);
    if (q.extra) l.push("Extra: " + q.extra);
    return l.join("\n");
  }
  var rqSel = null; /* null = not selecting, otherwise {id: true} */
  function dayTitle(d) {
    var t = new Date(today() + "T12:00:00"), x = new Date(d + "T12:00:00"), diff = Math.round((x - t) / 864e5);
    var s = x.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: x.getFullYear() === t.getFullYear() ? undefined : "numeric" });
    return (diff === 0 ? "Today · " : diff === 1 ? "Tomorrow · " : "") + s;
  }
  function trDay(q) { return /^\d{4}-\d\d-\d\d$/.test(q.pref_date || "") ? q.pref_date : ""; }
  /* order: today and later, then no date, then past (newest first) */
  function byDay(a, b) {
    var t = today(), x = trDay(a), y = trDay(b), g = function (d) { return !d ? 1 : d >= t ? 0 : 2; };
    if (g(x) !== g(y)) return g(x) - g(y);
    if (x !== y) return g(x) === 2 ? y.localeCompare(x) : x.localeCompare(y);
    var h = function (q) { return String(q.time || q.pref_time || "99").padStart(q.time ? 11 : 5, "0"); };
    return h(a).localeCompare(h(b));
  }
  /* bottom bar used here and in the Calendar tab */
  window.AD_BAR = function (items) {
    var bar = document.createElement("div"); bar.className = "selbar";
    items.forEach(function (x) { var k = btn(x[0], "qn alt sm", x[1]); k.disabled = !!x[2]; bar.appendChild(k); });
    return bar;
  };
  function drawReq() {
    var f = $("rq-st").value, box = $("rq-list"), n = 0; box.innerHTML = ""; markCal();
    var last = null, shown = [];
    $("rq-sel").textContent = rqSel ? "Done selecting" : "Select";
    reqs.slice().sort(byDay).forEach(function (q) {
      if (f === "open" && q.status === "done") return; if (f === "new" && q.status !== "new") return; if (f === "done" && q.status !== "done") return;
      n++; shown.push(q);
      var day = trDay(q);
      if (day !== last) { last = day; var h3 = document.createElement("h3"); h3.textContent = day ? dayTitle(day) + (day < today() ? " (past)" : "") : "No date"; box.appendChild(h3); }
      var m = cLoaded ? matchClient(q) : null, isNew = q.status === "new";
      var row = document.createElement("div"); row.className = "row" + (isNew ? " new" : "");
      var d = document.createElement("div"); d.className = "t";
      var b = document.createElement("b");
      if (isNew) { var t1 = document.createElement("i"); t1.className = "tag"; t1.style.fontStyle = "normal"; t1.textContent = "NEW"; b.appendChild(t1); }
      if (cLoaded && !m && q.status !== "done") { var t2 = document.createElement("i"); t2.className = "tag cl"; t2.style.fontStyle = "normal"; t2.textContent = "NEW CLIENT"; b.appendChild(t2); }
      var when = q.cal ? q.time : [q.part, q.pref_time ? "~" + q.pref_time : "", day ? "" : q.pref_date].filter(Boolean).join(" ");
      b.appendChild(document.createTextNode((when ? when + " · " : "") + q.name + (q.cal ? " · Calendar booking" : "")));
      d.appendChild(b);
      function line(txt) { if (!txt) return; var s = document.createElement("span"); s.textContent = txt; d.appendChild(s); }
      line(q.likes ? "Likes: " + q.likes : "");
      line([q.kind, q.inform ? "tell me: " + q.inform : "", q.duration, (q.budget_min != null || q.budget_max != null) ? "budget €" + (q.budget_min != null ? q.budget_min : "?") + "–€" + (q.budget_max != null ? q.budget_max : "?") : ""].filter(Boolean).join(" · "));
      line(q.contact ? "Contact: " + q.contact : "");
      line(q.extra ? "Extra: " + q.extra : "");
      line((q.cal ? "Booked " : "Received ") + new Date(q.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) + (q.cal ? "" : " via " + (q.via || "?")) + (m ? " · existing client: " + m.name : "") + (q.status === "done" ? " · done" : ""));
      row.appendChild(d);
      var bt = document.createElement("div"); bt.className = "b";
      if (q.status !== "done") bt.appendChild(btn(m ? "Create session" : "Create client + session", "qn sm", function () { startFromReq(q); }));
      if (isNew) bt.appendChild(btn("Mark seen", "qn alt sm", function () { setReq(q, "seen"); }));
      bt.appendChild(btn(q.cal ? "Cancel booking" : "Delete", "qn alt sm", function () { delReq(q); }));
      if (rqSel) {
        var cb = document.createElement("input"); cb.type = "checkbox"; cb.className = "pick"; cb.checked = !!rqSel[q.id]; cb.setAttribute("aria-label", "Select " + q.name);
        row.insertBefore(cb, d);
        row.onclick = function (e) { if (e.target !== cb) cb.checked = !cb.checked; if (cb.checked) rqSel[q.id] = true; else delete rqSel[q.id]; drawReq(); };
      } else row.appendChild(bt);
      box.appendChild(row);
    });
    if (rqSel) {
      var picked = shown.filter(function (q) { return rqSel[q.id]; }), fresh = picked.filter(function (q) { return q.status === "new"; });
      box.appendChild(window.AD_BAR([
        ["Select all", function () { shown.forEach(function (q) { rqSel[q.id] = true; }); drawReq(); }],
        ["Mark seen (" + fresh.length + ")", function () { bulkSeen(fresh); }, !fresh.length],
        ["Delete (" + picked.length + ")", function () { bulkDel(picked); }, !picked.length],
        ["Cancel", function () { rqSel = null; drawReq(); }]
      ]));
    }
    $("rq-count").textContent = "(" + n + " of " + reqs.length + ")";
  }
  $("rq-st").addEventListener("change", drawReq); $("rq-ref").addEventListener("click", loadReq);
  function setReq(q, st) {
    sb.from(q.cal ? "cal_bookings" : "booking_requests").update(q.cal ? { seen: true } : { status: st }).eq("id", q.id).select("id").then(function (r) {
      if (r.error || !r.data || !r.data.length) { $("rq-err").textContent = "Could not change it."; return; }
      q.status = st; q.seen = true; drawReq(); badge();
    }, function () { $("rq-err").textContent = "Could not change it."; });
  }
  function delReq(q) {
    if (!window.confirm(q.cal ? "Cancel the booking of " + q.name + "?" : "Delete the request of " + q.name + " for good?")) return;
    sb.from(q.cal ? "cal_bookings" : "booking_requests").delete().eq("id", q.id).select("id").then(function (r) {
      if (r.error || !r.data || !r.data.length) { $("rq-err").textContent = "Could not delete it."; return; }
      reqs = reqs.filter(function (x) { return x.id !== q.id; }); drawReq(); badge();
    }, function () { $("rq-err").textContent = "Could not delete it."; });
  }
  function bulk(list, run, fail) {
    var jobs = [true, false].map(function (cal) {
      var ids = list.filter(function (q) { return !!q.cal === cal; }).map(function (q) { return q.id; });
      return ids.length ? run(cal, sb.from(cal ? "cal_bookings" : "booking_requests"), ids).then(function (r) { return !r.error && r.data && r.data.length === ids.length; }) : true;
    });
    Promise.all(jobs).then(end, function () { end([false]); });
    function end(ok) { rqSel = null; loadReq(); if (ok.indexOf(false) > -1) window.alert(fail); }
  }
  function bulkSeen(list) {
    bulk(list, function (cal, t, ids) { return t.update(cal ? { seen: true } : { status: "seen" }).in("id", ids).select("id"); }, "Some could not be marked. Check the list.");
  }
  function bulkDel(list) {
    var c = list.filter(function (q) { return q.cal; }).length;
    if (!window.confirm("Delete " + list.length + " for good?" + (c ? " " + c + " of them are calendar bookings and will be cancelled." : ""))) return;
    bulk(list, function (cal, t, ids) { return t.delete().in("id", ids).select("id"); }, "Some could not be deleted. Check the list.");
  }
  $("rq-sel").addEventListener("click", function () { rqSel = rqSel ? null : {}; drawReq(); });
  function startFromReq(q) {
    var c = matchClient(q), pre = { date: q.pref_date, note: reqSummary(q), reqId: q.cal ? null : q.id };
    if (c) { openSe(null, c.id, pre); return; }
    var ct = (q.contact || "").trim(), mail = ct.indexOf("@") > 0;
    sb.from("clients").insert({ name: q.name, phone: ct && !mail ? ct : "", email: mail ? ct : "", source: "Website", notes: "" }).select("id,name,phone,email,source,notes,user_id,seen").then(function (r) {
      if (r.error || !r.data || !r.data.length) { $("rq-err").textContent = "Could not create the client."; return; }
      clients.push(r.data[0]); drawClients(); fillClientFilter(); drawReq(); openSe(null, r.data[0].id, pre);
    }, function () { $("rq-err").textContent = "Could not create the client."; });
  }
  $("sd").addEventListener("close", function () { pendingReq = null; });
})();
