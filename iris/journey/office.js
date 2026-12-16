/* IRIS AI Office: customer workspaces on icelestial.com.
   Onboarding (company, type, dashboards) -> 14-day trial -> department dashboards, each with its own AI rep.
   Live mode only. Data: organizations, org_members, crm_* (org_id), org_events, org_money, org_invoices,
   org_people, org_leave, clip_jobs. Server functions: iris-rep (AI), org-team (access). */
(() => {
'use strict';
const O = window.ICEL_OFFICE = {};
/* ---------- The little "i": plain-language explanations for dashboard terms (shared by every dashboard) ---------- */
const GLOSSARY = [
  ['open pipeline', 'The total value of deals you are still working on: not won and not lost yet.'],
  ['pipeline by stage', 'How much your open deals are worth at each step, from first contact to paid.'],
  ['pipeline', 'All your open deals and what they are worth if you win them.'],
  ['sales this month', 'The value of deals marked Won since the 1st of this month.'],
  ['sales by month', 'The value of deals you won in each month.'],
  ['won and lost', 'How many deals closed each month, split into won and lost.'],
  ['win rate', 'Of the deals that closed, the share you won. Won ÷ (won + lost).'],
  ['average deal size', 'The average value of the deals you won.'],
  ['sales cycle', 'The average number of days from creating a deal to winning it. Shorter is better.'],
  ['deals by source', 'Where your deals came from, such as referrals, WhatsApp or ads.'],
  ['money in and out', 'Cash received and cash spent each month.'],
  ['money in', 'Cash received: paid invoices and any money you record as coming in.'],
  ['money out', 'Cash spent: bills, wages, stock and anything you record as going out.'],
  ['net cash flow', 'Money in minus money out. Positive means you kept cash; negative means you used some.'],
  ['monthly burn', 'Your average spending a month, over the last 3 months.'],
  ['cash runway', 'How many months your cash in the bank lasts if spending stays the same and no more money comes in. Cash on hand ÷ net burn.'],
  ['owed to you', 'Invoices you have sent that are not paid yet (accounts receivable).'],
  ['overdue ratio', 'The share of unpaid invoice value that is past its due date.'],
  ['days sales outstanding', 'DSO: on average, how many days customers take to pay you. Lower is better.'],
  ['net margin', 'What is left from every dollar of sales after all costs. Owner money and loans are not counted.'],
  ['gross · net margin', 'Gross margin: what is left from sales after the direct cost of the work. Net margin: what is left after every cost.'],
  ['where the money goes', 'Your spending grouped by category, so you can see what costs the most.'],
  ['invoices', 'Bills you send to customers. Mark one paid and it counts as money in.'],
  ['on the calendar this week', 'Meetings, jobs, deadlines and posts in the next 7 days.'],
  ['open tasks', 'To-dos that are not ticked off yet. Overdue means past the due date.'],
  ['tasks', 'To-dos for you and your team, with due dates.'],
  ['people', 'Everyone on your team who has not left.'],
  ['people by department', 'How your team is spread across departments.'],
  ['onboarding', 'New people still getting set up in their role.'],
  ['away today', 'People on approved leave today.'],
  ['leave requests waiting', 'Time-off requests that a manager has not approved or declined yet.'],
  ['posts planned', 'Social posts on your content calendar for each of the coming weeks.'],
  ['clip studio', 'Upload one long video and IRIS cuts it into 10 short vertical clips for Reels, TikTok and Shorts.'],
  ['caption writer', 'Your Marketing rep (an AI assistant) writes 3 caption options you can copy.'],
  ['content calendar', 'The posts you have planned, by date.'],
  ['cash in', 'All money received: portal payments plus payments recorded in this dashboard.'],
  ['spend', 'All money paid out: finance lines plus spending recorded in this dashboard.'],
  ['due to you', 'Unpaid invoices plus billed deals still waiting for payment.'],
  ['due in the next 30 days', 'Invoice payments clients should make in the next 30 days, including anything already overdue.'],
  ['needs you', 'Overdue payments, tasks, new client requests and other things waiting on a decision, most urgent first.'],
  ['money due to you', 'What clients owe, by the month it is due. Anything overdue is counted in this month.'],
  ['recurring a month', 'Income the plan expects every month from care plans and IRIS subscriptions, from January.'],
  ['work delivered', 'Items in the work log each month, by area: builds, care, sales, strategy, content and internal work.'],
  ['q4 cash plan', 'Planned money in and out for January to March 2027, from the business plan.'],
  ['path to j$100m', 'The plan for revenue by business line each financial year, with the team size needed.'],
  ['iris workspaces', 'Companies that have set up an IRIS workspace (your customers using the CRM).'],
  ['on free trial', 'Workspaces inside their 14-day free trial of the Business plan. After it ends they move to Free.'],
  ['service orders', 'Orders sent from the Services page. Open means the team has not finished them.'],
  ['client requests', 'Everything clients send from their workspace: orders, changes, problems and messages.'],
  ['ai rep messages', 'Questions answered by the AI assistants inside customer dashboards.'],
  ['accounts', 'Everyone who has created an iCelestial login.'],
  ['new accounts', 'Logins created each month.'],
  ['quotes and audits', 'Website price quotes saved and Quick Scans run on the website each month.'],
  ['workspaces by industry', 'Which kinds of companies use IRIS.'],
  ['dashboards in use', 'How many workspaces switched on each dashboard.'],
  ['team', 'Your iCelestial staff, by access level: executives see everything, managers see their team, employees see their own work.'],
  ['what’s live', 'Every part of the platform and whether it is working today.'],
  ['team workload', 'Open tasks for each person on your team.'],
  ['client request status', 'Client requests by status: new, in progress or done.'],
  ['pipeline coverage', 'Open pipeline divided by your monthly sales target. About 3× or more means you have enough deals in play to hit the target.'],
  ['target reached this month', 'Deals won this month as a share of your monthly sales target.'],
  ['cost to win a customer', 'Customer acquisition cost (CAC): marketing spend divided by the number of customers won in the same period.'],
  ['revenue per customer', 'The average value of the deals you won. Compare it with the cost to win a customer: you want it several times higher.'],
  ['cash reserves', 'How many days your cash in the bank would last at your current spending if no money came in. Cash on hand ÷ average daily spending.'],
  ['13-week cash forecast', 'Your expected bank balance for each of the next 13 weeks: today\u2019s cash, plus unpaid invoices by due date, minus your usual weekly spending.'],
  ['owner\u2019s money', 'Money the owner puts in (capital), takes out (drawings) or borrows (loans). It is not sales or costs, so it is kept out of profit and burn.'],
  ['simple balance', 'What the business has, minus what it owes, equals what is yours (equity). Assets = liabilities + equity.'],
  ['strategy tools', 'Planning frameworks: SWOT, TOWS, SOAR, PESTEL and VRIO. Fill one in, save it, and review it every quarter.'],
  ['business plan', 'A one-page plan: summary, market, offer, marketing, operations and money. Numbers fill in from your dashboards.'],
  ['your 7 systems', 'The 7 systems every small business needs: customers, content, tasks, money, documents, marketing and AI. Tick them off as you set them up in IRIS.'],
  ['active team members', 'Staff who can sign in and work today.'],
  ['assigned projects', 'Client projects you have been given access to.'],
  ['direct-report employees', 'People who report straight to you.'],
  ['my open tasks', 'Your to-dos that are not done yet.'],
  ['open team tasks', 'To-dos for people on your team that are not done yet.'],
  ['outstanding project value', 'What tracked client projects are worth, minus what has been paid so far.'],
  ['work items logged', 'Entries in the work log: what was built, sent or delivered.'],
  ['my projects', 'Client projects you work on, with their stage.'],
  ['my tasks', 'Your to-dos. Tick one off when it is done.'],
  ['my work log', 'A record of what you did each day, so the team can see progress.'],
  ['team work log', 'What your team did each day.'],
  ['who reports to whom', 'The reporting lines: each person and the manager they report to.'],
  ['what each role can see', 'What executives, managers and employees can open and change.'],
  ['company projects & billing', 'Every client project with its value, what is paid and the next payment due.'],
  ['team change history', 'A record of who added, changed or removed someone on the team.']
];
/* Add the "i" to any KPI label or panel title that has a glossary entry, wherever it is drawn (team views, CEO dashboard, customer dashboards). */
const decorate = root => { (root.querySelectorAll ? root : document).querySelectorAll('.kpi > span:first-of-type, .panel > header h2').forEach(n => { if (n.querySelector('.tip') || n.dataset.tipDone) return; n.dataset.tipDone = '1'; const t = window.ICEL_TIP && window.ICEL_TIP(n.textContent); if (t) n.append(t); }); };
let decoT = null; new MutationObserver(() => { clearTimeout(decoT); decoT = setTimeout(() => decorate(document), 60); }).observe(document.documentElement, { childList:true, subtree:true });
const tipKey = l => String(l || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim();
const tipText = label => { const k = tipKey(label); if (!k) return null; const hit = GLOSSARY.find(([g]) => k === g) || GLOSSARY.find(([g]) => k.startsWith(g)); return hit ? hit[1] : null; };
let tipBox = null, tipFor = null;
const hideTip = () => { if (tipBox) tipBox.hidden = true; if (tipFor) tipFor.setAttribute('aria-expanded', 'false'); tipFor = null; };
const showTip = (btn, text) => {
  if (!tipBox) { tipBox = document.createElement('div'); tipBox.className = 'tip-box'; tipBox.setAttribute('role', 'tooltip'); tipBox.id = 'icel-tip'; document.body.append(tipBox);
    document.addEventListener('click', e => { if (tipFor && !tipFor.contains(e.target)) hideTip(); }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); }); window.addEventListener('scroll', hideTip, { passive:true }); }
  tipBox.textContent = text; tipBox.hidden = false; tipFor = btn; btn.setAttribute('aria-expanded', 'true');
  const r = btn.getBoundingClientRect(), w = Math.min(280, window.innerWidth - 24); tipBox.style.width = w + 'px';
  const left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2));
  const h = tipBox.offsetHeight, top = r.bottom + 8 + h > window.innerHeight ? r.top - h - 8 : r.bottom + 8;
  tipBox.style.left = left + 'px'; tipBox.style.top = Math.max(8, top) + 'px';
};
/* ICEL_TIP(label) -> a small "i" button explaining the term, or null if the term isn't in the glossary. ICEL_TIP(label, text) uses your own text. */
window.ICEL_TIP = (label, own) => {
  const text = own || tipText(label); if (!text) return null;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'tip'; b.textContent = 'i';
  b.setAttribute('aria-label', `What is ${String(label).replace(/\(.*?\)/g, '').trim()}?`); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-describedby', 'icel-tip');
  b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (tipFor === b) hideTip(); else showTip(b, text); });
  b.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches) showTip(b, text); });
  b.addEventListener('mouseleave', () => { if (matchMedia('(hover:hover)').matches && tipFor === b) hideTip(); });
  b.addEventListener('focus', () => showTip(b, text)); b.addEventListener('blur', () => { if (tipFor === b) hideTip(); });
  return b;
};
window.ICEL_TIP.text = tipText;
window.ICEL_TIP.all = () => GLOSSARY.slice();

let A, sb, el, state = { org:null, role:null, uid:null };

const INDUSTRIES = [
  ['media', 'Media', 'Publishers, broadcasters, creators and agencies'],
  ['sports', 'Sports organization or federation', 'Clubs, leagues, federations and events'],
  ['tourism', 'Tourism and hospitality', 'Hotels, villas, tours, attractions and restaurants'],
  ['technology', 'Technology', 'Software, IT services and digital products'],
  ['trades', 'Trades and professional services', 'Plumbers, electricians, roofers, accountants and other skilled services']];
const TRADES = ['Plumber', 'Electrician', 'Roofer', 'Carpenter', 'Mason or builder', 'Painter', 'AC and refrigeration technician', 'Mechanic', 'Welder', 'Landscaper', 'Cleaning service', 'Accountant', 'Lawyer', 'Consultant', 'Other'];
const DEPTS = [
  ['marketing', 'Marketing', 'Your content calendar, posts planned per week and caption ideas'],
  ['operations', 'Operations', 'Calendar, job pipeline, sales summary and team tasks'],
  ['finance', 'Finance', 'Money in and out, invoices, cash runway and the numbers that matter'],
  ['sales', 'Sales', 'Contacts, deals, follow-ups, win rate and average deal size'],
  ['hr', 'HR', 'Your people, roles, start dates and leave requests'],
  ['admin', 'Admin', 'Company settings, who has access and your plan']];
const SUGGEST = { media:['marketing', 'operations', 'sales', 'finance'], sports:['marketing', 'operations', 'finance', 'admin'], tourism:['marketing', 'operations', 'sales', 'finance'], technology:['sales', 'operations', 'finance', 'marketing'], trades:['operations', 'sales', 'finance', 'marketing'] };
const OWNER_CATS = ['Owner investment', 'Owner drawings', 'Loan'];
const STAGES = ['Lead', 'Contacted', 'Proposal', 'Negotiation', 'Won', 'Lost'];
const SYM = { JMD:'J$', USD:'US$', TTD:'TT$', BBD:'Bds$', XCD:'EC$', GBP:'£', CAD:'C$', EUR:'€' };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ROLE_LABEL = { executive:'Executive', manager:'Manager', employee:'Employee' };
const REP_NAME = { marketing:'Marketing rep', operations:'Operations rep', finance:'Finance rep', sales:'Sales rep', hr:'HR rep', admin:'Admin rep' };

