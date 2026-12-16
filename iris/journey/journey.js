/* iCelestial platform prototype: website → account (email, Google, WhatsApp code, invite) → workspace + free CRM → per-user upgrade,
   plus the iCelestial admin view. Sample data only. Nothing is sent, charged or stored anywhere but this browser. */
(() => {
'use strict';
const KEY = 'icel-platform-v2';
const FX = 155;
const $ = id => document.getElementById(id);
const L = () => (window.ICEL_LIVE && window.ICEL_LIVE.on) ? window.ICEL_LIVE : null;
const el = (tag, attrs, ...kids) => {
  const n = document.createElement(tag);
  if (attrs) for (const k in attrs) { const v = attrs[k]; if (v == null || v === false) continue;
    if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v); }
  kids.flat(9).forEach(c => { if (c != null && c !== false) n.append(c.nodeType ? c : String(c)); });
  return n;
};
const NS = 'http://www.w3.org/2000/svg';
const svg = d => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = d; return s; };
/* iCelestial iC mark in the Crimson/Pearl palette: stem follows the text colour, dot follows the crimson token */
const MARK = '<defs><linearGradient id="icC" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#B38F6F"/><stop offset="0.55" stop-color="#8E1A2C"/><stop offset="1" stop-color="#710014"/></linearGradient></defs><rect x="7" y="4" width="19" height="19" rx="4.5" style="fill:var(--act)"/><path d="M6 36 L29 29 L29 84 L36 86.5 L36 95 L2 95 L2 86.5 L10 84 L10 40 Z" fill="currentColor"/><path d="M44 14 C 86 16, 101 52, 86 78 C 78 92, 62 98, 46 97 C 66 88, 76 72, 76 56 C 76 38, 64 22, 44 14 Z" fill="url(#icC)"/>';
const logo = size => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('width', size); s.setAttribute('height', size); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = MARK; return s; };
const IC = {
  build:'<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 8h18M8 21h8M12 18v3"/>',
  audit:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2M8.5 11l1.8 1.8 3.2-3.6"/>',
  learn:'<path d="M3 8l9-4 9 4-9 4z"/><path d="M7 10v5c0 1.5 2.2 3 5 3s5-1.5 5-3v-5"/>',
  iris:'<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><circle cx="17.25" cy="17.25" r="3.75"/>'
};
const jmd = n => 'J$' + Math.round(n).toLocaleString('en-US');
const usdJ = n => 'US$' + Math.round(n / FX).toLocaleString('en-US');
const usd = n => 'US$' + Number(n).toLocaleString('en-US');
const both = n => `${jmd(n)} / ${usdJ(n)}`;
const now = () => new Date().toISOString();
const today = () => new Date().toISOString().slice(0, 10);
const ago = iso => { const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
let toastT; const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2800); };

/* Rate card (iCelestial calculator and Q4 plan) */
const TYPES = [
  {id:'business', label:'Business website', base:80000, note:'5 pages'},
  {id:'store', label:'Online store', base:120000, note:'products, cart, checkout'},
  {id:'booking', label:'Booking website', base:100000, note:'services and appointments'},
  {id:'league', label:'League or organisation', base:250000, note:'Leagues & Tournaments module'}
];
const PAGES = [5, 8, 12];
const FEATURES = [
  {id:'wa', label:'WhatsApp button and setup', p:12000}, {id:'maps', label:'Google Maps', p:12000}, {id:'book', label:'Booking calendar', p:6000},
  {id:'pay', label:'Payment gateway', p:20000}, {id:'crm', label:'CRM', p:8000}, {id:'mail', label:'Email follow-up', p:18000},
  {id:'stats', label:'Analytics and lead tracking', p:10000}, {id:'bot', label:'AI chatbot', p:30000}
];
/* Per-user plans in US$ (draft; references: HubSpot Starter US$20/seat monthly, Zoho CRM Standard US$20 monthly, Pipedrive Lite US$14 annual) */
const PLANS = [
  {id:'free', name:'Free', usd:0, line:'Your workspace and a starter CRM', items:['Your project: quote, deposit, tracker, files, invoices','Quick Scan audits and free Academy courses','CRM: 1 user, 100 contacts, 1 pipeline, tasks','Messages with the iCelestial team']},
  {id:'pro', name:'Pro', usd:15, line:'Run your business from IRIS', items:['Everything in Free','Connect WhatsApp Business, Gmail, Instagram, Google Calendar, QuickBooks','Unlimited contacts and pipelines','Automated follow-ups and reminders','Add your team (per user)']},
  {id:'business', name:'Business', usd:29, line:'IRIS works as your chief of staff', items:['Everything in Pro','IRIS routes new work, drafts replies, chases payments, escalates what needs you','Custom workflows and the sports-league module','AI subagents for sales and social','Priority support']}
];
const COURSES = [
  {id:'c1', title:'Get your business found on Google', lessons:4}, {id:'c2', title:'WhatsApp Business that sells', lessons:5}, {id:'c3', title:'Price your services in JMD and US$', lessons:3}
];
const FINDINGS = ['No meta description on the home page','Images are not compressed (slow on mobile data)','No WhatsApp or call button above the fold','No Google Business Profile linked','Contact form has no confirmation message','Pages have no social share image','Mobile menu hides the main call to action','No privacy policy page'];

/* State */
const seed = () => ({
  user:null, intent:null,
  quote:{type:'business', pages:5, features:['wa']},
  audit:null, courses:{}, plan:'free', seats:1,
  project:null, crm:{contacts:[], deals:[], tasks:[]}, messages:[], apps:{}, care:null, upsellSeen:false,
  leads:[
    {name:'Sample Lead A', business:'Island Fresh Juices (sample)', intent:'build', source:'Calculator', at:new Date(Date.now() - 3 * 3600e3).toISOString(), status:'Quote saved', value:104000},
    {name:'Sample Lead B', business:'Montego Physio (sample)', intent:'audit', source:'Meta ad', at:new Date(Date.now() - 26 * 3600e3).toISOString(), status:'Quick Scan saved', value:0},
    {name:'Sample Lead C', business:'Sample student', intent:'learn', source:'Partner YouTube', at:new Date(Date.now() - 50 * 3600e3).toISOString(), status:'Course started', value:0}
  ],
  invites:[{code:'CSQ-2027', client:'Caribbean Sports Quest', email:'CSQ account email', status:'Sent', at:new Date(Date.now() - 2 * 3600e3).toISOString(), csq:true}],
  upgrades:[], payments:[], seq:1040
});
let S; try { S = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch (e) { S = seed(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const quoteRange = q => { const t = TYPES.find(x => x.id === q.type) || TYPES[0]; const lo = t.base + Math.max(0, q.pages - 5) * 5000 + q.features.reduce((s, f) => s + (FEATURES.find(x => x.id === f) || {p:0}).p, 0); return {lo, hi:Math.round(lo * 1.25 / 1000) * 1000, t}; };
const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const planOf = () => PLANS.find(p => p.id === S.plan) || PLANS[0];
const myLead = () => S.leads.find(l => l.you);

/* Drawer */
function openDrawer(title, body) { $('drawer-title').textContent = title; const b = $('drawer-body'); b.textContent = ''; b.append(body); $('drawer').classList.add('open'); $('scrim').classList.add('open'); setTimeout(() => { const f = b.querySelector('input,button,select'); if (f) f.focus(); }, 60); }
/* Pop-up dialog: used for tasks, work log entries, deals and team members. Esc or the backdrop closes it. */
function modal(title, body, opts) {
  const prev = document.activeElement;
  const onKey = e => { if (e.key === 'Escape') close(); };
  const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); };
  const box = el('div', {class:'modal-box' + (opts && opts.wide ? ' wide' : ''), role:'dialog', 'aria-modal':'true', 'aria-label':title},
    el('header', null, el('h2', null, title), el('button', {class:'btn ghost sm', type:'button', 'aria-label':'Close', onclick:() => close()}, '✕')), el('div', {class:'modal-body'}, body));
  const wrap = el('div', {class:'modal-wrap', onclick:e => { if (e.target === wrap) close(); }}, box);
  document.body.append(wrap); document.addEventListener('keydown', onKey);
  setTimeout(() => { const f = box.querySelector('.modal-body input:not([type=checkbox]), .modal-body select, .modal-body textarea'); if (f) f.focus(); }, 30);
  return close;
}
window.ICEL_MODAL = modal;
function closeDrawer() { $('drawer').classList.remove('open'); $('scrim').classList.remove('open'); }
$('drawer-close').onclick = closeDrawer; $('scrim').onclick = closeDrawer;
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrawer(); hideUpsell(); } });

