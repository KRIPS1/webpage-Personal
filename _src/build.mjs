// Static site generator for aswin.live. No dependencies: `node _src/build.mjs`.
// Writes HTML into the repo root, which GitHub Pages serves as-is.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, waLink, mailLink } from './config.mjs';
import { SERVICES, commonModels } from './content-services.mjs';
import { CASES } from './content-cases.mjs';
import { ARTICLES, ELSEWHERE } from './content-articles.mjs';

const SRC = dirname(fileURLToPath(import.meta.url));
const OUT = join(SRC, '..');
const CSS = readFileSync(join(SRC, 'site.css'), 'utf8').replace(/\s*\n\s*/g, '\n');
const legacy = JSON.parse(readFileSync(join(SRC, 'legacy-data.json'), 'utf8'));

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (p) => SITE.url + p;
const hasMl = (s) => /[\u0D00-\u0D7F]/.test(s || '');
const ml = (s) => (hasMl(s) ? `<span lang="ml">${esc(s)}</span>` : esc(s));
const fmtDate = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

// ── Structured data ─────────────────────────────────────────────────────────
const PERSON_ID = abs('/#person');
const BIZ_ID = abs('/#business');
const GCC = ['United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Oman', 'Kuwait', 'Bahrain'];
const areaServed = [
  ...GCC.map((name) => ({ '@type': 'Country', name })),
  { '@type': 'AdministrativeArea', name: 'Kerala, India' },
];
const contactPoint = {
  '@type': 'ContactPoint',
  contactType: 'sales enquiries',
  telephone: SITE.phoneDisplay,
  url: waLink('Hi Aswin, I found you through your website.'),
  availableLanguage: ['English', 'Malayalam'],
  ...(SITE.email ? { email: SITE.email } : {}),
};
const personLD = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: SITE.name,
  alternateName: SITE.altNames,
  jobTitle: 'Sales, Growth and Business Consultant',
  description: 'Sales, growth and business consultant based in Ernakulam, Kerala, working with founders and leadership teams in the UAE, the wider GCC and Kerala. Manages a ₹100 Cr+ annual P&L at a consumer EdTech company, overseeing digital funnels and sales teams.',
  url: abs('/about/'),
  image: abs(SITE.photo),
  telephone: SITE.phoneDisplay,
  ...(SITE.email ? { email: SITE.email } : {}),
  address: { '@type': 'PostalAddress', addressLocality: SITE.locality, addressRegion: SITE.region, addressCountry: SITE.country },
  sameAs: [SITE.linkedin],
  knowsAbout: ['Sales systems', 'Sales team management', 'Sales funnels', 'Growth strategy', 'Go-to-market strategy', 'Unit economics', 'P&L management', 'Pricing', 'Market entry', 'Business process automation', 'AI workflow automation'],
  knowsLanguage: ['English', 'Malayalam'],
  alumniOf: [
    { '@type': 'CollegeOrUniversity', name: 'University of Calicut' },
    { '@type': 'CollegeOrUniversity', name: 'Indian Institute of Management Visakhapatnam' },
  ],
};
const bizLD = {
  '@type': 'ProfessionalService',
  '@id': BIZ_ID,
  name: 'Aswin K. R. — Sales, Growth & Business Consulting',
  description: 'Operator-led sales, growth and business consulting for founders, startup owners and leadership teams in the UAE, the wider GCC and Kerala.',
  url: abs('/'),
  image: abs(SITE.photo),
  telephone: SITE.phoneDisplay,
  ...(SITE.email ? { email: SITE.email } : {}),
  address: { '@type': 'PostalAddress', addressLocality: SITE.locality, addressRegion: SITE.region, addressCountry: SITE.country },
  areaServed,
  founder: { '@id': PERSON_ID },
  contactPoint,
  sameAs: [SITE.linkedin],
  knowsLanguage: ['English', 'Malayalam'],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Consulting services',
    itemListElement: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@id': abs(`/services/${s.slug}/#service`) } })),
  },
};
const serviceLD = (s) => ({
  '@type': 'Service',
  '@id': abs(`/services/${s.slug}/#service`),
  name: s.nav,
  serviceType: s.serviceType,
  description: s.description,
  url: abs(`/services/${s.slug}/`),
  provider: { '@id': BIZ_ID },
  areaServed,
});
const crumbsLD = (crumbs) => ({
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
});

// ── Shared fragments ────────────────────────────────────────────────────────
const WA_ICON = `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>`;

function waBtn(msg, label = 'WhatsApp me', cls = 'btn btn-wa', ctx = '') {
  return `<a class="${cls}" href="${esc(waLink(msg))}" target="_blank" rel="noopener" data-track="whatsapp_click" data-ctx="${esc(ctx)}">${WA_ICON}<span>${label}</span></a>`;
}
function emailBits(subject, ctx = '') {
  if (!SITE.email) return '';
  return `<a class="btn btn-ghost" href="${esc(mailLink(subject))}" data-track="email_click" data-ctx="${esc(ctx)}">Email me</a>`;
}
function emailVisible(ctx = '') {
  if (!SITE.email) return '';
  return `<p class="email-line">Email: <span class="email-addr">${esc(SITE.email)}</span> <button type="button" class="copy" data-copy="${esc(SITE.email)}" data-track="email_copy" data-ctx="${esc(ctx)}">Copy</button><span class="copied" role="status" aria-live="polite"></span></p>`;
}
function ctaBlock({ heading, text, wa, subject, ctx, secondary }) {
  return `<section class="cta-block" aria-labelledby="cta-${ctx}">
  <h2 id="cta-${ctx}">${heading}</h2>
  <p>${text}</p>
  <div class="actions">${waBtn(wa, 'WhatsApp me', 'btn btn-wa', ctx)}${emailBits(subject, ctx)}${secondary || ''}</div>
  <p class="small">${esc(SITE.phoneDisplay)} · I usually reply ${SITE.replyTime}.</p>
  ${emailVisible(ctx)}
</section>`;
}

const NAV = [
  ['Services', '/services/'],
  ['UAE & GCC', '/uae-gcc/'],
  ['Kerala', '/kerala/'],
  ['Case studies', '/case-studies/'],
  ['Insights', '/insights/'],
  ['About', '/about/'],
  ['Contact', '/contact/'],
];

