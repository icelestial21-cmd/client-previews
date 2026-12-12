/* iCelestial journey prototype: website → account → client space + free CRM → upgrade, plus the iCelestial admin view.
   Sample data only. Nothing is sent, charged or stored anywhere but this browser. */
(() => {
'use strict';
const KEY = 'icel-journey-v1';
const FX = 155;
const $ = id => document.getElementById(id);
const el = (tag, attrs, ...kids) => {
  const n = document.createElement(tag);
  if (attrs) for (const k in attrs) { const v = attrs[k]; if (v == null || v === false) continue;
    if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v); }
  kids.flat(9).forEach(c => { if (c != null && c !== false) n.append(c.nodeType ? c : String(c)); });
  return n;
};
const svg = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = d; return s; };
const IC = {
  build:'<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 8h18M8 21h8M12 18v3"/>',
  audit:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2M8.5 11l1.8 1.8 3.2-3.6"/>',
  learn:'<path d="M3 8l9-4 9 4-9 4z"/><path d="M7 10v5c0 1.5 2.2 3 5 3s5-1.5 5-3v-5"/>'
};
const jmd = n => 'J$' + Math.round(n).toLocaleString('en-US');
const usd = n => 'US$' + Math.round(n / FX).toLocaleString('en-US');
const both = n => `${jmd(n)} / ${usd(n)}`;
const now = () => new Date().toISOString();
const ago = iso => { const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
let toastT; const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); };

/* Rate card (from the iCelestial calculator and Q4 plan) */
const TYPES = [
  {id:'business', label:'Business website', base:80000, note:'5 pages'},
  {id:'store', label:'Online store', base:120000, note:'products, cart, checkout'},
  {id:'booking', label:'Booking website', base:100000, note:'services and appointments'},
  {id:'league', label:'League or organisation', base:250000, note:'CSQ Leagues & Tournaments module'}
];
const PAGES = [5, 8, 12];
const FEATURES = [
  {id:'wa', label:'WhatsApp button and setup', p:12000}, {id:'maps', label:'Google Maps', p:12000}, {id:'book', label:'Booking calendar', p:6000},
  {id:'pay', label:'Payment gateway', p:20000}, {id:'crm', label:'CRM', p:8000}, {id:'mail', label:'Email follow-up', p:18000},
  {id:'stats', label:'Analytics and lead tracking', p:10000}, {id:'bot', label:'AI chatbot', p:30000}
];
const PLANS = [
  {id:'free', name:'Free', jmd:0, line:'Your client space and a starter CRM', items:['Your project: quote, deposit, build tracker, files, invoices','Quick Scan audits and free Academy courses','CRM: 1 user, 100 contacts, 1 pipeline, tasks','Messages with the iCelestial team']},
  {id:'business', name:'Business', jmd:12500, line:'Run your business from IRIS', items:['Everything in Free','Connect WhatsApp, Gmail, Instagram, Google Calendar, QuickBooks','IRIS routes, drafts and escalates your work','Up to 10 users, unlimited contacts and pipelines','Monthly business review']},
  {id:'operations', name:'Operations', jmd:31000, line:'Custom workflows and modules', items:['Everything in Business','Custom workflows and automations','Sports module: leagues, registrations, fixtures','AI subagents for sales and social','Setup from J$80,000']}
];
const COURSES = [
  {id:'c1', title:'Get your business found on Google', lessons:4}, {id:'c2', title:'WhatsApp Business that sells', lessons:5}, {id:'c3', title:'Price your services in JMD and US$', lessons:3}
];
const FINDINGS = ['No meta description on the home page','Images are not compressed (slow on mobile data)','No WhatsApp or call button above the fold','No Google Business Profile linked','Contact form has no confirmation message','Pages have no social share image','Mobile menu hides the main call to action','No privacy policy page'];