/* ---------- Website ---------- */
function siteNav() {
  return el('nav', {class:'site-nav', 'aria-label':'iCelestial'}, el('div', {class:'wrap'},
    el('a', {class:'wordmark', href:'#/'}, logo(34), el('b', null, 'iCelestial')),
    el('div', {class:'links'}, el('a', {href:'#/services', 'aria-current':location.hash === '#/services' ? 'page' : null}, 'Services'), el('a', {href:'#/pricing', 'aria-current':location.hash === '#/pricing' ? 'page' : null}, 'IRIS'), el('a', {href:'#/start/audit'}, 'Audit'), el('a', {href:'#/start/learn'}, 'Academy'),
      S.user ? el('a', {class:'btn primary', href:L() && L().staff && L().staff() ? (L().homeHash ? L().homeHash() : '#/app/ceo') : '#/app'}, 'Open my workspace') : [el('a', {class:'btn ghost', href:'#/login'}, 'Log in'), el('a', {class:'btn primary', href:'#/signup'}, 'Get started')])));
}
function heroVisual() {
  return el('div', {class:'stage-vis', 'aria-hidden':'true'},
    el('div', {class:'frame f1'}), el('div', {class:'frame f2'}),
    el('div', {class:'vcard vc1'}, el('div', {class:'k'}, 'Your project'), el('div', {class:'v'}, 'Online store'), el('div', {class:'mini-stages'}, el('i', {class:'on'}), el('i', {class:'on'}), el('i', {class:'now'}), el('i'), el('i'), el('i')), el('div', {class:'k'}, 'Build in progress · launch in about 14 days')),
    el('div', {class:'vcard vc2'}, el('span', {class:'pill'}, 'Deposit received'), el('div', {class:'v', style:'margin-top:8px'}, jmd(88500)), el('div', {class:'k'}, 'Paid by bank transfer · invoice sent to your workspace')),
    el('div', {class:'vcard vc3'}, el('div', {class:'k'}, 'IRIS · today'), el('div', {style:'font-weight:600;margin:4px 0'}, '3 things need you'), el('div', {class:'k'}, 'Approve the homepage draft'), el('div', {class:'k'}, 'Reply to 2 WhatsApp leads'), el('div', {class:'k'}, 'Care invoice due on the 28th')));
}
function vHome() {
  const choice = (id, title, line, href) => el('a', {class:'choice', href:href || `#/start/${id}`}, el('span', {class:'ico'}, svg(IC[id])), el('span', null, el('b', null, title), el('span', null, line)), el('span', {class:'arrow', 'aria-hidden':'true'}, '→'));
  return el('div', null, siteNav(),
    el('div', {class:'wrap'},
      el('section', {class:'hero'},
        el('div', null, el('h1', null, 'What do you want to do?'),
          el('p', {class:'lede'}, 'One account for all of it. Our team builds your website, store or automation, and IRIS, your AI office, helps you run marketing, sales, operations and money in the same place.'),
          el('div', {class:'choices'}, choice('build', 'Build your website', 'Price range in a minute. Track, pay and approve in your workspace.'), choice('iris', 'Run your business in IRIS', 'Dashboards with an AI assistant in each. 14 days free.', '#/signup'), choice('audit', 'Audit your site', 'Free Quick Scan. Full report from US$29.'), choice('learn', 'Learn with Academy', 'Free starter courses on getting found and selling.')),
          el('div', {class:'after'}, el('span', null, 'Need something specific? ', el('a', {href:'#/services'}, 'Browse all services')), el('span', null, 'Already a client? ', el('a', {href:'#/login'}, 'Log in')), el('span', null, 'Invited by iCelestial? ', el('a', {href:'#/invite'}, 'Accept your invite')))),
        heroVisual())),
    el('div', {class:'wrap'},
      el('section', {class:'zrow'}, el('div', {class:'ztext'}, el('h2', null, 'Your workspace'), el('p', null, 'Everything about your project in one place, on your phone or computer.'), el('ul', null, el('li', null, 'Quote, deposit and invoices, by PayPal or bank transfer'), el('li', null, 'A live tracker from quote to launch'), el('li', null, 'Files, approvals and messages with our team')), el('a', {class:'btn primary', href:'#/signup'}, 'Create your free account')),
        el('div', {class:'zvis'}, el('div', {class:'stages'}, ['Quote','Deposit','Build','Review','Launch','Care'].map((s, i) => el('div', {class:i < 2 ? 'done' : i === 2 ? 'now' : ''}, s))), el('p', {class:'muted', style:'margin:14px 0 0'}, 'Build in progress. Next: review the first draft.'))),
      el('section', {class:'zrow rev'}, el('div', {class:'ztext'}, el('h2', null, 'IRIS, your AI office'), el('p', null, 'Choose the dashboards your business needs: marketing, operations, finance, sales, HR and admin. Each one has an AI assistant that knows your numbers, and IRIS takes on your brand colours and logo so it feels like your own.'), el('a', {class:'btn', href:'#/pricing'}, 'See IRIS plans')),
        el('div', {class:'zvis'}, el('ul', {class:'rows'}, [['WhatsApp lead: booking request', 'Drafted a reply for you', 'ac'], ['Invoice INV-1043 overdue 3 days', 'Reminder drafted', 'L1'], ['Spend over budget: ads top-up', 'Needs your decision', 'L3']].map(([t, m, d]) => el('li', null, el('span', {class:'dot ' + d}), el('div', null, el('div', {class:'t'}, t), el('div', {class:'m'}, m))))))),
      el('section', {class:'work'}, el('h2', null, 'Recent work'), el('p', {class:'sub'}, 'Platforms and stores built in-house by iCelestial.'),
        el('div', {class:'work-grid'},
          el('article', {class:'work-card'}, el('img', {src:'../../assets/shot_caribbean_sports_quest.png', alt:'Caribbean Sports Quest platform home page', loading:'lazy'}), el('div', null, el('b', null, 'Caribbean Sports Quest'), el('span', null, 'Sports discovery and media platform, with desktop and Android apps'))),
          el('article', {class:'work-card'}, el('img', {src:'../../assets/shot_atelier_veylora.png', alt:'Atelier Veylora online store', loading:'lazy'}), el('div', null, el('b', null, 'Atelier Veylora'), el('span', null, 'E-commerce store on Shopify')))))),
    siteFooter());
}
function siteFooter() {
  return [el('section', {class:'contact'}, el('div', {class:'wrap'}, el('a', {href:'https://wa.me/18764876913', target:'_blank', rel:'noopener'}, 'WhatsApp +1 876 487 6913'), el('span', {class:'sep', 'aria-hidden':'true'}), el('a', {href:'mailto:info@icelestial.com'}, 'info@icelestial.com'))),
    el('footer', {class:'site-foot'}, el('div', {class:'wrap'}, el('div', {class:'cols'},
      el('div', null, el('a', {class:'wordmark', href:'#/', style:'margin-bottom:10px'}, logo(30), el('b', null, 'iCelestial')), el('div', null, 'Innovate. Build. Elevate.'), el('div', {style:'margin-top:8px'}, 'Mon–Fri 9am–5pm, Sat 10am–3pm (Jamaica)')),
      el('div', null, el('h4', null, 'Start'), el('a', {href:'#/services'}, 'Services'), el('a', {href:'#/start/build'}, 'Get a website price'), el('a', {href:'#/pricing'}, 'IRIS plans'), el('a', {href:'#/start/audit'}, 'Audit your site'), el('a', {href:'#/start/learn'}, 'Academy')),
      el('div', null, el('h4', null, 'Account'), el('a', {href:'#/login'}, 'Log in'), el('a', {href:'#/signup'}, 'Create an account'), el('a', {href:'#/invite'}, 'Accept an invite')),
      el('div', null, el('h4', null, 'Company'), el('a', {href:'/about'}, 'About'), el('a', {href:'/contact'}, 'Contact'), el('a', {href:'/faqs'}, 'FAQs'), el('a', {href:'/privacy'}, 'Privacy'), el('a', {href:'/terms'}, 'Terms'))),
      el('div', {class:'legal'}, el('span', null, 'iCelestial · icelestial.com'), el('span', null, 'Prototype for testing'))))];
}
function vPricing() {
  const seats = S.pricingSeats || 1;
  const setSeats = n => { S.pricingSeats = Math.max(1, Math.min(50, n)); save(); render(); };
  const go = p => S.user ? '#/app/upgrade' : '#/signup';
  const card = p => el('div', {class:'price-card' + (p.id === 'pro' ? ' feature' : '')},
    p.id === 'pro' ? el('span', {class:'pill crim', style:'align-self:flex-start'}, 'Most teams start here') : null,
    el('h3', null, p.name), el('div', {class:'amt num'}, usd(p.usd)),
    el('div', {class:'per'}, p.usd ? `per user a month · ${seats} user${seats > 1 ? 's' : ''} = ${usd(p.usd * seats)}/mo` : '1 user, always free'),
    el('div', null, p.line), el('ul', null, p.items.map(i => el('li', null, i))),
    el('a', {class:'btn' + (p.id === 'pro' ? ' primary' : ''), style:'justify-content:center;min-height:48px', href:go(p)}, p.usd ? (S.user ? `Upgrade to ${p.name}` : `Start free, then upgrade to ${p.name}`) : (S.user ? 'Open my workspace' : 'Create a free account')));
  const Y = '✓', N = '—';
  const ROWS = [
    ['Workspace: quote, deposit, tracker, files, invoices', Y, Y, Y], ['Messages with the iCelestial team', Y, Y, Y],
    ['Users', '1', 'Up to 10', 'Unlimited'], ['Contacts', '100', 'Unlimited', 'Unlimited'], ['Pipelines', '1', 'Unlimited', 'Unlimited'], ['Tasks', Y, Y, Y],
    ['Connect WhatsApp Business, Gmail, Instagram, Google Calendar, QuickBooks', N, Y, Y], ['Automated follow-ups and reminders', N, Y, Y],
    ['IRIS routes new work and escalates what needs you', N, N, Y], ['IRIS drafts replies and chases payments', N, N, Y],
    ['Custom workflows and the sports-league module', N, N, Y], ['AI subagents for sales and social', N, N, Y], ['Priority support', N, N, Y]];
  const table = el('div', {class:'tbl-wrap compare'}, el('table', null,
    el('thead', null, el('tr', null, el('th', {scope:'col'}, 'Compare plans'), PLANS.map(p => el('th', {scope:'col', class:'c' + (p.id === 'pro' ? ' hl' : '')}, p.name)))),
    el('tbody', null, ROWS.map(r => el('tr', null, el('th', {scope:'row'}, r[0]), r.slice(1).map((v, i) => el('td', {class:'c' + (i === 1 ? ' hl' : '') + (v === N ? ' no' : '')}, v === N ? el('span', {'aria-label':'Not included'}, N) : v === Y ? el('span', {'aria-label':'Included'}, Y) : v)))))));
  const one = (title, price, note, href, cta) => el('div', {class:'oneoff-card'}, el('b', null, title), el('div', {class:'op num'}, price), el('span', null, note), href ? el('a', {href}, cta) : null);
  const faq = (q, a) => el('details', {class:'faq'}, el('summary', null, q), el('p', null, a));
  return el('div', null, siteNav(),
    el('div', {class:'wrap pricing-page'},
      el('header', {class:'pp-head'}, el('h1', null, 'IRIS plans'),
        el('p', {class:'lede'}, 'Every new workspace starts with 14 days of the Business plan, free. After that, stay on Free or pay per user, monthly in US$.'),
        el('div', {class:'seats'}, el('span', null, 'How many people will use it?'), el('button', {type:'button', 'aria-label':'Fewer users', onclick:() => setSeats(seats - 1)}, '−'), el('b', {class:'num', 'aria-live':'polite'}, seats), el('button', {type:'button', 'aria-label':'More users', onclick:() => setSeats(seats + 1)}, '+'))),
      el('section', {class:'price-grid'}, PLANS.map(card)),
      el('p', {class:'muted', style:'font-size:13px;margin:12px 0 0'}, 'Billed monthly in US$ through PayPal. Draft prices for testing before the January launch.'),
      el('section', {class:'pp-section'}, el('h2', null, 'Compare plans'), table),
      el('section', {class:'pp-section'}, el('h2', null, 'Services from our team'),
        el('p', {class:'sub'}, 'One-off work, priced separately from IRIS. Builds start with a 50% deposit, paid by PayPal (we send a payment link) or bank transfer (we send an invoice). ', el('a', {href:'#/services'}, 'See every service and add-on')),
        el('div', {class:'oneoff'},
          TYPES.map(t => one(t.label, `from ${jmd(t.base)}`, `${t.note} · about ${usdJ(t.base)}`, '#/start/build', 'Get your price range')),
          one('Quick Scan', 'Free', 'Score and top issues for any website', '#/start/audit', 'Run a Quick Scan'),
          one('Complete Audit', 'US$29', 'Full report in your workspace', '#/start/audit', 'Start with a Quick Scan'),
          one('Audit + Action Plan', 'US$79', 'Report plus a prioritised fix list', '#/start/audit', 'Start with a Quick Scan'),
          one('Academy starter courses', 'Free', 'Getting found, WhatsApp selling, pricing', '#/start/learn', 'Browse courses'))),
      el('section', {class:'pp-section'}, el('h2', null, 'Questions'),
        faq('What counts as a user?', 'Anyone on your team who logs in to your workspace. The Free plan has one user; on Pro and Business you pay for each person you add.'),
        faq('How do I pay?', 'CRM plans are billed monthly in US$ through PayPal. Website deposits can be paid by PayPal or bank transfer, and you choose which when you pay.'),
        faq('I am already an iCelestial client. Do I sign up?', 'No. We send you an invite. Your builds, invoices and care reports are already in your workspace, on the Free plan, and you upgrade when you want IRIS connected to your apps.'),
        faq('Can I start without a website project?', 'Yes. Create a free account and use IRIS, audits and Academy on their own.'), faq('What happens when the free trial ends?', 'Your workspace moves to the Free plan. Nothing is deleted, and you can upgrade at any time.')),
      el('section', {class:'pp-cta'}, el('h2', null, 'Start free today'), el('p', null, 'Get a price for your website, scan your site, or start your IRIS workspace.'), el('div', {class:'opts', style:'justify-content:center'}, el('a', {class:'btn primary', href:'#/signup', style:'min-height:48px'}, 'Create a free account'), el('a', {class:'btn', href:'#/start/build', style:'min-height:48px'}, 'Get a website price')))),
    siteFooter());
}
function stepShell(back, title, sub, step, ...body) {
  return el('div', null, siteNav(), el('div', {class:'step-wrap'}, el('a', {class:'back', href:back}, '← Back'),
    step ? el('div', {class:'progress-steps', role:'progressbar', 'aria-valuemin':'1', 'aria-valuemax':'3', 'aria-valuenow':String(step), 'aria-label':`Step ${step} of 3`}, [1, 2, 3].map(i => el('i', {class:i <= step ? 'on' : ''}))) : null,
    el('div', {class:'step-head'}, el('h1', null, title), el('p', null, sub)), body));
}
function vBuild() {
  const q = S.quote;
  const chipRow = (opts, cur, set) => el('div', {class:'chips'}, opts.map(o => el('button', {class:'chip', type:'button', 'aria-pressed':String(o.v === cur), onclick:() => { set(o.v); save(); render(); }}, o.l)));
  const r = quoteRange(q);
  const left = el('div', null,
    el('div', {class:'q'}, el('h3', null, '1. What are we building?'), chipRow(TYPES.map(t => ({v:t.id, l:t.label})), q.type, v => q.type = v)),
    el('div', {class:'q'}, el('h3', null, '2. How many pages?'), chipRow(PAGES.map(p => ({v:p, l:`${p} pages`})), q.pages, v => q.pages = v)),
    el('div', {class:'q'}, el('h3', null, '3. What should it do?'), el('div', {class:'chips'}, FEATURES.map(f => el('button', {class:'chip', type:'button', 'aria-pressed':String(q.features.includes(f.id)), onclick:() => { q.features = q.features.includes(f.id) ? q.features.filter(x => x !== f.id) : [...q.features, f.id]; save(); render(); }}, `${f.label} · ${jmd(f.p)}`)))));
  const right = el('aside', {class:'panel quote'}, el('div', {class:'body'},
    el('div', {class:'muted'}, 'Your price range'), el('div', {class:'price num'}, `${jmd(r.lo)} – ${jmd(r.hi)}`), el('div', {class:'usd num'}, `${usdJ(r.lo)} – ${usdJ(r.hi)}`),
    el('ul', null, el('li', null, `${r.t.label} (${r.t.note})`), el('li', null, `${q.pages} pages`), q.features.length ? el('li', null, `${q.features.length} add-on${q.features.length > 1 ? 's' : ''}`) : null, el('li', null, '50% deposit to start, by PayPal or bank transfer')),
    el('a', {class:'btn primary', href:'#/signup', style:'width:100%;justify-content:center;min-height:48px', onclick:() => { S.intent = 'build'; save(); }}, 'Save this quote: create a free account'),
    el('p', {class:'muted', style:'font-size:13px;margin:10px 0 0'}, 'Prices from the iCelestial rate card. The team confirms the final quote in your workspace.')));
  return stepShell('#/', 'Build your website', 'Three quick questions. Your price updates as you go.', 2, el('div', {class:'builder'}, left, right));
}
function vAudit() {
  const a = S.audit;
  const form = el('form', {class:'form panel', style:'padding:16px', onsubmit:e => { e.preventDefault(); const url = new FormData(e.target).get('url').trim(); if (!url) return; if (L()) { L().scan(url); return; } const h = hash(url); const f = [0, 1, 2].map(i => FINDINGS[(h >> (i * 3)) % FINDINGS.length]); S.audit = {url, score:42 + h % 41, findings:[...new Set(f)], at:now()}; S.intent = 'audit'; save(); render(); }},
    el('label', null, 'Your website address', el('input', {name:'url', type:'text', required:true, placeholder:'e.g. yourbusiness.com', value:a ? a.url : ''})), el('button', {class:'btn primary', type:'submit', style:'min-height:48px'}, a ? 'Scan again' : 'Run free Quick Scan'));
  const res = a ? el('div', {class:'panel', style:'margin-top:16px'}, el('div', {class:'body'},
    el('div', {class:'score'}, el('b', {class:'num'}, a.score), el('div', null, el('strong', null, `Quick Scan for ${a.url}`), el('div', {class:'muted'}, 'Out of 100. Sample scan for this prototype.'))),
    el('ul', {style:'margin:14px 0'}, a.findings.map(f => el('li', null, f))),
    el('a', {class:'btn primary', href:'#/signup'}, 'Save the report: create a free account'),
    el('p', {class:'muted', style:'font-size:13px;margin:10px 0 0'}, 'In your workspace: the Complete Audit (US$29) or Audit + Action Plan (US$79).'))) : null;
  return stepShell('#/', 'Audit your site', 'Free Quick Scan. See your score before you sign up.', a ? 2 : 1, form, res);
}
function vLearn() {
  return stepShell('#/', 'Learn with Academy', 'Free starter courses. Create an account to track your progress.', 2,
    el('div', {class:'grid g-kpi'}, COURSES.map(c => el('div', {class:'kpi'}, el('strong', {style:'font-size:17px'}, c.title), el('span', null, `${c.lessons} short lessons · free · sample title`)))),
    el('div', {style:'margin-top:16px'}, el('a', {class:'btn primary', href:'#/signup', onclick:() => { S.intent = 'learn'; save(); }}, 'Start free: create an account')));
}
function intentWhy() {
  const intent = S.intent || 'build', r = quoteRange(S.quote);
  return {build:`Your quote (${jmd(r.lo)} – ${jmd(r.hi)}) is saved to your workspace.`, audit:S.audit ? `Your Quick Scan of ${S.audit.url} (score ${S.audit.score}) is saved to your workspace.` : 'Your audits are saved to your workspace.', learn:'Your course progress is saved to your workspace.', services:'Your service order is kept. Send it from your workspace in one tap.'}[intent];
}
function whatsappFlow(mode) {
  if (L()) return L().whatsapp(mode);
  const body = el('div', {class:'form'});
  const step1 = () => { body.textContent = '';
    const f = el('form', {class:'form', onsubmit:e => { e.preventDefault(); const phone = new FormData(f).get('phone').trim(); if (phone.replace(/\D/g, '').length < 7) { toast('Enter your WhatsApp number'); return; } step2(phone); }},
      el('label', null, 'Your WhatsApp number', el('input', {name:'phone', type:'tel', inputmode:'tel', autocomplete:'tel', placeholder:'+1 876 555 0123', required:true})), el('button', {class:'btn primary', type:'submit', style:'min-height:48px'}, 'Send me a code'));
    body.append(el('p', {class:'muted', style:'margin:0'}, 'We send a 6-digit code to your WhatsApp. No password needed.'), f); };
  const step2 = phone => { body.textContent = ''; const code = String(100000 + (hash(phone) % 900000));
    const needName = mode === 'signup' || !S.user;
    const f = el('form', {class:'form', onsubmit:e => { e.preventDefault(); const x = Object.fromEntries(new FormData(f)); if (x.code.trim() !== code) { toast('That code is not right'); return; }
      closeDrawer(); if (S.user && mode === 'login') { location.hash = '#/app'; return; } createAccount({first:x.first, last:x.last, business:x.business, email:'', phone}, S.intent || 'build', 'WhatsApp sign-up'); }},
      el('div', {class:'linkbox'}, `Demo: your code is ${code} (in the live app it arrives on WhatsApp)`),
      el('label', null, '6-digit code', el('input', {name:'code', inputmode:'numeric', autocomplete:'one-time-code', maxlength:'6', required:true})),
      needName ? [el('div', {class:'two'}, el('label', null, 'First name', el('input', {name:'first', required:true})), el('label', null, 'Last name', el('input', {name:'last', required:true}))), el('label', null, 'Business name', el('input', {name:'business', required:true}))] : null,
      el('button', {class:'btn primary', type:'submit', style:'min-height:48px'}, needName ? 'Verify and create account' : 'Verify and log in'));
    body.append(el('p', {class:'muted', style:'margin:0'}, `Code sent to ${phone}.`), f); };
  step1(); openDrawer(mode === 'login' ? 'Log in with WhatsApp' : 'Sign up with WhatsApp', body);
}
function vSignup() {
  const intent = S.intent || 'build';
  const f = el('form', {class:'form', onsubmit:e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); if (!x.agree) { toast('Please accept the terms to continue'); return; } if (L()) { L().signUp(x, intent); return; } createAccount({first:x.first, last:x.last, business:x.business, email:x.email}, intent, 'Website sign-up'); }},
    el('div', {class:'two'}, el('label', null, 'First name', el('input', {name:'first', required:true, autocomplete:'given-name'})), el('label', null, 'Last name', el('input', {name:'last', required:true, autocomplete:'family-name'}))),
    el('label', null, 'Business name', el('input', {name:'business', required:true, placeholder:'Or your name if you are just starting'})),
    el('label', null, 'Email', el('input', {name:'email', type:'email', required:true, autocomplete:'email'})),
    el('label', null, 'Password', el('input', {name:'pw', type:'password', required:true, minlength:'8', autocomplete:'new-password'})),
    el('label', {class:'checks2', style:'display:flex;gap:8px;align-items:flex-start'}, el('input', {type:'checkbox', name:'agree'}), el('span', null, 'I agree to the Terms and Privacy Policy (drafts for this prototype).')),
    el('button', {class:'btn primary', type:'submit', style:'justify-content:center;min-height:48px'}, 'Create my free account'));
  return el('div', null, siteNav(), el('div', {class:'auth'},
    el('div', {class:'progress-steps', 'aria-hidden':'true'}, el('i', {class:'on'}), el('i', {class:'on'}), el('i', {class:'on'})),
    el('h1', null, 'Create your free account'), el('div', {class:'why'}, intentWhy()),
    el('button', {class:'btn oauth', type:'button', onclick:() => whatsappFlow('signup')}, 'Continue with WhatsApp'),
    el('button', {class:'btn oauth', type:'button', onclick:() => L() ? L().google() : createAccount({first:'Sample', last:'User', business:'Sample Business', email:'sample@example.com'}, intent, 'Google sign-up')}, 'Continue with Google'),
    el('div', {class:'or'}, 'or with email'), f, el('p', {class:'muted', style:'margin-top:14px'}, 'Already have an account? ', el('a', {href:'#/login'}, 'Log in'))));
}
function createAccount(u, intent, source) {
  S.user = Object.assign({}, u, {since:now(), invited:false}); S.intent = intent; S.plan = 'free'; S.seats = 1; S.upsellSeen = false;
  const r = quoteRange(S.quote);
  S.project = intent === 'build' ? {name:(TYPES.find(t => t.id === S.quote.type) || TYPES[0]).label, stage:1, lo:r.lo, hi:r.hi, deposit:Math.round(r.lo / 2), paid:false, pending:null, files:[], history:[]} : null;
  S.crm = {contacts:[{name:`${u.first} ${u.last}`, company:u.business, note:'You'}], deals:[], tasks:[]};
  S.care = null;
  S.messages = [{from:'iCelestial', text:`Welcome to iCelestial, ${u.first}. Your ${intent === 'build' ? 'project' : intent === 'audit' ? 'audits' : intent === 'services' ? 'service orders' : 'courses'}, payments and messages live here, plus a free CRM for your own customers.`, at:now()}];
  S.leads.forEach(l => delete l.you);
  S.leads.unshift({name:`${u.first} ${u.last}`, business:u.business, intent, source, at:now(), status:intent === 'build' ? 'Quote saved' : intent === 'audit' ? 'Quick Scan saved' : intent === 'services' ? 'Service order' : 'Course started', value:intent === 'build' ? r.lo : 0, you:true});
  save(); location.hash = '#/app'; toast('Account created. Welcome to your workspace.');
}
function vLogin() {
  if (S.user && L()) { setTimeout(() => L().home(), 0); return el('div'); }
  return el('div', null, siteNav(), el('div', {class:'auth'}, el('h1', null, 'Log in'),
    el('button', {class:'btn oauth', type:'button', onclick:() => whatsappFlow('login')}, 'Log in with a WhatsApp code'),
    el('button', {class:'btn oauth', type:'button', onclick:() => { if (L()) return L().google(); if (S.user) location.hash = '#/app'; else toast('No account on this device yet.'); }}, 'Continue with Google'),
    el('div', {class:'or'}, 'or with email'),
    el('form', {class:'form', onsubmit:e => { e.preventDefault(); if (L()) { const x = Object.fromEntries(new FormData(e.target)); L().login(x.email, x.pw); return; } if (S.user) location.hash = '#/app'; else toast('No account on this device yet. Create one, or accept an invite.'); }},
      el('label', null, 'Email', el('input', {name:'email', type:'email', required:true, autocomplete:'email'})), el('label', null, 'Password', el('input', {name:'pw', type:'password', required:true, autocomplete:'current-password'})), el('button', {class:'btn primary', type:'submit', style:'justify-content:center;min-height:48px'}, 'Log in')),
    el('p', {class:'muted', style:'margin-top:14px'}, 'New here? ', el('a', {href:'#/'}, 'Choose what you want to do'))));
}
function vInvite() {
  if (L()) return L().inviteView();
  const inv = S.invites.find(i => i.status !== 'Accepted');
  return el('div', null, siteNav(), el('div', {class:'auth'}, el('h1', null, 'Accept your invite'),
    inv ? el('div', {class:'why'}, `iCelestial invited ${inv.client}. Your builds, invoices and care reports are already in your workspace.`) : el('div', {class:'why'}, 'No open invites. Ask iCelestial to send one, or create an account.'),
    inv ? el('form', {class:'form', onsubmit:e => { e.preventDefault(); acceptInvite(inv, Object.fromEntries(new FormData(e.target))); }},
      el('label', null, 'Invite code', el('input', {name:'code', value:inv.code, required:true})),
      el('div', {class:'two'}, el('label', null, 'First name', el('input', {name:'first', required:true, value:'Sample'})), el('label', null, 'Last name', el('input', {name:'last', required:true, value:'Admin'}))),
      el('label', null, 'Set a password', el('input', {type:'password', required:true, minlength:'8', value:'samplepass', autocomplete:'new-password'})),
      el('button', {class:'btn primary', type:'submit', style:'justify-content:center;min-height:48px'}, 'Join my workspace')) : el('a', {class:'btn primary', href:'#/'}, 'Get started')));
}
function acceptInvite(inv, x) {
  if (x.code.trim().toUpperCase() !== inv.code) { toast('That code does not match the invite'); return; }
  inv.status = 'Accepted';
  S.user = {first:x.first, last:x.last, business:inv.client, email:inv.email, since:now(), invited:true, csq:!!inv.csq}; S.intent = 'build'; S.plan = 'free'; S.seats = 1; S.upsellSeen = false;
  if (inv.csq) {
    S.project = {name:'Platform care and next phase', stage:5, lo:0, hi:0, deposit:0, paid:true, pending:null, files:[], history:[
      {what:'CSQ web platform', status:'Launched (complete 28 Oct 2026)'}, {what:'Leagues & Tournaments module', status:'Delivered'}, {what:'Desktop app', status:'Live, on App Care'}, {what:'Android app', status:'Live, on App Care'}, {what:'Ticketing checkout', status:'Waiting on a component from CSQ'}]};
    S.care = [{name:'Site Care and App Care', note:'Monthly, as agreed, due the 28th'}];
    S.crm = {contacts:[{name:`${x.first} ${x.last}`, company:inv.client, note:'You'}, {name:'Sample league organiser', company:'League (sample)', note:'Partner programme'}, {name:'Sample sponsor', company:'Sponsor (sample)', note:'Renewal due'}],
      deals:[{name:'Sponsor renewal (sample)', stage:'Talking', value:150000}, {name:'New league on the platform (sample)', stage:'New', value:0}], tasks:[{title:'Follow up partner sign-ups (sample)', done:false}]};
  } else {
    S.project = {name:'Website (sample)', stage:2, lo:80000, hi:80000, deposit:40000, paid:true, pending:null, files:[], history:[{what:'Website (sample)', status:'In build'}]};
    S.crm = {contacts:[{name:`${x.first} ${x.last}`, company:inv.client, note:'You'}], deals:[], tasks:[]};
  }
  S.messages = [{from:'iCelestial', text:inv.csq ? `Welcome, ${x.first}. Everything we have built for CSQ is here. Run CSQ's sponsors, partners and leagues in your CRM. Upgrade when you want IRIS connected to your apps; it replaces the separate CRM build.` : `Welcome, ${x.first}. Your project is already here.`, at:now()}];
  S.leads.forEach(l => delete l.you);
  S.leads.unshift({name:`${x.first} ${x.last}`, business:inv.client, intent:'existing client', source:'Invite', at:now(), status:'Invite accepted', value:0, you:true});
  save(); location.hash = '#/app'; toast('Invite accepted');
}

