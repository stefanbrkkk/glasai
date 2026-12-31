/* ══════════════════════════════════════════════════════════════════════════
   BRIEF §9 · ROUND 4 — content, language and claims.
   Every visible string is diffed against §8/§6/§7 character for character.
   Only NBSP (U+00A0, required by §8's price rule) is normalised to a space.
   ══════════════════════════════════════════════════════════════════════ */
import fs from 'fs'; import http from 'http'; import path from 'path';
import { fileURLToPath } from 'url';
/* the same two overrides audit.js reads: where Playwright lives, and which Chromium it drives */
const { chromium } = await import((process.env.PW || '/opt/node22/lib/node_modules/playwright') + '/index.mjs');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIX = path.join(ROOT, '.audit/fixtures'), NM = path.join(ROOT, '.audit/node_modules');
const MIME = { '.html': 'text/html; charset=utf-8', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => {
  /* the host's own analytics route — it exists only on Vercel, so the harness answers for it */
  if (q.url.split('?')[0] === '/_vercel/insights/script.js') { r.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' }); r.end(''); return; }
  const f = path.join(ROOT, q.url === '/' ? 'index.html' : q.url.split('?')[0]);
  if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  const size = fs.statSync(f).size, type = MIME[path.extname(f)] || 'application/octet-stream';
  const m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || '');
  if (m) {                                   /* a media element asks by range */
    let start = m[1] === '' ? size - Number(m[2]) : Number(m[1]);
    let end = m[1] === '' || m[2] === '' ? size - 1 : Number(m[2]);
    if (!isFinite(start) || start < 0) start = 0;
    if (!isFinite(end) || end >= size) end = size - 1;
    r.writeHead(206, { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': end - start + 1, 'content-range': `bytes ${start}-${end}/${size}` });
    fs.createReadStream(f, { start, end }).pipe(r); return;
  }
  r.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': size });
  fs.createReadStream(f).pipe(r);
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + srv.address().port;

/* ─── §8 · verbatim copy, transcribed straight from the brief ────────────── */
const EXPECT = {
  nav:        ['Kako radi', 'Mogućnosti', 'Glas', 'Cene', 'Pitanja'],
  navCta:     'Zatražite probu',
  eyebrow:    'AI RECEPCIJA ZA AGENCIJE ZA NEKRETNINE I ORDINACIJE',
  h1:         'Nijedan poziv ne ostaje bez odgovora.',
  heroSub:    'Kupac zove za oglas dok ste na razgledanju, pacijent zove dok ste kod pacijenta. Agent se javlja na srpskom, odgovara na pitanja i upisuje razgledanje ili termin direktno u vaš kalendar — 24 sata dnevno.',
  heroCta:    ['Poslušajte demo', 'Zatražite probu'],
  microstats: ['manje od 2 s do javljanja', '24/7 dostupan', '0 propuštenih poziva'],

  problemEyebrow: 'PROBLEM',
  problemH2:  'Svaki propušten poziv je izgubljen klijent.',
  problemBody:'Dok ste sa pacijentom, na terenu ili van radnog vremena — telefon zvoni. U malim biznisima veliki deo poziva ostane bez odgovora, a većina ljudi ne zove drugi put. Pozovu sledećeg na Google-u.',
  /* §8's replacement block — the percentages are unsourced, so they are not published */
  stats: [
    ['Koliko juče', 'propuštenih poziva možete da nabrojite?'],
    ['Nijedan', 'od njih nije ostavio poruku'],
    ['1 poziv', 'je često razlika između punog i praznog termina']
  ],

  stepsH2: 'Od zvona do zakazanog termina — bez vas.',
  steps: [
    ['01', 'Poziv stiže', 'Agent se javlja za manje od dve sekunde. Uvek istim tonom — ljubaznim.'],
    ['02', 'Razgovor teče prirodno', 'Razume pitanja, odgovara na srpskom, hrvatskom ili bosanskom i zna kada poziv treba da preusmeri na vas.'],
    ['03', 'Termin je u kalendaru', 'Zakazuje direktno u vaš kalendar. Vi samo dođete na posao.']
  ],

  featH2: 'Sve što recepcija radi. Bez pauze.',
  feats: [
    ['Zakazivanje termina', 'Direktna sinhronizacija sa Google kalendarom.'],
    ['Odgovori na česta pitanja', 'Radno vreme, cene, lokacija, priprema za pregled — agent zna vaš biznis.'],
    ['Iskren prema pozivaocu', 'Agent u prvoj rečenici kaže da je veštačka inteligencija i da se poziv snima. Pozivalac u svakom trenutku može da traži čoveka.'],
    ['Prebacivanje na čoveka', 'Dovoljno je da pozivalac kaže „operater”. Hitne i složene pozive prosleđuje vama, sa kratkim rezimeom razgovora.'],
    ['Radi non-stop', 'Noć, vikend, praznik, gužva — svaki poziv dobije odgovor.'],
    ['Snimci i izveštaji', 'Transkript svakog razgovora i nedeljni pregled: koliko poziva, koliko termina.']
  ],

  voiceEyebrow: 'GLAS',
  voiceH2:  'Glas pravljen za telefonsku liniju.',
  voiceSub: 'Telefonska veza propušta samo uzak pojas — od 300 do 3400 herca. Ono što lepo zvuči na slušalicama tu se često raspadne. Naš glas je biran merenjem kroz tu istu liniju, jer to je jedino što vaš pacijent zaista čuje.',
  voiceMarks: ['300 Hz', '3400 Hz'],
  voiceCap: 'Isti opseg koji propušta svaka telefonska veza.',
  /* the live demo — the client's copy for it, exactly */
  talk: {
    start: 'Razgovarajte sa agentom',
    note:  'Govorite naglas — agent odgovara na srpskom. Traje četrdeset sekundi.',
    connecting: 'Povezujem…',
    /* the two lines written once the demo's copy was delegated: the note for the wait, and what the microphone is for */
    connNote: 'Veza se uspostavlja — obično traje nekoliko sekundi. Ako pregledač zatraži pristup mikrofonu, dozvolite ga.',
    legal: 'Mikrofon se koristi samo tokom demo razgovora, koji obrađuje servis ElevenLabs.',
    live: 'Slušam',
    cardH: 'Demo je gotov.',
    cardP: 'Za probu na vašem broju ostavite mejl ispod.',
    cardBtn: 'Zatražite probu'
  },

  marquee: 'Agencije za nekretnine · Stomatološke ordinacije · Privatne klinike · Frizerski i kozmetički saloni · Auto servisi · Fizioterapeuti · Restorani · Advokatske kancelarije ·',

  priceH2: 'Jednostavno kao i sam agent.',
  prices: [
    ['Starter', '99 €', '/ mesečno', ['300 minuta razgovora mesečno', 'Zakazivanje termina', 'Prebacivanje na čoveka', 'Osnovni izveštaji'], 'Zatražite probu'],
    ['Professional', '199 €', '/ mesečno', ['700 minuta razgovora mesečno', 'Sve iz Starter paketa', 'Prilagođena skripta i ton', 'Prioritetna podrška'], 'Zatražite probu'],
    ['Enterprise', 'Po dogovoru', '', ['Minuti po dogovoru', 'Više lokacija', 'Integracije po meri', 'Ugovor o nivou usluge (SLA)'], 'Pišite nam']
  ],
  priceBadge: 'Preporučujemo',
  /* kiki 31.12.2026: „300 minuta za 99 €” istaknuto; za agencije 99 € samo za prve tri firme */
  priceLead: '300 minuta razgovora za 99 € mesečno. Za agencije za nekretnine ta cena važi za prve tri firme koje krenu s probom, kasnije je viša.',
  /* minutes, not calls: a long call costs more than a short one, and the plan now says what it holds */
  priceNote: 'Demo razgovor je besplatan. Proba od 14 dana na vašem broju, do 100 minuta, košta 20 €, a taj iznos odbijamo od prve pretplate ako nastavite. Ako asistentkinja za 14 dana ne upiše nijedan termin, vraćamo 20 €. Dodatni minut 0,35 €. Bez ugovorne obaveze — otkažite bilo kad.',

  faqH2: 'Česta pitanja',
  faq: [
    ['Da li agent kaže da je veštačka inteligencija?', 'Da, na početku svakog poziva. To je naše pravilo i ne zaobilazimo ga. U praksi ne smeta — ljudi žele brz odgovor i termin, a ne da pogađaju s kim razgovaraju.'],
    ['Da li agent zvuči robotski?', 'Koristi najnoviju generaciju glasovne sinteze za srpski jezik — prirodne pauze, intonaciju i naglasak. Poslušajte demo i procenite sami.'],
    ['Šta ako agent ne zna odgovor?', 'Iskreno kaže da će proveriti, zapiše poruku ili odmah prebaci poziv na vas — nikada ne izmišlja.'],
    ['Mogu li da tražim da razgovaram sa čovekom?', 'U svakom trenutku. Dovoljno je reći „operater” i poziv ide na vaš broj.'],
    ['Kako se povezuje sa mojim kalendarom?', 'Radi sa Google kalendarom. Celo podešavanje radimo mi.'],
    ['Da li radi na hrvatskom i bosanskom?', 'Da. Razume i odgovara na sva tri jezika i prilagođava se sagovorniku.'],
    ['Koliko traje podešavanje?', 'Obično pet do sedam dana od uplate probe do prvog primljenog poziva.'],
    ['Šta se dešava sa snimcima razgovora?', 'Snimke i transkripte vidite vi i mi, radi podrške. Obrađuje ih servis ElevenLabs, a rok čuvanja dogovaramo sa vama, u skladu sa propisima o zaštiti podataka o ličnosti.']
  ],

  ctaH2: 'Zatražite probu.',
  ctaSub: 'Ostavite mejl — šaljemo predračun za probu od 20 € i kratak upitnik za podešavanje. Bez poziva i sastanka, osim ako ga sami zatražite.',
  /* the contact section: the client's address, and the words on the laptop's screen */
  kontakt: { eyebrow: 'KONTAKT', h3: 'Pišite nam.', mail: 'support@glasai.online', href: 'mailto:support@glasai.online?subject=Pitanje%20za%20GLAS%20AI&body=Zdravo%2C%0D%0A%0D%0Azanima%20me%20GLAS%20AI.%0D%0A%0D%0AFirma%3A%20%0D%0ASajt%3A%20%0D%0APitanje%3A%20', copy: 'Kopirajte adresu', copied: 'Kopirano' },

  /* the form beside the laptop: three labels, a button, where what is typed goes, and the three things it can say */
  ask: {
    labels: ['Firma ili ordinacija', 'Mejl adresa', 'Telefon (nije obavezno)'],
    send: 'Zatražite probu',
    note: 'Odgovaramo u roku od jednog radnog dana. Podatke koristimo samo da vam odgovorimo na ovaj upit, a do nas ih prenosi servis Web3Forms.',
    sending: 'Šaljemo…',
    ok: 'Hvala, upit je stigao. Javljamo se u roku od jednog radnog dana.',
    fail: 'Slanje nije uspelo. Pišite nam na support@glasai.online.'
  },
  footerNav: ['Kako radi', 'Mogućnosti', 'Glas', 'Cene', 'Kontakt', 'Za agencije', 'Za ordinacije'],
  /* the two trades with a page of their own (/agencije, /ordinacije): the hero's eyebrow links its words, the strip carries a card each — eyebrow and headline as on that page — and the menu and footer name them */
  eyebrowLinks: [['/agencije/', 'AGENCIJE ZA NEKRETNINE'], ['/ordinacije/', 'ORDINACIJE']],
  industries: [['/agencije/', 'Za agencije za nekretnine', 'Dok ste na razgledanju, kupac dobija odgovor.'], ['/ordinacije/', 'Za stomatološke i privatne ordinacije', 'Dok ste kod pacijenta, telefon se javlja.']],
  pageLinks: [['/agencije/', 'Za agencije'], ['/ordinacije/', 'Za ordinacije']],
  footerLegal: 'Agent na početku svakog poziva najavljuje da je veštačka inteligencija.',
  footerCopy: '© 2026 GLAS AI · Beograd',
  footerCompany: 'GLAS AI je usluga firme Studio Planeta, Otona Župančiča 32g, Novi Beograd · MB 62425164 · PIB 106997367',

  /* §6 · the transcript, verbatim */
  transcript: [
    ['Agent', 'Ordinacija Novak, dobar dan. Ja sam veštačka inteligencija, poziv se snima. Za osobu recite operater.'],
    ['Pozivalac', 'Dobar dan, hteo bih da zakažem pregled.'],
    ['Agent', 'Naravno. Prvi slobodan termin je u sredu u 14.00 — da li vam odgovara?'],
    ['Pozivalac', 'Može, sreda je super.'],
    ['Agent', 'Zakazano — sreda u 14.00. Ponoviću: sreda, četrnaest časova. Prijatan dan!']
  ],
  phone: ['Dolazni poziv', 'AI AGENT AKTIVAN', 'obavezna najava', 'Termin zakazan', 'Sreda · 14.00', 'Upisano u kalendar'],
  playLabel: 'Poslušajte agenta'   /* DEMO_AUDIO is set, so the player is live */
};

const norm = s => (s || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
let fails = 0, checks = 0;
function eq(label, got, want) {
  checks++;
  const a = norm(got), b = norm(want);
  if (a === b) return true;
  fails++;
  console.log(`  \x1b[31m✗\x1b[0m ${label}`);
  console.log(`      got : ${JSON.stringify(a)}`);
  console.log(`      want: ${JSON.stringify(b)}`);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] !== b[i]) { console.log(`      first difference at index ${i}: got ${JSON.stringify(a[i])} (U+${(a.codePointAt(i)||0).toString(16).toUpperCase().padStart(4,'0')}) want ${JSON.stringify(b[i])} (U+${(b.codePointAt(i)||0).toString(16).toUpperCase().padStart(4,'0')})`); break; }
  }
  return false;
}
function ok(label, cond, detail) {
  checks++;
  if (cond) return true;
  fails++; console.log(`  \x1b[31m✗\x1b[0m ${label}${detail ? '  — ' + detail : ''}`);
  return false;
}

const fontCss = fs.readFileSync(path.join(FIX, 'fonts.css'), 'utf8');
const b = await chromium.launch({ executablePath: process.env.PW_EXE || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.route(/fonts\.googleapis\.com/, r => r.fulfill({ status: 200, contentType: 'text/css', body: fontCss }));
await ctx.route(/fonts\.gstatic\.com/, r => { const f = path.join(FIX, 'gstatic', r.request().url().replace('https://fonts.gstatic.com/', '').replace(/\//g, '_')); r.fulfill({ status: 200, contentType: 'font/woff2', body: fs.readFileSync(f) }); });
await ctx.route(/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/, r => { const u = r.request().url(); const f = /gsap\.min/.test(u) ? 'gsap/dist/gsap.min.js' : /ScrollTrigger/.test(u) ? 'gsap/dist/ScrollTrigger.min.js' : 'lenis/dist/lenis.min.js'; r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(NM, f)) }); });
/* the live-demo widget, served locally so this check is hermetic and never
   waits on a network that is not there */
await ctx.route(/unpkg\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(NM, '@elevenlabs/convai-widget-embed/dist/index.js')) }));
await ctx.route(/storage\.googleapis\.com\/eleven-public-cdn/, r => r.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64') }));
await ctx.route(/elevenlabs\.io/, r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ widget_config: { variant: 'full', placement: 'bottom-right', avatar: { type: 'orb', color_1: '#2792dc', color_2: '#9ce6e6' }, feedback_mode: 'none', language: 'sr', mic_muting_enabled: false, transcript_enabled: false, text_input_enabled: false, default_expanded: false, always_expanded: false, dismissible: false, text_contents: {}, language_presets: {}, disable_banner: true, text_only: false, supports_text_only: false } }) }));
const page = await ctx.newPage();
await page.goto(base + '/index.html', { waitUntil: 'load' });
await page.waitForFunction(`window.__glasBooted === true`, null, { timeout: 20000 });
await page.waitForTimeout(1800);
await page.waitForTimeout(2200);

