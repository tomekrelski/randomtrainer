/* Admin: Marketing tab. Tracked links (?src=name), QR codes, visits and button clicks per link, other sources. */
(function () {
  var SB_URL = "https://aomgjisxqfnhmuhvgcrf.supabase.co";
  var SB_KEY = "sb_publishable_IZa8yZl1T15_Qg1GQ3show_e1H21x-u";   /* publishable key: safe to be public */
  var BASE = "https://randomtrainer.com/";
  var TYPES = ["Poster", "Sticker", "Instagram", "Facebook", "WhatsApp", "Other"];
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var $ = function (i) { return document.getElementById(i); };
  if (!window.supabase || !$("tab-mk")) return;
  /* same login as admin.js (it is read from the browser); this client does not refresh the token itself */
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: "implicit", detectSessionInUrl: false, persistSession: true, autoRefreshToken: false } });
  var links = [], vis = [], clk = [], loaded = false, editing = null;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function opt(sel, value, label) { var o = document.createElement("option"); o.value = value; o.textContent = label; sel.appendChild(o); }
  function clean(s) { return String(s || "").toLowerCase().trim().replace(/\s+/g, "-").replace(/[^a-z0-9_-]/g, "").slice(0, 40); }
  function linkOf(src) { return BASE + "?src=" + src; }
  function ymd(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function nice(day) { if (!day) return "—"; var p = day.split("-"); return Number(p[2]) + " " + MON[Number(p[1]) - 1]; }
  function btn(label, cls, fn) { var b = el("button", cls, label); b.type = "button"; b.addEventListener("click", function () { fn(b); }); return b; }

  /* ---- selects ---- */
  TYPES.forEach(function (t) { opt($("mk-type"), t, t); });
  opt($("mk-ft"), "all", "All types"); TYPES.forEach(function (t) { opt($("mk-ft"), t, t); });

  /* ---- tab ---- */
  function openTab() {
    Array.prototype.forEach.call(document.querySelectorAll("[id^='tab-']"), function (d) { d.hidden = d.id !== "tab-mk"; });
    Array.prototype.forEach.call(document.querySelectorAll("[id^='tb-']"), function (b) { b.className = "qn sm" + (b.id === "tb-mk" ? "" : " alt"); });
    if (!loaded) load();
  }
  $("tb-mk").addEventListener("click", openTab);
  ["ov", "rq", "se", "cl", "us", "tr"].forEach(function (x) {
    var b = $("tb-" + x);
    if (b) b.addEventListener("click", function () { $("tab-mk").hidden = true; $("tb-mk").className = "qn alt sm"; });
  });

  /* ---- loading (1000 rows per page) ---- */
  function pages(make) {
    var all = [];
    function next(from) {
      return make().range(from, from + 999).then(function (r) {
        if (r.error) throw r.error;
        var d = r.data || []; all = all.concat(d);
        if (d.length === 1000 && from < 30000) return next(from + 1000);
        return all;
      });
    }
    return next(0);
  }
  function load() {
    $("mk-err").textContent = "";
    Promise.all([
      sb.from("marketing_links").select("id,src,type,note,created_at").order("created_at", { ascending: false }),
      pages(function () { return sb.rpc("admin_marketing_visits"); }),
      pages(function () { return sb.rpc("admin_marketing_clicks"); })
    ]).then(function (a) {
      if (a[0].error) throw a[0].error;
      links = a[0].data || []; vis = a[1]; clk = a[2]; loaded = true;
      fillGraphFilter(); drawAll();
    }).catch(function (e) {
      console.warn("marketing:", e && e.message);
      $("mk-err").textContent = "Could not load the marketing data. Was step12-marketing.sql run in Supabase?";
    });
  }
  function drawAll() { drawLinks(); drawOther(); drawGraph(); }

  /* ---- numbers ---- */
  function inPeriod(day) {
    var p = $("mk-per").value; if (p === "all") return true;
    var d = new Date(); d.setDate(d.getDate() - (Number(p) - 1));
    return day >= ymd(d);
  }
  function agg() {
    var by = {}, other = {}, last = {}, tv = 0, to = 0;
    vis.forEach(function (x) {
      var day = String(x.day).slice(0, 10), n = Number(x.n);
      if (x.src && (!last[x.src] || day > last[x.src])) last[x.src] = day;
      if (!inPeriod(day)) return;
      if (x.src) { var o = by[x.src] || (by[x.src] = { v: 0, b: 0, r: 0 }); o.v += n; tv += n; }
      else { var k = x.ref || ""; other[k] = (other[k] || 0) + n; to += n; }
    });
    clk.forEach(function (x) {
      if (!x.src || !inPeriod(String(x.day).slice(0, 10))) return;
      var o = by[x.src] || (by[x.src] = { v: 0, b: 0, r: 0 });
      o[x.kind === "book_click" ? "b" : "r"] += Number(x.n);
    });
    return { by: by, other: other, last: last, tv: tv, to: to };
  }

  /* ---- my links ---- */
  function drawLinks() {
    var a = agg(), box = $("mk-list"); box.innerHTML = "";
    $("mk-sum").textContent = "In this period: " + a.tv + " visits from tracked links, " + a.to + " from other sources.";
    var ft = $("mk-ft").value;
    var rows = links.filter(function (l) { return ft === "all" || l.type === ft; }).map(function (l) {
      return { l: l, s: a.by[l.src] || { v: 0, b: 0, r: 0 } };
    });
    rows.sort(function (x, y) { return y.s.v - x.s.v; });
    $("mk-cnt").textContent = "(" + rows.length + ")";
    if (!rows.length) { box.appendChild(el("p", "sum", links.length ? "No links of this type." : "No links yet. Create your first one above.")); return; }
    rows.forEach(function (x) {
      var l = x.l, row = el("div", "row"), t = el("div", "t");
      t.appendChild(el("b", "", l.src));
      t.appendChild(el("span", "", l.type + (l.note ? " · " + l.note : "")));
      t.appendChild(el("span", "", "Visits " + x.s.v + " · Book now " + x.s.b + " · Random training " + x.s.r + " · Last visit " + nice(a.last[l.src])));
      t.appendChild(el("span", "", linkOf(l.src)));
      var b = el("div", "b");
      b.appendChild(btn("Copy link", "qn alt sm", function (bt) { copy(linkOf(l.src), bt); }));
      b.appendChild(btn("QR code", "qn alt sm", function () { showQr(l); }));
      b.appendChild(btn("Edit", "qn alt sm", function () { startEdit(l); }));
      b.appendChild(btn("Delete", "qn alt sm", function () { del(l); }));
      row.appendChild(t); row.appendChild(b); box.appendChild(row);
    });
  }

  /* ---- other sources ---- */
  function drawOther() {
    var a = agg(), box = $("mk-oth"); box.innerHTML = "";
    var known = {}, rows = [];
    links.forEach(function (l) { known[l.src] = 1; });
    Object.keys(a.other).forEach(function (k) { rows.push({ l: k || "direct / unknown", n: a.other[k] }); });
    Object.keys(a.by).forEach(function (k) { if (!known[k] && a.by[k].v) rows.push({ l: "?src=" + k + " (not in My links)", n: a.by[k].v }); });
    if (!rows.length) { box.appendChild(el("p", "sum", "No visits yet in this period.")); return; }
    rows.sort(function (x, y) { return y.n - x.n; });
    var tb = el("table", "ov");
    tb.innerHTML = "<tr><th>Source</th><th>Visits</th></tr>";
    rows.forEach(function (x) {
      var tr = document.createElement("tr"), c1 = el("td", "", x.l), c2 = el("td", "", x.n);
      tr.appendChild(c1); tr.appendChild(c2); tb.appendChild(tr);
    });
    box.appendChild(tb);
  }

  /* ---- graph ---- */
  function fillGraphFilter() {
    var sel = $("mk-gf"), keep = sel.value || "all"; sel.innerHTML = "";
    opt(sel, "all", "All traffic"); opt(sel, "tracked", "Tracked links only"); opt(sel, "other", "Other sources only");
    links.forEach(function (l) { opt(sel, "l:" + l.src, "Link: " + l.src); });
    sel.value = keep; if (sel.value !== keep) sel.value = "all";
  }
  function svgEl(n, a) { var e = document.createElementNS("http://www.w3.org/2000/svg", n); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function drawGraph() {
    var f = $("mk-gf").value, mode = $("mk-gr").value, vb = {}, cb = {};
    function match(src) { if (f === "all") return true; if (f === "tracked") return !!src; if (f === "other") return !src; return src === f.slice(2); }
    vis.forEach(function (x) { if (match(x.src)) { var k = String(x.day).slice(0, 10); vb[k] = (vb[k] || 0) + Number(x.n); } });
    clk.forEach(function (x) { if (match(x.src)) { var k = String(x.day).slice(0, 10); cb[k] = (cb[k] || 0) + Number(x.n); } });
    function sum(map, keys) { var t = 0; keys.forEach(function (k) { t += map[k] || 0; }); return t; }
    var now = new Date(), per = [], i;
    if (mode === "m") {
      for (i = 11; i >= 0; i--) {
        var m = new Date(now.getFullYear(), now.getMonth() - i, 1), key = ymd(m).slice(0, 7);
        var ks = Object.keys(vb).concat(Object.keys(cb)).filter(function (k) { return k.slice(0, 7) === key; });
        per.push({ l: key, v: sum(vb, ks.filter(function (k, j) { return ks.indexOf(k) === j; })), c: sum(cb, ks.filter(function (k, j) { return ks.indexOf(k) === j; })) });
      }
    } else {
      for (i = 29; i >= 0; i--) { var k2 = ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)); per.push({ l: k2.slice(5), v: vb[k2] || 0, c: cb[k2] || 0 }); }
    }
    var W = 360, H = 190, L = 30, B = 22, T = 10, iw = W - L, ih = H - B - T, max = 1;
    per.forEach(function (p) { max = Math.max(max, p.v, p.c); });
    var box = $("mk-chart"); box.innerHTML = "";
    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Visits per " + (mode === "m" ? "month" : "day") });
    var gw = iw / per.length, bw = Math.max(2, gw * 0.38);
    svg.appendChild(svgEl("line", { x1: L, y1: T + ih, x2: W, y2: T + ih, stroke: "currentColor", "stroke-width": 1 }));
    [[0, T + ih], [max, T]].forEach(function (y) { var t = svgEl("text", { x: L - 4, y: y[1] + 3, "text-anchor": "end", "font-size": 10, fill: "currentColor" }); t.textContent = y[0]; svg.appendChild(t); });
    per.forEach(function (p, j) {
      var x0 = L + j * gw + gw * 0.1, g = svgEl("g", {});
      var t = svgEl("title", {}); t.textContent = p.l + ": visits " + p.v + ", button clicks " + p.c; g.appendChild(t);
      var hv = p.v / max * ih, hc = p.c / max * ih;
      g.appendChild(svgEl("rect", { x: x0, y: T + ih - hv, width: bw, height: hv, style: "fill:var(--ink)" }));
      g.appendChild(svgEl("rect", { x: x0 + bw + 1, y: T + ih - hc, width: bw, height: hc, style: "fill:var(--bg);stroke:var(--ink);stroke-width:1.5" }));
      svg.appendChild(g);
    });
    [0, Math.floor((per.length - 1) / 2), per.length - 1].forEach(function (j, n) {
      var t = svgEl("text", { x: L + j * gw + gw / 2, y: H - 6, "text-anchor": n === 0 ? "start" : n === 2 ? "end" : "middle", "font-size": 10, fill: "currentColor" }); t.textContent = per[j].l; svg.appendChild(t);
    });
    box.appendChild(svg);
  }

  /* ---- create / edit / delete ---- */
  function say(msg, bad) { $(bad ? "mk-err" : "mk-msg").textContent = msg || ""; if (bad) $("mk-msg").textContent = ""; else $("mk-err").textContent = ""; }
  function resetForm() {
    editing = null; $("mk-name").value = ""; $("mk-name").disabled = false; $("mk-type").value = TYPES[0]; $("mk-note").value = "";
    $("mk-save").textContent = "Create link"; $("mk-cancel").style.display = "none"; $("mk-prev").textContent = "";
  }
  function startEdit(l) {
    editing = l; $("mk-name").value = l.src; $("mk-name").disabled = true; $("mk-type").value = l.type; $("mk-note").value = l.note || "";
    $("mk-save").textContent = "Save changes"; $("mk-cancel").style.display = ""; $("mk-prev").textContent = linkOf(l.src); say("");
    $("mk-form").scrollIntoView({ behavior: "smooth", block: "center" });
  }
  $("mk-name").addEventListener("input", function () { var n = clean($("mk-name").value); $("mk-prev").textContent = n ? linkOf(n) : ""; });
  $("mk-cancel").addEventListener("click", function () { resetForm(); say(""); });
  $("mk-save").addEventListener("click", function () {
    var name = clean($("mk-name").value), type = $("mk-type").value, note = $("mk-note").value.trim().slice(0, 200), req;
    if (!editing && !name) { say("Type a name first (letters, numbers, - or _).", true); return; }
    $("mk-save").disabled = true;
    if (editing) req = sb.from("marketing_links").update({ type: type, note: note }).eq("id", editing.id).select("id");
    else req = sb.from("marketing_links").insert({ src: name, type: type, note: note }).select("id");
    req.then(function (r) {
      $("mk-save").disabled = false;
      if (r.error) { say(r.error.code === "23505" ? "This name already exists. Choose another one." : "Could not save the link: " + r.error.message, true); return; }
      var was = editing; resetForm();
      say(was ? "Saved." : "Link created. Use Copy link or QR code below.");
      load();
    }, function () { $("mk-save").disabled = false; say("Could not save the link. Check your connection.", true); });
  });
  function del(l) {
    if (!window.confirm("Delete the link “" + l.src + "” from this list?\nVisits already counted stay in the statistics.")) return;
    sb.from("marketing_links").delete().eq("id", l.id).select("id").then(function (r) {
      if (r.error) { say("Could not delete: " + r.error.message, true); return; }
      if (editing && editing.id === l.id) resetForm();
      say("Deleted."); load();
    }, function () { say("Could not delete. Check your connection.", true); });
  }

  /* ---- copy + QR ---- */
  function copy(text, b) {
    function done() { var t = b.textContent; b.textContent = "Copied"; setTimeout(function () { b.textContent = t; }, 1500); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { window.prompt("Copy this link:", text); });
    else window.prompt("Copy this link:", text);
  }
  var dq = null;
  function showQr(l) {
    if (!dq) {
      dq = document.createElement("dialog"); dq.id = "mq"; dq.className = "ad";
      dq.innerHTML = "<div class=\"in\"><h2 id=\"mq-h\"></h2><p class=\"sum\" id=\"mq-u\" style=\"word-break:break-all\"></p>" +
        "<div style=\"text-align:center\"><canvas id=\"mq-c\" style=\"width:min(280px,100%);height:auto;border:2px solid var(--ink)\"></canvas></div>" +
        "<p class=\"note\" id=\"mq-n\"></p>" +
        "<div class=\"fbar\" style=\"margin:14px 0 0\"><button class=\"qn sm\" type=\"button\" id=\"mq-dl\">Download PNG</button><button class=\"qn alt sm\" type=\"button\" id=\"mq-cp\">Copy link</button><button class=\"qn alt sm\" type=\"button\" id=\"mq-x\">Close</button></div></div>";
      document.body.appendChild(dq);
      $("mq-x").addEventListener("click", function () { dq.close(); });
      dq.addEventListener("click", function (e) { if (e.target === dq) dq.close(); });
    }
    var url = linkOf(l.src), c = $("mq-c");
    $("mq-h").textContent = "QR code: " + l.src; $("mq-u").textContent = url;
    $("mq-n").textContent = "Print it at least 3 × 3 cm, keep the white border, and test it with your phone before printing many.";
    $("mq-dl").style.display = "";
    if (typeof window.qrcode !== "function") {
      $("mq-n").textContent = "The QR tool could not load. Reload the page and try again.";
      $("mq-dl").style.display = "none"; c.width = c.height = 1;
    } else {
      var qr = window.qrcode(0, "M"); qr.addData(url); qr.make();
      var n = qr.getModuleCount(), q = 4, s = Math.max(6, Math.ceil(880 / (n + q * 2))), size = (n + q * 2) * s;
      c.width = c.height = size;
      var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, size, size); g.fillStyle = "#000";
      for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) if (qr.isDark(r, k)) g.fillRect((k + q) * s, (r + q) * s, s, s);
      $("mq-dl").onclick = function () {
        var a = document.createElement("a"); a.download = "qr-" + l.src + ".png"; a.href = c.toDataURL("image/png");
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
      };
    }
    $("mq-cp").onclick = function () { copy(url, $("mq-cp")); };
    dq.showModal();
  }

  /* ---- controls ---- */
  $("mk-ft").addEventListener("change", drawLinks);
  $("mk-per").addEventListener("change", function () { drawLinks(); drawOther(); });
  $("mk-gf").addEventListener("change", drawGraph);
  $("mk-gr").addEventListener("change", drawGraph);
  $("mk-ref").addEventListener("click", load);
  resetForm();
})();
