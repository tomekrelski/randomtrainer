/* menu and main page link to contribute.html, in EN / ES / PL */
(function () {
  var T = { en: "Build with me", es: "Crea conmigo", pl: "Twórz ze mną" };
  function p() { var l = document.documentElement.lang; Array.prototype.forEach.call(document.querySelectorAll("[data-bl]"), function (a) { a.textContent = T[l] || T.en; }); }
  new MutationObserver(p).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  p();
})();