/* A counting numeral is aria-hidden with a visually-hidden twin carrying the
   real value, so assistive tech never reads a value mid-animation. Strip the
   twin before diffing, or every count-up would read as a doubled digit. */
const VISIBLE = `(e => { const c = e.cloneNode(true); c.querySelectorAll('.vh').forEach(n => n.remove()); return c.textContent; })`;
const T = sel => page.$$eval(sel, (es, fn) => es.map(eval(fn)), VISIBLE);
const T1 = async sel => (await page.$eval(sel, (e, fn) => eval(fn)(e), VISIBLE).catch(() => null));

console.log('\n\x1b[1mROUND 4 · content, language and claims\x1b[0m\n');

/* nav + hero */
eq('nav links', (await T('.nav-links .nav-link')).join('|'), EXPECT.nav.join('|'));
eq('nav CTA', await T1('.nav-actions .btn--primary'), EXPECT.navCta);
eq('hero eyebrow', await T1('#hero .eyebrow'), EXPECT.eyebrow);
eq('hero eyebrow: its two trades link to their pages', (await page.$$eval('#hero .eyebrow a', es => es.map(a => a.getAttribute('href') + '=' + a.textContent))).join('|'), EXPECT.eyebrowLinks.map(l => l.join('=')).join('|'));
eq('h1', await T1('h1'), EXPECT.h1);
eq('hero sub', await T1('#hero .lede'), EXPECT.heroSub);
eq('hero CTAs', (await T('.hero-cta .btn')).join('|'), EXPECT.heroCta.join('|'));
eq('micro-stats', (await T('.microstat')).join('|'), EXPECT.microstats.join('|'));

