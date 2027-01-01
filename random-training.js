/* Free random training: roll, accept, track, share. Data comes from Supabase (if reachable) or from the list built into this page. */
(function () {
  var dlg = document.getElementById("rt");
  var rollBtn = document.getElementById("rtroll");
  if (!dlg || typeof dlg.showModal !== "function") {
    var s = document.querySelector(".free"); if (s) s.hidden = true;
    return;
  }
  var $ = function (i) { return document.getElementById(i); };
  var on = function (i, ev, fn) { var e = $(i); if (e) e.addEventListener(ev, fn); };
  var SB_URL = "https://aomgjisxqfnhmuhvgcrf.supabase.co";
  var SB_KEY = "sb_publishable_IZa8yZl1T15_Qg1GQ3show_e1H21x-u";   /* publishable key: safe to be public */
  var LOG_URL = "";     /* paste your Apps Script web app URL here to log progress in a Google Sheet */
  document.documentElement.setAttribute("data-rtlog", LOG_URL ? "1" : "0");
  /* anonymous counters for the admin: button name and training number only, nothing about the person */
  function track(kind, id) {
    if (!(SB_URL && SB_KEY && window.fetch)) return;
    try {
      var body = { kind: kind, training_id: id || null };
      try { var s = sessionStorage.getItem("rt_src"), r = sessionStorage.getItem("rt_ref"); if (s) body.src = s; if (r) body.ref = r; } catch (y) {}   /* where the visit came from (marketing.js) */
      fetch(SB_URL + "/rest/v1/site_events", { method: "POST", keepalive: true,
        headers: { apikey: SB_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify(body) }).catch(function () {});
    } catch (x) {}
  }
  window.RT_TRACK = track;
  var TR = (window.RT_DATA || []).slice();
  var POOL = TR.slice();
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cur = null, last = -1, act = -1, view = "roll", timer = null, msg = "", flt = "all";
  var gmode = "bar", amtDay = "", amtNew = false, amtE = null;   /* graph type; the amount window (day, new check-in or change, training) */
  var state = { list: [], pl: {}, name: "", contact: "", loaded: false, err: false };   /* progress lives in the account (Supabase) */

  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }
  function today() { return ymd(new Date()); }
  function addDays(s, n) { var d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return ymd(d); }
  function lg() { return document.documentElement.lang || "en"; }
  function tx(t) { return t[lg()] || t.en; }
  function byId(id) { for (var i = 0; i < TR.length; i++) if (TR[i].id === id) return TR[i]; return null; }
  function fin(e) { return e.total > 0 && e.done.length >= e.total; }
  /* points and streak come from points_log (one row per training per day); deleting a training does not touch them */
  function pts() { var n = 0; Object.keys(state.pl).forEach(function (k) { n += state.pl[k]; }); return n; }
  function addPoint(e, td) {   /* saves 10 points for this training on this day; the promise gives true when it worked */
    var c = sb(), id = uid(), k = td + "|" + e.id;
    if (state.pl[k]) return Promise.resolve(true);
    if (!c || !id) return Promise.resolve(false);
    return c.from("points_log").insert({ user_id: id, day: td, training_id: e.id, points: 10 }).then(function (r) {
      if (r.error && r.error.code !== "23505") return false;   /* 23505 = this day and training were already counted */
      state.pl[k] = 10; return true;
    }, function () { return false; });
  }
  /* ---- belts (like Taekwondo WTF): from the total Panda points, they never go down ---- */
  var BELTS = [
    { min: 0, col: "#ffffff", n: { en: "White belt", es: "Cintur\u00f3n blanco", pl: "Bia\u0142y pas" } },
    { min: 500, col: "#f5c400", n: { en: "Yellow belt", es: "Cintur\u00f3n amarillo", pl: "\u017b\u00f3\u0142ty pas" } },
    { min: 1500, col: "#1a8f3c", n: { en: "Green belt", es: "Cintur\u00f3n verde", pl: "Zielony pas" } },
    { min: 3000, col: "#1f5fd1", n: { en: "Blue belt", es: "Cintur\u00f3n azul", pl: "Niebieski pas" } },
    { min: 5000, col: "#d62828", n: { en: "Red belt", es: "Cintur\u00f3n rojo", pl: "Czerwony pas" } },
    { min: 7800, col: "#000000", n: { en: "Black belt", es: "Cintur\u00f3n negro", pl: "Czarny pas" } }
  ];
  var BT = {
    en: { lbl: "Belt", to: "{p} / {n} points to {b}", top: "Black belt. Master!", up: "New belt: {b}! Well done, Panda!" },
    es: { lbl: "Cintur\u00f3n", to: "{p} / {n} puntos para {b}", top: "Cintur\u00f3n negro. \u00a1Maestro!", up: "\u00a1Nuevo cintur\u00f3n: {b}! \u00a1Bien hecho, Panda!" },
    pl: { lbl: "Pas", to: "{p} / {n} pkt do: {b}", top: "Czarny pas. Mistrz!", up: "Nowy pas: {b}! Brawo, Panda!" }
  };
  function B(k) { return (BT[lg()] || BT.en)[k]; }
  function beltIdx(p) { var k = 0; BELTS.forEach(function (b, i) { if (p >= b.min) k = i; }); return k; }
  function beltName(i) { return BELTS[i].n[lg()] || BELTS[i].n.en; }
  function beltUp(b0) {   /* text for a new belt reached since b0, or empty */
    var b1 = beltIdx(pts()); return b1 > b0 ? B("up").replace("{b}", beltName(b1)) : "";
  }
  function drawBelt() {   /* the belt box in the profile, under the three numbers */
    var bx = $("rm-belt"); if (!bx) return;
    var p = pts(), i = beltIdx(p), nx = BELTS[i + 1];
    bx.hidden = false; bx.innerHTML = "";
    var band = el("span", "bband"); band.style.setProperty("--bc", BELTS[i].col); band.setAttribute("data-k", i); bx.appendChild(band);
    var info = el("div", "binfo");
    info.appendChild(el("span", "lbl", B("lbl"))); info.appendChild(el("b", "", beltName(i)));
    if (nx) {
      var span = nx.min - BELTS[i].min, got = p - BELTS[i].min;
      var tr = el("span", "mbar"), f = el("b"); f.style.width = Math.max(0, Math.min(100, Math.round(got / span * 100))) + "%"; tr.appendChild(f); info.appendChild(tr);
      info.appendChild(el("span", "mbl", B("to").replace("{p}", p).replace("{n}", nx.min).replace("{b}", beltName(i + 1))));
    } else info.appendChild(el("span", "mbl", B("top")));
    bx.appendChild(info);
  }
  function streak() {
    var set = {}; Object.keys(state.pl).forEach(function (k) { set[k.split("|")[0]] = 1; });
    var d = today(); if (!set[d]) d = addDays(d, -1);
    var n = 0; while (set[d]) { n++; d = addDays(d, -1); } return n;
  }
  function badge() { var b = $("rtbdg"); if (!b) return; b.hidden = !state.list.length && !pts(); b.textContent = pts() + " " + T("rt_pts"); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* ---- Google Sheet as database ---- */
  function parseCSV(text) {
    var rows = [], row = [], f = "", q = false, i, c;
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ",") { row.push(f); f = ""; }
      else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; }
      else if (c !== "\r") f += c;
    }
    if (f.length || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  function fromSheet(rows) {
    var h = rows[0].map(function (x) { return x.trim(); }), out = [];
    function col(n) { return h.indexOf(n); }
    var keys = ["title", "try", "desc", "tip", "warning", "progression", "gain_1d", "gain_3d", "gain_1w", "gain_1m", "gain_long"];
    for (var r = 1; r < rows.length; r++) {
      var x = rows[r], g = function (n) { var k = col(n); return k < 0 ? "" : (x[k] || "").trim(); };
      var id = parseInt(g("id"), 10);
      if (!id || g("active").toLowerCase() !== "yes") continue;
      var t = { id: id, c: g("category"), d: g("difficulty"), h: g("hazard") || "none", v: g("video_url"), x: [] };
      g("extend").split(";").forEach(function (v) { v = v.trim(); if (v === "life") t.x.push("life"); else if (+v) t.x.push(+v); });
      ["en", "es", "pl"].forEach(function (l) { t[l] = keys.map(function (k) { return g(l + "_" + k); }); });
      if (!t.en[0]) continue;
      out.push(t);
    }
    return out;
  }
  /* ---- Supabase as database: if it cannot be reached, the built-in 100 trainings stay in use ---- */
  var KEYS = ["title", "try", "desc", "tip", "warning", "progression", "gain_1d", "gain_3d", "gain_1w", "gain_1m", "gain_long"];
  function texts(v) {
    if (typeof v === "string") { try { v = JSON.parse(v); } catch (e) { return []; } }
    if (Array.isArray(v)) return KEYS.map(function (k, i) { return v[i] == null ? "" : String(v[i]); });
    if (v && typeof v === "object") return KEYS.map(function (k) { return v[k] == null ? "" : String(v[k]); });
    return [];
  }
  function fromDb(rows) {
    var out = [];
    rows.forEach(function (r) {
      var t = { id: r.id, c: r.category || "", d: r.difficulty || "", h: r.hazard || "none", v: r.video_url || "", x: [] };
      String(r.extend || "").split(/[;,\s]+/).forEach(function (v) { if (v === "life") t.x.push("life"); else if (+v) t.x.push(+v); });
      ["en", "es", "pl"].forEach(function (l) { t[l] = texts(r[l]); });
      if (t.en[0]) out.push(t);
    });
    return out;
  }
  var trReady = Promise.resolve();   /* resolves when the training list (database or built-in) is final */
  if (SB_URL && SB_KEY && window.fetch) {
    var ctl = window.AbortController ? new AbortController() : null;
    var tmo = setTimeout(function () { if (ctl) ctl.abort(); }, 8000);
    trReady = fetch(SB_URL + "/rest/v1/trainings?select=id,category,difficulty,hazard,extend,video_url,en,es,pl&active=eq.true&order=id", {
      headers: { apikey: SB_KEY }, signal: ctl ? ctl.signal : undefined
    }).then(function (r) { return r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status)); }).then(function (rows) {
      clearTimeout(tmo);
      var list = fromDb(rows);
      if (list.length) { TR = list; POOL = list.slice(); console.info("Random Trainer: " + list.length + " trainings from the database"); }
      else console.warn("Random Trainer: database gave no usable trainings, using the built-in list");
    }).catch(function (e) { clearTimeout(tmo); console.warn("Random Trainer: database not reachable, using the built-in list", e); });
  }

  /* ---- logo: the letters change fonts, like the title of the page ---- */
  var FONTS = ['"Anton", Impact, sans-serif', '"Caveat", "Comic Sans MS", cursive', '"Abril Fatface", Georgia, serif', '"Permanent Marker", "Comic Sans MS", cursive', '"Space Mono", "Courier New", monospace', '"Playfair Display", Georgia, serif', '"Pacifico", cursive', '"Bebas Neue", Impact, sans-serif'];
  function rnd(a, b) { return Math.random() * (b - a) + a; }
  function lstyle(s) {
    var i; do { i = Math.floor(Math.random() * FONTS.length); } while (String(i) === s.dataset.f);
    s.dataset.f = i; s.style.fontFamily = FONTS[i];
    s.style.fontSize = "calc(var(--u) * " + rnd(0.62, 1).toFixed(2) + ")";
    s.style.transform = "rotate(" + rnd(-6, 6).toFixed(1) + "deg) translateY(" + rnd(-4, 4).toFixed(1) + "px)";
    var out = Math.random() < 0.2; s.style.color = out ? "#fff" : "#000"; s.style.webkitTextStroke = out ? "2px #000" : "0";
  }
  function lswap(s, d) { setTimeout(function () { s.style.opacity = "0"; setTimeout(function () { lstyle(s); s.style.opacity = "1"; }, 220); }, d || 0); }
  var logoLetters = [];
  (function () {
    var box = $("rtlogo"); if (!box) return;
    ["Random", "Trainer"].forEach(function (word) {
      var w = el("span", "word"); w.setAttribute("aria-hidden", "true");
      word.split("").forEach(function (ch) { var s = el("span", "", ch); lstyle(s); logoLetters.push(s); w.appendChild(s); });
      box.appendChild(w);
    });
    if (!calm) setInterval(function () {
      if (document.hidden || !box.offsetParent) return;
      var n = Math.random() < 0.5 ? 2 : 1; for (var k = 0; k < n; k++) lswap(logoLetters[Math.floor(Math.random() * logoLetters.length)]);
    }, 650);
  })();

  var VIEWS = ["roll", "card", "start", "prog", "my"];
  function show(v) {
    view = v; var er = $("rt-err"); if (er) er.textContent = "";
    VIEWS.forEach(function (n) { var x = $("rv-" + n); if (x) x.classList.toggle("on", n === v); });
    $("rttop").textContent = v === "card" ? "" : T(v === "prog" ? "rt_your" : v === "my" ? "rt_my" : "rt_title");
    dlg.scrollTop = 0;
  }

  /* ---- the slot: titles roll by and slow down, then stop on the result ---- */
  function roll() {
    var sh = $("rtshuf"), slot = $("rtslot");
    if (!POOL.length) { show("roll"); sh.textContent = T("rt_err"); return; }
    show("roll"); clearTimeout(timer);
    var mine = {}, free = [];   /* a logged-in person does not get trainings that are already in their list */
    state.list.forEach(function (e) { mine[e.id] = true; });
    POOL.forEach(function (t, i) { if (!mine[t.id]) free.push(i); });
    if (!free.length) POOL.forEach(function (t, i) { free.push(i); });   /* has them all: roll from everything */
    var n; do { n = free[Math.floor(Math.random() * free.length)]; } while (free.length > 1 && n === last);
    last = n; cur = POOL[n]; track("shown", cur.id); slot.classList.remove("land"); sh.textContent = "";
    logoLetters.forEach(function (s, i) { lswap(s, i * 60); });
    function done() { renderCard(); show("card"); }
    if (calm) { sh.textContent = tx(cur)[0]; slot.classList.add("land"); timer = setTimeout(done, 500); return; }
    var delay = 55, spent = 0, prev = -1; haptic("tap");
    (function tick() {
      if (spent >= 1500) { sh.textContent = tx(cur)[0]; slot.classList.add("land"); haptic("success"); timer = setTimeout(done, 750); return; }
      var k; do { k = Math.floor(Math.random() * POOL.length); } while (POOL.length > 2 && (k === prev || k === n)); prev = k;
      sh.textContent = tx(POOL[k])[0]; sh.classList.remove("tick"); void sh.offsetWidth; sh.classList.add("tick");
      spent += delay; timer = setTimeout(tick, delay); delay = Math.round(delay * 1.13);
    })();
  }

  function renderCard() {
    var t = cur, a = tx(t); window.RT_CURRENT = t;   /* reports.js reads the training on the card */ document.dispatchEvent(new Event("rt-training"));   /* reviews.js reloads */
    $("rc-cat").textContent = T("rt_c_" + t.c.replace(/[^A-Za-z]/g, ""));
    $("rc-lvl").textContent = T("rt_d_" + t.d);
    $("rtct").textContent = a[0]; $("rc-desc").textContent = a[2]; $("rc-try").textContent = a[1];
    $("rc-tip").textContent = a[3]; $("rc-warn").textContent = a[4]; $("rc-prog").textContent = a[5];
    $("rc-tryb").setAttribute("aria-expanded", "false"); $("rc-tipb").setAttribute("aria-expanded", "false");
    var L = ["rt_g1", "rt_g3", "rt_g7", "rt_g30", "rt_gl"], ul = $("rc-gain"); ul.innerHTML = "";
    for (var i = 0; i < 5; i++) { var li = el("li"); li.appendChild(el("b", "", T(L[i]))); li.appendChild(el("span", "", a[6 + i])); ul.appendChild(li); }
    $("rc-xtra").textContent = t.h === "medium" ? T("rt_extra") : "";
    $("rc-care").classList.toggle("hi", t.h === "medium");
    var v = $("rc-vid"); v.innerHTML = "";
    if (/^https:\/\//.test(t.v || "")) { var an = el("a", "", "▶ " + T("rt_video_go")); an.href = t.v; an.target = "_blank"; an.rel = "noopener"; v.appendChild(an); }
    else v.textContent = "▶ " + T("rt_video");
  }

  /* ---- start / progress ---- */
  function log(ev, e) {
    if (!LOG_URL) return;
    var t = byId(e.id);
    try {
      fetch(LOG_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, keepalive: true,
        body: JSON.stringify({ kind: "training", event: ev, lang: lg(), name: e.name, contact: e.contact, id: e.id, training: t ? t.en[0] : "", total: e.total, done: e.done.length, date: today(), points: pts() }) });
    } catch (x) {}
  }
  function dayLabel(e) {
    if (fin(e)) return T("rt_alldone");
    var n = e.done.length + 1;
    return e.total > 0 ? T("rt_day").replace("{n}", n).replace("{t}", e.total) : T("rt_day_open").replace("{n}", n);
  }
  function renderProg() {
    var e = state.list[act]; if (!e) return;
    var t = byId(e.id); if (!t) return;
    window.RT_CURRENT = t;   /* reports.js reads the training of the open progress window */ document.dispatchEvent(new Event("rt-training"));
    var a = tx(t), td = today(), isFin = fin(e);
    $("rp-for").textContent = T("rt_c_" + t.c.replace(/[^A-Za-z]/g, "")) + " · " + T("rt_d_" + t.d);
    $("rp-title").textContent = a[0];
    $("rp-day").textContent = dayLabel(e);
    drawDays(e);
    var d = $("rpdone"), doneToday = e.done.indexOf(td) > -1;
    d.hidden = isFin; d.disabled = false;
    if (td < e.start) { d.textContent = T("rt_starts_tm"); d.disabled = true; }
    else if (doneToday) { d.textContent = T("rt_done_today"); d.disabled = true; }
    else d.textContent = T("rt_done");
    $("rp-cel").hidden = !msg; $("rp-msg").textContent = msg;
    var lb = $("rplog"); if (lb) lb.hidden = !(doneToday && td >= e.start);
    if (amtE !== e) closeAmt();
    drawGraph(e);
    var ext = $("rp-ext"), opts = $("rp-opts"); opts.innerHTML = "";
    var list = extOpts(e, t);
    ext.hidden = !(isFin && list.length);
    if (!ext.hidden) {
      var NAMES = { 3: "rt_d3", 7: "rt_w1", 30: "rt_m1", 365: "rt_y1", 0: "rt_life" }, GI = { 3: 7, 7: 8, 30: 9, 365: 10, 0: 10 };
      list.forEach(function (n) {
        var lb = el("label", "xopt"), inp = el("input"); inp.type = "radio"; inp.name = "rtx"; inp.value = n;
        var box = el("span"); box.appendChild(el("b", "", T(NAMES[n]))); box.appendChild(el("small", "", a[GI[n]]));
        lb.appendChild(inp); lb.appendChild(box); opts.appendChild(lb);
      });
      var no = el("label", "xopt"), ni = el("input"); ni.type = "radio"; ni.name = "rtx"; ni.value = "n";
      var nb = el("span"); nb.appendChild(el("b", "", T("rt_notnow"))); no.appendChild(ni); no.appendChild(nb); opts.appendChild(no);
    }
    $("rp-pts").textContent = T("rt_streak").replace("{s}", streak()) + "  ·  " + T("rt_points").replace("{p}", pts());
    about(t);
    shareUi(e, t);
  }
  function extOpts(e, t) {
    var out = [];
    t.x.forEach(function (x) { if (x === "life") { if (e.total !== 0) out.push(0); } else if (e.total !== 0 && +x > e.total) out.push(+x); });
    return out;
  }

  /* ---- what the training is: description, what you get, tip, careful ---- */
  function about(t) {
    var a = tx(t), L = ["rt_g1", "rt_g3", "rt_g7", "rt_g30", "rt_gl"], ul = $("rp-gain"), i;
    $("rp-try").textContent = a[1]; $("rp-desc").textContent = a[2];
    ul.innerHTML = "";
    for (i = 0; i < 5; i++) { var li = el("li"); li.appendChild(el("b", "", T(L[i]))); li.appendChild(el("span", "", a[6 + i])); ul.appendChild(li); }
    $("rp-prog").textContent = a[5]; $("rp-prow").hidden = !a[5];
    $("rp-tip").textContent = a[3]; $("rp-warn").textContent = a[4];
    $("rp-xtra").textContent = t.h === "medium" ? T("rt_extra") : "";
    $("rp-care").classList.toggle("hi", t.h === "medium");
    var v = $("rp-vid"), ok = /^https:\/\//.test(t.v || ""); v.innerHTML = ""; v.hidden = !ok;
    if (ok) { var an = el("a", "", "▶ " + T("rt_video_go")); an.href = t.v; an.target = "_blank"; an.rel = "noopener"; v.appendChild(an); }
  }

  /* ---- progress visuals: day grid (window), milestone bar (list) ---- */
  function nextMs(n) { var m = [7, 30, 100, 365, 1000]; for (var i = 0; i < m.length; i++) if (m[i] > n) return m[i]; return n + 100; }
  function mbar(e) {
    var n = e.done.length, goal = e.total > 0 ? e.total : nextMs(n);
    var lab = e.total > 0 ? T("rt_done_of").replace("{d}", n).replace("{t}", e.total) : T("rt_done_open").replace("{d}", n).replace("{m}", goal);
    var w = el("span", "mb"), tr = el("span", "mbar"), f = el("b");
    f.style.width = Math.min(100, Math.round(n / goal * 100)) + "%"; tr.appendChild(f);
    [3, 7, 30, 100].forEach(function (m) {
      var p = m / goal;
      if (p >= 0.05 && p < 0.97) {
        var k = el("i"); k.style.left = (p * 100) + "%"; tr.appendChild(k);
        var nm = el("em", "", String(m)); nm.style.left = (p * 100) + "%"; nm.setAttribute("aria-hidden", "true"); tr.appendChild(nm);   /* the number under the milestone line */
        tr.className = "mbar hn";
      }
    });
    tr.setAttribute("role", "img"); tr.setAttribute("aria-label", lab);
    w.appendChild(tr); w.appendChild(el("span", "mbl", lab)); return w;
  }
  function drawDays(e) {
    var box = $("rp-days"), lgd = $("rp-lgd"), n = e.done.length, td = today();
    var nowOk = !fin(e) && td >= e.start && e.done.indexOf(td) < 0, grid = e.total > 0 && e.total <= 31;
    box.innerHTML = ""; box.className = ""; if (lgd) lgd.hidden = !grid;
    if (!grid) { box.appendChild(mbar(e)); return; }
    box.className = "grid"; box.setAttribute("role", "img"); box.setAttribute("aria-label", T("rt_done_of").replace("{d}", n).replace("{t}", e.total));
    for (var i = 0; i < e.total; i++) { var bx = el("i", i < n ? "done" : (i === n && nowOk ? "now" : ""), String(i + 1)); if (i < n) bx.setAttribute("data-k", i); box.appendChild(bx); }
  }

  /* ---- amounts (optional number per day) and the graph, in the progress window ---- */
  function sv(tag, at, text) { var n = document.createElementNS("http://www.w3.org/2000/svg", tag); for (var k in at) n.setAttribute(k, at[k]); if (text != null) n.textContent = text; return n; }
  function openAmt(day, isNew) {
    var e = state.list[act], w = $("rp-amt"); if (!e || !w) return;
    amtE = e; amtDay = day; amtNew = isNew;
    $("rpa-title").textContent = isNew ? T("rt_amt_h") : T("rt_amt_edit").replace("{n}", e.done.indexOf(day) + 1);
    $("rpa-n").value = (!isNew && e.amts && e.amts[day]) ? e.amts[day] : "";
    $("rpa-u").value = e.unit || "";
    $("rpa-err").textContent = "";
    $("rpa-skip").textContent = T(isNew ? "rt_amt_skip" : "rt_amt_cancel");
    w.hidden = false;
    try { $("rpa-n").focus({ preventScroll: true }); } catch (x) {}
  }
  function closeAmt() { var w = $("rp-amt"); if (w) w.hidden = true; amtE = null; amtDay = ""; }
  function busy(v) { ["rpa-save", "rpa-skip", "rpdone"].forEach(function (i) { var b = $(i); if (b) b.disabled = v; }); }
  function saveUnit(e, unit) {   /* the unit is remembered per training */
    var c = sb(); if (!c || !unit || unit === e.unit) return Promise.resolve();
    return c.from("enrollments").update({ unit: unit }).eq("id", e.dbid).then(function (r) { if (!r.error) e.unit = unit; }, function () {});
  }
  function completeDone(e, amount, unit) {   /* saves today's check-in (with the optional amount) and the points */
    var td = today(), c = sb(), id = uid();
    if (!e || fin(e) || td < e.start || e.done.indexOf(td) > -1) return;
    if (!c || !id) { fail(); return; }
    busy(true);
    var b0 = beltIdx(pts()), row = { enrollment_id: e.dbid, user_id: id, day: td };
    if (amount) row.amount = amount;
    c.from("check_ins").insert(row).then(function (r) {
      if (r.error && r.error.code !== "23505") { busy(false); fail(); renderProg(); return; }
      if (e.done.indexOf(td) < 0) e.done.push(td);
      if (amount) { if (!e.amts) e.amts = {}; e.amts[td] = amount; }
      return saveUnit(e, amount ? unit : "").then(function () { return addPoint(e, td); }).then(function (ok) {
        busy(false); closeAmt();
        if (!ok) fail();
        badge(); log("done", e); haptic("success");
        offerReview(e);
        msg = (beltUp(b0) + " " + cheer(e)).trim();
        renderProg();
        document.dispatchEvent(new Event("rt-done"));   /* reviews.js checks again if the person can write a review now */
      });
    }, function () { busy(false); fail(); renderProg(); });
  }
  function editAmount(e, day, n, u) {   /* changes the amount of a day that is already done */
    var c = sb(); if (!c) { fail(); return; }
    busy(true);
    c.from("check_ins").update({ amount: n }).eq("enrollment_id", e.dbid).eq("day", day).select("day").then(function (r) {
      if (r.error || !r.data || !r.data.length) { busy(false); fail(); return; }
      if (!e.amts) e.amts = {}; e.amts[day] = n;
      return saveUnit(e, u).then(function () { busy(false); closeAmt(); haptic("tap"); msg = ""; renderProg(); });
    }, function () { busy(false); fail(); });
  }
  function saveAmt(skip) {
    var e = state.list[act]; if (!e) return;
    if (skip) { if (amtNew) completeDone(e, 0, ""); else closeAmt(); return; }
    var n = Math.round(+$("rpa-n").value), u = $("rpa-u").value.replace(/\s+/g, " ").trim(), er = $("rpa-err");
    if (!(n > 0 && n <= 1000000)) { er.textContent = T(amtNew ? "rt_amt_e1" : "rt_amt_e1b"); return; }
    if (!u) { er.textContent = T("rt_amt_e2"); return; }
    if (amtNew) completeDone(e, n, u); else editAmount(e, amtDay, n, u);
  }
  function drawGraph(e) {   /* bars per day or running total, numbers above the bars and the dots; last 30 done days */
    var box = $("rp-gph"); if (!box) return;
    var days = e.done, n = days.length, has = false, i;
    for (i = 0; i < n; i++) if (e.amts && e.amts[days[i]]) has = true;
    box.hidden = !has; if (!has) return;
    $("rpg-bar").className = gmode === "bar" ? "on" : ""; $("rpg-tot").className = gmode === "tot" ? "on" : "";
    var cum = [], c = 0, best = 0, a;
    for (i = 0; i < n; i++) { a = (e.amts && e.amts[days[i]]) || 0; c += a; cum.push(c); if (a > best) best = a; }
    var from = Math.max(0, n - 30), m = n - from, vals = [], mx = 1;
    for (i = from; i < n; i++) { var v = gmode === "bar" ? ((e.amts && e.amts[days[i]]) || 0) : cum[i]; vals.push(v); if (v > mx) mx = v; }
    var W = 400, H = 170, L = 44, R = 10, top = 22, B = 140, sx = (W - L - R) / m, lab = m > 16 ? Math.ceil(m / 10) : 1, xs = m > 12 ? Math.ceil(m / 10) : 1;
    var svg = sv("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": T("rt_gr_alt") }), pts = [], k, x, y;
    svg.appendChild(sv("line", { x1: L, y1: B, x2: W - R, y2: B, stroke: "currentColor", "stroke-width": 2 }));
    svg.appendChild(sv("text", { x: L - 6, y: top + 4, "text-anchor": "end", fill: "currentColor", "font-size": 11 }, String(mx)));
    for (k = 0; k < m; k++) {
      x = L + k * sx + sx / 2;
      if (k % xs === 0) svg.appendChild(sv("text", { x: x, y: 158, "text-anchor": "middle", fill: "currentColor", "font-size": 11 }, String(from + k + 1)));
      y = B - (B - top) * vals[k] / mx;
      if (gmode === "bar") {
        if (!(e.amts && e.amts[days[from + k]])) continue;
        svg.appendChild(sv("rect", { x: L + k * sx + sx * .15, y: y, width: sx * .7, height: B - y, fill: "currentColor" }));
        if (k % lab === 0) svg.appendChild(sv("text", { x: x, y: y - 4, "text-anchor": "middle", fill: "currentColor", "font-size": 11, "font-weight": 600 }, String(vals[k])));
      } else pts.push([x, y, k]);
    }
    if (gmode === "tot") {
      svg.appendChild(sv("polyline", { points: pts.map(function (p) { return p[0] + "," + p[1]; }).join(" "), fill: "none", stroke: "currentColor", "stroke-width": 2.5 }));
      pts.forEach(function (p) {
        svg.appendChild(sv("circle", { cx: p[0], cy: p[1], r: m > 16 ? 3 : 4, fill: "currentColor" }));
        if (p[2] % lab === 0 || p[2] === m - 1) svg.appendChild(sv("text", { x: p[0], y: p[1] - 8, "text-anchor": "middle", fill: "currentColor", "font-size": 11, "font-weight": 600 }, String(vals[p[2]])));
      });
    }
    var out = $("rpg-svg"); out.innerHTML = ""; out.appendChild(svg);
    $("rpg-stats").textContent = T("rt_gr_stats").replace("{t}", function () { return c; }).replace("{u}", function () { return e.unit || ""; }).replace("{b}", function () { return best; });
  }

  /* ---- share: text (no web address inside) + the link added once at the end ---- */
  var SITE = "https://randomtrainer.com";
  function shareTxt(e, t) {
    var n = e.done.length, k = fin(e) ? "rt_sh_fin" : e.total === 0 ? "rt_sh_open" : n === 0 ? "rt_sh_new" : "rt_sh_day";
    return T(k).replace("{t}", function () { return tx(t)[0]; }).replace("{x}", n + 1).replace("{n}", e.total);
  }
  function shareFull(e, t) { return shareTxt(e, t) + " " + SITE; }
  function copyText(txt, done) { try { navigator.clipboard.writeText(txt).then(done, function () {}); } catch (x) {} }
  function shareUi(e, t) {
    var full = shareFull(e, t), txt = shareTxt(e, t), enc = encodeURIComponent, b = $("rp-share");
    $("rp-sh").textContent = full; $("rp-shn").textContent = "";
    if (b) { b.textContent = T("rt_share") + "…"; b.hidden = !navigator.share; }   /* the phone's own share menu (Instagram, Messenger, ...) */
    $("sh-wa").href = "https://wa.me/?text=" + enc(full);
    $("sh-fb").href = "https://www.facebook.com/sharer/sharer.php?u=" + enc(SITE);   /* Facebook takes only the link; the text is copied for pasting */
    $("sh-x").href = "https://twitter.com/intent/tweet?text=" + enc(txt) + "&url=" + enc(SITE);
    $("sh-tg").href = "https://t.me/share/url?url=" + enc(SITE) + "&text=" + enc(txt);
    $("rp-copy").textContent = T("rt_copy");
  }
  function share() {
    var e = state.list[act], t = e && byId(e.id); if (!t) return;
    try { if (navigator.share) navigator.share({ text: shareFull(e, t) }).catch(function () {}); } catch (x) {}
  }

  /* ---- my trainings: filter + list ---- */
  function stat(e) { var td = today(); if (fin(e)) return "done"; return (e.start <= td && e.done.indexOf(td) < 0) ? "todo" : "act"; }

  /* ---- row buttons (Done today, Delete) and selecting several trainings, profile page ---- */
  var NX = {
    en: { rev: "Panda review", revd: "✓ Reviewed · Edit", del: "Delete", pick: "Select", n: "{n} selected", all: "Select all", cancel: "Cancel", delq: "Delete {n} trainings and their progress? Your points stay.", did: "Marked as done today: {n}.", none: "Nothing to mark: already done today, finished or starting later.", gone: "This training is no longer available. You can delete it; your points stay." },
    es: { rev: "Opinión panda", revd: "✓ Opinión guardada · Editar", del: "Borrar", pick: "Seleccionar", n: "{n} seleccionados", all: "Seleccionar todos", cancel: "Cancelar", delq: "¿Borrar {n} entrenamientos y su progreso? Tus puntos se quedan.", did: "Marcados como hechos hoy: {n}.", none: "Nada que marcar: ya hechos hoy, terminados o con inicio posterior.", gone: "Este entrenamiento ya no está disponible. Puedes borrarlo; tus puntos se quedan." },
    pl: { rev: "Opinia pandy", revd: "✓ Opinia dodana · Edytuj", del: "Usuń", pick: "Zaznacz", n: "Zaznaczono: {n}", all: "Zaznacz wszystkie", cancel: "Anuluj", delq: "Usunąć treningi ({n}) i ich postęp? Twoje punkty zostają.", did: "Oznaczone jako zrobione dziś: {n}.", none: "Nic do oznaczenia: już zrobione dziś, zakończone lub zaczynają się później.", gone: "Ten trening nie jest już dostępny. Możesz go usunąć; punkty zostają." }
  };
  function X(k) { var l = lg(); return (NX[l] && NX[l][k]) || NX.en[k]; }
  var sel = {}, vis = [];   /* sel: ticked trainings by database id; vis: the rows shown now */
  function selIds() { return Object.keys(sel).filter(function (k) { return sel[k]; }); }
  function eByDb(id) { for (var i = 0; i < state.list.length; i++) if (String(state.list[i].dbid) === String(id)) return state.list[i]; return null; }
  function canDone(e) { var td = today(); return !!byId(e.id) && !fin(e) && td >= e.start && e.done.indexOf(td) < 0; }
  function cheer(e) { var n = e.done.length; return fin(e) ? T(e.total > 1 ? "rt_cfin" : "rt_cfin1") : n === 3 ? T("rt_c3") : n === 7 ? T("rt_c7") : T("rt_c1").replace("{n}", n); }
  /* "Leave a review": offered only right after Done today (kept until the page is reloaded) */
  var rev = {};   /* by enrollment id: { t: training id, done: review saved } */
  function redraw() { renderMy(); if (dlg.open && view === "prog") renderProg(); }
  function offerReview(e) {
    var c = sb(); if (!c || !window.RT_REVIEW) return;
    c.rpc("training_reviews_list", { p_training: e.id }).then(function (r) {
      if (r.error || (r.data || []).some(function (x) { return x.mine; })) return;   /* already reviewed: no button */
      rev[e.dbid] = { t: e.id, done: false }; redraw();
    }, function () {});
  }
  function openReview(e) { var t = e && byId(e.id); if (t && window.RT_REVIEW) { haptic("tap"); window.RT_REVIEW(t); } }
  function revBtn(e, cls) {
    var v = rev[e.dbid], b = el("button", cls + (v.done ? " revd" : " yrev"), X(v.done ? "revd" : "rev")); b.type = "button";
    if (!v.done) { var im = el("img"); im.src = "img/panda-head.png"; im.alt = ""; im.style.cssText = "height:18px;width:auto;vertical-align:-3px;margin-right:6px"; b.insertBefore(im, b.firstChild); }
    return b;
  }
  document.addEventListener("rt-unreviewed", function (ev) {
    Object.keys(rev).forEach(function (k) { if (rev[k].t === ev.detail) rev[k].done = false; });
    if ($("rm-list")) { redraw(); state.list.forEach(function (e) { if (e.id === ev.detail && e.done.indexOf(today()) > -1) offerReview(e); }); }
  });
  document.addEventListener("rt-reviewed", function (ev) {
    Object.keys(rev).forEach(function (k) { if (rev[k].t === ev.detail) rev[k].done = true; });
    if ($("rm-list")) redraw();
  });
  function markDone(e) {   /* saves today's check-in; the promise gives true when it worked */
    var c = sb(), id = uid(), td = today();
    if (!c || !id) return Promise.resolve(false);
    return c.from("check_ins").insert({ enrollment_id: e.dbid, user_id: id, day: td }).then(function (r) {
      if (r.error && r.error.code !== "23505") return false;
      if (e.done.indexOf(td) < 0) e.done.push(td);
      return addPoint(e, td).then(function (ok) { log("done", e); return ok; });
    }, function () { return false; });
  }
  function doneRows(list) {
    var pm = $("pf-msg"), pe = $("pf-err"); if (pe) pe.textContent = ""; if (pm) pm.textContent = "";
    list = list.filter(canDone);
    if (!list.length) { if (pm) pm.textContent = X("none"); return; }
    var b0 = beltIdx(pts());
    Promise.all(list.map(markDone)).then(function (rs) {
      var ok = rs.filter(Boolean).length;
      if (ok < list.length) fail();
      if (ok) { badge(); haptic("success"); if (pm) pm.textContent = (beltUp(b0) + " " + (list.length === 1 ? cheer(list[0]) : X("did").replace("{n}", ok))).trim(); }
      list.forEach(function (e, i) { if (rs[i]) offerReview(e); });
      sel = {}; renderMy();
    });
  }
  function deleteRows(list) {
    var c = sb(), id = uid(), pm = $("pf-msg"), pe = $("pf-err");
    if (!list.length || !c || !id) return;
    if (!window.confirm(list.length === 1 ? T("rt_del_q") : X("delq").replace("{n}", list.length))) return;
    if (pe) pe.textContent = ""; if (pm) pm.textContent = "";
    var ids = list.map(function (e) { return e.dbid; });
    c.from("check_ins").delete().in("enrollment_id", ids).then(function () {
      return c.from("enrollments").delete().in("id", ids).select("id");
    }).then(function (r) {
      if (r.error || !r.data || !r.data.length) { fail(); renderMy(); return; }
      var gone = {}; r.data.forEach(function (x) { gone[x.id] = true; });
      state.list = state.list.filter(function (e) { return !gone[e.dbid]; });
      act = -1; sel = {}; badge(); haptic("success");
      if (r.data.length < ids.length) fail();
      renderMy();
    }, function () { fail(); renderMy(); });
  }
  function drawBar() {   /* the bar at the bottom: shown when at least one training is ticked */
    var bar = $("rm-bar"), box = $("rm-list"); if (!bar) return;
    var ids = selIds().filter(function (id) { return eByDb(id); }), n = ids.length;
    if (box) box.classList.toggle("selmode", n > 0);
    bar.hidden = n === 0; bar.innerHTML = "";
    if (!n) return;
    var ok = ids.map(eByDb).filter(canDone).length;
    bar.appendChild(el("span", "selc", X("n").replace("{n}", n)));
    [["all", "alt2", X("all")], ["done", "gdone", T("rt_done") + " (" + ok + ")"], ["del", "gdel", X("del") + " (" + n + ")"], ["cancel", "alt2", X("cancel")]].forEach(function (d) {
      var b = el("button", d[1], d[2]); b.type = "button"; b.setAttribute("data-a", d[0]); if (d[0] === "done" && !ok) b.disabled = true; bar.appendChild(b);
    });
  }
  function renderMy() {
    var box = $("rm-list"); if (!box) return; box.innerHTML = ""; vis = [];
    var bar0 = $("rm-bar"); if (bar0) bar0.hidden = true; box.classList.remove("selmode");
    var fb = $("rm-filter"), nfin = 0, c = { all: 0, act: 0, todo: 0, done: 0 };
    if (fb) fb.hidden = true;
    if (state.err) { box.appendChild(el("p", "desc", T("rt_dberr"))); return; }
    if (!state.loaded) return;
    if (!state.list.length) box.appendChild(el("p", "desc", T("rt_empty")));
    state.list.forEach(function (e) { var s = stat(e); c.all++; if (s === "done") { c.done++; nfin++; } else { c.act++; if (s === "todo") c.todo++; } });
    if (fb && c.all) {
      fb.hidden = false; fb.innerHTML = ""; fb.setAttribute("aria-label", T("rt_my"));
      [["all", T("rt_f_all")], ["act", T("rt_active")], ["todo", T("rt_f_todo")], ["done", T("rt_st_fin")]].forEach(function (f) {
        var b = el("button", "", f[1] + " " + c[f[0]]); b.type = "button"; b.setAttribute("data-f", f[0]); b.setAttribute("aria-pressed", flt === f[0] ? "true" : "false"); fb.appendChild(b);
      });
    }
    var rank = { todo: 0, act: 1, done: 2 }, shown = 0;
    state.list.map(function (e, k) { return { k: k, s: stat(e) }; }).sort(function (x, y) { return rank[x.s] - rank[y.s] || y.k - x.k; }).forEach(function (o) {   /* today's to-do first, then active, then finished; newest first */
      var e = state.list[o.k], t = byId(e.id);
      if (flt === "act" && o.s === "done") return;
      if (flt === "todo" && o.s !== "todo") return;
      if (flt === "done" && o.s !== "done") return;
      if (!t) {   /* the training was switched off or removed after the person accepted it: show it so it can be deleted */
        shown++; vis.push(e.dbid);
        var gr = el("div", "chrow"), gl = el("label", "chsel"), gc = el("input"), gm = el("div", "chmain");
        gc.type = "checkbox"; gc.setAttribute("data-id", e.dbid); gc.checked = !!sel[e.dbid]; gc.setAttribute("aria-label", X("pick"));
        gl.appendChild(gc); gr.appendChild(gl); if (sel[e.dbid]) gr.classList.add("on");
        gm.appendChild(el("p", "desc", X("gone")));
        var ga = el("div", "chact"), gx = el("button", "chdel", X("del")); gx.type = "button"; gx.setAttribute("data-id", e.dbid); ga.appendChild(gx);
        gm.appendChild(ga); gr.appendChild(gm); box.appendChild(gr);
        return;
      }
      shown++; vis.push(e.dbid);
      var a = tx(t), row = el("div", "chrow"), lab = el("label", "chsel"), cb = el("input"), main = el("div", "chmain");
      cb.type = "checkbox"; cb.setAttribute("data-id", e.dbid); cb.checked = !!sel[e.dbid]; cb.setAttribute("aria-label", X("pick") + ": " + a[0]);
      lab.appendChild(cb); row.appendChild(lab); if (sel[e.dbid]) row.classList.add("on");
      var b = el("button", "ch"); b.type = "button"; b.setAttribute("data-k", o.k);
      var h = el("span", "chh"); h.appendChild(el("b", "", a[0]));
      h.appendChild(el("em", o.s === "todo" ? "hot" : "", T(o.s === "done" ? "rt_finished" : o.s === "todo" ? "rt_f_todo" : e.start > today() ? "rt_starts_tm" : "rt_done_today"))); b.appendChild(h);
      b.appendChild(el("span", "chs", T("rt_c_" + t.c.replace(/[^A-Za-z]/g, "")) + " · " + T("rt_d_" + t.d)));
      var sc = el("span", "rscore"); sc.hidden = true; sc.setAttribute("data-score", t.id); b.appendChild(sc);   /* filled by reviews.js */
      b.appendChild(mbar(e));
      b.appendChild(el("span", "chgo", T("rt_open")));   /* visible button: the whole row opens the progress */
      main.appendChild(b);
      var ac = el("div", "chact"), tdy = today();   /* green Done today and red Delete under Open progress */
      var offer = rev[e.dbid] && e.done.indexOf(tdy) > -1;
      if (offer) { var br = revBtn(e, "chrev"); br.setAttribute("data-id", e.dbid); ac.appendChild(br); }
      else if (!fin(e)) {
        var bd = el("button", "chdone", T(e.start > tdy ? "rt_starts_tm" : e.done.indexOf(tdy) > -1 ? "rt_done_today" : "rt_done"));
        bd.type = "button"; bd.setAttribute("data-id", e.dbid); bd.disabled = !canDone(e); ac.appendChild(bd);
      }
      var bx = el("button", "chdel", X("del")); bx.type = "button"; bx.setAttribute("data-id", e.dbid); ac.appendChild(bx);
      main.appendChild(ac); row.appendChild(main);
      box.appendChild(row);
    });
    if (c.all && !shown) box.appendChild(el("p", "desc", T("rt_f_none")));
    drawBelt(); $("rm-pts").textContent = pts(); $("rm-str").textContent = streak(); $("rm-fin").textContent = nfin;
    drawBar();
    if (window.RT_SCORES) window.RT_SCORES();
  }

  /* ---- progress in the account: enrollments + check_ins ---- */
  function fail() { ["rt-err", "pf-err"].forEach(function (i) { var er = $(i); if (er) er.textContent = T("rt_dberr"); }); try { haptic("error"); } catch (x) {} }
  function sb() { return window.RT_SB; }
  function uid() { return window.RT_USER ? window.RT_USER.id : null; }
  /* trainings hidden in Admin are not rolled, but whoever accepted one keeps it (needs Step 21 in sql-history.sql) */
  function loadHidden(c) {
    return trReady.then(function () {
      var miss = state.list.map(function (e) { return e.id; }).filter(function (id) { return !byId(id); });
      if (!miss.length) return;
      return c.from("trainings").select("id,category,difficulty,hazard,extend,video_url,en,es,pl").in("id", miss).then(function (r) {
        if (!r.error && r.data) TR = TR.concat(fromDb(r.data));   /* added to TR only, never to the roll pool */
      }, function () {});
    });
  }
  function loadMine() {
    var c = sb(), id = uid(); if (!c || !id) return Promise.resolve();
    return Promise.all([
      c.from("enrollments").select("id,training_id,start_date,total_days,unit,created_at,check_ins(day,amount)").eq("user_id", id).order("created_at", { ascending: true }),
      c.from("profiles").select("display_name,contact").eq("id", id).maybeSingle(),
      c.from("points_log").select("day,training_id,points").eq("user_id", id)
    ]).then(function (rs) {
      var er = rs[0], pr = rs[1], pl = rs[2];
      state.pl = {};
      if (pl && !pl.error) (pl.data || []).forEach(function (x) { state.pl[String(x.day).slice(0, 10) + "|" + x.training_id] = x.points || 10; });
      if (er.error) { state.err = true; return; }
      state.err = false; state.loaded = true;
      if (pr && pr.data) { state.name = pr.data.display_name || ""; state.contact = pr.data.contact || ""; }
      state.list = (er.data || []).map(function (x) {
        var ci = (x.check_ins || []).slice().sort(function (a, b) { return a.day < b.day ? -1 : a.day > b.day ? 1 : 0; }), am = {};
        ci.forEach(function (k) { if (k.amount) am[k.day] = k.amount; });
        return { dbid: x.id, id: x.training_id, total: x.total_days, start: x.start_date, created: String(x.created_at).slice(0, 10), name: state.name, contact: state.contact,
          unit: x.unit || "", amts: am, done: ci.map(function (k) { return k.day; }) };
      });
      var n = $("rtnm"); if (n && !n.value) n.value = state.name;
      var ct = $("rtct2"); if (ct && !ct.value) ct.value = state.contact;
      return loadHidden(c);
    }, function () { state.err = true; });
  }
  document.addEventListener("rt-auth", function () {
    if (window.RT_USER) Promise.all([loadMine(), trReady]).then(function () { badge(); if ($("rm-list")) { renderMy(); openPending(); state.list.forEach(function (e) { if (e.done.indexOf(today()) > -1) offerReview(e); }); } });
    else { rev = {}; state.list = []; state.pl = {}; state.name = ""; state.contact = ""; state.loaded = false; state.err = false; badge(); if ($("rm-list")) renderMy(); }
  });

  /* ---- events ---- */
  function openDlg() { dlg.showModal(); dlg.setAttribute("tabindex", "-1"); try { dlg.focus({ preventScroll: true }); } catch (e) {} }
  function goStart() {
    $("rtnm").value = state.name || ""; $("rtct2").value = state.contact || ""; $("rtpriv").hidden = !LOG_URL;
    var sn = $("rs-name"); if (sn && cur) sn.textContent = tx(cur)[0];
    show("start");
  }
  /* after the email link: if a training was waiting for the login, continue on the profile page */
  window.RT_RESUME = function () {
    var p = null;
    try { p = JSON.parse(localStorage.getItem("rt_pending")); } catch (e) {}
    if (!p || !p.id || Date.now() - p.t > 3600000 || !byId(p.id)) return false;
    location.href = "profile.html"; return true;
  };
  if (rollBtn) rollBtn.addEventListener("click", function (e) { if (e.isTrusted) track("roll_click"); haptic("tap"); openDlg(); roll(); });
  on("rtagain", "click", function () { if (cur) track("skipped", cur.id); roll(); });
  on("rmroll", "click", roll);
  on("rtx", "click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", function () { clearTimeout(timer); if ($("rm-list")) renderMy(); });
  on("rtib", "click", function () { var i = $("rtinfo"); var on = i.classList.toggle("on"); this.setAttribute("aria-expanded", on ? "true" : "false"); });
  on("rtaccept", "click", function () {
    haptic("tap");
    try { localStorage.setItem("rt_pending", JSON.stringify({ id: cur.id, t: Date.now() })); } catch (e) {}
    function needLogin() {   /* login is needed to accept; the training waits */
      if (!(window.RT_SB && window.RT_LOGIN)) { fail(); return; }
      dlg.close(); window.RT_LOGIN();
    }
    if (window.RT_USER) { location.href = "profile.html"; return; }   /* start step and progress happen in the profile */
    if (!window.RT_SB) { needLogin(); return; }
    window.RT_SB.auth.getSession().then(function (r) {   /* the page may not have noticed the saved login yet */
      if (r.data && r.data.session) location.href = "profile.html"; else needLogin();
    }, needLogin);
  });
  on("rtback", "click", function () { if ($("rv-card")) show("card"); else dlg.close(); });
  function started(start, tmr) {
    var k = -1; state.list.forEach(function (e, i) { if (e.id === cur.id && e.start === start) k = i; });
    if (k < 0) { fail(); return; }
    act = k; badge(); log("accept", state.list[k]); haptic("success");
    msg = T(tmr ? "rt_c_tmr" : "rt_c_today"); renderProg(); show("prog");
  }
  /* profile page: a training was accepted on the main page. It is added straight away (starts today, 1 day), no questions */
  function openPending() {
    var p = null; try { p = JSON.parse(localStorage.getItem("rt_pending")); } catch (e) {}
    if (!$("rm-list") || !p || !p.id) return;
    if (Date.now() - p.t > 3600000) { try { localStorage.removeItem("rt_pending"); } catch (e) {} return; }
    if (!byId(p.id)) { console.warn("Random Trainer: waiting training not found", p.id); return; }
    var c = sb(), id = uid(); if (!c || !id) return;
    try { localStorage.removeItem("rt_pending"); } catch (e) {}   /* removed first, so it can never be added twice */
    var pe = $("pf-err"); if (pe) pe.textContent = "";
    var start = today(), have = false;
    state.list.forEach(function (e) { if (e.id === p.id) have = true; });
    if (have) return;   /* already in the list */
    function added() { renderMy(); badge(); var m = $("pf-msg"); if (m) m.textContent = T("rt_added"); haptic("success"); }
    c.from("enrollments").insert({ user_id: id, training_id: p.id, start_date: start, total_days: 1 }).select("id,created_at").single().then(function (r) {
      if (r.error && r.error.code === "23505") return loadMine().then(added);
      if (r.error || !r.data) { try { localStorage.setItem("rt_pending", JSON.stringify(p)); } catch (e) {} fail(); return; }
      var e = { dbid: r.data.id, id: p.id, total: 1, done: [], amts: {}, unit: "", start: start, created: today(), name: state.name, contact: state.contact };
      state.list.push(e); log("accept", e); track("accepted", p.id); added();
    }, function () { try { localStorage.setItem("rt_pending", JSON.stringify(p)); } catch (e) {} fail(); });
  }
  on("rtgo", "click", function () {
    var c = sb(), id = uid(), b = this; if (!c || !id) { fail(); return; }
    var tmr = dlg.querySelector('input[name="rtw"]:checked').value === "t", start = tmr ? addDays(today(), 1) : today();
    var name = $("rtnm").value.trim(), contact = $("rtct2").value.trim();
    b.disabled = true;
    c.from("enrollments").insert({ user_id: id, training_id: cur.id, start_date: start, total_days: 1 }).select("id,created_at").single().then(function (r) {
      if (r.error && r.error.code === "23505") return loadMine().then(function () { b.disabled = false; started(start, tmr); });   /* same training, same day: open the one that exists */
      b.disabled = false;
      if (r.error || !r.data) { fail(); return; }
      state.name = name; state.contact = contact;
      state.list.push({ dbid: r.data.id, id: cur.id, total: 1, done: [], amts: {}, unit: "", start: start, created: today(), name: name, contact: contact });
      var up = { contact: contact || null }; if (name) up.display_name = name;
      c.from("profiles").update(up).eq("id", id).then(function () {}, function () {});
      started(start, tmr);
    }, function () { b.disabled = false; fail(); });
  });
  on("rpdone", "click", function () {   /* opens the optional amount window; Skip marks the day done without a number */
    var e = state.list[act], td = today();
    if (!e || fin(e) || td < e.start || e.done.indexOf(td) > -1) return;
    if ($("rp-amt")) openAmt(td, true); else completeDone(e, 0, "");
  });
  on("rplog", "click", function () { var e = state.list[act]; if (e && e.done.indexOf(today()) > -1) openAmt(today(), false); });
  on("rpa-save", "click", function () { saveAmt(false); });
  on("rpa-skip", "click", function () { saveAmt(true); });
  on("rpa-n", "input", function () { $("rpa-err").textContent = ""; });
  on("rpa-u", "input", function () { $("rpa-err").textContent = ""; });
  on("rpg-bar", "click", function () { gmode = "bar"; var e = state.list[act]; if (e) drawGraph(e); });
  on("rpg-tot", "click", function () { gmode = "tot"; var e = state.list[act]; if (e) drawGraph(e); });
  on("rp-days", "click", function (ev) {   /* tap a done day to change its amount */
    var b = ev.target.closest ? ev.target.closest("i[data-k]") : null, e = state.list[act]; if (!b || !e) return;
    var d = e.done[+b.getAttribute("data-k")]; if (d) openAmt(d, false);
  });
  dlg.addEventListener("close", closeAmt);
  on("rp-opts", "change", function (ev) {
    var v = ev.target.value, e = state.list[act], c = sb(); if (!e) return;
    if (v === "n") { dlg.close(); return; }
    if (!c) { fail(); return; }
    c.from("enrollments").update({ total_days: +v }).eq("id", e.dbid).then(function (r) {
      if (r.error) { fail(); return; }
      e.total = +v; log("extend", e); haptic("tap"); msg = ""; renderProg();
    }, function () { fail(); });
  });
  on("rpdel", "click", function () {
    var e = state.list[act], c = sb(), id = uid(), b = this; if (!e || !c || !id) return;
    if (!window.confirm(T("rt_del_q"))) return;
    b.disabled = true;
    c.from("check_ins").delete().eq("enrollment_id", e.dbid).then(function () {
      return c.from("enrollments").delete().eq("id", e.dbid).select("id");
    }).then(function (r) {
      b.disabled = false;
      if (r.error || !r.data || !r.data.length) { fail(); return; }
      state.list.splice(act, 1); act = -1; badge(); haptic("success");
      var m = $("pf-msg"); if (m) m.textContent = "";
      dlg.close();   /* closing redraws the list */
    }, function () { b.disabled = false; fail(); });
  });
  on("rp-share", "click", function () { haptic("tap"); share(); });
  on("rp-copy", "click", function () {
    haptic("tap"); var e = state.list[act], t = e && byId(e.id), b = this; if (!t) return;
    copyText(shareFull(e, t), function () { b.textContent = T("rt_copied"); setTimeout(function () { b.textContent = T("rt_copy"); }, 2000); });
  });
  on("sh-fb", "click", function () {   /* do not stop the link: just also copy the text */
    var e = state.list[act], t = e && byId(e.id); if (!t) return;
    copyText(shareFull(e, t), function () { $("rp-shn").textContent = T("rt_fb_note"); });
  });
  on("rm-filter", "click", function (ev) { var b = ev.target.closest("button"); if (!b) return; flt = b.getAttribute("data-f"); haptic("tap"); renderMy(); });
  on("rptomy", "click", function () { msg = ""; if ($("rm-list")) dlg.close(); else location.href = "profile.html"; });
  on("rm-list", "change", function (ev) {   /* tick or untick a training */
    var cb = ev.target; if (!cb || cb.type !== "checkbox") return;
    sel[cb.getAttribute("data-id")] = cb.checked; haptic("tap");
    var rw = cb.closest(".chrow"); if (rw) rw.classList.toggle("on", cb.checked);
    drawBar();
  });
  on("rm-bar", "click", function (ev) {
    var b = ev.target.closest("button"); if (!b || b.disabled) return;
    var a = b.getAttribute("data-a"), rows = selIds().map(eByDb).filter(Boolean);
    haptic("tap");
    if (a === "all") { vis.forEach(function (id) { sel[id] = true; }); renderMy(); }
    else if (a === "cancel") { sel = {}; renderMy(); }
    else if (a === "done") doneRows(rows);
    else if (a === "del") deleteRows(rows);
  });
  on("rm-list", "click", function (ev) {
    var t0 = ev.target, bd = t0.closest(".chdone"), bx = t0.closest(".chdel"), br = t0.closest(".chrev");
    if (br) { openReview(eByDb(br.getAttribute("data-id"))); return; }
    if (bd) { var e1 = eByDb(bd.getAttribute("data-id")); if (e1) { haptic("tap"); doneRows([e1]); } return; }
    if (bx) { var e2 = eByDb(bx.getAttribute("data-id")); if (e2) deleteRows([e2]); return; }
    if (t0.closest(".chsel")) return;
    var b = ev.target.closest(".ch"); if (!b) return;
    act = +b.getAttribute("data-k"); msg = ""; renderProg(); show("prog"); if (!dlg.open) openDlg();
  });

  on("rc-tryb", "click", function () {
    var o = this.getAttribute("aria-expanded") !== "true"; this.setAttribute("aria-expanded", o ? "true" : "false"); haptic("tap");
  });
  on("rc-tipb", "click", function () {
    var o = this.getAttribute("aria-expanded") !== "true"; this.setAttribute("aria-expanded", o ? "true" : "false");
    if (o) { var p = this.querySelector(".pnd"); p.classList.remove("hop"); void p.offsetWidth; p.classList.add("hop"); }
    haptic(o ? "success" : "tap");
  });

  /* panda guide: reuse the pictures already on the page */
  var alt = document.querySelector(".cta i img.alt"), pandaSrc = alt ? alt.src : "img/panda-pop.jpg";
  Array.prototype.forEach.call(dlg.querySelectorAll(".pnd"), function (i) { i.src = pandaSrc; });

  function refresh() {
    var xb = $("rtx"), ib = $("rtib"); if (xb) xb.setAttribute("aria-label", T("close")); if (ib) ib.setAttribute("aria-label", T("rt_info"));
    badge();
    if ($("rm-list")) renderMy();
    if (!dlg.open) return;
    $("rttop").textContent = view === "card" ? "" : T(view === "prog" ? "rt_your" : view === "my" ? "rt_my" : "rt_title");
    if (view === "card" && cur) renderCard();
    else if (view === "prog") renderProg();
    else if (view === "my") renderMy();
  }
  var prev = window.__qrefresh;
  window.__qrefresh = function () { if (prev) prev(); refresh(); };
  refresh();
  if (rollBtn && location.hash === "#roll") { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} rollBtn.click(); }
})();

/* FAQ filter */
(function () {
  var bar = document.querySelector(".faqf"); if (!bar) return;
  var items = Array.prototype.slice.call(document.querySelectorAll("#faqlist details[data-g]"));
  var f6 = document.getElementById("a_f6");
  if (f6) { f6.setAttribute("data-i18n", document.documentElement.getAttribute("data-rtlog") === "1" ? "a_f6" : "a_f6off"); if (window.__applyLang) window.__applyLang(); }
  var lab = function () { bar.setAttribute("aria-label", window.T("faq_filter")); };
  var prev = window.__qrefresh; window.__qrefresh = function () { if (prev) prev(); lab(); }; lab();
  function set(g) {
    Array.prototype.forEach.call(bar.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-f") === g ? "true" : "false"); });
    var last = null;
    items.forEach(function (d) {
      var show = g === "all" || d.getAttribute("data-g") === g;
      d.hidden = !show; d.classList.remove("lv");
      if (!show) d.open = false; else last = d;
    });
    if (last) last.classList.add("lv");
  }
  bar.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    try { if (window.haptic) window.haptic("tap"); } catch (x) {}
    set(b.getAttribute("data-f"));
  });
  set("all");
})();