/* ══════════════════════════════════════════════════════════════════════════
   THE INQUIRY FORM — what it sends, and what it says.
   Hermetic: the form service is answered here, three ways (it took the
   message, it refused it, it could not be reached), so no run ever posts a
   real inquiry. Run from the repo root:
     PW_EXE=<chromium> node .audit/ask-check.mjs
   ══════════════════════════════════════════════════════════════════════ */
import fs from 'fs'; import http from 'http'; import path from 'path';
import { fileURLToPath } from 'url';
const { chromium } = await import((process.env.PW || '/opt/node22/lib/node_modules/playwright') + '/index.mjs');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIX = path.join(ROOT, '.audit/fixtures'), NM = path.join(ROOT, '.audit/node_modules');
const MIME = { '.html': 'text/html; charset=utf-8', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => {
  if (q.url.split('?')[0] === '/_vercel/insights/script.js') { r.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' }); r.end(''); return; }
  const f = path.join(ROOT, q.url === '/' ? 'index.html' : q.url.split('?')[0]);
  if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + srv.address().port;

const SAY = {
  sending: 'Šaljemo…',
  ok: 'Hvala, upit je stigao. Javljamo se u roku od jednog radnog dana.',
  fail: 'Slanje nije uspelo. Pišite nam na support@glasai.online.'
};
const ENDPOINT = 'https://api.web3forms.com/submit';
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };

let fails = 0, checks = 0;
function ok(label, cond, detail) {
  checks++;
  if (cond) { console.log(`  \x1b[32m✓\x1b[0m ${label}`); return true; }
  fails++; console.log(`  \x1b[31m✗\x1b[0m ${label}${detail ? '  — ' + detail : ''}`);
  return false;
}

const fontCss = fs.readFileSync(path.join(FIX, 'fonts.css'), 'utf8');
const b = await chromium.launch({ executablePath: process.env.PW_EXE || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });

/* mode: how the form service answers — 'ok', 'refused' or 'down' */
async function open(viewport, mode) {
  const ctx = await b.newContext({ viewport });
  await ctx.route(/fonts\.googleapis\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: fontCss }));
  await ctx.route(/fonts\.gstatic\.com/, r => { const f = path.join(FIX, 'gstatic', r.request().url().replace('https://fonts.gstatic.com/', '').replace(/\//g, '_')); r.fulfill({ status: 200, contentType: 'font/woff2', body: fs.readFileSync(f) }); });
  await ctx.route(/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/, r => { const u = r.request().url(); const f = /gsap\.min/.test(u) ? 'gsap/dist/gsap.min.js' : /ScrollTrigger/.test(u) ? 'gsap/dist/ScrollTrigger.min.js' : 'lenis/dist/lenis.min.js'; r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(NM, f)) }); });
  await ctx.route(/unpkg\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(NM, '@elevenlabs/convai-widget-embed/dist/index.js')) }));
  await ctx.route(/storage\.googleapis\.com\/eleven-public-cdn/, r => r.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64') }));
  await ctx.route(/elevenlabs\.io/, r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ widget_config: { variant: 'full', placement: 'bottom-right', avatar: { type: 'orb', color_1: '#2792dc', color_2: '#9ce6e6' }, feedback_mode: 'none', language: 'sr', mic_muting_enabled: false, transcript_enabled: false, text_input_enabled: false, default_expanded: false, always_expanded: false, dismissible: false, text_contents: {}, language_presets: {}, disable_banner: true, text_only: false, supports_text_only: false } }) }));
  const posts = [];
  await ctx.route(/api\.web3forms\.com/, async r => {
    const q = r.request();
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    posts.push({ url: q.url(), method: q.method(), type: q.headers()['content-type'], accept: q.headers()['accept'], body: q.postData() });
    if (mode === 'down') return r.abort();
    if (mode === 'refused') return r.fulfill({ status: 400, contentType: 'application/json', headers: cors, body: JSON.stringify({ success: false, message: 'refused' }) });
    await new Promise(z => setTimeout(z, 500));   /* long enough to read the page while it waits */
    r.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: JSON.stringify({ success: true, message: 'Email sent successfully!' }) });
  });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(base + '/index.html', { waitUntil: 'load' });
  await page.waitForFunction('window.__glasBooted === true', null, { timeout: 20000 });
  /* as audit.js waits: the demo block finds its height as the widget boots, and a glide begun before that is cut short */
  await page.waitForTimeout(2000);
  /* the page's own scroller where it has one, as audit.js moves it: a native jump under Lenis is not a scroll the page sees */
  await page.evaluate(`(y => { if (window.__glasLenis) window.__glasLenis.scrollTo(y, { immediate: true }); else window.scrollTo(0, y); })(Math.max(0, document.querySelector('#ask').getBoundingClientRect().top + window.scrollY - innerHeight / 3))`);
  /* the glide and the reveal take as long as the machine gives them; wait for the form to be shown rather than for a number of
     seconds, and let the size check below say so if it never is */
  await page.waitForFunction(`getComputedStyle(document.querySelector('#ask')).opacity === '1'`, null, { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(400);
  return { ctx, page, posts, errors };
}
const state = page => page.evaluate(`(() => { const s = document.querySelector('#ask-status'), b = document.querySelector('#ask-send'); return {
  text: s.textContent, state: s.getAttribute('data-state'), shown: getComputedStyle(s).display !== 'none', busy: b.getAttribute('aria-disabled'),
  firma: document.querySelector('#ask-firma').value, mejl: document.querySelector('#ask-mejl').value, telefon: document.querySelector('#ask-telefon').value }; })()`);

console.log('\n\x1b[1mTHE INQUIRY FORM · what it sends, and what it says\x1b[0m\n');

/* ── 1 · the service takes the message ─────────────────────────────────── */
{
  const { ctx, page, posts, errors } = await open({ width: 1440, height: 900 }, 'ok');
  const idle = await state(page);
  ok('at rest the status line says nothing and takes no room', idle.text === '' && !idle.shown && idle.busy === null, JSON.stringify(idle));

  await page.click('#ask-send'); await page.waitForTimeout(300);
  ok('an empty form is not sent: the browser stops at the first required field', posts.length === 0 && (await page.evaluate('document.activeElement.id')) === 'ask-firma');
  await page.fill('#ask-firma', '  Ordinacija Test  '); await page.fill('#ask-mejl', 'nije-adresa');
  await page.click('#ask-send'); await page.waitForTimeout(300);
  ok('an address that is not one is not sent', posts.length === 0 && (await page.evaluate('document.activeElement.id')) === 'ask-mejl');

  await page.fill('#ask-mejl', 'test@example.com');
  await page.click('#ask-send'); await page.waitForTimeout(150);
  const during = await state(page);
  ok('while it sends, the page says so and the button is marked busy', during.text === SAY.sending && during.state === 'busy' && during.shown && during.busy === 'true', JSON.stringify(during));
  await page.click('#ask-send', { force: true });   /* an impatient second press */
  await page.waitForTimeout(1400);
  ok('a second press while sending does not send a second message', posts.length === 1, posts.length + ' posts');

  const p = posts[0] || {}, sent = (() => { try { return JSON.parse(p.body); } catch (e) { return null; } })();
  ok('one POST, as JSON, to the form service and nowhere else', p.url === ENDPOINT && p.method === 'POST' && /application\/json/.test(p.type || '') && /application\/json/.test(p.accept || ''), JSON.stringify({ url: p.url, method: p.method, type: p.type }));
  ok('it carries the key, a subject, the firm (trimmed), the address and the phone — and the trap unticked',
     !!sent && 'access_key' in sent && sent.subject === 'Upit sa sajta glasai.online' && sent.firma === 'Ordinacija Test' && sent.email === 'test@example.com' && sent.telefon === '' && !('botcheck' in sent), p.body);
  ok('it carries nothing else (plus the empty visit-source fields)', !!sent && Object.keys(sent).sort().join() === 'access_key,email,fbclid,firma,gclid,referrer,subject,telefon,utm_campaign,utm_medium,utm_source', sent ? Object.keys(sent).join() : 'unparseable');
  ok('a direct visit leaves the visit-source fields empty', !!sent && ['utm_source','utm_medium','utm_campaign','gclid','fbclid','referrer'].every(k => sent[k] === ''), p.body);

  const after = await state(page);
  ok('once it has arrived the page says so, the fields are empty and the button is free again',
     after.text === SAY.ok && after.state === 'ok' && after.busy === null && after.firma === '' && after.mejl === '' && after.telefon === '', JSON.stringify(after));
  ok('nothing threw on the way', errors.length === 0, errors.slice(0, 2).join(' | '));
  await ctx.close();
}

/* ── 2 · the service refuses it, or cannot be reached ──────────────────── */
for (const mode of ['refused', 'down']) {
  const { ctx, page, posts, errors } = await open({ width: 390, height: 844 }, mode);
  await page.fill('#ask-firma', 'Ordinacija Test'); await page.fill('#ask-mejl', 'test@example.com'); await page.fill('#ask-telefon', '011 123 456');
  await page.press('#ask-telefon', 'Enter');       /* the keyboard's own way to send */
  await page.waitForTimeout(1200);
  const s = await state(page);
  ok(`service ${mode}: the page says it failed and names the address`, posts.length === 1 && s.text === SAY.fail && s.state === 'fail' && s.shown, JSON.stringify(s));
  ok(`service ${mode}: what was typed is still there, and the button is free for another try`, s.firma === 'Ordinacija Test' && s.mejl === 'test@example.com' && s.telefon === '011 123 456' && s.busy === null, JSON.stringify(s));
  ok(`service ${mode}: nothing threw`, errors.length === 0, errors.slice(0, 2).join(' | '));
  await ctx.close();
}

/* ── 3 · it fits a thumb, and a small phone ────────────────────────────── */
for (const w of [320, 390, 768, 1440]) {
  const { ctx, page } = await open({ width: w, height: 800 }, 'ok');
  const m = await page.evaluate(`(() => {
    const els = Array.from(document.querySelectorAll('#ask input:not([type=hidden]):not([hidden]), #ask-send'));
    const f = document.querySelector('#ask').getBoundingClientRect();
    return {
      minH: Math.min.apply(null, els.map(e => Math.round(e.getBoundingClientRect().height))),
      minFont: Math.min.apply(null, Array.from(document.querySelectorAll('#ask input:not([type=hidden]):not([hidden])')).map(e => parseFloat(getComputedStyle(e).fontSize))),
      inside: f.left >= 0 && f.right <= innerWidth + 0.5,
      over: document.documentElement.scrollWidth - innerWidth,
      opacity: getComputedStyle(document.querySelector('#ask')).opacity
    };
  })()`);
  ok(`@${w}px: every control is at least 44px tall, the fields are 16px type, and nothing overflows`, m.minH >= 44 && m.minFont >= 16 && m.inside && m.over <= 0 && m.opacity === '1', JSON.stringify(m));
  await ctx.close();
}

console.log(`\n${'─'.repeat(72)}\n  ${checks - fails}/${checks} form checks passed${fails ? `   \x1b[31m${fails} FAILING\x1b[0m` : '   \x1b[32mall green\x1b[0m'}\n${'─'.repeat(72)}\n`);
await b.close(); srv.close();
process.exit(fails ? 1 : 0);