/* problem */
eq('problem eyebrow', await T1('#problem .eyebrow'), EXPECT.problemEyebrow);
eq('problem h2', await T1('#problem h2'), EXPECT.problemH2);
eq('problem body', await T1('#problem .lede'), EXPECT.problemBody);
eq('stat figures', (await T('.stat-fig')).join('|'), EXPECT.stats.map(s => s[0]).join('|'));
eq('stat captions', (await T('.stat-cap')).join('|'), EXPECT.stats.map(s => s[1]).join('|'));
ok('no unsourced percentage published anywhere', !/\b(30|85)\s*%/.test(await page.evaluate('document.body.innerText')));

/* steps */
eq('steps h2', await T1('#kako-radi h2'), EXPECT.stepsH2);
eq('step numbers', (await T('.step-n')).join('|'), EXPECT.steps.map(s => s[0]).join('|'));
eq('step titles', (await T('.step-title')).join('|'), EXPECT.steps.map(s => s[1]).join('|'));
eq('step bodies', (await T('.step p')).join('|'), EXPECT.steps.map(s => s[2]).join('|'));

/* features */
eq('features h2', await T1('#mogucnosti h2'), EXPECT.featH2);
eq('talk: button', await T1('#talk-label'), EXPECT.talk.start);
eq('talk: note', await T1('#talk-note'), EXPECT.talk.note);
eq('talk: the connecting note', await T1('#talk-conn'), EXPECT.talk.connNote);
eq('talk: the privacy line under the control', await T1('#talk-legal'), EXPECT.talk.legal);
eq('talk: failed-attempt notice (owner copy)', await T1('#talk-fail'), 'Povezivanje nije uspelo — pokušajte ponovo.');
ok('talk: the clock has a name for AT and none for the eye', (await page.$eval('#talk-live', e => e.textContent)).trim().startsWith('Preostalo') && (await T1('#talk-live')).trim().startsWith('00:'));
eq('talk: card heading', await T1('#talk-card h3'), EXPECT.talk.cardH);
eq('talk: card body', await T1('#talk-card p'), EXPECT.talk.cardP);
eq('talk: card button', await T1('#talk-book'), EXPECT.talk.cardBtn);
eq('talk: run-again reuses the start label', await T1('#talk-again'), EXPECT.talk.start);
eq('talk: the terms panel accepts', await T1('#talk-accept'), 'Prihvatam');
eq('talk: the terms panel declines', await T1('#talk-decline'), 'Odustani');
eq('feature titles', (await T('.feat h3')).join('|'), EXPECT.feats.map(f => f[0]).join('|'));
eq('feature bodies', (await T('.feat p')).join('|'), EXPECT.feats.map(f => f[1]).join('|'));

