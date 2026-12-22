/* Book now: calendar first (day, length, hour, name), questions are optional after */
(function () {
  var U = "https://aomgjisxqfnhmuhvgcrf.supabase.co/rest/v1/rpc/", K = "sb_publishable_IZa8yZl1T15_Qg1GQ3show_e1H21x-u";
  var TX = {
    en: ["Book a training", "Tarifa time", "1 hour", "2 hours", "All day", "Booked", "Not available", "Choose a day with a dot.", "Name", "WhatsApp or e-mail", "Book this time", "Booked!", "Message me on WhatsApp", "Tell me more about you", "No time fits? Answer a few questions", "Enter your name and contact.", "That did not work. The time may be taken. Try again.", "No free time of this length on this day.", "Hi! I booked", "Not enough free time from here. Choose another start.", "3 hours", "Custom", "hours"],
    es: ["Reserva un entrenamiento", "Hora de Tarifa", "1 hora", "2 horas", "Todo el día", "Reservado", "No disponible", "Elige un día con punto.", "Nombre", "WhatsApp o email", "Reservar esta hora", "¡Reservado!", "Escríbeme por WhatsApp", "Cuéntame más sobre ti", "¿Ninguna hora te va bien? Responde unas preguntas", "Escribe tu nombre y contacto.", "No ha funcionado. Puede que la hora ya esté ocupada. Inténtalo otra vez.", "No hay hueco de esta duración ese día.", "¡Hola! He reservado", "No hay tiempo libre suficiente desde esta hora. Elige otra.", "3 horas", "Otra", "horas"],
    pl: ["Zarezerwuj trening", "Czas w Tarifie", "1 godzina", "2 godziny", "Cały dzień", "Zajęte", "Niedostępne", "Wybierz dzień z kropką.", "Imię", "WhatsApp lub e-mail", "Rezerwuję ten termin", "Zarezerwowane!", "Napisz do mnie na WhatsApp", "Opowiedz mi więcej o sobie", "Żaden termin nie pasuje? Odpowiedz na kilka pytań", "Wpisz imię i kontakt.", "Nie udało się. Termin może być już zajęty. Spróbuj ponownie.", "Brak wolnego czasu tej długości w tym dniu.", "Cześć! Rezerwacja:", "Za mało wolnego czasu od tej godziny. Wybierz inną.", "3 godziny", "Inne", "godz."]
  };
  var d, L, T, month, rows = [], day = null, len = 1, custom = false, many = 4, skip = false, start = null, who = null;   /* start and typed name stay when the length changes */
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
    rows = []; day = null; start = null; draw();
    rpc("cal_month", { p_from: iso(month), p_to: iso(new Date(y, m + 1, 0)) }).then(function (r) { rows = r; draw(); }).catch(function () {});
  }
  function move(n) { month = new Date(month.getFullYear(), month.getMonth() + n, 1); load(); }
  function draw() {
    var top = d.scrollTop;   /* do not jump to the top after a tap */
    d.textContent = "";
    var y = month.getFullYear(), m = month.getMonth(), head = el("div", null, "calhead"), g = el("div", null, "calg"), i;
    d.append(el("button", "×", "calx", function () { d.close(); }), el("h2", T[0]), el("p", T[1], "calsub"));
    head.append(el("button", "‹", "calb", function () { move(-1); }), el("b", month.toLocaleDateString(L, { month: "long", year: "numeric" })), el("button", "›", "calb", function () { move(1); }));
    for (i = 0; i < 7; i++) g.append(el("small", new Date(2024, 0, 1 + i).toLocaleDateString(L, { weekday: "narrow" })));
    for (i = 0; i < (month.getDay() + 6) % 7; i++) g.append(el("span"));
    for (i = 1; i <= new Date(y, m + 1, 0).getDate(); i++) (function (s, n) {
      var a = of(s), free = a.some(function (r) { return r.state === "free"; });
      var full = !free && a.some(function (r) { return r.state === "booked"; });
      var b = el("button", n, "calday" + (free ? " calfree" : full ? " calfull" : "") + (s === day ? " on" : ""), function () { day = s; start = null; draw(); });
      b.setAttribute("aria-label", nice(s)); g.append(b);
    })(y + "-" + p(m + 1) + "-" + p(i), i);
    var lens = el("div", null, "calrow");
    [[1, T[2]], [2, T[3]], [3, T[20]], ["c", T[21]], [0, T[4]]].forEach(function (o) {
      var on = o[0] === "c" ? custom : !custom && len === o[0];
      lens.append(el("button", o[1], "calb" + (on ? " on" : ""), function () { custom = o[0] === "c"; len = custom ? many : o[0]; draw(); }));
    });
    if (custom) {
      var step = el("div", null, "calrow"), set = function (v) { many = len = Math.min(12, Math.max(1, v)); draw(); };
      step.append(el("button", "−", "calb", function () { set(many - 1); }), el("b", many + " " + T[22]), el("button", "+", "calb", function () { set(many + 1); }));
      lens.append(step);
    }
    var h = el("div", null, "calhours"), chosen = null;
    if (!day) h.append(el("p", T[7]));
    else {
      h.append(el("b", nice(day)));
      var ok = starts(day), a = of(day);
      if (!a.length) h.append(el("p", T[6]));
      else if (!ok.length) h.append(el("p", T[17]));
      if (len) {
        var grid = el("div", null, "caltimes");
        a.forEach(function (r) {
          var x = ok.filter(function (v) { return v[0] === r.hour; })[0];
          if (x && r.hour === start) chosen = x;
          var b = el("button", r.hour + ":00", "calslot" + (chosen && chosen === x ? " on" : ""), function () { start = r.hour; draw(); });
          if (r.state !== "free") b.append(el("small", T[r.state === "booked" ? 5 : 6]));
          b.disabled = !x; grid.append(b);
        });
        h.append(grid);
        if (start !== null && !chosen && ok.length) h.append(el("p", T[19]));
      } else if (ok.length) {
        if (start !== null) chosen = ok[0];
        h.append(el("button", T[4] + " (" + ok[0][0] + ":00–" + (ok[0][ok[0].length - 1] + 1) + ":00)", "calslot" + (chosen ? " on" : ""), function () { start = ok[0][0]; draw(); }));
      }
    }
    d.append(head, g, lens, h);
    if (chosen) form(h, chosen);
    d.append(el("button", T[14], "callink", questions));
    d.scrollTop = top;
  }
  function form(h, hours) {
    var box = el("div"), when = nice(day) + ", " + hours[0] + ":00–" + (hours[hours.length - 1] + 1) + ":00";
    var u = window.RT_USER, m = (u && u.user_metadata) || {};
    if (!who) who = { n: String(m.given_name || m.name || "").split(" ")[0], c: (u && u.email) || "" };
    function field(label, key, max) { var l = el("label", label), f = el("input"); f.value = who[key]; f.maxLength = max; f.oninput = function () { who[key] = f.value; }; l.append(f); box.append(l); return f; }
    box.append(el("b", when));
    var n = field(T[8], "n", 80), c = field(T[9], "c", 120), err = el("p", "", "calerr");
    var go = el("button", T[10], "calslot on", function () {
      if (!n.value.trim() || !c.value.trim()) { err.textContent = T[15]; return; }
      go.disabled = true;
      var date = day, info = { day: date, hours: hours, allDay: len === 0, name: n.value.trim(), contact: c.value.trim() };
      rpc("cal_book", { p_day: date, p_hours: hours, p_name: info.name, p_contact: info.contact, p_user: u ? u.id : null }).then(function () {
        var a = el("a", T[12], "calslot on");
        a.href = "https://wa.me/34610017397?text=" + encodeURIComponent(T[18] + " " + when + " (" + info.name + ")"); a.target = "_blank"; a.rel = "noopener";
        start = null; d.textContent = "";
        d.append(el("button", "×", "calx", function () { d.close(); }), el("h2", T[11]), el("p", when), a, el("button", T[13], "callink", function () { questions(info); }));
      }).catch(function () { err.textContent = T[16]; go.disabled = false; });
    });
    box.append(err, go); h.append(box);
  }
  document.addEventListener("click", function (e) {
    var cta = e.target.closest && e.target.closest("a.cta");
    if (!cta || skip) return;
    e.preventDefault(); e.stopPropagation();
    if (e.isTrusted && window.RT_TRACK) window.RT_TRACK("book_click");
    if (!d) { d = el("dialog", null, "cal"); document.body.append(d); }
    L = TX[document.documentElement.lang] ? document.documentElement.lang : "en"; T = TX[L];
    who = null; var now = new Date(); month = new Date(now.getFullYear(), now.getMonth(), 1);
    load(); d.showModal();
  }, true);
})();
