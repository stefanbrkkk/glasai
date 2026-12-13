/* ══════════════════════════════════════════════════════════════════════════
   THE TRADE PAGES (/agencije, /ordinacije) — what they send, and how they move.
   Hermetic: fonts, the widget and the form service are answered here, so no
   run ever posts a real inquiry. Run from the repo root:
     PW_EXE=<chromium> node .audit/lp-check.mjs
   ══════════════════════════════════════════════════════════════════════ */
import fs from 'fs'; import http from 'http'; import path from 'path';
import { fileURLToPath } from 'url';
const { chromium } = await import((process.env.PW || '/opt/node22/lib/node_modules/playwright') + '/index.mjs');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIX = path.join(ROOT, '.audit/fixtures'), NM = path.join(ROOT, '.audit/node_modules');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png' };
const srv = http.createServer((q, r) => {
  const u = q.url.split('?')[0];
  if (u === '/_vercel/insights/script.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); r.end(''); return; }
  let f = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + srv.address().port;

let fails = 0, checks = 0;
const ok = (label, cond, detail) => { checks++; if (cond) return; fails++; console.log(`  \x1b[31m✗\x1b[0m ${label}${detail === undefined ? '' : '  — ' + JSON.stringify(detail)}`); };

const fontCss = fs.readFileSync(path.join(FIX, 'fonts.css'), 'utf8');
const b = await chromium.launch({ executablePath: process.env.PW_EXE || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
async function open(page, { w = 390, h = 844, reduce = false, noFx = false, ref = '' } = {}) {
  const m = w < 700;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, reducedMotion: reduce ? 'reduce' : 'no-preference' });
  await ctx.route(/fonts\.googleapis\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: fontCss }));
  await ctx.route(/fonts\.gstatic\.com/, r => { const f = path.join(FIX, 'gstatic', r.request().url().replace('https://fonts.gstatic.com/', '').replace(/\//g, '_')); fs.existsSync(f) ? r.fulfill({ status: 200, contentType: 'font/woff2', body: fs.readFileSync(f) }) : r.fulfill({ status: 404 }); });
  await ctx.route(/unpkg\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(NM, '@elevenlabs/convai-widget-embed/dist/index.js')) }));
  await ctx.route(/elevenlabs\.io|storage\.googleapis\.com/, r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ widget_config: { variant: 'compact', placement: 'bottom-right', language: 'sr', avatar: { type: 'orb' }, text_input_enabled: false, transcript_enabled: false, disable_banner: true, text_contents: {}, language_presets: {} } }) }));
  let posted = null; const posts = [];
  await ctx.route(/api\.web3forms\.com/, r => { posted = r.request().postData(); posts.push(JSON.parse(posted || '{}')); r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"success":true}' }); });
  if (noFx) await ctx.route(/lp-fx\.js/, r => r.abort());
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/elevenlabs|widget|Failed to load resource/i.test(m.text())) errs.push(m.text()); });
  await p.goto(`${base}/${page}/${ref ? '?ref=' + ref : ''}`, { waitUntil: 'load' });
  await p.waitForTimeout(1600);
  return { ctx, p, errs, posted: () => posted, posts };
}
const PERSONAL = 'agent_1001m9qnv1tcfjtshsxe1rn7d50p', SHARED = 'agent_3801m9krbfzzf74s249p8vj9wmfe';
const FIT = `(() => { const cw = document.documentElement.clientWidth; return document.documentElement.scrollWidth <= cw; })()`;