/* voice */
eq('voice eyebrow', await T1('#glas .eyebrow'), EXPECT.voiceEyebrow);
eq('voice h2', await T1('#glas h2'), EXPECT.voiceH2);
eq('voice sub', await T1('#glas .lede'), EXPECT.voiceSub);
eq('band marks', (await T('.band-mark span')).join('|'), EXPECT.voiceMarks.join('|'));
eq('voice caption', await T1('.voice-cap'), EXPECT.voiceCap);
eq('play label', await T1('#play-label'), EXPECT.playLabel);
ok('the recording is served as audio', await page.evaluate(`(async () => { const r = await fetch('demo.mp3'); return r.ok && /audio/.test(r.headers.get('content-type') || '') && (await r.blob()).size > 10000; })()`));

/* marquee */
eq('marquee', await T1('.marquee-run'), EXPECT.marquee);
eq('marquee section label', await T1('.marquee-label'), 'Za koga');
eq('trade cards under the strip: link, eyebrow, headline', (await page.$$eval('#za-koga .ind-card', es => es.map(a => [a.getAttribute('href'), a.querySelector('.ind-eyebrow').textContent, a.querySelector('.ind-title').textContent].join('=')))).join('|'), EXPECT.industries.map(l => l.join('=')).join('|'));
eq('menu: the trade pages after the sections', (await page.$$eval('#menu .menu-link--page', es => es.map(a => a.getAttribute('href') + '=' + a.textContent))).join('|'), EXPECT.pageLinks.map(l => l.join('=')).join('|'));
ok('every link to a trade page names a page that exists in the repository', (await page.$$eval('a[href^="/agencije/"], a[href^="/ordinacije/"]', es => es.map(a => a.getAttribute('href')))).every(h => fs.existsSync(path.join(ROOT, h, 'index.html'))));

