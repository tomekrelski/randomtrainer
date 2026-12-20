/* Random Trainer: "Report a problem" on the rolled card (index.html) and in the progress window (profile.html);
   also used for "Report" on a review (window.RT_REPORT, called by reviews.js).
   Only logged-in people can report. Needs step14-reports.sql. The texts and styles are inside this file. */
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var card = $("rc-care"), foot = $("rp-foot");   /* index: rolled card; profile: progress window */
  if (!card && !foot) return;

  var L = {
    en: { link: "Report a problem", h: "Report a problem", fr: "Training: {t}", lbl: "What is wrong?", ph: "For example: a spelling mistake, unclear text, something unsafe…",
      send: "Send report", cancel: "Cancel", e1: "Please write what is wrong.", e2: "Could not send. Please try again later.",
      okh: "Thank you!", okp: "I will check your report.", close: "Close",
      lh: "Log in to report a problem", lp: "Reports are only for logged-in people, so I can answer you if needed.", lb: "Log in" },
    es: { link: "Informar de un problema", h: "Informar de un problema", fr: "Entrenamiento: {t}", lbl: "¿Qué está mal?", ph: "Por ejemplo: una falta de ortografía, un texto poco claro, algo inseguro…",
      send: "Enviar informe", cancel: "Cancelar", e1: "Escribe qué está mal.", e2: "No se pudo enviar. Inténtalo más tarde.",
      okh: "¡Gracias!", okp: "Revisaré tu informe.", close: "Cerrar",
      lh: "Inicia sesión para informar de un problema", lp: "Los informes son solo para personas con sesión iniciada, así puedo responderte si hace falta.", lb: "Iniciar sesión" },
    pl: { link: "Zgłoś problem", h: "Zgłoś problem", fr: "Trening: {t}", lbl: "Co jest nie tak?", ph: "Na przykład: literówka, niejasny tekst, coś niebezpiecznego…",
      send: "Wyślij zgłoszenie", cancel: "Anuluj", e1: "Napisz, co jest nie tak.", e2: "Nie udało się wysłać. Spróbuj później.",
      okh: "Dziękuję!", okp: "Sprawdzę Twoje zgłoszenie.", close: "Zamknij",
      lh: "Zaloguj się, aby zgłosić problem", lp: "Zgłoszenia są tylko dla zalogowanych osób, żebym mógł Ci odpowiedzieć w razie potrzeby.", lb: "Zaloguj się" }
  };
  function lg() { var l = document.documentElement.lang || "en"; return L[l] ? l : "en"; }
  function T(k) { return L[lg()][k]; }

  /* styles (same look as the login window) */
  var st = document.createElement("style");
  st.textContent =
    "#rcrep{text-align:center;margin:8px 0 0}" +
    "dialog#rep{border:2px solid var(--ink);border-radius:24px;padding:0;width:min(440px,calc(100% - 24px));max-height:calc(100% - 24px);color:var(--ink);background:var(--bg);overflow:auto;text-align:left}" +
    "dialog#rep::backdrop{background:rgba(0,0,0,.55)}" +
    "dialog#rep:focus,dialog#rep:focus-visible{outline:none}" +
    "#rep [hidden]{display:none!important}" +
    "#rep .qnav{gap:10px}" +
    "#rep .fld{margin-top:8px}" +
    "#rep .err{margin:10px 0 0;min-height:0}#rep .err:empty{display:none}";
  document.head.appendChild(st);

  /* the link under the card */
  var p = document.createElement("p"); p.id = "rcrep";
  var link = document.createElement("button"); link.type = "button"; link.className = "qb"; link.id = "rc-rep";
  p.appendChild(link);
  if (card) card.parentNode.insertBefore(p, card.nextSibling);
  else { p.style.margin = "0"; foot.appendChild(p); }   /* bottom of the progress window */

  /* the window */
  var dlg = document.createElement("dialog"); dlg.id = "rep"; dlg.setAttribute("aria-labelledby", "rep-h");
  dlg.innerHTML =
    '<div class="qin"><div class="qtop"><span></span><button class="qx" type="button" id="rep-x" aria-label="Close">×</button></div>' +
    '<div class="step on">' +
    '<div id="rep-form"><h3 id="rep-h"></h3><p class="sub" id="rep-for"></p>' +
    '<label class="fld"><span id="rep-l"></span><textarea id="rep-t" maxlength="1000" rows="4"></textarea></label>' +
    '<p class="err" id="rep-err" role="alert"></p>' +
    '<div class="qnav"><button class="qb" type="button" id="rep-c"></button><button class="qn" type="button" id="rep-s"></button></div></div>' +
    '<div id="rep-login" hidden><h3 id="rep-lh"></h3><p class="sub" id="rep-lp"></p><div class="qnav"><button class="qn" type="button" id="rep-lb"></button></div></div>' +
    '<div id="rep-ok" hidden><h3 id="rep-oh"></h3><p class="sub" id="rep-op"></p><div class="qnav"><button class="qn" type="button" id="rep-oc"></button></div></div>' +
    '</div></div>';
  document.body.appendChild(dlg);

  function view(v) { ["form", "login", "ok"].forEach(function (n) { $("rep-" + n).hidden = n !== v; }); }
  function texts() {
    link.textContent = T("link");
    $("rep-h").textContent = T("h"); $("rep-l").textContent = T("lbl"); $("rep-t").placeholder = T("ph");
    $("rep-c").textContent = T("cancel"); $("rep-s").textContent = T("send");
    $("rep-lh").textContent = T("lh"); $("rep-lp").textContent = T("lp"); $("rep-lb").textContent = T("lb");
    $("rep-oh").textContent = T("okh"); $("rep-op").textContent = T("okp"); $("rep-oc").textContent = T("close");
    var t = window.RT_CURRENT; $("rep-for").textContent = t ? T("fr").replace("{t}", function () { return (t.en && t.en[0]) || ""; }) : "";
  }
  texts();
  new MutationObserver(texts).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  var ctxText = "";   /* set by reviews.js when a review is reported: added in front of the message */
  function open() {
    texts(); $("rep-err").textContent = ""; $("rep-t").value = ""; $("rep-s").disabled = false;
    $("rep-t").maxLength = ctxText ? Math.max(100, 1000 - ctxText.length - 2) : 1000;
    view(window.RT_USER ? "form" : "login");
    if (!dlg.open) dlg.showModal();
  }
  function close() { if (dlg.open) dlg.close(); }

  link.addEventListener("click", function () { ctxText = ""; open(); });
  window.RT_REPORT = function (ctx) { ctxText = String(ctx || "").slice(0, 300); open(); };   /* used by reviews.js */
  $("rep-x").addEventListener("click", close); $("rep-c").addEventListener("click", close); $("rep-oc").addEventListener("click", close);
  dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
  $("rep-lb").addEventListener("click", function () { close(); var b = $("lgopen"); if (b) b.click(); });

  $("rep-s").addEventListener("click", function () {
    var msg = $("rep-t").value.trim(), c = window.RT_SB, u = window.RT_USER, t = window.RT_CURRENT, er = $("rep-err");
    if (!msg) { er.textContent = T("e1"); return; }
    if (!c || !u || !t) { er.textContent = T("e2"); return; }
    er.textContent = ""; $("rep-s").disabled = true;
    c.from("training_reports").insert({ user_id: u.id, training_id: t.id, training_title: (t.en && t.en[0]) || "", lang: lg(), message: (ctxText ? ctxText + "\n\n" + msg : msg).slice(0, 1000) }).then(function (r) {
      if (r.error) { console.warn("report:", r.error.message); er.textContent = T("e2"); $("rep-s").disabled = false; return; }
      view("ok");
    }, function () { er.textContent = T("e2"); $("rep-s").disabled = false; });
  });
})();
