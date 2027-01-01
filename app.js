/* Random Trainer: the site itself (title letters, haptics, languages, booking questions) */
(function () {
  var FONTS = [
    '"Anton", Impact, sans-serif',
    '"Caveat", "Comic Sans MS", cursive',
    '"Abril Fatface", Georgia, serif',
    '"Permanent Marker", "Comic Sans MS", cursive',
    '"Space Mono", "Courier New", monospace',
    '"Playfair Display", Georgia, serif',
    '"Pacifico", cursive',
    '"Bebas Neue", Impact, sans-serif'
  ];
  var TEXT = ["Random", "Trainer"];
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function rnd(min, max) { return Math.random() * (max - min) + min; }
  function style(s) {
    var i;
    do { i = Math.floor(Math.random() * FONTS.length); } while (String(i) === s.dataset.f);
    s.dataset.f = i;
    s.style.fontFamily = FONTS[i];
    s.style.fontSize = "calc(var(--u) * " + rnd(0.62, 1).toFixed(2) + ")";
    s.style.transform = "rotate(" + rnd(-6, 6).toFixed(1) + "deg) translateY(" + rnd(-4, 4).toFixed(1) + "px)";
    var out = Math.random() < 0.2;
    s.style.color = out ? "#fff" : "#000";
    s.style.webkitTextStroke = out ? "2px #000" : "0";
  }
  function swap(s, delay) {
    setTimeout(function () {
      s.style.opacity = "0";
      setTimeout(function () { style(s); s.style.opacity = "1"; }, 220);
    }, delay || 0);
  }
  function make(el, mode) {   /* mode: "chase" = letters change one after another, "brand" = navbar, no animation, undefined = random */
    if (!el) return;
    if (mode === "brand") el.textContent = "";
    var letters = [];
    TEXT.forEach(function (word) {
      var w = document.createElement("span");
      w.className = "word";
      w.setAttribute("aria-hidden", "true");
      word.split("").forEach(function (ch) {
        var s = document.createElement("span");
        s.textContent = ch;
        style(s);
        letters.push(s);
        w.appendChild(s);
      });
      el.appendChild(w);
    });
    if (mode !== "brand") el.addEventListener("click", function () { letters.forEach(function (s, i) { swap(s, i * 70); }); });
    if (!calm && mode === "chase") {
      var c = 0;
      setInterval(function () {
        if (document.hidden || !el.offsetParent) return;
        swap(letters[c % letters.length]); c++;
      }, 650);
    }
    if (!calm && !mode) {
      setInterval(function () {
        if (document.hidden || !el.offsetParent) return;
        var n = Math.random() < 0.4 ? 2 : 1;
        for (var k = 0; k < n; k++) swap(letters[Math.floor(Math.random() * letters.length)]);
      }, 1400);
    }
  }
  var title = document.getElementById("title");
  make(title, "chase");
  make(document.querySelector(".brand"), "brand");
  make(document.getElementById("qtitle"));
  if (title) title.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); title.click(); } });
})();

(function () {
  var pat = { tick: 8, tap: 14, success: [18, 50, 28], error: [30, 45, 30] };
  var hl = document.createElement("label");
  hl.setAttribute("aria-hidden", "true");
  hl.style.display = "none";
  var hi = document.createElement("input"); hi.type = "checkbox"; hi.setAttribute("switch", "");
  hl.appendChild(hi); document.head.appendChild(hl);
  function ios() { try { hl.click(); } catch (e) {} }
  window.haptic = function (kind) {
    var p = pat[kind] || 10;
    try { if (navigator.vibrate) { navigator.vibrate(p); return; } } catch (e) {}
    ios(); if (Array.isArray(p)) setTimeout(ios, 90);
  };
  function reveal(el, cls, th) {
    if (!el) return;
    if (!("IntersectionObserver" in window)) { el.classList.add(cls); return; }
    var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { el.classList.add(cls); o.disconnect(); } }); }, { threshold: th, rootMargin: "0px 0px -22% 0px" });
    o.observe(el);
  }
  var sl = document.querySelector(".slogan");
  if (sl) setTimeout(function () { sl.classList.add("in"); }, 600);

  var cta = document.querySelector(".cta"), badge = cta && cta.querySelector("i");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function roll() {
    if (!badge || !badge.animate || calm) return;
    badge.getAnimations().forEach(function (a) { a.cancel(); });
    var X = Math.max(cta.getBoundingClientRect().left - 34 + 110, 260), R = X / 276 * 360;
    badge.animate([
      { transform: "translateY(-50%) translateX(" + (-X) + "px) rotate(" + (-R) + "deg)" },
      { transform: "translateY(-50%)" }
    ], { duration: 2400, delay: 200, easing: "cubic-bezier(.22,.7,.25,1)", fill: "backwards" });
  }
  if (cta && "IntersectionObserver" in window) {
    var seen = false;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !seen) { seen = true; roll(); }
        else if (!e.isIntersecting) seen = false;
      });
    }, { threshold: 0.6 }).observe(cta);
  }
})();