/* ---------- Workspace & Tiered Staff Workspaces ---------- */
const PNAV_HOME = ['Home', [['home','Home'],['project','My project'],['services','Services'],['audits','Audits'],['academy','Academy']]];
const PNAV_CLIENT = [PNAV_HOME, ['Your business', [['crm','CRM'],['messages','Messages'],['billing','Billing'],['upgrade','Upgrade']]]];
const PNAV_STAFF_EXEC = [PNAV_HOME, ['Company', [['ceo','CEO dashboard'],['team','Team'],['messages','Messages'],['billing','Billing'],['upgrade','Upgrade']]]];
const PNAV_STAFF_MGR = [['Your team', [['manage','Team dashboard'],['team','Team'],['messages','Messages']]]];
const PNAV_STAFF_EMP = [['Your work', [['work','My work'],['team','Team'],['messages','Messages']]]];
const PNAV_STAFF_CON = [['Project', [['contractor','Assigned project']]]];
let upsellTimer = null;
function portal(sub) {
  const H = window.ICEL_HIER;
  const staffRoutes = ['ceo', 'manage', 'work', 'contractor', 'team', 'staff'];
  if (!L() && staffRoutes.includes(sub) && !S.user) {
    S.user = { first: 'Czedale', last: 'Heath', business: 'iCelestial', email: 'info@icelestial.com', since: now(), protoStaff: true };
    save();
  }
  if (!S.user) { location.hash = '#/'; return el('div'); }
  const isLiveStaff = !!(L() && L().staff && L().staff());
  const isProtoStaff = !L() && (!!S.user.protoStaff || staffRoutes.includes(sub));
  const staff = isLiveStaff || isProtoStaff;
  const tier = staff && H ? H.activeTier() : (staff ? 'executive' : 'client');
  const OF = !staff && L() && window.ICEL_OFFICE;
  if (OF && !OF.org()) return OF.welcome();
  const PNAV_ORG = OF ? [PNAV_HOME, ['Dashboards', OF.items()], ['Account', [['messages','Messages'],['billing','Billing'],['upgrade','Upgrade']]]] : null;
  const PNAV = !staff ? (PNAV_ORG || PNAV_CLIENT) : (tier === 'executive' ? PNAV_STAFF_EXEC : tier === 'manager' ? PNAV_STAFF_MGR : tier === 'employee' ? PNAV_STAFF_EMP : PNAV_STAFF_CON);
  if (!staff && staffRoutes.includes(sub)) sub = 'home';
  if (!staff && sub === 'home' && window.ICEL_STORE && window.ICEL_STORE.pending()) { window.ICEL_STORE.clearPending(); sub = 'services'; history.replaceState(null, '', '#/app/services'); setTimeout(() => toast('Your order is waiting. Check it and send it to the team.'), 300); }
  if (staff && (sub === 'staff' || sub === 'crm')) sub = tier === 'executive' ? 'ceo' : tier === 'manager' ? 'manage' : 'work';
  if (staff && tier === 'manager' && sub === 'ceo') sub = 'manage';
  if (staff && tier === 'employee' && (sub === 'ceo' || sub === 'manage')) sub = 'work';
  if (staff && tier === 'contractor' && sub !== 'contractor') sub = 'contractor';
  const nav = el('nav', {class:'nav'}, PNAV.map(([g, items]) => [el('div', {class:'nav-group'}, g), items.map(([id, l]) => el('a', {href:`#/app/${id}`, class:id === 'upgrade' && S.plan === 'free' && !staff ? 'up' : null, 'aria-current':sub === id ? 'page' : null}, l))]));
  const mnav = el('nav', {class:'mnav', 'aria-label':'Your workspace'}, PNAV.flatMap(([, items]) => items).map(([id, l]) => el('a', {href:`#/app/${id}`, 'aria-current':sub === id ? 'page' : null}, l)));
  const views = {
    services:() => window.ICEL_STORE ? window.ICEL_STORE.view(storeApi()) : pHome(),
    home:pHome, project:pProject, audits:pAudits, academy:pAcademy, crm:pCrm, billing:pBilling, messages:pMessages, upgrade:pUpgrade, apps:pApps,
    ceo:() => L() ? L().ceoBody() : H.viewExecutive(render),
    manage:() => H.viewManager(render),
    work:() => H.viewEmployee(render),
    contractor:() => H.viewContractor(render),
    team:() => H ? H.viewTeam(render) : L().teamBody()
  };
  if (OF) ['marketing','operations','finance','sales','hr','admin'].forEach(id => { views[id] = () => OF.view(id); });
  const titles = {
    home:`Hello, ${S.user.first}`, project:'My project', services:'Services', audits:'Audits', academy:'Academy', crm:'CRM', billing:'Billing', messages:'Messages', upgrade:'Upgrade your CRM', apps:'Connected apps',
    ceo:'CEO dashboard', manage:'Team dashboard', work:'My work', contractor:'Assigned project', team:'Team'
  };
  if (staff) titles.crm = 'My CRM';
  if (OF) ['marketing','operations','finance','sales','hr','admin'].forEach(id => { titles[id] = `${OF.title(id)} dashboard`; });
  const subs = {
    ceo:'Your business at a glance: money, pipeline, work and the plan',
    manage:'Your team\u2019s projects, client requests and workload',
    work:'Your assigned tasks, project checklists, and daily work log',
    contractor:'Your project',
    team:'Who\u2019s on the team, who they report to and what they work on',
    crm:staff ? 'Your contacts, deals and tasks' : '',
    services:'Order websites, add-ons, automation and brand work. The team replies with your written quote.'
  };
  if (OF) ['marketing','operations','finance','sales','hr','admin'].forEach(id => { subs[id] = OF.sub(id); });
  if (!staff) armUpsell(sub); else clearTimeout(upsellTimer);
  const tierLabel = { executive:'iCelestial · Executive', manager:'iCelestial · Manager', employee:'iCelestial · Team', contractor:'iCelestial · Contractor' }[tier] || 'iCelestial team';
  return el('div', {class:'app portal'},
    el('aside', {class:'side'}, el('div', {class:'brand'}, (OF && OF.brandLogo(30)) || logo(30), el('div', null, el('b', null, OF ? 'IRIS' : 'iCelestial'), el('span', null, OF ? OF.org().name : S.user.business))),
      el('div', {class:'plan'}, staff ? tierLabel : OF && OF.trialing() ? `Free trial · ${OF.trialDays()} days left` : `${planOf().name} plan${S.plan !== 'free' ? ` · ${S.seats} user${S.seats > 1 ? 's' : ''}` : ''}`),
      staff && H ? H.sidebarControls(render) : null,
      nav,
      el('div', {class:'foot'}, el('button', {class:'btn ghost sm', onclick:() => { if (L()) return L().logout(); S.user = null; save(); location.hash = '#/'; }}, 'Log out'))),
    el('div', {class:'main'}, el('header', {class:'top'}, el('div', null, el('h1', null, titles[sub] || 'Home'), el('div', {class:'sub'}, subs[sub] || S.user.business)), el('div', {class:'grow'}), staff ? null : el('span', {class:'preview-badge'}, OF && OF.trialing() ? 'Free trial' : `${planOf().name} plan`)),
      mnav, el('main', {class:'view'}, OF ? OF.banner() : null, (views[sub] || pHome)())));
}
/* Upgrade slide-over: on the free plan, about 30 seconds after arriving in the workspace; once per session */
function armUpsell(sub) {
  clearTimeout(upsellTimer);
  if (!S.user || S.plan !== 'free' || sub === 'upgrade' || sessionStorage.getItem('icel-upsell-shown')) return;
  upsellTimer = setTimeout(showUpsell, 30000);
}
function showUpsell() {
  if (!S.user || S.plan !== 'free' || !location.hash.startsWith('#/app') || (L() && L().staff && L().staff())) return;
  try { sessionStorage.setItem('icel-upsell-shown', '1'); } catch (e) {}
  const box = $('upsell'); box.textContent = '';
  box.append(el('button', {class:'btn ghost sm x', onclick:hideUpsell, 'aria-label':'Close'}, '✕'),
    el('h3', null, 'Upgrade your CRM'), el('p', {class:'muted', style:'margin:0'}, `Run ${S.user.csq ? 'CSQ' : 'your business'} from here, for ${usd(15)} per user a month.`),
    el('ul', null, el('li', null, 'Connect WhatsApp Business, Gmail, Instagram, Google Calendar and QuickBooks'), el('li', null, 'Unlimited contacts and pipelines'), el('li', null, 'IRIS drafts replies and chases payments (Business plan)')),
    el('div', {class:'opts'}, el('a', {class:'btn primary', href:'#/app/upgrade', onclick:hideUpsell}, 'See plans'), el('button', {class:'btn ghost', onclick:hideUpsell}, 'Not now')));
  box.hidden = false; requestAnimationFrame(() => box.classList.add('open'));
}
function hideUpsell() { const b = $('upsell'); if (!b) return; b.classList.remove('open'); setTimeout(() => { b.hidden = true; }, 350); }

