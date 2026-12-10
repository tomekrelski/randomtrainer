/* Login for Random Trainer: email magic link (Google comes next). Needs supabase-js, loaded in index.html before this file. */
(function () {
  var SB_URL = "https://aomgjisxqfnhmuhvgcrf.supabase.co";
  var SB_KEY = "sb_publishable_IZa8yZl1T15_Qg1GQ3show_e1H21x-u";   /* publishable key: safe to be public */
  var $ = function (i) { return document.getElementById(i); };
  var fromLink = /access_token=/.test(location.hash);   /* true when the person just came back from the email link */
  var dlg = $("lg");

  function hideLogin() { ["lgopen", "lgopen2"].forEach(function (i) { var b = $(i); if (b) b.hidden = true; }); }
  if (!dlg || typeof dlg.showModal !== "function" || !window.supabase) { hideLogin(); console.warn("Random Trainer: login not available"); return; }

  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: "implicit", detectSessionInUrl: true, persistSession: true, autoRefreshToken: true } });
  window.RT_SB = sb;   /* the next steps reuse this client */

  var D = {
    en: {
      login: "Log in", acct: "Account", keep: "Log in to keep your progress on every device",
      sub: "We send you a link by email. No password needed.", ml: "Your email",
      a18: "I am 18 or older", a18n: "Accounts are for adults. Younger people can use the random trainings as guests.",
      send: "Send me a link", sent: "Check your email and tap the link. Look in spam too.",
      e_mail: "Please enter a valid email.", e_18: "Please tick the box to continue.", e_send: "Could not send the link. Please try again in a minute.",
      hi: "You are logged in", logout: "Log out", close: "Close"
    },
    es: {
      login: "Iniciar sesión", acct: "Cuenta", keep: "Inicia sesión para guardar tu progreso en todos tus dispositivos",
      sub: "Te enviamos un enlace por email. No hace falta contraseña.", ml: "Tu email",
      a18: "Tengo 18 años o más", a18n: "Las cuentas son para adultos. Los menores pueden usar los entrenamientos aleatorios como invitados.",
      send: "Envíame un enlace", sent: "Revisa tu email y toca el enlace. Mira también en spam.",
      e_mail: "Escribe un email válido.", e_18: "Marca la casilla para continuar.", e_send: "No se pudo enviar el enlace. Inténtalo de nuevo en un minuto.",
      hi: "Has iniciado sesión", logout: "Cerrar sesión", close: "Cerrar"
    },
    pl: {
      login: "Zaloguj się", acct: "Konto", keep: "Zaloguj się, aby mieć postępy na każdym urządzeniu",
      sub: "Wyślemy Ci link e-mailem. Hasło nie jest potrzebne.", ml: "Twój e-mail",
      a18: "Mam 18 lat lub więcej", a18n: "Konta są dla dorosłych. Młodsze osoby mogą korzystać z losowych treningów jako goście.",
      send: "Wyślij mi link", sent: "Sprawdź e-mail i kliknij w link. Zajrzyj też do spamu.",
      e_mail: "Wpisz poprawny adres e-mail.", e_18: "Zaznacz pole, aby kontynuować.", e_send: "Nie udało się wysłać linku. Spróbuj za minutę.",
      hi: "Jesteś zalogowany(-a)", logout: "Wyloguj się", close: "Zamknij"
    }
  };
  function t(k) { var l = document.documentElement.lang || "en"; return (D[l] && D[l][k]) || D.en[k]; }

  var user = null;
  function paint() {
    var set = function (id, k) { var e = $(id); if (e) e.textContent = t(k); };
    set("lg-h", "login"); set("lg-sub", "sub"); set("lg-ml", "ml"); set("lg-18t", "a18"); set("lg-18n", "a18n");
    set("lg-send", "send"); set("lg-h2", "hi"); set("lg-out", "logout");
    $("lg-x").setAttribute("aria-label", t("close"));
    set("lgopen", user ? "acct" : "login"); set("lgopen2", user ? "acct" : "keep");
    $("lg-form").hidden = !!user; $("lg-in").hidden = !user;
    $("lg-who").textContent = user ? user.email : "";
  }

  function openLogin() {
    var rt = $("rt"); if (rt && rt.open) rt.close();
    $("lg-err").textContent = ""; $("lg-sent").textContent = "";
    if (!dlg.open) dlg.showModal();
    dlg.setAttribute("tabindex", "-1"); try { dlg.focus({ preventScroll: true }); } catch (e) {}
  }

  $("lgopen").addEventListener("click", function () { try { if (window.haptic) window.haptic("tap"); } catch (x) {} openLogin(); });
  if ($("lgopen2")) $("lgopen2").addEventListener("click", function () { try { if (window.haptic) window.haptic("tap"); } catch (x) {} openLogin(); });
  $("lg-x").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

  $("lg-send").addEventListener("click", function () {
    var em = $("lg-mail").value.trim(), err = $("lg-err"), b = this;
    err.textContent = ""; $("lg-sent").textContent = "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { err.textContent = t("e_mail"); return; }
    if (!$("lg-18").checked) { err.textContent = t("e_18"); return; }
    b.disabled = true;
    sb.auth.signInWithOtp({ email: em, options: { shouldCreateUser: true, emailRedirectTo: location.origin + "/", data: { adult_confirmed: true } } })
      .then(function (r) {
        b.disabled = false;
        if (r.error) { console.warn("Random Trainer login:", r.error.message); err.textContent = t("e_send"); }
        else $("lg-sent").textContent = t("sent");
      }, function () { b.disabled = false; err.textContent = t("e_send"); });
  });

  $("lg-out").addEventListener("click", function () { sb.auth.signOut().then(function () { dlg.close(); }); });

  sb.auth.getSession().then(function (r) { user = r.data && r.data.session ? r.data.session.user : null; paint(); });
  sb.auth.onAuthStateChange(function (ev, s) {
    user = s ? s.user : null; paint();
    if (ev === "SIGNED_IN" && fromLink) { fromLink = false; openLogin(); }
  });

  var prev = window.__qrefresh;
  window.__qrefresh = function () { if (prev) prev(); paint(); };
  paint();
})();
