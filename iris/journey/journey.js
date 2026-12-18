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
/* iCelestial logo: the real iC mark (from the brand file) and the ICELESTIAL wordmark, which follows the text colour */
const MARK_SRC = 'data:image/png;base64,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';
const WORD_SRC = 'data:image/png;base64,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';
window.ICEL_MARK = MARK_SRC;
const logo = size => el('img', {src:MARK_SRC, class:'ic', width:size, height:size, alt:''});
const wordmark = h => el('span', {class:'ic-word', role:'img', 'aria-label':'iCelestial', style:`height:${h}px;width:${Math.round(h * 425 / 40)}px;-webkit-mask-image:url(${WORD_SRC});mask-image:url(${WORD_SRC})`});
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
let dlgReturn = null;
function openDrawer(title, body) { dlgReturn = document.activeElement; $('drawer').inert = false; $('drawer').removeAttribute('aria-hidden'); $('drawer-title').textContent = title; const b = $('drawer-body'); b.textContent = ''; b.append(body); $('drawer').classList.add('open'); $('scrim').classList.add('open'); setTimeout(() => { const f = b.querySelector('input,button,select'); if (f) f.focus(); }, 60); }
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
function closeDrawer() { const d = $('drawer'); const wasOpen = d.classList.contains('open'); d.classList.remove('open'); $('scrim').classList.remove('open'); d.inert = true; d.setAttribute('aria-hidden', 'true'); if (wasOpen && dlgReturn && dlgReturn.isConnected) dlgReturn.focus(); dlgReturn = null; }
$('drawer-close').onclick = closeDrawer; $('scrim').onclick = closeDrawer;
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrawer(); hideUpsell(); } });