function nextSteps() {
  const p = S.project, i = S.intent;
  if (S.user && S.user.csq) return [['Account joined', true], ['Check your builds and care reports', true], ['Add your partners and sponsors to the CRM', S.crm.contacts.length > 3], ['Upgrade to connect your apps', S.plan !== 'free']];
  if (i === 'build' && p) return [['Account created', true], ['Confirm your quote', !!p.confirmed || p.stage > 1], ['Pay the 50% deposit', p.paid], ['Send your logo, photos and text', p.files.length > 0], ['Review the first draft', p.stage > 3]];
  if (i === 'audit') return [['Account created', true], ['Quick Scan saved', !!S.audit], ['Get the Complete Audit (US$29)', !!(S.audit && S.audit.full)], ['Book a call about the fixes', false]];
  return [['Account created', true], ['Start your first course', Object.keys(S.courses).length > 0], ['Finish a course', Object.values(S.courses).some(v => v >= 3)]];
}
const kpi = (v, l) => el('div', {class:'kpi'}, el('b', {class:'num'}, v), el('span', null, l));
const STAGES = ['Quote', 'Deposit', 'Build', 'Review', 'Launch', 'Care'];
function stagesBar(cur) { if (L() && S.project && S.project.live) return L().stagesBar(cur); return el('div', {class:'stages', role:'list', 'aria-label':'Project stages'}, STAGES.map((s, i) => el('div', {role:'listitem', class:i < cur ? 'done' : i === cur ? 'now' : ''}, s))); }
function pHome() {
  const steps = nextSteps(), done = steps.filter(s => s[1]).length;
  const list = el('div', null, el('div', {style:'padding:12px 16px 4px'}, el('div', {style:'display:flex;justify-content:space-between'}, el('strong', null, `${done} of ${steps.length} done`), el('span', {class:'muted num'}, `${Math.round(done / steps.length * 100)}%`)), el('div', {class:'bar', style:'height:8px;margin-top:6px'}, el('i', {style:`width:${Math.round(done / steps.length * 100)}%`}))),
    steps.map(([t, d]) => el('div', {class:'check' + (d ? ' done' : '')}, el('i', null, d ? '✓' : ''), el('span', {class:'t'}, t))));
  const p = S.project;
  return el('div', {class:'grid'},
    p && p.celebrate ? celebrateCard(p) : null,
    el('div', {class:'grid g-2'},
      el('section', {class:'panel'}, el('header', null, el('h2', null, 'Your next steps')), list),
      el('section', {class:'panel'}, el('header', null, el('h2', null, p ? p.name : 'Start something')), el('div', {class:'body'}, p ? [stagesBar(p.stage), el('p', {class:'muted'}, p.pending ? `Deposit ${p.pending.method === 'paypal' ? 'payment link sent' : 'invoice sent'}; waiting for it to land.` : p.paid ? (p.stage >= 5 ? 'Live and on Care.' : 'Deposit received. The team is building.') : `Deposit due to start: ${both(p.deposit)}`), el('a', {class:'btn', href:'#/app/project'}, 'Open project')]
        : [el('p', {class:'muted', style:'margin-top:0'}, 'No project yet.'), el('a', {class:'btn primary', href:'#/start/build'}, 'Start a project')]))),
    el('div', {class:'grid g-kpi'}, kpi(`${S.crm.contacts.length}${S.plan === 'free' ? ' / 100' : ''}`, 'Contacts in your CRM'), kpi(String(S.crm.deals.length), 'Deals'), kpi(String(S.crm.tasks.filter(t => !t.done).length), 'Open tasks')),
    S.plan === 'free' ? upsell() : null);
}
function celebrateCard(p) {
  const msg = {build:['Your build has started', 'The deposit landed. You will see the first draft here.'], launch:['You are live', 'Your site is launched and on Care. Welcome to iCelestial.']}[p.celebrate];
  return el('section', {class:'celebrate', role:'status'}, el('div', null, el('b', null, msg[0]), el('span', null, msg[1])), el('button', {class:'btn', onclick:() => { p.celebrate = null; save(); render(); }}, 'Thanks'));
}
function upsell() {
  return el('section', {class:'panel'}, el('header', null, el('h2', null, S.user && S.user.csq ? 'Run CSQ from here' : 'Run your business from here'), el('div', {class:'grow'}), el('a', {class:'btn primary', href:'#/app/upgrade'}, 'Upgrade your CRM')),
    el('div', {class:'body'}, el('div', {class:'locked'}, [['Connect your apps','WhatsApp Business, Gmail, Instagram, Google Calendar, QuickBooks','Pro'],['No limits','Unlimited contacts and pipelines, and your team','Pro'],['IRIS works for you','Routes new work, drafts replies, chases payments','Business'],['Your workflows','Custom workflows and the sports-league module','Business']].map(([b, s, t]) => el('div', {class:'lock'}, el('b', null, b), s, el('div', null, el('span', {class:'tag L2', style:'margin:8px 0 0'}, `${t} plan`)))))));
}
function pProject() {
  if (L()) return L().project();
  const p = S.project;
  if (!p) return el('div', {class:'panel'}, el('div', {class:'body'}, el('p', {style:'margin-top:0'}, 'No project yet.'), el('a', {class:'btn primary', href:'#/start/build'}, 'Get a price')));
  const hist = p.history && p.history.length ? el('section', {class:'panel'}, el('header', null, el('h2', null, 'Built with iCelestial')), el('ul', {class:'rows'}, p.history.map(h => el('li', null, el('span', {class:'dot ok'}), el('div', null, el('div', {class:'t'}, h.what), el('div', {class:'m'}, h.status)))))) : null;
  let actions = null;
  if (p.stage <= 1 && !p.pending) actions = el('div', {class:'opts', style:'margin-top:14px'}, el('button', {class:'btn', onclick:() => { p.confirmed = true; save(); render(); toast('Quote confirmed'); }}, p.confirmed ? 'Quote confirmed ✓' : 'Confirm quote'), el('button', {class:'btn primary', onclick:payDeposit}, `Pay deposit ${both(p.deposit)}`));
  else if (p.pending) actions = el('div', {style:'margin-top:14px'}, el('p', {class:'muted', style:'margin:0 0 8px'}, p.pending.method === 'paypal' ? `PayPal payment link ${p.pending.ref} sent. Waiting for payment.` : `Invoice ${p.pending.ref} issued for bank transfer. The team confirms when it lands.`), el('div', {class:'opts'}, el('button', {class:'btn', onclick:() => showPending(p)}, p.pending.method === 'paypal' ? 'Open payment link' : 'View invoice')));
  else if (p.stage === 2) actions = el('div', {class:'opts', style:'margin-top:14px'}, el('span', {class:'muted', style:'align-self:center'}, 'The team is building.'), el('button', {class:'btn', onclick:() => { p.stage = 3; S.messages.push({from:'iCelestial', text:'Your first draft is ready to review in My project.', at:now()}); save(); render(); }}, 'Prototype: skip to first draft'));
  else if (p.stage === 3) actions = el('div', {class:'opts', style:'margin-top:14px'}, el('button', {class:'btn primary', onclick:() => { p.stage = 5; p.celebrate = 'launch'; save(); location.hash = '#/app/home'; }}, 'Approve and launch'), el('button', {class:'btn', onclick:() => { S.messages.push({from:'me', text:'I have some changes to the draft.', at:now()}); save(); location.hash = '#/app/messages'; }}, 'Ask for changes'));
  return el('div', {class:'grid'},
    el('section', {class:'panel'}, el('header', null, el('h2', null, p.name), el('div', {class:'grow'}), p.lo ? el('span', {class:'num muted'}, p.lo === p.hi ? jmd(p.lo) : `${jmd(p.lo)} – ${jmd(p.hi)}`) : null),
      el('div', {class:'body'}, stagesBar(p.stage), actions)),
    el('section', {class:'panel'}, el('header', null, el('h2', null, 'Files'), el('div', {class:'grow'}), el('label', {class:'btn sm'}, 'Upload', el('input', {type:'file', class:'sr', multiple:true, onchange:e => { [...e.target.files].forEach(f => p.files.push({name:f.name, at:now()})); save(); render(); toast('Uploaded (stays on this device in the prototype)'); }}))),
      p.files.length ? el('ul', {class:'rows'}, p.files.map(f => el('li', null, el('span', {class:'dot ac'}), el('div', {class:'t'}, f.name), el('div', {class:'r m'}, ago(f.at))))) : el('div', {class:'empty'}, 'Logo, photos and page text go here.')),
    hist);
}
/* Deposit: the client picks PayPal or bank transfer; IRIS generates a payment link or an invoice to match */
function payDeposit() {
  if (L()) return L().deposit();
  const p = S.project;
  const f = el('form', {class:'form', onsubmit:e => { e.preventDefault(); const m = new FormData(f).get('method'); S.seq += 1;
    p.pending = m === 'paypal' ? {method:'paypal', ref:`ICL-PL-${S.seq}`, at:now()} : {method:'bank', ref:`INV-${new Date().getFullYear()}-${S.seq}`, at:now()};
    const l = myLead(); if (l) { l.status = m === 'paypal' ? 'PayPal link sent' : 'Invoice sent (bank transfer)'; l.pendingRef = p.pending.ref; l.method = m; }
    save(); showPending(p); render(); }},
    el('p', {style:'margin:0'}, `Deposit: ${both(p.deposit)}, 50% of the low end of your range. Choose how you want to pay.`),
    el('div', {class:'pay-opts', role:'radiogroup', 'aria-label':'Payment method'},
      el('label', {class:'pay-opt'}, el('input', {type:'radio', name:'method', value:'paypal', checked:true}), el('div', null, el('b', null, 'PayPal (card or PayPal balance)'), el('span', null, `We generate a payment link for ${usdJ(p.deposit)}. PayPal charges in US$.`))),
      el('label', {class:'pay-opt'}, el('input', {type:'radio', name:'method', value:'bank'}), el('div', null, el('b', null, 'Bank transfer'), el('span', null, `We generate an invoice for ${jmd(p.deposit)} with our bank details.`)))),
    el('button', {class:'btn primary', type:'submit', style:'min-height:48px'}, 'Generate'));
  openDrawer('Pay your deposit', f);
}
function showPending(p) {
  const pd = p.pending; if (!pd) return;
  if (pd.method === 'paypal') {
    const link = `https://www.paypal.com/invoice/p/#${pd.ref}`;
    openDrawer('Your PayPal payment link', el('div', {class:'form'}, el('p', {style:'margin:0'}, `Deposit ${usdJ(p.deposit)} (${jmd(p.deposit)}). The link is also sent to your email and appears in Billing.`),
      el('div', {class:'linkbox'}, link), el('p', {class:'muted', style:'margin:0;font-size:13px'}, 'Sample link for the prototype; it does not open PayPal.'),
      el('button', {class:'btn primary', style:'min-height:48px', onclick:() => { settleDeposit(p, 'PayPal'); closeDrawer(); }}, 'Prototype: pay with PayPal')));
  } else {
    const inv = el('div', {class:'invoice'}, el('header', null, el('div', {style:'display:flex;gap:8px;align-items:center'}, (() => { const m = logo(30); m.style.color = '#161616'; return m; })(), el('b', null, 'iCelestial')), el('div', {style:'text-align:right'}, el('strong', null, 'INVOICE'), el('div', null, pd.ref), el('div', null, today()))),
      el('div', {style:'margin-bottom:10px'}, el('strong', null, 'Bill to: '), S.user.business),
      el('table', null, el('thead', null, el('tr', null, el('th', null, 'Item'), el('th', {class:'n'}, 'Amount'))), el('tbody', null, el('tr', null, el('td', null, `${p.name}: 50% deposit`), el('td', {class:'n'}, jmd(p.deposit))), el('tr', {class:'tot'}, el('td', null, 'Total due'), el('td', {class:'n'}, jmd(p.deposit))))),
      el('p', {style:'margin:10px 0 0;font-size:13px'}, 'Pay by bank transfer to: bank, account name and number appear here in the live version. Use the invoice number as the reference.'));
    openDrawer('Your invoice', el('div', {class:'form'}, inv, el('div', {class:'opts'}, el('button', {class:'btn', onclick:() => toast('PDF download comes with the live build')}, 'Download PDF'), el('button', {class:'btn primary', onclick:() => { pd.sent = true; const l = myLead(); if (l) l.status = 'Transfer sent, awaiting confirmation'; save(); closeDrawer(); render(); toast('Thanks. The team confirms when the transfer lands.'); }}, 'I have sent the transfer'))));
  }
}
function settleDeposit(p, via) {
  p.paid = true; p.stage = 2; p.via = via; p.pending = null; p.celebrate = 'build';
  S.payments.unshift({what:`${p.name} deposit`, amt:p.deposit, via, at:now()});
  const l = myLead(); if (l) { l.status = 'Deposit paid'; l.deposit = true; l.method = via; delete l.pendingRef; }
  S.messages.push({from:'iCelestial', text:`Deposit received by ${via}. Your build has started.`, at:now()});
  save(); if (location.hash.startsWith('#/app')) location.hash = '#/app/home'; render(); toast(`Deposit received by ${via}. The build starts.`);
}
function pAudits() {
  const a = S.audit;
  if (!a) return el('div', {class:'panel'}, el('div', {class:'body'}, el('p', {style:'margin-top:0'}, 'No audits yet.'), el('a', {class:'btn primary', href:'#/start/audit'}, 'Run a free Quick Scan')));
  return el('section', {class:'panel'}, el('header', null, el('h2', null, `Quick Scan: ${a.url}`), el('div', {class:'grow'}), el('span', {class:'num'}, `${a.score} / 100`)),
    el('ul', {class:'rows'}, a.findings.map(f => el('li', null, el('span', {class:'dot L1'}), el('div', {class:'t'}, f)))),
    el('div', {class:'body'}, a.full ? el('p', {style:'margin:0'}, 'Complete Audit ordered. Your report appears here within 2 working days (sample).') :
      el('div', {class:'opts'}, el('button', {class:'btn primary', onclick:() => { a.full = true; save(); render(); toast('Complete Audit ordered with PayPal (simulated)'); }}, 'Complete Audit · US$29'), el('button', {class:'btn', onclick:() => { a.full = true; save(); render(); toast('Audit + Action Plan ordered (simulated)'); }}, 'Audit + Action Plan · US$79'))));
}
function pAcademy() {
  return el('div', {class:'grid g-kpi'}, COURSES.map(c => { const done = S.courses[c.id] || 0; return el('div', {class:'kpi'}, el('strong', {style:'font-size:17px'}, c.title), el('span', null, `${done} of ${c.lessons} lessons · free`),
    el('div', {class:'bar', style:'margin:8px 0'}, el('i', {style:`width:${Math.round(done / c.lessons * 100)}%`})),
    el('button', {class:'btn sm', disabled:done >= c.lessons, onclick:() => { S.courses[c.id] = Math.min(c.lessons, done + 1); save(); render(); if (S.courses[c.id] === c.lessons) toast('Course complete. Nice work.'); }}, done >= c.lessons ? 'Completed' : done ? 'Next lesson' : 'Start')); }));
}
function pCrm() {
  if (L()) return L().crm();
  const c = S.crm, free = S.plan === 'free', cap = free ? 100 : Infinity;
  const addC = el('form', {class:'form', style:'grid-template-columns:1fr 1fr auto;display:grid;align-items:end', onsubmit:e => { e.preventDefault(); if (c.contacts.length >= cap) { toast('The free plan holds 100 contacts. Upgrade for unlimited.'); return; } const x = Object.fromEntries(new FormData(e.target)); c.contacts.push({name:x.name, company:x.company, note:''}); save(); render(); }},
    el('label', null, 'Name', el('input', {name:'name', required:true})), el('label', null, 'Company', el('input', {name:'company'})), el('button', {class:'btn', type:'submit'}, 'Add'));
  const stages = ['New', 'Talking', 'Won'];
  const board = el('div', {class:'board-mini'}, stages.map(s => el('div', {class:'colm'}, el('h4', null, s), c.deals.filter(d => d.stage === s).map(d => el('div', {class:'cardm'}, el('div', null, d.name), d.value ? el('div', {class:'muted num', style:'font-size:12.5px'}, jmd(d.value)) : null, s !== 'Won' ? el('button', {class:'btn ghost sm', style:'padding:2px 0', onclick:() => { d.stage = stages[stages.indexOf(s) + 1]; save(); render(); if (d.stage === 'Won') toast('Deal won.'); }}, `Move to ${stages[stages.indexOf(s) + 1]}`) : null)))));
  const addD = el('form', {class:'form', style:'grid-template-columns:1fr 1fr auto;display:grid;align-items:end;margin-top:12px', onsubmit:e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); c.deals.push({name:x.name, stage:'New', value:Number(x.value) || 0}); save(); render(); }},
    el('label', null, 'Deal', el('input', {name:'name', required:true})), el('label', null, 'Value (J$)', el('input', {name:'value', type:'number', min:'0'})), el('button', {class:'btn', type:'submit'}, 'Add'));
  const tl = el('ul', {class:'rows'}, c.tasks.map(t => el('li', null, el('input', {type:'checkbox', checked:t.done, 'aria-label':t.title, onchange:() => { t.done = !t.done; save(); render(); }}), el('div', {class:'t', style:t.done ? 'text-decoration:line-through;color:var(--ink-3)' : ''}, t.title))));
  const addT = el('form', {class:'form', style:'grid-template-columns:1fr auto;display:grid;align-items:end;padding:12px 16px', onsubmit:e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); c.tasks.push({title:x.title, done:false}); save(); render(); }}, el('label', null, 'Task', el('input', {name:'title', required:true})), el('button', {class:'btn', type:'submit'}, 'Add'));
  return el('div', {class:'grid'},
    el('div', {class:'grid g-2'},
      el('section', {class:'panel'}, el('header', null, el('h2', null, 'Contacts'), el('div', {class:'grow'}), el('span', {class:'muted num'}, free ? `${c.contacts.length} of 100` : String(c.contacts.length))),
        el('ul', {class:'rows'}, c.contacts.map(x => el('li', null, el('span', {class:'dot ac'}), el('div', null, el('div', {class:'t'}, x.name), el('div', {class:'m'}, [x.company, x.note].filter(Boolean).join(' · ')))))), el('div', {class:'body'}, addC)),
      el('section', {class:'panel'}, el('header', null, el('h2', null, free ? 'Pipeline (1 on Free)' : 'Pipeline')), el('div', {class:'body'}, board, addD))),
    el('section', {class:'panel'}, el('header', null, el('h2', null, 'Tasks')), c.tasks.length ? tl : el('div', {class:'empty'}, 'No tasks yet.'), addT),
    free ? upsell() : el('section', {class:'panel'}, el('header', null, el('h2', null, S.plan === 'business' ? 'IRIS is on' : 'Your apps'), el('div', {class:'grow'}), el('a', {class:'btn', href:'#/app/apps'}, 'Connected apps')), el('div', {class:'body muted'}, S.plan === 'business' ? 'IRIS triages new work from your connected apps, drafts replies for you to send, and flags payments and deadlines. (Simulated here.)' : 'Your connected apps feed this CRM. Upgrade to Business for IRIS routing and drafts.')));
}
function pBilling() {
  if (L()) return L().billing();
  const p = S.project, rows = [];
  if (p && p.deposit) rows.push([`${p.name}: deposit`, p.paid ? `Paid (${p.via || 'recorded'})` : p.pending ? (p.pending.method === 'paypal' ? `PayPal link ${p.pending.ref}` : `Invoice ${p.pending.ref}${p.pending.sent ? ', transfer sent' : ''}`) : 'Due', both(p.deposit)]);
  (S.care || []).forEach(c => rows.push([c.name, c.note, 'As agreed']));
  if (S.plan !== 'free') rows.push([`${planOf().name} plan · ${S.seats} user${S.seats > 1 ? 's' : ''}`, 'Monthly by PayPal', `${usd(planOf().usd * S.seats)} a month`]);
  return el('section', {class:'panel'}, el('header', null, el('h2', null, 'Invoices and payments')),
    rows.length ? el('div', {class:'tbl-wrap'}, el('table', null, el('thead', null, el('tr', null, el('th', null, 'Item'), el('th', null, 'Status'), el('th', {class:'n'}, 'Amount'))), el('tbody', null, rows.map(r => el('tr', null, el('td', null, r[0]), el('td', null, r[1]), el('td', {class:'n'}, r[2])))))) : el('div', {class:'empty'}, 'Nothing billed yet.'));
}
function pMessages() {
  const box = el('div', {class:'thread'}, S.messages.map(m => el('div', {class:'msg' + (m.from === 'me' ? ' me' : '')}, m.text, el('small', null, `${m.from === 'me' ? 'You' : 'iCelestial'} · ${ago(m.at)}`))));
  const f = el('form', {class:'form', style:'display:grid;grid-template-columns:1fr auto;gap:8px;padding:12px 16px;border-top:1px solid var(--hair)', onsubmit:e => { e.preventDefault(); const t = new FormData(e.target).get('t').trim(); if (!t) return; if (L()) { L().message(t); return; } S.messages.push({from:'me', text:t, at:now()});
    S.messages.push({from:'iCelestial', text:'Got it. IRIS logged this for the team; you get a reply within 30 minutes during business hours (sample auto-reply).', at:now()}); save(); render(); }},
    el('label', {class:'sr', for:'msg'}, 'Message'), el('input', {id:'msg', name:'t', placeholder:'Write to the iCelestial team', autocomplete:'off'}), el('button', {class:'btn primary', type:'submit'}, 'Send'));
  return el('section', {class:'panel'}, el('header', null, el('h2', null, 'iCelestial team')), box, f);
}
function pUpgrade() {
  const seatsRow = el('div', {class:'seats'}, el('span', null, 'Users'), el('button', {type:'button', 'aria-label':'Fewer users', onclick:() => { S.seats = Math.max(1, S.seats - 1); save(); render(); }}, '−'), el('b', {class:'num', 'aria-live':'polite'}, S.seats), el('button', {type:'button', 'aria-label':'More users', onclick:() => { S.seats = Math.min(50, S.seats + 1); save(); render(); }}, '+'), el('span', {class:'muted'}, 'Priced per user, per month, billed in US$ by PayPal.'));
  return el('div', null, seatsRow,
    el('div', {class:'plans'}, PLANS.map(p => el('div', {class:'plan-card' + (S.plan === p.id ? ' pick' : '')}, el('h3', null, p.name), el('div', {class:'p num'}, usd(p.usd)), el('div', {class:'muted num'}, p.usd ? `per user a month · ${S.seats} user${S.seats > 1 ? 's' : ''} = ${usd(p.usd * S.seats)}/mo` : '1 user, always free'), el('div', null, p.line), el('ul', null, p.items.map(i => el('li', null, i))),
      S.plan === p.id ? el('span', {class:'tag ok', style:'align-self:flex-start;margin:0'}, 'Your plan') : p.id === 'free' ? null : el('button', {class:'btn' + (p.id === 'pro' ? ' primary' : ''), style:'min-height:48px', onclick:() => subscribe(p)}, `Subscribe with PayPal · ${usd(p.usd * S.seats)}/mo`)))),
    el('p', {class:'muted', style:'margin-top:14px;font-size:13px'}, 'Draft prices for testing. For reference, HubSpot Starter lists US$20 per seat monthly, Zoho CRM Standard US$20 monthly, Pipedrive Lite US$14 billed annually.'));
}
function subscribe(p) {
  if (L()) return L().subscribe(p, S.seats);
  S.plan = p.id; S.upgrades.unshift({business:S.user.business, plan:p.name, seats:S.seats, usd:p.usd * S.seats, at:now()});
  const l = myLead(); if (l) l.status = `Upgraded to ${p.name} (${S.seats} user${S.seats > 1 ? 's' : ''})`;
  hideUpsell(); save(); location.hash = '#/app/apps'; toast(`Subscribed to ${p.name} with PayPal (simulated)`);
}
function pApps() {
  if (S.plan === 'free') { location.hash = '#/app/upgrade'; return el('div'); }
  const APPS = [['whatsapp','WhatsApp Business'],['gmail','Gmail'],['instagram','Instagram'],['gcal','Google Calendar'],['quickbooks','QuickBooks']];
  return el('div', null, el('p', {class:'muted', style:'margin-top:0'}, 'Connect the tools you already use. IRIS reads new messages and bookings, drafts replies for you, and keeps your pipeline current. (Connections are simulated in this prototype.)'),
    el('div', {class:'appgrid'}, APPS.map(([id, n]) => el('div', {class:'appcard'}, el('strong', null, n), el('button', {class:'btn sm' + (S.apps[id] ? '' : ' primary'), onclick:() => { S.apps[id] = !S.apps[id]; save(); render(); if (S.apps[id]) toast(`${n} connected (simulated)`); }}, S.apps[id] ? 'Connected ✓' : 'Connect')))));
}

