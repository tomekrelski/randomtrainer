/* Book now: calendar first (day, length, hour, name), questions are optional after */
(function () {
  var U = "https://aomgjisxqfnhmuhvgcrf.supabase.co/rest/v1/rpc/", K = "sb_publishable_IZa8yZl1T15_Qg1GQ3show_e1H21x-u";
  var TX = {
    en: ["Book a training", "Tarifa time", "1 hour", "2 hours", "All day", "Booked", "Not available", "Choose a day with a dot.", "Name", "WhatsApp or e-mail", "Book this time", "Booked!", "Message me on WhatsApp", "Tell me more about you", "No time fits? Answer a few questions", "Enter your name and contact.", "That did not work. The time may be taken. Try again.", "No free time of this length on this day.", "Hi! I booked"],
    es: ["Reserva un entrenamiento", "Hora de Tarifa", "1 hora", "2 horas", "Todo el día", "Reservado", "No disponible", "Elige un día con punto.", "Nombre", "WhatsApp o email", "Reservar esta hora", "¡Reservado!", "Escríbeme por WhatsApp", "Cuéntame más sobre ti", "¿Ninguna hora te va bien? Responde unas preguntas", "Escribe tu nombre y contacto.", "No ha funcionado. Puede que la hora ya esté ocupada. Inténtalo otra vez.", "No hay hueco de esta duración ese día.", "¡Hola! He reservado"],
    pl: ["Zarezerwuj trening", "Czas w Tarifie", "1 godzina", "2 godziny", "Cały dzień", "Zajęte", "Niedostępne", "Wybierz dzień z kropką.", "Imię", "WhatsApp lub e-mail", "Rezerwuję ten termin", "Zarezerwowane!", "Napisz do mnie na WhatsApp", "Opowiedz mi więcej o sobie", "Żaden termin nie pasuje? Odpowiedz na kilka pytań", "Wpisz imię i kontakt.", "Nie udało się. Termin może być już zajęty. Spróbuj ponownie.", "Brak wolnego czasu tej długości w tym dniu.", "Cześć! Rezerwacja:"]
  };
  var d, L, T, month, rows = [], day = null, len = 1, skip = false;
  function p(n) { return (n < 10 ? "0" : "") + n; }
  function iso(x) { return x.getFullYear() + "-" + p(x.getMonth() + 1) + "-" + p(x.getDate()); }
  function rpc(f, b) { return fetch(U + f, { method: "POST", headers: { apikey: K, "Content-Type": "application/json" }, body: JSON.stringify(b) }).then(function (r) { if (!r.ok) throw 0; return r.status === 204 ? null : r.json(); }); }
  function el(tag, text, cls, fn) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; if (tag === "button") e.type = "button"; if (fn) e.onclick = fn; return e; }
  function nice(s) { return new Date(s + "T12:00").toLocaleDateString(L, { weekday: "long", day: "numeric", month: "long" }); }
  function questions(info) { window.RT_BOOKED = info && info.hours ? info : null; d.close(); skip = true; document.querySelector("a.cta").click(); skip = false; }
  function of(s) { return rows.filter(function (r) { return r.day === s; }); }
  function starts(s) {
    var a = of(s), free = a.filter(function (r) { return r.state === "free"; }).map(function (r) { return r.hour; });
    if (len === 0) return a.length && free.length === a.length ? [free] : [];
    return free.map(function (h) { var x = []; for (var i = 0; i < len; i++) x.push(h + i); return x; }).filter(function (x) { return x.every(function (h) { return free.indexOf(h) > -1; }); });
  }
  function load() {
    var y = month.getFullYear(), m = month.getMonth();
    rows = []; day = null; draw();
    rpc("cal_month", { p_from: iso(month), p_to: iso(new Date(y, m + 1, 0)) }).then(function (r) { rows = r; draw(); }).catch(function () {});
  }
  function move(n) { month = new Date(month.getFullYear(), month.getMonth() + n, 1); load(); }
  function draw() {
    d.textContent = "";
    var y = month.getFullYear(), m = month.getMonth(), head = el("div", null, "calhead"), g = el("div", null, "calg"), i;
    d.append(el("button", "×", "calx", function () { d.close(); }), el("h2", T[0]), el("p", T[1], "calsub"));
    head.append(el("button", "‹", "calb", function () { move(-1); }), el("b", month.toLocaleDateString(L, { month: "long", year: "numeric" })), el("button", "›", "calb", function () { move(1); }));
    for (i = 0; i < 7; i++) g.append(el("small", new Date(2024, 0, 1 + i).toLocaleDateString(L, { weekday: "narrow" })));
    for (i = 0; i < (month.getDay() + 6) % 7; i++) g.append(el("span"));
    for (i = 1; i <= new Date(y, m + 1, 0).getDate(); i++) (function (s, n) {
      var a = of(s), free = a.some(function (r) { return r.state === "free"; });
      var full = !free && a.some(function (r) { return r.state === "booked"; });
      var b = el("button", n, "calday" + (free ? " calfree" : full ? " calfull" : "") + (s === day ? " on" : ""), function () { day = s; draw(); });
      b.setAttribute("aria-label", nice(s)); g.append(b);
    })(y + "-" + p(m + 1) + "-" + p(i), i);
    var lens = el("div", null, "calrow");
    [[1, T[2]], [2, T[3]], [0, T[4]]].forEach(function (o) { lens.append(el("button", o[1], "calb" + (len === o[0] ? " on" : ""), function () { len = o[0]; draw(); })); });
    var h = el("div", null, "calhours");
    if (!day) h.append(el("p", T[7]));
    else {
      h.append(el("b", nice(day)));
      var ok = starts(day), a = of(day);
      if (!a.length) h.append(el("p", T[6]));
      else if (!ok.length) h.append(el("p", T[17]));
      if (len) a.forEach(function (r) {
        var x = ok.filter(function (v) { return v[0] === r.hour; })[0];
        if (!x && r.state === "free") return;
        var b = el("button", r.hour + ":00" + (x ? "" : "  " + T[r.state === "booked" ? 5 : 6]), "calslot", x ? function () { form(x); } : null);
        b.disabled = !x; h.append(b);
      });
      else if (ok.length) h.append(el("button", T[4] + " (" + ok[0].join(":00, ") + ":00)", "calslot", function () { form(ok[0]); }));
    }
    d.append(head, g, lens, h, el("button", T[14], "callink", questions));
  }
  function form(hours) {
    var box = d.querySelector(".calhours"), when = nice(day) + ", " + hours[0] + ":00–" + (hours[hours.length - 1] + 1) + ":00";
    var u = window.RT_USER, m = (u && u.user_metadata) || {};
    function field(label, v, max) { var l = el("label", label), f = el("input"); f.value = v; f.maxLength = max; l.append(f); box.append(l); return f; }
    box.textContent = ""; box.append(el("b", when));
    var n = field(T[8], String(m.given_name || m.name || "").split(" ")[0], 80), c = field(T[9], (u && u.email) || "", 120), err = el("p", "", "calerr");
    var go = el("button", T[10], "calslot on", function () {
      if (!n.value.trim() || !c.value.trim()) { err.textContent = T[15]; return; }
      go.disabled = true;
      rpc("cal_book", { p_day: day, p_hours: hours, p_name: n.value.trim(), p_contact: c.value.trim(), p_user: u ? u.id : null }).then(function () {
        var a = el("a", T[12], "calslot on");
        a.href = "https://wa.me/34610017397?text=" + encodeURIComponent(T[18] + " " + when + " (" + n.value.trim() + ")"); a.target = "_blank"; a.rel = "noopener";
        box.textContent = ""; box.append(el("b", T[11] + " " + when), a, el("button", T[13], "callink", function () { questions({ day: day, hours: hours, name: n.value.trim(), contact: c.value.trim() }); }));
      }).catch(function () { err.textContent = T[16]; go.disabled = false; });
    });
    box.append(err, go, el("button", "‹", "calb", draw));
    box.scrollIntoView({ block: "nearest" });
  }
  document.addEventListener("click", function (e) {
    var cta = e.target.closest && e.target.closest("a.cta");
    if (!cta || skip) return;
    e.preventDefault(); e.stopPropagation();
    if (e.isTrusted && window.RT_TRACK) window.RT_TRACK("book_click");
    if (!d) { d = el("dialog", null, "cal"); document.body.append(d); }
    L = TX[document.documentElement.lang] ? document.documentElement.lang : "en"; T = TX[L];
    var now = new Date(); month = new Date(now.getFullYear(), now.getMonth(), 1);
    load(); d.showModal();
  }, true);
})();
