Random Trainer: site files (randomtrainer.com, GitHub Pages)
Upload changed files to GitHub (keep the img folder). After a change, raise the ?v= number of
that file in the HTML page that loads it, so phones load the new version.

PAGES
  index.html           main page: title, slogan, Book now button + questionnaire, free Random training
                       button, FAQ, footer, login dialog
  profile.html         profile page: account, My Random Trainings (points, streak), live sessions
  privacy.html         privacy policy in EN / ES / PL
  admin.html           admin panel page (structure only; the code is in admin.js)
  Hamburger menu       the navbar menu is on index, profile, privacy and admin. index and profile use
                       the code in app.js; privacy.html and admin.html have their own small copy
                       inside the page (they do not load app.js)

CODE
  app.js               texts in EN / ES / PL, language switch, animated title, FAQ filter, booking
                       questionnaire, booking prefill,
                       hamburger menu on small screens only (700px or less)
  random-training.js   free random trainings: roll, skip, accept, progress, amounts + graph, points, share,
                       anonymous counters
  trainings-data.js    the built-in trainings (backup, used until the database answers)
  auth.js              login (email link and Google), 18+ tick, Admin link for admins (Admin and Profile/Log in
                       sit inside the hamburger menu)
  sessions.js          "Live sessions" and feedback in the profile
  admin.js             admin panel code: Overview (new accounts, clicks graph, income, unpaid, today),
                       Requests, Trainings, Clients, Sessions
  admin-users.js       admin panel: the Users tab
  admin-reports.js     admin panel: the Reports tab (problems reported on trainings; mark done, edit training,
                       email / WhatsApp the person)
  admin-marketing.js   admin panel: the Marketing tab (tracked links, QR codes, visits, clicks, graph;
                       uses the QR library qrcode-generator from jsDelivr)
  calendar.js          Book now: the calendar window (loaded by index.html, before app.js; needs Step 18)
  admin-calendar.js    admin panel: the Calendar tab (free times, blocks, bookings)
  reports.js           "Report a problem" link under the rolled card + its window (logged-in people only;
                       texts and styles are inside the file; loaded by index.html)
  reviews.js           "Reviews" box (1 to 5 panda heads + optional comment) on the rolled card and in the profile
                       progress window; write window, chips + Sort, Report link on other people's reviews
                       (texts and styles are inside the file; loaded by index.html and profile.html; needs
                       step16-reviews.sql and step16b-reviews-1to5.sql run in Supabase)
  admin-reviews.js     admin panel: the Reviews tab (filter All / Visible / Hidden, Hide / Show, Edit training)
  marketing.js         counts one anonymous visit per session with the ?src= link name or the
                       referrer domain (loaded by index.html)

LOOK
  style.css            styles for all pages (the admin also has its own styles inside admin.html),
                       including the hamburger menu (.burger, .menu)
  img/                 panda pictures and other images; panda-head.png is the rating symbol of the reviews

OTHER
  CNAME                custom domain for GitHub Pages (randomtrainer.com). Do not change.
  database.txt         notes about the Supabase tables, views and functions
  README.txt           this file (not used by the site)

ADDED 31 Dec 2026
  about.html           About me page
  contribute.html      "Build with me": logged-in people send training ideas, requests, website ideas
  build-link.js        the "Build with me" link in the menu and on the main page
  admin-ideas.js       admin panel: the Ideas tab
  sql-history.sql      all SQL steps (not used by the site)