(function () {
  var DICT = {"en": {"slogan1": "Random training in Tarifa", "slogan2": "Walk, workout, meditation or more?", "slogan3": "You’ll find out when we start.", "book": "Book now", "where": "Training in Tarifa, Spain", "faq": "FAQ", "footer": "Random Trainer by ", "privlink": "Privacy", "q_who": "Who is your Random Trainer?", "a_who": "<a href='https://tomekrelski.github.io/kungsurfpanda/en/index.html' target='_blank' rel='noopener'>Kung Surf Panda</a>. A Polarifeño and multi-discipline kite instructor who has lived in Tarifa for more than 10 years. Hyperactive mind, a body full of energy, and plenty of knowledge to share. He has practised many sports and mind activities for years, and he is always still learning.", "q_why": "Why random training?", "a_why": "Same path, same results. A new path wakes up your mind and adds a bit of adventure to your life.", "q_how": "How should I do it?", "a_how": "Just say yes. Book it, show up and leave the plan to me. Give your life room for spontaneous moments instead of following the same path every time.", "q_what": "What will I do in my training?", "a_what": "That’s the surprise: you’ll only find out when we start. Every time it’s something new: learn a new skill, train in a different way, or challenge your mind to think differently. Even if you have done the activity before, you’ll get it from a different angle. Before your training you’ll just fill in a short questionnaire.", "q_cost": "How much will my training cost?", "a_cost": "Every training is designed differently, so you’ll get a price for your training and you can accept it or not. In the questionnaire you can set your budget range. A higher budget means more equipment can be used, a longer training, or more time to prepare your training with extra surprises. Sometimes a reservation fee is requested.", "q_where": "Where will my training take place?", "a_where": "Training takes place in Tarifa. I’ll send you the exact place before your training, by WhatsApp or e-mail.", "q_long": "How long will my training take?", "a_long": "It depends on your preference.", "q_weather": "What if the weather is bad?", "a_weather": "We do an indoor activity, or we enjoy the rainy day.", "q_lang": "Which language is the training in?", "a_lang": "English, Spanish or Polish. And I know body language very well too, haha.", "q_book": "How do I book?", "a_book": "Press “Book now”, pick a free day and time in the calendar, and leave your name and contact. You can also answer a few short questions. We’ll agree on the details together.", "cnt": "Question {n} of {t}", "done": "All done", "q1": "What do you like to do?", "q1s": "Pick as many as you want.", "o_sports": "Sports", "o_walks": "Walks", "o_med": "Meditation", "o_mind": "Mind activities", "o_any": "Anything, surprise me", "q2": "Private training or shared?", "q2s": "Would you like the training just for you, or is it okay to share it with someone else?", "o_priv": "Private, just me", "o_share": "Okay to share with someone else", "q3": "When do you want to know about your training?", "q3s": "Choose when I tell you what we’ll do.", "o_day": "The day before", "o_same": "The same day", "o_hour": "1 hour before", "q4": "When are you available?", "q4s": "Pick a day and a time for your random training.", "lbl_day": "Day", "lbl_part": "Time of day", "o_morn": "Morning", "o_aft": "Afternoon", "o_eve": "Evening", "lbl_time": "Exact time (optional)", "q5": "What’s your price range?", "q5s": "Move both handles to set your budget.", "q6": "Almost done", "q6s": "Tell me who you are and anything else I should know.", "lbl_name": "Your name", "lbl_extra": "Anything you want to add? (optional)", "ph_extra": "Injuries, experience level, who comes with you…", "qdone": "That’s everything!", "qdones": "Choose how to send me your answers. I’ll reply to confirm.", "back": "Back", "thx": "Thank you for your reservation!", "thxs": "See you soon.", "close": "Close", "next": "Next", "finish": "Finish", "send": "Send on WhatsApp", "e_like": "Please pick at least one option.", "e_one": "Please choose one option.", "e_day": "Please choose a day.", "e_time": "Please choose a time of day or an exact time.", "e_name": "Please write your name.", "m_hi": "Hi! I want to book a training with Random Trainer.", "m_name": "Name", "m_like": "I like", "m_train": "Training", "m_know": "Tell me about my training", "m_avail": "Available", "m_budget": "Budget", "m_extra": "Extra", "m_around": "around", "send_mail": "Send by email", "m_subject": "Random Trainer booking", "go_wa": "Opening WhatsApp…", "go_mail": "Opening your email app… If nothing opens, write to {mail}", "lbl_dur": "How long can your training be?", "o_1h": "1 hour", "o_2h": "2 hours", "lbl_like": "Or write what you like (optional)", "o_3h": "3 hours", "o_custom": "Custom", "o_allday": "All day", "lbl_hours": "How many hours?", "w_hours": "hours", "o_nolimit": "No limit", "e_dur": "Please choose how long.", "m_dur": "Duration", "lbl_contact": "WhatsApp number or email (optional)", "privacy": "Your answers are stored in a private spreadsheet and database to organise your training.", "m_contact": "Contact", "rt_free": "Free random trainings", "rt_free2": "to do wherever you are", "rt_roll": "Random training", "rt_my": "My Random Trainings", "rt_pts": "pts", "rt_title": "Your random training", "rt_your": "Your progress", "rt_rolling": "Rolling…", "rt_cat": "Category", "rt_lvl": "Level", "rt_len": "Length", "rt_1day": "1-day try", "rt_info": "What do these mean?", "rt_i_cat": "<b>Category</b> is the area of life this training works on.", "rt_i_lvl": "<b>Level</b>: Easy is for anyone, today. Medium needs some effort or care. Difficult needs preparation or experience.", "rt_i_len": "<b>1-day try</b> means you start with one day only. Like it? You can extend it.", "rt_tap": "Tap for details", "rt_tip_tap": "Tap the panda for a tip", "rt_try": "Try it today", "rt_ptip": "Panda tip", "rt_gain": "What you get if you continue", "rt_gain_note": "Results vary from person to person.", "rt_g1": "Day 1", "rt_g3": "3 days", "rt_g7": "1 week", "rt_g30": "1 month", "rt_gl": "Long term", "rt_careful": "Careful", "rt_extra": "This one needs extra care.", "rt_risk_h": "Your training, your risk.", "rt_risk": "You do every training at your own risk. Some can be dangerous if done without care or preparation. Scale it to your own ability, start easier than you think, and stop if you feel pain, dizziness or anything unusual. This is not medical advice.", "rt_more": "More about this training", "rt_prog": "Progression", "rt_video": "Video coming soon", "rt_video_go": "Watch the video", "rt_again": "Another random training", "rt_accept": "Accept", "rt_start_h": "Great, let’s start", "rt_start_sub": "Your progress is saved in your account. If you leave a contact, I can send you feedback.", "rt_when": "When will you do it?", "rt_today": "Today", "rt_tomorrow": "Tomorrow", "rt_why": "Most trainings are easy enough to do today. Why wait?", "rt_priv": "Your name and progress are stored in a private spreadsheet to follow your progress.", "rt_go": "Start", "rt_for": "Training for {n}", "rt_day": "Day {n} of {t}", "rt_day_open": "Day {n} · lifetime", "rt_alldone": "All days done", "rt_done": "Done today ✓", "rt_done_today": "Done for today ✓", "rt_starts_tm": "Starts tomorrow", "rt_streak": "Day streak: {s}", "rt_points": "Panda points: {p}", "rt_c1": "Day {n} done. Nice work.", "rt_c3": "3 days in a row. The panda is dancing.", "rt_c7": "A full week! The panda is dancing.", "rt_cfin": "Training finished! The panda is proud of you.", "rt_cfin1": "Day 1 done. The panda is proud. Keep going?", "rt_c_today": "Today is day 1. The panda is with you.", "rt_c_tmr": "See you tomorrow. The panda will wait for you.", "rt_keep": "Well done! Keep going?", "rt_notnow": "Not now", "rt_d3": "3 days", "rt_w1": "1 week", "rt_m1": "1 month", "rt_y1": "1 year", "rt_life": "Lifetime", "rt_remind": "Reminder time", "rt_cal_g": "Google Calendar", "rt_cal_i": "Apple / Outlook (.ics)", "rt_share": "Share", "rt_share_txt": "I accepted a random training: {t}. Get yours at randomtrainer.com", "rt_copied": "Copied", "rt_cal_title": "Random training: {t}", "rt_all": "See all my Random Trainings", "rt_empty": "No trainings yet. Roll the dice to start your first one.", "rt_active": "Active", "rt_finished": "Finished", "rt_st_pts": "Panda points", "rt_st_streak": "Day streak", "rt_st_fin": "Finished", "rt_saved": "Saved in your account.", "rt_new": "Roll a new training", "rt_err": "Couldn’t load trainings.", "faq_filter": "Filter the questions", "faq_all": "All", "faq_live": "Live random training", "faq_free": "Free random trainings", "q_f1": "What are the free random trainings?", "a_f1": "Small challenges you can do anywhere in the world. Press “Random training” and you get one at random. The training with me in Tarifa is a different, real-life experience.", "q_f2": "Is it really free? Do I need an account?", "a_f2": "Yes, it is free, and you can roll without an account. To accept a training and follow your progress, log in with Google or with your e-mail (no password, we send you a link). Accounts are for people aged 18 or older.", "q_f3": "How does it work?", "a_f3": "You press the button and get a random training. If you like it, you accept it (you log in once) and try it for one day. Then, if you want, you can extend it (for example to 3 days, a week or a month). Every day you finish gives you 10 Panda points.", "q_f4": "Is it safe?", "a_f4": "Every training has its own warning. You do everything at your own risk and at your own level, and you stop if you feel pain, dizziness or anything unusual. It is not medical advice. If you have a health condition, ask your doctor first.", "q_f5": "Where is my progress saved? What if I change phone?", "a_f5": "It is saved in your account. Log in with the same email on any phone or computer and you continue where you stopped.", "q_f6": "What happens with my email, name and contact?", "a_f6": "They are optional. If you leave them, I keep them in a private spreadsheet to follow your progress and send you feedback. I don’t share them, and you can ask me to delete them at any time.", "a_f6off": "Your email is only used to log you in. The name and contact you can add when you start a training are optional and are saved in your account, where only you and I can see them. You can ask me to delete your account at any time. If you write a review, your name and belt are shown with it.", "q_f7": "Can I share my training?", "a_f7": "Yes. After you accept it, open it in your profile and share it on WhatsApp, Facebook, X or Telegram, or copy the text.", "rt_c_Body": "Body", "rt_c_Mind": "Mind", "rt_c_Calm": "Calm", "rt_c_Social": "Social", "rt_c_Skills": "Skills", "rt_c_Attention": "Attention", "rt_c_Nature": "Nature", "rt_c_Creative": "Creative", "rt_c_Courage": "Courage", "rt_c_FoodRest": "Food & Rest", "rt_d_Easy": "Easy", "rt_d_Medium": "Medium", "rt_d_Difficult": "Difficult", "pf_title": "Profile", "pf_need": "Log in to see your trainings.", "pf_login": "Log in", "pf_logout": "Log out", "pf_acct": "Account", "rt_del": "Delete this training", "rt_del_q": "Delete this training and its progress? Your points stay. This cannot be undone.", "rt_added": "Added to your trainings ✓", "rt_dberr": "Could not save or load. Please check your connection and try again.", "rt_open": "Open progress", "rt_f_all": "All", "rt_f_todo": "To do today", "rt_f_none": "Nothing here yet.", "rt_done_of": "{d} of {t} done", "rt_done_open": "Days done: {d} · next goal: {m}", "rt_lg_done": "Done", "rt_lg_now": "Today", "rt_lg_next": "Coming", "rt_share_h": "Share your goal", "rt_share_p": "Share it on your favourite social media. When you tell people your goal, you are more likely to reach it.", "rt_copy": "Copy text", "rt_sh_new": "I just started this random training on the Random Trainer website: {t}. Day 1 of {n}. Join me!", "rt_sh_day": "Day {x} of {n} of my random training: {t}. I started it on the Random Trainer website. Join me!", "rt_sh_open": "Day {x} of my lifetime random training: {t}. I started it on the Random Trainer website. Join me!", "rt_sh_fin": "I finished my random training: {t}! Get yours!", "ses_h": "Live sessions with Kung Surf Panda", "ses_none": "You have no live session yet. Book your first one.", "ses_book": "Book a session", "ses_book2": "Book another session", "ses_fb_add": "Write feedback", "ses_fb_edit": "Edit feedback", "ses_fb_lbl": "Your feedback", "ses_fb_ph": "What did you like? What was hard?", "ses_fb_save": "Save feedback", "ses_fb_cancel": "Cancel", "ses_fb_ok": "Saved ✓", "ses_fb_err": "Could not save. Please try again.", "rt_log": "Log amount", "rt_amt_h": "How many today? (optional)", "rt_amt_edit": "Change the amount for day {n}", "rt_amt_n": "How many?", "rt_amt_u": "Unit, e.g. push-ups", "rt_amt_skip": "Skip", "rt_amt_save": "Save", "rt_amt_cancel": "Cancel", "rt_amt_e1": "Enter a whole number, or tap Skip.", "rt_amt_e1b": "Enter a whole number.", "rt_amt_e2": "Write a unit, for example push-ups.", "rt_gr_bars": "Bars per day", "rt_gr_tot": "Total", "rt_gr_stats": "Total: {t} {u} · Best day: {b}", "rt_gr_alt": "Amount per day", "rt_fb_note": "Text copied. Paste it into your Facebook post.", "q_f8": "What are Panda points and belts?", "a_f8": "Every day of a training you mark as done gives you 10 Panda points. Points collect into belts: white, yellow (500), green (1500), blue (3000), red (5000) and black (7800). You can see your belt in your profile.", "q_f9": "Can I read and write reviews?", "a_f9": "Everybody can read reviews. To write one, log in and do at least one day of the training. You give 1 to 5 pandas and can add a short comment. Your name and belt are shown with it, and you can edit or delete it later.", "q_f10": "What is “Build with me”?", "a_f10": "It’s where you can send me a training idea, a request, a website idea or a problem. You need to log in, and only I read what you send."}, "es": {"slogan1": "Entrenamiento aleatorio en Tarifa", "slogan2": "¿Caminar, entrenar, meditar o más?", "slogan3": "Lo descubrirás cuando empecemos.", "book": "Reservar ahora", "where": "Entrenamientos en Tarifa, España", "faq": "Preguntas frecuentes", "footer": "Random Trainer por ", "privlink": "Privacidad", "q_who": "¿Quién es tu Random Trainer?", "a_who": "<a href='https://tomekrelski.github.io/kungsurfpanda/en/index.html' target='_blank' rel='noopener'>Kung Surf Panda</a>. Instructor de kite polarifeño con experiencia en muchas disciplinas, que vive en Tarifa desde hace más de 10 años. Mente y cuerpo hiperactivos, llenos de energía y de conocimientos para compartir. Practica muchos deportes y actividades mentales desde hace años y siempre sigue aprendiendo.", "q_why": "¿Por qué un entrenamiento sorpresa?", "a_why": "Mismo camino, mismos resultados. Un camino nuevo despierta tu mente y le da un toque de aventura a tu vida.", "q_how": "¿Cómo lo hago?", "a_how": "Simplemente di que sí. Reserva, aparece y deja el plan en mis manos. Dale espacio a tu vida para momentos espontáneos en vez de seguir siempre el mismo camino.", "q_what": "¿Qué haré en mi entrenamiento?", "a_what": "Esa es la sorpresa: solo lo descubrirás cuando empecemos. Cada vez es algo nuevo: aprende una habilidad nueva, entrena de otra forma o rétate a pensar de manera diferente. Aunque ya hayas hecho la actividad antes, la vivirás desde otro ángulo. Antes de tu entrenamiento solo rellenarás un cuestionario corto.", "q_cost": "¿Cuánto costará mi entrenamiento?", "a_cost": "Cada entrenamiento se diseña de forma diferente, así que recibirás un precio para el tuyo y podrás aceptarlo o no. En el cuestionario puedes fijar tu rango de presupuesto. Un presupuesto mayor significa que se puede usar más material, un entrenamiento más largo o más tiempo de preparación con sorpresas extra. A veces se pide una cuota de reserva.", "q_where": "¿Dónde será mi entrenamiento?", "a_where": "Los entrenamientos son en Tarifa. Te enviaré el lugar exacto antes de tu entrenamiento, por WhatsApp o correo.", "q_long": "¿Cuánto dura mi entrenamiento?", "a_long": "Depende de tus preferencias.", "q_weather": "¿Y si hace mal tiempo?", "a_weather": "Hacemos una actividad en interior o disfrutamos del día de lluvia.", "q_lang": "¿En qué idioma es el entrenamiento?", "a_lang": "En inglés, español o polaco. Y el lenguaje corporal también lo domino muy bien, jajaja.", "q_book": "¿Cómo reservo?", "a_book": "Pulsa “Reservar ahora”, elige un día y una hora libres en el calendario y deja tu nombre y contacto. Si quieres, responde también a unas preguntas cortas. Los detalles los acordamos juntos.", "cnt": "Pregunta {n} de {t}", "done": "Todo listo", "q1": "¿Qué te gusta hacer?", "q1s": "Elige todo lo que quieras.", "o_sports": "Deportes", "o_walks": "Paseos", "o_med": "Meditación", "o_mind": "Actividades mentales", "o_any": "Cualquier cosa, sorpréndeme", "q2": "¿Entrenamiento privado o compartido?", "q2s": "¿Lo quieres solo para ti o te parece bien compartirlo con otra persona?", "o_priv": "Privado, solo yo", "o_share": "Me parece bien compartirlo", "q3": "¿Cuándo te cuento lo que haremos?", "q3s": "Elige el momento que prefieras para saberlo.", "o_day": "El día anterior", "o_same": "El mismo día", "o_hour": "1 hora antes", "q4": "¿Cuándo estás disponible?", "q4s": "Elige un día y una hora para tu entrenamiento aleatorio.", "lbl_day": "Día", "lbl_part": "Momento del día", "o_morn": "Mañana", "o_aft": "Tarde", "o_eve": "Noche", "lbl_time": "Hora exacta (opcional)", "q5": "¿Cuál es tu presupuesto?", "q5s": "Mueve los dos controles para fijar tu rango de precio.", "q6": "Casi listo", "q6s": "Dime quién eres y cualquier otra cosa que deba saber.", "lbl_name": "Tu nombre", "lbl_extra": "¿Quieres añadir algo? (opcional)", "ph_extra": "Lesiones, nivel de experiencia, quién viene contigo…", "qdone": "¡Eso es todo!", "qdones": "Elige cómo enviarme tus respuestas. Te responderé para confirmar.", "back": "Atrás", "thx": "¡Gracias por tu reserva!", "thxs": "¡Nos vemos pronto!", "close": "Cerrar", "next": "Siguiente", "finish": "Terminar", "send": "Enviar por WhatsApp", "e_like": "Elige al menos una opción.", "e_one": "Elige una opción.", "e_day": "Elige un día.", "e_time": "Elige un momento del día o una hora exacta.", "e_name": "Escribe tu nombre.", "m_hi": "¡Hola! Quiero reservar un entrenamiento con Random Trainer.", "m_name": "Nombre", "m_like": "Me gusta", "m_train": "Entrenamiento", "m_know": "Quiero saber mi entrenamiento", "m_avail": "Disponibilidad", "m_budget": "Presupuesto", "m_extra": "Extra", "m_around": "sobre las", "send_mail": "Enviar por correo", "m_subject": "Reserva Random Trainer", "go_wa": "Abriendo WhatsApp…", "go_mail": "Abriendo tu aplicación de correo… Si no se abre nada, escribe a {mail}", "lbl_dur": "¿Cuánto tiempo puede durar tu entrenamiento?", "o_1h": "1 hora", "o_2h": "2 horas", "lbl_like": "O escribe lo que te gusta (opcional)", "o_3h": "3 horas", "o_custom": "Otra duración", "o_allday": "Todo el día", "lbl_hours": "¿Cuántas horas?", "w_hours": "horas", "o_nolimit": "Sin límite", "e_dur": "Elige cuánto tiempo.", "m_dur": "Duración", "lbl_contact": "Número de WhatsApp o correo (opcional)", "privacy": "Tus respuestas se guardan en una hoja de cálculo y una base de datos privadas para organizar tu entrenamiento.", "m_contact": "Contacto", "rt_free": "Entrenamientos aleatorios gratis", "rt_free2": "para hacer donde estés", "rt_roll": "Entrenamiento aleatorio", "rt_my": "Mis Entrenamientos Aleatorios", "rt_pts": "pts", "rt_title": "Tu entrenamiento aleatorio", "rt_your": "Tu progreso", "rt_rolling": "Tirando…", "rt_cat": "Categoría", "rt_lvl": "Nivel", "rt_len": "Duración", "rt_1day": "Prueba de 1 día", "rt_info": "¿Qué significan?", "rt_i_cat": "<b>Categoría</b> es el área de la vida en la que trabaja este entrenamiento.", "rt_i_lvl": "<b>Nivel</b>: Fácil es para cualquiera, hoy. Medio requiere algo de esfuerzo o cuidado. Difícil requiere preparación o experiencia.", "rt_i_len": "<b>Prueba de 1 día</b> significa que empiezas con un solo día. ¿Te gusta? Puedes ampliarla.", "rt_tap": "Toca para ver los detalles", "rt_tip_tap": "Toca al panda para ver un consejo", "rt_try": "Pruébalo hoy", "rt_ptip": "Consejo del panda", "rt_gain": "Lo que consigues si continúas", "rt_gain_note": "Los resultados varían de una persona a otra.", "rt_g1": "Día 1", "rt_g3": "3 días", "rt_g7": "1 semana", "rt_g30": "1 mes", "rt_gl": "A largo plazo", "rt_careful": "Cuidado", "rt_extra": "Este requiere un cuidado especial.", "rt_risk_h": "Tu entrenamiento, tu riesgo.", "rt_risk": "Haces cada entrenamiento bajo tu propio riesgo. Algunos pueden ser peligrosos si se hacen sin cuidado o preparación. Adáptalo a tu propia capacidad, empieza más fácil de lo que crees y para si sientes dolor, mareo o cualquier cosa extraña. Esto no es consejo médico.", "rt_more": "Más sobre este entrenamiento", "rt_prog": "Progresión", "rt_video": "Vídeo próximamente", "rt_video_go": "Ver el vídeo", "rt_again": "Otro entrenamiento aleatorio", "rt_accept": "Aceptar", "rt_start_h": "Genial, empecemos", "rt_start_sub": "Tu progreso se guarda en tu cuenta. Si dejas un contacto, puedo enviarte comentarios.", "rt_when": "¿Cuándo lo harás?", "rt_today": "Hoy", "rt_tomorrow": "Mañana", "rt_why": "La mayoría de los entrenamientos son lo bastante fáciles para hacerlos hoy. ¿Por qué esperar?", "rt_priv": "Tu nombre y tu progreso se guardan en una hoja de cálculo privada para seguir tu progreso.", "rt_go": "Empezar", "rt_for": "Entrenamiento de {n}", "rt_day": "Día {n} de {t}", "rt_day_open": "Día {n} · de por vida", "rt_alldone": "Todos los días hechos", "rt_done": "Hecho hoy ✓", "rt_done_today": "Hecho por hoy ✓", "rt_starts_tm": "Empieza mañana", "rt_streak": "Días seguidos: {s}", "rt_points": "Puntos panda: {p}", "rt_c1": "Día {n} hecho. Buen trabajo.", "rt_c3": "3 días seguidos. El panda baila.", "rt_c7": "¡Una semana entera! El panda baila.", "rt_cfin": "¡Entrenamiento terminado! El panda está orgulloso de ti.", "rt_cfin1": "Día 1 hecho. El panda está orgulloso. ¿Sigues?", "rt_c_today": "Hoy es el día 1. El panda está contigo.", "rt_c_tmr": "Hasta mañana. El panda te espera.", "rt_keep": "¡Bien hecho! ¿Quieres seguir?", "rt_notnow": "Ahora no", "rt_d3": "3 días", "rt_w1": "1 semana", "rt_m1": "1 mes", "rt_y1": "1 año", "rt_life": "De por vida", "rt_remind": "Hora del recordatorio", "rt_cal_g": "Google Calendar", "rt_cal_i": "Apple / Outlook (.ics)", "rt_share": "Compartir", "rt_share_txt": "He aceptado un entrenamiento aleatorio: {t}. Consigue el tuyo en randomtrainer.com", "rt_copied": "Copiado", "rt_cal_title": "Entrenamiento aleatorio: {t}", "rt_all": "Ver todos mis Entrenamientos Aleatorios", "rt_empty": "Aún no tienes entrenamientos. Tira el dado para empezar el primero.", "rt_active": "Activo", "rt_finished": "Terminado", "rt_st_pts": "Puntos panda", "rt_st_streak": "Días seguidos", "rt_st_fin": "Terminados", "rt_saved": "Guardado en tu cuenta.", "rt_new": "Tira un nuevo entrenamiento", "rt_err": "No se pudieron cargar los entrenamientos.", "faq_filter": "Filtrar las preguntas", "faq_all": "Todas", "faq_live": "Entrenamiento aleatorio en vivo", "faq_free": "Entrenamientos aleatorios gratis", "q_f1": "¿Qué son los entrenamientos aleatorios gratis?", "a_f1": "Pequeños retos que puedes hacer en cualquier lugar del mundo. Pulsa “Entrenamiento aleatorio” y recibes uno al azar. El entrenamiento conmigo en Tarifa es una experiencia distinta, en la vida real.", "q_f2": "¿Es de verdad gratis? ¿Necesito una cuenta?", "a_f2": "Sí, es gratis y puedes tirar sin cuenta. Para aceptar un entrenamiento y seguir tu progreso, inicia sesión con Google o con tu correo (sin contraseña, te enviamos un enlace). Las cuentas son para mayores de 18 años.", "q_f3": "¿Cómo funciona?", "a_f3": "Pulsas el botón y recibes un entrenamiento al azar. Si te gusta, lo aceptas (inicias sesión una vez) y lo pruebas durante un día. Después, si quieres, puedes ampliarlo (por ejemplo a 3 días, una semana o un mes). Cada día que terminas te da 10 puntos panda.", "q_f4": "¿Es seguro?", "a_f4": "Cada entrenamiento tiene su propia advertencia. Haces todo bajo tu propio riesgo y a tu propio nivel, y paras si sientes dolor, mareo o algo raro. No es consejo médico. Si tienes alguna condición de salud, consulta antes a tu médico.", "q_f5": "¿Dónde se guarda mi progreso? ¿Y si cambio de móvil?", "a_f5": "Se guarda en tu cuenta. Inicia sesión con el mismo email en cualquier móvil u ordenador y sigues donde lo dejaste.", "q_f6": "¿Qué pasa con mi email, mi nombre y mi contacto?", "a_f6": "Son opcionales. Si los dejas, los guardo en una hoja de cálculo privada para seguir tu progreso y enviarte comentarios. No los comparto y puedes pedirme que los borre en cualquier momento.", "a_f6off": "Tu email solo se usa para iniciar tu sesión. El nombre y el contacto que puedes añadir al empezar un entrenamiento son opcionales y se guardan en tu cuenta, donde solo tú y yo podemos verlos. Puedes pedirme que borre tu cuenta en cualquier momento. Si escribes una reseña, se muestran tu nombre y tu cinturón.", "q_f7": "¿Puedo compartir mi entrenamiento?", "a_f7": "Sí. Después de aceptarlo, ábrelo en tu perfil y compártelo en WhatsApp, Facebook, X o Telegram, o copia el texto.", "rt_c_Body": "Cuerpo", "rt_c_Mind": "Mente", "rt_c_Calm": "Calma", "rt_c_Social": "Social", "rt_c_Skills": "Habilidades", "rt_c_Attention": "Atención", "rt_c_Nature": "Naturaleza", "rt_c_Creative": "Creatividad", "rt_c_Courage": "Valentía", "rt_c_FoodRest": "Comida y descanso", "rt_d_Easy": "Fácil", "rt_d_Medium": "Medio", "rt_d_Difficult": "Difícil", "pf_title": "Perfil", "pf_need": "Inicia sesión para ver tus entrenamientos.", "pf_login": "Iniciar sesión", "pf_logout": "Cerrar sesión", "pf_acct": "Cuenta", "rt_del": "Eliminar este entrenamiento", "rt_del_q": "¿Eliminar este entrenamiento y su progreso? Tus puntos se quedan. No se puede deshacer.", "rt_added": "Añadido a tus entrenamientos ✓", "rt_dberr": "No se pudo guardar o cargar. Revisa tu conexión e inténtalo de nuevo.", "rt_open": "Abrir progreso", "rt_f_all": "Todos", "rt_f_todo": "Para hoy", "rt_f_none": "Aquí no hay nada todavía.", "rt_done_of": "{d} de {t} hechos", "rt_done_open": "Días hechos: {d} · próxima meta: {m}", "rt_lg_done": "Hecho", "rt_lg_now": "Hoy", "rt_lg_next": "Pendiente", "rt_share_h": "Comparte tu meta", "rt_share_p": "Compártelo en tu red social favorita. Cuando cuentas tu meta a otras personas, es más probable que la alcances.", "rt_copy": "Copiar texto", "rt_sh_new": "Acabo de empezar este entrenamiento aleatorio en la web de Random Trainer: {t}. Día 1 de {n}. ¡Únete!", "rt_sh_day": "Día {x} de {n} de mi entrenamiento aleatorio: {t}. Lo empecé en la web de Random Trainer. ¡Únete!", "rt_sh_open": "Día {x} de mi entrenamiento aleatorio de por vida: {t}. Lo empecé en la web de Random Trainer. ¡Únete!", "rt_sh_fin": "¡He terminado mi entrenamiento aleatorio: {t}! ¡Consigue el tuyo!", "ses_h": "Sesiones en directo con Kung Surf Panda", "ses_none": "Todavía no tienes ninguna sesión en directo. Reserva la primera.", "ses_book": "Reservar una sesión", "ses_book2": "Reservar otra sesión", "ses_fb_add": "Escribir opinión", "ses_fb_edit": "Editar opinión", "ses_fb_lbl": "Tu opinión", "ses_fb_ph": "¿Qué te gustó? ¿Qué te costó?", "ses_fb_save": "Guardar opinión", "ses_fb_cancel": "Cancelar", "ses_fb_ok": "Guardado ✓", "ses_fb_err": "No se pudo guardar. Inténtalo de nuevo.", "rt_log": "Anotar cantidad", "rt_amt_h": "¿Cuántos hoy? (opcional)", "rt_amt_edit": "Cambia la cantidad del día {n}", "rt_amt_n": "¿Cuántos?", "rt_amt_u": "Unidad, p. ej. flexiones", "rt_amt_skip": "Omitir", "rt_amt_save": "Guardar", "rt_amt_cancel": "Cancelar", "rt_amt_e1": "Escribe un número entero o pulsa Omitir.", "rt_amt_e1b": "Escribe un número entero.", "rt_amt_e2": "Escribe una unidad, por ejemplo flexiones.", "rt_gr_bars": "Barras por día", "rt_gr_tot": "Total", "rt_gr_stats": "Total: {t} {u} · Mejor día: {b}", "rt_gr_alt": "Cantidad por día", "rt_fb_note": "Texto copiado. Pégalo en tu publicación de Facebook.", "q_f8": "¿Qué son los puntos panda y los cinturones?", "a_f8": "Cada día de entrenamiento que marcas como hecho te da 10 puntos panda. Los puntos suman cinturones: blanco, amarillo (500), verde (1500), azul (3000), rojo (5000) y negro (7800). Ves tu cinturón en tu perfil.", "q_f9": "¿Puedo leer y escribir reseñas?", "a_f9": "Todos pueden leer las reseñas. Para escribir una, inicia sesión y haz al menos un día del entrenamiento. Das de 1 a 5 pandas y puedes añadir un comentario corto. Se muestran tu nombre y tu cinturón, y puedes editarla o borrarla después.", "q_f10": "¿Qué es “Crea conmigo”?", "a_f10": "Es el lugar para enviarme una idea de entrenamiento, una petición, una idea para la web o un problema. Hay que iniciar sesión y solo yo leo lo que envías."}, "pl": {"slogan1": "Losowy trening w Tarifie", "slogan2": "Spacer, trening, medytacja i więcej?", "slogan3": "Dowiesz się, kiedy zaczniemy.", "book": "Zarezerwuj teraz", "where": "Treningi w Tarifie, Hiszpania", "faq": "Najczęstsze pytania", "footer": "Random Trainer od ", "privlink": "Prywatność", "q_who": "Kim jest Twój Random Trainer?", "a_who": "<a href='https://tomekrelski.github.io/kungsurfpanda/en/index.html' target='_blank' rel='noopener'>Kung Surf Panda</a>. Polarifeño, instruktor kitesurfingu z doświadczeniem w wielu dyscyplinach, mieszkający w Tarifie od ponad 10 lat. Hiperaktywny umysł i ciało pełne energii oraz wiedzy, którą chętnie się dzieli. Od lat uprawia wiele sportów i aktywności umysłowych i wciąż się uczy.", "q_why": "Dlaczego losowy trening?", "a_why": "Ta sama ścieżka, te same efekty. Nowa ścieżka budzi umysł i dodaje życiu odrobinę przygody.", "q_how": "Jak to zrobić?", "a_how": "Po prostu powiedz „tak”. Zarezerwuj, przyjdź i zostaw plan mnie. Daj swojemu życiu przestrzeń na spontaniczne chwile, zamiast zawsze iść tą samą drogą.", "q_what": "Co będę robić na treningu?", "a_what": "Na tym polega niespodzianka: dowiesz się dopiero, gdy zaczniemy. Za każdym razem coś nowego: naucz się nowej umiejętności, trenuj w inny sposób albo zmuś swój umysł do innego myślenia. Nawet jeśli już robiłeś(-aś) daną aktywność, zrobisz ją pod innym kątem. Przed treningiem wypełnisz tylko krótki kwestionariusz.", "q_cost": "Ile będzie kosztował mój trening?", "a_cost": "Każdy trening jest zaprojektowany inaczej, więc dostaniesz cenę swojego treningu i możesz ją przyjąć lub nie. W kwestionariuszu możesz ustawić przedział budżetu. Wyższy budżet oznacza, że można użyć więcej sprzętu, trening może być dłuższy albo jego przygotowanie zajmie więcej czasu i dodamy dodatkowe niespodzianki. Czasami prosimy o opłatę rezerwacyjną.", "q_where": "Gdzie odbędzie się mój trening?", "a_where": "Treningi odbywają się w Tarifie. Dokładne miejsce wyślę Ci przed treningiem przez WhatsApp lub e-mail.", "q_long": "Ile trwa mój trening?", "a_long": "To zależy od Twoich preferencji.", "q_weather": "A co, jeśli będzie zła pogoda?", "a_weather": "Robimy aktywność w pomieszczeniu albo cieszymy się deszczowym dniem.", "q_lang": "W jakim języku jest trening?", "a_lang": "Po angielsku, hiszpańsku lub polsku. A język ciała znam też świetnie, hahaha.", "q_book": "Jak zarezerwować?", "a_book": "Kliknij „Zarezerwuj teraz”, wybierz w kalendarzu wolny dzień i godzinę i zostaw imię oraz kontakt. Możesz też odpowiedzieć na kilka krótkich pytań. Szczegóły ustalimy razem.", "cnt": "Pytanie {n} z {t}", "done": "Gotowe", "q1": "Co lubisz robić?", "q1s": "Wybierz, ile chcesz.", "o_sports": "Sport", "o_walks": "Spacery", "o_med": "Medytacja", "o_mind": "Aktywności umysłowe", "o_any": "Cokolwiek, zaskocz mnie", "q2": "Trening prywatny czy wspólny?", "q2s": "Wolisz trening tylko dla siebie, czy możesz go dzielić z kimś jeszcze?", "o_priv": "Prywatny, tylko ja", "o_share": "Mogę trenować z kimś jeszcze", "q3": "Kiedy chcesz dowiedzieć się o swoim treningu?", "q3s": "Wybierz, kiedy powiem Ci, co będziemy robić.", "o_day": "Dzień wcześniej", "o_same": "W dniu treningu", "o_hour": "1 godzinę wcześniej", "q4": "Kiedy masz czas?", "q4s": "Wybierz dzień i porę swojego losowego treningu.", "lbl_day": "Dzień", "lbl_part": "Pora dnia", "o_morn": "Rano", "o_aft": "Po południu", "o_eve": "Wieczorem", "lbl_time": "Dokładna godzina (opcjonalnie)", "q5": "Jaki masz budżet?", "q5s": "Przesuń oba suwaki, aby ustawić przedział cenowy.", "q6": "Prawie gotowe", "q6s": "Powiedz, kim jesteś, i dodaj wszystko, co powinienem wiedzieć.", "lbl_name": "Twoje imię", "lbl_extra": "Chcesz coś dodać? (opcjonalnie)", "ph_extra": "Kontuzje, poziom doświadczenia, kto przyjdzie z Tobą…", "qdone": "To wszystko!", "qdones": "Wybierz, jak wysłać mi odpowiedzi. Odpiszę, żeby potwierdzić.", "back": "Wstecz", "thx": "Dziękuję za rezerwację!", "thxs": "Do zobaczenia wkrótce!", "close": "Zamknij", "next": "Dalej", "finish": "Zakończ", "send": "Wyślij przez WhatsApp", "e_like": "Wybierz co najmniej jedną opcję.", "e_one": "Wybierz jedną opcję.", "e_day": "Wybierz dzień.", "e_time": "Wybierz porę dnia lub dokładną godzinę.", "e_name": "Wpisz swoje imię.", "m_hi": "Cześć! Chcę zarezerwować trening z Random Trainer.", "m_name": "Imię", "m_like": "Lubię", "m_train": "Trening", "m_know": "Kiedy chcę poznać trening", "m_avail": "Termin", "m_budget": "Budżet", "m_extra": "Dodatkowo", "m_around": "około", "send_mail": "Wyślij e-mailem", "m_subject": "Rezerwacja Random Trainer", "go_wa": "Otwieram WhatsApp…", "go_mail": "Otwieram aplikację pocztową… Jeśli nic się nie otworzy, napisz na {mail}", "lbl_dur": "Jak długo może trwać Twój trening?", "o_1h": "1 godzina", "o_2h": "2 godziny", "lbl_like": "Albo napisz, co lubisz (opcjonalnie)", "o_3h": "3 godziny", "o_custom": "Inna liczba", "o_allday": "Cały dzień", "lbl_hours": "Ile godzin?", "w_hours": "godz.", "o_nolimit": "Bez limitu", "e_dur": "Wybierz, jak długo.", "m_dur": "Czas trwania", "lbl_contact": "Numer WhatsApp lub e-mail (opcjonalnie)", "privacy": "Twoje odpowiedzi są zapisywane w prywatnym arkuszu i bazie danych, aby zorganizować Twój trening.", "m_contact": "Kontakt", "rt_free": "Darmowe losowe treningi", "rt_free2": "do zrobienia, gdziekolwiek jesteś", "rt_roll": "Losowy trening", "rt_my": "Moje Losowe Treningi", "rt_pts": "pkt", "rt_title": "Twój losowy trening", "rt_your": "Twój postęp", "rt_rolling": "Losuję…", "rt_cat": "Kategoria", "rt_lvl": "Poziom", "rt_len": "Czas", "rt_1day": "Próba na 1 dzień", "rt_info": "Co to znaczy?", "rt_i_cat": "<b>Kategoria</b> to obszar życia, nad którym pracuje ten trening.", "rt_i_lvl": "<b>Poziom</b>: Łatwy jest dla każdego, już dziś. Średni wymaga wysiłku lub ostrożności. Trudny wymaga przygotowania lub doświadczenia.", "rt_i_len": "<b>Próba na 1 dzień</b> oznacza, że zaczynasz tylko od jednego dnia. Spodobało się? Możesz ją przedłużyć.", "rt_tap": "Dotknij, aby zobaczyć szczegóły", "rt_tip_tap": "Dotknij pandy, aby poznać radę", "rt_try": "Spróbuj dziś", "rt_ptip": "Rada pandy", "rt_gain": "Co zyskasz, jeśli będziesz kontynuować", "rt_gain_note": "Efekty są różne u różnych osób.", "rt_g1": "Dzień 1", "rt_g3": "3 dni", "rt_g7": "1 tydzień", "rt_g30": "1 miesiąc", "rt_gl": "Długoterminowo", "rt_careful": "Uwaga", "rt_extra": "Ten wymaga szczególnej ostrożności.", "rt_risk_h": "Twój trening, Twoje ryzyko.", "rt_risk": "Każdy trening wykonujesz na własne ryzyko. Niektóre mogą być niebezpieczne, jeśli robisz je bez ostrożności lub przygotowania. Dostosuj trening do swoich możliwości, zacznij łatwiej, niż myślisz, i przerwij, jeśli poczujesz ból, zawroty głowy lub cokolwiek niepokojącego. To nie jest porada medyczna.", "rt_more": "Więcej o tym treningu", "rt_prog": "Progresja", "rt_video": "Wideo wkrótce", "rt_video_go": "Obejrzyj wideo", "rt_again": "Kolejny losowy trening", "rt_accept": "Akceptuję", "rt_start_h": "Świetnie, zaczynamy", "rt_start_sub": "Twój postęp jest zapisywany na Twoim koncie. Jeśli zostawisz kontakt, mogę przesłać Ci informację zwrotną.", "rt_when": "Kiedy to zrobisz?", "rt_today": "Dziś", "rt_tomorrow": "Jutro", "rt_why": "Większość treningów jest na tyle łatwa, że możesz zrobić je dziś. Po co czekać?", "rt_priv": "Twoje imię i postęp są zapisywane w prywatnym arkuszu, aby śledzić Twój postęp.", "rt_go": "Zaczynam", "rt_for": "Trening: {n}", "rt_day": "Dzień {n} z {t}", "rt_day_open": "Dzień {n} · na całe życie", "rt_alldone": "Wszystkie dni zrobione", "rt_done": "Zrobione dziś ✓", "rt_done_today": "Na dziś zrobione ✓", "rt_starts_tm": "Zaczyna się jutro", "rt_streak": "Dni z rzędu: {s}", "rt_points": "Punkty pandy: {p}", "rt_c1": "Dzień {n} zrobiony. Dobra robota.", "rt_c3": "3 dni z rzędu. Panda tańczy.", "rt_c7": "Cały tydzień! Panda tańczy.", "rt_cfin": "Trening ukończony! Panda jest z Ciebie dumna.", "rt_cfin1": "Dzień 1 zrobiony. Panda jest dumna. Kontynuujesz?", "rt_c_today": "Dziś dzień 1. Panda jest z Tobą.", "rt_c_tmr": "Do jutra. Panda na Ciebie poczeka.", "rt_keep": "Dobra robota! Chcesz kontynuować?", "rt_notnow": "Nie teraz", "rt_d3": "3 dni", "rt_w1": "1 tydzień", "rt_m1": "1 miesiąc", "rt_y1": "1 rok", "rt_life": "Na całe życie", "rt_remind": "Godzina przypomnienia", "rt_cal_g": "Kalendarz Google", "rt_cal_i": "Apple / Outlook (.ics)", "rt_share": "Udostępnij", "rt_share_txt": "Przyjąłem(-ęłam) losowy trening: {t}. Wylosuj swój na randomtrainer.com", "rt_copied": "Skopiowano", "rt_cal_title": "Losowy trening: {t}", "rt_all": "Zobacz wszystkie moje Losowe Treningi", "rt_empty": "Nie masz jeszcze treningów. Rzuć kostką, aby zacząć pierwszy.", "rt_active": "Aktywny", "rt_finished": "Ukończony", "rt_st_pts": "Punkty pandy", "rt_st_streak": "Dni z rzędu", "rt_st_fin": "Ukończone", "rt_saved": "Zapisane na Twoim koncie.", "rt_new": "Wylosuj nowy trening", "rt_err": "Nie udało się wczytać treningów.", "faq_filter": "Filtruj pytania", "faq_all": "Wszystkie", "faq_live": "Losowy trening na żywo", "faq_free": "Darmowe losowe treningi", "q_f1": "Czym są darmowe losowe treningi?", "a_f1": "Małe wyzwania, które możesz robić w dowolnym miejscu na świecie. Naciśnij „Losowy trening” i dostajesz jeden losowy. Trening ze mną w Tarifie to inne doświadczenie, na żywo.", "q_f2": "Czy to naprawdę za darmo? Czy potrzebuję konta?", "a_f2": "Tak, to za darmo i możesz losować bez konta. Aby przyjąć trening i śledzić postępy, zaloguj się przez Google lub e-mailem (bez hasła, wysyłamy Ci link). Konta są dla osób od 18 lat.", "q_f3": "Jak to działa?", "a_f3": "Naciskasz przycisk i dostajesz losowy trening. Jeśli Ci się spodoba, przyjmujesz go (logujesz się raz) i próbujesz przez jeden dzień. Potem, jeśli chcesz, możesz go przedłużyć (na przykład do 3 dni, tygodnia lub miesiąca). Każdy zrobiony dzień daje Ci 10 punktów pandy.", "q_f4": "Czy to bezpieczne?", "a_f4": "Każdy trening ma własne ostrzeżenie. Wszystko robisz na własne ryzyko i na swoim poziomie, i przerywasz, jeśli poczujesz ból, zawroty głowy lub cokolwiek niepokojącego. To nie jest porada medyczna. Jeśli masz problem zdrowotny, najpierw zapytaj lekarza.", "q_f5": "Gdzie zapisuje się mój postęp? A jeśli zmienię telefon?", "a_f5": "Zapisuje się na Twoim koncie. Zaloguj się tym samym e-mailem na dowolnym telefonie lub komputerze i kontynuuj tam, gdzie skończyłeś(-aś).", "q_f6": "Co dzieje się z moim e-mailem, imieniem i kontaktem?", "a_f6": "Są opcjonalne. Jeśli je zostawisz, przechowuję je w prywatnym arkuszu, aby śledzić Twój postęp i wysyłać Ci informację zwrotną. Nie udostępniam ich nikomu i możesz poprosić mnie o usunięcie w każdej chwili.", "a_f6off": "Twój e-mail służy tylko do logowania. Imię i kontakt, które możesz dodać na początku treningu, są opcjonalne i zapisane na Twoim koncie, gdzie widzimy je tylko Ty i ja. Możesz poprosić mnie o usunięcie konta w każdej chwili. Jeśli napiszesz opinię, będą przy niej widoczne Twoje imię i pas.", "q_f7": "Czy mogę udostępnić swój trening?", "a_f7": "Tak. Po przyjęciu otwórz go w swoim profilu i udostępnij na WhatsAppie, Facebooku, X lub Telegramie albo skopiuj tekst.", "rt_c_Body": "Ciało", "rt_c_Mind": "Umysł", "rt_c_Calm": "Spokój", "rt_c_Social": "Społeczne", "rt_c_Skills": "Umiejętności", "rt_c_Attention": "Uwaga", "rt_c_Nature": "Natura", "rt_c_Creative": "Kreatywność", "rt_c_Courage": "Odwaga", "rt_c_FoodRest": "Jedzenie i odpoczynek", "rt_d_Easy": "Łatwy", "rt_d_Medium": "Średni", "rt_d_Difficult": "Trudny", "pf_title": "Profil", "pf_need": "Zaloguj się, aby zobaczyć swoje treningi.", "pf_login": "Zaloguj się", "pf_logout": "Wyloguj się", "pf_acct": "Konto", "rt_del": "Usuń ten trening", "rt_del_q": "Usunąć ten trening i jego postęp? Twoje punkty zostają. Tego nie można cofnąć.", "rt_added": "Dodano do Twoich treningów ✓", "rt_dberr": "Nie udało się zapisać lub wczytać. Sprawdź połączenie i spróbuj ponownie.", "rt_open": "Otwórz postęp", "rt_f_all": "Wszystkie", "rt_f_todo": "Do zrobienia dziś", "rt_f_none": "Nic tu jeszcze nie ma.", "rt_done_of": "{d} z {t} zrobione", "rt_done_open": "Zrobione dni: {d} · następny cel: {m}", "rt_lg_done": "Zrobione", "rt_lg_now": "Dziś", "rt_lg_next": "Przed Tobą", "rt_share_h": "Podziel się celem", "rt_share_p": "Udostępnij w swoich ulubionych mediach społecznościowych. Kto mówi innym o swoim celu, częściej go osiąga.", "rt_copy": "Kopiuj tekst", "rt_sh_new": "Właśnie zaczynam ten losowy trening na stronie Random Trainer: {t}. Dzień 1 z {n}. Dołącz do mnie!", "rt_sh_day": "Dzień {x} z {n} mojego losowego treningu: {t}. Zacząłem(-ęłam) go na stronie Random Trainer. Dołącz do mnie!", "rt_sh_open": "Dzień {x} mojego losowego treningu na całe życie: {t}. Zacząłem(-ęłam) go na stronie Random Trainer. Dołącz do mnie!", "rt_sh_fin": "Ukończyłem(-am) losowy trening: {t}! Wylosuj swój!", "ses_h": "Sesje na żywo z Kung Surf Panda", "ses_none": "Nie masz jeszcze sesji na żywo. Zarezerwuj pierwszą.", "ses_book": "Zarezerwuj sesję", "ses_book2": "Zarezerwuj kolejną sesję", "ses_fb_add": "Napisz opinię", "ses_fb_edit": "Edytuj opinię", "ses_fb_lbl": "Twoja opinia", "ses_fb_ph": "Co Ci się podobało? Co było trudne?", "ses_fb_save": "Zapisz opinię", "ses_fb_cancel": "Anuluj", "ses_fb_ok": "Zapisane ✓", "ses_fb_err": "Nie udało się zapisać. Spróbuj ponownie.", "rt_log": "Zapisz liczbę", "rt_amt_h": "Ile dziś? (opcjonalnie)", "rt_amt_edit": "Zmień liczbę z dnia {n}", "rt_amt_n": "Ile?", "rt_amt_u": "Jednostka, np. pompki", "rt_amt_skip": "Pomiń", "rt_amt_save": "Zapisz", "rt_amt_cancel": "Anuluj", "rt_amt_e1": "Wpisz liczbę całkowitą lub naciśnij Pomiń.", "rt_amt_e1b": "Wpisz liczbę całkowitą.", "rt_amt_e2": "Wpisz jednostkę, na przykład pompki.", "rt_gr_bars": "Słupki dziennie", "rt_gr_tot": "Suma", "rt_gr_stats": "Razem: {t} {u} · Najlepszy dzień: {b}", "rt_gr_alt": "Liczba na dzień", "rt_fb_note": "Tekst skopiowany. Wklej go do posta na Facebooku.", "q_f8": "Czym są punkty pandy i pasy?", "a_f8": "Każdy dzień treningu oznaczony jako zrobiony daje Ci 10 punktów pandy. Punkty składają się na pasy: biały, żółty (500), zielony (1500), niebieski (3000), czerwony (5000) i czarny (7800). Swój pas widzisz w profilu.", "q_f9": "Czy mogę czytać i pisać opinie?", "a_f9": "Opinie może czytać każdy. Aby napisać własną, zaloguj się i zrób co najmniej jeden dzień treningu. Dajesz od 1 do 5 pand i możesz dodać krótki komentarz. Przy opinii widać Twoje imię i pas, a później możesz ją zmienić lub usunąć.", "q_f10": "Czym jest „Twórz ze mną”?", "a_f10": "Tu możesz wysłać mi pomysł na trening, prośbę, pomysł na stronę lub zgłosić problem. Trzeba się zalogować, a to, co wyślesz, czytam tylko ja."}};
  var LOC = { en: "en-GB", es: "es-ES", pl: "pl-PL" };
  var lang = "en";
  try { lang = localStorage.getItem("lang") || ""; } catch (e) {}
  if (!DICT[lang]) { var n = (navigator.language || "en").slice(0, 2).toLowerCase(); lang = DICT[n] ? n : "en"; }
  window.TE = function (k) { return DICT.en[k] || k; };
  window.T = function (k) { return (DICT[lang] && DICT[lang][k]) || DICT.en[k] || k; };
  window.LOCALE = function () { return LOC[lang]; };
  function apply() {
    document.documentElement.lang = lang;
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) { var v = window.T(el.getAttribute("data-i18n")); if (el.hasAttribute("data-html")) el.innerHTML = v; else el.textContent = v; });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-ph]"), function (el) { el.placeholder = window.T(el.getAttribute("data-i18n-ph")); });
    Array.prototype.forEach.call(document.querySelectorAll(".lang button"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-l") === lang ? "true" : "false"); });
    if (window.__qrefresh) window.__qrefresh();
  }
  Array.prototype.forEach.call(document.querySelectorAll(".lang button"), function (b) {
    b.addEventListener("click", function () { lang = b.getAttribute("data-l"); try { localStorage.setItem("lang", lang); } catch (e) {} apply(); });
  });
  window.__applyLang = apply;
})();