/* pricing */
eq('pricing h2', await T1('#cene h2'), EXPECT.priceH2);
eq('plan names', (await T('.price-name')).join('|'), EXPECT.prices.map(p => p[0]).join('|'));
eq('plan figures', (await T('.price-fig')).join('|'), EXPECT.prices.map(p => (p[1] + ' ' + p[2]).trim()).join('|'));
eq('plan badge', await T1('.price-badge'), EXPECT.priceBadge);
for (let i = 0; i < 3; i++) {
  eq(`plan ${i + 1} features`, (await page.$$eval(`.price:nth-of-type(${i + 1}) .price-list li`, es => es.map(e => e.textContent))).join('|'), EXPECT.prices[i][3].join('|'));
  eq(`plan ${i + 1} button`, await page.$eval(`.price:nth-of-type(${i + 1}) .btn`, e => e.textContent), EXPECT.prices[i][4]);
}
eq('pricing lead', await T1('.price-lead'), EXPECT.priceLead);
eq('pricing note', await T1('.price-note'), EXPECT.priceNote);
ok('prices use a non-breaking space before €', (await page.$$eval('.price-fig', es => es.map(e => e.textContent))).filter(t => /€/.test(t)).every(t => / €/.test(t)));

/* faq */
eq('faq h2', await T1('#pitanja h2'), EXPECT.faqH2);
eq('faq questions', (await T('.faq-q')).map(t => t.trim()).join('|'), EXPECT.faq.map(f => f[0]).join('|'));
eq('faq answers', (await T('.faq-panel p')).join('|'), EXPECT.faq.map(f => f[1]).join('|'));