function header(path, wa) {
  const links = NAV.map(([n, p]) => `<a href="${p}"${path.startsWith(p) ? ' aria-current="page"' : ''}>${n}</a>`).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap hdr">
    <a class="brand" href="/" aria-label="Aswin K. R., home"><span class="brand-name">Aswin K. R.</span><span class="brand-role">Sales · Growth · Business</span></a>
    <nav class="nav-desktop" aria-label="Main">${links}</nav>
    <div class="hdr-actions">
      ${waBtn(wa, 'WhatsApp me', 'btn btn-wa btn-sm hdr-wa', 'header')}
      <details class="nav-mobile"><summary>Menu</summary><nav aria-label="Main (mobile)">${links}</nav></details>
    </div>
  </div>
</header>`;
}

function crumbsHtml(crumbs) {
  if (crumbs.length < 2) return '';
  return `<nav class="crumbs wrap" aria-label="Breadcrumb"><ol>${crumbs
    .map(([n, p], i) => (i === crumbs.length - 1 ? `<li aria-current="page">${esc(n)}</li>` : `<li><a href="${p}">${esc(n)}</a></li>`))
    .join('')}</ol></nav>`;
}

function footer(wa) {
  return `<footer class="site-footer">
  <div class="wrap foot">
    <div>
      <p class="foot-name">Aswin K. R.</p>
      <p>Sales, growth and business consultant based in Ernakulam, Kerala. Working with founders and leadership teams in the UAE, the wider GCC and Kerala.</p>
      <p><a href="${esc(waLink(wa))}" target="_blank" rel="noopener" data-track="whatsapp_click" data-ctx="footer">WhatsApp ${esc(SITE.phoneDisplay)}</a>${SITE.email ? ` · <a href="${esc(mailLink('Enquiry from aswin.live'))}" data-track="email_click" data-ctx="footer">${esc(SITE.email)}</a>` : ''}</p>
      <p><a href="${SITE.linkedin}" rel="me noopener" target="_blank">LinkedIn</a></p>
    </div>
    <div>
      <p class="foot-h">Services</p>
      <ul>${SERVICES.map((s) => `<li><a href="/services/${s.slug}/">${s.nav}</a></li>`).join('')}</ul>
    </div>
    <div>
      <p class="foot-h">More</p>
      <ul>
        <li><a href="/uae-gcc/">UAE &amp; GCC</a></li><li><a href="/kerala/">Kerala</a></li>
        <li><a href="/case-studies/">Case studies</a></li><li><a href="/insights/">Insights</a></li>
        <li><a href="/about/">About</a></li><li><a href="/reading/">Reading &amp; side projects</a></li>
        <li><a href="/privacy/">Privacy</a></li>
      </ul>
    </div>
  </div>
  <p class="wrap legal">© 2026 Aswin K. R.</p>
</footer>`;
}

const SCRIPT = `<script>
(function(){
  function track(name, el){
    var p={page:location.pathname, ctx:el.getAttribute('data-ctx')||''};
    try{
      if(window.plausible) window.plausible(name,{props:p});
      if(window.goatcounter&&window.goatcounter.count) window.goatcounter.count({path:name+':'+p.page,title:name,event:true});
      if(window.gtag) window.gtag('event',name,p);
    }catch(e){}
  }
  document.addEventListener('click',function(e){
    var el=e.target.closest('[data-track]'); if(!el) return;
    var name=el.getAttribute('data-track');
    if(name==='email_copy'){
      var v=el.getAttribute('data-copy'), out=el.parentNode.querySelector('.copied');
      function done(ok){ if(out){ out.textContent= ok?'Copied':'Press Ctrl+C to copy'; setTimeout(function(){out.textContent='';},2500);} }
      if(navigator.clipboard&&window.isSecureContext){ navigator.clipboard.writeText(v).then(function(){done(true)},function(){done(false)}); }
      else { var t=document.createElement('textarea'); t.value=v; document.body.appendChild(t); t.select(); var ok=false; try{ok=document.execCommand('copy')}catch(x){} t.remove(); done(ok); }
    }
    track(name, el);
  });
})();
</script>`;

function analyticsTag() {
  const a = SITE.analytics;
  if (!a) return '';
  if (a.provider === 'goatcounter') return `<script data-goatcounter="https://${esc(a.code)}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`;
  if (a.provider === 'plausible') return `<script defer data-domain="${esc(a.domain)}" src="https://plausible.io/js/script.js"></script>`;
  return '';
}

// ── Page shell ──────────────────────────────────────────────────────────────
const pages = [];
function page(p) { pages.push(p); }