(function () {
  var dlg = document.getElementById("q");
  if (!dlg || typeof dlg.showModal !== "function") { window.__applyLang(); return; }
  var btn = document.querySelector(".cta");
  var steps = dlg.querySelectorAll(".step");
  var TOTAL = 5, cur = 0;
  var err = document.getElementById("qerr");
  var back = document.getElementById("qback"), next = document.getElementById("qnext"), send = document.getElementById("qsend");
  var fdate = document.getElementById("fdate"), pmin = document.getElementById("pmin"), pmax = document.getElementById("pmax");
  var t = new Date(); t.setMinutes(t.getMinutes() - t.getTimezoneOffset());
  fdate.min = t.toISOString().slice(0, 10);

  function checked(name) {
    return Array.prototype.map.call(dlg.querySelectorAll('.chips[data-name="' + name + '"] input:checked'), function (i) { return i.value; });
  }
  function price() {
    var a = +pmin.value, b = +pmax.value;
    document.getElementById("pval").textContent = "€" + a + " – €" + b;
    var f1 = (a - 20) / 480, f2 = (b - 20) / 480, fill = document.getElementById("rfill");
    fill.style.left = "calc(" + (f1 * 100) + "% + " + (14 - 28 * f1) + "px)";
    fill.style.width = "calc((100% - 28px) * " + (f2 - f1) + ")";
    pmin.style.zIndex = a > 300 ? 3 : 1;
    pmax.style.zIndex = 2;
  }
  pmin.addEventListener("input", function () { haptic("tick"); if (+pmin.value > +pmax.value - 10) pmin.value = +pmax.value - 10; price(); });
  pmax.addEventListener("input", function () { haptic("tick"); if (+pmax.value < +pmin.value + 10) pmax.value = +pmin.value + 10; price(); });
  price();

  function validate(i) {
    var m = "";
    if (i === 0 && !checked("like").length && !ownLike()) m = T("e_like");
    if (i === 1 && !checked("priv").length) m = T("e_one");
    if (i === 2) {
      if (!fdate.value) m = T("e_day");
      else if (!checked("dur").length || (checked("dur")[0] === "o_custom" && !(+fhours.value >= 1 && +fhours.value <= 12))) m = T("e_dur");
    }
    if (i === 4 && !document.getElementById("fname").value.trim()) m = T("e_name");
    err.textContent = m;
    return !m;
  }
  var booked = null;   /* set when the person already chose a time in the calendar: skip the date and time step */
  function labels() {
    document.getElementById("qc").textContent = cur < TOTAL ? T("cnt").replace("{n}", booked && cur > 2 ? cur : cur + 1).replace("{t}", booked ? TOTAL - 1 : TOTAL) : T("done");
    next.textContent = cur === TOTAL - 1 ? T("finish") : T("next");
    err.textContent = "";
  }
  function show(i) {
    cur = i;
    for (var k = 0; k < steps.length; k++) steps[k].classList.toggle("on", k === i);
    document.getElementById("qbar").style.width = (Math.min(booked && i > 2 ? i : i + 1, booked ? TOTAL - 1 : TOTAL) / (booked ? TOTAL - 1 : TOTAL) * 100) + "%";
    back.hidden = i === 0 || i > TOTAL;
    next.hidden = i >= TOTAL;
    document.getElementById("qfin").hidden = i <= TOTAL;
    labels();
    var h = steps[i].querySelector("h3"); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); }
  }
  var fhours = document.getElementById("fhours");
  function durText(fn) { var v = checked("dur")[0]; return !v ? "" : v === "o_custom" ? fhours.value + " " + fn("w_hours") : fn(v); }
  function syncHours() { document.getElementById("fhoursw").hidden = checked("dur")[0] !== "o_custom"; }
  dlg.addEventListener("change", syncHours);
  function ownLike() { return document.getElementById("flike").value.trim(); }
  function likes(fn) { return checked("like").map(fn).concat(ownLike() || []).join(", "); }
  function tl(list) { return list.map(T).join(", "); }
  var MAIL = "tomekrelski@gmail.com";
  var SHEET_URL = "https://script.google.com/macros/s/AKfycbwc9ZMzfFNngq5zxEMDx38xsTXptesdKLKzOxN2fJMc8jRg5IGs4XuzrOsfvQTGWHk/exec";
  document.getElementById("qpriv").hidden = !SHEET_URL;
  function sendData(via) {
    if (!SHEET_URL) return;
    var E = window.TE, part = checked("part")[0];
    var data = {
      via: via, lang: document.documentElement.lang,
      name: document.getElementById("fname").value.trim(),
      contact: document.getElementById("fcontact").value.trim(),
      like: likes(E),
      priv: E(checked("priv")[0]), inform: "",
      date: fdate.value, part: part ? E(part) : "", time: document.getElementById("ftime").value,
      dur: durText(E), min: pmin.value, max: pmax.value,
      extra: document.getElementById("fextra").value.trim()
    };
    try {
      fetch(SHEET_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data), keepalive: true });
    } catch (e) {}
    /* also save the request in the database, so it shows in the admin panel */
    try {
      var num = function (v) { var n = parseFloat(v); return isNaN(n) ? null : n; };
      fetch("https://aomgjisxqfnhmuhvgcrf.supabase.co/rest/v1/booking_requests", {
        method: "POST", keepalive: true,
        headers: { "apikey": "sb_publishable_IZa8yZl1T15_Qg1GQ3show_e1H21x-u", "Content-Type": "application/json", "Prefer": "return=minimal" },
        body: JSON.stringify({ status: "new", via: via, lang: data.lang, name: data.name, contact: data.contact, likes: data.like, kind: data.priv, inform: data.inform,
          pref_date: data.date || null, part: data.part, pref_time: data.time, duration: data.dur, budget_min: num(data.min), budget_max: num(data.max), extra: data.extra })
      }).catch(function () {});
    } catch (e) {}
  }
  function msgLines() {
    var d = new Date(fdate.value + "T12:00:00");
    var day = isNaN(d) ? fdate.value : d.toLocaleDateString(LOCALE(), { weekday: "short", day: "numeric", month: "short", year: "numeric" });
    var part = checked("part")[0];
    var tm = document.getElementById("ftime").value;
    var when = day + (part ? ", " + T(part) : "") + (tm ? ", " + T("m_around") + " " + tm : "");
    var extra = document.getElementById("fextra").value.trim();
    var lines = [
      T("m_hi"), "",
      T("m_name") + ": " + document.getElementById("fname").value.trim(),
      T("m_like") + ": " + likes(T),
      T("m_train") + ": " + T(checked("priv")[0]),
      T("m_avail") + ": " + when,
      durText(T) ? T("m_dur") + ": " + durText(T) : null,
      T("m_budget") + ": €" + pmin.value + " – €" + pmax.value
    ];
    lines = lines.filter(function (l) { return l !== null; });
    var contact = document.getElementById("fcontact").value.trim();
    if (contact) lines.splice(3, 0, T("m_contact") + ": " + contact);
    if (extra) lines.push(T("m_extra") + ": " + extra);
    return lines;
  }
  function waLink() { return "https://wa.me/34610017397?text=" + encodeURIComponent(msgLines().join("\n")); }
  function mailLink() {
    return "mailto:" + MAIL + "?subject=" + encodeURIComponent(T("m_subject") + " – " + document.getElementById("fname").value.trim()) +
      "&body=" + encodeURIComponent(msgLines().join("\r\n"));
  }

  dlg.addEventListener("change", function (e) { if (e.target.closest && e.target.closest(".chips")) haptic("tick"); });
  var alt = document.querySelector(".cta i img.alt"); if (alt) document.getElementById("qpanda").src = alt.src;
  /* logged-in people: prefill name (first name, Google only) and contact (login email). Never overwrites what the person typed. */
  var fN = document.getElementById("fname"), fC = document.getElementById("fcontact");
  [fN, fC].forEach(function (f) { f.addEventListener("input", function () { f.dataset.t = "1"; }); });
  function fill(f, v) {
    if (!v) { if (f.dataset.p && f.value === f.dataset.p) f.value = ""; delete f.dataset.p; return; }   /* logged out: remove what we filled */
    if (f.value || f.dataset.t) return;
    f.value = v; f.dataset.p = v;
  }
  function prefill() {
    var u = window.RT_USER, m = (u && u.user_metadata) || {}, n = "";
    if (u) n = String(m.given_name || m.full_name || m.name || "").trim().split(/\s+/)[0] || "";
    fill(fN, n); fill(fC, u && u.email ? u.email : "");
  }
  document.addEventListener("rt-auth", prefill);   /* login state became known (also for the #book link from the profile) */
  window.__qrefresh = labels;
  btn.addEventListener("click", function (e) { e.preventDefault(); if (e.isTrusted && window.RT_TRACK) window.RT_TRACK("book_click"); haptic("tap"); prefill(); useBooking(); show(0); dlg.showModal(); });
  function useBooking() {
    booked = window.RT_BOOKED || null; window.RT_BOOKED = null;
    if (!booked) return;
    var n = booked.hours.length;
    dlg.querySelector('input[value="' + (booked.allDay ? "o_allday" : n < 4 ? "o_" + n + "h" : "o_custom") + '"]').checked = true; fhours.value = n; syncHours();
    fdate.value = booked.day; document.getElementById("ftime").value = ("0" + booked.hours[0]).slice(-2) + ":00";
    fN.value = booked.name; fC.value = booked.contact;
  }
  if (location.hash === "#book") { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} btn.click(); }   /* from the profile: open the booking questions */
  document.getElementById("qclose").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  next.addEventListener("click", function () { if (validate(cur)) { haptic(cur === TOTAL - 1 ? "success" : "tap"); show(booked && cur === 1 ? 3 : cur + 1); } else haptic("error"); });
  back.addEventListener("click", function () { haptic("tick"); show(booked && cur === 3 ? 1 : cur - 1); });
  var sent = false, timer = null, coarse = window.matchMedia("(pointer: coarse)").matches;
  function go(kind) {
    if (sent) return;
    sent = true; haptic("success");
    sendData(kind === "wa" ? "WhatsApp" : "Email");
    setTimeout(function () {
      show(TOTAL + 1);
      document.getElementById("qgo").textContent = T(kind === "wa" ? "go_wa" : "go_mail").replace("{mail}", MAIL);
    }, 60);
    if (kind === "mail") return;
    var url = waLink();
    timer = setTimeout(function () {
      if (coarse) { window.location.href = url; return; }
      var w = window.open(url, "_blank"); if (w) w.opener = null; else window.location.href = url;
    }, 2000);
  }
  send.addEventListener("click", function () { go("wa"); });
  document.getElementById("qmail").addEventListener("click", function () {
    this.href = mailLink();
    go("mail");
  });
  dlg.addEventListener("close", function () { clearTimeout(timer); sent = false; });
  document.getElementById("qfin").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.tagName === "INPUT" && cur < TOTAL) { e.preventDefault(); next.click(); }
  });
  window.__applyLang();
})();

/* hamburger menu: full-screen menu under the navbar, closes on a tap in empty space, on a menu link, or on Esc */
(function () {
  var b = document.getElementById("burger"), m = document.getElementById("menu");
  if (!b || !m) return;
  var L = { en: ["Menu", "Close menu"], es: ["Menú", "Cerrar menú"], pl: ["Menu", "Zamknij menu"] };
  function isOpen() { return m.classList.contains("open"); }
  function label() { var l = L[document.documentElement.lang] || L.en; b.setAttribute("aria-label", l[isOpen() ? 1 : 0]); }
  function set(on, back) {
    m.classList.toggle("open", on);
    document.documentElement.classList.toggle("menuopen", on);
    b.setAttribute("aria-expanded", on ? "true" : "false");
    label();
    if (!on && back) b.focus();
  }
  b.addEventListener("click", function () { set(!isOpen()); });
  window.addEventListener("resize", function () { if (isOpen() && !window.matchMedia("(max-width: 700px)").matches) set(false); });
  m.addEventListener("click", function (e) { if (isOpen() && !e.target.closest(".lang")) set(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen()) set(false, true); });
  var prev = window.__qrefresh;
  window.__qrefresh = function () { if (prev) prev(); label(); };
  label();
})();
