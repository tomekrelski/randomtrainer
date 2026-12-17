/* Login for Random Trainer: email magic link (Google comes next). Needs supabase-js, loaded before this file. */
(function () {
  var SB_URL = "https://aomgjisxqfnhmuhvgcrf.supabase.co";
  var SB_KEY = "sb_publishable_IZa8yZl1T15_Qg1GQ3show_e1H21x-u";   /* publishable key: safe to be public */
  var $ = function (i) { return document.getElementById(i); };
  var fromLink = /access_token=/.test(location.hash);   /* true when the person just came back from the email link */
  var dlg = $("lg");
  var pfPage = !!($("pf-in") || $("pf-out"));   /* true on profile.html */

  function hideLogin() { var b = $("lgopen"); if (b) b.hidden = true; }
  if (!dlg || typeof dlg.showModal !== "function" || !window.supabase) { hideLogin(); console.warn("Random Trainer: login not available"); return; }

  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: "implicit", detectSessionInUrl: true, persistSession: true, autoRefreshToken: true } });
  window.RT_SB = sb;   /* the next steps reuse this client */

  var D = {
    en: {
      inapp: "Google login does not work inside this app. Open this page in Chrome or Safari, or use the email link below.",
      login: "Log in", profile: "Profile", adminp: "Admin panel", why: "Log in to accept your training. We keep it for you.",
      sub: "We send you a link by email. No password needed.", ml: "Your email",
      a18: "I am 18 or older", a18n: "Accounts are for adults. Younger people can still roll random trainings as guests, but cannot accept them.",
      send: "Send me a link", goog: "Continue with Google", or: "or", e_goog: "Could not start Google login. Please try again or use the email link.", sent: "Check your email and tap the link. Look in spam too.",
      e_mail: "Please enter a valid email.", e_18: "Please tick the box to continue.", e_send: "Could not send the link. Please try again in a minute.",
      home: "Home", hi: "You are logged in", logout: "Log out", close: "Close"
    },
    es: {
      inapp: "El inicio con Google no funciona dentro de esta app. Abre esta página en Chrome o Safari, o usa el enlace por email de abajo.",
      login: "Iniciar sesión", profile: "Perfil", adminp: "Panel de administración", why: "Inicia sesión para aceptar tu entrenamiento. Te lo guardamos.",
      sub: "Te enviamos un enlace por email. No hace falta contraseña.", ml: "Tu email",
      a18: "Tengo 18 años o más", a18n: "Las cuentas son para adultos. Los menores pueden seguir tirando entrenamientos aleatorios como invitados, pero no pueden aceptarlos.",
      send: "Envíame un enlace", goog: "Continuar con Google", or: "o", e_goog: "No se pudo iniciar con Google. Inténtalo de nuevo o usa el enlace por email.", sent: "Revisa tu email y toca el enlace. Mira también en spam.",
      e_mail: "Escribe un email válido.", e_18: "Marca la casilla para continuar.", e_send: "No se pudo enviar el enlace. Inténtalo de nuevo en un minuto.",
      home: "Inicio", hi: "Has iniciado sesión", logout: "Cerrar sesión", close: "Cerrar"
    },
    pl: {
      inapp: "Logowanie przez Google nie działa w tej aplikacji. Otwórz stronę w Chrome lub Safari albo użyj linku z e-maila poniżej.",
      login: "Zaloguj się", profile: "Profil", adminp: "Panel admina", why: "Zaloguj się, aby przyjąć trening. Zachowamy go dla Ciebie.",
      sub: "Wyślemy Ci link e-mailem. Hasło nie jest potrzebne.", ml: "Twój e-mail",
      a18: "Mam 18 lat lub więcej", a18n: "Konta są dla dorosłych. Młodsze osoby nadal mogą losować treningi jako goście, ale nie mogą ich przyjmować.",
      send: "Wyślij mi link", goog: "Kontynuuj z Google", or: "lub", e_goog: "Nie udało się zalogować przez Google. Spróbuj ponownie lub użyj linku z e-maila.", sent: "Sprawdź e-mail i kliknij w link. Zajrzyj też do spamu.",
      e_mail: "Wpisz poprawny adres e-mail.", e_18: "Zaznacz pole, aby kontynuować.", e_send: "Nie udało się wysłać linku. Spróbuj za minutę.",
      home: "Strona główna", hi: "Jesteś zalogowany(-a)", logout: "Wyloguj się", close: "Zamknij"
    }
  };
  function t(k) { var l = document.documentElement.lang || "en"; return (D[l] && D[l][k]) || D.en[k]; }

  var user = null, ready = false, lastUid;
  function markAdult(u) {   /* after a Google login: save the 18+ tick in the profile */
    var f = ""; try { f = localStorage.getItem("rt_adult"); } catch (x) {}
    if (!u || f !== "1") return;
    setTimeout(function () {
      sb.from("profiles").update({ adult_confirmed: true }).eq("id", u.id).select("id")
        .then(function (r) {
          if (r.error) { console.warn("Random Trainer adult flag:", r.error.message); return; }
          if (r.data && r.data.length) { try { localStorage.removeItem("rt_adult"); } catch (x) {} }
        }, function () {});
    }, 0);
  }
  /* Admin link and button: only shown to admins (same is_admin() check as admin.html) */
  var isAdm = false, admUid = null;
  function showAdmin(on) {
    var a = $("adminlink"), pb = $("pf-admin"), la = $("lg-admin"), lp = $("lg-prof");
    if (on && !a) {
      var b = $("lgopen"), w = document.createElement("span");
      w.style.cssText = "display:flex;gap:16px;align-items:center;justify-self:end";
      a = document.createElement("a"); a.id = "adminlink"; a.className = "acc"; a.href = "admin.html"; a.textContent = "Admin";
      b.parentNode.insertBefore(w, b); w.appendChild(a); w.appendChild(b);
    }
    if (on && !la && lp && lp.parentNode) {   /* "Admin panel" button in the login window: a copy of the Profile button, placed next to it */
      la = lp.cloneNode(false); la.id = "lg-admin"; la.textContent = t("adminp");
      if (la.tagName === "A") la.href = "admin.html";
      la.addEventListener("click", function (e) { e.preventDefault(); location.href = "admin.html"; });
      lp.parentNode.insertBefore(la, lp.nextSibling);
    }
    if (a) a.style.display = on ? "" : "none";
    if (pb) pb.style.display = on ? "" : "none";
    if (la) la.style.display = on ? "" : "none";
  }
  function newReq() {   /* "Admin (2)": number of new booking requests */
    sb.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "new").then(function (r) {
      var a = $("adminlink"); if (a && !r.error && r.count > 0) a.textContent = "Admin (" + r.count + ")";
    }, function () {});
  }
  function checkAdmin() {
    if (!user) { showAdmin(false); return; }
    if (user.id === admUid) { showAdmin(isAdm); return; }
    admUid = user.id;
    sb.rpc("is_admin").then(function (r) { isAdm = !r.error && r.data === true; showAdmin(isAdm); if (isAdm) newReq(); }, function () {});
  }
  function paint() {
    var set = function (id, k) { var e = $(id); if (e) e.textContent = t(k); };
    set("lg-h", "login"); set("lg-sub", "sub"); set("lg-ml", "ml"); set("lg-18t", "a18"); set("lg-18n", "a18n");
    set("lg-send", "send"); set("lg-goog", "goog"); set("lg-gh", "inapp"); set("lg-or", "or"); set("lg-h2", "hi"); set("lg-out", "logout"); set("lg-prof", "profile"); set("lg-admin", "adminp");
    $("lg-x").setAttribute("aria-label", t("close"));
    set("lgopen", pfPage ? "home" : user ? "profile" : "login");   /* on the profile page the button goes home */
    $("lgopen").style.visibility = (ready || pfPage) ? "visible" : "hidden";   /* no flash of "Log in" for people who are logged in */
    $("lg-form").hidden = !!user; $("lg-in").hidden = !user;
    $("lg-who").textContent = user ? user.email : "";
    window.RT_USER = user;
    setTimeout(checkAdmin, 0);
    if (ready) {   /* profile page: show the right part */
      var po = $("pf-out"), pi = $("pf-in"), pm = $("pf-mail");
      if (po) po.hidden = !!user; if (pi) pi.hidden = !user; if (pm) pm.textContent = user ? user.email : "";
      var id = user ? user.id : null;
      if (id !== lastUid) { lastUid = id; document.dispatchEvent(new Event("rt-auth")); }   /* random-training.js loads or clears the progress */
    }
  }

  function openLogin(why) {
    var rt = $("rt"); if (rt && rt.open) rt.close();
    need(false); $("lg-err").textContent = ""; $("lg-sent").textContent = "";
    try { localStorage.removeItem("rt_adult"); } catch (x) {}
    $("lg-why").textContent = why && !user ? t("why") : "";
    if (!dlg.open) dlg.showModal();
    dlg.setAttribute("tabindex", "-1"); try { dlg.focus({ preventScroll: true }); } catch (e) {}
  }
  window.RT_LOGIN = function () { openLogin(true); };   /* used by Accept in random-training.js */

  $("lgopen").addEventListener("click", function () {
    try { if (window.haptic) window.haptic("tap"); } catch (x) {}
    if (pfPage) { location.href = "index.html"; return; }
    if (user) { location.href = "profile.html"; return; }
    try { localStorage.removeItem("rt_pending"); } catch (x) {}   /* a plain login has no waiting training */
    openLogin(false);
  });
  var pl = $("pf-login"); if (pl) pl.addEventListener("click", function () { openLogin(false); });
  /* Log out on this device even when the server answers 403 (seen in Safari) */
  function doLogout() {
    var done = function () {
      try { Object.keys(localStorage).forEach(function (k) { if (/^sb-.*-auth-token/.test(k)) localStorage.removeItem(k); }); } catch (x) {}
      location.reload();
    };
    sb.auth.signOut({ scope: "local" }).then(done, done);
  }
  var po = $("pf-logout"); if (po) po.addEventListener("click", doLogout);
  $("lg-x").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

  $("lg-send").addEventListener("click", function () {
    var em = $("lg-mail").value.trim(), err = $("lg-err"), b = this;
    err.textContent = ""; $("lg-sent").textContent = "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { err.textContent = t("e_mail"); return; }
    if (!$("lg-18").checked) { need(true); err.textContent = t("e_18"); return; }
    b.disabled = true;
    sb.auth.signInWithOtp({ email: em, options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname, data: { adult_confirmed: true } } })
      .then(function (r) {
        b.disabled = false;
        if (r.error) { console.warn("Random Trainer login:", r.error.message); err.textContent = t("e_send"); }
        else $("lg-sent").textContent = t("sent");
      }, function () { b.disabled = false; err.textContent = t("e_send"); });
  });

  /* Google: the button always looks active; without the 18+ tick it highlights the box instead */
  var gb = $("lg-goog"), c18 = $("lg-18");
  function need(on) { $("lg-chk").classList.toggle("need", on); $("lg-18n").classList.toggle("need", on); }
  /* in-app browsers (Instagram, Facebook, WhatsApp...): Google blocks login there, so the button is off and the email link stays */
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Snapchat|TikTok|musical_ly|Twitter|LinkedInApp|MicroMessenger|Line\//i.test(navigator.userAgent || "");
  if (inApp) { gb.disabled = true; $("lg-gh").hidden = false; }
  c18.addEventListener("change", function () { need(false); if ($("lg-err").textContent === t("e_18")) $("lg-err").textContent = ""; });
  gb.addEventListener("click", function () {
    $("lg-err").textContent = ""; $("lg-sent").textContent = "";
    if (!c18.checked) { need(true); c18.focus(); return; }
    try { localStorage.setItem("rt_adult", "1"); } catch (x) {}   /* Google sends no 18+ answer: we save it after login */
    gb.disabled = true;
    sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } })
      .then(function (r) { if (r.error) { console.warn("Random Trainer Google login:", r.error.message); $("lg-err").textContent = t("e_goog"); gb.disabled = false; } },
            function () { $("lg-err").textContent = t("e_goog"); gb.disabled = false; });
  });

  $("lg-out").addEventListener("click", doLogout);

  sb.auth.getSession().then(function (r) { user = r.data && r.data.session ? r.data.session.user : null; }, function () {})
    .then(function () { ready = true; paint(); markAdult(user); });
  sb.auth.onAuthStateChange(function (ev, s) {
    user = s ? s.user : null; ready = true; paint();
    if (ev === "SIGNED_IN") markAdult(user);
    if (ev === "SIGNED_IN" && fromLink) {
      fromLink = false;
      if ($("pf-in")) return;                                   /* profile page: nothing to open */
      if (window.RT_RESUME && window.RT_RESUME()) return;       /* a training was waiting: open it */
      openLogin(false);
    }
  });

  var prev = window.__qrefresh;
  window.__qrefresh = function () { if (prev) prev(); paint(); };
  paint();
})();