function render(p) {
  const ogImage = abs(`/assets/og/${p.og || 'default'}.jpg`);
  const ld = { '@context': 'https://schema.org', '@graph': [personLD, bizLD, ...(p.crumbs && p.crumbs.length > 1 ? [crumbsLD(p.crumbs)] : []), ...(p.ld || [])] };
  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${abs(p.path)}">`}
<meta name="author" content="Aswin K. R.">
<meta property="og:type" content="${p.ogType || 'website'}">
<meta property="og:site_name" content="Aswin K. R.">
<meta property="og:title" content="${esc(p.ogTitle || p.h1 || p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:url" content="${abs(p.path)}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f4efe4">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossorigin>
${p.preloadImg ? `<link rel="preload" as="image" href="/assets/img/aswin-kr-480.jpg" imagesrcset="/assets/img/aswin-kr-480.jpg 480w, /assets/img/aswin-kr-800.jpg 800w" imagesizes="(max-width: 760px) 160px, 400px" fetchpriority="high">` : ''}
<style>${CSS}</style>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
${analyticsTag()}
</head>
<body class="${p.bodyClass || ''}">
${header(p.path, p.wa)}
${p.crumbs ? crumbsHtml(p.crumbs) : ''}
<main id="main">
${p.body}
</main>
${footer(p.wa)}
<div class="sticky-wa">${waBtn(p.wa, 'WhatsApp me', 'btn btn-wa btn-block', 'sticky')}</div>
${SCRIPT}
${p.extraScript || ''}
</body>
</html>
`;
}

// ── Reusable sections ───────────────────────────────────────────────────────
const proofStrip = `<ul class="ledger" aria-label="Track record">
  <li><span class="num">₹100 Cr+</span><span class="lbl">annual P&amp;L I manage at a consumer EdTech company</span></li>
  <li><span class="num">8+ yrs</span><span class="lbl">scaling that company from an early stage</span></li>
  <li><span class="num">15M+</span><span class="lbl">learners on the platform</span></li>
  <li><span class="num">130+</span><span class="lbl">people led across a tribe–squad organisation</span></li>
</ul>`;

function caseCard(c, headingLevel = 3) {
  const h = `h${headingLevel}`;
  return `<article class="case" id="${c.id}">
  <${h}>${esc(c.title)}</${h}>
  <p class="case-ctx">${esc(c.context)}</p>
  <dl>
    <dt>Problem</dt><dd>${esc(c.problem)}</dd>
    <dt>What I did</dt><dd>${esc(c.did)}</dd>
    <dt>Result</dt><dd>${esc(c.result)}</dd>
    <dt>My role</dt><dd>${esc(c.role)}</dd>
  </dl>
</article>`;
}

function serviceCards(list = SERVICES) {
  return `<div class="cards">${list
    .map((s) => `<a class="card" href="/services/${s.slug}/"><h3>${s.nav}${s.supporting ? ' <span class="pill">Supporting</span>' : ''}</h3><p>${s.summary}</p><span class="more">How it works <span aria-hidden="true">→</span></span></a>`)
    .join('')}</div>`;
}

const methodSteps = `<ol class="steps">
  <li><h3>Define the real problem</h3><p>Turn “sales are slow” into one measurable problem, with a number and an owner.</p></li>
  <li><h3>Break it down</h3><p>Build an issue tree, so no cause is missed and none is counted twice.</p></li>
  <li><h3>Prioritise and test</h3><p>Focus on the few branches with the most impact, and check each against data and real conversations.</p></li>
  <li><h3>Fix it with your team</h3><p>Leave with decisions, owners and a working process, not a slide deck.</p></li>
</ol>`;

// ── Home ────────────────────────────────────────────────────────────────────
page({
  path: '/',
  og: 'home',
  title: 'Aswin K. R. — Sales & Growth Consultant, UAE & Kerala',
  description: 'Sales inconsistent and growth getting expensive? Operator-led sales, growth and P&L consulting for founders and leadership teams in the UAE, GCC and Kerala.',
  h1: 'When sales are inconsistent and growth is expensive',
  ogTitle: 'Sales, growth and business consulting for founders in the UAE, GCC and Kerala',
  wa: 'Hi Aswin, I found you through your website and would like to talk about my business.',
  preloadImg: true,
  bodyClass: 'home',
  ld: [{ '@type': 'WebSite', '@id': abs('/#website'), url: abs('/'), name: 'Aswin K. R.', inLanguage: 'en-IN', publisher: { '@id': PERSON_ID } }],
  extraScript: `<script>(function(){var m={'#mentoring':'/services/','#cases':'/case-studies/','#writing':'/insights/','#library':'/reading/','#about':'/about/','#home':'/'};var t=m[location.hash];if(t&&t!=='/')location.replace(t);})();</script>`,
  body: `
<section class="hero wrap">
  <div class="hero-text">
    <p class="eyebrow">Sales, growth &amp; business consultant · UAE, GCC &amp; Kerala</p>
    <h1>When sales are inconsistent and growth is expensive, <em>I find the real problem</em> and help your team fix it.</h1>
    <p class="hero-sub">I’m Aswin K. R., an operator, not a slide-deck consultant. I manage a ₹100 Cr+ annual P&amp;L at a consumer EdTech company, overseeing digital funnels and sales teams. I bring the same methods to founders and leadership teams in the UAE, the wider GCC and Kerala.</p>
    <div class="actions">${waBtn('Hi Aswin, I found you through your website and would like to talk about my business.', 'WhatsApp me', 'btn btn-wa btn-lg', 'hero')}${emailBits('Consulting enquiry from aswin.live', 'hero')}<a class="btn btn-ghost" href="/services/">See services</a></div>
    <p class="small">${esc(SITE.phoneDisplay)} · I usually reply ${SITE.replyTime}.</p>
  </div>
  <figure class="hero-photo">
    <img src="/assets/img/aswin-kr-480.jpg" srcset="/assets/img/aswin-kr-480.jpg 480w, /assets/img/aswin-kr-800.jpg 800w" sizes="(max-width: 760px) 160px, 400px" width="480" height="640" alt="Aswin K. R., sales, growth and business consultant, in Ernakulam, Kerala" fetchpriority="high" decoding="async">
  </figure>
</section>

<section class="wrap band">${proofStrip}</section>

<section class="wrap section" id="services" aria-labelledby="h-services">
  <p class="kicker">01 · What I help with</p>
  <h2 id="h-services">Which problem are you trying to fix?</h2>
  <p class="intro">Most founders come to me with one of four problems. Each has its own page: who it’s for, how the work runs, and what you get.</p>
  ${serviceCards()}
</section>

<section class="wrap section split" aria-labelledby="h-who">
  <div>
    <p class="kicker">02 · Who I work with</p>
    <h2 id="h-who">Founders with real demand and a sales engine that doesn’t keep up</h2>
    <p>I work best with founders, startup owners and leadership teams who already have paying customers and a steady flow of leads, but whose sales still run through the founder, whose funnel leaks, or whose growth costs more each month.</p>
    <ul class="ticks">
      <li>B2C, D2C and short-cycle B2B businesses</li>
      <li>Teams that sell through WhatsApp, calls, inside sales or partners</li>
      <li>Founders who want to be challenged with numbers, not reassured</li>
    </ul>
  </div>
  <div class="regions">
    <a class="region" href="/uae-gcc/"><span class="region-k">UAE &amp; GCC</span><span>Remote work across the Gulf working day. What changes when you sell in the Gulf.</span><span class="more">UAE &amp; GCC page <span aria-hidden="true">→</span></span></a>
    <a class="region" href="/kerala/"><span class="region-k">Kerala</span><span>Based in Ernakulam. In-person in Kochi, in English or Malayalam.</span><span class="more">Kerala page <span aria-hidden="true">→</span></span></a>
  </div>
</section>

<section class="wrap section" aria-labelledby="h-how">
  <p class="kicker">03 · How I work</p>
  <h2 id="h-how">How does a consulting engagement work?</h2>
  <p class="intro">I use the same structured problem-solving I use inside a scaling company. Every step produces something you can use.</p>
  ${methodSteps}
  <div class="models-wrap">${commonModels}</div>
</section>

<section class="wrap section" aria-labelledby="h-proof">
  <p class="kicker">04 · Proof</p>
  <h2 id="h-proof">Work I’ve done as an operator</h2>
  <p class="intro">From my operating work at a consumer EdTech company. Confidential figures are withheld.</p>
  <div class="case-grid">${CASES.slice(0, 3).map((c) => caseCard(c)).join('')}</div>
  <p><a class="link-more" href="/case-studies/">All case studies <span aria-hidden="true">→</span></a></p>
</section>

<section class="wrap section" aria-labelledby="h-ventures">
  <p class="kicker">05 · Built, not just advised</p>
  <h2 id="h-ventures">Businesses I’ve started</h2>
  <ul class="ventures">
    <li><strong>Bhoomi’s Spice Garden</strong>, founder. A D2C spice brand sourcing directly from farmers in Wayanad.</li>
    <li><strong>BookMyWish</strong>, founder. An online platform for booking temple rituals and darshan, built on direct temple partnerships.</li>
    <li><strong>Insight Learning Habitat</strong>, co-founder. A bookshop-café and thinking space in Ernakulam.</li>
  </ul>
</section>

<div class="wrap">${ctaBlock({ heading: 'What’s stuck in your business right now?', text: 'Send me two or three lines on WhatsApp: what you sell, where you are, and the problem. If I can help, I’ll tell you how. If I can’t, I’ll say so.', wa: 'Hi Aswin, I found you through your website. Here is what is stuck in my business:', subject: 'Consulting enquiry from aswin.live', ctx: 'home-bottom' })}</div>
`,
});

// ── Services hub + service pages ────────────────────────────────────────────
page({
  path: '/services/',
  og: 'services',
  title: 'Consulting Services: Sales, Growth & P&L | Aswin K. R.',
  description: 'Four ways I help founders and leadership teams: sales systems, growth and funnels, business and P&L consulting, and AI workflow automation.',
  h1: 'Consulting services',
  wa: 'Hi Aswin, I looked at your services and would like to talk about my business.',
  crumbs: [['Home', '/'], ['Services', '/services/']],
  body: `
<section class="wrap page-head">
  <h1>Consulting services</h1>
  <p class="lede">I help founders and leadership teams with three connected problems: sales that depend on the founder, growth that keeps getting more expensive, and a P&amp;L that doesn’t show where money is made. AI workflow automation supports all three.</p>
</section>
<section class="wrap section">${serviceCards()}</section>
<section class="wrap section"><h2>How engagements work</h2>${commonModels}</section>
<div class="wrap">${ctaBlock({ heading: 'Not sure which one fits?', text: 'Describe the problem in a few lines on WhatsApp and I’ll tell you where I’d start.', wa: 'Hi Aswin, I’m not sure which service fits. Here is my problem:', subject: 'Which service fits?', ctx: 'services' })}</div>`,
});

for (const s of SERVICES) {
  const path = `/services/${s.slug}/`;
  const caseList = CASES.filter((c) => s.cases.includes(c.id));
  const related = SERVICES.filter((x) => x.slug !== s.slug);
  const article = ARTICLES.find((a) => a.service === s.slug);
  page({
    path, og: s.slug, title: s.title, description: s.description, h1: s.h1, wa: s.wa,
    crumbs: [['Home', '/'], ['Services', '/services/'], [s.nav, path]],
    ld: [serviceLD(s), { '@type': 'FAQPage', mainEntity: s.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
    body: `
<section class="wrap page-head">
  <p class="eyebrow">${s.nav}${s.supporting ? ' · supporting service' : ''}</p>
  <h1>${s.h1}</h1>
  <p class="lede">${s.lead}</p>
  <div class="actions">${waBtn(s.wa, 'WhatsApp me', 'btn btn-wa btn-lg', s.slug + '-top')}${emailBits(`${s.nav} enquiry`, s.slug + '-top')}</div>
</section>

<section class="wrap section split">
  <div>
    <h2>Does this sound familiar?</h2>
    <ul class="ticks warn">${s.signs.map((x) => `<li>${x}</li>`).join('')}</ul>
  </div>
  <div class="fit">
    <h2>Who is this for?</h2>
    <ul class="ticks">${s.forWho.map((x) => `<li>${x}</li>`).join('')}</ul>
    <h3>Who is it not for?</h3>
    <ul class="crosses">${s.notFor.map((x) => `<li>${x}</li>`).join('')}</ul>
  </div>
</section>

<section class="wrap section">
  <h2>How does the work run?</h2>
  <ol class="steps">${s.process.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
</section>

<section class="wrap section split">
  <div>
    <h2>What do you get?</h2>
    <ul class="ticks">${s.deliverables.map((x) => `<li>${x}</li>`).join('')}</ul>
  </div>
  <div>
    <h2>How long does it take?</h2>
    ${commonModels}
  </div>
</section>

<section class="wrap section">
  <h2>Why trust me with this?</h2>
  <ul class="proof-list">${s.proof.map((x) => `<li>${x}</li>`).join('')}</ul>
  ${caseList.length ? `<div class="case-grid two">${caseList.map((c) => caseCard(c)).join('')}</div><p><a class="link-more" href="/case-studies/">All case studies <span aria-hidden="true">→</span></a></p>` : ''}
</section>

<section class="wrap section faq">
  <h2>Questions founders ask</h2>
  ${s.faqs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
</section>

${article ? `<section class="wrap section"><h2>Read first</h2><p><a class="link-more" href="/insights/${article.slug}/">${article.title} <span aria-hidden="true">→</span></a></p></section>` : ''}

<div class="wrap">${ctaBlock({ heading: 'Talk it through', text: 'Send me a short note on WhatsApp: what you sell, where you are, and what isn’t working. I’ll reply with whether and how I can help.', wa: s.wa, subject: `${s.nav} enquiry`, ctx: s.slug + '-bottom' })}</div>

<section class="wrap section related"><h2>Related services</h2>${serviceCards(related)}</section>`,
  });
}

// ── Regions ─────────────────────────────────────────────────────────────────
page({
  path: '/uae-gcc/',
  og: 'uae-gcc',
  title: 'Sales & Growth Consultant in the UAE and GCC | Aswin K. R.',
  description: 'Sales systems, funnels and P&L consulting for founders and leadership teams in the UAE, Saudi Arabia, Qatar and the wider GCC. Remote, in the Gulf working day.',
  h1: 'Sales and growth consulting for founders in the UAE and GCC',
  wa: 'Hi Aswin, I’m based in the UAE/GCC and found your UAE & GCC page. I’d like to talk about our sales and growth.',
  crumbs: [['Home', '/'], ['UAE & GCC', '/uae-gcc/']],
  ld: [{ '@type': 'Service', name: 'Sales and growth consulting in the UAE and GCC', serviceType: 'Sales, growth and business consulting', provider: { '@id': BIZ_ID }, areaServed: areaServed.slice(0, 6), url: abs('/uae-gcc/') }],
  body: `
<section class="wrap page-head">
  <p class="eyebrow">UAE · Saudi Arabia · Qatar · Oman · Kuwait · Bahrain</p>
  <h1>Sales and growth consulting for founders in the UAE and GCC</h1>
  <p class="lede">I work with founders and leadership teams in the UAE and across the GCC on sales systems, sales funnels and the P&amp;L behind them. I’m based in Kerala and work remotely, over video calls and WhatsApp, inside the Gulf working day. India is only 1.5 hours ahead of the UAE.</p>
  <div class="actions">${waBtn('Hi Aswin, I’m based in the UAE/GCC and found your UAE & GCC page. I’d like to talk about our sales and growth.', 'WhatsApp me', 'btn btn-wa btn-lg', 'uae-top')}${emailBits('Enquiry from the UAE/GCC', 'uae-top')}</div>
</section>

<section class="wrap section">
  <h2>What’s different about selling in the Gulf?</h2>
  <p class="intro">The fundamentals of a sales system are the same everywhere. These are the conditions I design around for Gulf businesses.</p>
  <div class="cards plain">
    <div class="card"><h3>Multinational sales teams</h3><p>Teams often mix nationalities, languages and selling styles. The process, stage definitions and scripts need to be written down and simple enough for everyone to apply the same way.</p></div>
    <div class="card"><h3>WhatsApp is the sales channel</h3><p>A large share of enquiries arrive and close on WhatsApp. Reply time, follow-up and handover rules on WhatsApp decide conversion as much as the ads do.</p></div>
    <div class="card"><h3>Relationships and response speed</h3><p>Buyers expect fast, personal responses and repeat contact before they commit. The pipeline has to track that follow-up, or deals quietly go cold.</p></div>
    <div class="card"><h3>High fixed costs</h3><p>Salaries, visas and rent make each hire and each month expensive, so unit economics and sales productivity matter from early on.</p></div>
    <div class="card"><h3>Six markets, not one</h3><p>Growth often means moving from one GCC country to the next, each with its own buyers, rules and working week. Market entry needs a structured assessment, not a copy-paste.</p></div>
  </div>
</section>

<section class="wrap section split">
  <div>
    <h2>How do we work together across borders?</h2>
    <ul class="ticks">
      <li><strong>Time zone:</strong> India (IST) is 1.5 hours ahead of the UAE, Oman and the rest of the Gulf on UTC+4, and 2.5 hours ahead of Saudi Arabia, Qatar, Kuwait and Bahrain. Your working day overlaps with mine.</li>
      <li><strong>Working week:</strong> I schedule around yours, whether that’s Monday–Friday in the UAE or Sunday–Thursday in Saudi Arabia.</li>
      <li><strong>Channels:</strong> video calls for working sessions, WhatsApp for day-to-day questions, and shared documents for everything we decide.</li>
      <li><strong>Fees:</strong> agreed per engagement once we’ve scoped the problem.</li>
    </ul>
  </div>
  <div>
    <h2>Relevant experience</h2>
    <ul class="proof-list">
      <li>I built a market-entry assessment of the GCC upskilling market for leadership at a consumer EdTech company.</li>
      <li>I manage a ₹100 Cr+ annual P&amp;L there, overseeing digital funnels and sales teams.</li>
      <li>I’ve worked on WhatsApp-led and inside-sales funnels at consumer scale, on a platform with 15M+ learners.</li>
    </ul>
    <p><a class="link-more" href="/case-studies/#gcc-market-entry">GCC market-entry case study <span aria-hidden="true">→</span></a></p>
  </div>
</section>

<section class="wrap section">
  <h2>What I help Gulf businesses with</h2>
  ${serviceCards()}
</section>

<section class="wrap section faq">
  <h2>Questions from Gulf founders</h2>
  <details><summary>Do you need to be in Dubai to help?</summary><p>No. Most of the work, from reviewing data and sales conversations to running team sessions, happens remotely. The time difference is small enough for live working sessions every day.</p></details>
  <details><summary>Do you work with Indian businesses expanding into the GCC?</summary><p>Yes. I help with the market-entry assessment, and with designing the sales and funnel setup for the new market.</p></details>
  <details><summary>Can you work with our Arabic-speaking sales team?</summary><p>I work in English. Your sales team can sell in any language; the process, numbers and reviews we build are language-independent.</p></details>
</section>

<div class="wrap">${ctaBlock({ heading: 'Selling in the Gulf and stuck?', text: 'Send me a short WhatsApp message: your country, what you sell, and what isn’t working.', wa: 'Hi Aswin, I’m based in the UAE/GCC and found your UAE & GCC page. Here is what is stuck:', subject: 'Enquiry from the UAE/GCC', ctx: 'uae-bottom' })}</div>`,
});

page({
  path: '/kerala/',
  og: 'kerala',
  title: 'Sales & Growth Consultant in Kerala (Kochi) | Aswin K. R.',
  description: 'Sales, growth and P&L consulting for founders and business owners in Kerala. Based in Ernakulam, meeting in person in Kochi, working in English or Malayalam.',
  h1: 'Sales and growth consulting for founders in Kerala',
  wa: 'Hi Aswin, I’m in Kerala and found your Kerala page. I’d like to talk about our sales and growth.',
  crumbs: [['Home', '/'], ['Kerala', '/kerala/']],
  ld: [{ '@type': 'Service', name: 'Sales and growth consulting in Kerala', serviceType: 'Sales, growth and business consulting', provider: { '@id': BIZ_ID }, areaServed: { '@type': 'AdministrativeArea', name: 'Kerala, India' }, url: abs('/kerala/') }],
  body: `
<section class="wrap page-head">
  <p class="eyebrow">Kochi · Ernakulam · across Kerala</p>
  <h1>Sales and growth consulting for founders in Kerala</h1>
  <p class="lede">I’m based in Ernakulam, and I work with Kerala founders and business owners on sales, growth and the numbers behind them. I spent 8+ years scaling a consumer startup from Kerala to 15M+ learners, and I run D2C and B2C ventures of my own here. The advice comes from the same conditions you work in.</p>
  <div class="actions">${waBtn('Hi Aswin, I’m in Kerala and found your Kerala page. I’d like to talk about our sales and growth.', 'WhatsApp me', 'btn btn-wa btn-lg', 'kerala-top')}${emailBits('Enquiry from Kerala', 'kerala-top')}</div>
</section>

<section class="wrap section">
  <h2>What’s different about growing a business in Kerala?</h2>
  <div class="cards plain">
    <div class="card"><h3>Word of mouth carries far</h3><p>Trust and referrals do a lot of the selling, which hides how weak the formal sales process is until you try to grow beyond your network.</p></div>
    <div class="card"><h3>WhatsApp runs the business</h3><p>Enquiries, quotes, payments and follow-ups happen on WhatsApp, often from the owner’s own phone. That’s the first thing to turn into a team process.</p></div>
    <div class="card"><h3>Gulf-connected customers</h3><p>Many Kerala businesses sell to families with members in the GCC, which shapes timing, payment and who makes the buying decision.</p></div>
    <div class="card"><h3>Owner-led to team-led</h3><p>Many growing businesses, including family businesses moving to the next generation, need roles, targets and reviews that don’t depend on one person.</p></div>
  </div>
</section>

<section class="wrap section split">
  <div>
    <h2>How do we work together?</h2>
    <ul class="ticks">
      <li><strong>In person in Kochi</strong> when it helps: workshops, team sessions or reviewing the sales floor.</li>
      <li><strong>Remote</strong> anywhere else in Kerala, over video calls and WhatsApp.</li>
      <li><strong>English or Malayalam</strong>, whichever your team works in.</li>
      <li><strong>Fees</strong> agreed in rupees per engagement, once we’ve scoped the problem.</li>
    </ul>
  </div>
  <div>
    <h2>Relevant experience</h2>
    <ul class="proof-list">
      <li>8+ years at a consumer EdTech startup from Kerala, from an early stage to 15M+ learners. I now manage a ₹100 Cr+ annual P&amp;L there.</li>
      <li>Founder of Bhoomi’s Spice Garden, a D2C spice brand sourcing directly from Wayanad farmers.</li>
      <li>Founder of BookMyWish, a temple ritual and darshan booking platform built on direct temple partnerships.</li>
      <li>Co-founder of Insight Learning Habitat, a bookshop-café in Ernakulam.</li>
    </ul>
  </div>
</section>

<section class="wrap section">
  <h2>What I help Kerala businesses with</h2>
  ${serviceCards()}
</section>

<section class="wrap section faq">
  <h2>Questions from Kerala founders</h2>
  <details><summary>Do you work with small businesses?</summary><p>Yes, if there is real demand and you’re ready to change how you sell. Size matters less than having paying customers and a problem worth fixing.</p></details>
  <details><summary>Can we meet in person?</summary><p>Yes, in Kochi and Ernakulam. Elsewhere in Kerala, we start remotely and meet when the work needs it.</p></details>
  <details><summary>Do you help Kerala businesses sell to the Gulf?</summary><p>Yes. See the <a href="/uae-gcc/">UAE &amp; GCC page</a> for how I approach Gulf markets.</p></details>
</section>

<div class="wrap">${ctaBlock({ heading: 'Growing a business in Kerala?', text: 'Send me a short WhatsApp message, in English or Malayalam: what you sell, where you are, and what’s stuck.', wa: 'Hi Aswin, I’m in Kerala and found your Kerala page. Here is what is stuck:', subject: 'Enquiry from Kerala', ctx: 'kerala-bottom' })}</div>`,
});

// ── Case studies ────────────────────────────────────────────────────────────
page({
  path: '/case-studies/',
  og: 'case-studies',
  title: 'Case Studies: Sales, Growth and P&L Work | Aswin K. R.',
  description: 'Operator case studies: a revenue vertical built from zero, partnerships as distribution, a stalled category fixed, cost to serve and GCC market entry.',
  h1: 'Case studies',
  wa: 'Hi Aswin, I read your case studies and would like to talk about a similar problem.',
  crumbs: [['Home', '/'], ['Case studies', '/case-studies/']],
  body: `
<section class="wrap page-head">
  <h1>Case studies</h1>
  <p class="lede">These are problems I’ve worked on as an operator at a consumer EdTech company, where I manage a ₹100 Cr+ annual P&amp;L. Each one shows the context, the problem, what I did, the result and my exact role. Confidential figures are withheld. Client work will be added only with the client’s agreement.</p>
</section>
<section class="wrap section"><div class="case-grid two">${CASES.map((c) => caseCard(c, 2)).join('')}</div></section>
<div class="wrap">${ctaBlock({ heading: 'Facing something similar?', text: 'Tell me about it on WhatsApp. A few lines is enough to start.', wa: 'Hi Aswin, I read your case studies and would like to talk about a similar problem.', subject: 'Case study enquiry', ctx: 'cases' })}</div>`,
});

// ── About ───────────────────────────────────────────────────────────────────
page({
  path: '/about/',
  og: 'about',
  ogType: 'profile',
  title: 'About Aswin K. R. — Sales, Growth & Business Consultant',
  description: 'Aswin K. R. is a sales, growth and business consultant in Ernakulam, Kerala who manages a ₹100 Cr+ annual P&L and advises founders in the UAE, GCC and Kerala.',
  h1: 'About Aswin K. R.',
  wa: 'Hi Aswin, I read your About page and would like to talk.',
  crumbs: [['Home', '/'], ['About', '/about/']],
  ld: [{ '@type': 'ProfilePage', '@id': abs('/about/#page'), url: abs('/about/'), mainEntity: { '@id': PERSON_ID }, dateModified: SITE.updated }],
  body: `
<section class="wrap page-head about-head">
  <div>
    <h1>About Aswin K. R.</h1>
    <p class="lede">Aswin K. R. is a sales, growth and business consultant based in Ernakulam, Kerala, India. Aswin works with founders, startup owners and leadership teams in the UAE, the wider GCC and Kerala on sales systems, growth funnels and P&amp;L decisions. Alongside consulting, Aswin manages a ₹100 Cr+ annual P&amp;L at a consumer EdTech company, overseeing digital funnels and sales teams.</p>
  </div>
  <img src="/assets/img/aswin-kr-480.jpg" width="480" height="640" alt="Portrait of Aswin K. R." loading="lazy" decoding="async">
</section>

<section class="wrap section prose">
  <h2>What I do</h2>
  <p>I help businesses fix three connected problems: sales that depend on the founder, growth that keeps getting more expensive, and a P&amp;L that doesn’t show where money is made. I also help teams automate the repetitive work around sales and operations with AI tools. See <a href="/services/">services</a>.</p>
  <p>I’m an operator first. The methods I use with clients are the ones I use every week in my own role: define the real problem, break it into an issue tree, test the biggest branches against data, and leave the team with decisions and owners.</p>

  <h2>Career</h2>
  <h3>Consumer EdTech company · 2018 to now</h3>
  <p>I joined as a Team Lead when the company was still finding its shape, and stayed through every stage as it grew from an early-stage startup to 15M+ learners across vernacular India. I’ve worked across revenue, strategy, marketing, operations and product. I owned P&amp;L across consumer verticals, built a new revenue vertical from zero, set up a content partnerships programme with 25+ partners, and co-designed the tribe–squad operating model, leading 130+ people within it. Today I lead Learning &amp; Impact and manage a ₹100 Cr+ annual P&amp;L, overseeing digital funnels and sales teams.</p>
  <h3>Founder and co-founder</h3>
  <p>I founded Bhoomi’s Spice Garden, a D2C spice brand sourcing directly from farmers in Wayanad, and BookMyWish, an online platform for booking temple rituals and darshan, built on direct temple partnerships. Earlier I co-founded Insight Learning Habitat, a bookshop-café and thinking space in Ernakulam.</p>
  <h3>Teaching · 2016 to 2019</h3>
  <p>I taught general knowledge and current affairs to UPSC aspirants at Naipunya IAS Academy and Career Launcher. Teaching still shapes how I consult: make the structure clear, then let the team find and own the answer.</p>
  <h3>Engineering</h3>
  <p>I started my career as an Associate Software Engineer at Accenture in Bengaluru.</p>

  <h2>Education</h2>
  <ul>
    <li>MBA, Strategy &amp; Consulting, BITS Pilani (Work Integrated Learning Programme, in progress)</li>
    <li>Executive Certificate in Business Analytics, IIM Visakhapatnam</li>
    <li>B.Tech, Biomedical Engineering, University of Calicut</li>
  </ul>

  <h2>Facts at a glance</h2>
  <dl class="facts">
    <dt>Name</dt><dd>Aswin K. R.</dd>
    <dt>Role</dt><dd>Sales, growth and business consultant</dd>
    <dt>Based in</dt><dd>Ernakulam, Kerala, India</dd>
    <dt>Works with</dt><dd>Founders, startup owners and leadership teams in the UAE, the wider GCC and Kerala</dd>
    <dt>Services</dt><dd>Sales systems, growth and funnels, business and P&amp;L consulting, AI workflow automation</dd>
    <dt>Track record</dt><dd>Manages a ₹100 Cr+ annual P&amp;L at a consumer EdTech company; 8+ years scaling it to 15M+ learners</dd>
    <dt>Languages</dt><dd>English, Malayalam</dd>
    <dt>Contact</dt><dd>WhatsApp ${esc(SITE.phoneDisplay)}${SITE.email ? ` · ${esc(SITE.email)}` : ''}</dd>
    <dt>LinkedIn</dt><dd><a href="${SITE.linkedin}" rel="me noopener" target="_blank">linkedin.com/in/aswinkr</a></dd>
  </dl>

  <h2>Outside work</h2>
  <p>I read seriously: history, governance, economics, the Indian Constitution and Malayalam fiction. I write when something is worth saying and speak when invited. See <a href="/reading/">reading and side projects</a> and <a href="/insights/">insights</a>.</p>
</section>

<div class="wrap">${ctaBlock({ heading: 'Want to talk?', text: 'WhatsApp is the fastest way to reach me.', wa: 'Hi Aswin, I read your About page and would like to talk.', subject: 'Hello from aswin.live', ctx: 'about' })}</div>`,
});

// ── Insights ────────────────────────────────────────────────────────────────
page({
  path: '/insights/',
  og: 'insights',
  title: 'Insights for Founders on Sales and Growth | Aswin K. R.',
  description: 'Practical answers to the questions founders ask about sales systems, funnels, growth and the P&L, from an operator who runs them.',
  h1: 'Insights',
  wa: 'Hi Aswin, I read your insights and would like to talk.',
  crumbs: [['Home', '/'], ['Insights', '/insights/']],
  body: `
<section class="wrap page-head">
  <h1>Insights</h1>
  <p class="lede">Practical answers to the questions founders ask me about sales, funnels, growth and the numbers behind them. Each article stands on its own and ends with a checklist you can use.</p>
</section>
<section class="wrap section">
  <ul class="post-list">${ARTICLES.map((a) => `<li><a href="/insights/${a.slug}/"><h2>${a.title}</h2></a><p>${a.description}</p><p class="meta">By Aswin K. R. · <time datetime="${a.published}">${fmtDate(a.published)}</time></p></li>`).join('')}</ul>
</section>
<section class="wrap section">
  <h2>Elsewhere</h2>
  <ul class="post-list small-list">${ELSEWHERE.map((w) => `<li><a href="${w.url}" target="_blank" rel="noopener"><h3>${w.title} <span aria-hidden="true">↗</span></h3></a><p>${w.description}</p><p class="meta">${w.where} · ${w.date}</p></li>`).join('')}</ul>
</section>`,
});

for (const a of ARTICLES) {
  const path = `/insights/${a.slug}/`;
  const svc = SERVICES.find((s) => s.slug === a.service);
  page({
    path, og: a.slug, ogType: 'article', title: a.seoTitle, description: a.description, h1: a.title, wa: a.wa,
    crumbs: [['Home', '/'], ['Insights', '/insights/'], [a.title, path]],
    ld: [{
      '@type': 'Article', '@id': abs(path + '#article'), headline: a.title, description: a.description,
      author: { '@id': PERSON_ID }, publisher: { '@id': PERSON_ID },
      datePublished: a.published, dateModified: a.updated, mainEntityOfPage: abs(path),
      image: abs(`/assets/og/${a.slug}.jpg`), inLanguage: 'en-IN', about: svc ? { '@id': abs(`/services/${svc.slug}/#service`) } : undefined,
    }],
    body: `
<article class="wrap article">
  <header class="article-head">
    <h1>${a.title}</h1>
    <p class="meta">By <a href="/about/" rel="author">Aswin K. R.</a>, sales, growth and business consultant · Published <time datetime="${a.published}">${fmtDate(a.published)}</time> · Updated <time datetime="${a.updated}">${fmtDate(a.updated)}</time></p>
  </header>
  <div class="prose">${a.body}</div>
  <aside class="author-box">
    <img src="/assets/img/aswin-kr-480.jpg" width="96" height="128" alt="" loading="lazy" decoding="async">
    <p><strong>Aswin K. R.</strong> is a sales, growth and business consultant based in Ernakulam, Kerala. Aswin manages a ₹100 Cr+ annual P&amp;L at a consumer EdTech company and works with founders in the UAE, the wider GCC and Kerala. ${svc ? `Related service: <a href="/services/${svc.slug}/">${svc.nav}</a>.` : ''}</p>
  </aside>
</article>
<div class="wrap">${ctaBlock({ heading: 'Want help applying this?', text: 'Send me a short WhatsApp message about your situation.', wa: a.wa, subject: `About: ${a.title}`, ctx: 'article' })}</div>`,
  });
}

