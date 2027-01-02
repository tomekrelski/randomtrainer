/* Admin: Calendar tab (free times, blocks, bookings) */
(function () {
  if (!window.supabase) return;
  var sb = window.supabase.createClient("https://aomgjisxqfnhmuhvgcrf.supabase.co", "sb_publishable_IZa8yZl1T15_Qg1GQ3show_e1H21x-u", { auth: { flowType: "implicit", detectSessionInUrl: false, persistSession: true, autoRefreshToken: false } });
  var tabs = document.querySelector(".tabs"), btn = document.createElement("button"), box = document.createElement("div");
  btn.type = "button"; btn.id = "tb-cal"; btn.className = "qn alt sm"; btn.textContent = "Calendar"; tabs.insertBefore(btn, tabs.children[1]);
  box.id = "tab-cal"; box.hidden = true; tabs.parentNode.append(box);
  function field(l, t) { return "<label>" + l + " <input type='" + t + "' id='c-" + l.toLowerCase().replace(" ", "") + "'></label>"; }
  box.innerHTML = "<h2>My calendar</h2><div id='c-view'></div><h2>Bookings</h2><div class='fbar'><span id='c-bkf' class='calrow'></span><input type='search' id='c-bkq' placeholder='Search name or email' aria-label='Search bookings'><button type='button' class='qn alt sm' id='c-bksel'>Select</button></div><div id='c-bk'></div><h2>Add free times (when I can give lessons)</h2><p>Tarifa time, whole hours. 10 to 13 means 10:00, 11:00, 12:00.</p><div class='calrow'>" +
    field("From date", "date") + field("To date", "date") + field("From hour", "number") + field("To hour", "number") + "</div><div class='calrow'>" +
    ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map(function (n, i) { return "<label>" + n + "<input type='checkbox' class='c-wd' value='" + i + "' checked></label>"; }).join("") +
    "</div><div class='calrow'><button type='button' class='qn sm' id='c-add'>Add free times</button><button type='button' class='qn sm' id='c-addall'>Add all day (9–21)</button><button type='button' class='qn alt sm' id='c-block'>Block</button><button type='button' class='qn alt sm' id='c-blockall'>Block all day</button><button type='button' class='qn alt sm' id='c-del'>Remove free times</button></div><p id='c-msg' role='status' style='position:fixed;left:16px;right:16px;bottom:16px;z-index:50;margin:0;padding:14px;border-radius:14px;background:#000;color:#fff;border:2px solid #fff;text-align:center;display:none'></p><p>Block uses the dates and hours (every day; hours 0 to 24 = whole day). Weekdays are only for adding and removing.</p><h2>Blocks</h2><div id='c-bl'></div>";
  function $(id) { return document.getElementById(id); }
  $("c-fromhour").value = 10; $("c-tohour").value = 13;
  var timer;
  function say(t) { var m = $("c-msg"); m.textContent = t; m.style.display = "block"; clearTimeout(timer); timer = setTimeout(function () { m.style.display = "none"; }, 5000); }
  function row(to, text, buttons) {
    var r = document.createElement("div"); r.className = "calrow"; r.append(text);
    buttons.forEach(function (b) { var x = document.createElement("button"); x.type = "button"; x.className = "qn alt sm"; x.textContent = b[0]; x.onclick = b[1]; r.append(x); });
    $(to).append(r);
  }
  function done(r, text) { say(r.error ? "Error: " + r.error.message : typeof text === "string" ? text : "✓ Done."); load(); document.dispatchEvent(new Event("ad-cal")); }
  var month = null, day = null, data = [[], [], []];
  function el(tag, text, cls, fn) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; if (tag === "button") { e.type = "button"; e.onclick = fn; } return e; }
  function span(k) { return k.hours[0] + ":00–" + (k.hours[k.hours.length - 1] + 1) + ":00"; }
  function blocked(d, h) { return data[1].some(function (b) { return d >= b.from_date && d <= b.to_date && h >= b.from_hour && h < b.to_hour; }); }
  function cancel(k) { if (window.confirm("Cancel the booking of " + k.name + "?")) sb.from("cal_bookings").delete().eq("id", k.id).then(done); }
  function view() {
    var v = $("c-view"), y = month.getUTCFullYear(), m = month.getUTCMonth(), head = el("div", null, "calhead"), g = el("div", null, "calg"), i;
    function move(n) { month = new Date(Date.UTC(y, m + n, 1)); day = null; view(); }
    v.textContent = "";
    head.append(el("button", "‹", "calb", function () { move(-1); }), el("b", month.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })), el("button", "›", "calb", function () { move(1); }));
    ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].forEach(function (n) { g.append(el("small", n)); });
    for (i = 0; i < (month.getUTCDay() + 6) % 7; i++) g.append(el("span"));
    for (i = 1; i <= new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); i++) (function (d, n) {
      var booked = data[0].some(function (k) { return k.day === d; }), free = data[2].some(function (s) { return s.day === d && !blocked(d, s.hour); });
      g.append(el("button", n, "calday" + (booked ? " calbooked" : free ? " calfree" : "") + (d === day ? " calsel" : ""), function () { day = d; view(); }));
    })(new Date(Date.UTC(y, m, i)).toISOString().slice(0, 10), i);
    v.append(head, g, el("p", "Black = has a booking. Circle = free times. Tap a day."));
    if (!day) return;
    v.append(el("b", day));
    var list = [];
    data[0].forEach(function (k) { if (k.day === day) list.push([k.hours[0], span(k) + " · " + k.name + " · " + k.contact, "Cancel", function () { cancel(k); }]); });
    data[2].forEach(function (s) { if (s.day === day) list.push([s.hour, s.hour + ":00 · " + (blocked(day, s.hour) ? "blocked" : "free"), "Remove", function () { sb.from("cal_slots").delete().eq("day", day).eq("hour", s.hour).is("booking_id", null).then(done); }]); });
    list.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (x) { var r = el("div", null, "calrow"); r.append(el("span", x[1]), el("button", x[2], "qn alt sm", x[3])); v.append(r); });
    if (!list.length) v.append(el("p", "Nothing on this day."));
  }
  function form() {
    var a = $("c-fromdate").value, b = $("c-todate").value || a, h1 = +$("c-fromhour").value, h2 = +$("c-tohour").value;
    if (!a || b < a || !(h1 >= 0 && h2 > h1 && h2 <= 24)) { say("Check the dates and hours."); return null; }
    var wd = [].map.call(box.querySelectorAll(".c-wd:checked"), function (x) { return +x.value; }), days = [], hours = [];
    for (var x = new Date(a + "T12:00Z"), n = 0; x.toISOString().slice(0, 10) <= b && n < 366; x.setUTCDate(x.getUTCDate() + 1), n++) if (wd.indexOf((x.getUTCDay() + 6) % 7) > -1) days.push(x.toISOString().slice(0, 10));
    for (var h = h1; h < h2; h++) hours.push(h);
    return { a: a, b: b, h1: h1, h2: h2, days: days, hours: hours };
  }
  function add(f) {
    if (!f) return;
    var list = []; f.days.forEach(function (d) { f.hours.forEach(function (h) { list.push({ day: d, hour: h }); }); });
    if (!list.length) { say("No days match. Check the weekdays."); return; }
    sb.from("cal_slots").upsert(list, { onConflict: "day,hour", ignoreDuplicates: true }).select().then(function (r) {
      var n = (r.data || []).length;
      done(r, n ? "✓ Added " + n + " free hours (" + f.a + " to " + f.b + ")." : "Nothing new: these hours were already added.");
    });
  }
  function block(f) {
    if (!f) return;
    if (data[1].some(function (k) { return k.from_date <= f.a && k.to_date >= f.b && k.from_hour <= f.h1 && k.to_hour >= f.h2; })) { say("Already blocked. Nothing changed."); return; }
    var btns = [$("c-block"), $("c-blockall")]; btns.forEach(function (x) { x.disabled = true; });
    sb.from("cal_blocks").insert({ from_date: f.a, to_date: f.b, from_hour: f.h1, to_hour: f.h2 }).then(function (r) {
      btns.forEach(function (x) { x.disabled = false; });
      done(r, "✓ Blocked " + f.a + " to " + f.b + ", " + f.h1 + ":00–" + f.h2 + ":00.");
    });
  }
  function hoursSet(a, b) { $("c-fromhour").value = a; $("c-tohour").value = b; return form(); }
  $("c-add").onclick = function () { add(form()); };
  $("c-addall").onclick = function () { add(hoursSet(9, 21)); };
  $("c-block").onclick = function () { block(form()); };
  $("c-blockall").onclick = function () { block(hoursSet(0, 24)); };
  $("c-del").onclick = function () { var f = form(); if (f) sb.from("cal_slots").delete().in("day", f.days).in("hour", f.hours).is("booking_id", null).then(done); };
  var all = [], now = "", show = "up", sel = null;
  function drawBk() {
    var f = $("c-bkf"), out = $("c-bk"), q = $("c-bkq").value.trim().toLowerCase(), last = "";
    var sets = [["up", "Upcoming", function (k) { return k.day >= now; }], ["new", "New", function (k) { return k.day >= now && !k.seen; }],
      ["past", "Past", function (k) { return k.day < now; }], ["all", "All", function () { return true; }]];
    f.textContent = out.textContent = "";
    sets.forEach(function (x) { f.append(el("button", x[1] + " " + all.filter(x[2]).length, "qn sm" + (show === x[0] ? "" : " alt"), function () { show = x[0]; drawBk(); })); });
    var list = all.filter(sets.filter(function (x) { return x[0] === show; })[0][2]).filter(function (k) { return (k.name + " " + k.contact).toLowerCase().indexOf(q) > -1; });
    list.sort(function (a, b) { return (a.day + (100 + a.hours[0])).localeCompare(b.day + (100 + b.hours[0])); });
    if (show === "past") list.reverse();
    $("c-bksel").textContent = sel ? "Done selecting" : "Select";
    list.forEach(function (k) {
      if (k.day !== last) { last = k.day; out.append(el("h3", new Date(k.day + "T12:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }))); }
      var r = el("div", null, "row" + (k.seen ? "" : " new")), t = el("div", null, "t"), acts = el("div", null, "b"), digits = k.contact.replace(/\D/g, "");
      t.append(el("b", (k.seen ? "" : "NEW · ") + span(k) + " · " + k.name), el("span", k.contact),
        el("span", "Booked " + new Date(k.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })));
      if (digits.length > 8 && k.contact.indexOf("@") < 0) acts.append(el("button", "WhatsApp", "qn alt sm", function () { window.open("https://wa.me/" + digits, "_blank", "noopener"); }));
      if (!k.seen) acts.append(el("button", "Mark seen", "qn alt sm", function () { sb.from("cal_bookings").update({ seen: true }).eq("id", k.id).then(done); }));
      if (k.day >= now) acts.append(el("button", "Cancel booking", "qn alt sm", function () { cancel(k); }));
      if (sel) {
        var cb = el("input", null, "pick"); cb.type = "checkbox"; cb.checked = !!sel[k.id]; cb.setAttribute("aria-label", "Select " + k.name);
        r.append(cb, t);
        r.onclick = function (e) { if (e.target !== cb) cb.checked = !cb.checked; if (cb.checked) sel[k.id] = true; else delete sel[k.id]; drawBk(); };
      } else r.append(t, acts);
      out.append(r);
    });
    if (sel) {
      var picked = list.filter(function (k) { return sel[k.id]; }), ids = function (a) { return a.map(function (k) { return k.id; }); };
      var fresh = picked.filter(function (k) { return !k.seen; }), up = picked.filter(function (k) { return k.day >= now; });
      out.append(window.AD_BAR([
        ["Select all", function () { list.forEach(function (k) { sel[k.id] = true; }); drawBk(); }],
        ["Mark seen (" + fresh.length + ")", function () { sel = null; sb.from("cal_bookings").update({ seen: true }).in("id", ids(fresh)).then(done); }, !fresh.length],
        ["Cancel bookings (" + up.length + ")", function () { if (!window.confirm("Cancel " + up.length + " booking(s)?")) return; sel = null; sb.from("cal_bookings").delete().in("id", ids(up)).then(done); }, !up.length],
        ["Close", function () { sel = null; drawBk(); }]
      ]));
    }
    if (!list.length) out.append(el("p", all.length ? "No bookings here." : "No bookings yet."));
  }
  $("c-bkq").addEventListener("input", drawBk);
  $("c-bksel").onclick = function () { sel = sel ? null : {}; drawBk(); };
  function load() {
    var today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
    Promise.all([
      sb.from("cal_bookings").select("*").order("day"),
      sb.from("cal_blocks").select("*").gte("to_date", today).order("from_date"),
      sb.from("cal_slots").select("*").gte("day", today).is("booking_id", null).order("day").order("hour")
    ]).then(function (r) {
      if (r[0].error) { say("Error: " + r[0].error.message); return; }
      $("c-bk").textContent = $("c-bl").textContent = "";
      all = r[0].data; now = today;
      data = [all.filter(function (k) { return k.day >= today; }), r[1].data || [], r[2].data || []];
      if (!month) month = new Date(today.slice(0, 7) + "-01T00:00Z");
      view();
      drawBk();
      r[1].data.forEach(function (k) { row("c-bl", k.from_date + " to " + k.to_date + ", " + k.from_hour + ":00–" + k.to_hour + ":00", [["Unblock", function () { sb.from("cal_blocks").delete().eq("id", k.id).then(done); }]]); });
      var fresh = data[0].filter(function (k) { return !k.seen; });
      btn.textContent = "Calendar" + (fresh.length ? " (" + fresh.length + " new)" : "");
    });
  }
  tabs.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var mine = b === btn;
    if (mine) {
      [].forEach.call(document.querySelectorAll("#ad-in > [id^='tab-']"), function (x) { x.hidden = x !== box; });
      [].forEach.call(tabs.children, function (x) { x.classList.toggle("alt", x !== btn); });
    } else { box.hidden = true; btn.classList.add("alt"); }
    if (mine) load();
  });
  sb.auth.onAuthStateChange(function (e, s) { if (s) setTimeout(load, 0); });
})();