/* ---------- iCelestial admin ---------- */
function vAdmin() {
  if (L()) return L().admin();
  const week = S.leads.filter(l => Date.now() - new Date(l.at) < 7 * 864e5);
  const mrr = S.upgrades.reduce((s, u) => s + u.usd, 0);
  const p = S.project, awaiting = p && p.pending && p.pending.method === 'bank' && p.pending.sent ? p : null, linkOut = p && p.pending && p.pending.method === 'paypal' ? p : null;
  const tb = el('tbody', null, S.leads.map(l => el('tr', null, el('td', null, el('div', {style:'font-weight:500'}, l.business, l.you ? el('span', {class:'tag ok'}, 'you') : null), el('div', {class:'muted', style:'font-size:12.5px'}, l.name)), el('td', null, l.intent), el('td', null, l.source), el('td', null, l.status), el('td', {class:'n'}, l.value ? jmd(l.value) : '—'), el('td', {class:'n'}, ago(l.at)))));
  const inv = el('form', {class:'form', onsubmit:e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); const code = (x.client.replace(/[^A-Za-z]/g, '').slice(0, 3) || 'IC').toUpperCase() + '-' + (1000 + Math.floor(Math.random() * 9000)); S.invites.unshift({code, client:x.client, email:x.email, status:'Sent', at:now()}); save(); render(); toast(`Invite ${code} created`); }},
    el('div', {class:'two'}, el('label', null, 'Client', el('input', {name:'client', required:true, placeholder:'Existing client'})), el('label', null, 'Email', el('input', {name:'email', type:'email', required:true}))), el('button', {class:'btn primary', type:'submit'}, 'Send invite'));
  const il = el('ul', {class:'rows'}, S.invites.map(i => el('li', null, el('span', {class:'dot ' + (i.status === 'Accepted' ? 'ok' : 'L1')}), el('div', null, el('div', {class:'t'}, i.client, i.csq ? el('span', {class:'tag L2'}, 'first') : null), el('div', {class:'m'}, `${i.code} · ${i.status} · ${ago(i.at)}`)), i.status !== 'Accepted' ? el('a', {class:'btn sm r', href:'#/invite'}, 'Open as client') : null)));
  const dep = el('ul', {class:'rows'});
  if (awaiting) dep.append(el('li', null, el('span', {class:'dot L2'}), el('div', null, el('div', {class:'t'}, `${S.user.business}: ${awaiting.pending.ref}`), el('div', {class:'m'}, `Bank transfer of ${jmd(awaiting.deposit)} marked as sent`)), el('button', {class:'btn primary sm r', onclick:() => { settleDeposit(awaiting, 'Bank transfer'); location.hash = '#/admin'; render(); }}, 'Confirm received')));
  if (linkOut) dep.append(el('li', null, el('span', {class:'dot L1'}), el('div', null, el('div', {class:'t'}, `${S.user.business}: ${linkOut.pending.ref}`), el('div', {class:'m'}, `PayPal link for ${usdJ(linkOut.deposit)}; IRIS marks it paid when PayPal confirms`))));
  if (!dep.children.length) dep.append(el('li', null, el('div', {class:'empty', style:'width:100%'}, 'No deposits waiting.')));
  return el('div', {class:'app admin'},
    el('aside', {class:'side'}, el('div', {class:'brand'}, logo(30), el('div', null, el('b', null, 'IRIS'), el('span', null, 'iCelestial admin'))),
      el('nav', {class:'nav'}, el('a', {href:'#/admin', 'aria-current':'page'}, 'Sign-ups and clients'), el('a', {href:'../', target:'_blank', rel:'noopener'}, 'Open IRIS CRM'))),
    el('div', {class:'main'}, el('header', {class:'top'}, el('div', null, el('h1', null, 'Sign-ups and clients'), el('div', {class:'sub'}, 'Every sign-up lands here as a lead, tagged with what they chose and where they came from'))),
      el('main', {class:'view'},
        el('div', {class:'grid g-kpi'}, kpi(String(week.length), 'Sign-ups this week'), kpi(String(S.leads.filter(l => l.intent === 'build').length), 'Want a build'), kpi(String(S.leads.filter(l => l.deposit).length), 'Deposits received'), kpi(usd(mrr), 'Subscription revenue a month')),
        el('div', {class:'grid g-2', style:'margin-top:16px'},
          el('section', {class:'panel'}, el('header', null, el('h2', null, 'Deposits waiting')), dep),
          el('section', {class:'panel'}, el('header', null, el('h2', null, 'Upgrades')), S.upgrades.length ? el('ul', {class:'rows'}, S.upgrades.map(u => el('li', null, el('span', {class:'dot ok'}), el('div', null, el('div', {class:'t'}, u.business), el('div', {class:'m'}, `${u.plan} · ${u.seats} user${u.seats > 1 ? 's' : ''} · ${ago(u.at)}`)), el('div', {class:'r num'}, `${usd(u.usd)}/mo`)))) : el('div', {class:'empty'}, 'No upgrades yet.'))),
        el('section', {class:'panel', style:'margin-top:16px'}, el('header', null, el('h2', null, 'New sign-ups (leads in IRIS)')), el('div', {class:'tbl-wrap'}, el('table', null, el('thead', null, el('tr', null, el('th', null, 'Business'), el('th', null, 'Chose'), el('th', null, 'Source'), el('th', null, 'Status'), el('th', {class:'n'}, 'Value'), el('th', {class:'n'}, 'When'))), tb))),
        el('section', {class:'panel', style:'margin-top:16px'}, el('header', null, el('h2', null, 'Invite existing clients')), el('div', {class:'body'}, el('p', {class:'muted', style:'margin-top:0'}, 'Caribbean Sports Quest goes first. They sign in and find their builds, invoices and care reports already in their workspace. Running their business in IRIS is the upgrade, in place of a separate CRM build.'), inv), il))));
}