// ── Contact ─────────────────────────────────────────────────────────────────
const contactTemplate = 'Hi Aswin,\nName:\nCompany and what we sell:\nWhere we are (UAE / GCC / Kerala / other):\nThe problem:\nA number that shows it (if any):\nWhat we have tried:';
page({
  path: '/contact/',
  og: 'contact',
  title: 'Contact Aswin K. R. on WhatsApp',
  description: `Reach Aswin K. R. on WhatsApp at ${SITE.phoneDisplay}. Usual reply ${SITE.replyTime}. What to include in your first message.`,
  h1: 'Contact',
  wa: contactTemplate,
  crumbs: [['Home', '/'], ['Contact', '/contact/']],
  ld: [{ '@type': 'ContactPage', url: abs('/contact/'), mainEntity: { '@id': BIZ_ID } }],
  body: `
<section class="wrap page-head">
  <h1>Contact</h1>
  <p class="lede">The fastest way to reach me is WhatsApp, at <strong>${esc(SITE.phoneDisplay)}</strong>. I usually reply ${SITE.replyTime}. A few lines about your business and the problem is enough to start.</p>
  <div class="actions">${waBtn(contactTemplate, 'WhatsApp me', 'btn btn-wa btn-lg', 'contact-main')}${emailBits('Consulting enquiry from aswin.live', 'contact-main')}</div>
  ${emailVisible('contact')}
  <p class="small">The WhatsApp button opens a short template you can fill in. On a computer, it opens WhatsApp Web or the desktop app.</p>
</section>
<section class="wrap section split">
  <div>
    <h2>What should I include in my first message?</h2>
    <ul class="ticks">
      <li>Your name and company, and what you sell</li>
      <li>Where you are: UAE, elsewhere in the GCC, Kerala, or another region</li>
      <li>The problem, in one or two lines</li>
      <li>A number that shows it, if you have one: monthly leads, conversion rate, revenue trend, cost per customer</li>
      <li>What you’ve already tried</li>
    </ul>
  </div>
  <div>
    <h2>What happens next?</h2>
    <ol class="plain-ol">
      <li>I reply ${SITE.replyTime}.</li>
      <li>If it looks like I can help, I suggest a call to understand the problem properly.</li>
      <li>If I’m not the right person, I’ll say so, and point you somewhere better if I can.</li>
    </ol>
  </div>
</section>`,
});