console.log('\n\x1b[1mTRADE PAGES · form, partner, motion\x1b[0m\n');
for (const pg of ['agencije', 'ordinacije']) {
  /* the page on a phone: copy readable, the scene drawn, every tap answered */
  const { ctx, p, errs, posted, posts } = await open(pg, { ref: 'test-ref' });
  ok(`${pg}: motion is on and the hero has arrived`, await p.evaluate(`document.documentElement.classList.contains('fx') && document.querySelector('.hero').classList.contains('is-in')`));
  ok(`${pg}: the headline split into words keeps its text`, await p.evaluate(`document.querySelectorAll('.hero h1 .w').length > 4 && document.querySelector('.hero h1').textContent.replace(/\\s+/g, ' ').trim().length > 20`));
  ok(`${pg}: no horizontal scroll at 390`, await p.evaluate(FIT));
  ok(`${pg}: the orb canvas is drawn at the screen's size`, await p.evaluate(`(() => { const c = document.querySelector('.orb canvas'); return c.width >= 300 && c.height >= 180; })()`));
  const card = p.locator('.pains .card').first(); await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(900);
  await card.tap(); await p.waitForTimeout(80);
  ok(`${pg}: a tap on a card ripples and bumps its icon`, await p.evaluate(`!!document.querySelector('.pains .card .rip') && !!document.querySelector('.pains .card .ico.is-bump')`));
  await p.waitForTimeout(1100);
  ok(`${pg}: ripples clean up after themselves`, await p.evaluate(`document.querySelectorAll('.rip, .tapring').length === 0`));
  const sum = p.locator('.faq summary').first(); await sum.scrollIntoViewIfNeeded(); await p.waitForTimeout(800);
  await sum.tap(); await p.waitForTimeout(600); const o1 = await p.evaluate(`document.querySelector('.faq details').open`);
  await sum.tap(); await p.waitForTimeout(600); const o2 = await p.evaluate(`document.querySelector('.faq details').open`);
  ok(`${pg}: a question opens and closes`, o1 === true && o2 === false, { o1, o2 });
  await p.locator('#ask').scrollIntoViewIfNeeded(); await p.waitForTimeout(900);
  await p.fill('#f-firma', 'Test firma'); await p.fill('#f-mejl', 'test@example.com');
  await p.locator('#ask button[type=submit]').tap(); await p.waitForTimeout(200);
  const body = JSON.parse(posted() || '{}');
  const st = await p.evaluate(`({ state: document.getElementById('ask-status').getAttribute('data-state'), ok: document.getElementById('ask').classList.contains('is-ok') })`);
  ok(`${pg}: the form posts its page, the partner from ?ref and its own subject`, body.stranica === pg && body.partner === 'test-ref' && body.subject === `Upit sa sajta glasai.online (${pg})` && /^[0-9a-f-]{36}$/.test(body.access_key || ''), { stranica: body.stranica, partner: body.partner, subject: body.subject });
  ok(`${pg}: a sent form says so and celebrates`, st.state === 'ok' && st.ok, st);
  const done = await p.evaluate(`({ done: document.getElementById('ask').classList.contains('is-done'), next: getComputedStyle(document.querySelector('.ask-next')).display, field: getComputedStyle(document.querySelector('#ask .field')).display, setup: !document.getElementById('setup').hidden, firma: document.querySelector('#setup [name=firma]').value, email: document.querySelector('#setup [name=email]').value, text: document.getElementById('ask-status').textContent })`);
  ok(`${pg}: a sent form turns into what happens next and opens the setup questions with the same name and mail`, done.done && done.next === 'grid' && done.field === 'none' && done.setup && done.firma === 'Test firma' && done.email === 'test@example.com' && done.text.includes('test@example.com'), done);
  const before = posts.length;
  await p.locator('#setup button[type=submit]').tap(); await p.waitForTimeout(250);
  const empty = await p.evaluate(`document.getElementById('setup-status').getAttribute('data-state')`);
  ok(`${pg}: an empty setup form is not sent and says what to do`, posts.length === before && empty === 'err', { sent: posts.length - before, empty });
  await p.fill('#s-vreme', 'pon-pet 9-17'); await p.selectOption('#s-op', 'Yettel');
  await p.locator('#setup button[type=submit]').tap(); await p.waitForTimeout(250);
  const sb = posts[posts.length - 1] || {};
  const ss = await p.evaluate(`document.getElementById('setup-status').getAttribute('data-state') + (getComputedStyle(document.querySelector('#setup button[type=submit]')).display === 'none' ? '' : ' button still shown')`);
  ok(`${pg}: the setup answers come to us under their own subject, with the name, the mail and the answers`, posts.length === before + 1 && sb.subject === `Upitnik sa sajta glasai.online (${pg})` && sb.stranica === pg && sb.firma === 'Test firma' && sb.email === 'test@example.com' && sb.radno_vreme === 'pon-pet 9-17' && sb.operater === 'Yettel' && ss === 'ok', { sb, ss });
  ok(`${pg}: no errors on the phone`, errs.length === 0, errs);
  /* the personal demo: name and mail come to us, and the call goes to the agent that answers in that name */
  const tabs = await p.evaluate(`({ shown: !document.querySelector('.demo-tabs').hidden, mine: !document.getElementById('pane-mine').hidden, open: document.getElementById('pane-open').hidden, sel: document.getElementById('tab-mine').getAttribute('aria-selected') })`);
  ok(`${pg}: the demo card shows its tabs, the personal demo first and the plain one tucked away`, tabs.shown && tabs.mine && tabs.open && tabs.sel === 'true', tabs);
  await p.locator('#tab-mine').focus(); await p.keyboard.press('ArrowRight');
  const kb = await p.evaluate(`({ sel: document.getElementById('tab-open').getAttribute('aria-selected'), open: !document.getElementById('pane-open').hidden, mine: document.getElementById('pane-mine').hidden, focus: document.activeElement.id })`);
  ok(`${pg}: the arrow key moves to the plain demo tab and shows it`, kb.sel === 'true' && kb.open && kb.mine && kb.focus === 'tab-open', kb);
  await p.locator('#tab-mine').tap(); await p.waitForTimeout(100);
  await p.evaluate(`document.addEventListener('elevenlabs-convai:call', e => { window.__cfg = JSON.parse(JSON.stringify(e.detail.config)); })`);
  await p.locator('#mine').scrollIntoViewIfNeeded(); await p.waitForTimeout(700);
  ok(`${pg}: the personal demo asks for a name and a mail, both required`, await p.evaluate(`document.getElementById('m-firma').required && document.getElementById('m-mejl').required && document.getElementById('m-firma').maxLength === 60`));
  await p.fill('#m-firma', '  Test   „firma” {{x}}  '); await p.fill('#m-mejl', 'demo@example.com');
  await p.locator('#mine button[type=submit]').tap(); await p.waitForTimeout(1500);
  const lead = JSON.parse(posted() || '{}'), cfg = await p.evaluate(`window.__cfg || null`);
  const ms = await p.evaluate(`({ state: document.getElementById('mine-status').getAttribute('data-state'), text: document.getElementById('mine-status').textContent })`);
  ok(`${pg}: the personal demo posts its own subject, page, partner, the cleaned name and the mail`, lead.subject === `Lični demo sa sajta glasai.online (${pg})` && lead.stranica === pg && lead.partner === 'test-ref' && lead.firma === 'Test „firma” x' && lead.email === 'demo@example.com', lead);
  ok(`${pg}: the call goes to the personal agent with the name and the trade`, !!cfg && cfg.agentId === PERSONAL && cfg.dynamicVariables?.firma === 'Test „firma” x' && cfg.dynamicVariables?.delatnost === (pg === 'agencije' ? 'agencija' : 'ordinacija'), cfg && { agentId: cfg.agentId, dv: cfg.dynamicVariables });
  ok(`${pg}: the personal demo says it is ready, with the name`, ms.state === 'ok' && ms.text.includes('„Test „firma” x”'), ms);
  const nx = await p.evaluate(`({ shown: !document.getElementById('mine-next').hidden, mail: document.getElementById('mine-mail').textContent })`);
  ok(`${pg}: next to the call, the trial is offered to the same mail`, nx.shown && nx.mail === 'demo@example.com', nx);
  const n0 = posts.length;
  await p.locator('#mine-trial').tap(); await p.waitForTimeout(300);
  const tr = posts[posts.length - 1] || {};
  const ts = await p.evaluate(`({ state: document.getElementById('mine-trial-status').getAttribute('data-state'), text: document.getElementById('mine-trial-status').textContent, btn: document.getElementById('mine-trial').hidden && getComputedStyle(document.getElementById('mine-trial')).display === 'none', setup: document.querySelector('#setup [name=firma]').value })`);
  ok(`${pg}: one press sends the trial request with the demo's name, mail, page and partner`, posts.length === n0 + 1 && tr.subject === `Upit sa sajta glasai.online (${pg})` && tr.stranica === pg && tr.partner === 'test-ref' && tr.firma === 'Test „firma” x' && tr.email === 'demo@example.com' && tr.izvor === 'lični demo' && /^[0-9a-f-]{36}$/.test(tr.access_key || ''), tr);
  ok(`${pg}: the trial request says it is on its way and hands over to the setup questions`, ts.state === 'ok' && ts.text.includes('demo@example.com') && ts.btn && ts.setup === 'Test „firma” x', ts);
  await ctx.close();
  /* the desktop and a narrow phone: nothing spills sideways */
  for (const [w, h] of [[1440, 900], [360, 740]]) {
    const o = await open(pg, { w, h });
    ok(`${pg}: no horizontal scroll at ${w}`, await o.p.evaluate(FIT));
    ok(`${pg}: no errors at ${w}`, o.errs.length === 0, o.errs);
    if (w === 1440) {
      /* the plain demo button keeps the shared demo line: no agent swap, no name */
      await o.p.evaluate(`document.addEventListener('elevenlabs-convai:call', e => { window.__cfg = JSON.parse(JSON.stringify(e.detail.config)); })`);
      await o.p.locator('#tab-open').click(); await o.p.waitForTimeout(150);
      await o.p.locator('.demo [data-demo]').click(); await o.p.waitForTimeout(1500);
      const c = await o.p.evaluate(`window.__cfg || null`);
      ok(`${pg}: “Pozovi demo” calls the shared demo line`, !!c && c.agentId === SHARED && !c.dynamicVariables?.firma, c && { agentId: c.agentId, dv: c.dynamicVariables });
    }
    await o.ctx.close();
  }
}
/* the sum: the visitor's own numbers, the formula printed under it, and an honest answer when it is small */
for (const [pg, def] of [['agencije', '1.290'], ['ordinacije', '830']]) {
  const { ctx, p, errs } = await open(pg, { w: 1440, h: 900 });
  await p.locator('.calc').scrollIntoViewIfNeeded(); await p.waitForTimeout(1300);
  const a = await p.evaluate(`({ sum: document.getElementById('c-sum').textContent, vs: document.getElementById('c-vs').textContent, val: document.getElementById('c-value-o').textContent })`);
  ok(`${pg}: the sum starts from the printed defaults`, a.sum === def && /puta više od Starter paketa/.test(a.vs) && /€$/.test(a.val), a);
  await p.evaluate(`(() => { for (const id of ['c-calls', 'c-rate', 'c-value']) { const r = document.getElementById(id); r.value = r.min; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); } })()`);
  await p.waitForTimeout(600);
  const b2 = await p.evaluate(`({ sum: document.getElementById('c-sum').textContent, vs: document.getElementById('c-vs').textContent, live: document.getElementById('c-live').textContent, calls: document.getElementById('c-calls-o').textContent, fill: getComputedStyle(document.getElementById('c-calls')).getPropertyValue('--p').trim() })`);
  ok(`${pg}: at the smallest numbers it says the assistant is probably not needed`, Number(b2.sum.replace(/\./g, '')) < 99 && /verovatno ne treba/.test(b2.vs) && b2.live.includes('Procena') && b2.calls === '1' && b2.fill === '0%', b2);
  ok(`${pg}: the sum runs without errors`, errs.length === 0, errs);
  await ctx.close();
}
/* reduced motion: nothing hidden, nothing drifting, no ripples, the orb drawn once and still */
{
  const { ctx, p, errs } = await open('agencije', { reduce: true });
  const r = await p.evaluate(`({ fx: document.documentElement.classList.contains('fx'), hidden: [...document.querySelectorAll('[data-rv]')].filter(e => getComputedStyle(e).opacity !== '1').length, split: document.querySelectorAll('.hero h1 .w').length, aura: getComputedStyle(document.querySelector('.aura')).animationName })`);
  await p.locator('.pains .card').first().tap(); await p.waitForTimeout(50);
  const rip = await p.evaluate(`document.querySelectorAll('.rip, .tapring').length`);
  const a = await p.evaluate(`document.querySelector('.orb canvas').toDataURL().length`); await p.waitForTimeout(600);
  const c = await p.evaluate(`document.querySelector('.orb canvas').toDataURL().length`);
  ok('reduced motion: everything visible at once, nothing moves by itself, no ripples', !r.fx && r.hidden === 0 && r.split === 0 && r.aura === 'none' && rip === 0, { ...r, rip });
  ok('reduced motion: the orb is drawn and stands still', a > 5000 && a === c, { a, c });
  ok('reduced motion: no errors', errs.length === 0, errs);
  await ctx.close();
}
/* the motion file never arrives: the failsafe shows the page, the form still works */
{
  const { ctx, p, posted } = await open('ordinacije', { noFx: true });
  await p.waitForTimeout(1500);
  const r = await p.evaluate(`({ fx: document.documentElement.classList.contains('fx'), hidden: [...document.querySelectorAll('[data-rv]')].filter(e => getComputedStyle(e).opacity !== '1').length })`);
  ok('without lp-fx.js the failsafe shows everything', !r.fx && r.hidden === 0, r);
  await p.fill('#f-firma', 'Test firma'); await p.fill('#f-mejl', 'test@example.com');
  await p.locator('#ask button[type=submit]').tap(); await p.waitForTimeout(200);
  ok('without lp-fx.js the form still sends', JSON.parse(posted() || '{}').stranica === 'ordinacije');
  await ctx.close();
}

console.log(`\n${'─'.repeat(72)}\n  ${checks - fails}/${checks} trade-page checks passed${fails ? `   \x1b[31m${fails} FAILING\x1b[0m` : '   \x1b[32mall green\x1b[0m'}\n${'─'.repeat(72)}\n`);
await b.close(); srv.close();
process.exit(fails ? 1 : 0);