/* ---------- router ---------- */
function storeApi() { return {el, jmd, usdJ, toast, siteNav, save, render, S:() => S, live:L()}; }
function render() {
  if (window.ICEL_OFFICE && !(L() && !(L().staff && L().staff()) && window.ICEL_OFFICE.org() && location.hash.startsWith('#/app'))) window.ICEL_OFFICE.clearBrand();
  else if (window.ICEL_OFFICE && window.ICEL_OFFICE.org()) window.ICEL_OFFICE.applyBrand();
  const h = (location.hash || '#/').slice(1);
  const root = $('root'); root.textContent = '';
  document.documentElement.setAttribute('data-theme', h.startsWith('/admin') ? 'dark' : 'light');
  let node;
  if (h === '/' || h === '') node = vHome();
  else if (h === '/pricing') node = vPricing();
  else if (h === '/services' && window.ICEL_STORE) node = window.ICEL_STORE.page(storeApi());
  else if (h === '/start/build') node = vBuild();
  else if (h === '/start/audit') node = vAudit();
  else if (h === '/start/learn') node = vLearn();
  else if (h === '/signup') node = vSignup();
  else if (h === '/login') node = vLogin();
  else if (h === '/invite') node = vInvite();
  else if (h.startsWith('/app')) node = portal(h.split('/')[2] || 'home');
  else if (h.startsWith('/admin')) node = vAdmin();
  else node = vHome();
  if (!h.startsWith('/app')) { clearTimeout(upsellTimer); hideUpsell(); }
  root.append(node);
}
window.addEventListener('hashchange', () => { closeDrawer(); render(); window.scrollTo(0, 0); });
$('reset').onclick = () => { S = seed(); if (window.ICEL_HIER) window.ICEL_HIER.reset(); try { sessionStorage.removeItem('icel-upsell-shown'); } catch (e) {} save(); location.hash = '#/'; render(); toast('Prototype reset'); };
$('show-upsell').onclick = () => { if (!S.user) { toast('Create an account first'); return; } if (S.plan !== 'free') { toast('Already upgraded'); return; } if (!location.hash.startsWith('#/app')) location.hash = '#/app'; setTimeout(showUpsell, 100); };
if (L()) L().init({S, save, render, toast, el, openDrawer, closeDrawer, modal, siteNav, jmd, usdJ, usd, both, logo, stagesBar, quoteRange, TYPES, ago, now, today, hideUpsell, kpi, set:v => { S = v; } });
else render();
})();