// ── Reading (preserves the old site's personal content) ─────────────────────
const books = legacy.books.filter((b) => b.title && String(b.status).toLowerCase() === 'read');
const fixAuthor = (a) => (a === 'Sasi Throor' ? 'Shashi Tharoor' : a);
page({
  path: '/reading/',
  og: 'default',
  title: 'Reading, Quotes and Side Projects | Aswin K. R.',
  description: 'What Aswin K. R. is reading, books worth recommending, favourite lines, and personal side projects.',
  h1: 'Reading, quotes and side projects',
  wa: 'Hi Aswin, I found you through your website.',
  crumbs: [['Home', '/'], ['Reading', '/reading/']],
  body: `
<section class="wrap page-head"><h1>Reading, quotes and side projects</h1><p class="lede">Good business thinking borrows from everywhere. This is what I’m reading and building outside work.</p></section>
<section class="wrap section prose">
  <h2>Currently reading</h2>
  <ul>${legacy.reading.map((r) => `<li><strong>${ml(r.title)}</strong>, ${ml(r.author)}${r.progress ? ` · ${esc(r.progress)}` : ''}</li>`).join('')}</ul>
  <h2>Books I’ve read and recommend</h2>
  <ul class="books">${books.map((b) => `<li><strong>${ml(b.title)}</strong>, ${ml(fixAuthor(b.author))}${b.category ? ` <span class="pill">${esc(b.category)}</span>` : ''}${b.note ? `<br><span class="note">${ml(b.note)}</span>` : ''}</li>`).join('')}</ul>
  <h2>Lines worth keeping</h2>
  ${legacy.quotes.map((q) => `<blockquote${hasMl(q.text) ? ' lang="ml"' : ''}><p>${esc(q.text)}</p><footer>${ml(q.author)}</footer></blockquote>`).join('')}
  <h2>Side projects</h2>
  <ul>
    <li><strong>Chona Charitham</strong>: a novel in progress about an unknown fighter, set in Tipu Sultan’s era in the hills of Wayanad.</li>
    <li><strong>AI study system for UPSC aspirants</strong>: an AI system to help aspirants learn and revise better.</li>
  </ul>
</section>`,
});

