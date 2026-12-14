/* GLAS AI · izvor posete za upite: utm_*, gclid, fbclid i referrer.
   Čuva se prvi izvor 90 dana (localStorage), pa se upisuje u skrivena polja
   [data-src="..."] u formama. Ne čuva ništa lično. */
(function () {
  "use strict";
  var KEY = "glasai_src", DAYS = 90, KEYS = ["utm_source", "utm_medium", "utm_campaign", "gclid", "fbclid"];
  var src = null;
  try {
    var q = new URLSearchParams(location.search), fresh = {}, any = false;
    KEYS.forEach(function (k) {
      var v = q.get(k);
      if (v) { fresh[k] = v.slice(0, 120); any = true; }
    });
    var ref = document.referrer && document.referrer.indexOf(location.origin) !== 0 ? document.referrer.slice(0, 200) : "";
    var old = JSON.parse(localStorage.getItem(KEY) || "null");
    if (old && Date.now() - old.t > DAYS * 864e5) old = null;
    if (any || (ref && !old)) {
      fresh.referrer = ref;
      src = { v: fresh, t: Date.now() };
      localStorage.setItem(KEY, JSON.stringify(src));
    } else {
      src = old;
    }
  } catch (e) {}
  var v = (src && src.v) || {};
  Array.prototype.forEach.call(document.querySelectorAll("[data-src]"), function (i) {
    i.value = v[i.getAttribute("data-src")] || "";
  });
})();
