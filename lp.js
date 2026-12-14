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

  /* Slanje na Web3Forms: JSON, bez napuštanja strane. Vraća obećanje koje
     uspeva samo kad servis kaže da je primio. */
  function post(url, data) {
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(data)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || j.success === false) throw new Error("send");
      });
    });
  }
  function formData(f) {
    var data = {};
    new FormData(f).forEach(function (v, k) { data[k] = v; });
    var bot = f.querySelector('[name="botcheck"]');
    data.botcheck = !!(bot && bot.checked);
    return data;
  }
  var canSend = !!(window.fetch && window.FormData);

  /* Dva načina da se čuje demo, svaki u svom jezičku: sa imenom firme (prvi)
     i opšti demo. Bez JS-a jezičci ostaju skriveni, a oba dela se vide. */
  var tabs = document.querySelector(".demo-tabs");
  var tabBtns = tabs ? tabs.querySelectorAll('[role="tab"]') : [];
  function selectTab(btn, focus) {
    Array.prototype.forEach.call(tabBtns, function (b) {
      var on = b === btn, pane = document.getElementById(b.getAttribute("aria-controls"));
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
      if (pane) pane.hidden = !on;
    });
    if (focus) btn.focus();
  }
  if (tabs && tabBtns.length) {
    tabs.hidden = false;
    selectTab(tabBtns[0]);
    Array.prototype.forEach.call(tabBtns, function (b, i) {
      b.addEventListener("click", function () { selectTab(b); });
      b.addEventListener("keydown", function (e) {
        var k = e.key, n = tabBtns.length, j = -1;
        if (k === "ArrowRight" || k === "ArrowDown") j = (i + 1) % n;
        else if (k === "ArrowLeft" || k === "ArrowUp") j = (i - 1 + n) % n;
        else if (k === "Home") j = 0;
        else if (k === "End") j = n - 1;
        if (j < 0) return;
        e.preventDefault();
        selectTab(tabBtns[j], true);
      });
    });
  }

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
      if (tabBtns[1]) selectTab(tabBtns[1]);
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
    var mail = mailEl.value.trim();
    lead = { firma: name, email: mail };
    showNext(name, mail);
    var key = name + "|" + mail.toLowerCase();
    if (key === sentKey || !canSend) return;
    sentKey = key;
    var data = formData(mine);
    data.firma = name;
    post(mine.action, data).catch(function () { if (sentKey === key) sentKey = ""; });
  });

  /* Posle ličnog demoa proba je jedan pritisak dalje: isti naziv i mejl idu
     kao upit za probu (isti naslov kao forma dole), pa stiže predračun. */
  var lead = null, trialSentFor = "";
  var next = document.getElementById("mine-next"), nextMail = document.getElementById("mine-mail");
  var trialBtn = document.getElementById("mine-trial"), trialStatus = document.getElementById("mine-trial-status");
  function showNext(name, mail) {
    if (!next) return;
    if (nextMail) nextMail.textContent = mail;
    if (trialSentFor !== name + "|" + mail.toLowerCase()) {
      trialStatus.textContent = ""; trialStatus.removeAttribute("data-state");
      trialBtn.hidden = false; trialBtn.disabled = false;
    }
    next.hidden = false;
  }
  if (trialBtn && trialStatus) trialBtn.addEventListener("click", function () {
    if (!lead || trialBtn.disabled) return;
    if (!canSend) { location.hash = "#proba"; return; }
    var ask = document.getElementById("ask");
    var data = ask ? formData(ask) : {};
    data.firma = lead.firma; data.email = lead.email; data.sajt = ""; data.telefon = "";
    data.izvor = "lični demo";
    data.partner = ref;
    trialBtn.disabled = true;
    trialStatus.removeAttribute("data-state");
    trialStatus.textContent = "Šaljem…";
    var who = lead;
    post(ask ? ask.action : mine.action, data).then(function () {
      trialSentFor = who.firma + "|" + who.email.toLowerCase();
      trialBtn.hidden = true;
      trialStatus.dataset.state = "ok";
      trialStatus.innerHTML = "";
      trialStatus.appendChild(document.createTextNode("Hvala! Predračun i upitnik stižu na " + who.email + " u roku od jednog radnog dana. "));
      var a = document.createElement("a");
      a.href = "#setup"; a.textContent = "Ubrzajte podešavanje";
      trialStatus.appendChild(a);
      openSetup(who);
    }).catch(function () {
      trialBtn.disabled = false;
      trialStatus.dataset.state = "err";
      trialStatus.textContent = "Slanje nije uspelo. Pokušajte ponovo ili pišite na support@glasai.online.";
    });
  });

  /* Upitnik za podešavanje: pojavi se tek kad je proba zatražena, sa istim
     nazivom i mejlom. Nije obavezan; ista pitanja idu i mejlom posle uplate. */
  var setup = document.getElementById("setup"), setupStatus = document.getElementById("setup-status");
  function openSetup(who) {
    if (!setup) return;
    setup.querySelector('[name="firma"]').value = who.firma;
    setup.querySelector('[name="email"]').value = who.email;
    if (setup.hidden) {
      setup.hidden = false;
      setupStatus.textContent = ""; setupStatus.removeAttribute("data-state");
    }
  }
  if (setup && setupStatus && canSend) setup.addEventListener("submit", function (e) {
    e.preventDefault();
    if (setup.dataset.busy) return;
    var btn = setup.querySelector('button[type="submit"]');
    var data = formData(setup), filled = false;
    ["radno_vreme", "oglasi", "cene", "broj_za_prebacivanje", "operater", "vrsta_broja"].forEach(function (k) { if (data[k] && String(data[k]).trim()) filled = true; });
    if (!filled) {
      setupStatus.dataset.state = "err";
      setupStatus.textContent = "Popunite bar jedno polje, ili samo sačekajte mejl sa upitnikom.";
      return;
    }
    setup.dataset.busy = "1"; btn.disabled = true;
    setupStatus.removeAttribute("data-state"); setupStatus.textContent = "Šaljem…";
    post(setup.action, data).then(function () {
      setupStatus.dataset.state = "ok";
      setupStatus.textContent = "Hvala! Sa ovim podacima podešavanje počinje odmah po uplati.";
      btn.hidden = true;
    }).catch(function () {
      setupStatus.dataset.state = "err";
      setupStatus.textContent = "Slanje nije uspelo. Iste podatke možete da pošaljete i odgovorom na naš mejl.";
    }).then(function () { delete setup.dataset.busy; btn.disabled = false; });
  });

  /* Forma za probu: šalje se fetch-om, bez napuštanja strane. Bez
     JavaScripta radi običan POST na isti servis. Posle slanja forma pokazuje
     šta sledi, a ispod nje se otvara upitnik za podešavanje. */
  var form = document.getElementById("ask");
  var status = document.getElementById("ask-status");
  if (form && status && canSend) form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form.dataset.busy) return;
    var btn = form.querySelector('button[type="submit"]');
    form.dataset.busy = "1";
    btn.disabled = true;
    status.removeAttribute("data-state");
    status.textContent = "Šaljem…";
    var data = formData(form), who = { firma: String(data.firma || "").trim(), email: String(data.email || "").trim() };
    post(form.action, data).then(function () {
      form.reset();
      putRef();
      form.classList.add("is-done");
      status.dataset.state = "ok";
      status.textContent = "Hvala! Predračun i upitnik stižu na " + who.email + " u roku od jednog radnog dana.";
      openSetup(who);
    }).catch(function () {
      status.dataset.state = "err";
      status.textContent = "Slanje nije uspelo. Pišite nam na support@glasai.online.";
    }).then(function () { delete form.dataset.busy; btn.disabled = false; });
  });

  /* Računica: propušteni pozivi nedeljno × 4,3 nedelje × udeo × vrednost.
     Brojke su posetiočeve; ispod piše kako je računato. */
  var calc = document.querySelector(".calc");
  if (calc) {
    var of = Number(calc.getAttribute("data-of")) || 20, STARTER = 99;
    var calls = document.getElementById("c-calls"), rate = document.getElementById("c-rate"), value = document.getElementById("c-value");
    var sumEl = document.getElementById("c-sum"), vs = document.getElementById("c-vs");
    var nf = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
    var shown = null, anim = 0;
    var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    function paintRange(r) {
      var p = (Number(r.value) - Number(r.min)) / (Number(r.max) - Number(r.min)) * 100;
      r.style.setProperty("--p", p + "%");
    }
    function sumNow() { return Math.round(Number(calls.value) * 4.3 * Number(rate.value) / of * Number(value.value) / 10) * 10; }
    function tell(total) {
      var x = total / STARTER;
      vs.textContent = total >= STARTER
        ? "To je oko " + (x >= 10 ? nf(x) : x.toFixed(1).replace(".", ",")) + " puta više od Starter paketa (99 € mesečno)."
        : "To je manje od Starter paketa (99 € mesečno). Ako se ovo retko dešava, asistentkinja vam verovatno ne treba.";
    }
    function show(total) {
      if (still || shown === null) { shown = total; sumEl.textContent = nf(total); return; }
      var from = shown, t0 = 0;
      cancelAnimationFrame(anim);
      anim = requestAnimationFrame(function step(t) {
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / 380), e = 1 - Math.pow(1 - k, 3);
        shown = from + (total - from) * e;
        sumEl.textContent = nf(shown);
        if (k < 1) anim = requestAnimationFrame(step); else shown = total;
      });
    }
    function update() {
      [calls, rate, value].forEach(paintRange);
      document.getElementById("c-calls-o").textContent = calls.value;
      document.getElementById("c-rate-o").textContent = rate.value;
      document.getElementById("c-value-o").textContent = nf(value.value) + "\u00a0€";
      var total = sumNow();
      show(total);
      tell(total);
    }
    [calls, rate, value].forEach(function (r) { r.addEventListener("input", update); });
    /* čitač ekrana čuje zbir kad se klizač pusti, ne na svaki korak */
    var live = document.getElementById("c-live");
    [calls, rate, value].forEach(function (r) {
      r.addEventListener("change", function () { if (live) live.textContent = "Procena: oko " + nf(sumNow()) + " € mesečno. " + vs.textContent; });
    });
    update();
  }
})();