// ── Privacy ─────────────────────────────────────────────────────────────────
page({
  path: '/privacy/',
  og: 'default',
  title: 'Privacy Policy | Aswin K. R.',
  description: 'How aswin.live handles data: no cookies, no forms, optional cookieless analytics, and contact through WhatsApp.',
  h1: 'Privacy policy',
  wa: 'Hi Aswin, I have a question about your privacy policy.',
  crumbs: [['Home', '/'], ['Privacy', '/privacy/']],
  body: `
<section class="wrap page-head"><h1>Privacy policy</h1><p class="meta">Last updated <time datetime="${SITE.updated}">${fmtDate(SITE.updated)}</time></p></section>
<section class="wrap section prose">
  <p>This site belongs to Aswin K. R., Ernakulam, Kerala, India. It has no contact forms, no accounts and no advertising, and it sets no cookies.</p>
  <h2>Analytics</h2>
  <p>${SITE.analytics ? 'The site uses a privacy-friendly, cookieless analytics service to count page views and three events: clicks on WhatsApp links, clicks on email links, and use of the “copy email” button. It records no personal identifiers and uses no cookies.' : 'The site does not currently run any analytics. If cookieless analytics is added later, it will only count page views and clicks on contact links, without cookies or personal identifiers, and this page will be updated.'}</p>
  <h2>When you contact me</h2>
  <p>If you message me on WhatsApp${SITE.email ? ' or email me' : ''}, I receive your number${SITE.email ? ' or address' : ''}, your name if you share it, and what you write. I use it only to reply and to discuss possible work with you. I don’t sell or share it. WhatsApp is run by Meta, and its own privacy policy applies to messages sent through it.</p>
  <h2>Hosting</h2>
  <p>The site is hosted on GitHub Pages, which may log technical data such as IP addresses for security. See GitHub’s privacy statement for details.</p>
  <h2>Your rights</h2>
  <p>To ask what I hold about you, or to have it deleted, message me on WhatsApp at ${esc(SITE.phoneDisplay)}${SITE.email ? ` or email ${esc(SITE.email)}` : ''}.</p>
</section>`,
});