/* State */
const seed = () => ({
  user:null, intent:null,
  quote:{type:'business', pages:5, features:['wa']},
  audit:null, courses:{}, plan:'free',
  project:null, crm:{contacts:[], deals:[], tasks:[]}, messages:[], apps:{},
  leads:[
    {name:'Sample Lead A', business:'Island Fresh Juices (sample)', intent:'build', source:'Calculator', at:new Date(Date.now() - 3 * 3600e3).toISOString(), status:'Quote saved', value:104000},
    {name:'Sample Lead B', business:'Montego Physio (sample)', intent:'audit', source:'Meta ad', at:new Date(Date.now() - 26 * 3600e3).toISOString(), status:'Quick Scan saved', value:0},
    {name:'Sample Lead C', business:'Sample student', intent:'learn', source:'Partner YouTube', at:new Date(Date.now() - 50 * 3600e3).toISOString(), status:'Course started', value:0}
  ],
  invites:[{code:'HL-2027', client:'Harbour League (sample existing client)', email:'admin@harbourleague.example', status:'Sent', at:new Date(Date.now() - 4 * 3600e3).toISOString()}],
  upgrades:[]
});
let S; try { S = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch (e) { S = seed(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const quoteRange = q => { const t = TYPES.find(x => x.id === q.type) || TYPES[0]; const lo = t.base + Math.max(0, q.pages - 5) * 5000 + q.features.reduce((s, f) => s + (FEATURES.find(x => x.id === f) || {p:0}).p, 0); return {lo, hi:Math.round(lo * 1.25 / 1000) * 1000, t}; };
const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

/* Drawer */
function openDrawer(title, body) { $('drawer-title').textContent = title; const b = $('drawer-body'); b.textContent = ''; b.append(body); $('drawer').classList.add('open'); $('scrim').classList.add('open'); }
function closeDrawer() { $('drawer').classList.remove('open'); $('scrim').classList.remove('open'); }
$('drawer-close').onclick = closeDrawer; $('scrim').onclick = closeDrawer;
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

/* ---------- Website ---------- */
function siteNav() {
  return el('nav', {class:'site-nav', 'aria-label':'iCelestial'},
    el('a', {class:'wordmark', href:'#/'}, logo(30), el('b', null, 'iCelestial')),
    el('div', {class:'links'}, el('a', {href:'#/start/build'}, 'Build'), el('a', {href:'#/start/audit'}, 'Audit'), el('a', {href:'#/start/learn'}, 'Academy'),
      S.user ? el('a', {class:'btn primary', href:'#/app'}, 'My space') : [el('a', {href:'#/login'}, 'Log in'), el('a', {class:'btn primary', href:'#/'}, 'Get started')]));
}
function logo(size) { const s = svg('<rect width="24" height="24" rx="6" fill="#710014" stroke="none"/><circle cx="12" cy="12" r="6.6" fill="none" stroke="#F2F1ED" stroke-width="2.1"/><circle cx="12" cy="12" r="2.6" fill="#B38F6F" stroke="none"/>'); s.setAttribute('width', size); s.setAttribute('height', size); return s; }
function vHome() {
  const choice = (id, title, line) => el('a', {class:'choice', href:`#/start/${id}`}, el('span', {class:'ico'}, svg(IC[id])), el('h2', null, title), el('p', null, line), el('span', {class:'go'}, 'Start'));
  return el('div', {class:'site'}, siteNav(),
    el('section', {class:'hero'}, el('h1', null, 'What do you want to do?'),
      el('p', null, 'Pick one to start. You get a free iCelestial account with your own client space and a starter CRM, so you can follow your project, pay, learn and run your business in one place.')),
    el('div', {class:'choices'},
      choice('build', 'Build your website', 'Get a price range in a minute, then track the build, pay and approve in your space.'),
      choice('audit', 'Audit your site', 'A free Quick Scan of what is costing you customers. Full report from US$29.'),
      choice('learn', 'Learn with Academy', 'Free starter courses on getting found, selling on WhatsApp and pricing.')),
    el('div', {class:'after'}, el('span', null, 'Already a client? ', el('a', {href:'#/login'}, 'Log in')), el('span', null, 'Invited by iCelestial? ', el('a', {href:'#/invite'}, 'Accept your invite'))),
    el('section', {class:'how', 'aria-label':'How it works'},
      [['1','Choose','Build, audit or learn.'],['2','Create your account','Email or Google. Free.'],['3','Your space and CRM','Project, payments, audits, courses and a starter CRM.'],['4','Upgrade when ready','Connect your apps and let IRIS run the busywork.']]
        .map(([n, b, s]) => el('div', null, el('span', {class:'n'}, n), el('b', null, b), el('span', null, s)))),
    el('footer', {class:'site-foot'}, el('span', null, 'iCelestial · Innovate. Build. Elevate.'), el('span', null, 'Mon–Fri 9am–5pm, Sat 10am–3pm (Jamaica) · WhatsApp +1 876 487 6913')));
}
function stepShell(back, title, sub, ...body) { return el('div', null, el('div', {class:'site'}, siteNav()), el('div', {class:'step-wrap'}, el('a', {class:'back', href:back}, '← Back'), el('div', {class:'step-head'}, el('h1', null, title), el('p', null, sub)), body)); }
function vBuild() {
  const q = S.quote;
  const chipRow = (opts, cur, set) => el('div', {class:'chips'}, opts.map(o => el('button', {class:'chip', type:'button', 'aria-pressed':String(o.v === cur), onclick:() => { set(o.v); save(); render(); }}, o.l)));
  const r = quoteRange(q);
  const left = el('div', null,
    el('div', {class:'q'}, el('h3', null, '1. What are we building?'), chipRow(TYPES.map(t => ({v:t.id, l:t.label})), q.type, v => q.type = v)),
    el('div', {class:'q'}, el('h3', null, '2. How many pages?'), chipRow(PAGES.map(p => ({v:p, l:`${p} pages`})), q.pages, v => q.pages = v)),
    el('div', {class:'q'}, el('h3', null, '3. What should it do?'), el('div', {class:'chips'}, FEATURES.map(f => el('button', {class:'chip', type:'button', 'aria-pressed':String(q.features.includes(f.id)), onclick:() => { q.features = q.features.includes(f.id) ? q.features.filter(x => x !== f.id) : [...q.features, f.id]; save(); render(); }}, `${f.label} · ${jmd(f.p)}`)))));
  const right = el('aside', {class:'panel quote'}, el('div', {class:'body'},
    el('div', {class:'muted'}, 'Your price range'), el('div', {class:'price num'}, `${jmd(r.lo)} – ${jmd(r.hi)}`), el('div', {class:'usd num'}, `${usd(r.lo)} – ${usd(r.hi)}`),
    el('ul', null, el('li', null, `${r.t.label} (${r.t.note})`), el('li', null, `${q.pages} pages`), q.features.length ? el('li', null, `${q.features.length} add-on${q.features.length > 1 ? 's' : ''}`) : null, el('li', null, '50% deposit to start; about 14 days for standard sites')),
    el('a', {class:'btn primary', href:'#/signup', style:'width:100%;justify-content:center', onclick:() => { S.intent = 'build'; save(); }}, 'Save this quote: create a free account'),
    el('p', {class:'muted', style:'font-size:13px;margin:10px 0 0'}, 'Prices from the iCelestial rate card. The team confirms the final quote in your space.')));
  return stepShell('#/', 'Build your website', 'Three quick questions. Your price updates as you go.', el('div', {class:'builder'}, left, right));
}
function vAudit() {
  const a = S.audit;
  const form = el('form', {class:'form panel', style:'padding:16px', onsubmit:e => { e.preventDefault(); const url = new FormData(e.target).get('url').trim(); if (!url) return; const h = hash(url); const f = [0, 1, 2].map(i => FINDINGS[(h >> (i * 3)) % FINDINGS.length]); S.audit = {url, score:42 + h % 41, findings:[...new Set(f)], at:now()}; S.intent = 'audit'; save(); render(); }},
    el('label', null, 'Your website address', el('input', {name:'url', type:'text', required:true, placeholder:'e.g. yourbusiness.com', value:a ? a.url : ''})), el('button', {class:'btn primary', type:'submit'}, a ? 'Scan again' : 'Run free Quick Scan'));
  const res = a ? el('div', {class:'panel', style:'margin-top:16px'}, el('div', {class:'body'},
    el('div', {class:'score'}, el('b', {class:'num'}, a.score), el('div', null, el('strong', null, `Quick Scan for ${a.url}`), el('div', {class:'muted'}, 'Out of 100. Sample scan for this prototype; the real one runs at audits.icelestial.com.'))),
    el('ul', {style:'margin:14px 0'}, a.findings.map(f => el('li', null, f))),
    el('a', {class:'btn primary', href:'#/signup'}, 'Save the report: create a free account'),
    el('p', {class:'muted', style:'font-size:13px;margin:10px 0 0'}, 'In your space: the Complete Audit (US$29) or Audit + Action Plan (US$79).'))) : null;
  return stepShell('#/', 'Audit your site', 'Free Quick Scan. No account needed to see the score.', form, res);
}
function vLearn() {
  return stepShell('#/', 'Learn with Academy', 'Free starter courses. Create an account to track your progress.',
    el('div', {class:'grid g-kpi'}, COURSES.map(c => el('div', {class:'kpi'}, el('strong', {style:'font-size:17px'}, c.title), el('span', null, `${c.lessons} short lessons · free · sample title`)))),
    el('div', {style:'margin-top:16px'}, el('a', {class:'btn primary', href:'#/signup', onclick:() => { S.intent = 'learn'; save(); }}, 'Start free: create an account')));
}
function vSignup() {
  const intent = S.intent || 'build';
  const why = {build:`Your quote (${jmd(quoteRange(S.quote).lo)} – ${jmd(quoteRange(S.quote).hi)}) is saved to your space.`, audit:S.audit ? `Your Quick Scan of ${S.audit.url} (score ${S.audit.score}) is saved to your space.` : 'Your audits are saved to your space.', learn:'Your course progress is saved to your space.'}[intent];
  const f = el('form', {class:'form', onsubmit:e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); if (!x.agree) { toast('Please accept the terms to continue'); return; } createAccount({first:x.first, last:x.last, business:x.business, email:x.email}, intent, 'Website sign-up'); }},
    el('div', {class:'two'}, el('label', null, 'First name', el('input', {name:'first', required:true})), el('label', null, 'Last name', el('input', {name:'last', required:true}))),
    el('label', null, 'Business name', el('input', {name:'business', required:true, placeholder:'Or your name if you are just starting'})),
    el('label', null, 'Email', el('input', {name:'email', type:'email', required:true})),
    el('label', null, 'Password', el('input', {name:'pw', type:'password', required:true, minlength:'8'})),
    el('label', {class:'checks2', style:'display:flex;gap:8px;align-items:flex-start'}, el('input', {type:'checkbox', name:'agree'}), el('span', null, 'I agree to the Terms and Privacy Policy (drafts for this prototype).')),
    el('button', {class:'btn primary', type:'submit', style:'justify-content:center'}, 'Create my free account'));
  return el('div', null, el('div', {class:'site'}, siteNav()), el('div', {class:'auth'}, el('h1', null, 'Create your free account'), el('div', {class:'why'}, why),
    el('button', {class:'btn oauth', type:'button', onclick:() => createAccount({first:'Sample', last:'User', business:'Sample Business', email:'sample@example.com'}, intent, 'Google sign-up')}, 'Continue with Google'),
    el('div', {class:'or'}, 'or with email'), f, el('p', {class:'muted', style:'margin-top:14px'}, 'Already have an account? ', el('a', {href:'#/login'}, 'Log in'))));
}
function createAccount(u, intent, source) {
  S.user = Object.assign({}, u, {since:now(), invited:false}); S.intent = intent; S.plan = 'free';
  const r = quoteRange(S.quote);
  if (intent === 'build') S.project = {name:`${(TYPES.find(t => t.id === S.quote.type) || TYPES[0]).label}`, stage:1, lo:r.lo, hi:r.hi, deposit:Math.round(r.lo / 2), paid:false, files:[], history:[]};
  S.crm.contacts = [{name:`${u.first} ${u.last}`, company:u.business, note:'You'}];
  S.messages = [{from:'iCelestial', text:`Welcome to iCelestial, ${u.first}. This is your space: your ${intent === 'build' ? 'project' : intent === 'audit' ? 'audits' : 'courses'}, payments and messages live here, plus a free CRM for your own customers.`, at:now()}];
  S.leads.unshift({name:`${u.first} ${u.last}`, business:u.business, intent, source, at:now(), status:intent === 'build' ? 'Quote saved' : intent === 'audit' ? 'Quick Scan saved' : 'Course started', value:intent === 'build' ? r.lo : 0, you:true});
  save(); location.hash = '#/app'; toast('Account created. Welcome to your space.');
}
function vLogin() {
  return el('div', null, el('div', {class:'site'}, siteNav()), el('div', {class:'auth'}, el('h1', null, 'Log in'),
    el('form', {class:'form', onsubmit:e => { e.preventDefault(); if (S.user) { location.hash = '#/app'; } else toast('No account on this device yet. Create one, or accept an invite.'); }},
      el('label', null, 'Email', el('input', {type:'email', required:true})), el('label', null, 'Password', el('input', {type:'password', required:true})), el('button', {class:'btn primary', type:'submit', style:'justify-content:center'}, 'Log in')),
    el('div', {class:'or'}, 'or'), el('button', {class:'btn oauth', type:'button', onclick:() => { if (S.user) location.hash = '#/app'; else toast('No account on this device yet.'); }}, 'Continue with Google'),
    el('p', {class:'muted', style:'margin-top:14px'}, 'New here? ', el('a', {href:'#/'}, 'Choose what you want to do'))));
}
function vInvite() {
  const pending = S.invites.filter(i => i.status !== 'Accepted');
  const inv = pending[0];
  return el('div', null, el('div', {class:'site'}, siteNav()), el('div', {class:'auth'}, el('h1', null, 'Accept your invite'),
    inv ? el('div', {class:'why'}, `iCelestial invited ${inv.client}. Your projects, invoices and care reports are already in your space.`) : el('div', {class:'why'}, 'No open invites. Ask iCelestial to send one, or create an account.'),
    inv ? el('form', {class:'form', onsubmit:e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); acceptInvite(inv, x); }},
      el('label', null, 'Invite code', el('input', {name:'code', value:inv.code, required:true})),
      el('div', {class:'two'}, el('label', null, 'First name', el('input', {name:'first', required:true, value:'Sample'})), el('label', null, 'Last name', el('input', {name:'last', required:true, value:'Admin'}))),
      el('label', null, 'Set a password', el('input', {type:'password', required:true, minlength:'8', value:'samplepass'})),
      el('button', {class:'btn primary', type:'submit', style:'justify-content:center'}, 'Join my space')) : el('a', {class:'btn primary', href:'#/'}, 'Get started')));
}
function acceptInvite(inv, x) {
  if (x.code.trim().toUpperCase() !== inv.code) { toast('That code does not match the invite'); return; }
  inv.status = 'Accepted';
  S.user = {first:x.first, last:x.last, business:inv.client, email:inv.email, since:now(), invited:true}; S.intent = 'build'; S.plan = 'free';
  S.project = {name:'League app (sample)', stage:2, lo:250000, hi:250000, deposit:125000, paid:true, files:[], history:[
    {what:'League website (sample)', status:'Launched', amt:75000}, {what:'League app (sample)', status:'In build, 50% paid', amt:250000}]};
  S.care = [{name:'Site Care', amt:15000}, {name:'App Care (from handover)', amt:25000}];
  S.crm.contacts = [{name:`${x.first} ${x.last}`, company:inv.client, note:'You'}, {name:'Sample coach', company:'Club A (sample)', note:'Team registration'}, {name:'Sample sponsor', company:'Sponsor B (sample)', note:'Renewal due'}];
  S.crm.deals = [{name:'Sponsor B renewal', stage:'Talking', value:150000}, {name:'Club A registration', stage:'New', value:20000}];
  S.messages = [{from:'iCelestial', text:`Welcome, ${x.first}. Everything we have built for ${inv.client} is here: the website, the app build, care reports and invoices. Run the league in your CRM, and upgrade when you want IRIS connected to your apps.`, at:now()}];
  S.leads.unshift({name:`${x.first} ${x.last}`, business:inv.client, intent:'existing client', source:'Invite', at:now(), status:'Invite accepted', value:0, you:true});
  save(); location.hash = '#/app'; toast('Invite accepted');
}

