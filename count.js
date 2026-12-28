// Counts page views and taps on Google Play links. No cookies, IP addresses or IDs are sent.
// Paste the Apps Script web app URL here (see _tools/site/click-counter/Code.gs). Empty = counter off.
const COUNTER_URL = "https://script.google.com/macros/s/AKfycbwc72U_wzyTJ43RM6fezL72hFOsoxdSah7RMvYYWWWJNn7ajOHROAy3bNDR3OgoMUUT/exec";

(function () {
  if (!COUNTER_URL) return;
  // Open any page once with ?nocount=1 to leave your own visits out on that browser (?nocount=0 to undo).
  let skip = false;
  try {
    const q = new URLSearchParams(location.search).get("nocount");
    if (q === "1") localStorage.setItem("nocount", "1");
    if (q === "0") localStorage.removeItem("nocount");
    skip = localStorage.getItem("nocount") === "1";
  } catch (e) {}

  const page = location.pathname.replace(/index\.html$/, "").replace(/^\/|\/$/g, "") || "home";
  const appOf = (a) => {
    try {
      const u = new URL(a.href);
      if (u.hostname !== "play.google.com") return "";
      return (u.searchParams.get("id") || "").replace(/^com\.fg\./, "");
    } catch (e) { return ""; }
  };
  const send = (event, app) => {
    if (skip) return;
    try { navigator.sendBeacon(COUNTER_URL, JSON.stringify({ event: event, app: app, page: page })); } catch (e) {}
  };

  // A page belongs to the app its Play button opens; the home page and pages without one use their own name.
  const first = page === "home" ? null : document.querySelector('a[href*="play.google.com/store/apps/details"]');
  send("view", (first && appOf(first)) || page);

  const tap = (e) => {
    if (e.type === "auxclick" && e.button !== 1) return;
    const a = e.target.closest && e.target.closest("a[href]");
    const app = a && appOf(a);
    if (app) send("play", app);
  };
  document.addEventListener("click", tap, true);
  document.addEventListener("auxclick", tap, true);

  const foot = document.querySelector("footer");
  if (foot) foot.insertAdjacentHTML("beforeend", "<br>This site counts page views and Google Play clicks. No cookies, nothing personal.");
})();
