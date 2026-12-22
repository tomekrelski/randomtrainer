/* Admin: Calendar tab (free times, blocks, bookings) */
(function () {
  if (!window.supabase) return;
  var sb = window.supabase.createClient("https://aomgjisxqfnhmuhvgcrf.supabase.co", "sb_publishable_IZa8yZl1T15_Qg1GQ3show_e1H21x-u", { auth: { flowType: "implicit", detectSessionInUrl: false, persistSession: true, autoRefreshToken: false } });
  var tabs = document.querySelector(".tabs"), btn = document.createElement("button"), box = document.createElement("div");
  btn.type = "button"; btn.id = "tb-cal"; btn.className = "qn alt sm"; btn.textContent = "Calendar"; tabs.insertBefore(btn, tabs.children[1]);
  box.id = "tab-cal"; box.hidden = true; tabs.parentNode.append(box);
  function field(l, t) { return "<label>" + l + " <input type='" + t + "' id='c-" + l.toLowerCase().replace(" ", "") + "'></label>"; }
  box.innerHTML = "<h2>Bookings</h2><div id='c-bk'></div><h2>Free times and blocks</h2><p>Tarifa time, whole hours. 10 to 13 means 10:00, 11:00, 12:00.</p><div class='calrow'>" +
    field("From date", "date") + field("To date", "date") + field("From hour", "number") + field("To hour", "number") + "</div><div class='calrow'>" +
    ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map(function (n, i) { return "<label>" + n + "<input type='checkbox' class='c-wd' value='" + i + "' checked></label>"; }).join("") +
    "</div><div class='calrow'><button type='button' class='qn sm' id='c-add'>Add free times</button><button type='button' class='qn alt sm' id='c-block'>Block</button><button type='button' class='qn alt sm' id='c-del'>Remove free times</button></div><p id='c-msg' role='status'></p><p>Block uses the dates and hours (every day; hours 0 to 24 = whole day). Weekdays are only for adding and removing.</p><h2>Blocks</h2><div id='c-bl'></div><h2>Free times ahead</h2><div id='c-fr'></div>";
  function $(id) { return document.getElementById(id); }
  $("c-fromhour").value = 10; $("c-tohour").value = 13;
  function say(t) { $("c-msg").textContent = t; }
  function row(to, text, buttons) {
    var r = document.createElement("div"); r.className = "calrow"; r.append(text);
    buttons.forEach(function (b) { var x = document.createElement("button"); x.type = "button"; x.className = "qn alt sm"; x.textContent = b[0]; x.onclick = b[1]; r.append(x); });
    $(to).append(r);
  }
  function done(r) { say(r.error ? "Error: " + r.error.message : "Saved."); load(); }
  function form() {
    var a = $("c-fromdate").value, b = $("c-todate").value || a, h1 = +$("c-fromhour").value, h2 = +$("c-tohour").value;
    if (!a || b < a || !(h1 >= 0 && h2 > h1 && h2 <= 24)) { say("Check the dates and hours."); return null; }
    var wd = [].map.call(box.querySelectorAll(".c-wd:checked"), function (x) { return +x.value; }), days = [], hours = [];
    for (var x = new Date(a + "T12:00Z"), n = 0; x.toISOString().slice(0, 10) <= b && n < 366; x.setUTCDate(x.getUTCDate() + 1), n++) if (wd.indexOf((x.getUTCDay() + 6) % 7) > -1) days.push(x.toISOString().slice(0, 10));
    for (var h = h1; h < h2; h++) hours.push(h);
    return { a: a, b: b, h1: h1, h2: h2, days: days, hours: hours };
  }
  $("c-add").onclick = function () {
    var f = form(); if (!f) return;
    var list = []; f.days.forEach(function (d) { f.hours.forEach(function (h) { list.push({ day: d, hour: h }); }); });
    sb.from("cal_slots").upsert(list, { onConflict: "day,hour", ignoreDuplicates: true }).then(done);
  };
  $("c-del").onclick = function () { var f = form(); if (f) sb.from("cal_slots").delete().in("day", f.days).in("hour", f.hours).is("booking_id", null).then(done); };
  $("c-block").onclick = function () { var f = form(); if (f) sb.from("cal_blocks").insert({ from_date: f.a, to_date: f.b, from_hour: f.h1, to_hour: f.h2 }).then(done); };
  function load() {
    var today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
    Promise.all([
      sb.from("cal_bookings").select("*").gte("day", today).order("day"),
      sb.from("cal_blocks").select("*").gte("to_date", today).order("from_date"),
      sb.from("cal_slots").select("*").gte("day", today).is("booking_id", null).order("day").order("hour")
    ]).then(function (r) {
      if (r[0].error) { say("Error: " + r[0].error.message); return; }
      $("c-bk").textContent = $("c-bl").textContent = $("c-fr").textContent = "";
      r[0].data.forEach(function (k) {
        var digits = k.contact.replace(/\D/g, "");
        var acts = [["Cancel booking", function () { if (window.confirm("Cancel the booking of " + k.name + "?")) sb.from("cal_bookings").delete().eq("id", k.id).then(done); }]];
        if (digits.length > 8) acts.unshift(["WhatsApp", function () { window.open("https://wa.me/" + digits, "_blank", "noopener"); }]);
        row("c-bk", (k.seen ? "" : "NEW · ") + k.day + ", " + k.hours[0] + ":00–" + (k.hours[k.hours.length - 1] + 1) + ":00 · " + k.name + " · " + k.contact, acts);
      });
      if (!r[0].data.length) $("c-bk").textContent = "No bookings yet.";
      r[1].data.forEach(function (k) { row("c-bl", k.from_date + " to " + k.to_date + ", " + k.from_hour + ":00–" + k.to_hour + ":00", [["Unblock", function () { sb.from("cal_blocks").delete().eq("id", k.id).then(done); }]]); });
      var by = {}; r[2].data.forEach(function (s) { (by[s.day] = by[s.day] || []).push(s.hour + ":00"); });
      Object.keys(by).forEach(function (d) { row("c-fr", d + ": " + by[d].join(", "), []); });
      var fresh = r[0].data.filter(function (k) { return !k.seen; });
      btn.textContent = "Calendar" + (fresh.length ? " (" + fresh.length + " new)" : "");
      if (fresh.length && !box.hidden) sb.from("cal_bookings").update({ seen: true }).in("id", fresh.map(function (k) { return k.id; })).then(function () {});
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