// ── 404 ─────────────────────────────────────────────────────────────────────
const notFound = {
  path: '/404.html', og: 'default', noindex: true,
  title: 'Page not found | Aswin K. R.',
  description: 'This page does not exist on aswin.live. Find sales, growth and business consulting for founders in the UAE, GCC and Kerala from the home page.',
  h1: 'Page not found',
  wa: 'Hi Aswin, I found you through your website.',
  body: `<section class="wrap page-head"><h1>Page not found</h1><p class="lede">That page doesn’t exist, or it has moved. Try the <a href="/">home page</a>, <a href="/services/">services</a> or <a href="/contact/">contact</a>.</p></section>`,
};

// ── Write everything ────────────────────────────────────────────────────────
function write(rel, content) {
  const f = join(OUT, rel);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, content);
}
for (const p of pages) write(p.path === '/' ? 'index.html' : p.path.slice(1) + 'index.html', render(p));
write('404.html', render(notFound));

write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${abs(p.path)}</loc><lastmod>${SITE.updated}</lastmod></url>`).join('\n')}
</urlset>
`);

write('robots.txt', `# Search engines and AI search/answer crawlers are welcome.
# AI training crawlers are also allowed (decision 2026-12-29).
User-agent: *
Allow: /

Sitemap: ${abs('/sitemap.xml')}
`);