/* ---------- Client space ---------- */
const PNAV = [['home','Home'],['project','My project'],['audits','Audits'],['academy','Academy'],['crm','CRM'],['billing','Billing'],['messages','Messages'],['upgrade','Upgrade']];
function portal(sub) {
  if (!S.user) { location.hash = '#/'; return el('div'); }
  const nav = el('nav', {class:'nav'}, PNAV.map(([id, l]) => el('a', {href:`#/app/${id}`, class:id === 'upgrade' && S.plan === 'free' ? 'up' : null, 'aria-current':sub === id ? 'page' : null}, l)));
  const mnav = el('nav', {class:'mnav', 'aria-label':'Your space'}, PNAV.map(([id, l]) => el('a', {href:`#/app/${id}`, 'aria-current':sub === id ? 'page' : null}, l)));
  const views = {home:pHome, project:pProject, audits:pAudits, academy:pAcademy, crm:pCrm, billing:pBilling, messages:pMessages, upgrade:pUpgrade, apps:pApps};
  const titles = {home:`Hello, ${S.user.first}`, project:'My project', audits:'Audits', academy:'Academy', crm:'CRM', billing:'Billing', messages:'Messages', upgrade:'Upgrade', apps:'Connected apps'};
  return el('div', {class:'app portal'},
    el('aside', {class:'side'}, el('div', {class:'brand'}, logo(30), el('div', null, el('b', null, 'iCelestial'), el('span', null, S.user.business))),
      el('div', {class:'plan'}, `${(PLANS.find(p => p.id === S.plan) || PLANS[0]).name} plan`), nav,
      el('div', {class:'foot'}, el('button', {class:'btn ghost sm', onclick:() => { S.user = null; save(); location.hash = '#/'; }}, 'Log out'))),
    el('div', {class:'main'}, el('header', {class:'top'}, el('div', null, el('h1', null, titles[sub] || 'Home'), el('div', {class:'sub'}, S.user.business)), el('div', {class:'grow'}), el('span', {class:'preview-badge'}, `${(PLANS.find(p => p.id === S.plan) || PLANS[0]).name} plan`)),
      mnav, el('main', {class:'view'}, (views[sub] || pHome)())));
}
function nextSteps() {
  const p = S.project, i = S.intent;
  if (i === 'build' && p) return [['Account created', true], ['Confirm your quote', !!p.confirmed || p.stage > 1], ['Pay the 50% deposit', p.paid], ['Send your logo, photos and text', p.files.length > 0], ['Review the first draft', p.stage > 3]];
  if (i === 'audit') return [['Account created', true], ['Quick Scan saved', !!S.audit], ['Get the Complete Audit (US$29)', !!(S.audit && S.audit.full)], ['Book a call about the fixes', false]];
  return [['Account created', true], ['Start your first course', Object.keys(S.courses).length > 0], ['Finish a course', Object.values(S.courses).some(v => v >= 3)]];
}
function pHome() {
  const steps = nextSteps();
  const list = el('div', null, steps.map(([t, d]) => el('div', {class:'check' + (d ? ' done' : '')}, el('i', null, d ? '✓' : ''), el('span', {class:'t'}, t))));
  const p = S.project;
  return el('div', {class:'grid'},
    el('div', {class:'grid g-2'},
      el('section', {class:'panel'}, el('header', null, el('h2', null, 'Your next steps')), list),
      el('section', {class:'panel'}, el('header', null, el('h2', null, p ? p.name : 'Start something')), el('div', {class:'body'}, p ? [stagesBar(p.stage), el('p', {class:'muted'}, p.paid ? 'Deposit received. The team is building.' : `Deposit due to start: ${both(p.deposit)}`), el('a', {class:'btn', href:'#/app/project'}, 'Open project')]
        : [el('p', {class:'muted', style:'margin-top:0'}, 'No project yet.'), el('a', {class:'btn primary', href:'#/start/build'}, 'Start a project')]))),
    el('div', {class:'grid g-kpi'}, kpi(String(S.crm.contacts.length), 'Contacts in your CRM'), kpi(String(S.crm.deals.length), 'Deals'), kpi(String(S.crm.tasks.filter(t => !t.done).length), 'Open tasks')),
    S.plan === 'free' ? upsell() : null);
}
const kpi = (v, l) => el('div', {class:'kpi'}, el('b', {class:'num'}, v), el('span', null, l));
const STAGES = ['Quote', 'Deposit', 'Build', 'Review', 'Launch', 'Care'];
function stagesBar(cur) { return el('div', {class:'stages', role:'list', 'aria-label':'Project stages'}, STAGES.map((s, i) => el('div', {role:'listitem', class:i < cur ? 'done' : i === cur ? 'now' : ''}, s))); }
function upsell() {
  return el('section', {class:'panel'}, el('header', null, el('h2', null, 'Run your business from here'), el('div', {class:'grow'}), el('a', {class:'btn primary', href:'#/app/upgrade'}, 'Upgrade your CRM')),
    el('div', {class:'body'}, el('div', {class:'locked'}, [['Connect your apps','WhatsApp, Gmail, Instagram, Google Calendar, QuickBooks'],['IRIS works for you','Routes new work, drafts replies, chases payments, escalates what needs you'],['Your team','Up to 10 users with roles'],['Automations','Follow-ups and reminders that run themselves']].map(([b, s]) => el('div', {class:'lock'}, el('b', null, b), s, el('div', null, el('span', {class:'tag L2'}, 'Business plan')))))));
}
function pProject() {
  const p = S.project;
  if (!p) return el('div', {class:'panel'}, el('div', {class:'body'}, el('p', {style:'margin-top:0'}, 'No project yet.'), el('a', {class:'btn primary', href:'#/start/build'}, 'Get a price')));
  const hist = p.history && p.history.length ? el('section', {class:'panel'}, el('header', null, el('h2', null, 'Built with iCelestial')), el('ul', {class:'rows'}, p.history.map(h => el('li', null, el('span', {class:'dot ok'}), el('div', null, el('div', {class:'t'}, h.what), el('div', {class:'m'}, h.status)), el('div', {class:'r num'}, jmd(h.amt)))))) : null;
  return el('div', {class:'grid'},
    el('section', {class:'panel'}, el('header', null, el('h2', null, p.name), el('div', {class:'grow'}), el('span', {class:'num muted'}, p.lo === p.hi ? jmd(p.lo) : `${jmd(p.lo)} – ${jmd(p.hi)}`)),
      el('div', {class:'body'}, stagesBar(p.stage),
        p.stage === 0 || p.stage === 1 ? el('div', {class:'opts', style:'margin-top:14px'}, p.stage === 0 || p.stage === 1 ? el('button', {class:'btn', onclick:() => { p.stage = Math.max(p.stage, 1); p.confirmed = true; save(); render(); toast('Quote confirmed'); }}, p.confirmed ? 'Quote confirmed' : 'Confirm quote') : null, el('button', {class:'btn primary', onclick:payDeposit}, `Pay deposit ${both(p.deposit)}`)) : null,
        p.stage === 2 ? el('div', {class:'opts', style:'margin-top:14px'}, el('span', {class:'muted', style:'align-self:center'}, 'The team is building.'), el('button', {class:'btn', onclick:() => { p.stage = 3; S.messages.push({from:'iCelestial', text:'Your first draft is ready to review in My project.', at:now()}); save(); render(); }}, 'Prototype: skip to first draft')) : null,
        p.stage === 3 ? el('div', {class:'opts', style:'margin-top:14px'}, el('button', {class:'btn primary', onclick:() => { p.stage = 4; save(); render(); toast('Approved. Launch is next.'); }}, 'Approve the draft'), el('button', {class:'btn', onclick:() => { S.messages.push({from:'me', text:'I have some changes to the draft.', at:now()}); save(); location.hash = '#/app/messages'; }}, 'Ask for changes')) : null)),
    el('section', {class:'panel'}, el('header', null, el('h2', null, 'Files for your build'), el('div', {class:'grow'}), el('label', {class:'btn sm'}, 'Upload', el('input', {type:'file', class:'sr', multiple:true, onchange:e => { [...e.target.files].forEach(f => p.files.push({name:f.name, at:now()})); save(); render(); toast('Uploaded (stays on this device in the prototype)'); }}))),
      p.files.length ? el('ul', {class:'rows'}, p.files.map(f => el('li', null, el('span', {class:'dot ac'}), el('div', {class:'t'}, f.name), el('div', {class:'r m'}, ago(f.at))))) : el('div', {class:'empty'}, 'Logo, photos and page text go here.')),
    hist);
}
function payDeposit() {
  const p = S.project;
  const body = el('div', {class:'form'},
    el('p', {style:'margin:0'}, `Deposit: ${both(p.deposit)} (50% of the low end of your range).`),
    el('button', {class:'btn primary', onclick:() => { p.paid = true; p.stage = 2; p.via = 'PayPal'; S.leads.forEach(l => { if (l.you) { l.status = 'Deposit paid'; l.deposit = true; } }); save(); closeDrawer(); render(); toast('Paid with PayPal (simulated). The build starts.'); }}, `Pay ${usd(p.deposit)} with PayPal`),
    el('button', {class:'btn', onclick:() => { p.paid = true; p.stage = 2; p.via = 'Bank transfer'; S.leads.forEach(l => { if (l.you) { l.status = 'Deposit sent by bank'; l.deposit = true; } }); save(); closeDrawer(); render(); toast('Marked as sent. The team confirms it lands, then the build starts.'); }}, 'I paid by bank transfer'),
    el('p', {class:'muted', style:'font-size:13px;margin:0'}, 'Bank details appear here in the live version. PayPal charges in US$.'));
  openDrawer('Pay your deposit', body);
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
    el('button', {class:'btn sm', disabled:done >= c.lessons, onclick:() => { S.courses[c.id] = Math.min(c.lessons, done + 1); save(); render(); }}, done >= c.lessons ? 'Completed' : done ? 'Next lesson' : 'Start')); }));
}
function pCrm() {
  const c = S.crm, cap = S.plan === 'free' ? 100 : Infinity;
  const addC = el('form', {class:'form', style:'grid-template-columns:1fr 1fr auto;display:grid;align-items:end', onsubmit:e => { e.preventDefault(); if (c.contacts.length >= cap) { toast('Free plan holds 100 contacts. Upgrade for unlimited.'); return; } const x = Object.fromEntries(new FormData(e.target)); c.contacts.push({name:x.name, company:x.company, note:''}); save(); render(); }},
    el('label', null, 'Name', el('input', {name:'name', required:true})), el('label', null, 'Company', el('input', {name:'company'})), el('button', {class:'btn', type:'submit'}, 'Add'));
  const stages = ['New', 'Talking', 'Won'];
  const board = el('div', {class:'board-mini'}, stages.map(s => el('div', {class:'colm'}, el('h4', null, s), c.deals.filter(d => d.stage === s).map(d => el('div', {class:'cardm'}, el('div', null, d.name), el('div', {class:'muted num', style:'font-size:12.5px'}, jmd(d.value)), s !== 'Won' ? el('button', {class:'btn ghost sm', style:'padding:2px 0', onclick:() => { d.stage = stages[stages.indexOf(s) + 1]; save(); render(); }}, `Move to ${stages[stages.indexOf(s) + 1]}`) : null)))));
  const addD = el('form', {class:'form', style:'grid-template-columns:1fr 1fr auto;display:grid;align-items:end;margin-top:12px', onsubmit:e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); c.deals.push({name:x.name, stage:'New', value:Number(x.value) || 0}); save(); render(); }},
    el('label', null, 'Deal', el('input', {name:'name', required:true})), el('label', null, 'Value (J$)', el('input', {name:'value', type:'number', min:'0'})), el('button', {class:'btn', type:'submit'}, 'Add'));
  const tl = el('ul', {class:'rows'}, c.tasks.map(t => el('li', null, el('input', {type:'checkbox', checked:t.done, 'aria-label':t.title, onchange:() => { t.done = !t.done; save(); render(); }}), el('div', {class:'t', style:t.done ? 'text-decoration:line-through;color:var(--ink-3)' : ''}, t.title))));
  const addT = el('form', {class:'form', style:'grid-template-columns:1fr auto;display:grid;align-items:end;padding:12px 16px', onsubmit:e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); c.tasks.push({title:x.title, done:false}); save(); render(); }}, el('label', null, 'Task', el('input', {name:'title', required:true})), el('button', {class:'btn', type:'submit'}, 'Add'));
  return el('div', {class:'grid'},
    el('div', {class:'grid g-2'},
      el('section', {class:'panel'}, el('header', null, el('h2', null, 'Contacts'), el('div', {class:'grow'}), el('span', {class:'muted num'}, S.plan === 'free' ? `${c.contacts.length} of 100` : String(c.contacts.length))),
        el('ul', {class:'rows'}, c.contacts.map(x => el('li', null, el('span', {class:'dot ac'}), el('div', null, el('div', {class:'t'}, x.name), el('div', {class:'m'}, [x.company, x.note].filter(Boolean).join(' · ')))))), el('div', {class:'body'}, addC)),
      el('section', {class:'panel'}, el('header', null, el('h2', null, 'Pipeline')), el('div', {class:'body'}, board, addD))),
    el('section', {class:'panel'}, el('header', null, el('h2', null, 'Tasks')), c.tasks.length ? tl : el('div', {class:'empty'}, 'No tasks yet.'), addT),
    S.plan === 'free' ? upsell() : el('section', {class:'panel'}, el('header', null, el('h2', null, 'IRIS is on'), el('div', {class:'grow'}), el('a', {class:'btn', href:'#/app/apps'}, 'Connected apps')), el('div', {class:'body muted'}, 'IRIS now triages new work from your connected apps, drafts replies for you to send, and flags payments and deadlines. (Live in the build; simulated here.)')));
}
function pBilling() {
  const p = S.project, rows = [];
  if (p) rows.push([p.name + ' deposit', p.paid ? `Paid${p.via ? ` (${p.via})` : ''}` : 'Due', p.deposit]);
  (S.care || []).forEach(c => rows.push([c.name, 'Monthly, due the 28th', c.amt]));
  if (S.plan !== 'free') rows.push([`${(PLANS.find(x => x.id === S.plan) || {}).name} plan`, 'Monthly with PayPal', (PLANS.find(x => x.id === S.plan) || {}).jmd]);
  return el('section', {class:'panel'}, el('header', null, el('h2', null, 'Invoices and payments')),
    rows.length ? el('div', {class:'tbl-wrap'}, el('table', null, el('thead', null, el('tr', null, el('th', null, 'Item'), el('th', null, 'Status'), el('th', {class:'n'}, 'Amount'))), el('tbody', null, rows.map(r => el('tr', null, el('td', null, r[0]), el('td', null, r[1]), el('td', {class:'n'}, both(r[2]))))))) : el('div', {class:'empty'}, 'Nothing billed yet.'));
}
function pMessages() {
  const box = el('div', {class:'thread'}, S.messages.map(m => el('div', {class:'msg' + (m.from === 'me' ? ' me' : '')}, m.text, el('small', null, `${m.from === 'me' ? 'You' : 'iCelestial'} · ${ago(m.at)}`))));
  const f = el('form', {class:'form', style:'display:grid;grid-template-columns:1fr auto;gap:8px;padding:12px 16px;border-top:1px solid var(--hair)', onsubmit:e => { e.preventDefault(); const t = new FormData(e.target).get('t').trim(); if (!t) return; S.messages.push({from:'me', text:t, at:now()});
    S.messages.push({from:'iCelestial', text:'Got it. IRIS logged this for the team; you get a reply within 30 minutes during business hours (sample auto-reply).', at:now()}); save(); render(); }},
    el('label', {class:'sr', for:'msg'}, 'Message'), el('input', {id:'msg', name:'t', placeholder:'Write to the iCelestial team', autocomplete:'off'}), el('button', {class:'btn primary', type:'submit'}, 'Send'));
  return el('section', {class:'panel'}, el('header', null, el('h2', null, 'iCelestial team')), box, f);
}
function pUpgrade() {
  return el('div', null, el('p', {class:'muted', style:'margin-top:0'}, 'Prices per company, per month. PayPal bills in US$. Draft prices for testing.'),
    el('div', {class:'plans'}, PLANS.map(p => el('div', {class:'plan-card' + (S.plan === p.id ? ' pick' : '')}, el('h3', null, p.name), el('div', {class:'p num'}, p.jmd ? jmd(p.jmd) : 'Free'), el('div', {class:'muted num'}, p.jmd ? `${usd(p.jmd)} a month` : 'Always free'), el('div', null, p.line), el('ul', null, p.items.map(i => el('li', null, i))),
      S.plan === p.id ? el('span', {class:'tag ok', style:'align-self:flex-start;margin:0'}, 'Your plan') : p.id === 'free' ? null : el('button', {class:'btn primary', onclick:() => { S.plan = p.id; S.upgrades.unshift({business:S.user.business, plan:p.name, jmd:p.jmd, at:now()}); S.leads.forEach(l => { if (l.you) l.status = `Upgraded to ${p.name}`; }); save(); location.hash = '#/app/apps'; toast(`Subscribed to ${p.name} with PayPal (simulated)`); }}, `Subscribe with PayPal · ${usd(p.jmd)}/mo`)))));
}
function pApps() {
  if (S.plan === 'free') { location.hash = '#/app/upgrade'; return el('div'); }
  const APPS = [['whatsapp','WhatsApp Business'],['gmail','Gmail'],['instagram','Instagram'],['gcal','Google Calendar'],['quickbooks','QuickBooks']];
  return el('div', null, el('p', {class:'muted', style:'margin-top:0'}, 'Connect the tools you already use. IRIS reads new messages and bookings, drafts replies for you, and keeps your pipeline current. (Connections are simulated in this prototype.)'),
    el('div', {class:'appgrid'}, APPS.map(([id, n]) => el('div', {class:'appcard'}, el('strong', null, n), el('button', {class:'btn sm' + (S.apps[id] ? '' : ' primary'), onclick:() => { S.apps[id] = !S.apps[id]; save(); render(); }}, S.apps[id] ? 'Connected' : 'Connect')))));
}