/* ---------- Website ---------- */
/* Mobile drawer: the sidebar (workspace) or the site menu slides in from the left on phones. */
const MENU_IC = '<path d="M4 7h16M4 12h16M4 17h16"/>', CLOSE_IC = '<path d="M6 6l12 12M18 6L6 18"/>';
let drawerReturn = null;
function setDrawer(open, from) {
  document.body.classList.toggle('nav-open', open);
  document.querySelectorAll('.menu-btn').forEach(b => b.setAttribute('aria-expanded', String(open)));
  const d = document.querySelector('.navdrawer');
  if (d) { if (open) { d.removeAttribute('inert'); d.setAttribute('aria-hidden', 'false'); } else if (matchMedia('(max-width:820px)').matches) { d.setAttribute('inert', ''); d.setAttribute('aria-hidden', 'true'); } }
  if (open) { drawerReturn = from || document.activeElement; setTimeout(() => { const f = document.querySelector('.navdrawer [aria-current="page"], .navdrawer a, .navdrawer button'); if (f) f.focus(); }, 60); }
  else if (drawerReturn && drawerReturn.isConnected) { drawerReturn.focus(); drawerReturn = null; }
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) setDrawer(false); });
window.addEventListener('hashchange', () => { if (document.body.classList.contains('nav-open')) setDrawer(false); });
matchMedia('(max-width:820px)').addEventListener('change', () => setDrawer(false));
const menuBtn = label => el('button', {class:'menu-btn', type:'button', 'aria-label':label, 'aria-expanded':'false', onclick:e => setDrawer(!document.body.classList.contains('nav-open'), e.currentTarget)}, svg(MENU_IC));
const scrim = () => el('div', {class:'nav-scrim', 'aria-hidden':'true', onclick:() => setDrawer(false)});
const drawerClose = () => el('button', {class:'nav-close', type:'button', 'aria-label':'Close menu', onclick:() => setDrawer(false)}, svg(CLOSE_IC));
const mobileInit = node => { const d = node.querySelector ? node.querySelector('.navdrawer') : null; if (d && matchMedia('(max-width:820px)').matches) { d.setAttribute('inert', ''); d.setAttribute('aria-hidden', 'true'); } document.body.classList.remove('nav-open'); return node; };
function siteNav() {
  const cur = h => location.hash === h ? 'page' : null;
  const work = S.user ? (L() && L().staff && L().staff() ? (L().homeHash ? L().homeHash() : '#/app/ceo') : '#/app') : null;
  const siteDrawer = el('aside', {class:'navdrawer site-drawer', 'aria-label':'Menu'},
    el('div', {class:'drawer-head'}, el('a', {class:'wordmark', href:'#/', 'aria-label':'iCelestial home'}, logo(32), wordmark(12)), drawerClose()),
    el('nav', {class:'drawer-links'}, [['#/', 'Home', 'home'], ['#/services', 'Services', 'services'], ['#/pricing', 'IRIS: your AI office', 'apps'], ['#/start/build', 'Get a website price', 'project'], ['#/start/audit', 'Audit your site', 'audits'], ['#/start/learn', 'Academy', 'academy']].map(([h, l, ic]) => el('a', {href:h, 'aria-current':cur(h)}, navIcon(ic), el('span', null, l)))),
    el('div', {class:'drawer-foot'}, installBtn('side-install'), work ? el('a', {class:'btn primary', href:work}, 'Open my workspace') : [el('a', {class:'btn primary', href:'#/signup'}, 'Get started free'), el('a', {class:'btn ghost', href:'#/login'}, 'Log in')]));
  return [scrim(), siteDrawer, el('nav', {class:'site-nav', 'aria-label':'iCelestial'}, el('div', {class:'wrap'},
    menuBtn('Open menu'),
    el('a', {class:'wordmark', href:'#/', 'aria-label':'iCelestial home'}, logo(38), wordmark(15)),
    el('div', {class:'links'}, el('a', {href:'#/services', 'aria-current':location.hash === '#/services' ? 'page' : null}, 'Services'), el('a', {href:'#/pricing', 'aria-current':location.hash === '#/pricing' ? 'page' : null}, 'IRIS'), el('a', {href:'#/start/audit'}, 'Audit'), el('a', {href:'#/start/learn'}, 'Academy'),
      S.user ? el('a', {class:'btn primary', href:L() && L().staff && L().staff() ? (L().homeHash ? L().homeHash() : '#/app/ceo') : '#/app'}, 'Open my workspace') : [el('a', {class:'btn ghost', href:'#/login'}, 'Log in'), el('a', {class:'btn primary', href:'#/signup'}, 'Get started')])))];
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
      el('div', null, el('a', {class:'wordmark', href:'#/', style:'margin-bottom:10px', 'aria-label':'iCelestial home'}, logo(34), wordmark(13)), el('div', null, 'Innovate. Build. Elevate.'), el('div', {style:'margin-top:8px'}, 'Mon–Fri 9am–5pm, Sat 10am–3pm (Jamaica)')),
      el('div', null, el('h4', {'aria-level':'2'}, 'Start'), el('a', {href:'#/services'}, 'Services'), el('a', {href:'#/start/build'}, 'Get a website price'), el('a', {href:'#/pricing'}, 'IRIS plans'), el('a', {href:'#/start/audit'}, 'Audit your site'), el('a', {href:'#/start/learn'}, 'Academy')),
      el('div', null, el('h4', {'aria-level':'2'}, 'Account'), installBtn('foot-install'), el('a', {href:'#/login'}, 'Log in'), el('a', {href:'#/signup'}, 'Create an account'), el('a', {href:'#/invite'}, 'Accept an invite')),
      el('div', null, el('h4', {'aria-level':'2'}, 'Company'), el('a', {href:'/about'}, 'About'), el('a', {href:'/contact'}, 'Contact'), el('a', {href:'/faqs'}, 'FAQs'), el('a', {href:'/privacy'}, 'Privacy'), el('a', {href:'/terms'}, 'Terms'))),
      el('div', {class:'legal'}, el('span', null, 'iCelestial · icelestial.com'), el('span', null, '© 2026 iCelestial'))))];
}
function vPricing() {
  const seats = S.pricingSeats || 1;
  const setSeats = n => { S.pricingSeats = Math.max(1, Math.min(50, n)); save(); render(); };
  const go = p => S.user ? '#/app/upgrade' : '#/signup';
  const card = p => el('div', {class:'price-card' + (p.id === 'pro' ? ' feature' : '')},
    p.id === 'pro' ? el('span', {class:'pill crim', style:'align-self:flex-start'}, 'Most teams start here') : null,
    el('h3', {'aria-level':'2'}, p.name), el('div', {class:'amt num'}, usd(p.usd)),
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
  const table = el('div', {class:'tbl-wrap compare', tabindex:'0', role:'region', 'aria-label':'Plan comparison'}, el('table', null,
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
      el('p', {class:'muted', style:'font-size:13px;margin:12px 0 0'}, 'Billed monthly in US$ through PayPal. Prices are confirmed at the January launch.'),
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
    el('div', {class:'q'}, el('h3', {'aria-level':'2'}, '1. What are we building?'), chipRow(TYPES.map(t => ({v:t.id, l:t.label})), q.type, v => q.type = v)),
    el('div', {class:'q'}, el('h3', {'aria-level':'2'}, '2. How many pages?'), chipRow(PAGES.map(p => ({v:p, l:`${p} pages`})), q.pages, v => q.pages = v)),
    el('div', {class:'q'}, el('h3', {'aria-level':'2'}, '3. What should it do?'), el('div', {class:'chips'}, FEATURES.map(f => el('button', {class:'chip', type:'button', 'aria-pressed':String(q.features.includes(f.id)), onclick:() => { q.features = q.features.includes(f.id) ? q.features.filter(x => x !== f.id) : [...q.features, f.id]; save(); render(); }}, `${f.label} · ${jmd(f.p)}`)))));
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
    el('label', {class:'checks2', style:'display:flex;gap:8px;align-items:flex-start'}, el('input', {type:'checkbox', name:'agree'}), el('span', null, 'I agree to the Terms and Privacy Policy.')),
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
/* Sidebar: grouped by what people actually do there. Clients: their business, then work with iCelestial, then account.
   iCelestial staff: company views by tier, the same department dashboards clients get, then the public site tools. */
const NAV_IC = {
  notifications:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  home:'<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>',
  project:'<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9h17M8 13h5M8 16h8"/>',
  services:'<path d="M5 8h14l-1.2 11.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  audits:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2M8.5 11l1.8 1.8 3.2-3.6"/>',
  academy:'<path d="M3 8.5l9-4.5 9 4.5-9 4.5z"/><path d="M7 10.5v4.5c0 1.4 2.2 2.8 5 2.8s5-1.4 5-2.8v-4.5"/>',
  messages:'<path d="M4 5.5h16v10.5H9l-5 4z"/>',
  billing:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10.5h18M7 15h4"/>',
  upgrade:'<path d="M12 19V6M6.5 11.5L12 6l5.5 5.5"/><path d="M5 20h14"/>',
  crm:'<circle cx="9" cy="9" r="3.5"/><path d="M3 19c.6-3 3-5 6-5s5.4 2 6 5M16 7.5h5M16 11h5M18 14.5h3"/>',
  ceo:'<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  inbox:'<path d="M4 13l2.5-7.5h11L20 13v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 13h4.5l1.5 2.5h4l1.5-2.5H20"/>',
  team:'<circle cx="8" cy="9" r="3"/><circle cx="17" cy="10" r="2.5"/><path d="M2.5 19c.5-3 2.7-4.8 5.5-4.8S13 16 13.5 19M14 15.5c.8-.9 1.8-1.4 3-1.4 2.2 0 3.8 1.6 4.2 4.4"/>',
  manage:'<path d="M4 5h16M4 12h10M4 19h7"/><circle cx="18" cy="16" r="3"/>',
  work:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 12l3 3 5-6"/>',
  contractor:'<path d="M14 6l4 4-8 8H6v-4z"/><path d="M12 8l4 4"/>',
  marketing:'<path d="M4 10v4h3l6 4V6L7 10z"/><path d="M16.5 9.5a3.5 3.5 0 0 1 0 5M19 7a7 7 0 0 1 0 10"/>',
  operations:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M7.5 13.5h3M13.5 13.5h3M7.5 17h3"/>',
  finance:'<circle cx="12" cy="12" r="8.5"/><path d="M14.8 8.8c-.6-.8-1.6-1.3-2.8-1.3-1.7 0-2.8.9-2.8 2.2 0 3 5.8 1.6 5.8 4.6 0 1.3-1.2 2.2-3 2.2-1.3 0-2.4-.5-3-1.4M12 6v1.5M12 16.5V18"/>',
  sales:'<path d="M4 18l5-5 3.5 3.5L20 9"/><path d="M15 9h5v5"/>',
  hr:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.7-3.6 3.5-6 7-6s6.3 2.4 7 6"/>',
  admin:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4L5.3 5.3"/>',
  apps:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'
};
const navIcon = id => svg(NAV_IC[id] || NAV_IC.apps);
const NAV_SITE = ['Website', [['services','Services'],['audits','Audits'],['academy','Academy']]];
function navFor(staff, tier, OF) {
  const depts = OF ? OF.items() : [];
  const deptGroup = depts.length ? [['Dashboards', depts]] : [];
  if (!staff) {
    if (OF) return [['Your business', [['home','Home'], ...depts]], ['iCelestial', [['project','My project'],['services','Services'],['messages','Messages'],['audits','Audits'],['academy','Academy']]], ['Account', [['notifications','Notifications'],['billing','Billing'],['upgrade','Upgrade']]]];
    return [['Your business', [['home','Home'],['crm','CRM']]], ['iCelestial', [['project','My project'],['services','Services'],['messages','Messages'],['audits','Audits'],['academy','Academy']]], ['Account', [['notifications','Notifications'],['billing','Billing'],['upgrade','Upgrade']]]];
  }
  if (tier === 'executive') return [['Company', [['ceo','CEO dashboard'],['inbox','Inbox'],['notifications','Notifications'],['team','Team']]], ...deptGroup, NAV_SITE];
  if (tier === 'manager') return [['Your team', [['manage','Team dashboard'],['notifications','Notifications'],['team','Team']]], ...deptGroup, NAV_SITE];
  if (tier === 'employee') return [['Your work', [['work','My work'],['notifications','Notifications'],['team','Team']]], ...deptGroup];
  return [['Project', [['contractor','Assigned project'],['notifications','Notifications']]]];
}
const initials = u => ((u.first || '')[0] || '') + ((u.last || '')[0] || '') || (u.email || '?')[0].toUpperCase();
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
  const OFx = L() && window.ICEL_OFFICE;
  if (OFx && !staff && !OFx.org()) return OFx.welcome();
  const OF = OFx && OFx.org() ? OFx : null;
  const PNAV = navFor(staff, tier, OF);
  if (staff && !['notifications','inbox','ceo','manage','work','contractor','team','marketing','operations','finance','sales','hr','admin','services','audits','academy'].includes(sub)) sub = tier === 'executive' ? 'ceo' : tier === 'manager' ? 'manage' : tier === 'employee' ? 'work' : 'contractor';
  if (!staff && staffRoutes.includes(sub)) sub = 'home';
  if (!staff && sub === 'home' && window.ICEL_STORE && window.ICEL_STORE.pending()) { window.ICEL_STORE.clearPending(); sub = 'services'; history.replaceState(null, '', '#/app/services'); setTimeout(() => toast('Your order is waiting. Check it and send it to the team.'), 300); }
  if (staff && (sub === 'staff' || sub === 'crm')) sub = tier === 'executive' ? 'ceo' : tier === 'manager' ? 'manage' : 'work';
  if (staff && tier === 'manager' && sub === 'ceo') sub = 'manage';
  if (staff && tier === 'employee' && (sub === 'ceo' || sub === 'manage')) sub = 'work';
  if (staff && tier === 'contractor' && sub !== 'contractor') sub = 'contractor';
  const nav = el('nav', {class:'nav side-nav', 'aria-label':'Workspace'}, PNAV.map(([g, items]) => el('div', {class:'nav-sec'}, el('div', {class:'nav-group'}, g), items.map(([id, l]) => el('a', {href:`#/app/${id}`, class:id === 'upgrade' && S.plan === 'free' && !staff ? 'up' : null, 'aria-current':sub === id ? 'page' : null}, navIcon(id), el('span', null, l), id === 'inbox' && window.ICEL_INBOX && window.ICEL_INBOX.count() ? el('span', {class:'nav-badge'}, String(window.ICEL_INBOX.count())) : null, id === 'notifications' && window.ICEL_NOTIFY ? (() => { const n = window.ICEL_NOTIFY.unread(); const b = el('span', {class:'nav-badge nt-count'}, String(n)); b.hidden = !n; return b; })() : null)))));
  const views = {
    services:() => window.ICEL_STORE ? window.ICEL_STORE.view(storeApi()) : pHome(),
    home:pHome, project:pProject, audits:pAudits, academy:pAcademy, crm:pCrm, billing:pBilling, messages:pMessages, upgrade:pUpgrade, apps:pApps,
    inbox:() => window.ICEL_INBOX && L() && tier === 'executive' ? window.ICEL_INBOX.view({el, toast, sb:L().sb()}) : el('div', {class:'empty'}, 'The WhatsApp inbox is for executives.'),
    ceo:() => L() ? L().ceoBody() : H.viewExecutive(render),
    manage:() => H.viewManager(render),
    work:() => H.viewEmployee(render),
    contractor:() => H.viewContractor(render),
    team:() => H ? H.viewTeam(render) : L().teamBody(),
    notifications:() => window.ICEL_NOTIFY && L() ? window.ICEL_NOTIFY.view() : el('div', {class:'empty'}, 'Sign in to see your notifications.')
  };
  if (OF) ['marketing','operations','finance','sales','hr','admin'].forEach(id => { views[id] = () => OF.view(id); });
  const titles = {
    home:`Hello, ${S.user.first}`, project:'My project', services:'Services', audits:'Audits', academy:'Academy', crm:'CRM', billing:'Billing', messages:'Messages', upgrade:'Upgrade your CRM', apps:'Connected apps',
    ceo:'CEO dashboard', inbox:'WhatsApp inbox', notifications:'Notifications', manage:'Team dashboard', work:'My work', contractor:'Assigned project', team:'Team'
  };
  if (staff) titles.crm = 'My CRM';
  if (OF) ['marketing','operations','finance','sales','hr','admin'].forEach(id => { titles[id] = `${OF.title(id)} dashboard`; });
  const subs = {
    ceo:'Your business at a glance: money, pipeline, work and the plan',
    notifications:'Everything that needs you, in one place. Choose what reaches your phone.',
    inbox:'Every chat with +1 876 487 6913. Reply here within WhatsApp\u2019s 24-hour window.',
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
    scrim(),
    el('aside', {class:'side side-v2 navdrawer', 'aria-label':'Workspace menu'},
      drawerClose(),
      el('a', {class:'side-head', href:staff ? '#/app/' + (tier === 'executive' ? 'ceo' : tier === 'manager' ? 'manage' : 'work') : '#/app/home', 'aria-label':'Workspace home'},
        staff ? [logo(34), el('span', {class:'side-id'}, wordmark(12), el('small', null, tierLabel.replace('iCelestial · ', '') + ' workspace'))]
          : [(OF && OF.brandLogo(34)) || logo(34), el('span', {class:'side-id'}, el('b', null, OF ? OF.org().name : S.user.business), el('small', null, OF && OF.trialing() ? `Free trial · ${OF.trialDays()} day${OF.trialDays() === 1 ? '' : 's'} left` : `${planOf().name} plan${S.plan !== 'free' ? ` · ${S.seats} user${S.seats > 1 ? 's' : ''}` : ''}`))]),
      !staff && OF && OF.trialing() ? el('div', {class:'side-trial', role:'img', 'aria-label':`${OF.trialDays()} of 14 trial days left`}, el('i', {style:`width:${Math.max(4, Math.min(100, OF.trialDays() / 14 * 100))}%`})) : null,
      nav,
      el('div', {class:'side-foot'},
        installBtn('side-install'),
        staff && H ? H.sidebarControls(render) : null,
        el('div', {class:'side-user'}, el('span', {class:'avatar', 'aria-hidden':'true'}, initials(S.user).toUpperCase()),
          el('span', {class:'who'}, el('b', null, `${S.user.first || ''} ${S.user.last || ''}`.trim() || S.user.email), el('small', null, S.user.email || (staff ? tierLabel : ''))),
          el('button', {class:'side-out', type:'button', 'aria-label':'Log out', title:'Log out', onclick:() => { if (L()) return L().logout(); S.user = null; save(); location.hash = '#/'; }}, svg('<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10"/>'))))),
    el('div', {class:'main'}, el('header', {class:'top'}, menuBtn('Open menu'), el('div', {class:'top-title'}, el('h1', null, titles[sub] || 'Home'), el('div', {class:'sub'}, subs[sub] || S.user.business)), el('div', {class:'grow'}), staff ? null : el('span', {class:'preview-badge'}, OF && OF.trialing() ? 'Free trial' : `${planOf().name} plan`), L() && window.ICEL_NOTIFY ? window.ICEL_NOTIFY.bell() : null),
      el('main', {class:'view'}, OF ? OF.banner() : null, (views[sub] || pHome)())));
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
  const OFh = L() && window.ICEL_OFFICE && window.ICEL_OFFICE.org() && !(L().staff && L().staff()) ? window.ICEL_OFFICE : null;
  return el('div', {class:'grid'}, OFh ? OFh.systems() : null,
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
function glossaryPanel() {
  const all = window.ICEL_TIP && window.ICEL_TIP.all ? window.ICEL_TIP.all() : [];
  if (!all.length) return null;
  const seen = new Set(), terms = all.filter(([t]) => !seen.has(t) && seen.add(t)).sort((a, b) => a[0].localeCompare(b[0]));
  const list = el('dl', {class:'gloss'});
  const draw = q => { list.textContent = ''; terms.filter(([t, d]) => !q || (t + ' ' + d).toLowerCase().includes(q)).forEach(([t, d]) => list.append(el('div', null, el('dt', null, t[0].toUpperCase() + t.slice(1)), el('dd', null, d)))); };
  draw('');
  return el('section', {class:'panel'}, el('header', null, el('div', null, el('h2', null, 'Money and business words'), el('div', {class:'sub'}, `${terms.length} terms from your dashboards, explained in plain English. Free.`))),
    el('div', {class:'body'}, el('input', {type:'search', class:'gloss-search', placeholder:'Search a word, like runway or margin', 'aria-label':'Search the glossary', oninput:e => draw(e.target.value.trim().toLowerCase())}), list));
}
function pAcademy() {
  return el('div', {class:'grid'}, el('div', {class:'grid g-kpi'}, COURSES.map(c => { const done = S.courses[c.id] || 0; return el('div', {class:'kpi'}, el('strong', {style:'font-size:17px'}, c.title), el('span', null, `${done} of ${c.lessons} lessons · free`),
    el('div', {class:'bar', style:'margin:8px 0'}, el('i', {style:`width:${Math.round(done / c.lessons * 100)}%`})),
    el('button', {class:'btn sm', disabled:done >= c.lessons, onclick:() => { S.courses[c.id] = Math.min(c.lessons, done + 1); save(); render(); if (S.courses[c.id] === c.lessons) toast('Course complete. Nice work.'); }}, done >= c.lessons ? 'Completed' : done ? 'Next lesson' : 'Start')); })), glossaryPanel());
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
    el('p', {class:'muted', style:'margin-top:14px;font-size:13px'}, 'For reference, HubSpot Starter lists US$20 per seat monthly, Zoho CRM Standard US$20 monthly, Pipedrive Lite US$14 billed annually.'));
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
/* Installable app (desktop and Android): the browser offers install once the service worker is running. */
let installEvt = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches || navigator.standalone === true;
if ('serviceWorker' in navigator && /(^|\.)icelestial\.com$/.test(location.hostname)) window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js', { scope:'/' }).catch(() => {}); });
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; document.querySelectorAll('.install-app').forEach(b => { b.hidden = false; }); });
window.addEventListener('appinstalled', () => { installEvt = null; document.querySelectorAll('.install-app').forEach(b => { b.hidden = true; }); toast('iCelestial is installed. Open it from your apps.'); });
const installBtn = cls => el('button', {class:'install-app ' + (cls || ''), type:'button', hidden:!installEvt || standalone(), onclick:async () => { if (!installEvt) return; installEvt.prompt(); const r = await installEvt.userChoice.catch(() => null); if (r && r.outcome === 'accepted') installEvt = null; }},
  svg('<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/>'), el('span', null, 'Install the app'));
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
  root.append(mobileInit(node));
}
window.addEventListener('hashchange', () => { closeDrawer(); render(); window.scrollTo(0, 0); });
$('reset').onclick = () => { S = seed(); if (window.ICEL_HIER) window.ICEL_HIER.reset(); try { sessionStorage.removeItem('icel-upsell-shown'); } catch (e) {} save(); location.hash = '#/'; render(); toast('Prototype reset'); };
$('show-upsell').onclick = () => { if (!S.user) { toast('Create an account first'); return; } if (S.plan !== 'free') { toast('Already upgraded'); return; } if (!location.hash.startsWith('#/app')) location.hash = '#/app'; setTimeout(showUpsell, 100); };
if (L()) L().init({S, save, render, toast, el, openDrawer, closeDrawer, modal, siteNav, jmd, usdJ, usd, both, logo, stagesBar, quoteRange, TYPES, ago, now, today, hideUpsell, kpi, set:v => { S = v; } });
else render();
})();

/* Skip link: move focus to the page content without changing the route hash. */
(() => { const s = document.querySelector('.skip-link'); if (s) s.addEventListener('click', e => { e.preventDefault(); const r = document.getElementById('root'); r.focus(); r.scrollIntoView(); }); })();