const today = () => new Date().toISOString().slice(0, 10);
const ym = d => String(d).slice(0, 7);
const money = n => { const v = Math.round(Number(n) || 0); return (v < 0 ? '\u2212' : '') + (SYM[state.org && state.org.currency] || '$') + Math.abs(v).toLocaleString('en-US'); };
const short = n => { n = Number(n) || 0; const a = Math.abs(n); return (a >= 1e6 ? (a / 1e6).toFixed(1) + 'M' : a >= 1e3 ? Math.round(a / 1e3) + 'k' : String(Math.round(a))); };
const lastMonths = n => { const d = new Date(), out = []; for (let i = n - 1; i >= 0; i--) { const x = new Date(d.getFullYear(), d.getMonth() - i, 1); out.push(x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0')); } return out; };
const days = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
const nice = e => { const c = e && e.code; if (c === '23514' || c === '23502') return 'Fill in every field marked as needed.'; if (c === '42501') return 'Your role can’t change this. Ask an executive.'; return (e && e.message) || 'Something went wrong. Try again.'; };
const q = p => p.then(r => { if (r.error) throw r.error; return r.data; });
const toast = m => A.toast(m);
const pop = (t, b, o) => window.ICEL_MODAL(t, b, o);
let confirmAt = {};
const confirm2 = id => { if (confirmAt[id] && Date.now() - confirmAt[id] < 4000) return true; confirmAt[id] = Date.now(); toast('Press again to confirm'); return false; };
const panel = (title, sub, ...body) => el('section', { class:'panel of-panel' }, el('header', null, el('div', null, el('h2', null, title, window.ICEL_TIP(title)), sub ? el('div', { class:'of-sub' }, sub) : null)), el('div', { class:'body' }, body));
const kpi = (v, l, s) => el('div', { class:'kpi' }, el('b', null, v), el('span', null, l, window.ICEL_TIP(l)), s ? el('small', null, s) : null);
const bar = (...k) => el('div', { class:'of-bar' }, k);
const async_ = fn => { const box = el('div', { class:'of-loading' }, 'Loading…'); fn().then(n => box.replaceWith(n)).catch(e => { box.textContent = nice(e); }); return box; };

/* ---------- Brand: the workspace takes the customer's own colours, logo and heading font ---------- */
const HEX = /^#[0-9a-f]{6}$/i;
const lum = h => { const n = parseInt(h.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const shade = (h, k) => { const n = parseInt(h.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join(''); };
const goodFont = f => f && /^[A-Za-z0-9 \-]{2,40}$/.test(f) && !/^(ui-|system|var|-)/i.test(f) && !/-var$/i.test(f);
O.applyBrand = b => {
  b = b || (state.org && state.org.brand) || {};
  let tag = document.getElementById('of-brand'); if (!tag) { tag = document.createElement('style'); tag.id = 'of-brand'; document.head.append(tag); }
  const css = [];
  if (HEX.test(b.primary || '')) { let p = b.primary; if (lum(p) > 0.55) p = shade(p, 0.55); const on = lum(p) > 0.4 ? '#161616' : '#FFFFFF';
    css.push(`--primary:${p};--primary-2:${shade(p, 1.15)};--act:${p};--act-fill:${p};--on-primary:${on};--on-act:${on}`); }
  if (HEX.test(b.accent || '')) css.push(`--accent:${b.accent};--accent-2:${shade(b.accent, 1.12)};--ok:${b.accent};--l2:${b.accent}`);
  if (goodFont(b.font)) { css.push(`--font-display:'${b.font}','Playfair Display',Georgia,serif`);
    if (!document.querySelector(`link[data-brand-font="${b.font}"]`)) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.brandFont = b.font; l.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(b.font).replace(/%20/g, '+')}:wght@400;600;700&display=swap`; document.head.append(l); } }
  tag.textContent = css.length ? `body.of-branded{${css.join(';')}}` : '';
  document.body.classList.toggle('of-branded', !!css.length);
};
O.clearBrand = () => { document.body.classList.remove('of-branded'); };
O.brandLogo = size => { const b = state.org && state.org.brand; if (!b || !b.logo) return null; return el('img', { src:b.logo, alt:'', class:'of-logo', width:size || 30, height:size || 30, onerror:e => { e.target.remove(); } }); };
async function scanSite(url) {
  const { data, error } = await sb.functions.invoke('brand-scan', { body:{ url } });
  if (data && (data.ok || data.error)) return data;
  try { return await error.context.json(); } catch (e) { return { error:'We couldn\u2019t scan that site right now. You can pick your colours yourself.' }; }
}
function brandEditor(st, onChange) {
  const box = el('div', { class:'of-brandbox' });
  const draw = () => { box.textContent = ''; const b = st.brand || {};
    const pick = (k, label) => el('label', { class:'of-swatch' }, el('input', { type:'color', value:HEX.test(b[k] || '') ? b[k] : (k === 'primary' ? '#710014' : '#B38F6F'), oninput:e => { st.brand = { ...st.brand, [k]:e.target.value }; O.applyBrand(st.brand); if (onChange) onChange(); } }), el('span', null, label));
    box.append(el('div', { class:'of-brandprev' }, b.logo ? el('img', { src:b.logo, alt:'Logo found on your website', onerror:e => { e.target.replaceWith(el('span', { class:'of-nologo' }, 'No logo found')); } }) : el('span', { class:'of-nologo' }, 'No logo found'),
      el('div', null, el('b', { class:'of-brandname' }, st.name || 'Your company'), el('div', { class:'of-sub' }, goodFont(b.font) ? `Heading font: ${b.font}` : 'Headings use the IRIS font'))),
      el('div', { class:'of-swatches' }, pick('primary', 'Main colour'), pick('accent', 'Second colour')),
      el('label', null, 'Logo link (optional)', el('input', { type:'url', placeholder:'https://…/logo.png', value:b.logo || '', onchange:e => { const v = e.target.value.trim(); st.brand = { ...st.brand, logo:/^https:\/\//.test(v) ? v : '' }; draw(); } })));
  };
  draw(); return { node:box, draw };
}

/* ---------- Load ---------- */
/* Only show what works today. Social posting and clip cutting stay hidden until their servers are connected;
   the AI reps appear once the server reports they are switched on. */
const FEATURES = { social:false, clips:false };
O.repsOn = () => state && state.reps === true;
O.load = async (client, api, user) => {
  sb = client; A = api; el = api.el; state = { org:null, role:null, uid:user.id, reps:null };
  sb.functions.invoke('iris-rep', { body:{ status:true } }).then(r => { const on = !!(r.data && r.data.ready); if (on !== state.reps) { state.reps = on; if (on && /^#\/app\//.test(location.hash)) A.render(); } }, () => { state.reps = false; });
  const { data } = await sb.from('org_members').select('role, title, organizations(*)').eq('user_id', user.id).limit(1).maybeSingle();
  if (data && data.organizations) { state.org = data.organizations; state.role = data.role; }
  if (O.trialing() && A.S.plan === 'free') { A.S.plan = 'business'; A.S.trial = true; }
  if (state.org) O.applyBrand();
  return state.org;
};
O.org = () => state.org;
O.role = () => state.role;
O.trialDays = () => state.org ? Math.ceil((new Date(state.org.trial_ends_at) - Date.now()) / 864e5) : 0;
O.trialing = () => !!state.org && new Date(state.org.trial_ends_at) > new Date();
O.allowed = id => { if (!state.org || !state.org.dashboards.includes(id)) return false; const r = state.role; if (r === 'executive') return true; if (id === 'finance' || id === 'admin') return false; return true; };
O.items = () => DEPTS.filter(([id]) => O.allowed(id)).map(([id, l]) => [id, l]);
O.has = id => DEPTS.some(d => d[0] === id);
O.title = id => (DEPTS.find(d => d[0] === id) || [])[1];
O.sub = id => ({ marketing:'Your content calendar and the posts you have planned', operations:'Calendar, pipeline, sales and tasks', finance:'Cash, invoices and the numbers that matter', sales:'Contacts, deals and follow-ups', hr:'People, roles and leave', admin:'Company settings, access and plan' })[id];
O.banner = () => {
  if (!state.org) return null;
  const d = O.trialDays();
  if (d > 0) return el('div', { class:'of-trial' }, el('span', null, el('b', null, `Free trial: ${d} day${d === 1 ? '' : 's'} left.`), ' Every dashboard is open while you try IRIS.'), el('a', { class:'btn sm', href:'#/app/upgrade' }, 'Choose a plan'));
  if (A.S.plan === 'free') return el('div', { class:'of-trial ended' }, el('span', null, el('b', null, 'Your free trial has ended.'), ' You’re on the Free plan: 1 user, 100 contacts and 1 pipeline.'), el('a', { class:'btn primary sm', href:'#/app/upgrade' }, 'Upgrade'));
  return null;
};

/* ---------- Onboarding ---------- */
O.welcome = () => {
  const st = { step:1, name:(A.S.user && A.S.user.business) || '', website:'', brand:{}, scanned:false, industry:'', trade:'', tradeOther:'', dashboards:[] };
  const wrap = el('div', { class:'of-onboard' });
  const draw = () => {
    wrap.textContent = '';
    const steps = el('ol', { class:'of-steps', 'aria-label':'Setup steps' }, ['Your company', 'Your brand', 'Type of company', 'Your dashboards'].map((t, i) => el('li', { class:i + 1 === st.step ? 'now' : i + 1 < st.step ? 'done' : '' }, t)));
    let body;
    if (st.step === 1) {
      const inp = el('input', { name:'name', required:true, maxlength:'120', value:st.name, autocomplete:'organization' });
      body = el('form', { class:'form', onsubmit:e => { e.preventDefault(); st.name = inp.value.trim(); if (!st.name) return toast('Enter your company name.'); st.step = 2; draw(); } },
        el('h1', null, 'What’s your company called?'), el('p', { class:'of-sub' }, 'This is the name your team sees across IRIS.'),
        el('label', null, 'Company name', inp), el('div', { class:'of-actions' }, el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, 'Next')));
    } else if (st.step === 2) {
      const url = el('input', { name:'website', type:'text', inputmode:'url', placeholder:'yourbusiness.com', value:st.website, autocomplete:'url' });
      const scanBtn = el('button', { class:'btn', type:'button', onclick:async () => { const v = url.value.trim(); if (!v) return toast('Enter your website address, or skip this step.'); st.website = v; scanBtn.disabled = true; scanBtn.textContent = 'Scanning your site…';
          const r = await scanSite(v); scanBtn.disabled = false; scanBtn.textContent = 'Scan again';
          if (r.error) return toast(r.error); st.brand = { ...r.brand, font:goodFont(r.brand.font) ? r.brand.font : '' }; st.scanned = true; O.applyBrand(st.brand); toast(r.note || 'Done. Here\u2019s your brand. Change anything you like.'); st.website = v; draw(); } }, st.scanned ? 'Scan again' : 'Scan my website');
      const ed = brandEditor(st); const edWrap = el('div', { hidden:!st.scanned }, ed.node);
      body = el('form', { class:'form', onsubmit:e => { e.preventDefault(); st.website = url.value.trim(); st.step = 3; draw(); } },
        el('h1', null, 'Make IRIS look like your business'), el('p', { class:'of-sub' }, 'Add your website and IRIS copies your logo and colours, so your workspace feels like your own. You can change them any time in Admin.'),
        el('div', { class:'of-scanrow' }, el('label', null, 'Your website', url), scanBtn), edWrap,
        el('div', { class:'of-actions' }, el('button', { class:'btn ghost', type:'button', onclick:() => { st.step = 1; draw(); } }, 'Back'), el('span', { class:'grow' }),
          el('button', { class:'btn ghost', type:'button', onclick:() => { st.brand = {}; st.scanned = false; O.applyBrand({}); st.step = 3; draw(); } }, 'Skip'), el('button', { class:'btn primary', type:'submit' }, st.scanned ? 'Use this look' : 'Next')));
    } else if (st.step === 3) {
      const tradeBox = el('div', { class:'of-trade' });
      const drawTrade = () => { tradeBox.textContent = ''; if (st.industry !== 'trades') return;
        const sel = el('select', { name:'trade', onchange:e => { st.trade = e.target.value; drawTrade(); } }, el('option', { value:'' }, 'Choose your trade'), TRADES.map(t => el('option', { selected:st.trade === t }, t)));
        tradeBox.append(el('label', null, 'Which trade or service?', sel));
        if (st.trade === 'Other') tradeBox.append(el('label', null, 'Tell us your trade', el('input', { value:st.tradeOther, maxlength:'60', oninput:e => { st.tradeOther = e.target.value; } }))); };
      const cards = el('div', { class:'of-choices', role:'radiogroup', 'aria-label':'Type of company' }, INDUSTRIES.map(([id, l, d]) => el('label', { class:'of-choice' + (st.industry === id ? ' on' : '') },
        el('input', { type:'radio', name:'industry', value:id, checked:st.industry === id, onchange:() => { st.industry = id; if (!st.dashboards.length || st.autoPicked) { st.dashboards = SUGGEST[id].slice(); st.autoPicked = true; } cards.querySelectorAll('.of-choice').forEach(c => c.classList.toggle('on', c.querySelector('input').checked)); drawTrade(); } }),
        el('b', null, l), el('span', null, d))));
      drawTrade();
      body = el('form', { class:'form', onsubmit:e => { e.preventDefault(); if (!st.industry) return toast('Pick the type that fits best.'); if (st.industry === 'trades' && !st.trade) return toast('Choose your trade.'); if (st.trade === 'Other' && !st.tradeOther.trim()) return toast('Tell us your trade.'); st.step = 4; draw(); } },
        el('h1', null, 'What type of company is it?'), el('p', { class:'of-sub' }, 'IRIS shapes your dashboards and your AI reps around this.'), cards, tradeBox,
        el('div', { class:'of-actions' }, el('button', { class:'btn ghost', type:'button', onclick:() => { st.step = 2; draw(); } }, 'Back'), el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, 'Next')));
    } else {
      const boxes = el('div', { class:'of-choices multi' }, DEPTS.map(([id, l, d]) => el('label', { class:'of-choice' + (st.dashboards.includes(id) ? ' on' : '') },
        el('input', { type:'checkbox', value:id, checked:st.dashboards.includes(id), onchange:e => { st.autoPicked = false; st.dashboards = e.target.checked ? [...new Set([...st.dashboards, id])] : st.dashboards.filter(x => x !== id); e.target.closest('.of-choice').classList.toggle('on', e.target.checked); } }),
        el('b', null, l), el('span', null, d), el('small', null, `Includes your ${REP_NAME[id]}, an AI assistant for this area`))));
      const go = el('button', { class:'btn primary', type:'submit' }, 'Start my 14-day free trial');
      body = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); if (!st.dashboards.length) return toast('Pick at least one dashboard.'); go.disabled = true; go.textContent = 'Setting up…';
          const order = DEPTS.map(d => d[0]).filter(id => st.dashboards.includes(id));
          const { error } = await sb.rpc('create_organization', { p_name:st.name, p_industry:st.industry, p_trade:st.industry === 'trades' ? (st.trade === 'Other' ? st.tradeOther.trim() : st.trade) : null, p_dashboards:order, p_website:st.website || null, p_brand:st.brand || {} });
          if (error) { go.disabled = false; go.textContent = 'Start my 14-day free trial'; return toast(nice(error)); }
          await O.load(sb, A, { id:state.uid }); A.save(); toast(`Welcome to IRIS, ${st.name}. Your trial has started.`); location.hash = '#/app/' + order[0]; A.render(); } },
        el('h1', null, 'Which dashboards do you want?'), el('p', { class:'of-sub' }, 'Pick the ones you’ll use. You can add or remove dashboards any time in Admin.'), boxes,
        el('p', { class:'of-note' }, 'Your 14-day free trial opens every feature. No card needed. When it ends you keep the Free plan unless you choose a paid one.'),
        el('div', { class:'of-actions' }, el('button', { class:'btn ghost', type:'button', onclick:() => { st.step = 3; draw(); } }, 'Back'), el('span', { class:'grow' }), go));
    }
    wrap.append(el('div', { class:'of-card' }, el('div', { class:'of-brand' }, st.brand && st.brand.logo ? el('img', { src:st.brand.logo, alt:'', class:'of-logo', width:28, height:28, onerror:e => e.target.remove() }) : A.logo(28), el('b', null, 'IRIS'), el('span', null, st.brand && st.brand.logo ? `for ${st.name}` : 'Your AI office')), steps, body));
    setTimeout(() => { const f = wrap.querySelector('input:not([type=radio]):not([type=checkbox]):not([type=color]), select'); if (f && st.step !== 4) f.focus(); }, 30);
  };
  draw();
  return el('div', { class:'of-welcome' }, wrap, el('button', { class:'btn ghost sm of-out', onclick:() => window.ICEL_LIVE.logout() }, 'Log out'));
};

/* ---------- Charts ---------- */
const NS = 'http://www.w3.org/2000/svg';
const s = (t, a, ...k) => { const n = document.createElementNS(NS, t); for (const x in a || {}) n.setAttribute(x, a[x]); k.flat(9).forEach(c => c != null && n.append(c.nodeType ? c : document.createTextNode(String(c)))); return n; };
const PAL = ['#710014', '#B38F6F', '#6E6A64', '#D9566A', '#3E3A36'];
function bars(labels, series, label, fmt) {
  if (!series.some(x => x.values.some(v => Number(v)))) return el('div', { class:'empty' }, 'Nothing to chart yet. It fills in as you record activity.');
  fmt = fmt || money; const ints = fmt === String;
  const W = 640, H = 220, pl = 46, pr = 8, pt = 10, pb = 26;
  const top = Math.max(1, ...series.flatMap(x => x.values)), max = ints ? Math.max(4, Math.ceil(top / 4) * 4) : top * 1.1, y = v => pt + (H - pt - pb) * (1 - v / max);
  const g = s('svg', { viewBox:`0 0 ${W} ${H}`, class:'of-chart', role:'img', 'aria-label':label });
  for (let t = 0; t <= 4; t++) { const v = max * t / 4; g.append(s('line', { x1:pl, x2:W - pr, y1:y(v), y2:y(v), class:'grid' }), s('text', { x:pl - 6, y:y(v) + 4, 'text-anchor':'end', class:'ax' }, ints ? String(Math.round(v)) : short(v))); }
  const bw = (W - pl - pr) / labels.length, inner = bw * 0.7, w = inner / series.length;
  labels.forEach((lab, i) => { const x0 = pl + i * bw + (bw - inner) / 2;
    series.forEach((se, k) => { const v = se.values[i] || 0; g.append(s('rect', { x:x0 + k * w, y:y(v), width:Math.max(1, w - 2), height:Math.max(0, y(0) - y(v)), fill:se.color || PAL[k], rx:2 }, s('title', null, `${se.name} ${lab}: ${fmt(v)}`))); });
    g.append(s('text', { x:x0 + inner / 2, y:H - 8, 'text-anchor':'middle', class:'ax' }, lab)); });
  return g;
}
function hbars(rows, label, fmt) {
  fmt = fmt || money; const W = 640, rh = 30, H = rows.length * rh + 8, pl = 150, pr = 80, max = Math.max(1, ...rows.map(r => r.value));
  const g = s('svg', { viewBox:`0 0 ${W} ${H}`, class:'of-chart', role:'img', 'aria-label':label });
  rows.forEach((r, i) => { const y = 4 + i * rh, w = (W - pl - pr) * r.value / max;
    g.append(s('text', { x:pl - 8, y:y + 18, 'text-anchor':'end', class:'lab' }, r.label), s('rect', { x:pl, y:y + 5, width:Math.max(2, w), height:rh - 12, fill:r.color || PAL[0], rx:3 }, s('title', null, `${r.label}: ${fmt(r.value)}`)), s('text', { x:pl + w + 6, y:y + 18, class:'val' }, fmt(r.value))); });
  return g;
}
const noData = t => el('div', { class:'empty' }, t || 'Nothing to chart yet. It fills in as you add data.');
const weekStarts = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return Array.from({ length:n }, (_, i) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + i * 7)); };
const legend = series => el('div', { class:'of-legend' }, series.map((x, i) => el('span', null, el('i', { style:`background:${x.color || PAL[i]}` }), x.name)));

/* ---------- AI rep ---------- */
const chats = {};
function rep(dept, ctxFn, starters) {
  if (!O.repsOn()) return null;
  const log = chats[dept] = chats[dept] || [];
  const list = el('div', { class:'of-chat', 'aria-live':'polite' });
  const drawLog = () => { list.textContent = '';
    if (!log.length) list.append(el('div', { class:'of-chat-empty' }, `Ask your ${REP_NAME[dept]} anything about this dashboard. It sees the numbers on this page.`));
    log.forEach(m => list.append(el('div', { class:'of-msg ' + m.role }, el('div', { class:'of-bubble' }, m.content), m.role === 'assistant' && !m.error ? el('button', { class:'btn ghost sm', type:'button', onclick:() => { navigator.clipboard && navigator.clipboard.writeText(m.content); toast('Copied'); } }, 'Copy') : null)));
    list.scrollTop = list.scrollHeight; };
  const input = el('textarea', { rows:2, placeholder:'Type your question', 'aria-label':`Message your ${REP_NAME[dept]}` });
  const send = async text => { text = (text || '').trim(); if (!text) return; log.push({ role:'user', content:text }); input.value = ''; drawLog();
    const wait = el('div', { class:'of-msg assistant' }, el('div', { class:'of-bubble typing' }, 'Thinking…')); list.append(wait); btn.disabled = true;
    let ctx = ''; try { ctx = await ctxFn(); } catch (e) {}
    const { data, error } = await sb.functions.invoke('iris-rep', { body:{ org_id:state.org.id, dept, context:ctx, messages:log.filter(m => !m.error).map(({ role, content }) => ({ role, content })) } });
    let reply = data && data.reply, err = data && data.error;
    if (!reply && error) { try { const j = await error.context.json(); err = j.error; } catch (e) { err = 'Your rep couldn’t answer just now. Try again in a minute.'; } }
    log.push(reply ? { role:'assistant', content:reply } : { role:'assistant', content:err || 'Your rep couldn’t answer just now.', error:true });
    btn.disabled = false; drawLog(); };
  const btn = el('button', { class:'btn primary', type:'submit' }, 'Send');
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input.value); } });
  drawLog();
  return el('section', { class:'panel of-panel of-rep' }, el('header', null, el('div', null, el('h2', null, `Your ${REP_NAME[dept]}`), el('div', { class:'of-sub' }, 'AI assistant · answers from this dashboard’s data'))),
    el('div', { class:'body' }, list, el('div', { class:'of-starters' }, starters.map(t => el('button', { class:'chip', type:'button', onclick:() => send(t) }, t))),
      el('form', { class:'of-send', onsubmit:e => { e.preventDefault(); send(input.value); } }, input, btn)));
}
O.ask = (dept, text) => { const r = document.querySelector('.of-rep textarea'); if (r) { r.value = text; r.form.requestSubmit(); r.scrollIntoView({ behavior:'smooth', block:'center' }); } };

/* ---------- Shared data helpers ---------- */
const orgId = () => state.org.id;
const fetchDeals = () => q(sb.from('crm_deals').select('*').eq('org_id', orgId()).order('created_at', { ascending:false }));
const fetchContacts = () => q(sb.from('crm_contacts').select('*').eq('org_id', orgId()).order('name'));
const fetchTasks = () => q(sb.from('crm_tasks').select('*').eq('org_id', orgId()).order('due', { ascending:true, nullsFirst:false }));
const stageOf = d => d.stage === 'New' ? 'Lead' : d.stage;
const redraw = () => A.render();

const SYNC_FROM = { pay:'billing (CEO dashboard and client invoices)', cash:'the CEO dashboard money records', fin:'the finance ledger', pipe:'the CEO dashboard pipeline', walead:'WhatsApp leads', wa:'WhatsApp', client:'the CEO dashboard pipeline', call:'Calendly bookings', paydue:'billing', close:'the CEO dashboard pipeline', staff:'the Team page' };
const synced = x => !!(x && x.sync_key);
const syncedNote = x => { const k = String(x.sync_key).split(':')[0]; toast(`This comes from ${SYNC_FROM[k] || 'another part of iCelestial'} and updates by itself. Change it there.`); };
function dealForm(d, contacts) { if (synced(d)) return syncedNote(d); let close; const f = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); if (!x.name.trim()) return toast('Name the deal.');
    const row = { name:x.name.trim(), value_jmd:Number(x.value) || 0, stage:x.stage, source:x.source.trim() || null, contact_id:x.contact || null };
    if (x.stage === 'Won' || x.stage === 'Lost') row.closed_at = (d && d.closed_at) || today(); else row.closed_at = null;
    const { error } = d ? await sb.from('crm_deals').update({ ...row, updated_at:new Date().toISOString() }).eq('id', d.id) : await sb.from('crm_deals').insert({ ...row, org_id:orgId() });
    if (error) return toast(nice(error)); close(); toast(d ? 'Deal saved' : 'Deal added'); redraw(); } },
  el('label', null, 'Deal', el('input', { name:'name', required:true, value:d ? d.name : '', maxlength:'160' })),
  el('div', { class:'two' }, el('label', null, `Value (${state.org.currency})`, el('input', { name:'value', type:'number', min:'0', value:d ? d.value_jmd : '' })), el('label', null, 'Stage', el('select', { name:'stage' }, STAGES.map(sg => el('option', { selected:d && stageOf(d) === sg }, sg))))),
  el('div', { class:'two' }, el('label', null, 'Contact', el('select', { name:'contact' }, el('option', { value:'' }, 'None'), (contacts || []).map(c => el('option', { value:c.id, selected:d && d.contact_id === c.id }, c.name)))), el('label', null, 'Source', el('input', { name:'source', value:d && d.source || '', placeholder:'Referral, Instagram, walk-in…' }))),
  el('div', { class:'actions' }, d ? el('button', { class:'btn ghost', type:'button', onclick:async () => { if (!confirm2(d.id)) return; const { error } = await sb.from('crm_deals').delete().eq('id', d.id); if (error) return toast(nice(error)); close(); toast('Deal deleted'); redraw(); } }, 'Delete') : null, el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, d ? 'Save deal' : 'Add deal')));
  close = pop(d ? 'Deal' : 'New deal', f); }

function taskForm(t) { let close; const f = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); if (!x.title.trim()) return toast('Name the task.');
    const row = { title:x.title.trim(), due:x.due || null, done:!!x.done };
    const { error } = t ? await sb.from('crm_tasks').update(row).eq('id', t.id) : await sb.from('crm_tasks').insert({ ...row, org_id:orgId() });
    if (error) return toast(nice(error)); close(); toast(t ? 'Task saved' : 'Task added'); redraw(); } },
  el('label', null, 'Task', el('input', { name:'title', required:true, value:t ? t.title : '', maxlength:'300' })), el('label', null, 'Due date', el('input', { name:'due', type:'date', value:t && t.due || '' })),
  t ? el('label', { class:'of-check' }, el('input', { name:'done', type:'checkbox', checked:t.done }), 'Done') : null,
  el('div', { class:'actions' }, t ? el('button', { class:'btn ghost', type:'button', onclick:async () => { if (!confirm2(t.id)) return; const { error } = await sb.from('crm_tasks').delete().eq('id', t.id); if (error) return toast(nice(error)); close(); toast('Task deleted'); redraw(); } }, 'Delete') : null, el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, t ? 'Save task' : 'Add task')));
  close = pop(t ? 'Task' : 'New task', f); }

function taskList(tasks) { const d0 = today(); const open = tasks.filter(t => !t.done);
  return tasks.length ? el('ul', { class:'rows' }, open.concat(tasks.filter(t => t.done)).slice(0, 12).map(t => el('li', null,
    el('input', { type:'checkbox', checked:t.done, 'aria-label':`Mark ${t.title} done`, onchange:async () => { const { error } = await sb.from('crm_tasks').update({ done:!t.done }).eq('id', t.id); if (error) toast(nice(error)); redraw(); } }),
    el('button', { class:'task-row', type:'button', onclick:() => taskForm(t) }, el('span', { class:'t', style:t.done ? 'text-decoration:line-through;opacity:.6' : '' }, t.title), t.due ? el('span', { class:'due' + (!t.done && t.due < d0 ? ' late' : '') }, !t.done && t.due < d0 ? 'Overdue · ' + t.due : t.due) : null)))) : el('div', { class:'empty' }, 'No tasks yet.'); }

function eventForm(ev, dateStr, kind) { if (synced(ev)) return syncedNote(ev); let close; const d = ev ? new Date(ev.starts_at) : null;
  const pad = n => String(n).padStart(2, '0'); const localDate = d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : (dateStr || today()); const localTime = d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : '09:00';
  const f = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); if (!x.title.trim()) return toast('Name the event.');
    const row = { title:x.title.trim(), starts_at:new Date(`${x.date}T${x.time || '09:00'}`).toISOString(), kind:x.kind, notes:x.notes.trim() || null };
    const { error } = ev ? await sb.from('org_events').update(row).eq('id', ev.id) : await sb.from('org_events').insert({ ...row, org_id:orgId() });
    if (error) return toast(nice(error)); close(); toast(ev ? 'Saved' : 'Added to the calendar'); redraw(); } },
  el('label', null, 'What', el('input', { name:'title', required:true, value:ev ? ev.title : '', maxlength:'200' })),
  el('div', { class:'two' }, el('label', null, 'Date', el('input', { name:'date', type:'date', required:true, value:localDate })), el('label', null, 'Time', el('input', { name:'time', type:'time', value:localTime }))),
  el('label', null, 'Type', el('select', { name:'kind' }, [['meeting', 'Meeting'], ['job', 'Job or appointment'], ['deadline', 'Deadline'], ['post', 'Social post'], ['other', 'Other']].map(([v, l]) => el('option', { value:v, selected:(ev ? ev.kind : (kind || 'meeting')) === v }, l)))),
  el('label', null, 'Notes', el('textarea', { name:'notes', rows:3 }, ev && ev.notes || '')),
  el('div', { class:'actions' }, ev ? el('button', { class:'btn ghost', type:'button', onclick:async () => { if (!confirm2(ev.id)) return; const { error } = await sb.from('org_events').delete().eq('id', ev.id); if (error) return toast(nice(error)); close(); toast('Removed'); redraw(); } }, 'Delete') : null, el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, ev ? 'Save' : 'Add')));
  close = pop(ev ? 'Calendar item' : 'Add to the calendar', f); }

/* ---------- Calendar ---------- */
let calMonth = null;
function calendar(events) {
  const base = calMonth || new Date(); const y = base.getFullYear(), m = base.getMonth();
  const first = new Date(y, m, 1), start = new Date(y, m, 1 - ((first.getDay() + 6) % 7));
  const byDay = {}; events.forEach(e => { const d = new Date(e.starts_at); const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; (byDay[k] = byDay[k] || []).push(e); });
  const cells = []; for (let i = 0; i < 42; i++) { const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i); const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    cells.push(el('div', { class:'of-day' + (d.getMonth() !== m ? ' out' : '') + (k === today() ? ' today' : '') },
      el('button', { class:'of-daynum', type:'button', 'aria-label':`Add on ${k}`, onclick:() => eventForm(null, k) }, d.getDate()),
      (byDay[k] || []).slice(0, 3).map(e => el('button', { class:'of-ev ' + e.kind, type:'button', onclick:() => eventForm(e) }, new Date(e.starts_at).toLocaleTimeString([], { hour:'numeric', minute:'2-digit' }) + ' ' + e.title)),
      (byDay[k] || []).length > 3 ? el('span', { class:'of-more' }, `+${byDay[k].length - 3} more`) : null)); }
  const go = n => { calMonth = new Date(y, m + n, 1); redraw(); };
  return el('div', { class:'of-cal' }, el('div', { class:'of-calhead' }, el('button', { class:'btn ghost sm', type:'button', 'aria-label':'Previous month', onclick:() => go(-1) }, '‹'), el('b', null, `${MON[m]} ${y}`), el('button', { class:'btn ghost sm', type:'button', 'aria-label':'Next month', onclick:() => go(1) }, '›'), el('span', { class:'grow' }), el('button', { class:'btn primary sm', type:'button', onclick:() => eventForm(null) }, 'Add to the calendar')),
    el('div', { class:'of-week' }, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => el('span', null, d))), el('div', { class:'of-grid' }, cells));
}


/* ---------- Strategy tools and business plan (Admin) ---------- */
const FRAMES = {
  swot:{ name:'SWOT', line:'Strengths and weaknesses inside the business, opportunities and threats outside it.', boxes:[['s', 'Strengths'], ['w', 'Weaknesses'], ['o', 'Opportunities'], ['t', 'Threats']] },
  tows:{ name:'TOWS', line:'Turn your SWOT into strategies by pairing inside and outside factors.', boxes:[['so', 'Use strengths to take opportunities (SO)'], ['wo', 'Fix weaknesses by using opportunities (WO)'], ['st', 'Use strengths to block threats (ST)'], ['wt', 'Reduce weaknesses and avoid threats (WT)']] },
  soar:{ name:'SOAR', line:'Strengths, opportunities, aspirations and measurable results.', boxes:[['s', 'Strengths'], ['o', 'Opportunities'], ['a', 'Aspirations'], ['r', 'Results (measurable)']] },
  pestel:{ name:'PESTEL', line:'Outside forces: political, economic, social, technological, environmental and legal.', boxes:[['p', 'Political'], ['e', 'Economic'], ['s', 'Social'], ['t', 'Technological'], ['en', 'Environmental'], ['l', 'Legal']] },
  vrio:{ name:'VRIO', line:'Which resources give you a lasting edge: valuable, rare, hard to copy and organised to use.', boxes:[['v', 'Valuable: what helps customers most?'], ['r', 'Rare: what do few competitors have?'], ['i', 'Hard to imitate: what is difficult to copy?'], ['o', 'Organised: are you set up to use it?']] }
};
const PLAN = [['summary', 'Executive summary', 'What you do, who for, why you win, and the headline numbers.'], ['business', 'The business', 'Name, type, what you offer and the problem it solves. Mission and vision.'],
  ['market', 'Market', 'Ideal customers, how many there are, main competitors and your edge.'], ['offer', 'Products and pricing', 'What you sell, how it is priced, and what comes next.'],
  ['marketing', 'Marketing and sales', 'How customers find you, how you sell, and how you keep them.'], ['operations', 'Operations', 'How the work gets delivered, by whom, and key suppliers or partners.'],
  ['money', 'Money', 'Revenue, costs, profit and when you break even. Use “Fill from my dashboards”.']];
async function strategyPanel() {
  const rows = await q(sb.from('org_strategy').select('*').eq('org_id', orgId()));
  const by = {}; rows.forEach(r => { by[r.kind] = r; });
  let kind = 'swot';
  const box = el('div');
  const draw = () => {
    box.textContent = ''; const F = FRAMES[kind], cur = (by[kind] && by[kind].data) || {};
    const form = el('form', { class:'form of-frame', onsubmit:async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); const data = {}; F.boxes.forEach(([k]) => { data[k] = String(x[k] || '').slice(0, 3000); });
        const review = new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10);
        const { data:row, error } = await sb.from('org_strategy').upsert({ org_id:orgId(), kind, data, review_on:review, updated_at:new Date().toISOString() }, { onConflict:'org_id,kind' }).select('*').single();
        if (error) return toast(nice(error)); by[kind] = row; toast(`${F.name} saved. Review it again by ${review}.`); draw(); } },
      el('p', { class:'of-sub' }, F.line, by[kind] ? ` Last saved ${String(by[kind].updated_at).slice(0, 10)}${by[kind].review_on ? ` · review by ${by[kind].review_on}` : ''}.` : ''),
      el('div', { class:'of-frame-grid n' + F.boxes.length }, F.boxes.map(([k, l]) => el('label', null, l, el('textarea', { name:k, rows:5, placeholder:'One point per line' }, cur[k] || '')))),
      el('div', { class:'actions' }, O.repsOn() ? el('button', { class:'btn', type:'button', onclick:() => O.ask('admin', `Draft a ${F.name} for my business from the facts you have. Keep each box to 3 to 5 short points and mark anything you are unsure of as a question for me.`) }, 'Ask the Admin rep to draft it') : null, el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, `Save ${F.name}`)));
    box.append(el('div', { class:'of-tabs', role:'tablist' }, Object.entries(FRAMES).map(([k, f]) => el('button', { type:'button', role:'tab', 'aria-selected':String(k === kind), onclick:() => { kind = k; draw(); } }, f.name, by[k] ? el('span', { class:'of-dot', 'aria-label':'saved' }) : null))), form);
    if (by[kind] && by[kind].review_on && by[kind].review_on < today()) box.prepend(el('div', { class:'of-trial' }, el('span', null, el('b', null, `Your ${F.name} is due for review.`), ' Things change: update it and save.')));
  };
  draw();
  return panel('Strategy tools', 'Fill in a framework, save it, and review it every quarter', box);
}
async function planPanel() {
  const row = (await q(sb.from('org_strategy').select('*').eq('org_id', orgId()).eq('kind', 'plan')))[0];
  const cur = (row && row.data) || {};
  const form = el('form', { class:'form of-plan', onsubmit:async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); const data = {}; PLAN.forEach(([k]) => { data[k] = String(x[k] || '').slice(0, 5000); });
      const { error } = await sb.from('org_strategy').upsert({ org_id:orgId(), kind:'plan', data, review_on:new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10), updated_at:new Date().toISOString() }, { onConflict:'org_id,kind' }); if (error) return toast(nice(error)); toast('Business plan saved'); } },
    PLAN.map(([k, l, hint]) => el('label', null, l, el('small', { class:'of-sub' }, hint), el('textarea', { name:k, rows:k === 'summary' ? 4 : 5 }, cur[k] || ''))),
    el('div', { class:'actions' },
      el('button', { class:'btn', type:'button', onclick:() => fillMoney(form) }, 'Fill from my dashboards'),
      el('button', { class:'btn', type:'button', onclick:() => printPlan(form) }, 'Print or save as PDF'),
      el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, 'Save plan')));
  return panel('Business plan', row ? `Last saved ${String(row.updated_at).slice(0, 10)}` : 'A one-page plan built from your own numbers', form);
}
async function fillMoney(form) {
  const since = new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10);
  const [mny, deals, people] = await Promise.all([q(sb.from('org_money').select('direction,amount,category').eq('org_id', orgId()).gte('occurred_on', since)), fetchDeals(), q(sb.from('org_people').select('status').eq('org_id', orgId()))]);
  const ops = mny.filter(x => !OWNER_CATS.includes(x.category));
  const inn = ops.filter(x => x.direction === 'in').reduce((a, x) => a + Number(x.amount), 0), out = ops.filter(x => x.direction === 'out').reduce((a, x) => a + Number(x.amount), 0);
  const cos = ops.filter(x => x.direction === 'out' && x.category === 'Cost of sales').reduce((a, x) => a + Number(x.amount), 0);
  const won = deals.filter(d => stageOf(d) === 'Won'), open = deals.filter(d => !['Won', 'Lost'].includes(stageOf(d)));
  const txt = [`Last 12 months (from IRIS): money in ${money(inn)}, money out ${money(out)}, net ${money(inn - out)}.`, inn ? `Gross margin ${Math.round((inn - cos) / inn * 100)}%, net margin ${Math.round((inn - out) / inn * 100)}%.` : '',
    `Deals won: ${won.length} worth ${money(won.reduce((a, d) => a + Number(d.value_jmd || 0), 0))}. Open pipeline: ${open.length} deal${open.length === 1 ? '' : 's'} worth ${money(open.reduce((a, d) => a + Number(d.value_jmd || 0), 0))}.`,
    `Team: ${people.filter(p => p.status !== 'left').length} people.`, state.org.cash_on_hand != null ? `Cash on hand: ${money(state.org.cash_on_hand)}.` : '', 'Break-even: monthly costs of about ' + money(out / 12) + ' need the same in sales each month.'].filter(Boolean).join('\n');
  const t = form.querySelector('textarea[name=money]'); t.value = (t.value ? t.value.trim() + '\n\n' : '') + txt; toast('Numbers added to the Money section. Check them before you save.');
}
function printPlan(form) {
  const x = Object.fromEntries(new FormData(form)), esc = v => String(v || '').replace(/[&<>]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;' })[c]);
  const w = window.open('', '_blank'); if (!w) return toast('Allow pop-ups to print the plan.');
  w.document.write(`<!doctype html><title>${esc(state.org.name)} business plan</title><style>body{font:15px/1.55 Georgia,serif;max-width:760px;margin:40px auto;padding:0 24px;color:#161616}h1{font-size:30px;margin:0 0 4px}h2{font-size:18px;margin:26px 0 6px;border-bottom:1px solid #ddd;padding-bottom:4px}p{white-space:pre-wrap;margin:0}.m{color:#666;font-size:13px}</style><h1>${esc(state.org.name)}</h1><div class="m">Business plan · ${new Date().toLocaleDateString()}</div>${PLAN.map(([k, l]) => `<h2>${l}</h2><p>${esc(x[k]) || '<span class=m>Not written yet.</span>'}</p>`).join('')}`);
  w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
}

/* ---------- The 7 systems every small business needs (client Home) ---------- */
O.systems = () => {
  if (!state.org) return null;
  const box = el('section', { class:'panel of-panel of-systems' }, el('header', null, el('div', null, el('h2', null, 'Your 7 systems'), el('div', { class:'of-sub' }, 'Set these up and IRIS runs most of your business for you'))), el('div', { class:'body' }, el('div', { class:'empty' }, 'Checking…')));
  (async () => {
    const id = orgId(), c = t => sb.from(t).select('id', { count:'exact', head:true }).eq('org_id', id).then(r => r.count || 0, () => 0);
    const [contacts, posts, tasks, money_, invoices, deals, people] = await Promise.all([c('crm_contacts'), sb.from('org_events').select('id', { count:'exact', head:true }).eq('org_id', id).eq('kind', 'post').then(r => r.count || 0, () => 0), c('crm_tasks'), c('org_money'), c('org_invoices'), sb.from('crm_deals').select('id', { count:'exact', head:true }).eq('org_id', id).not('source', 'is', null).then(r => r.count || 0, () => 0), c('org_strategy')]);
    const has = d => state.org.dashboards.includes(d);
    const items = [
      ['Customer system', 'Keep every customer in one place', contacts > 0, has('sales') ? '#/app/sales' : null, 'Add your first contact'],
      ['Content system', 'Plan and reuse your content', posts > 0, has('marketing') ? '#/app/marketing' : null, 'Plan your first post'],
      ['Task system', 'Know what needs doing and when', tasks > 0, has('operations') ? '#/app/operations' : null, 'Add a task'],
      ['Money system', 'Track money in, money out and cash', money_ > 0, has('finance') ? '#/app/finance' : null, 'Record money in or out'],
      ['Document system', 'Invoices, plans and processes in order', invoices > 0 || people > 0, has('finance') ? '#/app/finance' : has('admin') ? '#/app/admin' : null, 'Add an invoice or save a plan'],
      ['Marketing system', 'Know where customers come from', deals > 0, has('sales') ? '#/app/sales' : null, 'Add a deal with its source'],
      ['AI system', 'Use your AI reps instead of starting from zero', O.repsOn(), null, O.repsOn() ? 'Ask a rep on any dashboard' : 'Your AI reps are being switched on']];
    const done = items.filter(i => i[2]).length;
    box.querySelector('.body').replaceWith(el('div', { class:'body' },
      el('div', { class:'of-sys-head' }, el('b', null, `${done} of 7 set up`), el('div', { class:'bar' }, el('i', { style:`width:${Math.round(done / 7 * 100)}%` }))),
      el('ul', { class:'of-sys' }, items.map(([t, line, ok, href, next]) => el('li', { class:ok ? 'ok' : '' }, el('span', { class:'mk', 'aria-hidden':'true' }, ok ? '✓' : ''),
        el('div', null, el('b', null, t), el('span', null, ok ? line : next)), !ok && href ? el('a', { class:'btn sm', href }, 'Set up') : null)))));
  })();
  return box;
};

/* ---------- Dashboards ---------- */
O.view = id => {
  if (!O.allowed(id)) return el('div', { class:'empty' }, state.org && state.org.dashboards.includes(id) ? 'Your role doesn’t include this dashboard. Ask an executive.' : 'This dashboard isn’t switched on. An executive can add it in Admin.');
  return el('div', { class:'of-page' }, async_(VIEWS[id]));
};

const VIEWS = {
  /* Marketing */
  async marketing() {
    const [jobs, posts] = await Promise.all([q(sb.from('clip_jobs').select('*').eq('org_id', orgId()).order('created_at', { ascending:false }).limit(20)), q(sb.from('org_events').select('*').eq('org_id', orgId()).eq('kind', 'post').gte('starts_at', new Date(Date.now() - 864e5).toISOString()).order('starts_at').limit(200))]);
    const social = panel('Post to your social accounts', 'Facebook, Instagram, Threads and TikTok',
      el('div', { class:'of-soon' }, el('div', { class:'of-platforms' }, ['Facebook', 'Instagram', 'Threads', 'TikTok'].map(p => el('span', { class:'of-plat' }, p))),
        el('h3', null, 'Coming soon'), el('p', null, 'Soon you’ll connect your accounts here and publish straight from IRIS, on time, to every platform at once. Until then, write captions with your Marketing rep and copy them into each app.')));
    const file = el('input', { type:'file', accept:'video/mp4,video/quicktime,video/webm', 'aria-label':'Long video to cut into clips' });
    const title = el('input', { maxlength:'200', placeholder:'e.g. Podcast episode 12' });
    const up = el('button', { class:'btn primary', type:'submit' }, 'Upload and make 10 clips');
    const studio = panel('Clip studio', 'Upload a long video and IRIS cuts it into 10 short vertical clips with captions',
      el('form', { class:'form of-clipform', onsubmit:async e => { e.preventDefault(); const fl = file.files[0]; if (!fl) return toast('Choose a video first.'); if (fl.size > 2147483648) return toast('That video is over 2 GB. Trim it first.');
          up.disabled = true; up.textContent = 'Uploading…'; const ext = (fl.name.split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '');
          const path = `${orgId()}/${crypto.randomUUID()}.${ext}`;
          const r = await sb.storage.from('clip-uploads').upload(path, fl, { contentType:fl.type || 'video/mp4' });
          if (r.error) { up.disabled = false; up.textContent = 'Upload and make 10 clips'; return toast(nice(r.error)); }
          const { error } = await sb.from('clip_jobs').insert({ org_id:orgId(), title:title.value.trim() || fl.name, source_path:path, clip_count:10 });
          if (error) { up.disabled = false; return toast(nice(error)); } toast('Uploaded. Your clips are in the queue.'); redraw(); } },
        el('div', { class:'two' }, el('label', null, 'Video (MP4, MOV or WebM, up to 2 GB)', file), el('label', null, 'Name', title)), el('div', { class:'actions' }, el('span', { class:'grow' }), up)),
      jobs.length ? el('ul', { class:'rows' }, jobs.map(j => el('li', null, el('span', { class:'dot ' + (j.status === 'done' ? 'ok' : j.status === 'failed' ? 'bad' : 'L1') }),
        el('div', { class:'grow' }, el('div', { class:'t' }, j.title), el('div', { class:'m' }, j.status === 'queued' ? 'In the queue. Clips are made on our clip server; this one starts as soon as the server is switched on.' : j.status === 'processing' ? 'Cutting your clips…' : j.status === 'done' ? `${(j.clips || []).length} clips ready` : (j.error || 'Something went wrong. Upload it again.'))),
        j.status === 'done' ? el('button', { class:'btn sm', type:'button', onclick:() => clipsPop(j) }, 'View clips') : null,
        el('button', { class:'btn ghost sm', type:'button', onclick:async () => { if (!confirm2(j.id)) return; await sb.storage.from('clip-uploads').remove([j.source_path]); const { error } = await sb.from('clip_jobs').delete().eq('id', j.id); if (error) return toast(nice(error)); toast('Removed'); redraw(); } }, 'Remove')))) : el('div', { class:'empty' }, 'No videos yet.'));
    const capForm = el('form', { class:'form', onsubmit:e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); if (!x.about.trim()) return toast('Tell your rep what the post is about.');
        O.ask('marketing', `Write 3 ${x.platform === 'All' ? '' : x.platform + ' '}captions about: ${x.about.trim()}. Tone: ${x.tone}.${x.story && x.story !== 'Let the rep choose' ? ` Use the ${x.story} storytelling framework.` : ''}${x.offer.trim() ? ` Call to action: ${x.offer.trim()}.` : ''}`); } },
      el('label', null, 'What’s the post about?', el('textarea', { name:'about', rows:2, placeholder:'e.g. New weekend tour package, 20% off for locals' })),
      el('div', { class:'two' }, el('label', null, 'Platform', el('select', { name:'platform' }, ['All', 'Instagram', 'Facebook', 'TikTok', 'Threads'].map(p => el('option', null, p)))), el('label', null, 'Tone', el('select', { name:'tone' }, ['Friendly', 'Bold', 'Professional', 'Playful', 'Inspiring'].map(p => el('option', null, p))))),
      el('label', null, 'Story framework', el('select', { name:'story' }, ['Let the rep choose', 'Problem → Solution → Impact (an offer)', 'STAR (a client result)', 'Hero\u2019s Journey (a transformation)', 'And, But, Therefore (an argument)', 'Golden Circle: why, how, what (your purpose)', 'Story, Lesson, Action (an experience)'].map(p => el('option', null, p)))),
      el('label', null, 'Call to action (optional)', el('input', { name:'offer', placeholder:'e.g. Book on WhatsApp' })), el('div', { class:'actions' }, el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, 'Write captions')));
    const cal = panel('Content calendar', 'Posts you’ve planned', bar(el('button', { class:'btn primary sm', type:'button', onclick:() => eventForm(null, null, 'post') }, 'Plan a post')),
      posts.length ? el('ul', { class:'rows' }, posts.map(p => el('li', null, el('button', { class:'task-row', type:'button', onclick:() => eventForm(p) }, el('span', { class:'t' }, p.title), el('span', { class:'due' }, new Date(p.starts_at).toLocaleString([], { weekday:'short', month:'short', day:'numeric', hour:'numeric', minute:'2-digit' })))))) : el('div', { class:'empty' }, 'Nothing planned yet.'));
    const ctx = () => `Planned posts: ${posts.map(p => `${p.title} on ${p.starts_at.slice(0, 10)}`).join('; ') || 'none'}. Clip jobs: ${jobs.length}.`;
    const wk = weekStarts(8), perWk = wk.map((w, i) => posts.filter(p => { const t = new Date(p.starts_at); return t >= w && (i === 7 || t < wk[i + 1]); }).length);
    const clipBy = ['queued', 'processing', 'done', 'failed'].map((k, i) => ({ label:{ queued:'In the queue', processing:'Cutting', done:'Ready', failed:'Failed' }[k], value:jobs.filter(j => j.status === k).length, color:PAL[i] })).filter(r => r.value);
    const charts = el('div', { class:'grid of-charts' }, panel('Posts planned', 'Posts on your calendar, next 8 weeks', perWk.some(Boolean) ? bars(wk.map(w => `${w.getDate()} ${MON[w.getMonth()]}`), [{ name:'Posts', values:perWk }], 'Posts planned per week', String) : noData('Plan a post to see your weeks fill up.')),
      FEATURES.clips || jobs.length ? panel('Clip jobs', 'Videos you uploaded and where they are', clipBy.length ? hbars(clipBy, 'Clip jobs by status', String) : noData('Upload a long video to start.')) : null);
    return el('div', { class:'of-cols' }, el('div', { class:'grid' }, charts, cal, FEATURES.social ? social : null, O.repsOn() ? panel('Caption writer', 'Your Marketing rep drafts 3 options in the story framework you pick', capForm) : null, FEATURES.clips || jobs.length ? studio : null),
      rep('marketing', ctx, ['Plan next week’s posts', 'Write 3 hooks for a promo video', 'Ideas for a holiday campaign']));
  },

  /* Operations: calendar, pipeline, sales, tasks */
  async operations() {
    const from = new Date(); from.setDate(1); from.setMonth(from.getMonth() - 1);
    const [events, deals, tasks, contacts] = await Promise.all([q(sb.from('org_events').select('*').eq('org_id', orgId()).gte('starts_at', from.toISOString()).order('starts_at').limit(500)), fetchDeals(), fetchTasks(), fetchContacts()]);
    const open = deals.filter(d => !['Won', 'Lost'].includes(stageOf(d))), won = deals.filter(d => stageOf(d) === 'Won');
    const mo = ym(today()), wonMo = won.filter(d => d.closed_at && ym(d.closed_at) === mo);
    const week = events.filter(e => { const t = new Date(e.starts_at); return t >= new Date(today()) && t < new Date(Date.now() + 7 * 864e5); });
    const kp = el('div', { class:'of-kpis' }, kpi(money(open.reduce((a, d) => a + Number(d.value_jmd || 0), 0)), `Open pipeline (${open.length})`), kpi(money(wonMo.reduce((a, d) => a + Number(d.value_jmd || 0), 0)), 'Sales this month', `${wonMo.length} won`), kpi(String(week.length), 'On the calendar this week'), kpi(String(tasks.filter(t => !t.done).length), 'Open tasks', `${tasks.filter(t => !t.done && t.due && t.due < today()).length} overdue`));
    const board = el('div', { class:'of-board' }, STAGES.map(sg => { const col = deals.filter(d => stageOf(d) === sg);
      return el('div', { class:'of-col' }, el('h3', null, sg, el('span', null, col.length)), col.slice(0, 20).map(d => el('div', { class:'of-dealcard' },
        el('button', { class:'task-row', type:'button', onclick:() => dealForm(d, contacts) }, el('span', { class:'t' }, d.name)), el('b', null, money(d.value_jmd)),
        el('select', { 'aria-label':`Stage for ${d.name}`, disabled:synced(d), title:synced(d) ? 'Updates from the CEO dashboard pipeline' : null, onchange:async e => { const st = e.target.value; const { error } = await sb.from('crm_deals').update({ stage:st, closed_at:['Won', 'Lost'].includes(st) ? today() : null, updated_at:new Date().toISOString() }).eq('id', d.id); if (error) return toast(nice(error)); toast(st === 'Won' ? 'Won. Nice work.' : 'Moved'); redraw(); } }, STAGES.map(x => el('option', { selected:x === sg }, x)))))); }));
    const sales = el('ul', { class:'rows' }, won.slice(0, 8).map(d => el('li', null, el('span', { class:'dot ok' }), el('div', { class:'grow' }, el('div', { class:'t' }, d.name), el('div', { class:'m' }, `Won ${d.closed_at || ''}${d.source ? ' · ' + d.source : ''}`)), el('b', null, money(d.value_jmd)))));
    const ctx = () => `Open deals: ${open.map(d => `${d.name} (${stageOf(d)}, ${d.value_jmd})`).join('; ') || 'none'}. This week: ${week.map(e => `${e.title} ${e.starts_at.slice(0, 16)}`).join('; ') || 'nothing'}. Open tasks: ${tasks.filter(t => !t.done).map(t => `${t.title}${t.due ? ' due ' + t.due : ''}`).join('; ') || 'none'}.`;
    return el('div', null, kp, el('div', { class:'of-cols' }, el('div', { class:'grid' },
      el('div', { class:'grid of-charts' },
        panel('Pipeline by stage', 'Value of deals at each step', (() => { const rows = STAGES.filter(sg => sg !== 'Lost').map((sg, i) => ({ label:sg, value:deals.filter(d => stageOf(d) === sg).reduce((a, d) => a + Number(d.value_jmd || 0), 0), color:PAL[i % PAL.length] })); return rows.some(r => r.value) ? hbars(rows, 'Pipeline value by stage') : noData('Add a deal to see your pipeline here.'); })()),
        panel('Sales by month', 'Value of deals won, last six months', (() => { const ms = lastMonths(6), v = ms.map(m => won.filter(d => d.closed_at && ym(d.closed_at) === m).reduce((a, d) => a + Number(d.value_jmd || 0), 0)); return v.some(Boolean) ? bars(ms.map(m => MON[+m.slice(5) - 1]), [{ name:'Won', values:v }], 'Sales by month') : noData('Win a deal to see sales by month.'); })())),
      panel('Calendar', 'Select a day to add a meeting, job or deadline', calendar(events)),
      panel('Pipeline', 'Move deals across stages', bar(el('button', { class:'btn primary sm', type:'button', onclick:() => dealForm(null, contacts) }, 'New deal')), board),
      el('div', { class:'grid g-2' }, panel('Sales', 'Latest won deals', won.length ? sales : el('div', { class:'empty' }, 'No won deals yet.')), panel('Tasks', null, bar(el('button', { class:'btn primary sm', type:'button', onclick:() => taskForm(null) }, 'New task')), taskList(tasks)))),
      rep('operations', ctx, ['Plan my week', 'What’s stuck in the pipeline?', 'Turn my goals into tasks'])));
  },

  /* Finance (executives) */
  async finance() {
    const since = lastMonths(6)[0] + '-01';
    const [mny, inv] = await Promise.all([q(sb.from('org_money').select('*').eq('org_id', orgId()).gte('occurred_on', since).order('occurred_on', { ascending:false })), q(sb.from('org_invoices').select('*').eq('org_id', orgId()).order('due_on'))]);
    const months = lastMonths(6), mo = ym(today());
    const ops = mny.filter(x => !OWNER_CATS.includes(x.category));
    const by = dir => months.map(m => ops.filter(x => x.direction === dir && ym(x.occurred_on) === m).reduce((a, x) => a + Number(x.amount), 0));
    const inBy = by('in'), outBy = by('out');
    const burn = (outBy[3] + outBy[4] + outBy[5]) / 3, netBurn = Math.max(0, burn - (inBy[3] + inBy[4] + inBy[5]) / 3);
    const coh = state.org.cash_on_hand;
    const since90 = new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10);
    const out90 = ops.filter(x => x.direction === 'out' && x.occurred_on >= since90).reduce((a, x) => a + Number(x.amount), 0);
    const daily = out90 / 90;
    const openInv = inv.filter(i => !i.paid_on), overdue = openInv.filter(i => i.due_on < today());
    const owed = openInv.reduce((a, i) => a + Number(i.amount), 0), overdueAmt = overdue.reduce((a, i) => a + Number(i.amount), 0);
    const sales90 = inv.filter(i => days(i.issued_on, today()) <= 90).reduce((a, i) => a + Number(i.amount), 0);
    const dso = sales90 ? Math.round(owed / sales90 * 90) : null;
    const cos = months.map(m => mny.filter(x => x.direction === 'out' && x.category === 'Cost of sales' && ym(x.occurred_on) === m).reduce((a, x) => a + Number(x.amount), 0));
    const rev6 = inBy.reduce((a, b) => a + b, 0), gm = rev6 ? Math.round((rev6 - cos.reduce((a, b) => a + b, 0)) / rev6 * 100) : null, nm = rev6 ? Math.round((rev6 - outBy.reduce((a, b) => a + b, 0)) / rev6 * 100) : null;
    const kp = el('div', { class:'of-kpis' },
      kpi(money(inBy[5]), 'Money in this month'), kpi(money(outBy[5]), 'Money out this month'), kpi(money(inBy[5] - outBy[5]), 'Net cash flow', 'This month'),
      kpi(money(burn), 'Monthly burn', 'Average spend, last 3 months'),
      kpi(coh == null ? '—' : daily ? `${Math.floor(coh / daily)} days` : 'No spending yet', 'Cash reserves', coh == null ? 'Add cash on hand' : `${money(coh)} on hand${daily ? ` · about ${(coh / daily / 30.4).toFixed(1)} months` : ''}`),
      kpi(money(owed), 'Owed to you', `${overdue.length} overdue · ${openInv.length ? Math.round(overdueAmt / owed * 100) : 0}% overdue ratio`),
      kpi(dso == null ? '—' : `${dso} days`, 'Days sales outstanding', 'How long customers take to pay'),
      kpi(gm == null ? '—' : cos.some(Boolean) ? `${gm}% · ${nm}%` : `${nm}%`, cos.some(Boolean) ? 'Gross · net margin' : 'Net margin', cos.some(Boolean) ? 'Last 6 months' : 'Tag direct job costs as Cost of sales to see gross margin'));
    const cats = {}; ops.filter(x => x.direction === 'out').forEach(x => { cats[x.category] = (cats[x.category] || 0) + Number(x.amount); });
    const catRows = Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const moneyForm = () => { let close; const f = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); if (!(Number(x.amount) > 0)) return toast('Enter the amount.');
        const { error } = await sb.from('org_money').insert({ org_id:orgId(), direction:x.direction, amount:Number(x.amount), occurred_on:x.date, category:x.category, party:x.party.trim() || null, note:x.note.trim() || null });
        if (error) return toast(nice(error)); close(); toast('Recorded'); redraw(); } },
      el('div', { class:'two' }, el('label', null, 'Type', el('select', { name:'direction' }, el('option', { value:'in' }, 'Money in'), el('option', { value:'out' }, 'Money out'))), el('label', null, `Amount (${state.org.currency})`, el('input', { name:'amount', type:'number', min:'1', step:'0.01', required:true }))),
      el('div', { class:'two' }, el('label', null, 'Date', el('input', { name:'date', type:'date', value:today(), required:true })), el('label', null, 'Category', el('select', { name:'category' }, ['Sales', 'Cost of sales', 'Salaries', 'Rent', 'Utilities', 'Marketing', 'Transport', 'Equipment', 'Software', 'Taxes and fees', 'Other', 'Owner investment', 'Owner drawings', 'Loan'].map(c => el('option', null, c))))),
      el('label', null, 'Customer or supplier', el('input', { name:'party', maxlength:'120' })), el('label', null, 'Note', el('input', { name:'note', maxlength:'300' })),
      el('div', { class:'actions' }, el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, 'Record')));
      close = pop('Record money in or out', f); };
    const invForm = i => { let close; const f = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); if (!x.client.trim() || !(Number(x.amount) > 0)) return toast('Add the customer and amount.');
        const row = { client:x.client.trim(), amount:Number(x.amount), issued_on:x.issued, due_on:x.due, note:x.note.trim() || null };
        const { error } = i ? await sb.from('org_invoices').update(row).eq('id', i.id) : await sb.from('org_invoices').insert({ ...row, org_id:orgId() });
        if (error) return toast(nice(error)); close(); toast(i ? 'Invoice saved' : 'Invoice added'); redraw(); } },
      el('label', null, 'Customer', el('input', { name:'client', required:true, value:i ? i.client : '' })), el('label', null, `Amount (${state.org.currency})`, el('input', { name:'amount', type:'number', min:'1', step:'0.01', required:true, value:i ? i.amount : '' })),
      el('div', { class:'two' }, el('label', null, 'Issued', el('input', { name:'issued', type:'date', required:true, value:i ? i.issued_on : today() })), el('label', null, 'Due', el('input', { name:'due', type:'date', required:true, value:i ? i.due_on : new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10) }))),
      el('label', null, 'Note', el('input', { name:'note', value:i && i.note || '' })),
      el('div', { class:'actions' }, i ? el('button', { class:'btn ghost', type:'button', onclick:async () => { if (!confirm2(i.id)) return; const { error } = await sb.from('org_invoices').delete().eq('id', i.id); if (error) return toast(nice(error)); close(); toast('Invoice deleted'); redraw(); } }, 'Delete') : null, el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, i ? 'Save' : 'Add invoice')));
      close = pop(i ? 'Invoice' : 'New invoice', f); };
    const markPaid = async i => { const { error } = await sb.from('org_invoices').update({ paid_on:today() }).eq('id', i.id); if (error) return toast(nice(error));
      await sb.from('org_money').insert({ org_id:orgId(), direction:'in', amount:i.amount, occurred_on:today(), category:'Sales', party:i.client, note:'Invoice paid' }); toast(`Paid. ${money(i.amount)} added to money in.`); redraw(); };
    const cashForm = () => { let close; const f = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const v = e.target.cash.value; const { error } = await sb.from('organizations').update({ cash_on_hand:v === '' ? null : Number(v) }).eq('id', orgId()); if (error) return toast(nice(error)); state.org.cash_on_hand = v === '' ? null : Number(v); close(); toast('Saved'); redraw(); } },
      el('label', null, `Cash in the bank today (${state.org.currency})`, el('input', { name:'cash', type:'number', min:'0', value:coh == null ? '' : coh })), el('p', { class:'of-sub' }, 'Used for your cash runway. Update it when you check your bank balance.'), el('div', { class:'actions' }, el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, 'Save')));
      close = pop('Cash on hand', f); };
    const invList = el('ul', { class:'rows' }, openInv.concat(inv.filter(i => i.paid_on).slice(-5)).map(i => el('li', null, el('span', { class:'dot ' + (i.paid_on ? 'ok' : i.due_on < today() ? 'bad' : 'L1') }),
      el('button', { class:'task-row', type:'button', onclick:() => synced(i) ? syncedNote(i) : invForm(i) }, el('span', { class:'t' }, el('div', null, i.client), el('div', { class:'m' }, i.paid_on ? `Paid ${i.paid_on}` : i.due_on < today() ? `Overdue · due ${i.due_on}` : `Due ${i.due_on}`)), el('b', null, money(i.amount))),
      i.paid_on ? null : synced(i) ? el('span', { class:'of-synced', title:'Updates from billing' }, 'From billing') : el('button', { class:'btn sm', type:'button', onclick:() => markPaid(i) }, 'Mark paid'))));
    /* 13-week cash forecast: unpaid invoices by due week (overdue lands in week 1), spending at the last 90 days' weekly average */
    const wks = weekStarts(13), wkOut = Math.round(daily * 7);
    const fIn = wks.map((w, i) => openInv.filter(v => { const d = new Date(v.due_on + 'T12:00:00'); return i === 0 ? d < wks[1] : d >= w && (i === 12 || d < wks[i + 1]); }).reduce((a, v) => a + Number(v.amount), 0));
    let bal = coh == null ? null : Number(coh); const fBal = wks.map((w, i) => bal == null ? null : (bal = bal + fIn[i] - wkOut));
    const low = fBal[0] == null ? null : Math.min(...fBal), lowAt = low == null ? -1 : fBal.indexOf(low);
    const wkLab = w => `${w.getDate()} ${MON[w.getMonth()]}`;
    const forecast = panel('13-week cash forecast', coh == null ? 'Add your cash on hand to see your expected bank balance each week' : `Expected bank balance each week, starting from ${money(coh)} today`,
      legend([{ name:'Expected in' }, { name:'Expected out', color:PAL[1] }]),
      fIn.some(Boolean) || wkOut ? bars(wks.map(wkLab), [{ name:'Expected in', values:fIn }, { name:'Expected out', values:wks.map(() => wkOut), color:PAL[1] }], 'Expected money in and out per week') : noData('Add invoices and spending to build your forecast.'),
      fBal[0] != null ? el('div', { class:'tbl-wrap of-fc' }, el('table', null, el('thead', null, el('tr', null, el('th', null, 'Week of'), wks.map(w => el('th', { class:'n' }, wkLab(w))))),
        el('tbody', null, el('tr', null, el('th', null, 'Expected balance'), fBal.map((v, i) => el('td', { class:'n' + (v < 0 ? ' neg' : '') + (i === lowAt ? ' low' : '') }, money(v))))))) : null,
      el('p', { class:'of-note' }, coh == null ? 'Money in comes from your unpaid invoices by due date; money out uses your average spending over the last 90 days.' : low < 0 ? `Warning: your balance is expected to go below zero in the week of ${wkLab(wks[lowAt])}. Chase overdue invoices or delay spending.` : `Lowest point: ${money(low)} in the week of ${wkLab(wks[lowAt])}. Based on unpaid invoices and your average spending over the last 90 days.`));
    /* Owner's money: kept out of profit and burn */
    const own = await q(sb.from('org_money').select('direction,amount,category').eq('org_id', orgId()).in('category', OWNER_CATS));
    const sumCat = c => own.filter(x => x.category === c).reduce((a, x) => a + Number(x.amount), 0);
    const putIn = sumCat('Owner investment'), took = sumCat('Owner drawings'), borrowed = sumCat('Loan');
    const ownedNow = (coh == null ? 0 : Number(coh)) + owed;
    const ownerPanel = panel('Owner\u2019s money', 'Kept separate from sales and costs, so profit and burn stay honest',
      el('dl', { class:'of-own' },
        el('div', null, el('dt', null, 'Put in by the owner'), el('dd', null, money(putIn))),
        el('div', null, el('dt', null, 'Taken out by the owner'), el('dd', null, money(took))),
        el('div', null, el('dt', null, 'Borrowed (loans)'), el('dd', null, money(borrowed))),
        el('div', null, el('dt', null, 'Net owner investment'), el('dd', null, money(putIn - took)))),
      el('div', { class:'of-bal' }, el('h3', null, 'Simple balance', window.ICEL_TIP ? window.ICEL_TIP('Simple balance') : null),
        el('div', { class:'of-bal-row' }, el('span', null, 'What the business has (cash on hand + owed to you)'), el('b', null, coh == null ? 'Add cash on hand' : money(ownedNow))),
        el('div', { class:'of-bal-row' }, el('span', null, 'What it owes (loans recorded)'), el('b', null, money(borrowed))),
        el('div', { class:'of-bal-row total' }, el('span', null, 'Yours (equity estimate)'), el('b', null, coh == null ? '—' : money(ownedNow - borrowed)))),
      el('p', { class:'of-note' }, 'Record owner money with the categories Owner investment, Owner drawings and Loan. This is an estimate, not a balance sheet from an accountant.'));
    const ctx = () => `Cash on hand: ${coh ?? 'unknown'}. Average daily spending (90 days): ${Math.round(daily)}. 13-week forecast balances: ${fBal.join(', ')}. Owner put in ${putIn}, took out ${took}, loans ${borrowed}. Last 6 months (${months.join(', ')}) operating money in ${inBy.join(', ')}; operating money out ${outBy.join(', ')}. Cash on hand: ${coh ?? 'unknown'}. Monthly burn ${Math.round(burn)}. Open invoices ${openInv.length} totalling ${owed}, overdue ${overdue.length} totalling ${overdueAmt}. DSO ${dso ?? 'unknown'}. Gross margin ${gm ?? 'unknown'}%, net margin ${nm ?? 'unknown'}%. Spend by category: ${catRows.map(([c, v]) => `${c} ${v}`).join(', ') || 'none'}.`;
    return el('div', null, bar(el('button', { class:'btn', type:'button', onclick:cashForm }, 'Cash on hand'), el('button', { class:'btn', type:'button', onclick:() => invForm(null) }, 'New invoice'), el('button', { class:'btn primary', type:'button', onclick:moneyForm }, 'Record money in or out')), kp,
      el('div', { class:'of-cols' }, el('div', { class:'grid' },
        forecast,
        panel('Money in and out', 'Last six months, without owner money and loans', legend([{ name:'In' }, { name:'Out', color:PAL[1] }]), bars(months.map(m => MON[+m.slice(5) - 1]), [{ name:'In', values:inBy }, { name:'Out', values:outBy, color:PAL[1] }], 'Money in and out by month')),
        ownerPanel,
        el('div', { class:'grid g-2' }, panel('Invoices', 'Mark one paid and it counts as money in', inv.length ? invList : el('div', { class:'empty' }, 'No invoices yet.')),
          panel('Where the money goes', 'Spending by category, last six months', catRows.length ? el('ul', { class:'rows' }, catRows.map(([c, v]) => el('li', null, el('div', { class:'grow' }, el('div', { class:'t' }, c), el('div', { class:'of-meter' }, el('i', { style:`width:${Math.round(v / catRows[0][1] * 100)}%` }))), el('b', null, money(v))))) : el('div', { class:'empty' }, 'Record spending to see this.')))),
        rep('finance', ctx, ['How healthy is my cash?', 'Who should I chase for payment?', 'Where can I cut costs?'])));
  },

  /* Sales */
  async sales() {
    const since6 = lastMonths(6)[0] + '-01';
    const [deals, contacts, tasks, mkt] = await Promise.all([fetchDeals(), fetchContacts(), fetchTasks(), q(sb.from('org_money').select('amount').eq('org_id', orgId()).eq('direction', 'out').eq('category', 'Marketing').gte('occurred_on', since6))]);
    const won = deals.filter(d => stageOf(d) === 'Won'), lost = deals.filter(d => stageOf(d) === 'Lost'), open = deals.filter(d => !['Won', 'Lost'].includes(stageOf(d)));
    const rate = won.length + lost.length ? Math.round(won.length / (won.length + lost.length) * 100) : null;
    const avg = won.length ? won.reduce((a, d) => a + Number(d.value_jmd || 0), 0) / won.length : null;
    const cyc = won.filter(d => d.closed_at && !d.sync_key && days(d.created_at, d.closed_at) >= 0); const cycle = cyc.length ? Math.round(cyc.reduce((a, d) => a + days(d.created_at, d.closed_at), 0) / cyc.length) : null;
    const kp = el('div', { class:'of-kpis' }, kpi(money(open.reduce((a, d) => a + Number(d.value_jmd || 0), 0)), `Pipeline (${open.length} open)`), kpi(rate == null ? '—' : rate + '%', 'Win rate', `${won.length} won · ${lost.length} lost`), kpi(avg == null ? '—' : money(avg), 'Average deal size'), kpi(cycle == null ? '—' : `${cycle} days`, 'Sales cycle', 'Created to won'));
    const target = Number(state.org.sales_target) || 0, openVal = open.reduce((a, d) => a + Number(d.value_jmd || 0), 0);
    const won6 = won.filter(d => d.closed_at && d.closed_at >= since6), spend6 = mkt.reduce((a, x) => a + Number(x.amount), 0);
    const cac = won6.length && spend6 ? spend6 / won6.length : null, perCust = won6.length ? won6.reduce((a, d) => a + Number(d.value_jmd || 0), 0) / won6.length : null;
    const wonMoVal = won.filter(d => d.closed_at && ym(d.closed_at) === ym(today())).reduce((a, d) => a + Number(d.value_jmd || 0), 0);
    const targetForm = () => { let close; const f = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const v = e.target.t.value; const { error } = await sb.from('organizations').update({ sales_target:v === '' ? null : Number(v) }).eq('id', orgId()); if (error) return toast(nice(error)); state.org.sales_target = v === '' ? null : Number(v); close(); toast('Target saved'); redraw(); } },
      el('label', null, `Monthly sales target (${state.org.currency})`, el('input', { name:'t', type:'number', min:'0', value:target || '' })), el('p', { class:'of-sub' }, 'Used for pipeline coverage. A healthy pipeline is usually 3 times the target or more.'),
      el('div', { class:'actions' }, el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, 'Save target'))); close = pop('Monthly sales target', f); };
    const kp2 = el('div', { class:'of-kpis' },
      kpi(target ? `${(openVal / target).toFixed(1)}×` : '—', 'Pipeline coverage', target ? `Open pipeline vs ${money(target)} target` : el('button', { class:'linkish', type:'button', onclick:targetForm }, 'Set a monthly target')),
      kpi(target ? `${Math.round(wonMoVal / target * 100)}%` : '—', 'Target reached this month', target ? `${money(wonMoVal)} of ${money(target)}` : 'Needs a target'),
      kpi(cac == null ? '—' : money(cac), 'Cost to win a customer', spend6 ? `${money(spend6)} marketing ÷ ${won6.length} won, last 6 months` : 'Record marketing spend in Finance'),
      kpi(perCust == null ? '—' : money(perCust), 'Revenue per customer', cac && perCust ? `${(perCust / cac).toFixed(1)}× what it costs to win one` : 'Average value of deals won, last 6 months'));
    const contactForm = c => { if (synced(c)) return syncedNote(c); let close; const f = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); if (!x.name.trim()) return toast('Add a name.');
        const row = { name:x.name.trim(), company:x.company.trim() || null, phone:x.phone.trim() || null, email:x.email.trim() || null, note:x.note.trim() || null };
        const { error } = c ? await sb.from('crm_contacts').update(row).eq('id', c.id) : await sb.from('crm_contacts').insert({ ...row, org_id:orgId() });
        if (error) return toast(nice(error)); close(); toast(c ? 'Contact saved' : 'Contact added'); redraw(); } },
      el('div', { class:'two' }, el('label', null, 'Name', el('input', { name:'name', required:true, value:c ? c.name : '' })), el('label', null, 'Company', el('input', { name:'company', value:c && c.company || '' }))),
      el('div', { class:'two' }, el('label', null, 'Phone or WhatsApp', el('input', { name:'phone', type:'tel', value:c && c.phone || '' })), el('label', null, 'Email', el('input', { name:'email', type:'email', value:c && c.email || '' }))),
      el('label', null, 'Note', el('input', { name:'note', value:c && c.note || '' })),
      el('div', { class:'actions' }, c ? el('button', { class:'btn ghost', type:'button', onclick:async () => { if (!confirm2(c.id)) return; const { error } = await sb.from('crm_contacts').delete().eq('id', c.id); if (error) return toast(nice(error)); close(); toast('Contact deleted'); redraw(); } }, 'Delete') : null, el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, c ? 'Save' : 'Add contact')));
      close = pop(c ? 'Contact' : 'New contact', f); };
    const dealRows = el('div', { class:'tbl-wrap' }, el('table', null, el('thead', null, el('tr', null, ['Deal', 'Contact', 'Stage', 'Value', 'Source'].map(h => el('th', null, h)))),
      el('tbody', null, deals.map(d => el('tr', null, el('td', null, el('button', { class:'linkish', type:'button', onclick:() => dealForm(d, contacts) }, d.name)), el('td', null, (contacts.find(c => c.id === d.contact_id) || {}).name || ''), el('td', null, stageOf(d)), el('td', { class:'num' }, money(d.value_jmd)), el('td', null, d.source || ''))))));
    const ctx = () => `Open deals: ${open.map(d => `${d.name} (${stageOf(d)}, ${d.value_jmd}, contact ${(contacts.find(c => c.id === d.contact_id) || {}).name || 'none'}, created ${String(d.created_at).slice(0, 10)})`).join('; ') || 'none'}. Win rate ${rate ?? 'unknown'}%. Average deal ${avg ? Math.round(avg) : 'unknown'}. Contacts: ${contacts.length}.`;
    return el('div', null, bar(el('button', { class:'btn', type:'button', onclick:() => contactForm(null) }, 'New contact'), el('button', { class:'btn primary', type:'button', onclick:() => dealForm(null, contacts) }, 'New deal'), state.role === 'executive' ? el('button', { class:'btn', type:'button', onclick:targetForm }, target ? 'Change target' : 'Set target') : null), kp, kp2,
      el('div', { class:'of-cols' }, el('div', { class:'grid' },
        el('div', { class:'grid of-charts' },
          panel('Won and lost', 'Deals closed each month, last six months', (() => { const ms = lastMonths(6), w = ms.map(m => won.filter(d => d.closed_at && ym(d.closed_at) === m).length), l = ms.map(m => lost.filter(d => d.closed_at && ym(d.closed_at) === m).length); return w.some(Boolean) || l.some(Boolean) ? [legend([{ name:'Won' }, { name:'Lost', color:PAL[1] }]), bars(ms.map(m => MON[+m.slice(5) - 1]), [{ name:'Won', values:w }, { name:'Lost', values:l, color:PAL[1] }], 'Deals won and lost by month', String)] : noData('Close a deal (won or lost) to see this chart.'); })()),
          panel('Deals by source', 'Where your deals come from', (() => { const by = {}; deals.forEach(d => { const k = d.source || 'Not set'; by[k] = (by[k] || 0) + 1; }); const rows = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([label, value], i) => ({ label, value, color:PAL[i % PAL.length] })); return rows.length ? hbars(rows, 'Deals by source', String) : noData('Add a deal and its source to see this.'); })())),
        panel(`Deals (${deals.length})`, 'Select a deal to edit it', deals.length ? dealRows : el('div', { class:'empty' }, 'No deals yet. Add your first one.')),
        el('div', { class:'grid g-2' }, panel(`Contacts (${contacts.length})`, null, contacts.length ? el('ul', { class:'rows' }, contacts.slice(0, 30).map(c => el('li', null, el('button', { class:'task-row', type:'button', onclick:() => contactForm(c) }, el('span', { class:'t' }, el('div', null, c.name), el('div', { class:'m' }, [c.company, c.phone, c.email].filter(Boolean).join(' · '))))))) : el('div', { class:'empty' }, 'No contacts yet.')),
          panel('Follow-ups', 'Tasks for your team', bar(el('button', { class:'btn primary sm', type:'button', onclick:() => taskForm(null) }, 'New follow-up')), taskList(tasks)))),
        rep('sales', ctx, ['Which deals should I chase today?', 'Write a WhatsApp follow-up', 'Suggest an upsell for my best customers'])));
  },

  /* HR */
  async hr() {
    const [people, leave] = await Promise.all([q(sb.from('org_people').select('*').eq('org_id', orgId()).order('name')), q(sb.from('org_leave').select('*').eq('org_id', orgId()).order('starts_on', { ascending:false }).limit(50))]);
    const canEdit = ['executive', 'manager'].includes(state.role), d0 = today();
    const name = id => (people.find(p => p.id === id) || {}).name || 'Someone';
    const away = leave.filter(l => l.status === 'approved' && l.starts_on <= d0 && l.ends_on >= d0);
    const kp = el('div', { class:'of-kpis' }, kpi(String(people.filter(p => p.status !== 'left').length), 'People'), kpi(String(people.filter(p => p.status === 'onboarding').length), 'Onboarding'), kpi(String(away.length), 'Away today'), kpi(String(leave.filter(l => l.status === 'requested').length), 'Leave requests waiting'));
    const personForm = p => { if (synced(p)) return syncedNote(p); let close; const f = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); if (!x.name.trim()) return toast('Add a name.');
        const row = { name:x.name.trim(), role_title:x.role.trim() || null, department:x.dept || null, email:x.email.trim() || null, phone:x.phone.trim() || null, start_date:x.start || null, status:x.status };
        const { error } = p ? await sb.from('org_people').update(row).eq('id', p.id) : await sb.from('org_people').insert({ ...row, org_id:orgId() });
        if (error) return toast(nice(error)); close(); toast(p ? 'Saved' : 'Added'); redraw(); } },
      el('div', { class:'two' }, el('label', null, 'Name', el('input', { name:'name', required:true, value:p ? p.name : '' })), el('label', null, 'Role', el('input', { name:'role', value:p && p.role_title || '', placeholder:'e.g. Site supervisor' }))),
      el('div', { class:'two' }, el('label', null, 'Department', el('select', { name:'dept' }, el('option', { value:'' }, 'None'), DEPTS.map(([, l]) => el('option', { selected:p && p.department === l }, l)))), el('label', null, 'Status', el('select', { name:'status' }, ['active', 'onboarding', 'on leave', 'left'].map(v => el('option', { value:v, selected:p && p.status === v }, v[0].toUpperCase() + v.slice(1)))))),
      el('div', { class:'two' }, el('label', null, 'Email', el('input', { name:'email', type:'email', value:p && p.email || '' })), el('label', null, 'Phone', el('input', { name:'phone', type:'tel', value:p && p.phone || '' }))),
      el('label', null, 'Start date', el('input', { name:'start', type:'date', value:p && p.start_date || '' })),
      el('div', { class:'actions' }, p ? el('button', { class:'btn ghost', type:'button', onclick:async () => { if (!confirm2(p.id)) return; const { error } = await sb.from('org_people').delete().eq('id', p.id); if (error) return toast(nice(error)); close(); toast('Removed'); redraw(); } }, 'Delete') : null, el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, p ? 'Save' : 'Add person')));
      close = pop(p ? p.name : 'Add a person', f); };
    const leaveForm = () => { if (!people.length) return toast('Add people first.'); let close; const f = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); if (x.end < x.start) return toast('The end date is before the start.');
        const { error } = await sb.from('org_leave').insert({ org_id:orgId(), person_id:x.person, kind:x.kind, starts_on:x.start, ends_on:x.end, note:x.note.trim() || null });
        if (error) return toast(nice(error)); close(); toast('Leave requested'); redraw(); } },
      el('label', null, 'Who', el('select', { name:'person' }, people.filter(p => p.status !== 'left').map(p => el('option', { value:p.id }, p.name)))),
      el('label', null, 'Type', el('select', { name:'kind' }, [['vacation', 'Vacation'], ['sick', 'Sick'], ['personal', 'Personal'], ['other', 'Other']].map(([v, l]) => el('option', { value:v }, l)))),
      el('div', { class:'two' }, el('label', null, 'From', el('input', { name:'start', type:'date', required:true, value:d0 })), el('label', null, 'To', el('input', { name:'end', type:'date', required:true, value:d0 }))),
      el('label', null, 'Note', el('input', { name:'note' })), el('div', { class:'actions' }, el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, 'Request leave')));
      close = pop('Request leave', f); };
    const decide = async (l, status) => { const { error } = await sb.from('org_leave').update({ status }).eq('id', l.id); if (error) return toast(nice(error)); toast(status === 'approved' ? 'Approved' : 'Declined'); redraw(); };
    const ctx = () => `People: ${people.map(p => `${p.name} (${p.role_title || 'no role'}, ${p.department || 'no dept'}, ${p.status}, started ${p.start_date || 'unknown'})`).join('; ') || 'none'}. Leave: ${leave.slice(0, 15).map(l => `${name(l.person_id)} ${l.kind} ${l.starts_on} to ${l.ends_on} ${l.status}`).join('; ') || 'none'}.`;
    return el('div', null, bar(el('button', { class:'btn', type:'button', onclick:leaveForm }, 'Request leave'), canEdit ? el('button', { class:'btn primary', type:'button', onclick:() => personForm(null) }, 'Add a person') : null), kp,
      el('div', { class:'of-cols' }, el('div', { class:'grid' },
        panel('People by department', 'Your active team', (() => { const by = {}; people.filter(p => p.status !== 'left').forEach(p => { const k = p.department || 'No department'; by[k] = (by[k] || 0) + 1; }); const rows = Object.entries(by).sort((a, b) => b[1] - a[1]).map(([label, value], i) => ({ label, value, color:PAL[i % PAL.length] })); return rows.length ? hbars(rows, 'People by department', String) : noData('Add people to see your team by department.'); })()),
        panel(`People (${people.length})`, canEdit ? 'Select someone to update their details' : 'Your team', people.length ? el('ul', { class:'rows' }, people.map(p => el('li', null, el('span', { class:'dot ' + (p.status === 'active' ? 'ok' : p.status === 'left' ? 'bad' : 'L1') }),
          canEdit ? el('button', { class:'task-row', type:'button', onclick:() => personForm(p) }, el('span', { class:'t' }, el('div', null, p.name), el('div', { class:'m' }, [p.role_title, p.department, p.status].filter(Boolean).join(' · ')))) : el('div', { class:'grow' }, el('div', { class:'t' }, p.name), el('div', { class:'m' }, [p.role_title, p.department].filter(Boolean).join(' · ')))))) : el('div', { class:'empty' }, 'No one added yet.')),
        panel('Leave', 'Requests and approved time off', leave.length ? el('ul', { class:'rows' }, leave.slice(0, 20).map(l => el('li', null, el('span', { class:'dot ' + (l.status === 'approved' ? 'ok' : l.status === 'declined' ? 'bad' : 'L1') }),
          el('div', { class:'grow' }, el('div', { class:'t' }, `${name(l.person_id)} · ${l.kind}`), el('div', { class:'m' }, `${l.starts_on} to ${l.ends_on} · ${l.status}`)),
          canEdit && l.status === 'requested' ? [el('button', { class:'btn sm', type:'button', onclick:() => decide(l, 'approved') }, 'Approve'), el('button', { class:'btn ghost sm', type:'button', onclick:() => decide(l, 'declined') }, 'Decline')] : null))) : el('div', { class:'empty' }, 'No leave requests.'))),
        rep('hr', ctx, ['Write a job post', 'Make an onboarding checklist', 'Who is away this month?'])));
  },

  /* Admin (executives) */
  async admin() {
    const org = state.org;
    const team = await sb.functions.invoke('org-team', { body:{ action:'list', org_id:org.id } }).then(r => r.data && r.data.members ? r.data.members : []).catch(() => []);
    const settings = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); const picked = DEPTS.map(d => d[0]).filter(id => e.target.querySelector(`input[value="${id}"]`).checked);
        if (!x.name.trim()) return toast('Enter the company name.'); if (!picked.length) return toast('Keep at least one dashboard.');
        const row = { name:x.name.trim(), industry:x.industry, trade:x.industry === 'trades' ? (x.trade.trim() || null) : null, currency:x.currency, dashboards:picked };
        const { error } = await sb.from('organizations').update(row).eq('id', org.id); if (error) return toast(nice(error)); Object.assign(state.org, row); toast('Settings saved'); redraw(); } },
      el('div', { class:'two' }, el('label', null, 'Company name', el('input', { name:'name', required:true, value:org.name })), el('label', null, 'Currency', el('select', { name:'currency' }, Object.keys(SYM).map(c => el('option', { selected:org.currency === c }, c))))),
      el('div', { class:'two' }, el('label', null, 'Type of company', el('select', { name:'industry' }, INDUSTRIES.map(([id, l]) => el('option', { value:id, selected:org.industry === id }, l)))), el('label', null, 'Trade (for trades and services)', el('input', { name:'trade', value:org.trade || '', list:'of-trades' }), el('datalist', { id:'of-trades' }, TRADES.map(t => el('option', { value:t }))))),
      el('fieldset', { class:'of-fs' }, el('legend', null, 'Dashboards'), el('div', { class:'of-toggles' }, DEPTS.map(([id, l]) => el('label', { class:'of-check' }, el('input', { type:'checkbox', value:id, checked:org.dashboards.includes(id) }), l)))),
      el('div', { class:'actions' }, el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, 'Save settings')));
    const call = async body => { const { data, error } = await sb.functions.invoke('org-team', { body:{ ...body, org_id:org.id } }); if (data && (data.ok || data.error)) return data; try { return await error.context.json(); } catch (e) { return { error:'Something went wrong. Try again.' }; } };
    const memberPop = m => { let close; const f = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); const b = e.target.querySelector('button[type=submit]'); b.disabled = true;
        const r = m ? await call({ action:'role', user_id:m.user_id, role:x.role, title:x.title }) : await call({ action:'add', email:x.email, role:x.role, title:x.title, first_name:x.first, last_name:x.last }); b.disabled = false;
        if (r.error) return toast(r.error); close(); toast(m ? 'Saved' : r.invited ? `Invite sent to ${x.email}` : 'Added to the workspace'); redraw(); } },
      m ? el('p', null, el('b', null, m.name || m.email), m.name ? ` · ${m.email}` : '') : [el('div', { class:'two' }, el('label', null, 'First name', el('input', { name:'first' })), el('label', null, 'Last name', el('input', { name:'last' }))), el('label', null, 'Email', el('input', { name:'email', type:'email', required:true }))],
      el('div', { class:'two' }, el('label', null, 'Access', el('select', { name:'role' }, ['executive', 'manager', 'employee'].map(r => el('option', { value:r, selected:(m ? m.role : 'employee') === r }, ROLE_LABEL[r])))), el('label', null, 'Job title', el('input', { name:'title', value:m && m.title || '' }))),
      el('p', { class:'of-sub' }, 'Executives see every dashboard, including Finance and Admin. Managers see the rest and can approve leave and update people. Employees use the day-to-day dashboards.'),
      el('div', { class:'actions' }, m && !m.you ? el('button', { class:'btn ghost', type:'button', onclick:async () => { if (!confirm2(m.user_id)) return; const r = await call({ action:'remove', user_id:m.user_id }); if (r.error) return toast(r.error); close(); toast('Removed'); redraw(); } }, 'Remove access') : null, el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, m ? 'Save' : 'Add to workspace')));
      close = pop(m ? 'Person with access' : 'Give someone access', f); };
    const bst = { name:org.name, brand:{ ...(org.brand || {}) } };
    const bed = brandEditor(bst);
    const site = el('input', { type:'text', inputmode:'url', value:org.website || '', placeholder:'yourbusiness.com', 'aria-label':'Your website' });
    const brandPanel = panel('Your brand', 'IRIS uses your colours and logo across your workspace',
      el('div', { class:'of-scanrow' }, el('label', null, 'Website', site), el('button', { class:'btn', type:'button', onclick:async e => { const b = e.target; if (!site.value.trim()) return toast('Enter your website address.'); b.disabled = true; b.textContent = 'Scanning…'; const r = await scanSite(site.value.trim()); b.disabled = false; b.textContent = 'Scan again';
          if (r.error) return toast(r.error); bst.brand = { ...r.brand, font:goodFont(r.brand.font) ? r.brand.font : '' }; O.applyBrand(bst.brand); bed.draw(); toast('Scanned. Save to keep this look.'); } }, 'Scan my website')),
      bed.node,
      el('div', { class:'actions' }, el('button', { class:'btn ghost', type:'button', onclick:async () => { const { error } = await sb.from('organizations').update({ brand:{} }).eq('id', org.id); if (error) return toast(nice(error)); state.org.brand = {}; O.applyBrand({}); toast('Back to the IRIS look'); redraw(); } }, 'Use the IRIS look'), el('span', { class:'grow' }),
        el('button', { class:'btn primary', type:'button', onclick:async () => { const { data, error } = await sb.from('organizations').update({ brand:bst.brand, website:site.value.trim() || null }).eq('id', org.id).select('brand').maybeSingle(); if (error) return toast(nice(error)); state.org.brand = (data && data.brand) || bst.brand; state.org.website = site.value.trim() || null; O.applyBrand(); toast('Brand saved'); redraw(); } }, 'Save brand')));
    const d = O.trialDays();
    const plan = panel('Plan', null, el('p', null, d > 0 ? el('span', null, el('b', null, `Free trial: ${d} day${d === 1 ? '' : 's'} left`), ` (ends ${new Date(org.trial_ends_at).toLocaleDateString([], { day:'numeric', month:'long', year:'numeric' })}). Everything is open until then. After that you keep the Free plan unless you choose a paid one.`) : el('span', null, el('b', null, A.S.plan === 'free' ? 'Free plan' : 'Paid plan'), A.S.plan === 'free' ? ': 1 user, 100 contacts, 1 pipeline.' : '.')), el('a', { class:'btn primary', href:'#/app/upgrade' }, 'See plans'));
    const ctx = () => `Company ${org.name}, ${org.industry}${org.trade ? ' / ' + org.trade : ''}. Dashboards: ${org.dashboards.join(', ')}. People with access: ${team.map(m => `${m.name || m.email} (${m.role})`).join('; ')}. Trial days left: ${Math.max(0, d)}.`;
    const [stratP, planP] = await Promise.all([strategyPanel(), planPanel()]);
    return el('div', { class:'of-cols' }, el('div', { class:'grid' }, stratP, planP, panel('Company settings', null, settings), brandPanel,
      panel(`People with access (${team.length})`, 'Who can sign in to this workspace', bar(el('button', { class:'btn primary sm', type:'button', onclick:() => memberPop(null) }, 'Give someone access')),
        el('ul', { class:'rows' }, team.map(m => el('li', null, el('span', { class:'dot ' + (m.invited ? 'L1' : 'ok') }), el('button', { class:'task-row', type:'button', onclick:() => memberPop(m) }, el('span', { class:'t' }, el('div', null, (m.name || m.email) + (m.you ? ' (you)' : '')), el('div', { class:'m' }, [ROLE_LABEL[m.role], m.title, m.name ? m.email : null].filter(Boolean).join(' · '))), el('span', { class:'due' }, m.invited ? 'Invite sent' : '')))))),
      plan), rep('admin', ctx, ['What should I focus on this week?', 'Run a quick SWOT for my business', 'Help me set this quarter’s goals']));
  }
};

function clipsPop(j) {
  const box = el('div', { class:'of-clips' }, 'Loading clips…');
  (async () => { box.textContent = ''; for (const c of (j.clips || [])) { const { data } = await sb.storage.from('clip-uploads').createSignedUrl(c.path, 3600);
    box.append(el('figure', null, data ? el('video', { src:data.signedUrl, controls:true, preload:'metadata', playsinline:true }) : null, el('figcaption', null, c.title || 'Clip'), c.caption ? el('p', null, c.caption) : null,
      el('div', { class:'actions' }, data ? el('a', { class:'btn sm', href:data.signedUrl, download:'' }, 'Download') : null, el('button', { class:'btn ghost sm', type:'button', onclick:() => { O.ask('marketing', `Write 3 captions for this short clip: "${c.title || ''}". ${c.transcript ? 'Transcript: ' + String(c.transcript).slice(0, 800) : ''}`); } }, 'Write captions')))); } })();
  pop(j.title, box, { wide:true });
}
})();
