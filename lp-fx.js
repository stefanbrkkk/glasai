/* GLAS AI · landing strane: pokret, 3D i odziv na dodir. Samo izgled: partner,
   demo i forma ostaju u lp.js i rade i kad ovaj fajl ne stigne. Bez biblioteka.
   Kugla je jedan canvas: staje van ekrana i u pozadinskom tabu, smanjuje broj
   tačaka na slabijim telefonima, a uz „smanji pokrete” stoji mirno. */
(function () {
  "use strict";
  window.__lpfx = true;
  var d = document, root = d.documentElement;
  var mq = function (q) { return !!(window.matchMedia && matchMedia(q).matches); };
  var reduce = mq("(prefers-reduced-motion: reduce)");
  var fine = mq("(hover: hover) and (pointer: fine)");
  var conn = navigator.connection || {};
  var lite = reduce || !!conn.saveData || ((navigator.hardwareConcurrency || 8) <= 4 && (navigator.deviceMemory || 8) <= 4);
  if (lite) root.classList.add("lite");
  var fx = root.classList.contains("fx") && !reduce;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var raf = window.requestAnimationFrame || function (f) { return setTimeout(function () { f(Date.now()); }, 16); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  /* ── 1 · naslov po rečima: svaka reč se diže u 3D, dodir je odbije ── */
  var h1 = $(".hero h1"), wi = 0;
  if (h1 && fx) {
    (function split(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 1) { split(n); return; }
        if (n.nodeType !== 3 || !n.nodeValue.trim()) return;
        var frag = d.createDocumentFragment();
        n.nodeValue.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(d.createTextNode(part)); return; }
          var s = d.createElement("span");
          s.className = "w"; s.textContent = part; s.style.setProperty("--i", wi++);
          frag.appendChild(s);
        });
        node.replaceChild(frag, n);
      });
    })(h1);
    h1.classList.add("is-split");
  }

  /* ── 2 · pojavljivanje pri skrolu ── */
  var groups = new Map();
  $$("[data-rv]").forEach(function (el) {
    var v = el.getAttribute("data-rv");
    if (v !== "") { el.style.setProperty("--i", v); return; }
    var p = el.parentNode, n = groups.get(p) || 0;
    groups.set(p, n + 1); el.style.setProperty("--i", n);
  });
  var hero = $(".hero");
  if (fx && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in"); io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    $$("[data-rv]").forEach(function (el) { io.observe(el); });
    raf(function () { raf(function () { if (hero) hero.classList.add("is-in"); }); });
  } else {
    $$("[data-rv]").forEach(function (el) { el.classList.add("in"); });
    if (hero) hero.classList.add("is-in");
    root.classList.remove("fx");
  }

  /* ── 3 · nav: senka posle vrha i traka napretka ── */
  var nav = $(".nav"), bar = $(".progress"), ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.pageYOffset || root.scrollTop, max = root.scrollHeight - innerHeight;
    if (nav) nav.classList.toggle("is-scrolled", y > 8);
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? clamp(y / max, 0, 1) : 0).toFixed(4) + ")";
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; raf(onScroll); } }, { passive: true });
  onScroll();

  /* ── 4 · talas na dodir: unutar onoga što je pritisnuto, ili prsten svuda drugde ── */
  var RIP = ".btn, .card, .price, .faq summary, .facts li, .demo-steps li";
  function ripple(el, x, y) {
    if (reduce) return;
    var b = el.getBoundingClientRect(), s = Math.max(b.width, b.height) * 2.3;
    var r = d.createElement("span");
    r.className = "rip"; r.setAttribute("aria-hidden", "true");
    r.style.width = r.style.height = s + "px";
    r.style.left = (x - b.left) + "px"; r.style.top = (y - b.top) + "px";
    el.appendChild(r);
    var done = function () { if (r.parentNode) r.parentNode.removeChild(r); };
    r.addEventListener("animationend", done); setTimeout(done, 1000);
  }
  function tapRing(x, y) {
    if (reduce) return;
    for (var k = 0; k < 2; k++) {
      var t = d.createElement("span");
      t.className = "tapring"; t.setAttribute("aria-hidden", "true");
      t.style.left = x + "px"; t.style.top = y + "px";
      d.body.appendChild(t);
      (function (n) { setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 1000); })(t);
    }
  }
  function bump(el) {
    if (reduce || !el) return;
    el.classList.remove("is-bump"); void el.offsetWidth; el.classList.add("is-bump");
  }
  d.addEventListener("animationend", function (e) { if (e.target.classList && e.target.classList.contains("is-bump")) e.target.classList.remove("is-bump"); });
  /* miš: odmah na pritisak; prst: na dodir koji nije bio skrol (click) */
  d.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    var el = e.target.closest && e.target.closest(RIP);
    if (el) ripple(el, e.clientX, e.clientY);
  }, true);
  d.addEventListener("click", function (e) {
    var t = e.target; if (!t.closest) return;
    var touch = e.pointerType ? e.pointerType !== "mouse" : !fine;
    var el = t.closest(RIP);
    if (el) {
      if (e.detail === 0) { var b = el.getBoundingClientRect(); ripple(el, b.left + b.width / 2, b.top + b.height / 2); }
      else if (touch) ripple(el, e.clientX, e.clientY);
      var ic = el.querySelector(".ico"); if (ic) bump(ic);
      return;
    }
    if (t.closest(".w")) { bump(t.closest(".w")); return; }
    if (t.closest("a, input, label, button, summary, .orb, elevenlabs-convai")) return;
    if (e.detail !== 0) tapRing(e.clientX, e.clientY);
  });

  /* ── 5 · 3D nagib: kartice prate miš; na telefonu se nagnu ka prstu dok ga držite ── */
  function tiltOf(el, x, y, max) {
    var b = el.getBoundingClientRect(), px = clamp((x - b.left) / b.width, 0, 1), py = clamp((y - b.top) / b.height, 0, 1);
    el.style.setProperty("--rx", ((0.5 - py) * max).toFixed(2) + "deg");
    el.style.setProperty("--ry", ((px - 0.5) * max).toFixed(2) + "deg");
    el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
    el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
  }
  function untilt(el) {
    el.style.removeProperty("--rx"); el.style.removeProperty("--ry");
    el.classList.remove("is-hot");
  }
  if (!reduce) {
    $$("[data-tilt]").forEach(function (el) {
      var pend = 0, holdT = 0;
      if (fine) {
        el.addEventListener("pointermove", function (e) {
          if (e.pointerType !== "mouse" || pend) return;
          pend = raf(function () { pend = 0; tiltOf(el, e.clientX, e.clientY, 9); el.classList.add("is-hot"); });
        });
        el.addEventListener("pointerleave", function () { untilt(el); });
      }
      el.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse") return;
        clearTimeout(holdT);
        holdT = setTimeout(function () { tiltOf(el, e.clientX, e.clientY, 10); el.classList.add("is-hot"); }, 70);
      });
      var release = function (e) {
        clearTimeout(holdT);
        if (e.pointerType !== "mouse") setTimeout(function () { untilt(el); }, 90);
      };
      el.addEventListener("pointerup", release);
      el.addEventListener("pointercancel", release);
    });
  }

  /* ── 6 · dugmad blago privlače miš ── */
  if (fine && !reduce) {
    $$(".btn").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty("--tx", clamp((e.clientX - r.left - r.width / 2) * 0.16, -7, 7).toFixed(1) + "px");
        b.style.setProperty("--ty", clamp((e.clientY - r.top - r.height / 2) * 0.22, -5, 5).toFixed(1) + "px");
      });
      b.addEventListener("pointerleave", function () { b.style.setProperty("--tx", "0px"); b.style.setProperty("--ty", "0px"); });
    });
    var glow = d.createElement("div"), gx = 0, gy = 0, gp = 0;
    glow.className = "glowcursor"; glow.setAttribute("aria-hidden", "true");
    d.body.appendChild(glow);
    d.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      gx = e.clientX; gy = e.clientY;
      if (!gp) gp = raf(function () { gp = 0; glow.style.transform = "translate3d(" + gx + "px," + gy + "px,0)"; glow.classList.add("on"); });
    }, { passive: true });
    d.addEventListener("pointerleave", function () { glow.classList.remove("on"); });
  }

  /* ── 7 · pitanja se otvaraju glatko ── */
  if (!reduce && window.Element && Element.prototype.animate) {
    $$(".faq details").forEach(function (det) {
      var sum = $("summary", det), anim = null;
      sum.addEventListener("click", function (e) {
        e.preventDefault();
        if (anim) anim.cancel();
        var from = det.offsetHeight, closing = det.open;
        if (!closing) det.open = true;
        var to = closing ? sum.offsetHeight + (det.offsetHeight - det.clientHeight) : det.offsetHeight;
        anim = det.animate([{ height: from + "px" }, { height: to + "px" }], { duration: closing ? 320 : 420, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
        var p = $("p", det);
        if (!closing && p && p.animate) p.animate([{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
        anim.onfinish = function () { anim = null; if (closing) det.open = false; };
        anim.oncancel = function () { anim = null; };
      });
    });
  }

  /* ── 8 · forma: šare dok šalje, prasak boja kad stigne, trzaj kad ne uspe ── */
  var form = $("#ask"), status = $("#ask-status");
  if (form && status && window.MutationObserver) {
    new MutationObserver(function () {
      var st = status.getAttribute("data-state");
      form.classList.remove("is-ok", "is-err"); void form.offsetWidth;
      if (st === "ok") { form.classList.add("is-ok"); burst(form); }
      if (st === "err") form.classList.add("is-err");
    }).observe(status, { attributes: true, attributeFilter: ["data-state"] });
  }
  function burst(host) {
    if (reduce) return;
    var btn = $(".btn", host), hb = host.getBoundingClientRect(), bb = btn && btn.offsetWidth ? btn.getBoundingClientRect() : hb;
    var box = d.createElement("div"); box.className = "burst"; box.setAttribute("aria-hidden", "true");
    var cols = ["#FFB454", "#FFD9A0", "#56C8DA", "#6FD48A", "#F2EDE4"];
    for (var k = 0; k < 26; k++) {
      var i = d.createElement("i"), a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 130;
      i.style.left = (bb.left - hb.left + bb.width / 2) + "px"; i.style.top = (bb.top - hb.top + bb.height / 2) + "px";
      i.style.setProperty("--c", cols[k % cols.length]);
      i.style.setProperty("--dx", (Math.cos(a) * v).toFixed(0) + "px");
      i.style.setProperty("--dy", (Math.sin(a) * v - 40).toFixed(0) + "px");
      i.style.setProperty("--r", (Math.random() * 540 - 270).toFixed(0) + "deg");
      box.appendChild(i);
    }
    host.appendChild(box);
    setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 1300);
  }

  /* ── 9 · kugla glasa: tačke na sferi u 3D, talasi na dodir, „govori” kad se pokrene demo ── */
  var demo = $(".demo"), cv = $(".orb canvas"), orb = cv ? makeOrb(cv) : null;
  if (orb) {
    $$("[data-demo]").forEach(function (b) { b.addEventListener("click", function () { orb.speak(); }); });
    d.addEventListener("glasai:demo", function () { orb.speak(); });
    if (fine && !reduce && hero) {
      var hp = 0, hx = 0, hy = 0;
      hero.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse") return;
        hx = e.clientX; hy = e.clientY;
        if (hp) return;
        hp = raf(function () {
          hp = 0;
          var hb = hero.getBoundingClientRect();
          orb.look((hx - hb.left) / hb.width * 2 - 1, (hy - hb.top) / hb.height * 2 - 1);
          if (demo) tiltOf(demo, hx, hy, 7);
        });
      });
      hero.addEventListener("pointerleave", function () { orb.look(0, 0); if (demo) untilt(demo); });
    }
  }

  function makeOrb(canvas) {
    var ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return null;
    var wrap = canvas.parentNode, small = innerWidth < 700;
    var N = lite ? 380 : small ? 620 : 900, P, SX, SY, SZ, SB;
    var W = 1, H = 1, dpr = 1, R = 1, cx = 0, cy = 0;
    var ry = 0.7, rx = -0.38, vry = 0.22, lookX = 0, lookY = 0, lx = 0, ly = 0;
    var ripples = [], speakUntil = 0, t0 = performance.now(), last = t0, lastDraw = 0;
    var visible = true, loop = 0, drag = null, cost = 0, costN = 0;
    var AMB = [], CYA = [];
    [0.12, 0.3, 0.58, 0.95].forEach(function (a) { AMB.push("rgba(255,180,84," + a + ")"); CYA.push("rgba(86,200,218," + (a * 0.9).toFixed(3) + ")"); });

    function build(n) {
      N = n; P = new Float32Array(N * 4); SX = new Float32Array(N); SY = new Float32Array(N); SZ = new Float32Array(N); SB = new Uint8Array(N);
      var ga = Math.PI * (3 - Math.sqrt(5));
      for (var i = 0; i < N; i++) {
        var y = 1 - (i + 0.5) * 2 / N, r = Math.sqrt(1 - y * y), th = ga * i;
        P[i * 4] = Math.cos(th) * r; P[i * 4 + 1] = y; P[i * 4 + 2] = Math.sin(th) * r; P[i * 4 + 3] = (i * 0.6180339) % 1 * 6.2832;
      }
    }
    function size() {
      var b = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2);
      W = Math.max(1, Math.round(b.width * dpr)); H = Math.max(1, Math.round(b.height * dpr));
      canvas.width = W; canvas.height = H;
      R = Math.min(W * 0.36, H * 0.33); cx = W / 2; cy = H * 0.5;
    }
    function ring(t, tilt, spin, rad, front, col, sat) {
      var cX = Math.cos(rx + tilt), sX = Math.sin(rx + tilt), segs = 72, prev = null;
      ctx.beginPath();
      for (var k = 0; k <= segs; k++) {
        var u = k / segs * 6.2832 + spin;
        var x = Math.cos(u) * rad, z = Math.sin(u) * rad;
        var y1 = -z * sX, z1 = z * cX;
        var vis = front ? z1 >= 0 : z1 < 0;
        var sc = 2.8 / (2.8 - z1 / rad * 0.9), px = cx + x * R * sc, py = cy - y1 * R * sc;
        if (vis) { if (prev) ctx.lineTo(px, py); else ctx.moveTo(px, py); prev = 1; } else prev = null;
      }
      ctx.strokeStyle = col; ctx.lineWidth = dpr * (front ? 1.2 : 0.8); ctx.stroke();
      /* a bright signal travelling the ring */
      var us = t * sat + spin, sx0 = Math.cos(us) * rad, sz0 = Math.sin(us) * rad, sy1 = -sz0 * sX, sz1 = sz0 * cX;
      if ((sz1 >= 0) === front) {
        var ss = 2.8 / (2.8 - sz1 / rad * 0.9), qx = cx + sx0 * R * ss, qy = cy - sy1 * R * ss;
        var g = ctx.createRadialGradient(qx, qy, 0, qx, qy, 9 * dpr);
        g.addColorStop(0, "rgba(255,230,190,0.95)"); g.addColorStop(0.35, "rgba(255,180,84,0.45)"); g.addColorStop(1, "rgba(255,180,84,0)");
        ctx.fillStyle = g; ctx.fillRect(qx - 9 * dpr, qy - 9 * dpr, 18 * dpr, 18 * dpr);
      }
    }
    function draw(now) {
      var t0d = performance.now();
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      var t = (now - t0) / 1000;
      if (!drag) vry += (0.22 - vry) * Math.min(1, dt * 1.2);
      ry += vry * dt;
      lx += (lookX - lx) * Math.min(1, dt * 3); ly += (lookY - ly) * Math.min(1, dt * 3);
      var RY = ry + lx * 0.5, RX = rx + ly * 0.3;
      var amp = 0.022 + 0.012 * Math.sin(t * 1.4);
      if (now < speakUntil) {
        var left = (speakUntil - now) / 1000;
        amp += (0.05 + 0.07 * Math.abs(Math.sin(t * 8.3) * Math.sin(t * 3.1 + 1.3))) * Math.min(1, left, (4.2 - left) * 3);
      }
      for (var q = ripples.length - 1; q >= 0; q--) if (t - ripples[q].t > 1.9) ripples.splice(q, 1);

      ctx.clearRect(0, 0, W, H);
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.35);
      g.addColorStop(0, "rgba(255,190,110," + Math.min(0.42, 0.13 + amp * 2.4).toFixed(3) + ")");
      g.addColorStop(0.5, "rgba(255,160,70,0.05)"); g.addColorStop(1, "rgba(255,160,70,0)");
      ctx.fillStyle = g; ctx.fillRect(cx - R * 1.4, cy - R * 1.4, R * 2.8, R * 2.8);

      ring(t, 1.2, t * 0.32, 1.42, false, "rgba(255,190,120,0.16)", 0.9);
      ring(t, -0.55, -t * 0.22 + 1, 1.26, false, "rgba(86,200,218,0.14)", -1.25);

      var cY = Math.cos(RY), sY = Math.sin(RY), cX = Math.cos(RX), sX = Math.sin(RX), nr = ripples.length;
      for (var i = 0; i < N; i++) {
        var i4 = i * 4, x = P[i4], y = P[i4 + 1], z = P[i4 + 2], ph = P[i4 + 3];
        var disp = amp * (Math.sin(x * 3.1 + t * 1.9 + ph * 0.35) * Math.sin(y * 2.7 - t * 1.3) + 0.5 * Math.sin(z * 3.7 + t * 2.3));
        var hot = 0;
        for (var k = 0; k < nr; k++) {
          var rp = ripples[k], age = t - rp.t, dot = x * rp.x + y * rp.y + z * rp.z;
          var ang = Math.acos(dot > 1 ? 1 : dot < -1 ? -1 : dot), f = ang - age * 2.5;
          var w = rp.a * Math.exp(-f * f * 16) * (1 - age / 1.9);
          disp += w; if (w > 0.045) hot = 1;
        }
        var rr = 1 + disp;
        var x1 = x * cY + z * sY, z1 = -x * sY + z * cY;
        var y1 = y * cX - z1 * sX, z2 = y * sX + z1 * cX;
        var sc = 2.8 / (2.8 - z2 * rr);
        SX[i] = cx + x1 * rr * R * sc; SY[i] = cy - y1 * rr * R * sc;
        var depth = (z2 + 1) * 0.5;
        SZ[i] = (0.75 + depth * 1.75 + (hot ? 1.2 : 0)) * dpr * (1 + disp * 3);
        SB[i] = hot ? 9 : (i % 7 === 0 ? 4 : 0) + Math.min(3, (depth * 4) | 0);
      }
      for (var lvl = 0; lvl < 4; lvl++) {
        bucket(lvl, AMB[lvl]); bucket(lvl + 4, CYA[lvl]);
      }
      bucket(9, "rgba(255,226,180,1)");

      ring(t, 1.2, t * 0.32, 1.42, true, "rgba(255,190,120,0.5)", 0.9);
      ring(t, -0.55, -t * 0.22 + 1, 1.26, true, "rgba(86,200,218,0.42)", -1.25);

      /* adaptive: a phone that cannot keep up gets fewer points */
      cost += performance.now() - t0d; costN++;
      if (costN >= 90) { if (cost / costN > 7 && N > 260) build(Math.round(N * 0.7)); cost = 0; costN = 0; }
    }
    function bucket(b, col) {
      ctx.fillStyle = col; ctx.beginPath();
      var any = false;
      for (var i = 0; i < N; i++) {
        if (SB[i] !== b) continue;
        var s = SZ[i], h = s * 0.5;
        if (b >= 3 && b !== 4 && b !== 5 && b !== 6) { ctx.moveTo(SX[i] + h, SY[i]); ctx.arc(SX[i], SY[i], h, 0, 6.2832); }
        else ctx.rect(SX[i] - h, SY[i] - h, s, s);
        any = true;
      }
      if (any) ctx.fill();
    }
    function tick(now) {
      loop = 0;
      if (!visible || d.hidden || reduce) return;
      if (!lite || now - lastDraw > 30) { draw(now); lastDraw = now; }
      loop = raf(tick);
    }
    function start() { if (!loop && !reduce) { last = performance.now(); loop = raf(tick); } }
    function still() { draw(t0 + 1200); }

    function toSphere(clientX, clientY) {
      var b = canvas.getBoundingClientRect();
      var nx = ((clientX - b.left) * dpr - cx) / R, ny = -((clientY - b.top) * dpr - cy) / R, d2 = nx * nx + ny * ny;
      if (d2 > 1) { var m = Math.sqrt(d2); nx /= m; ny /= m; d2 = 1; }
      var nz = Math.sqrt(1 - d2), RY = ry + lx * 0.5, RX = rx + ly * 0.3;
      var cX = Math.cos(RX), sX = Math.sin(RX), cY = Math.cos(RY), sY = Math.sin(RY);
      var y = ny * cX + nz * sX, z1 = -ny * sX + nz * cX;
      return { x: nx * cY - z1 * sY, y: y, z: nx * sY + z1 * cY };
    }
    function addRipple(p, a) {
      var m = Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z) || 1;
      p.x /= m; p.y /= m; p.z /= m;
      p.t = (performance.now() - t0) / 1000; p.a = a || 0.16;
      ripples.push(p); if (ripples.length > 4) ripples.shift();
    }

    build(N); size();
    if (reduce) still(); else start();
    if (window.ResizeObserver) new ResizeObserver(function () { size(); if (reduce) still(); }).observe(wrap);
    else window.addEventListener("resize", function () { size(); if (reduce) still(); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); }).observe(canvas);
    d.addEventListener("visibilitychange", function () { if (!d.hidden) start(); });

    if (!reduce) {
      canvas.addEventListener("pointerdown", function (e) {
        addRipple(toSphere(e.clientX, e.clientY), 0.17);
        drag = { x: e.clientX, y: e.clientY, t: performance.now() };
      });
      canvas.addEventListener("pointermove", function (e) {
        if (!drag) return;
        var now = performance.now(), dx = e.clientX - drag.x, dy = e.clientY - drag.y, dtm = Math.max(8, now - drag.t);
        ry += dx * 0.011; rx = clamp(rx + dy * 0.006, -1.1, 0.5);
        vry = clamp(dx / dtm * 11, -6, 6);
        drag.x = e.clientX; drag.y = e.clientY; drag.t = now;
      });
      var end = function () { drag = null; };
      canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end); canvas.addEventListener("pointerleave", end);
    }

    return {
      speak: function () {
        if (reduce) return;
        speakUntil = performance.now() + 4200;
        [0, 380, 760].forEach(function (ms, n) { setTimeout(function () { addRipple({ x: Math.sin(n * 2.1), y: 0.3 * n - 0.3, z: Math.cos(n * 2.1) }, 0.14); }, ms); });
      },
      look: function (x, y) { lookX = clamp(x, -1, 1); lookY = clamp(y, -1, 1); }
    };
  }
})();
