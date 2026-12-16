/* "My details" window on profile.html: name, contact, phone, city/country, short text about me.
   Saved in the Supabase table "profiles" (columns display_name, contact, phone, city, about).
   Needs auth.js (window.RT_SB and window.RT_USER). */
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var dlg = $("dt");
  if (!dlg || typeof dlg.showModal !== "function") return;

  var D = {
    en: {
      title: "My details", open: "My details", lbl: "Your details", none: "Not filled in yet",
      hint: "Only you and Kung Surf Panda can see these details. All fields are optional.",
      name: "Name", contact: "Contact (WhatsApp or email)", phone: "Phone", city: "City / country", about: "A little about me",
      save: "Save", close: "Close", saving: "Saving…",
      e_load: "Could not load your details. Please try again later.", e_save: "Could not save. Please try again.",
      e_phone: "Please check the phone number (digits, +, spaces).", e_about: "Please keep it under 200 characters."
    },
    es: {
      title: "Mis datos", open: "Mis datos", lbl: "Tus datos", none: "Todavía sin rellenar",
      hint: "Solo tú y Kung Surf Panda podéis ver estos datos. Todos los campos son opcionales.",
      name: "Nombre", contact: "Contacto (WhatsApp o email)", phone: "Teléfono", city: "Ciudad / país", about: "Un poco sobre mí",
      save: "Guardar", close: "Cerrar", saving: "Guardando…",
      e_load: "No se pudieron cargar tus datos. Inténtalo más tarde.", e_save: "No se pudo guardar. Inténtalo de nuevo.",
      e_phone: "Revisa el teléfono (cifras, +, espacios).", e_about: "Máximo 200 caracteres."
    },
    pl: {
      title: "Moje dane", open: "Moje dane", lbl: "Twoje dane", none: "Jeszcze nie uzupełnione",
      hint: "Tylko Ty i Kung Surf Panda widzicie te dane. Wszystkie pola są opcjonalne.",
      name: "Imię", contact: "Kontakt (WhatsApp lub e-mail)", phone: "Telefon", city: "Miasto / kraj", about: "Kilka słów o mnie",
      save: "Zapisz", close: "Zamknij", saving: "Zapisuję…",
      e_load: "Nie udało się wczytać Twoich danych. Spróbuj później.", e_save: "Nie udało się zapisać. Spróbuj ponownie.",
      e_phone: "Sprawdź numer telefonu (cyfry, +, spacje).", e_about: "Maksymalnie 200 znaków."
    }
  };
  function t(k) { var l = document.documentElement.lang || "en"; return (D[l] && D[l][k]) || D.en[k]; }

  var data = null, uidNow = null;   /* data = the saved details of the logged-in person */

  function summary() {
    var s = $("dt-sum"); if (!s) return;
    var parts = data ? [data.display_name, data.city].filter(function (x) { return x && String(x).trim(); }) : [];
    s.textContent = parts.length ? parts.join(" · ") : t("none");
  }
  function paint() {
    var set = function (id, k) { var e = $(id); if (e) e.textContent = t(k); };
    set("dt-open", "open"); set("dt-lbl", "lbl"); set("dt-h", "title"); set("dt-hint", "hint");
    set("dt-ln", "name"); set("dt-lc", "contact"); set("dt-lp", "phone"); set("dt-ly", "city"); set("dt-la", "about");
    set("dt-save", "save"); set("dt-close", "close");
    $("dt-x").setAttribute("aria-label", t("close"));
    summary();
  }
  function count() { $("dt-cnt").textContent = $("dt-about").value.length + " / 200"; }
  function fill() {
    var d = data || {};
    $("dt-name").value = d.display_name || ""; $("dt-contact").value = d.contact || "";
    $("dt-phone").value = d.phone || ""; $("dt-city").value = d.city || ""; $("dt-about").value = d.about || "";
    count();
  }

  function load() {
    var sb = window.RT_SB, u = window.RT_USER;
    if (!sb || !u) { data = null; uidNow = null; summary(); return Promise.resolve(false); }
    return sb.from("profiles").select("display_name,contact,phone,city,about").eq("id", u.id).maybeSingle()
      .then(function (r) {
        if (r.error) { console.warn("Random Trainer details:", r.error.message); return false; }
        data = r.data || {}; uidNow = u.id; summary(); return true;
      }, function () { return false; });
  }

  $("dt-open").addEventListener("click", function () {
    try { if (window.haptic) window.haptic("tap"); } catch (x) {}
    $("dt-err").textContent = "";
    load().then(function (ok) {
      if (!ok && !data) { $("dt-err").textContent = t("e_load"); }
      fill();
      if (!dlg.open) dlg.showModal();
      dlg.setAttribute("tabindex", "-1"); try { dlg.focus({ preventScroll: true }); } catch (e) {}
    });
  });
  $("dt-x").addEventListener("click", function () { dlg.close(); });
  $("dt-close").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  $("dt-about").addEventListener("input", count);

  $("dt-save").addEventListener("click", function () {
    var sb = window.RT_SB, u = window.RT_USER, err = $("dt-err"), b = this;
    err.textContent = "";
    if (!sb || !u) return;
    var v = {
      display_name: $("dt-name").value.trim().slice(0, 60),
      contact: $("dt-contact").value.trim().slice(0, 80),
      phone: $("dt-phone").value.trim().slice(0, 30),
      city: $("dt-city").value.trim().slice(0, 60),
      about: $("dt-about").value.trim()
    };
    if (v.phone && !/^[+\d\s().-]{5,30}$/.test(v.phone)) { err.textContent = t("e_phone"); return; }
    if (v.about.length > 200) { err.textContent = t("e_about"); return; }
    var up = {};
    Object.keys(v).forEach(function (k) { up[k] = v[k] || null; });   /* empty field = cleared */
    b.disabled = true; b.textContent = t("saving");
    sb.from("profiles").update(up).eq("id", u.id).select("id")
      .then(function (r) {
        b.disabled = false; b.textContent = t("save");
        if (r.error || !r.data || !r.data.length) { if (r.error) console.warn("Random Trainer details save:", r.error.message); err.textContent = t("e_save"); return; }
        data = up; summary(); dlg.close();
      }, function () { b.disabled = false; b.textContent = t("save"); err.textContent = t("e_save"); });
  });

  document.addEventListener("rt-auth", function () { data = null; load(); });   /* login or log out */
  var prev = window.__qrefresh;
  window.__qrefresh = function () { if (prev) prev(); paint(); };
  paint();
  if (window.RT_USER) load();
})();