/* ---------- iCelestial admin ---------- */
function vAdmin() {
  const week = S.leads.filter(l => Date.now() - new Date(l.at) < 7 * 864e5);
  const mrr = S.upgrades.reduce((s, u) => s + u.jmd, 0);
  const tb = el('tbody', null, S.leads.map(l => el('tr', null, el('td', null, el('div', {style:'font-weight:500'}, l.business, l.you ? el('span', {class:'tag ok'}, 'you, just now') : null), el('div', {class:'muted', style:'font-size:12.5px'}, l.name)), el('td', null, l.intent), el('td', null, l.source), el('td', null, l.status), el('td', {class:'n'}, l.value ? jmd(l.value) : '—'), el('td', {class:'n'}, ago(l.at)))));
  const inv = el('form', {class:'form', onsubmit:e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); const code = (x.client.replace(/[^A-Za-z]/g, '').slice(0, 2) || 'IC').toUpperCase() + '-' + (1000 + Math.floor(Math.random() * 9000)); S.invites.unshift({code, client:x.client, email:x.email, status:'Sent', at:now()}); save(); render(); toast(`Invite ${code} created`); }},
    el('div', {class:'two'}, el('label', null, 'Client', el('input', {name:'client', required:true, placeholder:'e.g. an existing client'})), el('label', null, 'Email', el('input', {name:'email', type:'email', required:true}))), el('button', {class:'btn primary', type:'submit'}, 'Send invite'));
  const il = el('ul', {class:'rows'}, S.invites.map(i => el('li', null, el('span', {class:'dot ' + (i.status === 'Accepted' ? 'ok' : 'L1')}), el('div', null, el('div', {class:'t'}, i.client), el('div', {class:'m'}, `${i.code} · ${i.status} · ${ago(i.at)}`)), i.status !== 'Accepted' ? el('a', {class:'btn sm r', href:'#/invite'}, 'Open as client') : null)));
  return el('div', {class:'app admin'},
    el('aside', {class:'side'}, el('div', {class:'brand'}, logo(30), el('div', null, el('b', null, 'IRIS'), el('span', null, 'iCelestial admin'))),
      el('nav', {class:'nav'}, el('a', {href:'#/admin', 'aria-current':'page'}, 'Sign-ups and clients'), el('a', {href:'../', target:'_blank', rel:'noopener'}, 'Open IRIS CRM'))),
    el('div', {class:'main'}, el('header', {class:'top'}, el('div', null, el('h1', null, 'Sign-ups and clients'), el('div', {class:'sub'}, 'Every website sign-up lands here as a lead, tagged with what they chose and where they came from'))),
      el('main', {class:'view'},
        el('div', {class:'grid g-kpi'}, kpi(String(week.length), 'Sign-ups this week'), kpi(String(S.leads.filter(l => l.intent === 'build').length), 'Want a build'), kpi(String(S.leads.filter(l => l.deposit).length), 'Deposits paid or sent'), kpi(jmd(mrr), 'Upgrade revenue a month')),
        el('section', {class:'panel', style:'margin-top:16px'}, el('header', null, el('h2', null, 'New sign-ups (leads in IRIS)')), el('div', {class:'tbl-wrap'}, el('table', null, el('thead', null, el('tr', null, el('th', null, 'Business'), el('th', null, 'Chose'), el('th', null, 'Source'), el('th', null, 'Status'), el('th', {class:'n'}, 'Value'), el('th', {class:'n'}, 'When'))), tb))),
        el('div', {class:'grid g-2', style:'margin-top:16px'},
          el('section', {class:'panel'}, el('header', null, el('h2', null, 'Invite an existing client')), el('div', {class:'body'}, el('p', {class:'muted', style:'margin-top:0'}, 'They sign in and find their builds, invoices and care reports already in their space. Running their business in IRIS is the upgrade.'), inv), il),
          el('section', {class:'panel'}, el('header', null, el('h2', null, 'Upgrades')), S.upgrades.length ? el('ul', {class:'rows'}, S.upgrades.map(u => el('li', null, el('span', {class:'dot ok'}), el('div', null, el('div', {class:'t'}, u.business), el('div', {class:'m'}, `${u.plan} · ${ago(u.at)}`)), el('div', {class:'r num'}, `${jmd(u.jmd)}/mo`)))) : el('div', {class:'empty'}, 'No upgrades yet. Try one from the client space.'))))));
}

/* ---------- router ---------- */
function render() {
  const h = (location.hash || '#/').slice(1);
  const root = $('root'); root.textContent = '';
  const area = h.startsWith('/admin') ? 'admin' : 'site';
  document.documentElement.setAttribute('data-theme', area === 'admin' ? 'dark' : 'light');
  let node;
  if (h === '/' || h === '') node = vHome();
  else if (h === '/start/build') node = vBuild();
  else if (h === '/start/audit') node = vAudit();
  else if (h === '/start/learn') node = vLearn();
  else if (h === '/signup') node = vSignup();
  else if (h === '/login') node = vLogin();
  else if (h === '/invite') node = vInvite();
  else if (h.startsWith('/app')) node = portal(h.split('/')[2] || 'home');
  else if (h.startsWith('/admin')) node = vAdmin();
  else node = vHome();
  root.append(node);
}
window.addEventListener('hashchange', () => { closeDrawer(); render(); window.scrollTo(0, 0); });
$('reset').onclick = () => { S = seed(); save(); location.hash = '#/'; render(); toast('Prototype reset'); };
render();
})();
