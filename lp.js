/* GLAS AI · landing strane: oznaka partnera iz linka, dugme za demo, slanje forme. */
(function () {
  "use strict";

  /* Partner: link oblika /agencije/?ref=kod. Kod se čuva 90 dana, da se upit
     računa partneru i kad se posetilac vrati kasnije. Dozvoljena su samo mala
     slova, cifre i crtica. */
  var REF_KEY = "glasai_ref", REF_DAYS = 90, ref = "";
  try {
    var m = /[?&]ref=([a-z0-9-]{1,32})(?:&|$)/i.exec(location.search);
    if (m) {
      ref = m[1].toLowerCase();
      localStorage.setItem(REF_KEY, JSON.stringify({ v: ref, t: Date.now() }));
    } else {
      var s = JSON.parse(localStorage.getItem(REF_KEY) || "null");
      if (s && s.v && Date.now() - s.t < REF_DAYS * 864e5) ref = s.v;
    }
  } catch (e) {}
  var refInput = document.querySelector("[data-ref]");
  if (refInput) refInput.value = ref;

  /* Demo: otvara poziv u widgetu ako je njegovo dugme dostupno, inače pokazuje
     gde je dugme. Widget je ElevenLabs element dole desno. */
  var hint = document.querySelector("[data-demo-hint]");
  function startDemo() {
    var w = document.querySelector("elevenlabs-convai");
    var root = w && w.shadowRoot;
    var btn = root && (root.querySelector('button[aria-label="Pozovi demo"]') || root.querySelector("button"));
    if (btn) { btn.click(); return; }
    if (hint) {
      hint.textContent = "Widget se još učitava. Dugme „Pozovi demo” je dole desno.";
      hint.style.color = "var(--signal)";
    }
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-demo]"), function (b) {
    b.addEventListener("click", startDemo);
  });

  /* Forma: šalje se fetch-om, bez napuštanja strane. Bez JavaScripta radi
     običan POST na isti servis. */
  var form = document.getElementById("ask");
  var status = document.getElementById("ask-status");
  if (!form || !window.fetch || !window.FormData) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form.dataset.busy) return;
    var btn = form.querySelector('button[type="submit"]');
    form.dataset.busy = "1";
    btn.disabled = true;
    status.removeAttribute("data-state");
    status.textContent = "Šaljem…";
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    data.botcheck = form.querySelector('[name="botcheck"]').checked;
    fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(data)
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.success !== false }; }); })
      .then(function (res) {
        if (!res.ok) throw new Error("send");
        form.reset();
        if (refInput) refInput.value = ref;
        status.dataset.state = "ok";
        status.textContent = "Hvala! Predračun i upitnik stižu na vaš mejl u roku od jednog radnog dana.";

      })
      .catch(function () {
        status.dataset.state = "err";
        status.textContent = "Slanje nije uspelo. Pišite nam na support@glasai.online.";
      })
      .then(function () { delete form.dataset.busy; btn.disabled = false; });
  });
})();