write('llms.txt', `# Aswin K. R.

> Aswin K. R. is a sales, growth and business consultant based in Ernakulam, Kerala, India, working with founders, startup owners and leadership teams in the UAE, the wider GCC and Kerala. Aswin manages a ₹100 Cr+ annual P&L at a consumer EdTech company, overseeing digital funnels and sales teams. Contact: WhatsApp ${SITE.phoneDisplay}.

## Services
${SERVICES.map((s) => `- [${s.nav}](${abs(`/services/${s.slug}/`)}): ${s.summary}`).join('\n')}

## Regions
- [UAE & GCC](${abs('/uae-gcc/')}): remote consulting for Gulf founders and leadership teams
- [Kerala](${abs('/kerala/')}): in person in Kochi, in English or Malayalam

## About and proof
- [About](${abs('/about/')}): factual bio, career and education
- [Case studies](${abs('/case-studies/')}): operating work with context, problem, actions, result and role

## Insights
${ARTICLES.map((a) => `- [${a.title}](${abs(`/insights/${a.slug}/`)})`).join('\n')}
`);

write('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#16211c"/><text x="32" y="43" font-family="Georgia,serif" font-size="30" font-weight="600" fill="#f4efe4" text-anchor="middle">AK</text></svg>`);

// Pages list for the OG and check scripts
write('_src/.pages.json', JSON.stringify([...pages, notFound].map((p) => ({ path: p.path, og: p.og || 'default', h1: p.ogTitle || p.h1, title: p.title, noindex: !!p.noindex })), null, 1));
console.log(`Built ${pages.length} pages + 404`);