/* kontakt + footer */
eq('kontakt eyebrow', await T1('#kontakt .eyebrow'), EXPECT.kontakt.eyebrow);
eq('kontakt h2', await T1('#kontakt h2'), EXPECT.ctaH2);
eq('kontakt sub', await T1('#kontakt .lede'), EXPECT.ctaSub);
eq('kontakt: the screen\'s heading', await T1('.lap-title'), EXPECT.kontakt.h3);
eq('kontakt: the address, as text', await T1('#lap-mail'), EXPECT.kontakt.mail);
ok('kontakt: the address is a mailto link to itself, opening a message that asks for what a reply needs', (await page.getAttribute('#lap-mail', 'href')) === EXPECT.kontakt.href && EXPECT.kontakt.href.startsWith('mailto:' + EXPECT.kontakt.mail + '?'), await page.getAttribute('#lap-mail', 'href'));
eq('kontakt: the copy button', await T1('#lap-copy-idle'), EXPECT.kontakt.copy);
eq('kontakt: the copied label', await T1('#lap-copy-done'), EXPECT.kontakt.copied);
ok('kontakt: the copied label is out of the button\'s name until it is true', (await page.$eval('#lap-copy', e => e.textContent.replace(/\s+/g, ' ').trim())) === EXPECT.kontakt.copy + ' ' + EXPECT.kontakt.copied && (await page.$eval('#lap-copy-done', e => getComputedStyle(e).visibility)) === 'hidden');
/* the form: its words, its fields, and the one address it posts to */
eq('ask: the three labels', (await T('#ask label')).join('|'), EXPECT.ask.labels.join('|'));
eq('ask: the button', await T1('#ask-send'), EXPECT.ask.send);
eq('ask: the note under the button', await T1('#ask .ask-note'), EXPECT.ask.note);
{
  const f = await page.evaluate(`(() => {
    const form = document.querySelector('#ask'), q = n => form.querySelector('[name="' + n + '"]');
    return {
      action: form.getAttribute('action'), method: (form.getAttribute('method') || '').toUpperCase(),
      key: q('access_key').value, keyType: q('access_key').type,
      labelled: Array.from(form.querySelectorAll('input:not([type=hidden]):not([hidden])')).every(i => !!form.querySelector('label[for="' + i.id + '"]')),
      required: [q('firma').required, q('email').required, q('telefon').required],
      types: [q('firma').type, q('email').type, q('telefon').type],
      trap: { type: q('botcheck').type, shown: getComputedStyle(q('botcheck')).display !== 'none', tab: q('botcheck').tabIndex },
      status: document.querySelector('#ask-status').textContent, live: document.querySelector('#ask-status').getAttribute('aria-live')
    };
  })()`);
  ok('ask: the form posts to the form service, and to nowhere else', f.action === 'https://api.web3forms.com/submit' && f.method === 'POST', JSON.stringify(f));
  ok('ask: the form carries a real access key, not a placeholder', f.keyType === 'hidden' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(f.key), JSON.stringify(f.key));
  ok('ask: every field has its label; the firm and the address are required, the phone is not', f.labelled && f.required.join() === 'true,true,false' && f.types.join() === 'text,email,tel', JSON.stringify(f));
  ok('ask: the trap for scripts is a checkbox nobody can see or tab to', f.trap.type === 'checkbox' && !f.trap.shown && f.trap.tab === -1, JSON.stringify(f.trap));
  ok('ask: the status line is empty until there is something to say, and is announced when there is', f.status === '' && f.live === 'polite', JSON.stringify(f));
  ok('ask: the three things the form can say exist once each in the script, verbatim', [EXPECT.ask.sending, EXPECT.ask.ok, EXPECT.ask.fail].every(t => fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').split('"' + t + '"').length === 2));
}
ok('no paygate: every booking link lands on #kontakt', await page.evaluate(`Array.from(document.querySelectorAll('.price .btn, .nav-actions .btn--primary, .menu-foot .btn, .hero-cta .btn--ghost, #talk-book')).every(a => a.getAttribute('href') === '#kontakt') && document.querySelectorAll('a[href="#cta"]').length === 0`));
ok('no „uskoro” placeholder on a live page', !/uskoro/i.test(await page.evaluate('document.body.innerText')));
eq('footer nav', (await T('.footer-nav a')).join('|'), EXPECT.footerNav.join('|'));
eq('footer legal line', await T1('.footer-legal p'), EXPECT.footerLegal);
eq('footer copyright', await T1('.footer-mark'), EXPECT.footerCopy);
eq('footer company', await T1('.footer-company'), EXPECT.footerCompany);

/* the phone */
eq('transcript speakers', (await T('.ph-who')).join('|'), EXPECT.transcript.map(t => t[0]).join('|'));
eq('transcript bubbles', (await T('.ph-bubble')).join('|'), EXPECT.transcript.map(t => t[1]).join('|'));
ok('legal disclosure is the FIRST thing the agent says',
   norm(await T1('.ph-bubble')) === norm(EXPECT.transcript[0][1]) && /veštačka inteligencija/.test(await T1('.ph-bubble')));
for (const p of EXPECT.phone) ok(`phone UI string present: "${p}"`, (await page.evaluate('document.querySelector("#hero").textContent')).includes(p));

/* meta + language */
const meta = await page.evaluate(`({
  lang: document.documentElement.lang,
  title: document.title,
  desc: (document.querySelector('meta[name=description]')||{}).content,
  ogT: (document.querySelector('meta[property="og:title"]')||{}).content,
  ogD: (document.querySelector('meta[property="og:description"]')||{}).content,
  ogType: (document.querySelector('meta[property="og:type"]')||{}).content,
  ogLoc: (document.querySelector('meta[property="og:locale"]')||{}).content,
  charset: (document.querySelector('meta[charset]')||{}).getAttribute ? document.querySelector('meta[charset]').getAttribute('charset') : '',
  viewport: (document.querySelector('meta[name=viewport]')||{}).content,
  icon: (document.querySelector('link[rel~="icon"]')||{}).href || '',
  touch: (document.querySelector('link[rel="apple-touch-icon"]')||{}).getAttribute ? document.querySelector('link[rel="apple-touch-icon"]').getAttribute('href') : '',
  canonical: (document.querySelector('link[rel="canonical"]')||{}).href || '',
  ogUrl: (document.querySelector('meta[property="og:url"]')||{}).content,
  ogImage: (document.querySelector('meta[property="og:image"]')||{}).content,
  ogImageType: (document.querySelector('meta[property="og:image:type"]')||{}).content,
  ogImageW: (document.querySelector('meta[property="og:image:width"]')||{}).content,
  ogImageH: (document.querySelector('meta[property="og:image:height"]')||{}).content,
  ogImageAlt: (document.querySelector('meta[property="og:image:alt"]')||{}).content,
  twitter: (document.querySelector('meta[name="twitter:card"]')||{}).content,
  robots: (document.querySelector('meta[name="robots"]')||{}).content
})`);
/* the head's assets: the two files the head names must exist at the sizes it declares */
const png = f => { try { const d = fs.readFileSync(path.join(ROOT, f)); return d.slice(1, 4).toString() === 'PNG' ? [d.readUInt32BE(16), d.readUInt32BE(20)] : null; } catch (e) { return null; } };
ok('a favicon is declared inline — an SVG data URI, no request', /^data:image\/svg\+xml/.test(meta.icon), meta.icon.slice(0, 40));
ok('apple-touch-icon.png is referenced relatively and exists at 180×180', meta.touch === 'apple-touch-icon.png' && JSON.stringify(png('apple-touch-icon.png')) === '[180,180]', JSON.stringify({ href: meta.touch, size: png('apple-touch-icon.png') }));
ok('canonical and og:url name the production origin', meta.canonical === 'https://glasai.online/' && meta.ogUrl === meta.canonical, JSON.stringify({ canonical: meta.canonical, ogUrl: meta.ogUrl }));
ok('og:image is og.png on that origin, declared 1200×630 as PNG, and the file exists at that size', meta.ogImage === 'https://glasai.online/og.png' && meta.ogImageType === 'image/png' && meta.ogImageW === '1200' && meta.ogImageH === '630' && JSON.stringify(png('og.png')) === '[1200,630]', JSON.stringify({ image: meta.ogImage, size: png('og.png') }));
ok('og:image:alt is the title — the client\'s H1, nothing composed', meta.ogImageAlt === 'GLAS AI — ' + EXPECT.h1, meta.ogImageAlt);
ok('twitter:card = summary_large_image; robots allows the large preview', meta.twitter === 'summary_large_image' && /max-image-preview:large/.test(meta.robots || ''), JSON.stringify({ twitter: meta.twitter, robots: meta.robots }));
ok('lang="sr-Latn"', meta.lang === 'sr-Latn', meta.lang);
ok('charset utf-8', (meta.charset || '').toLowerCase() === 'utf-8', meta.charset);
ok('viewport has viewport-fit=cover', /viewport-fit=cover/.test(meta.viewport || ''), meta.viewport);
ok('og:type = website', meta.ogType === 'website');
ok('og:locale = sr_RS', meta.ogLoc === 'sr_RS');
eq('meta description is the §8 hero sub, verbatim', meta.desc, EXPECT.heroSub);
eq('og:description is the §8 hero sub, verbatim', meta.ogD, EXPECT.heroSub);
ok('title is brand + the §8 H1, verbatim', meta.title === 'GLAS AI — ' + EXPECT.h1, meta.title);
ok('og:title matches title', meta.ogT === meta.title);

/* no Cyrillic anywhere in visible text */
const bodyText = await page.evaluate('document.body.innerText');
ok('no Cyrillic in visible copy', !/[Ѐ-ӿ]/.test(bodyText));

/* claims audit: nothing may imply the caller is deceived */
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const DECEPTION = [
  /ne\s+prime(ć|c)uj/i, /ne\s+primet/i, /ne\s+zna(ju)?\s+da\s+je\s+(ve(š|s)ta(č|c)k|AI|robot)/i,
  /misle\s+da\s+(je|razgovaraju)/i, /ne\s+razlikuj/i, /nikad(a)?\s+ne\s+sazna/i,
  /kao\s+da\s+je\s+(pravi\s+)?(č|c)ovek/i, /indistinguishable/i, /nobody\s+notices/i, /ne\s+mo(ž|z)ete\s+da\s+razlikuje/i
];
const hits = DECEPTION.filter(re => re.test(html)).map(String);
ok('no claim implies callers are deceived', hits.length === 0, hits.join(' '));
ok('the AI disclosure is stated in the FAQ', /Da, na po(č|c)etku svakog poziva\. To je na(š|s)e pravilo/.test(html));
ok('no claim that the law requires the announcement — in Serbia it does not yet', !/zakonska (obaveza|najava)|Uskla(đ|dj)en sa zakonom/i.test(html));
ok('nothing says a plan is the most popular before there are customers to make it so', !/Najpopularniji/i.test(html));
ok('the AI disclosure is stated in the footer', /Agent na po(č|c)etku svakog poziva najavljuje da je ve(š|s)ta(č|c)ka inteligencija\./.test(html));
ok('talk: the state labels exist only in the script, verbatim', /"Povezujem…"/.test(html) && /"Slušam"/.test(html));
ok('talk: no SMS anywhere in the file — markup, comments, meta, script', !/sms/i.test(html));
ok('talk: the start label exists once in the script, verbatim — one constant, two call sites', (html.match(/"Razgovarajte sa agentom"/g) || []).length === 1);
/* Keep the audited release and SRI requirements aligned with the fixture versions. */
ok('talk: the widget keeps its public agent and uses the audited release with SRI',
  /<elevenlabs-convai agent-id="agent_5701m14n57q9e25ryes2tg8tdjhd"><\/elevenlabs-convai>/.test(html) &&
  /<script src="https:\/\/unpkg\.com\/@elevenlabs\/convai-widget-embed@0\.19\.0" integrity="sha384-[A-Za-z0-9+/=]+" crossorigin="anonymous" async type="text\/javascript"><\/script>/.test(html));
ok('talk: the ending, stop and thinking words exist only in the script, verbatim', /"Završavam…"/.test(html) && /"Prekinite demo"/.test(html) && /"Razmišljam…"/.test(html));
ok('the AI disclosure is the first line of the transcript', /Ja sam ve(š|s)ta(č|c)ka inteligencija, poziv se snima/.test(html));
ok('a human is always reachable — stated in copy', /Dovoljno je re(ć|c)i „operater” i poziv ide na va(š|s) broj\./.test(html));

/* aria-label / title / alt must not contain generated Serbian beyond the declared set */
const ARIA = await page.evaluate(`Array.from(document.querySelectorAll('[aria-label],[title],[alt]')).map(e => e.getAttribute('aria-label') || e.getAttribute('title') || e.getAttribute('alt'))`);
/* the names present on the idle page; the demo's runtime names („Slušam — Prekinite demo”, „Razmišljam… — Prekinite demo”) are asserted in audit.js's live rounds, which this scan cannot reach */
const ALLOWED_ARIA = new Set(['GLAS AI', 'Meni', 'Prekinite demo', 'Slušam — Prekinite demo', 'Razmišljam… — Prekinite demo', 'Uslovi korišćenja']);
const strayAria = ARIA.filter(a => a && !ALLOWED_ARIA.has(a.trim()));
ok('no generated Serbian in aria-label / title / alt', strayAria.length === 0, JSON.stringify(strayAria));

/* every string that is NOT in §8 must be one of the declared exceptions */
const DECLARED_EXTRA = ['Preskoči na sadržaj', 'Meni', 'Snimak uskoro', 'Zaustavite', '21.40', '+381 6• ••• ••••', '00:20', '00:40', 'Agent', 'Pozivalac',
  /* the note for the wait, and what the microphone is for — under the demo control */
  'Veza se uspostavlja — obično traje nekoliko sekundi. Ako pregledač zatraži pristup mikrofonu, dozvolite ga.', 'Mikrofon se koristi samo tokom demo razgovora, koji obrađuje servis ElevenLabs.',
  /* the live demo's own words, written once its copy was delegated: a stop name, an ending, a clock label, a failed attempt, a new-window hint */
  'Prekinite demo', 'Razmišljam…', 'Završavam…', 'Preostalo', 'Povezivanje nije uspelo — pokušajte ponovo.', '(otvara se u novom prozoru)',
  /* the microphone's three notices — the one place a visitor can act on a failed attempt */
  'Mikrofon je blokiran u pregledaču — dozvolite ga za ovu stranicu i pokušajte ponovo.', 'Nije pronađen mikrofon.', 'Mikrofon je zauzet ili nedostupan — pokušajte ponovo.',
  /* the terms panel's two answers, handed back to the widget's own sheet; the panel's name and what the live region says when it opens */
  'Prihvatam', 'Odustani', 'Uslovi korišćenja', 'Uslovi korišćenja: pročitajte ih i pritisnite „Prihvatam”.',
  /* the notice for a failure only the owner can mend: no retry, the address instead */
  'Demo trenutno nije dostupan — zakažite razgovor.',
  /* the player's own name, once a recording exists: it plays the agent — „Poslušajte demo” is the hero link that scrolls here */
  'Poslušajte agenta',
  /* the contact section, written for the client's address: an eyebrow, a heading, the address, a button and what it says once pressed */
  'KONTAKT', 'Pišite nam.', 'support@glasai.online', 'Kopirajte adresu', 'Kopirano', 'Adresa je kopirana.',
  /* the form beside it: its labels, its button, where what is typed goes, and what it says while sending, once sent, and when it could not send */
  'Firma ili ordinacija', 'Mejl adresa', 'Telefon (nije obavezno)', 'Zatražite probu',
  'Odgovaramo u roku od jednog radnog dana. Podatke koristimo samo da vam odgovorimo na ovaj upit, a do nas ih prenosi servis Web3Forms.',
  'Šaljemo…', 'Hvala, upit je stigao. Javljamo se u roku od jednog radnog dana.', 'Slanje nije uspelo. Pišite nam na support@glasai.online.'];
ok('every declared extra still exists in the file — the list is a record, not a wish',
   DECLARED_EXTRA.every(x => !/[A-Za-zčćšžđ]/.test(x) || html.includes(x)),
   DECLARED_EXTRA.filter(x => /[A-Za-zčćšžđ]/.test(x) && !html.includes(x)).join(' · '));
console.log(`\n  \x1b[2mDeclared non-§8 UI strings (a11y names the brief does not supply): ${DECLARED_EXTRA.filter(x => /[a-zA-Zčćšžđ]/.test(x)).join(', ')}\x1b[0m`);

console.log(`\n${'─'.repeat(72)}\n  ${checks - fails}/${checks} content checks passed${fails ? `   \x1b[31m${fails} FAILING\x1b[0m` : '   \x1b[32mall green\x1b[0m'}\n${'─'.repeat(72)}\n`);
await b.close(); srv.close();
process.exit(fails ? 1 : 0);
