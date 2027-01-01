/* Random Trainer: reviews of a training (pandas 1 to 5 + optional comment).
   Shown on the rolled card (index.html) and in the progress window (profile.html).
   Everybody can read; only a logged-in person with at least 1 day done can write. Needs step16-reviews.sql (and step16b).
   Needs auth.js (window.RT_SB, window.RT_USER) and random-training.js (window.RT_CURRENT and the "rt-training" event).
   The panda head picture is img/panda-head.png. The texts and styles are inside this file. */
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var card = $("rc-care"), foot = $("rp-foot");   /* index: rolled card; profile: progress window */
  if (!card && !foot) return;

  var PAGE = 10, HEAD = "img/panda-head.png";   /* the panda head logo is the rating symbol */
  var BELTS = [
    { c: "#ffffff", n: { en: "White belt", es: "Cintur\u00f3n blanco", pl: "Bia\u0142y pas" } },
    { c: "#f5c400", n: { en: "Yellow belt", es: "Cintur\u00f3n amarillo", pl: "\u017b\u00f3\u0142ty pas" } },
    { c: "#1a8f3c", n: { en: "Green belt", es: "Cintur\u00f3n verde", pl: "Zielony pas" } },
    { c: "#1f5fd1", n: { en: "Blue belt", es: "Cintur\u00f3n azul", pl: "Niebieski pas" } },
    { c: "#d62828", n: { en: "Red belt", es: "Cintur\u00f3n rojo", pl: "Czerwony pas" } },
    { c: "#000000", n: { en: "Black belt", es: "Cintur\u00f3n negro", pl: "Czarny pas" } }
  ];

  var L = {
    en: { h: "Reviews", none: "No reviews yet", n1: "{n} review", nn: "{n} reviews",
      flt: "Filter", fpl: "Pandas", fbl: "Belt", fdl: "Period", all: "All", clr: "Clear",
      fpa: "All pandas", fba: "All belts", fda: "All time", fd30: "Last 30 days", fd7: "Last 7 days",
      snew: "Newest", sold: "Oldest", shi: "Highest rating", slo: "Lowest rating",
      cm: "With comment only", mine: "My review", cnt: "{a} of {b}", empty: "No reviews match these filters.", more: "Show more",
      anon: "Anonymous panda", yours: "Your review", hid: "Hidden by Kung Surf Panda", edit: "Edit", del: "Delete", rep: "Report",
      write: "Panda review", editb: "Edit your review", needlog: "Log in to write a review", need1: "Do at least 1 day of this training to write a review.",
      wt: "Write a review", wet: "Edit your review", fr: "Training: {t}", wp: "How many pandas?", wc: "Comment (optional)",
      wph: "What did you like? Keep it short and kind.", save: "Save", cancel: "Cancel", saving: "Saving\u2026", close: "Close",
      e_rate: "Please choose 1 to 5 pandas.", e_not: "Do at least 1 day of this training first.", e_lim: "Too many reviews today. Please try tomorrow.",
      e_gen: "Could not save. Please try again.", e_load: "Could not load the reviews.", delq: "Delete your review?", of5: "{r} of 5 pandas" },
    es: { h: "Opiniones", none: "Todav\u00eda no hay opiniones", n1: "{n} opini\u00f3n", nn: "{n} opiniones",
      flt: "Filtrar", fpl: "Pandas", fbl: "Cintur\u00f3n", fdl: "Periodo", all: "Todos", clr: "Limpiar",
      fpa: "Todos los pandas", fba: "Todos los cinturones", fda: "Todas las fechas", fd30: "\u00daltimos 30 d\u00edas", fd7: "\u00daltimos 7 d\u00edas",
      snew: "M\u00e1s recientes", sold: "M\u00e1s antiguas", shi: "Mejor nota", slo: "Peor nota",
      cm: "Solo con comentario", mine: "Mi opini\u00f3n", cnt: "{a} de {b}", empty: "Ninguna opini\u00f3n coincide con estos filtros.", more: "Mostrar m\u00e1s",
      anon: "Panda an\u00f3nimo", yours: "Tu opini\u00f3n", hid: "Oculta por Kung Surf Panda", edit: "Editar", del: "Borrar", rep: "Informar",
      write: "Opini\u00f3n panda", editb: "Editar tu opini\u00f3n", needlog: "Inicia sesi\u00f3n para escribir una opini\u00f3n", need1: "Haz al menos 1 d\u00eda de este entrenamiento para escribir una opini\u00f3n.",
      wt: "Escribir una opini\u00f3n", wet: "Editar tu opini\u00f3n", fr: "Entrenamiento: {t}", wp: "\u00bfCu\u00e1ntos pandas?", wc: "Comentario (opcional)",
      wph: "\u00bfQu\u00e9 te gust\u00f3? Breve y amable.", save: "Guardar", cancel: "Cancelar", saving: "Guardando\u2026", close: "Cerrar",
      e_rate: "Elige de 1 a 5 pandas.", e_not: "Haz primero al menos 1 d\u00eda de este entrenamiento.", e_lim: "Demasiadas opiniones hoy. Int\u00e9ntalo ma\u00f1ana.",
      e_gen: "No se pudo guardar. Int\u00e9ntalo de nuevo.", e_load: "No se pudieron cargar las opiniones.", delq: "\u00bfBorrar tu opini\u00f3n?", of5: "{r} de 5 pandas" },
    pl: { h: "Opinie", none: "Jeszcze nie ma opinii", n1: "{n} opinia", nn: "Opinie: {n}",
      flt: "Filtruj", fpl: "Pandy", fbl: "Pas", fdl: "Okres", all: "Wszystkie", clr: "Wyczy\u015b\u0107",
      fpa: "Wszystkie pandy", fba: "Wszystkie pasy", fda: "Ca\u0142y czas", fd30: "Ostatnie 30 dni", fd7: "Ostatnie 7 dni",
      snew: "Najnowsze", sold: "Najstarsze", shi: "Najwy\u017csza ocena", slo: "Najni\u017csza ocena",
      cm: "Tylko z komentarzem", mine: "Moja opinia", cnt: "{a} z {b}", empty: "\u017badna opinia nie pasuje do filtr\u00f3w.", more: "Poka\u017c wi\u0119cej",
      anon: "Anonimowa panda", yours: "Twoja opinia", hid: "Ukryta przez Kung Surf Panda", edit: "Edytuj", del: "Usu\u0144", rep: "Zg\u0142o\u015b",
      write: "Opinia pandy", editb: "Edytuj swoj\u0105 opini\u0119", needlog: "Zaloguj si\u0119, aby napisa\u0107 opini\u0119", need1: "Zr\u00f3b co najmniej 1 dzie\u0144 tego treningu, aby napisa\u0107 opini\u0119.",
      wt: "Napisz opini\u0119", wet: "Edytuj swoj\u0105 opini\u0119", fr: "Trening: {t}", wp: "Ile pand?", wc: "Komentarz (opcjonalnie)",
      wph: "Co Ci si\u0119 podoba\u0142o? Kr\u00f3tko i mi\u0142o.", save: "Zapisz", cancel: "Anuluj", saving: "Zapisuj\u0119\u2026", close: "Zamknij",
      e_rate: "Wybierz od 1 do 5 pand.", e_not: "Najpierw zr\u00f3b co najmniej 1 dzie\u0144 tego treningu.", e_lim: "Za du\u017co opinii dzisiaj. Spr\u00f3buj jutro.",
      e_gen: "Nie uda\u0142o si\u0119 zapisa\u0107. Spr\u00f3buj ponownie.", e_load: "Nie uda\u0142o si\u0119 wczyta\u0107 opinii.", delq: "Usun\u0105\u0107 Twoj\u0105 opini\u0119?", of5: "{r} z 5 pand" }
  };
  function lg() { var l = document.documentElement.lang || "en"; return L[l] ? l : "en"; }
  function T(k) { return L[lg()][k]; }
  function F2(s, o) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function beltName(i) { var b = BELTS[i] || BELTS[0]; return b.n[lg()] || b.n.en; }
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function sbc() { return window.RT_SB; }

  /* styles (same look as the rest of the site) */
  var st = document.createElement("style");
  st.textContent =
    ".rscore{display:flex;align-items:center;gap:6px;font:inherit;font-size:.85rem;font-weight:600;color:inherit;background:none;border:0;padding:0}" +
    ".rscore[hidden]{display:none}.rscore img{height:18px;width:auto}" +
    "button.rscore{margin:0 0 10px;padding:2px 0;cursor:pointer}#rt .hero .rscore{color:var(--bg)}#rt .hero .rscore img{background:var(--bg);border-radius:50%;padding:3px;height:24px;box-sizing:border-box}" +
    "#rvw{margin:16px 0;text-align:left}" +
    "#rvw [hidden]{display:none!important}" +
    "#rvw .rvd{border:2px solid var(--ink);border-radius:18px}" +
    "#rvw .rvd>summary{cursor:pointer;padding:12px 16px;font-weight:600;list-style:none}" +
    "#rvw .rvd>summary::-webkit-details-marker{display:none}" +
    "#rvw .rvd>summary::after{content:'\\25BE';float:right}" +
    "#rvw .rvd[open]>summary::after{content:'\\25B4'}" +
    "#rvw .rvd>summary .hd{display:inline-block;height:18px;vertical-align:-4px;margin-right:2px}" +
    "#rvw .rvb{padding:0 16px 14px}" +
    "#rvw .rvbar{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;justify-content:space-between;margin:4px 0 8px}" +
    "#rvw .rvbar select{font:inherit;font-size:.85rem;color:var(--ink);background:var(--bg);border:2px solid var(--ink);border-radius:999px;padding:5px 10px;max-width:100%}" +
    "#rvw .rvch{display:flex;flex-wrap:nowrap;gap:4px;width:100%}" +
    "#rvw .rvch button{flex:1 1 0;min-width:0;font:inherit;font-size:.85rem;font-weight:600;color:var(--ink);background:var(--bg);border:2px solid var(--ink);border-radius:999px;padding:2px 0;cursor:pointer;text-align:center}" +
    "#rvw .rvch button.all{flex:0 0 auto;padding:2px 12px}" +
    "#rvw .rvch button.on{background:var(--ink);color:var(--bg)}" +
    "@media (max-width:360px){#rvw .rvch button{font-size:.78rem}#rvw .rvch button.all{padding:2px 9px}}" +
    "#rvw .rvi{border-top:2px solid #e5e5e5;padding:10px 0}" +
    "#rvw .rvi:first-child{border-top:0}" +
    "#rvw .rvi.hid{opacity:.6}" +
    "#rvw .rvt{display:flex;flex-wrap:wrap;gap:2px 10px;align-items:center;font-size:.88rem}" +
    "#rvw .rvp{white-space:nowrap;display:inline-flex;gap:2px;align-items:center}" +
    "#rvw .hd{height:16px;width:auto;display:block}#rvw .rvp .o{opacity:.2}" +
    "#rvw .rvbd{display:inline-block;width:12px;height:12px;border-radius:50%;border:2px solid var(--ink);vertical-align:-1px;margin-right:4px}" +
    "#rvw .rvx{margin:4px 0 0;font-size:.95rem;white-space:pre-wrap;overflow-wrap:anywhere;max-width:none}" +
    "#rvw .rvm{font-size:.78rem;color:var(--muted)}" +
    "#rvw .rvtag{display:inline-block;background:var(--ink);color:var(--bg);border-radius:999px;padding:1px 9px;font-size:.72rem;font-weight:600}" +
    "#rvw .rvbt{display:flex;flex-wrap:wrap;gap:6px 10px;margin-top:6px;align-items:center}" +
    "#rvw .rvbt .rve,#rvw .rvbt .rvdl{font:inherit;font-weight:600;font-size:.85rem;border:2px solid;border-radius:999px;padding:5px 16px;cursor:pointer}" +
    "#rvw .rvbt .rve{background:#f5c400;border-color:#f5c400;color:#000}" +
    "#rvw .rvbt .rvdl{background:#d62828;border-color:#d62828;color:#fff}" +
    "#rvw .rvl{background:none;border:0;font:inherit;font-size:.85rem;color:var(--muted);text-decoration:underline;cursor:pointer;padding:4px 0}" +
    "#rvw .rvmore{text-align:center;margin:6px 0 0}" +
    "#rvw .rvact{margin:10px 0 0;text-align:center}" +
    "#rvw .rvact .qn.yrev{background:#f5c400;border-color:#f5c400;color:#000}#rvw .rvact .yrev .hd{display:inline-block;height:18px;vertical-align:-3px;margin-right:6px}" +
    "#rvw .rvhint{font-size:.85rem;color:var(--muted);margin:0}" +
    "dialog#rvw-dlg{border:2px solid var(--ink);border-radius:24px;padding:0;width:min(440px,calc(100% - 24px));max-height:calc(100% - 24px);color:var(--ink);background:var(--bg);overflow:auto;text-align:left}" +
    "dialog#rvw-dlg::backdrop{background:rgba(0,0,0,.55)}" +
    "dialog#rvw-dlg:focus,dialog#rvw-dlg:focus-visible{outline:none}" +
    "#rvw-dlg [hidden]{display:none!important}" +
    "#rvw-dlg .qnav{gap:10px}" +
    "#rvw-dlg .fld{margin-top:14px}" +
    "#rvw-dlg .err{margin:10px 0 0;min-height:0}#rvw-dlg .err:empty{display:none}" +
    "#rvw-dlg .rvq{margin:8px 0 6px;font-weight:600}" +
    "#rvw-dlg .rvpk{display:flex;gap:2px;align-items:center;flex-wrap:wrap}" +
    "#rvw-dlg .rvpk button{background:none;border:2px solid transparent;border-radius:12px;padding:4px 5px;cursor:pointer;opacity:.25;line-height:0}" +
    "#rvw-dlg .rvpk button.on{opacity:1}" +
    "#rvw-dlg .rvpk img{height:36px;width:auto;display:block}" +
    "#rvw-dlg .rvv{margin:4px 0 0;font-size:.85rem;color:var(--muted);min-height:1.2em}" +
    "#rvw-dlg .rvcnt{text-align:right;font-size:.8rem;color:var(--muted);margin:4px 0 0}";
  document.head.appendChild(st);

  /* the block under the card (before the "Report a problem" link) */
  var box = document.createElement("div"); box.id = "rvw";
  box.innerHTML =
    '<details class="rvd" id="rvw-d"><summary id="rvw-sum"></summary><div class="rvb">' +
    '<div class="rvbar"><div class="rvch" id="rvw-chips"></div><select id="rvw-fs"></select></div>' +
    '<p class="err" id="rvw-err" role="alert"></p><div id="rvw-list"></div>' +
    '<p class="rvmore"><button class="qb" type="button" id="rvw-more"></button></p></div></details>' +
    '<div class="rvact"><button class="qn alt" type="button" id="rvw-wr" hidden></button><p class="rvhint" id="rvw-hint" hidden></p></div>';
  if (card) card.parentNode.insertBefore(box, card.nextSibling); else foot.parentNode.insertBefore(box, foot);

  /* the write window */
  var dlg = document.createElement("dialog"); dlg.id = "rvw-dlg"; dlg.setAttribute("aria-labelledby", "rvw-dh");
  dlg.innerHTML =
    '<div class="qin"><div class="qtop"><span></span><button class="qx" type="button" id="rvw-dx" aria-label="Close">\u00d7</button></div><div class="step on">' +
    '<h3 id="rvw-dh"></h3><p class="sub" id="rvw-dfor"></p><p class="rvq" id="rvw-dq"></p><div class="rvpk" id="rvw-pk"></div><p class="rvv" id="rvw-pv"></p>' +
    '<label class="fld"><span id="rvw-dl"></span><textarea id="rvw-dt" maxlength="300" rows="3"></textarea></label><p class="rvcnt" id="rvw-dc">0 / 300</p>' +
    '<p class="err" id="rvw-derr" role="alert"></p>' +
    '<div class="qnav"><button class="qb" type="button" id="rvw-dcancel"></button><button class="qn" type="button" id="rvw-dsave"></button></div>' +
    '</div></div>';
  document.body.appendChild(dlg);

  var data = [], F = { pa: "all", so: "new" }, shown = PAGE;
  var askedId = null, req = 0, tries = 0, can = null, rate = null, failed = false;

  function head(cls) { var i = h("img", "hd" + (cls ? " " + cls : "")); i.src = HEAD; i.alt = ""; i.setAttribute("aria-hidden", "true"); return i; }
  function reset() { F = { pa: "all", so: "new" }; shown = PAGE; }
  function pub() { return data.filter(function (r) { return !r.hidden; }); }
  function myRow() { for (var i = 0; i < data.length; i++) if (data[i].mine) return data[i]; return null; }
  function fmtAvg(x) { var s = x.toFixed(1); return lg() === "en" ? s : s.replace(".", ","); }
  function fdate(v) { var loc = { en: "en-GB", es: "es-ES", pl: "pl-PL" }[lg()]; return new Date(v).toLocaleDateString(loc, { day: "numeric", month: "short", year: "numeric" }); }
  function pandas(r) {
    var s = h("span", "rvp"); s.setAttribute("role", "img"); s.setAttribute("aria-label", F2(T("of5"), { r: r }));
    for (var i = 1; i <= 5; i++) s.appendChild(head(i <= r ? "" : "o"));
    return s;
  }

  function fillSel(id, pairs, cur) {
    var sel = $(id); sel.textContent = "";
    pairs.forEach(function (p) { var o = h("option", "", p[1]); o.value = p[0]; sel.appendChild(o); });
    sel.value = String(cur);
  }
  function drawFilters() {
    fillSel("rvw-fs", [["new", T("snew")], ["old", T("sold")], ["hi", T("shi")], ["lo", T("slo")]], F.so);
    var ch = $("rvw-chips"); ch.textContent = "";
    ["all", "5", "4", "3", "2", "1"].forEach(function (v) {
      var b = h("button", (F.pa === v ? "on" : "") + (v === "all" ? (F.pa === v ? " all" : "all") : ""), v === "all" ? T("all") : v); b.type = "button";
      b.setAttribute("aria-pressed", F.pa === v ? "true" : "false"); b.setAttribute("aria-label", v === "all" ? T("fpa") : F2(T("of5"), { r: v }));
      b.addEventListener("click", function () { F.pa = v; shown = PAGE; drawFilters(); drawList(); }); ch.appendChild(b);
    });
    $("rvw-fs").setAttribute("aria-label", T("snew"));
  }

  function rows() {
    var a = data.filter(function (r) { return F.pa === "all" || r.rating === +F.pa; });
    var t = function (r) { return new Date(r.created_at).getTime(); };
    a.sort(function (x, y) {
      if (x.mine !== y.mine) return x.mine ? -1 : 1;   /* my own review always on top */
      if (F.so === "old") return t(x) - t(y);
      if (F.so === "hi") return (y.rating - x.rating) || (t(y) - t(x));
      if (F.so === "lo") return (x.rating - y.rating) || (t(y) - t(x));
      return t(y) - t(x);
    });
    return a;
  }

  function drawSummary() {
    var p = pub(), n = p.length, s = $("rvw-sum"); s.textContent = "";
    s.appendChild(document.createTextNode(T("h") + "  "));
    if (!n) { s.appendChild(h("span", "rvm", T("none"))); return; }
    var sum = 0; p.forEach(function (r) { sum += r.rating; });
    s.appendChild(head()); s.appendChild(document.createTextNode(" " + fmtAvg(sum / n) + " \u00b7 " + F2(T(n === 1 ? "n1" : "nn"), { n: n })));
  }

  function openWrite() {
    var t = window.RT_CURRENT, m = myRow();
    rate = m && m.rating >= 1 ? m.rating : null;
    $("rvw-dh").textContent = m ? T("wet") : T("wt");
    $("rvw-dfor").textContent = t ? F2(T("fr"), { t: (t.en && t.en[0]) || "" }) : "";
    $("rvw-dt").value = m && m.comment ? m.comment : ""; countTxt();
    $("rvw-derr").textContent = ""; $("rvw-dsave").disabled = false; $("rvw-dsave").textContent = T("save");
    drawPick(); if (!dlg.open) dlg.showModal();
  }
  function reportReview(r) {
    var nm = r.name || "Anonymous panda", cm = r.comment ? ' "' + String(r.comment).slice(0, 200) + '"' : "";
    var ctx = "REVIEW REPORT: review by " + nm + " (" + r.rating + "/5)" + cm;
    if (window.RT_REPORT) window.RT_REPORT(ctx);
  }
  function delMine() {
    var t = window.RT_CURRENT, s = sbc(); if (!t || !s) return;
    if (!window.confirm(T("delq"))) return;
    s.rpc("delete_review", { p_training: t.id }).then(function (r) {
      if (r.error) { console.warn("reviews delete:", r.error.message); $("rvw-err").textContent = T("e_gen"); return; }
      $("rvw-err").textContent = ""; askedId = null; onTraining(true); document.dispatchEvent(new CustomEvent("rt-unreviewed", { detail: t.id }));
    }, function () { $("rvw-err").textContent = T("e_gen"); });
  }

  function drawList() {
    var a = rows(), list = $("rvw-list"), n = Math.min(a.length, shown); list.textContent = "";
    if (!a.length && data.length) list.appendChild(h("p", "rvhint", T("empty")));
    for (var i = 0; i < n; i++) (function (r) {
      var it = h("div", "rvi" + (r.hidden ? " hid" : "")), top = h("div", "rvt");
      top.appendChild(pandas(r.rating));
      var who = h("span", "", r.name || T("anon")); who.style.fontWeight = "600"; top.appendChild(who);
      var bt = h("span", "rvm"), bd = h("span", "rvbd"); bd.style.background = (BELTS[r.belt] || BELTS[0]).c;
      bt.appendChild(bd); bt.appendChild(document.createTextNode(beltName(r.belt) + " \u00b7 " + fdate(r.created_at))); top.appendChild(bt);
      if (r.mine) top.appendChild(h("span", "rvtag", T("yours")));
      it.appendChild(top);
      if (r.comment && String(r.comment).trim()) it.appendChild(h("p", "rvx", r.comment));
      if (r.hidden) it.appendChild(h("p", "rvm", T("hid")));
      var ac = h("div", "rvbt");
      if (r.mine) {
        var e = h("button", "rve", T("edit")); e.type = "button"; e.addEventListener("click", openWrite); ac.appendChild(e);
        var d = h("button", "rvdl", T("del")); d.type = "button"; d.addEventListener("click", delMine); ac.appendChild(d);
      } else {
        var rp = h("button", "rvl", T("rep")); rp.type = "button"; rp.addEventListener("click", function () { reportReview(r); }); ac.appendChild(rp);
      }
      it.appendChild(ac); list.appendChild(it);
    })(a[i]);
    $("rvw-more").textContent = T("more"); $("rvw-more").parentNode.hidden = a.length <= shown;
  }

  function drawAct() {
    var w = $("rvw-wr"), hint = $("rvw-hint"), m = myRow();
    w.hidden = true; hint.hidden = true; w.classList.remove("yrev");
    if (window.RT_CURRENT == null) return;
    if (!window.RT_USER) { w.textContent = T("needlog"); w.hidden = false; return; }
    if (m) { w.textContent = T("editb"); w.hidden = false; return; }
    if (can === true) { w.textContent = T("write"); w.insertBefore(head(), w.firstChild); w.classList.add("yrev"); w.hidden = false; return; }
    if (can === false) { hint.textContent = T("need1"); hint.hidden = false; }
  }

  /* average score on the rolled card and in the profile list (needs Step 22); nothing when no reviews */
  var scores = {}, stries = 0, sreq = 0, sbtn = null;
  if (card && $("rtct")) {
    sbtn = h("button", "rscore"); sbtn.type = "button"; sbtn.id = "rc-score"; sbtn.hidden = true;
    $("rtct").parentNode.insertBefore(sbtn, $("rtct").nextSibling);
    sbtn.addEventListener("click", function () { var d = $("rvw-d"); d.open = true; d.scrollIntoView({ behavior: "smooth", block: "start" }); });
  }
  function paintScores() {
    var all = document.querySelectorAll(".rscore[data-score]");
    for (var i = 0; i < all.length; i++) {
      var e = all[i], x = scores[e.getAttribute("data-score")];
      e.textContent = ""; e.hidden = !x;
      if (!x) continue;
      var txt = fmtAvg(+x[0]) + " \u00b7 " + (e === sbtn ? F2(T(x[1] === 1 ? "n1" : "nn"), { n: x[1] }) : x[1]);
      e.appendChild(head()); e.appendChild(h("span", "", txt));
    }
  }
  function loadScores() {
    var s = sbc();
    if (!s) { if (stries++ < 10) setTimeout(loadScores, 400); return; }
    var my = ++sreq;
    s.rpc("review_scores").then(function (r) {
      if (my !== sreq) return;
      if (r.error) { console.warn("review scores:", r.error.message); return; }
      scores = r.data || {}; paintScores();
    }, function () {});
  }
  window.RT_SCORES = paintScores;

  function drawAll() {
    paintScores(); drawFilters(); drawSummary(); drawList(); drawAct();
    $("rvw-err").textContent = failed ? T("e_load") : "";
  }

  /* loading */
  function onTraining(force) {
    var t = window.RT_CURRENT; if (!t || t.id == null) return;
    if (t.id === askedId && !force) { drawAct(); return; }
    if (t.id !== askedId) { reset(); data = []; can = null; failed = false; drawAll(); }
    askedId = t.id; load(t.id);
  }
  function load(id) {
    var s = sbc();
    if (!s) { if (tries++ < 10) setTimeout(function () { if (window.RT_CURRENT && window.RT_CURRENT.id === id) load(id); }, 400); return; }
    tries = 0; var my = ++req;
    s.rpc("training_reviews_list", { p_training: id }).then(function (r) {
      if (my !== req) return;
      if (r.error) { console.warn("reviews:", r.error.message); failed = true; data = []; } else { failed = false; data = r.data || []; }
      drawAll();
    }, function () { if (my !== req) return; failed = true; data = []; drawAll(); });
    if (window.RT_USER) {
      s.rpc("can_review", { p_training: id }).then(function (r) { if (my !== req) return; can = r.error ? false : r.data === true; drawAct(); }, function () { can = null; });
    } else { can = null; }
  }

  /* opened from the yellow "Leave a review" button (training list or progress window) */
  window.RT_REVIEW = function (t) {
    var s = sbc(); if (!s || !t || !window.RT_USER) return;
    window.RT_CURRENT = t; reset(); askedId = t.id; var my = ++req;
    s.rpc("training_reviews_list", { p_training: t.id }).then(function (r) {
      if (my !== req) return;
      failed = !!r.error; data = r.error ? [] : r.data || []; can = true; drawAll(); openWrite();
    }, function () {});
  };

  /* events */
  document.addEventListener("rt-training", function () {
    if (sbtn && window.RT_CURRENT) { sbtn.setAttribute("data-score", window.RT_CURRENT.id); paintScores(); }
    onTraining(false);
  });
  document.addEventListener("rt-reviewed", loadScores);
  document.addEventListener("rt-unreviewed", loadScores);
  document.addEventListener("rt-done", function () {   /* a day was just saved: check again if writing is allowed now */
    var t = window.RT_CURRENT, s = sbc(); if (!t || t.id == null || !s || !window.RT_USER) return;
    var id = t.id, my = req;
    s.rpc("can_review", { p_training: id }).then(function (r) {
      if (window.RT_CURRENT && window.RT_CURRENT.id === id && my === req) { can = r.error ? false : r.data === true; drawAct(); }
    }, function () {});
  });
  document.addEventListener("rt-auth", function () { askedId = null; onTraining(true); });
  new MutationObserver(function () { drawAll(); if (dlg.open) texts(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  $("rvw-fs").addEventListener("change", function () { F.so = this.value; shown = PAGE; drawList(); });
  $("rvw-more").addEventListener("click", function () { shown += PAGE; drawList(); });

  $("rvw-wr").addEventListener("click", function () {
    if (!window.RT_USER) { var b = $("lgopen"); if (b) b.click(); return; }
    openWrite();
  });

  /* the write window */
  function texts() {
    $("rvw-dq").textContent = T("wp"); $("rvw-dl").textContent = T("wc"); $("rvw-dt").placeholder = T("wph");
    $("rvw-dcancel").textContent = T("cancel"); $("rvw-dsave").textContent = T("save"); $("rvw-dx").setAttribute("aria-label", T("close"));
    var m = myRow(), t = window.RT_CURRENT;
    $("rvw-dh").textContent = m ? T("wet") : T("wt");
    $("rvw-dfor").textContent = t ? F2(T("fr"), { t: (t.en && t.en[0]) || "" }) : "";
    drawPick();
  }
  function countTxt() { $("rvw-dc").textContent = $("rvw-dt").value.length + " / 300"; }
  function drawPick() {
    var pk = $("rvw-pk"); pk.textContent = "";
    for (var k = 1; k <= 5; k++) (function (k) {
      var b = h("button", rate !== null && k <= rate ? "on" : ""); b.type = "button"; b.appendChild(head());
      b.setAttribute("aria-label", F2(T("of5"), { r: k })); b.setAttribute("aria-pressed", rate === k ? "true" : "false");
      b.addEventListener("click", function () { rate = k; drawPick(); }); pk.appendChild(b);
    })(k);
    $("rvw-pv").textContent = rate === null ? "" : F2(T("of5"), { r: rate });
  }
  function closeW() { if (dlg.open) dlg.close(); }
  $("rvw-dx").addEventListener("click", closeW); $("rvw-dcancel").addEventListener("click", closeW);
  dlg.addEventListener("click", function (e) { if (e.target === dlg) closeW(); });
  $("rvw-dt").addEventListener("input", countTxt);

  $("rvw-dsave").addEventListener("click", function () {
    var s = sbc(), t = window.RT_CURRENT, er = $("rvw-derr"), b = this;
    if (rate === null || rate < 1) { er.textContent = T("e_rate"); return; }
    if (!s || !t || !window.RT_USER) { er.textContent = T("e_gen"); return; }
    er.textContent = ""; b.disabled = true; b.textContent = T("saving");
    var back = function (msg) { b.disabled = false; b.textContent = T("save"); er.textContent = msg; };
    s.rpc("save_review", { p_training: t.id, p_rating: rate, p_comment: $("rvw-dt").value.trim().slice(0, 300) }).then(function (r) {
      if (r.error) { console.warn("reviews save:", r.error.message); back(T("e_gen")); return; }
      if (r.data === "ok") { closeW(); b.disabled = false; b.textContent = T("save"); askedId = null; onTraining(true); var d = $("rvw-d"); if (d) d.open = true; document.dispatchEvent(new CustomEvent("rt-reviewed", { detail: t.id })); return; }
      back(r.data === "not_done" ? T("e_not") : r.data === "limit" ? T("e_lim") : T("e_gen"));
    }, function () { back(T("e_gen")); });
  });

  if (sbtn && window.RT_CURRENT) sbtn.setAttribute("data-score", window.RT_CURRENT.id);
  drawAll();
  onTraining(false);
  loadScores();
})();
