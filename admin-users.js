/* Admin "Users" tab. Needs the SQL functions admin_users() and admin_user_detail() (step10-users.sql). */
(function () {
  var SB_URL = "https://aomgjisxqfnhmuhvgcrf.supabase.co";
  var SB_KEY = "sb_publishable_IZa8yZl1T15_Qg1GQ3show_e1H21x-u";   /* publishable key: safe to be public */
  var $ = function (i) { return document.getElementById(i); };
  if (!window.supabase || !$("tb-us")) return;

  /* second client, same login as admin.js (reads the saved session) */
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: "implicit", detectSessionInUrl: false, persistSession: true, autoRefreshToken: false } });

  var BELTS = [["White", 0], ["Yellow", 500], ["Green", 1500], ["Blue", 3000], ["Red", 5000], ["Black", 7800]];
  var COL = { White: "#ffffff", Yellow: "#f2c200", Green: "#1a8f3c", Blue: "#1f5fbf", Red: "#d62828", Black: "#000000" };
  function belt(p) { var b = BELTS[0][0]; for (var i = 0; i < BELTS.length; i++) if (p >= BELTS[i][1]) b = BELTS[i][0]; return b; }

  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function dot(name) { var i = document.createElement("i"); i.style.cssText = "display:inline-block;width:12px;height:12px;border-radius:50%;border:2px solid #000;margin-right:6px;vertical-align:-1px;background:" + COL[name]; return i; }
  function fd(v, fallback) {
    if (!v) return fallback || "never";
    var d = new Date(String(v).length === 10 ? v + "T12:00:00" : v);
    return isNaN(d) ? "?" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  function prov(p) { return p === "google" ? "Google" : p === "email" ? "Email link" : (p || "Email link"); }

  /* streak: same rule as the site (days in a row with a finished training, counted back from today, or from yesterday if today is still empty) */
  function ymd(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function addD(s, n) { var d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return ymd(d); }
  function streakOf(arr) {
    if (!arr || !arr.length) return 0;
    var set = {}; arr.forEach(function (x) { set[x] = 1; });
    var d = ymd(new Date()); if (!set[d]) d = addD(d, -1);
    var n = 0; while (set[d]) { n++; d = addD(d, -1); }
    return n;
  }
  var days = {};   /* user id -> list of days with a finished training */

  var users = [], loaded = false, TABS = ["ov", "rq", "se", "cl", "tr"];

  /* tab switching: admin.js does not know this tab, so we hide and show it here */
  function openTab() {
    TABS.forEach(function (x) { $("tab-" + x).hidden = true; $("tb-" + x).className = "qn sm alt"; });
    $("tab-us").hidden = false; $("tb-us").className = "qn sm";
    if (!loaded) load();
  }
  $("tb-us").addEventListener("click", openTab);
  TABS.forEach(function (x) {
    $("tb-" + x).addEventListener("click", function () { $("tab-us").hidden = true; $("tb-us").className = "qn sm alt"; });
  });

  function load() {
    $("us-err").textContent = "";
    sb.auth.getSession().then(function () { return sb.rpc("admin_users"); }).then(function (r) {
      if (r.error) { console.warn("Admin users:", r.error.message); $("us-err").textContent = "Could not load the users. Did you run step10-users.sql? (" + r.error.message + ")"; return; }
      users = r.data || []; loaded = true; draw();
      sb.rpc("admin_user_days").then(function (d) {   /* step11-streak.sql; without it the streak is simply not shown */
        days = {}; if (!d.error && d.data) d.data.forEach(function (x) { days[x.user_id] = x.days; });
        draw();
      }, function () {});
    }, function () { $("us-err").textContent = "Could not load the users."; });
  }

  function draw() {
    var q = $("us-q").value.trim().toLowerCase(), bf = $("us-belt").value, mf = $("us-m").value, so = $("us-sort").value;
    var counts = {}; BELTS.forEach(function (b) { counts[b[0]] = 0; });
    users.forEach(function (u) { counts[belt(u.points)]++; });
    $("us-sum").textContent = BELTS.map(function (b) { return b[0] + " " + counts[b[0]]; }).join(" · ");

    var list = users.filter(function (u) {
      if (bf !== "all" && belt(u.points) !== bf) return false;
      if (mf !== "all" && (u.provider || "email") !== mf) return false;
      if (q) {
        var s = [u.display_name, u.email, u.contact, u.phone, u.city].join(" ").toLowerCase();
        if (s.indexOf(q) < 0) return false;
      }
      return true;
    });
    list.sort(function (a, b) {
      if (so === "points") return b.points - a.points;
      if (so === "login") return (b.last_sign_in_at || "").localeCompare(a.last_sign_in_at || "");
      if (so === "name") return String(a.display_name || a.email || "").toLowerCase().localeCompare(String(b.display_name || b.email || "").toLowerCase());
      return (b.created_at || "").localeCompare(a.created_at || "");
    });
    $("us-count").textContent = "(" + list.length + (list.length !== users.length ? " of " + users.length : "") + ")";

    var box = $("us-list"); box.textContent = "";
    if (!list.length) { box.appendChild(h("p", "note", "No users found.")); return; }
    list.forEach(function (u) {
      var r = h("div", "row"), t = h("div", "t"), b = h("div", "b");
      t.appendChild(h("b", "", (u.display_name || "(no name)") + " · " + (u.email || "no email")));
      t.appendChild(h("span", "", prov(u.provider) + " · joined " + fd(u.created_at) + " · last login " + fd(u.last_sign_in_at)));
      var s = h("span", ""), bn = belt(u.points);
      s.appendChild(dot(bn));
      s.appendChild(document.createTextNode(bn + " belt · " + u.points + " Panda points · " + u.done_count + " done · streak " + streakOf(days[u.id]) + " · " + u.accepted_count + " accepted · last training " + fd(u.last_done)));
      t.appendChild(s);
      var pl = [u.city ? "\uD83D\uDCCD " + u.city : "", u.phone ? "\uD83D\uDCDE " + u.phone : ""].filter(Boolean).join(" · ");
      if (pl) t.appendChild(h("span", "", pl));
      var ab = String(u.about || "").replace(/\s+/g, " ").trim();
      if (ab) t.appendChild(h("span", "", "\u201C" + (ab.length > 80 ? ab.slice(0, 79) + "\u2026" : ab) + "\u201D"));
      var d = h("button", "qn alt sm", "Details"); d.type = "button";
      d.addEventListener("click", function () { openDetail(u); });
      b.appendChild(d); r.appendChild(t); r.appendChild(b); box.appendChild(r);
    });
  }

  function line(box, label, value) {
    var p = h("p", "note"); p.style.margin = "4px 0";
    var l = h("b", "", label + ": "); p.appendChild(l); p.appendChild(document.createTextNode(value || "-")); box.appendChild(p);
  }

  function openDetail(u) {
    var body = $("ud-body"); body.textContent = "";
    $("ud-h").textContent = u.display_name || u.email || "User";
    var bn = belt(u.points);

    body.appendChild(h("p", "sec", "Account"));
    line(body, "Email", u.email);
    line(body, "Login method", prov(u.provider));
    line(body, "Joined", fd(u.created_at));
    line(body, "Last login", fd(u.last_sign_in_at));
    line(body, "18+ confirmed", u.adult_confirmed ? "yes" : "no");
    line(body, "Language", u.lang);

    body.appendChild(h("p", "sec", "Details they filled in"));
    line(body, "Name", u.display_name);
    line(body, "Contact", u.contact);
    line(body, "Phone", u.phone);
    line(body, "City", u.city);
    line(body, "About", u.about);

    body.appendChild(h("p", "sec", "Panda points"));
    var pb = h("p", "note"); pb.style.margin = "4px 0"; pb.appendChild(dot(bn));
    pb.appendChild(document.createTextNode(bn + " belt · " + u.points + " points · " + u.done_count + " trainings done · streak " + streakOf(days[u.id]) + " days")); body.appendChild(pb);

    var wait = h("p", "note", "Loading the activity…"); body.appendChild(wait);
    if (!$("ud").open) $("ud").showModal();

    sb.rpc("admin_user_detail", { p_id: u.id }).then(function (r) {
      wait.remove();
      if (r.error) { body.appendChild(h("p", "err", "Could not load the activity. (" + r.error.message + ")")); return; }
      var tr = (r.data && r.data.trainings) || [], dn = (r.data && r.data.done) || [];

      body.appendChild(h("p", "sec", "Chosen trainings (" + tr.length + ")"));
      if (!tr.length) body.appendChild(h("p", "note", "None."));
      tr.forEach(function (x) {
        body.appendChild(h("p", "note", (x.title || "(training removed)") + " · accepted " + fd(x.created_at) + " · started " + fd(x.start_date) + " · " + x.days_done + " of " + x.total_days + " days done"));
      });

      body.appendChild(h("p", "sec", "Activity log: trainings done (" + dn.length + ")"));
      if (!dn.length) body.appendChild(h("p", "note", "Nothing done yet."));
      dn.forEach(function (x) {
        body.appendChild(h("p", "note", fd(x.day) + " · " + (x.title || "(training removed)") + " · +" + x.points + " points"));
      });
      body.appendChild(h("p", "note", "The site keeps only the last login, not a full login history."));
    }, function () { wait.remove(); body.appendChild(h("p", "err", "Could not load the activity.")); });
  }

  $("ud-x").addEventListener("click", function () { $("ud").close(); });
  $("ud").addEventListener("click", function (e) { if (e.target === $("ud")) $("ud").close(); });
  ["us-belt", "us-m", "us-sort"].forEach(function (i) { $(i).addEventListener("change", draw); });
  $("us-q").addEventListener("input", draw);
  $("us-ref").addEventListener("click", load);
})();
