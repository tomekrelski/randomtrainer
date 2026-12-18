/* Marketing: counts one anonymous visit per browser session.
   It stores only the link name (?src=...) or the domain the visitor came from.
   No cookies, no IP address, no personal data. The name is kept in the tab (sessionStorage) so that
   button clicks can be linked to the same source. */
(function () {
  var SB_URL = "https://aomgjisxqfnhmuhvgcrf.supabase.co";
  var SB_KEY = "sb_publishable_IZa8yZl1T15_Qg1GQ3show_e1H21x-u";   /* publishable key: safe to be public */
  if (!window.fetch || navigator.webdriver) return;

  function get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  var src = "", ref = "";
  try {
    var p = new URLSearchParams(location.search);
    if (p.has("src")) {
      src = String(p.get("src") || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);
      p.delete("src");   /* remove it from the address bar, so a copied address does not carry the tag */
      var q = p.toString();
      history.replaceState(null, "", location.pathname + (q ? "?" + q : "") + location.hash);
    }
  } catch (e) {}

  if (src) {
    if (get("rt_visit") && get("rt_src") === src) return;
  } else {
    if (get("rt_visit")) return;
    try {
      var h = document.referrer ? new URL(document.referrer).hostname.toLowerCase().replace(/^www\./, "") : "";
      var own = location.hostname.replace(/^www\./, "");
      if (h && h !== own && h !== "localhost" && h !== "accounts.google.com" && !/(^|\.)randomtrainer\.com$/.test(h) && !/\.supabase\.co$/.test(h)) ref = h.slice(0, 80);
    } catch (e) {}
  }

  put("rt_visit", "1"); put("rt_src", src); put("rt_ref", ref);
  try {
    fetch(SB_URL + "/rest/v1/site_visits", { method: "POST", keepalive: true,
      headers: { apikey: SB_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ src: src || null, ref: ref || null }) }).catch(function () {});
  } catch (e) {}
})();
