/* GLAS AI · landing strane: oznaka partnera iz linka, dugme za demo, lični demo, slanje forme. */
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
  var refInputs = document.querySelectorAll("[data-ref]");
  function putRef() { Array.prototype.forEach.call(refInputs, function (i) { i.value = ref; }); }
  putRef();

  /* Demo: otvara poziv u widgetu ako je njegovo dugme dostupno, inače pokazuje
     gde je dugme. Widget je ElevenLabs element dole desno. */
  var hint = document.querySelector("[data-demo-hint]");
  function callWidget() {
    var w = document.querySelector("elevenlabs-convai");
    var root = w && w.shadowRoot;
    var btn = root && (root.querySelector('button[aria-label="Pozovi demo"]') || root.querySelector("button"));
    if (btn) btn.click();
    return !!btn;
  }
  function startDemo() {
    personal = null;
    if (callWidget()) return;
    if (hint) {
      hint.textContent = "Widget se još učitava. Dugme „Pozovi demo” je dole desno.";
      hint.style.color = "var(--signal)";
    }
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-demo]"), function (b) {
    b.addEventListener("click", startDemo);
  });

  /* Lični demo: posetilac upiše naziv firme i mejl, a poziv ide agentu koji se
     javlja tim imenom. Widget ostaje isti; pred svaki poziv šalje događaj
     elevenlabs-convai:call sa podešavanjem poziva, pa tu menjamo agenta i
     dodajemo promenljive. Dugmad „Pozovi demo” vraćaju opšti demo. Agent sam
     ima granice (samo glasai.online, 10 razgovora dnevno, 3 minuta). */
  var PERSONAL_AGENT = "agent_1001m9qnv1tcfjtshsxe1rn7d50p", personal = null, sentKey = "";
  document.addEventListener("elevenlabs-convai:call", function (e) {
    var c = e.detail && e.detail.config;
    if (!c || !personal) return;
    c.agentId = PERSONAL_AGENT;
    var v = {}, k;
    for (k in c.dynamicVariables || {}) v[k] = c.dynamicVariables[k];
    for (k in personal) v[k] = personal[k];
    c.dynamicVariables = v;
  });
  function cleanName(s) {
    return String(s || "").replace(/[\u0000-\u001f{}<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
  }
  var mine = document.getElementById("mine"), mineStatus = document.getElementById("mine-status");
  if (mine && mineStatus) mine.addEventListener("submit", function (e) {
    e.preventDefault();
    var nameEl = mine.querySelector('[name="firma"]'), mailEl = mine.querySelector('[name="email"]');
    var name = cleanName(nameEl.value);
    if (!name) { nameEl.value = ""; nameEl.focus(); return; }
    personal = { firma: name, delatnost: mine.getAttribute("data-delatnost") || "agencija" };
    var started = callWidget();
    try { document.dispatchEvent(new CustomEvent("glasai:demo")); } catch (x) {}
    mineStatus.dataset.state = started ? "ok" : "wait";
    mineStatus.textContent = started
      ? "Spremno: asistentkinja se javlja kao „" + name + "”. U prozoru dole desno prihvatite uslove i dozvolite mikrofon."
      : "Widget se još učitava. Pritisnite dugme ponovo za nekoliko sekundi.";
    /* upit stiže nama jednom po nazivu i mejlu; demo ne čeka na njega */
    var key = name + "|" + mailEl.value.trim().toLowerCase();
    if (key === sentKey || !window.fetch || !window.FormData) return;
    sentKey = key;
    var data = {};
    new FormData(mine).forEach(function (v, k) { data[k] = v; });
    data.firma = name;
    data.botcheck = mine.querySelector('[name="botcheck"]').checked;
    fetch(mine.action, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(data)
    }).then(function (r) { if (!r.ok) throw new Error("send"); })
      .catch(function () { if (sentKey === key) sentKey = ""; });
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
        putRef();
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
