/* IRIS CRM — iCelestial's AI Chief of Staff and CRM.
   Data lives on this device only (localStorage). Nothing is sent anywhere.
   The public build ships with a SAMPLE workspace; the real iCelestial workspace is imported from a private file. */
(() => {
'use strict';

/* ---------- constants ---------- */
const KEY = 'iris-crm-v1';
const STAGES = ['Lead', 'Proposal sent', 'Invoiced - deposit due', 'In build', 'Balance due', 'Paid in full', 'Lost'];
const OPEN = ['Lead', 'Proposal sent', 'Invoiced - deposit due', 'In build', 'Balance due'];
const ICON = {
  today:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  inbox:'<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
  pipeline:'<rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="10" rx="1"/><rect x="17" y="4" width="4" height="6" rx="1"/>',
  clients:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 010 6.8M18 14.8c1.8.7 3 2.3 3.5 5.2"/>',
  billing:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
  tasks:'<path d="M4 6l2 2 3-3M4 13l2 2 3-3M12 7h8M12 14h8M4 20h16"/>',
  ceo:'<path d="M4 20h16M7 16V10M12 16V5M17 16v-4"/>',
  plan:'<path d="M4 20V4M4 6h11l-2 3 2 3H4"/>',
  log:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
  more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
};
const ROUTES = [
  {id:'today', label:'Today', sub:'What IRIS needs from you'},
  {id:'ceo', label:'CEO dashboard', sub:'Six months of work, the numbers and the rolling plan'},
  {id:'inbox', label:'Inbox', sub:'New work, triaged by IRIS'},
  {id:'pipeline', label:'Pipeline', sub:'Deals by stage'},
  {id:'clients', label:'Clients', sub:'Accounts, contacts and care plans'},
  {id:'billing', label:'Billing', sub:'Deposits, balances, care invoices, payments'},
  {id:'tasks', label:'Tasks', sub:'Assigned work and team load'},
  {id:'plan', label:'Plan', sub:'Workstreams, gates and budget lines'},
  {id:'log', label:'Decision log', sub:'Every call IRIS made, with overrides'},
  {id:'settings', label:'Settings', sub:'Workspace, import, export, install'}
];
const TAB_ROUTES = ['today', 'inbox', 'pipeline', 'clients', 'more'];
const CHECK_NAMES = ['Alignment', 'Impact', 'Urgency', 'Dependency', 'Ownership fit'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- helpers ---------- */
const $ = id => document.getElementById(id);
const el = (tag, attrs, ...kids) => {
  const n = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k]; if (v == null || v === false) continue;
    if (k === 'class') n.className = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v);
  }
  kids.flat(9).forEach(c => { if (c != null && c !== false) n.append(c.nodeType ? c : String(c)); });
  return n;
};
const svgIcon = k => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = ICON[k]; return s; };
const pad = n => String(n).padStart(2, '0');
const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => isoOf(new Date());
const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return isoOf(d); };
const days = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DOW = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const fd = iso => { if (!iso) return '—'; const d = new Date(iso + 'T12:00:00'); return `${d.getDate()} ${MON[d.getMonth()]}`; };
const fdw = iso => { if (!iso) return '—'; const d = new Date(iso + 'T12:00:00'); return `${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`; };
const stamp = () => { const d = new Date(); let h = d.getHours(); const ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return `${fd(today())}, ${h}:${pad(d.getMinutes())}${ap}`; };
const money = n => (n < 0 ? '−' : '') + 'J$' + Math.abs(Math.round(Number(n) || 0)).toLocaleString('en-US');
const uid = p => p + Math.random().toString(36).slice(2, 8);
let toastT;
const toast = msg => { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); };

/* ---------- sample workspace (fictional) ---------- */
function sampleWorkspace() {
  const t = today(), D = n => addDays(t, n);
  return {
    meta:{name:'Sample workspace', kind:'demo', version:1, currency:'JMD', fx:155, headroom:50000, created:t},
    people:[
      {id:'owner', name:'You', role:'Principal; owns clients and marketing', skills:['admin'], cap:20, load:10},
      {id:'ops', name:'Operations lead', role:'Owns set-up, compliance, finance', skills:['exec'], cap:15, load:6},
      {id:'tech', name:'Tech lead', role:'Owns delivery', skills:['dev','security'], cap:30, load:20},
      {id:'b1', name:'Builder 1', role:'Web build', skills:['web'], cap:40, load:24},
      {id:'b2', name:'Builder 2', role:'Brand and design', skills:['design','web'], cap:40, load:18},
      {id:'nicole', name:'N.I.C.O.L.E.', role:'Subagent: sales follow-up drafts', skills:['sales'], cap:60, load:12},
      {id:'alice', name:'ALICE', role:'Subagent: social and creative', skills:['social'], cap:60, load:16},
      {id:'acct', name:'Accountant', role:'External: books and tax', skills:['tax'], cap:20, load:2, external:true}
    ],
    workstreams:[
      {id:'WS1', name:'Company set-up', scope:'Incorporation, bank account, contracts', finish:D(25), weight:'Critical', owner:'ops'},
      {id:'WS2', name:'Clients', scope:'Agreements, deliveries, handovers', finish:D(25), weight:'Critical', owner:'owner'},
      {id:'WS3', name:'Delivery', scope:'Builds run in-house', finish:D(80), weight:'High', owner:'tech'},
      {id:'WS4', name:'Marketing', scope:'Launch campaign, 30 qualified leads', finish:D(80), weight:'High', owner:'owner'},
      {id:'WS5', name:'Finance', scope:'Books, tax filing', finish:D(80), weight:'Critical', owner:'ops'}
    ],
    milestones:[
      {d:D(5), m:'Company incorporated', g:'Certificate in hand'},
      {d:D(25), m:'Client agreements signed; handover done', g:'All active clients signed'},
      {d:D(55), m:'Launch campaign closed', g:'30 qualified leads'},
      {d:D(80), m:'Quarter closed', g:'Taxes filed; next plan approved'}
    ],
    budget:[
      {id:'reg', name:'Registration fees', ws:'WS1', amt:31000, spent:0},
      {id:'ads', name:'Launch campaign: Meta ads', ws:'WS4', amt:25000, spent:0},
      {id:'press', name:'Launch campaign: newspaper', ws:'WS4', amt:30000, spent:0},
      {id:'ins', name:'Insurance (quote only)', ws:'WS1', amt:0, spent:0}
    ],
    clients:[
      {id:'c1', name:'Harbour Bakery (sample)', type:'Client', contact:'Sample contact', care:[{name:'Site Care', amt:10000, from:D(-60)}], notes:'Sample client.'},
      {id:'c2', name:'Blue Mahoe Tours (sample)', type:'Client', contact:'Sample contact', care:[], notes:''},
      {id:'c3', name:'Parish Netball League (sample)', type:'Partner', contact:'Sample contact', care:[{name:'Site Care', amt:15000, from:D(-30)},{name:'App Care', amt:25000, from:D(20)}], notes:'Sample partner with an app handover coming.'},
      {id:'c4', name:'Kestrel Dental (sample)', type:'Prospect', contact:'Sample contact', care:[], notes:''},
      {id:'c5', name:'Summit Hardware (sample)', type:'Prospect', contact:'Sample contact', care:[], notes:''},
      {id:'c6', name:'Rio Valley FC (sample)', type:'Prospect', contact:'Sample contact', care:[], notes:''}
    ],
    deals:[
      {id:'d1', client:'c3', project:'League app', value:250000, stage:'Invoiced - deposit due', invoice:'INV-S-001', date:D(-12), depositDue:125000, paid:0, close:D(-2), next:'Chase deposit', notes:''},
      {id:'d2', client:'c2', project:'Tours website', value:80000, stage:'Invoiced - deposit due', invoice:'INV-S-002', date:D(-9), depositDue:40000, paid:0, close:D(5), next:'Confirm deposit', notes:''},
      {id:'d3', client:'c4', project:'Clinic website + booking', value:120000, stage:'Proposal sent', invoice:'', date:D(-14), depositDue:60000, paid:0, close:D(20), next:'Follow up', notes:''},
      {id:'d4', client:'c5', project:'Business Systems (site + CRM)', value:350000, stage:'Proposal sent', invoice:'', date:D(-3), depositDue:175000, paid:0, close:D(30), next:'Walkthrough call', notes:''},
      {id:'d5', client:'c6', project:'League site', value:75000, stage:'Lead', invoice:'', date:D(-1), depositDue:37500, paid:0, close:D(40), next:'Send audit', notes:''},
      {id:'d6', client:'c1', project:'Online ordering', value:60000, stage:'In build', invoice:'INV-S-003', date:D(-20), depositDue:30000, paid:30000, close:D(10), next:'Handover', notes:''}
    ],
    payments:[{id:'p1', date:D(-18), client:'c1', deal:'d6', amt:30000, invoice:'INV-S-003', method:'Bank transfer'}],
    tasks:[
      {id:'t1', title:'Online ordering: handover pack', owner:'b1', ws:'WS2', due:D(8), status:'open', prio:12, source:'Sample'},
      {id:'t2', title:'Reserve company name', owner:'owner', ws:'WS1', due:D(1), status:'open', prio:20, source:'Sample'}
    ],
    inbox:[
      {id:'i1', title:'Start the Tours website build', src:'Builder 1', ws:'WS3', impact:3, urgency:3, skill:'web', hours:24, dueDays:14, deal:'d2', clear:true, deliverable:'Tours website build'},
      {id:'i2', title:'Newspaper quote: J$45,000 for a feature', src:'Media kit reply', ws:'WS4', impact:4, urgency:3, skill:'social', hours:2, dueDays:10, spend:45000, budget:'press', clear:true, deliverable:'Placement booked',
        opts:[{k:'A', text:'Take it; move J$15,000 from Meta ads', cost:'fewer ad leads', route:true, owner:'alice', spend:45000, move:{from:'ads', to:'press', amt:15000}},{k:'B', text:'Hold the J$30,000 cap', cost:'smaller slot', route:true, owner:'alice', spend:30000}], rec:'B', why:'ads carry most of the lead target'},
      {id:'i3', title:'Follow up the clinic proposal', src:'Pipeline', ws:'WS4', impact:3, urgency:3, skill:'sales', hours:1, dueDays:2, client:true, clear:true, deliverable:'Follow-up email for you to send'},
      {id:'i4', title:'Insurance quote: J$150,000 a year', src:'Broker', ws:'WS1', impact:5, urgency:3, skill:'admin', hours:1, dueDays:10, spend:150000, budget:'ins', clear:true, deliverable:'Quote on file',
        opts:[{k:'A', text:'File the quote; bind later', cost:'no cover yet', route:true, owner:'owner', spend:0},{k:'B', text:'Bind cover now', cost:'over headroom', route:true, owner:'owner', spend:150000}], rec:'A', why:'cash headroom is J$50,000'},
      {id:'i5', title:'"Make the homepage pop"', src:'Client email', ws:'WS2', impact:3, urgency:3, skill:'web', hours:6, dueDays:5, client:true, clear:false, assumption:'Bigger headline, offer above the fold, no new sections', deliverable:'Homepage revision'},
      {id:'i6', title:'Weekend side project', src:'WhatsApp', ws:'', impact:2, urgency:2, skill:'web', hours:12, dueDays:14, clear:true, deliverable:'Side project'}
    ],
    pending:[], log:[], seq:100, extra:0, dismissed:{}, standDown:false
  };
}

/* ---------- storage ---------- */
let W;
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) {}
  return sampleWorkspace();
}
function save() { W.meta.updated = new Date().toISOString(); try { localStorage.setItem(KEY, JSON.stringify(W)); } catch (e) { toast('Could not save on this device'); } }
W = load();
const normal = w => { ['people','workstreams','milestones','budget','clients','deals','payments','tasks','inbox','pending','log'].forEach(k => w[k] = w[k] || []); w.dismissed = w.dismissed || {}; w.extra = w.extra || 0; w.seq = w.seq || 100; w.meta = w.meta || {name:'Workspace'}; return w; };
normal(W);

/* ---------- lookups ---------- */
const person = id => W.people.find(p => p.id === id) || {id, name:id || '—', skills:[], cap:1, load:0};
const client = id => W.clients.find(c => c.id === id) || {id, name:'Unknown client', care:[]};
const deal = id => W.deals.find(d => d.id === id);
const wsOf = id => W.workstreams.find(w => w.id === id);
const item = id => W.inbox.find(i => i.id === id);
const principal = () => (W.people[0] || {}).id;
const headroom = () => (W.meta.headroom || 0) - (W.extra || 0);
const owed = d => d.stage === 'Invoiced - deposit due' ? Math.max(0, d.depositDue - d.paid) : d.stage === 'Balance due' ? Math.max(0, d.value - d.paid) : 0;
const careActive = x => (!x.from || x.from <= today()) && (!x.to || x.to >= today());
const careNow = c => (c.care || []).filter(careActive).reduce((s, x) => s + (x.amt || 0), 0);
const prioLabel = p => p >= 15 ? 'Critical' : p >= 8 ? 'High' : 'Normal';

function log(title, decision, reason, level) {
  W.seq += 1;
  W.log.unshift({id:`D-${new Date().getFullYear()}-${String(W.seq).padStart(4, '0')}`, at:new Date().toISOString(), item:title, decision, reason, level:level || 'L0', override:''});
}

/* ---------- IRIS engine ---------- */
function bestOwner(it, hours) {
  const h = hours != null ? hours : it.hours;
  const fits = W.people.filter(p => p.skills.includes(it.skill) && p.load + h <= p.cap);
  fits.sort((a, b) => a.load / a.cap - b.load / b.cap);
  return fits[0] || null;
}
function budgetCheck(it, amount) {
  const spend = amount != null ? amount : (it.spend || 0);
  if (!spend) return {status:'none'};
  const line = W.budget.find(b => b.id === it.budget);
  if (!line || !line.amt) return {status:'unbudgeted', spend, name: line ? line.name : 'no budget line'};
  const remaining = line.amt - line.spent;
  if (spend <= remaining) return {status:'within', spend, remaining, name:line.name};
  return {status:'over', spend, remaining, over:spend - remaining, name:line.name};
}
function charge(it, amount) {
  const b = budgetCheck(it, amount); const line = W.budget.find(x => x.id === it.budget);
  if (b.status === 'within') line.spent += b.spend;
  else if (b.status === 'over') { line.spent += b.spend; W.extra += b.over; }
  else if (b.status === 'unbudgeted') { W.extra += b.spend; if (line) line.spent += b.spend; }
}
function blockerOf(it) {
  if (it.blockedBy) return it.blockedBy;
  const d = it.deal && deal(it.deal);
  if (d && ['Lead','Proposal sent','Invoiced - deposit due'].includes(d.stage) && d.paid < d.depositDue) return `deposit of ${money(d.depositDue - d.paid)} not received from ${client(d.client).name}${d.invoice ? ` (${d.invoice})` : ''}`;
  return '';
}
function evaluate(it) {
  const ws = wsOf(it.ws), b = budgetCheck(it), block = blockerOf(it), t = today();
  const checks = [];
  if (!ws) checks.push({s:'flag', note:'No workstream in the plan covers this.'});
  else if (it.outOfScope) checks.push({s:'flag', note:`${ws.id} ${ws.name}, but out of scope: ${it.outOfScope}`});
  else checks.push({s:'pass', note:`${ws.id} ${ws.name} (${ws.weight}, finishes ${fd(ws.finish)})`});
  const moneyFlag = b.status === 'over' || b.status === 'unbudgeted';
  const bNote = b.status === 'within' ? `, ${money(b.spend)} inside "${b.name}" (${money(b.remaining)} left)` : b.status === 'over' ? `, ${money(b.spend)} is ${money(b.over)} over "${b.name}"` : b.status === 'unbudgeted' ? `, ${money(b.spend)} not in the budget` : '';
  checks.push({s:(moneyFlag || it.legal || it.security) ? 'flag' : 'pass', note:`${it.impact} of 5${bNote}${it.legal ? '; needs a signature' : ''}`});
  const due = addDays(t, it.dueDays || 5), late = ws && due > ws.finish;
  checks.push({s:(it.urgency >= 4 || late) ? 'flag' : 'pass', note:`${it.urgency} of 5, due ${fdw(due)}${late ? ', after the workstream finishes' : ''}`});
  checks.push(block ? {s:'hold', note:`Blocked: ${block}`} : {s:'pass', note:'Nothing blocking it'});
  const owner = bestOwner(it);
  checks.push(owner ? {s:'pass', note:`${owner.name}${owner.external ? ' (external)' : ''}, ${owner.load}h of ${owner.cap}h this week`} : {s:'flag', note:'Nobody with this skill has room this week'});

  const p = (it.impact || 3) * (it.urgency || 3);
  const wsOwner = ws ? ws.owner : principal();
  let v;
  if (it.security) v = {kind:'escalate', level:'L3', reason:'Security issue', to:(W.people.find(x => x.skills.includes('security')) || {}).id || principal()};
  else if (block) v = {kind:'blocked', level:'L1', reason:`Blocked: ${block}. Nothing is built before a deposit.`, to:principal()};
  else if (it.outOfScope) v = {kind:'escalate', level:'L2', reason:'Outside the plan\'s scope', to:principal()};
  else if (it.freeze) v = {kind:'escalate', level:'L2', reason:'Freeze on new custom work', to:wsOwner};
  else if (b.status === 'unbudgeted' && (b.spend > 25000 || b.spend > headroom())) v = {kind:'escalate', level:'L3', reason:`${money(b.spend)} is not in the budget; cash headroom is ${money(headroom())}`, to:wsOwner};
  else if (b.status === 'unbudgeted' && b.spend >= 5000) v = {kind:'escalate', level:'L2', reason:`${money(b.spend)} is not in the budget`, to:wsOwner};
  else if (b.status === 'over') v = {kind:'escalate', level:'L2', reason:`${money(b.over)} over the "${b.name}" line`, to:wsOwner};
  else if (it.legal) v = {kind:'escalate', level:it.planned ? 'L2' : 'L3', reason:it.planned ? 'Planned milestone that needs a signature' : 'Unplanned legal step', to:wsOwner};
  else if (!it.clear) v = {kind:'clarify', level:it.client ? 'L2' : 'L1', reason:'Deliverable is not defined', to:principal()};
  else if (!ws) v = {kind:'flag', level:'L1', reason:'No workstream covers this', to:principal()};
  else if (!owner) v = {kind:'escalate', level:'L2', reason:'Everyone with this skill is full this week', to:principal()};
  else if (owner.external) v = {kind:'brief', level:'L1', reason:`External party: ${person(wsOwner).name} sends the brief`, to:wsOwner};
  else if (it.client) v = {kind:'draft', level:'L1', reason:`Client-facing: ${person(principal()).name} sends it`, to:principal()};
  else if (b.status === 'within') v = {kind:'route', level:'L1', reason:`Pre-approved budget line: ${b.name}`};
  else v = {kind:'route', level:'L0', reason:`Best fit with room: ${owner.name}`};
  if (W.standDown && ['route','draft','brief'].includes(v.kind)) v = {kind:'held', level:'L0', reason:'Stand down is on: act-tier actions are paused'};
  Object.assign(v, {owner, checks, p, due, ws});
  v.title = {route:'Assignment issued', draft:'Drafted for you', brief:'Brief drafted', clarify:'Clarification required', flag:'Flagged: not in the plan', held:'Held: stand down is on', escalate:'Escalation flagged', blocked:'Blocked: dependency'}[v.kind];
  return v;
}
function verdictText(it, v) {
  const wsTxt = v.ws ? `${v.ws.id} ${v.ws.name}` : 'none', toName = v.to ? person(v.to).name : '';
  switch (v.kind) {
    case 'route': return `Task assigned: ${it.title}\nWorkstream: ${wsTxt}\nDeliverable: ${it.deliverable || 'As described'}\nDue: ${fdw(v.due)}\nPriority: ${v.p} (${prioLabel(v.p)})\nOwner: ${v.owner.name}${it.spend ? `\nSpend: ${money(it.spend)}, pre-approved` : ''}`;
    case 'draft': return `Draft prepared by N.I.C.O.L.E. for ${toName} to send.\nItem: ${it.title}\nContent: ${it.deliverable}\nDue: ${fdw(v.due)}\nIRIS does not send client messages.`;
    case 'brief': return `Brief drafted for ${toName} to send to the ${v.owner.name.toLowerCase()}.\nAsk: ${it.deliverable}\nDue: ${fdw(v.due)}\nIRIS does not contact external parties.`;
    case 'clarify': return `Clarification required: ${it.title}\nMissing: a defined deliverable.\nDefault: ${it.assumption || 'smallest change that meets the request'}\n${v.level === 'L1' ? 'If unanswered in 24 working hours, IRIS proceeds on the default and logs it.' : 'Client-facing: IRIS will not proceed on her own.'}`;
    case 'flag': return `Flagged: ${it.title}\nNo workstream covers this, so it is parked. You can route it anyway or add it at the plan review.`;
    case 'blocked': return `Reviewed: ${it.title}.\n${v.reason}\nIRIS drafted a deposit reminder and will route the build the day the deposit is recorded in Billing.`;
    case 'held': return `Reviewed. ${it.title} would go to ${v.owner ? v.owner.name : 'an owner'}, but stand down is on. Logged; IRIS acts when you resume her.`;
    default: {
      const o = it.opts || [{k:'A', text:'Approve and proceed', cost:'as requested', route:true}, {k:'B', text:'Hold until next week', cost:'the item waits', route:false}];
      return `Escalation (${v.level}) to ${toName}: ${it.title}\nReason: ${v.reason}\n${o.map(x => `Option ${x.k}: ${x.text}. Cost: ${x.cost}.`).join('\n')}\nRecommend: ${it.rec || 'A'}${it.why ? `, because ${it.why}` : ''}.`;
    }
  }
}
function addTask(title, ownerId, it, hours, extra) {
  const ow = person(ownerId);
  if (W.people.includes(ow)) ow.load += hours || 0;
  W.tasks.unshift(Object.assign({id:uid('t'), title, owner:ownerId, ws:it && it.ws || '', due:addDays(today(), it && it.dueDays || 3), status:'open', prio:it ? (it.impact || 3) * (it.urgency || 3) : 9, source:it ? `Inbox: ${it.src || 'typed in'}` : 'IRIS'}, extra || {}));
}
function apply(it, v) {
  const map = {route:'Routed', draft:'Drafted', brief:'Drafted', clarify:'Clarify', flag:'Flagged', held:'Held', escalate:'Escalated', blocked:'Blocked'};
  log(it.title, map[v.kind], v.reason, v.level);
  it.status = map[v.kind]; it.verdict = {kind:v.kind, level:v.level, title:v.title, text:verdictText(it, v), checks:v.checks, p:v.p};
  W.pending = W.pending.filter(p => p.item !== it.id);
  if (v.kind === 'route') { addTask(it.title, v.owner.id, it, it.hours); charge(it); }
  else if (v.kind === 'draft') { addTask(`Send: ${it.title}`, principal(), it, 0, {note:'Draft ready from N.I.C.O.L.E.'}); W.pending.push({id:uid('p'), item:it.id, type:'draft', level:'L1', to:v.to}); }
  else if (v.kind === 'brief') W.pending.push({id:uid('p'), item:it.id, type:'brief', level:'L1', to:v.to, ext:v.owner.id});
  else if (v.kind === 'escalate') W.pending.push({id:uid('p'), item:it.id, type:'escalate', level:v.level, to:v.to, reason:v.reason});
  else if (v.kind === 'clarify') W.pending.push({id:uid('p'), item:it.id, type:'clarify', level:v.level, to:v.to});
  else if (v.kind === 'flag') W.pending.push({id:uid('p'), item:it.id, type:'flag', level:'L1', to:v.to});
  else if (v.kind === 'blocked') { addTask(`Deposit reminder: ${it.title}`, principal(), it, 0, {note:'Draft from N.I.C.O.L.E.'}); W.pending.push({id:uid('p'), item:it.id, type:'blocked', level:'L1', to:v.to}); }
  save();
}
function routeAfter(it, x, label) {
  const hrs = x.hours != null ? x.hours : it.hours;
  const ow = x.owner ? person(x.owner) : bestOwner(it, hrs);
  if (!ow || (!x.force && W.people.includes(ow) && ow.load + hrs > ow.cap)) { it.status = 'Queued'; log(it.title, 'Held', `${label}, but nobody with this skill has room; queued for next week`, 'L1'); return; }
  if (x.move) { const f = W.budget.find(b => b.id === x.move.from), to = W.budget.find(b => b.id === x.move.to); if (f && to) { f.amt -= x.move.amt; to.amt += x.move.amt; } }
  charge(it, x.spend != null ? x.spend : undefined);
  addTask(it.title, ow.id, it, hrs);
  it.status = 'Routed';
  log(it.title, 'Routed', `${label}: assigned to ${ow.name}${x.spend ? `, ${money(x.spend)} charged` : ''}`, 'L0');
}
function resolve(p, fn) {
  const it = item(p.item); W.pending = W.pending.filter(x => x.id !== p.id);
  if (it) fn(it); save(); render();
}

/* IRIS scan: things she notices across the CRM */
function scan() {
  const t = today(), out = [];
  W.deals.forEach(d => {
    if (d.stage === 'Invoiced - deposit due' && d.paid < d.depositDue && d.close && d.close < t) out.push({key:`dep-${d.id}`, level:'L1', title:`Deposit overdue: ${client(d.client).name}`, note:`${money(d.depositDue - d.paid)} for ${d.project}, expected ${fd(d.close)}${d.invoice ? ` (${d.invoice})` : ''}`, action:'Draft reminder', run:() => { addTask(`Send deposit reminder: ${client(d.client).name}`, principal(), null, 0, {note:'Draft from N.I.C.O.L.E.', due:addDays(t, 1)}); log(`${client(d.client).name}: ${d.project}`, 'Drafted', 'Deposit overdue; reminder drafted', 'L1'); }});
    if (d.stage === 'Proposal sent' && d.date && days(d.date, t) >= 7) out.push({key:`fu-${d.id}`, level:'L1', title:`Proposal idle ${days(d.date, t)} days: ${client(d.client).name}`, note:`${d.project}, ${money(d.value)}. The plan asks for follow-ups within a week.`, action:'Draft follow-up', run:() => { addTask(`Send follow-up: ${client(d.client).name}`, principal(), null, 0, {note:'Draft from N.I.C.O.L.E.', due:addDays(t, 1)}); d.date = t; log(`${client(d.client).name}: ${d.project}`, 'Drafted', 'Proposal idle; follow-up drafted', 'L1'); }});
  });
  const dt = new Date(), dom = dt.getDate();
  const care = W.clients.reduce((s, c) => s + careNow(c), 0);
  if (care && dom >= 21 && dom <= 28) out.push({key:`care-${dt.getFullYear()}-${dt.getMonth()}`, level:'L1', title:`Care invoices due on the 28th: ${money(care)}`, note:`${W.clients.filter(c => careNow(c)).length} clients on Site Care or App Care`, action:'Prepare invoices', run:() => { prepareCare(); }});
  W.milestones.filter(m => m.d >= t && days(t, m.d) <= 7).forEach(m => out.push({key:`ms-${m.d}`, level: days(t, m.d) <= 2 ? 'L2' : 'L1', title:`Gate in ${days(t, m.d)} days: ${m.m}`, note:`Gate: ${m.g}`}));
  W.people.filter(p => !p.external && p.load / p.cap >= 0.85).forEach(p => out.push({key:`cap-${p.id}-${t}`, level:'L1', title:`${p.name} is at ${Math.round(p.load / p.cap * 100)}% this week`, note:'IRIS will not assign more without an owner\'s approval.'}));
  if (headroom() < 0) out.push({key:`cash-${t}`, level:'L3', title:`Cash headroom is ${money(headroom())}`, note:'Spend approved outside the budget has used up the plan\'s headroom.'});
  return out.filter(s => W.dismissed[s.key] !== t);
}
function prepareCare() {
  const t = today(), d = new Date(), label = `${MON[d.getMonth()]} ${d.getFullYear()}`;
  let n = 0;
  W.clients.forEach(c => { const amt = careNow(c); if (!amt) return; if (W.deals.some(x => x.client === c.id && x.project === `Care, ${label}`)) return;
    W.deals.push({id:uid('d'), client:c.id, project:`Care, ${label}`, value:amt, stage:'Balance due', invoice:'', date:t, depositDue:0, paid:0, close:`${d.getFullYear()}-${pad(d.getMonth() + 1)}-28`, next:'Send invoice and care report', notes:(c.care || []).map(x => `${x.name} ${money(x.amt)}`).join(', ')}); n++; });
  addTask(`Send ${n} care invoices and reports for the 28th`, principal(), null, 0, {due:addDays(t, 1)});
  log(`Care invoices, ${label}`, 'Drafted', `${n} care invoices prepared as Balance due`, 'L1');
}

/* ---------- views ---------- */
const view = () => $('view');
function panel(title, body, actions) { return el('section', {class:'panel'}, el('header', null, el('h2', null, title), el('div', {class:'grow'}), actions || null), body); }
function kpi(v, l, warn) { return el('div', {class:'kpi' + (warn ? ' warn' : '')}, el('b', {class:'num'}, v), el('span', null, l)); }

function vToday() {
  const v = view(), t = today();
  const open = W.deals.filter(d => OPEN.includes(d.stage));
  const owedSum = W.deals.reduce((s, d) => s + owed(d), 0);
  const care = W.clients.reduce((s, c) => s + careNow(c), 0);
  const nm = W.milestones.filter(m => m.d >= t).sort((a, b) => a.d < b.d ? -1 : 1)[0];
  v.append(el('div', {class:'grid g-kpi'},
    kpi(money(open.reduce((s, d) => s + (d.value - d.paid), 0)), `Open pipeline, ${open.length} deals`),
    kpi(money(owedSum), 'Deposits and balances owed', owedSum > 0),
    kpi(money(care), 'Care revenue a month'),
    kpi(money(headroom()), 'Cash headroom', headroom() < 10000),
    kpi(nm ? `${days(t, nm.d)} days` : '—', nm ? `to ${nm.m.split(';')[0]}` : 'No upcoming gate')));
  const g = el('div', {class:'grid g-2', style:'margin-top:16px'});
  const left = el('div', {class:'grid'}), right = el('div', {class:'grid'});
  // decisions
  const dec = el('ul', {class:'rows'});
  const order = {L3:0, L2:1, L1:2};
  [...W.pending].sort((a, b) => order[a.level] - order[b.level]).forEach(p => dec.append(decisionRow(p)));
  if (!W.pending.length) dec.append(el('li', null, el('div', {class:'empty', style:'width:100%'}, 'Nothing waiting. IRIS only asks when a threshold is crossed.')));
  left.append(panel(`Waiting on owners${W.pending.length ? ` (${W.pending.length})` : ''}`, dec));
  // suggestions
  const sugAll = scan(), sl = el('ul', {class:'rows'});
  const sug = showAllSug ? sugAll : sugAll.slice(0, 5);
  sug.forEach(s => sl.append(el('li', null, el('span', {class:`dot ${s.level}`}), el('div', null, el('div', {class:'t'}, s.title), el('div', {class:'m'}, s.note),
    el('div', {class:'opts'}, s.run ? el('button', {class:'btn sm', onclick:() => { s.run(); W.dismissed[s.key] = t; save(); render(); toast('Done. Added to Tasks.'); }}, s.action) : null,
      el('button', {class:'btn ghost sm', onclick:() => { W.dismissed[s.key] = t; save(); render(); }}, 'Dismiss for today'))))));
  if (!sug.length) sl.append(el('li', null, el('div', {class:'empty', style:'width:100%'}, 'IRIS has nothing to flag right now.')));
  if (sugAll.length > 5) sl.append(el('li', null, el('button', {class:'btn ghost sm', onclick:() => { showAllSug = !showAllSug; render(); }}, showAllSug ? 'Show fewer' : `Show ${sugAll.length - 5} more`)));
  left.append(panel('IRIS noticed', sl, el('span', {class:'muted hide-sm', style:'font-size:12px'}, 'Rules-based scan of pipeline, billing, plan and load')));
  // quarter progress (goal-gradient: show how close the plan is to done)
  if (W.milestones.length) {
    const passed = W.milestones.filter(m => m.d < t).length, total = W.milestones.length, pct = Math.round(passed / total * 100);
    const nx = W.milestones.find(m => m.d >= t);
    right.append(panel('Quarter progress', el('div', {class:'body'}, el('div', {style:'display:flex;justify-content:space-between;gap:8px;margin-bottom:8px'}, el('strong', {class:'num'}, `${passed} of ${total} gates passed`), el('span', {class:'muted num'}, `${pct}%`)),
      el('div', {class:'bar', style:'height:10px', role:'progressbar', 'aria-valuemin':'0', 'aria-valuemax':String(total), 'aria-valuenow':String(passed), 'aria-label':'Gates passed'}, el('i', {style:`width:${Math.max(3, pct)}%`})),
      nx ? el('p', {class:'muted', style:'margin:10px 0 0'}, `Next: ${nx.m.split(';')[0]}, ${fd(nx.d)} (${days(t, nx.d)} days)`) : null)));
  }
  // tasks this week
  const tl = el('ul', {class:'rows'});
  const mine = W.tasks.filter(x => x.status === 'open' && x.due <= addDays(t, 7)).sort((a, b) => a.due < b.due ? -1 : 1).slice(0, 8);
  mine.forEach(x => tl.append(taskRow(x)));
  if (!mine.length) tl.append(el('li', null, el('div', {class:'empty', style:'width:100%'}, 'No tasks due this week.')));
  right.append(panel('Due this week', tl, el('a', {class:'btn ghost sm', href:'#tasks'}, 'All tasks')));
  // gates
  const gl = el('ul', {class:'rows'});
  W.milestones.filter(m => m.d >= t).slice(0, 4).forEach(m => gl.append(el('li', null, el('span', {class:'dot ac'}), el('div', null, el('div', {class:'t'}, m.m), el('div', {class:'m'}, `Gate: ${m.g}`)), el('div', {class:'r num'}, fd(m.d)))));
  if (!gl.children.length) gl.append(el('li', null, el('div', {class:'empty', style:'width:100%'}, 'No upcoming gates. Add them in Plan.')));
  right.append(panel('Next gates', gl));
  g.append(left, right); v.append(g);
}
function decisionRow(p) {
  const it = item(p.item); if (!it) return el('li');
  const to = person(p.to);
  const li = el('li', {class:`decide ${p.level}`}, el('span', {class:`dot ${p.level}`}));
  const box = el('div', {style:'flex:1;min-width:0'}, el('div', {class:'t'}, it.title, el('span', {class:`tag ${p.level}`}, p.level)), el('div', {class:'m'}, `For ${to.name} · ${p.reason || ({draft:'Draft ready to send', brief:'Brief ready to send', clarify:'Needs a defined deliverable', flag:'Not covered by the plan', blocked:'Waiting on a deposit'}[p.type])}`));
  const o = el('div', {class:'opts'});
  if (p.type === 'escalate') {
    (it.opts || [{k:'A', text:'Approve and proceed', route:true}, {k:'B', text:'Hold until next week', route:false}]).forEach(x => o.append(el('button', {class:'btn sm', onclick:() => resolve(p, i => { log(i.title, 'Owner decided', `${to.name} chose ${x.k}: ${x.text}`, p.level); if (x.route) routeAfter(i, x, `${to.name} chose ${x.k}`); else i.status = `Parked (${x.k})`; toast(`Option ${x.k} applied`); })}, `${x.k}. ${x.text}`)));
    box.append(o, el('div', {class:'m', style:'color:var(--accent);margin-top:4px'}, `IRIS recommends ${it.rec || 'A'}${it.why ? `: ${it.why}` : ''}`));
  } else if (p.type === 'clarify') {
    box.append(el('div', {class:'m'}, `Default: ${it.assumption || 'smallest change that meets the request'}`));
    o.append(el('button', {class:'btn sm', onclick:() => resolve(p, i => { i.clear = true; log(i.title, 'Owner decided', 'Default confirmed as the brief', p.level); routeAfter(i, {}, 'Brief confirmed'); })}, 'Use the default as the brief'));
    box.append(o);
  } else if (p.type === 'flag') {
    o.append(el('button', {class:'btn sm', onclick:() => resolve(p, i => { i.status = 'Parked'; log(i.title, 'Owner decided', 'Kept parked', 'L1'); })}, 'Keep parked'),
      el('button', {class:'btn sm', onclick:() => resolve(p, i => { log(i.title, 'Owner decided', 'Override: routed without a workstream', 'L1'); routeAfter(i, {}, 'Override'); })}, 'Route anyway'));
    box.append(o);
  } else if (p.type === 'draft' || p.type === 'brief') {
    o.append(el('button', {class:'btn sm', onclick:() => resolve(p, i => { i.status = 'Sent'; log(i.title, 'Owner decided', `${to.name} sent it`, 'L1'); W.tasks.filter(x => x.title === `Send: ${i.title}` && x.status === 'open').forEach(x => x.status = 'done'); })}, 'Mark as sent'));
    box.append(o);
  } else if (p.type === 'blocked') {
    const d = it.deal && deal(it.deal);
    if (d) o.append(el('button', {class:'btn sm', onclick:() => openPayment(d)}, 'Record deposit'));
    box.append(o);
  }
  li.append(box); return li;
}
function taskRow(x) {
  const cb = el('input', {type:'checkbox', 'aria-label':`Done: ${x.title}`, checked:x.status === 'done', onchange:() => { x.status = cb.checked ? 'done' : 'open'; const p = person(x.owner); if (cb.checked) log(x.title, 'Task done', `Completed by ${p.name}`, 'L0'); save(); render(); }});
  const late = x.status === 'open' && x.due < today();
  return el('li', null, cb, el('div', {style:'min-width:0'}, el('div', {class:'t', style:x.status === 'done' ? 'text-decoration:line-through;color:var(--ink-3)' : ''}, x.title), el('div', {class:'m'}, `${person(x.owner).name}${x.ws ? ` · ${x.ws}` : ''}${x.note ? ` · ${x.note}` : ''}`)), el('div', {class:'r num m', style:late ? 'color:var(--act)' : ''}, late ? `Late, ${fd(x.due)}` : fd(x.due)));
}

let sel = null, showAllSug = false;
function vInbox() {
  const v = view();
  const items = W.inbox;
  if (!sel || !item(sel)) sel = items[0] && items[0].id;
  const list = el('div', {class:'panel list', role:'listbox', 'aria-label':'Inbox'});
  items.forEach(i => list.append(el('button', {class:'item' + (i.status ? ' done' : ''), 'aria-current':String(i.id === sel), onclick:() => { sel = i.id; render(); }}, el('span', {class:'t'}, i.title), el('span', {class:'m'}, `${i.status || 'New'} · ${i.src || 'typed in'}`))));
  if (!items.length) list.append(el('div', {class:'empty'}, 'Inbox is empty. Press N to add an item.'));
  const det = el('div', {class:'panel detail'}); det.append(el('div', {class:'body', id:'det'}));
  v.append(el('p', {class:'muted', style:'margin:0 0 12px'}, 'Use ', el('kbd', null, 'j'), ' ', el('kbd', null, 'k'), ' to move, ', el('kbd', null, 'Enter'), ' to run IRIS, ', el('kbd', null, 'n'), ' for a new item.'), el('div', {class:'split'}, list, det));
  drawDetail();
}
function drawDetail() {
  const box = $('det'); if (!box) return; box.textContent = '';
  const it = item(sel); if (!it) { box.append(el('div', {class:'empty'}, 'Select an item.')); return; }
  const d = it.deal && deal(it.deal);
  box.append(el('div', {style:'display:flex;gap:10px;align-items:flex-start'}, el('div', {style:'flex:1'}, el('h2', {style:'font-size:18px'}, it.title), el('div', {class:'muted'}, `From ${it.src || 'typed in'}${it.ws ? ` · ${it.ws}` : ''}${d ? ` · ${client(d.client).name}` : ''}`)),
    el('button', {class:'btn primary', id:'run', onclick:() => run(it)}, it.verdict ? 'Run again' : 'Run IRIS')));
  box.append(el('div', {id:'ap'}));
  if (it.verdict) drawVerdict(it, it.verdict, false);
  else box.append(el('dl', {class:'dl', style:'margin-top:16px'}, el('dt', null, 'Deliverable'), el('dd', null, it.deliverable || '—'), el('dt', null, 'Impact / urgency'), el('dd', null, `${it.impact} / ${it.urgency}`), el('dt', null, 'Hours'), el('dd', null, it.hours), it.spend ? [el('dt', null, 'Spend'), el('dd', null, money(it.spend))] : null));
}
const R = 76, C = 100;
const arc = i => { const g = 5, a0 = (-90 + i * 72 + g / 2) * Math.PI / 180, a1 = (-90 + (i + 1) * 72 - g / 2) * Math.PI / 180; return `M${C + R * Math.cos(a0)} ${C + R * Math.sin(a0)} A${R} ${R} 0 0 1 ${C + R * Math.cos(a1)} ${C + R * Math.sin(a1)}`; };
function drawVerdict(it, vd, animate) {
  const ap = $('ap'); if (!ap) return; ap.textContent = '';
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 200 200'); s.setAttribute('class', 'aperture'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', `Five checks, priority ${vd.p} of 25`);
  for (let i = 0; i < 5; i++) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', arc(i)); p.setAttribute('class', 'seg' + (animate ? '' : ' ' + vd.checks[i].s)); p.id = 'sg' + i; s.append(p); }
  const pu = document.createElementNS(NS, 'circle'); pu.setAttribute('cx', C); pu.setAttribute('cy', C); pu.setAttribute('r', 52); pu.setAttribute('class', 'pupil'); s.append(pu);
  const sc = document.createElementNS(NS, 'text'); sc.setAttribute('x', C); sc.setAttribute('y', C + 8); sc.setAttribute('text-anchor', 'middle'); sc.setAttribute('class', 'score'); sc.textContent = vd.p; s.append(sc);
  const sl = document.createElementNS(NS, 'text'); sl.setAttribute('x', C); sl.setAttribute('y', C + 28); sl.setAttribute('text-anchor', 'middle'); sl.setAttribute('class', 'score-l'); sl.textContent = `priority, ${prioLabel(vd.p)}`; s.append(sl);
  const ul = el('ol', {class:'checks'}, CHECK_NAMES.map((n, i) => el('li', {id:'ck' + i, class:animate ? '' : vd.checks[i].s}, el('i'), el('div', null, el('b', null, n), el('span', null, animate ? 'Checking…' : vd.checks[i].note)))));
  ap.append(el('div', {class:'aperture-row'}, s, ul), el('div', {id:'vd'}));
  if (!animate) showVerdict(vd);
}
function showVerdict(vd) {
  const b = $('vd'); if (!b) return; b.textContent = '';
  const cls = vd.kind === 'escalate' ? 'esc' : ['clarify','flag','held','blocked'].includes(vd.kind) ? 'soft' : '';
  b.append(el('div', {class:'verdict ' + cls}, el('h3', null, vd.title, el('span', {class:`tag ${vd.level}`}, vd.level)), el('pre', null, vd.text),
    ['escalate','clarify','flag','draft','brief','blocked'].includes(vd.kind) ? el('p', {class:'muted', style:'margin:10px 0 0'}, 'Now on Today, under Waiting on owners.') : null));
}
let running = false;
async function run(it) {
  if (running) return; running = true;
  const v = evaluate(it);
  const vd = {kind:v.kind, level:v.level, title:v.title, text:verdictText(it, v), checks:v.checks, p:v.p};
  drawVerdict(it, vd, true);
  for (let i = 0; i < 5; i++) {
    const p = $('sg' + i); if (p) p.setAttribute('class', 'seg live');
    if (!reduce) await new Promise(r => setTimeout(r, 260));
    if (p) p.setAttribute('class', 'seg ' + v.checks[i].s);
    const li = $('ck' + i); if (li) { li.className = v.checks[i].s; li.querySelector('span').textContent = v.checks[i].note; }
  }
  apply(it, v); running = false; render();
}

function vPipeline() {
  const v = view();
  const board = el('div', {class:'board'});
  STAGES.forEach(st => {
    const ds = W.deals.filter(d => d.stage === st);
    const cards = el('div', {class:'cards'});
    ds.forEach(d => {
      const due = owed(d), over = d.stage === 'Invoiced - deposit due' && d.close && d.close < today() && due > 0;
      cards.append(el('button', {class:'card', draggable:'true', ondragstart:e => { e.dataTransfer.setData('text/plain', d.id); }, onclick:() => openDeal(d)},
        el('div', {class:'c'}, client(d.client).name), el('div', {class:'p'}, d.project),
        el('div', {class:'v num'}, el('span', null, money(d.value)), due ? el('span', {class:over ? 'warn' : ''}, `${money(due)} owed`) : el('span', null, d.next || ''))));
    });
    const col = el('section', {class:'col', 'aria-label':st, ondragover:e => { e.preventDefault(); col.classList.add('drop'); }, ondragleave:() => col.classList.remove('drop'), ondrop:e => { e.preventDefault(); col.classList.remove('drop'); moveDeal(deal(e.dataTransfer.getData('text/plain')), st); }},
      el('header', null, st, el('span', {class:'num'}, `${ds.length} · ${money(ds.reduce((s, d) => s + d.value, 0))}`)), cards);
    board.append(col);
  });
  v.append(el('div', {style:'display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap'}, el('button', {class:'btn', onclick:() => openDeal(null)}, 'New deal'), el('span', {class:'muted', style:'align-self:center'}, 'Drag a card to change its stage. On a phone, open the card and pick the stage.')), board);
}
function moveDeal(d, st) {
  if (!d || d.stage === st) return;
  if (['In build','Balance due','Paid in full'].includes(st) && d.paid < d.depositDue) {
    log(`${client(d.client).name}: ${d.project}`, 'Blocked', `Moved to ${st} refused: ${money(d.depositDue - d.paid)} deposit not recorded`, 'L1');
    save(); render(); toast('IRIS: nothing is built before a deposit. Record the deposit in Billing first.'); return false;
  }
  log(`${client(d.client).name}: ${d.project}`, 'Deal moved', `${d.stage} → ${st}`, 'L0');
  d.stage = st; d.updated = today(); save(); render(); toast(`Moved to ${st}`); return true;
}

function vClients() {
  const v = view();
  const rows = W.clients.map(c => { const ds = W.deals.filter(d => d.client === c.id); return {c, open:ds.filter(d => OPEN.includes(d.stage)).length, owed:ds.reduce((s, d) => s + owed(d), 0), care:careNow(c), value:ds.filter(d => OPEN.includes(d.stage)).reduce((s, d) => s + d.value, 0)}; }).sort((a, b) => (b.care + b.value) - (a.care + a.value));
  const tb = el('tbody');
  rows.forEach(r => tb.append(el('tr', {class:'click', tabindex:'0', onclick:() => openClient(r.c), onkeydown:e => { if (e.key === 'Enter') openClient(r.c); }}, el('td', null, el('div', {class:'t', style:'font-weight:500'}, r.c.name), el('div', {class:'muted', style:'font-size:12.5px'}, r.c.contact || '')), el('td', null, r.c.type || ''), el('td', {class:'n'}, r.open), el('td', {class:'n'}, money(r.value)), el('td', {class:'n', style:r.owed ? 'color:var(--act)' : ''}, money(r.owed)), el('td', {class:'n'}, r.care ? money(r.care) : '—'))));
  v.append(el('div', {style:'display:flex;gap:8px;margin-bottom:12px'}, el('button', {class:'btn', onclick:() => openClient(null)}, 'New client')),
    el('div', {class:'panel tbl-wrap'}, el('table', null, el('thead', null, el('tr', null, el('th', null, 'Client'), el('th', null, 'Type'), el('th', {class:'n'}, 'Open deals'), el('th', {class:'n'}, 'Open value'), el('th', {class:'n'}, 'Owed'), el('th', {class:'n'}, 'Care / month'))), tb)));
}

function vBilling() {
  const v = view();
  const due = W.deals.filter(d => owed(d) > 0).sort((a, b) => (a.close || '') < (b.close || '') ? -1 : 1);
  const tb = el('tbody');
  due.forEach(d => { const late = d.close && d.close < today(); tb.append(el('tr', null, el('td', null, client(d.client).name, el('div', {class:'muted', style:'font-size:12.5px'}, `${d.project}${d.invoice ? ` · ${d.invoice}` : ''}`)), el('td', null, d.stage === 'Balance due' ? 'Balance' : 'Deposit'), el('td', {class:'n', style:late ? 'color:var(--act)' : ''}, fd(d.close)), el('td', {class:'n'}, money(owed(d))), el('td', {class:'n'}, el('button', {class:'btn sm', onclick:() => openPayment(d)}, 'Record payment')))); });
  if (!due.length) tb.append(el('tr', null, el('td', {colspan:'5', class:'muted'}, 'Nothing owed.')));
  const care = W.clients.filter(c => careNow(c));
  const cl = el('ul', {class:'rows'});
  care.forEach(c => cl.append(el('li', null, el('span', {class:'dot ok'}), el('div', null, el('div', {class:'t'}, c.name), el('div', {class:'m'}, (c.care || []).filter(careActive).map(x => `${x.name} ${money(x.amt)}`).join(' + '))), el('div', {class:'r num'}, money(careNow(c))))));
  const upcoming = W.clients.flatMap(c => (c.care || []).filter(x => x.from && x.from > today()).map(x => ({c, x})));
  upcoming.forEach(({c, x}) => cl.append(el('li', null, el('span', {class:'dot'}), el('div', null, el('div', {class:'t'}, c.name), el('div', {class:'m'}, `${x.name} starts ${fd(x.from)}`)), el('div', {class:'r num muted'}, money(x.amt)))));
  if (!cl.children.length) cl.append(el('li', null, el('div', {class:'empty', style:'width:100%'}, 'No care plans yet.')));
  const pb = el('tbody');
  [...W.payments].sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 20).forEach(p => pb.append(el('tr', null, el('td', {class:'num'}, fd(p.date)), el('td', null, client(p.client).name), el('td', null, p.invoice || ''), el('td', null, p.method || ''), el('td', {class:'n'}, money(p.amt)))));
  if (!W.payments.length) pb.append(el('tr', null, el('td', {colspan:'5', class:'muted'}, 'No payments recorded yet.')));
  v.append(el('div', {class:'grid g-kpi'}, kpi(money(due.reduce((s, d) => s + owed(d), 0)), 'Owed now', due.length > 0), kpi(money(W.clients.reduce((s, c) => s + careNow(c), 0)), 'Care a month, due the 28th'), kpi(money(W.payments.reduce((s, p) => s + p.amt, 0)), 'Received, all time')),
    el('div', {class:'grid g-2', style:'margin-top:16px'},
      panel('Deposits and balances owed', el('div', {class:'tbl-wrap'}, el('table', null, el('thead', null, el('tr', null, el('th', null, 'Client'), el('th', null, 'For'), el('th', {class:'n'}, 'Expected'), el('th', {class:'n'}, 'Owed'), el('th'))), tb)), el('button', {class:'btn sm', onclick:exportLedger}, 'Export ledger CSV')),
      panel('Care plans', cl, el('button', {class:'btn sm', onclick:() => { prepareCare(); save(); render(); toast('Care invoices prepared'); }}, 'Prepare 28th invoices'))),
    el('div', {style:'margin-top:16px'}, panel('Payments received', el('div', {class:'tbl-wrap'}, el('table', null, el('thead', null, el('tr', null, el('th', null, 'Date'), el('th', null, 'Client'), el('th', null, 'Invoice'), el('th', null, 'Method'), el('th', {class:'n'}, 'Amount'))), pb)))));
}

function vTasks() {
  const v = view();
  const team = el('div', {class:'grid g-kpi'});
  W.people.forEach(p => { const pct = Math.round(p.load / p.cap * 100); team.append(el('div', {class:'kpi'}, el('div', {style:'display:flex;justify-content:space-between;gap:8px'}, el('strong', null, p.name), el('span', {class:'num muted'}, `${pct}%`)), el('span', null, p.role), el('div', {class:'bar' + (pct >= 85 ? ' hot' : ''), style:'margin-top:8px', role:'meter', 'aria-valuemin':'0', 'aria-valuemax':String(p.cap), 'aria-valuenow':String(p.load), 'aria-label':`${p.name} load`}, el('i', {style:`width:${Math.min(100, pct)}%`})), el('span', {class:'num'}, `${p.load}h of ${p.cap}h this week`))); });
  const open = W.tasks.filter(t => t.status === 'open').sort((a, b) => a.due < b.due ? -1 : 1), done = W.tasks.filter(t => t.status === 'done').slice(0, 10);
  const ol = el('ul', {class:'rows'}); open.forEach(t => ol.append(taskRow(t))); if (!open.length) ol.append(el('li', null, el('div', {class:'empty', style:'width:100%'}, 'No open tasks.')));
  const dl = el('ul', {class:'rows'}); done.forEach(t => dl.append(taskRow(t)));
  v.append(team, el('div', {class:'grid g-2', style:'margin-top:16px'}, panel(`Open (${open.length})`, ol, el('button', {class:'btn sm', onclick:openTask}, 'New task')), panel('Recently done', dl.children.length ? dl : el('div', {class:'empty'}, 'Nothing done yet.'))),
    el('p', {class:'muted', style:'margin-top:12px'}, 'Weekly load resets with "New week" in Settings.'));
}

function vPlan() {
  const v = view(), t = today();
  const wt = el('tbody'); W.workstreams.forEach(w => wt.append(el('tr', null, el('td', null, `${w.id} ${w.name}`, el('div', {class:'muted', style:'font-size:12.5px'}, w.scope)), el('td', null, w.weight), el('td', {class:'num'}, fd(w.finish)), el('td', null, person(w.owner).name))));
  const ml = el('ul', {class:'rows'}); W.milestones.forEach(m => ml.append(el('li', {style:m.d < t ? 'opacity:.55' : ''}, el('span', {class:'dot ' + (m.d < t ? 'ok' : 'ac')}), el('div', null, el('div', {class:'t'}, m.m), el('div', {class:'m'}, `Gate: ${m.g}`)), el('div', {class:'r num'}, fd(m.d)))));
  const bl = el('ul', {class:'rows'}); W.budget.forEach(b => { const pct = b.amt ? Math.round(b.spent / b.amt * 100) : (b.spent ? 100 : 0); bl.append(el('li', {style:'display:block'}, el('div', {style:'display:flex;justify-content:space-between;gap:8px'}, el('span', null, b.name), el('span', {class:'num muted'}, b.amt ? `${money(b.spent)} of ${money(b.amt)}` : b.spent ? `${money(b.spent)}, unbudgeted` : 'quote only')), el('div', {class:'bar' + (pct > 100 || (!b.amt && b.spent) ? ' hot' : ''), style:'margin-top:6px'}, el('i', {style:`width:${Math.min(100, pct)}%`})))); });
  v.append(el('div', {class:'grid g-kpi'}, kpi(money(headroom()), `Cash headroom (plan ${money(W.meta.headroom || 0)})`, headroom() < 0), kpi(String(W.workstreams.length), 'Workstreams'), kpi(String(W.milestones.filter(m => m.d >= t).length), 'Gates ahead')),
    el('div', {style:'margin-top:16px'}, panel('Workstreams', el('div', {class:'tbl-wrap'}, el('table', null, el('thead', null, el('tr', null, el('th', null, 'Workstream'), el('th', null, 'Weight'), el('th', null, 'Finish'), el('th', null, 'Owner'))), wt)))),
    el('div', {class:'grid g-2', style:'margin-top:16px'}, panel('Milestones and gates', ml), panel('Budget lines', bl)),
    el('p', {class:'muted', style:'margin-top:12px'}, 'IRIS checks every item against these workstreams and budget lines. Edit the plan by importing an updated workspace file in Settings.'));
}

function vLog() {
  const v = view();
  const f = el('select', {'aria-label':'Filter decisions', class:'btn', onchange:() => draw()}, el('option', {value:''}, 'All decisions'), [...new Set(W.log.map(r => r.decision))].map(d => el('option', null, d)));
  const tb = el('tbody');
  const draw = () => { tb.textContent = ''; const rows = W.log.filter(r => !f.value || r.decision === f.value);
    rows.slice(0, 300).forEach(r => { const oc = el('td');
      if (r.override) oc.append(el('span', {style:'color:var(--act)'}, r.override));
      else { const inp = el('input', {'aria-label':`Override ${r.id}`, placeholder:'New call', style:'background:var(--canvas);border:1px solid var(--hair-2);border-radius:6px;padding:4px 8px;width:140px'}); oc.append(el('form', {style:'display:flex;gap:6px', onsubmit:e => { e.preventDefault(); if (!inp.value.trim()) return; r.override = inp.value.trim().slice(0, 140); save(); draw(); }}, inp, el('button', {class:'btn sm'}, 'Override'))); }
      const d = new Date(r.at);
      tb.append(el('tr', null, el('td', {class:'num'}, r.id), el('td', {class:'num'}, `${fd(isoOf(d))} ${pad(d.getHours())}:${pad(d.getMinutes())}`), el('td', null, r.item), el('td', null, r.decision, el('span', {class:`tag ${r.level}`}, r.level)), el('td', null, r.reason), oc)); });
    if (!rows.length) tb.append(el('tr', null, el('td', {colspan:'6', class:'muted'}, 'No decisions yet.'))); };
  draw();
  v.append(el('div', {style:'display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap'}, f, el('button', {class:'btn', onclick:() => download('iris-decision-log.csv', toCSV([['ID','Time','Item','Decision','Level','Reason','Override'], ...W.log.map(r => [r.id, r.at, r.item, r.decision, r.level, r.reason, r.override])]), 'text/csv')}, 'Export CSV')),
    el('div', {class:'panel tbl-wrap'}, el('table', {style:'min-width:820px'}, el('thead', null, el('tr', null, el('th', null, 'ID'), el('th', null, 'Time'), el('th', null, 'Item'), el('th', null, 'Decision'), el('th', null, 'Reason'), el('th', null, 'Override'))), tb)));
}

function vSettings() {
  const v = view();
  const file = (accept, fn) => { const i = el('input', {type:'file', accept, class:'sr', onchange:() => { const f = i.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => fn(String(r.result)); r.readAsText(f); i.value = ''; }}); return i; };
  const ji = file('.json,application/json', txt => { try { const w = normal(JSON.parse(txt)); if (!w.deals || !w.meta) throw 0; W = w; save(); sel = null; render(); toast(`Loaded ${W.meta.name}`); } catch (e) { toast('That file is not an IRIS workspace'); } });
  const ci = file('.csv,text/csv', txt => { const n = importLedger(txt); save(); render(); toast(n ? `Imported ${n} deals from the ledger` : 'No deals found. Export the Deals sheet as CSV.'); });
  const inst = el('button', {class:'btn primary', onclick:installApp}, 'Install IRIS');
  v.append(el('div', {class:'grid g-2'},
    panel('Workspace', el('div', {class:'body'}, el('dl', {class:'dl'}, el('dt', null, 'Name'), el('dd', null, W.meta.name), el('dt', null, 'Type'), el('dd', null, W.meta.kind === 'demo' ? 'Sample data' : 'Live workspace'), el('dt', null, 'Clients'), el('dd', null, W.clients.length), el('dt', null, 'Deals'), el('dd', null, W.deals.length), el('dt', null, 'Last saved'), el('dd', null, W.meta.updated ? new Date(W.meta.updated).toLocaleString() : '—')),
      el('p', {class:'muted'}, 'Everything is stored in this browser on this device. Nothing is uploaded. Export a backup before clearing browser data or switching phones.'),
      el('div', {class:'opts'}, el('button', {class:'btn primary', onclick:() => download(`iris-${(W.meta.name || 'workspace').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${today()}.json`, JSON.stringify(W, null, 1), 'application/json')}, 'Export backup'), el('label', {class:'btn'}, 'Import workspace file', ji), el('label', {class:'btn'}, 'Import HQ ledger CSV', ci)))),
    panel('Install, theme and week', el('div', {class:'body'}, el('label', {class:'sd', style:'margin-bottom:12px'}, 'Theme', el('select', {class:'btn', 'aria-label':'Theme', onchange:e => setTheme(e.target.value)}, [['dark','Obsidian (dark)'],['light','Pearl (light)'],['auto','Match this device']].map(([v, l]) => el('option', {value:v, selected:getTheme() === v}, l)))), el('p', {class:'muted', style:'margin-top:0'}, 'Install IRIS to open it like an app, full screen and offline. On iPhone: Share, then Add to Home Screen. On Android or desktop Chrome: the Install button or the browser menu.'),
      el('div', {class:'opts'}, inst, el('button', {class:'btn', onclick:() => { W.people.forEach(p => p.load = 0); log('Team load', 'New week', 'Weekly hours reset to zero', 'L0'); save(); render(); toast('Weekly load reset'); }}, 'New week: reset load')),
      el('p', {class:'muted'}, 'Reset to the sample workspace (your data is cleared from this device):'),
      el('div', {class:'opts'}, el('button', {class:'btn', onclick:() => { if (!confirmTwice()) return; W = sampleWorkspace(); save(); sel = null; render(); toast('Sample workspace loaded'); }}, 'Load sample workspace'))))));
}
let armed = 0;
function confirmTwice() { const now = Date.now(); if (now - armed < 4000) { armed = 0; return true; } armed = now; toast('Press again within 4 seconds to confirm'); return false; }

/* ---------- import / export ---------- */
function toCSV(rows) { return rows.map(r => r.map(x => `"${String(x == null ? '' : x).replace(/"/g, '""')}"`).join(',')).join('\n'); }
function download(name, text, type) { const a = el('a', {href:URL.createObjectURL(new Blob([text], {type})), download:name}); document.body.append(a); a.click(); a.remove(); }
function parseCSV(t) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) { const c = t[i];
    if (q) { if (c === '"' && t[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; } else f += c; }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}
function importLedger(txt) {
  const rows = parseCSV(txt); const hi = rows.findIndex(r => r.map(x => x.trim().toLowerCase()).includes('client')); if (hi < 0) return 0;
  const H = rows[hi].map(x => x.trim().toLowerCase()), col = n => H.findIndex(h => h.startsWith(n));
  const ix = {client:col('client'), project:col('project'), value:col('value'), stage:col('stage'), inv:col('invoice no'), date:col('invoice / proposal'), dep:col('deposit due'), paid:col('paid to date'), close:col('expected close'), next:col('next step'), notes:col('notes')};
  const num = s => Number(String(s || '').replace(/[^0-9.-]/g, '')) || 0;
  let n = 0;
  rows.slice(hi + 1).forEach(r => { const name = (r[ix.client] || '').trim(); if (!name) return;
    let c = W.clients.find(x => x.name.toLowerCase() === name.toLowerCase()); if (!c) { c = {id:uid('c'), name, type:'Client', contact:'', care:[], notes:''}; W.clients.push(c); }
    const project = (r[ix.project] || '').trim(), stage = STAGES.includes((r[ix.stage] || '').trim()) ? r[ix.stage].trim() : 'Lead';
    let d = W.deals.find(x => x.client === c.id && x.project === project);
    const data = {client:c.id, project, value:num(r[ix.value]), stage, invoice:(r[ix.inv] || '').trim(), date:(r[ix.date] || '').trim(), depositDue:num(r[ix.dep]), paid:num(r[ix.paid]), close:(r[ix.close] || '').trim(), next:(r[ix.next] || '').trim(), notes:(r[ix.notes] || '').trim()};
    if (d) Object.assign(d, data); else W.deals.push(Object.assign({id:uid('d')}, data)); n++; });
  log('HQ ledger', 'Imported', `${n} deals imported from CSV`, 'L0');
  return n;
}
function exportLedger() {
  const rows = [['Client','Project','Value (JMD)','Stage','Invoice no.','Invoice / proposal date','Deposit due (JMD)','Paid to date (JMD)','Expected close','Next step','Notes']];
  W.deals.forEach(d => rows.push([client(d.client).name, d.project, d.value, d.stage, d.invoice, d.date, d.depositDue, d.paid, d.close, d.next, d.notes]));
  download(`iris-ledger-${today()}.csv`, toCSV(rows), 'text/csv');
}

/* ---------- drawers ---------- */
function openDrawer(title, body) { $('drawer-title').textContent = title; const b = $('drawer-body'); b.textContent = ''; b.append(body); $('drawer').classList.add('open'); $('scrim').classList.add('open'); setTimeout(() => { const f = b.querySelector('input,select,textarea,button'); if (f) f.focus(); }, 50); }
function closeDrawer() { $('drawer').classList.remove('open'); $('scrim').classList.remove('open'); }
const field = (label, input) => el('label', null, label, input);
const opt = (v, l, s) => el('option', {value:v, selected:v === s}, l || v);

function openDeal(d) {
  const isNew = !d || !!d._new; const preset = d && d._new ? d.client : null; if (isNew) d = null;
  d = d || {id:uid('d'), client:preset || (W.clients[0] || {}).id, project:'', value:0, stage:'Lead', invoice:'', date:today(), depositDue:0, paid:0, close:addDays(today(), 14), next:'', notes:''};
  const f = el('form', {class:'form'});
  const cs = el('select', {name:'client'}, W.clients.map(c => opt(c.id, c.name, d.client)));
  const st = el('select', {name:'stage'}, STAGES.map(s => opt(s, s, d.stage)));
  const inp = (n, v, t) => el('input', {name:n, value:v == null ? '' : v, type:t || 'text'});
  f.append(field('Client', cs), field('Project', inp('project', d.project)), field('Stage', st),
    el('div', {class:'two'}, field('Value (J$)', inp('value', d.value, 'number')), field('Deposit due (J$)', inp('depositDue', d.depositDue, 'number'))),
    el('div', {class:'two'}, field('Paid to date (J$)', inp('paid', d.paid, 'number')), field('Invoice no.', inp('invoice', d.invoice))),
    el('div', {class:'two'}, field('Proposal / invoice date', inp('date', d.date, 'date')), field('Expected close', inp('close', d.close, 'date'))),
    field('Next step', inp('next', d.next)), field('Notes', el('textarea', {name:'notes'}, d.notes || '')),
    el('div', {class:'opts'}, el('button', {class:'btn primary', type:'submit'}, isNew ? 'Add deal' : 'Save'), !isNew ? el('button', {class:'btn', type:'button', onclick:() => openPayment(d)}, 'Record payment') : null));
  f.onsubmit = e => { e.preventDefault(); const x = Object.fromEntries(new FormData(f));
    const newStage = x.stage; ['value','depositDue','paid'].forEach(k => x[k] = Number(x[k]) || 0);
    const prev = d.stage; Object.assign(d, x, {stage:prev});
    if (isNew) { d.stage = newStage; W.deals.push(d); log(`${client(d.client).name}: ${d.project}`, 'Deal added', `${newStage}, ${money(d.value)}`, 'L0'); save(); closeDrawer(); render(); return; }
    if (newStage !== prev && moveDeal(d, newStage) === false) { closeDrawer(); return; }
    log(`${client(d.client).name}: ${d.project}`, 'Deal updated', 'Details edited', 'L0'); save(); closeDrawer(); render(); };
  openDrawer(isNew ? 'New deal' : `${client(d.client).name}: ${d.project}`, f);
}
function openPayment(d) {
  const f = el('form', {class:'form'});
  const amt = el('input', {name:'amt', type:'number', value:owed(d) || (d.value - d.paid), required:true, min:'1'});
  f.append(el('p', {class:'muted', style:'margin:0'}, `${client(d.client).name} · ${d.project} · owed ${money(owed(d))}`), field('Amount (J$)', amt),
    el('div', {class:'two'}, field('Date received', el('input', {name:'date', type:'date', value:today()})), field('Method', el('select', {name:'method'}, ['Bank transfer','Western Union','TapTap','PayPal','Cash','Other'].map(m => opt(m))))),
    el('button', {class:'btn primary', type:'submit'}, 'Record payment'));
  f.onsubmit = e => { e.preventDefault(); const x = Object.fromEntries(new FormData(f)); const a = Number(x.amt) || 0; if (!a) return;
    W.payments.push({id:uid('p'), date:x.date, client:d.client, deal:d.id, amt:a, invoice:d.invoice, method:x.method});
    d.paid += a; let note = '';
    if (d.stage === 'Invoiced - deposit due' && d.paid >= d.depositDue) { d.stage = 'In build'; note = '; deposit complete, moved to In build'; }
    else if (d.stage === 'Balance due' && d.paid >= d.value) { d.stage = 'Paid in full'; note = '; paid in full'; }
    log(`${client(d.client).name}: ${d.project}`, 'Payment recorded', `${money(a)} by ${x.method}${note}`, 'L0');
    // unblock linked inbox items
    W.inbox.filter(i => i.deal === d.id && i.status === 'Blocked' && !blockerOf(i)).forEach(i => { W.pending = W.pending.filter(p => p.item !== i.id); routeAfter(i, {}, 'Deposit received'); });
    save(); closeDrawer(); render(); toast(`Payment recorded${note}`); };
  openDrawer('Record payment', f);
}
function openClient(c) {
  const isNew = !c; c = c || {id:uid('c'), name:'', type:'Client', contact:'', email:'', care:[], notes:''};
  const body = el('div');
  if (!isNew) {
    const ds = W.deals.filter(d => d.client === c.id), ps = W.payments.filter(p => p.client === c.id);
    body.append(el('dl', {class:'dl'}, el('dt', null, 'Care / month'), el('dd', {class:'num'}, careNow(c) ? money(careNow(c)) : '—'), el('dt', null, 'Owed'), el('dd', {class:'num'}, money(ds.reduce((s, d) => s + owed(d), 0))), el('dt', null, 'Paid, all time'), el('dd', {class:'num'}, money(ps.reduce((s, p) => s + p.amt, 0)))));
    const dl = el('ul', {class:'rows panel', style:'margin-bottom:16px'});
    ds.forEach(d => dl.append(el('li', {style:'cursor:pointer', onclick:() => openDeal(d)}, el('span', {class:'dot ' + (d.stage === 'Paid in full' ? 'ok' : owed(d) ? 'act' : 'ac')}), el('div', null, el('div', {class:'t'}, d.project), el('div', {class:'m'}, d.stage)), el('div', {class:'r num'}, money(d.value)))));
    if (ds.length) body.append(el('h3', {style:'font-size:14px;margin:0 0 8px'}, 'Deals'), dl);
  }
  const f = el('form', {class:'form'});
  const careTxt = (c.care || []).map(x => `${x.name}: ${x.amt}${x.from ? ` from ${x.from}` : ''}`).join('\n');
  f.append(field('Name', el('input', {name:'name', value:c.name, required:true})), el('div', {class:'two'}, field('Type', el('select', {name:'type'}, ['Client','Partner','Prospect','Past client'].map(t => opt(t, t, c.type)))), field('Contact person', el('input', {name:'contact', value:c.contact || ''}))),
    field('Email', el('input', {name:'email', type:'email', value:c.email || ''})),
    field('Care plans (one per line: "Site Care: 20000 from 2027-01-28")', el('textarea', {name:'care'}, careTxt)),
    field('Notes', el('textarea', {name:'notes'}, c.notes || '')),
    el('div', {class:'opts'}, el('button', {class:'btn primary', type:'submit'}, isNew ? 'Add client' : 'Save'), !isNew ? el('button', {class:'btn', type:'button', onclick:() => { closeDrawer(); setTimeout(() => openDeal({id:uid('d'), client:c.id, project:'', value:0, stage:'Lead', date:today(), depositDue:0, paid:0, close:addDays(today(), 14), _new:true}), 230); }}, 'New deal for this client') : null));
  f.onsubmit = e => { e.preventDefault(); const x = Object.fromEntries(new FormData(f));
    c.name = x.name.trim(); c.type = x.type; c.contact = x.contact; c.email = x.email; c.notes = x.notes;
    c.care = x.care.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const m = l.match(/^(.*?):\s*([\d,]+)(?:\s*from\s*(\d{4}-\d{2}-\d{2}))?/i); return m ? {name:m[1].trim(), amt:Number(m[2].replace(/,/g, '')), from:m[3] || ''} : null; }).filter(Boolean);
    if (isNew) W.clients.push(c); log(c.name, isNew ? 'Client added' : 'Client updated', 'Details edited', 'L0'); save(); closeDrawer(); render(); };
  body.append(f);
  openDrawer(isNew ? 'New client' : c.name, body);
}
function openTask() {
  const f = el('form', {class:'form'});
  f.append(field('Task', el('input', {name:'title', required:true, maxlength:'120'})), el('div', {class:'two'}, field('Owner', el('select', {name:'owner'}, W.people.map(p => opt(p.id, p.name)))), field('Due', el('input', {name:'due', type:'date', value:addDays(today(), 3)}))),
    el('div', {class:'two'}, field('Workstream', el('select', {name:'ws'}, opt('', 'None'), W.workstreams.map(w => opt(w.id, `${w.id} ${w.name}`)))), field('Hours', el('input', {name:'hours', type:'number', value:'2', min:'0'}))),
    el('button', {class:'btn primary', type:'submit'}, 'Add task'));
  f.onsubmit = e => { e.preventDefault(); const x = Object.fromEntries(new FormData(f)); addTask(x.title.trim(), x.owner, null, Number(x.hours) || 0, {due:x.due, ws:x.ws, source:'Added by hand'}); log(x.title, 'Task added', `Assigned by hand to ${person(x.owner).name}`, 'L0'); save(); closeDrawer(); render(); };
  openDrawer('New task', f);
}
function openNewItem() {
  const f = el('form', {class:'form'});
  const sel_ = (n, arr) => el('select', {name:n}, arr);
  f.append(field('What needs doing', el('input', {name:'title', required:true, maxlength:'100', placeholder:'e.g. Book the Observer banner'})),
    el('div', {class:'two'}, field('From', el('input', {name:'src', placeholder:'WhatsApp, email, client…'})), field('Workstream', sel_('ws', [opt('', 'None matches'), ...W.workstreams.map(w => opt(w.id, `${w.id} ${w.name}`))]))),
    el('div', {class:'two'}, field('Impact (1–5)', el('input', {name:'impact', type:'number', min:'1', max:'5', value:'3'})), field('Urgency (1–5)', el('input', {name:'urgency', type:'number', min:'1', max:'5', value:'3'}))),
    el('div', {class:'two'}, field('Skill', sel_('skill', [...new Set(W.people.flatMap(p => p.skills))].map(s => opt(s)))), field('Hours', el('input', {name:'hours', type:'number', min:'0', value:'4'}))),
    el('div', {class:'two'}, field('Spend (J$)', el('input', {name:'spend', type:'number', min:'0', step:'500', value:'0'})), field('Budget line', sel_('budget', [opt('', 'Not in the budget'), ...W.budget.map(b => opt(b.id, b.name))]))),
    el('div', {class:'two'}, field('Due in (days)', el('input', {name:'dueDays', type:'number', min:'0', value:'5'})), field('Linked deal', sel_('deal', [opt('', 'None'), ...W.deals.filter(d => OPEN.includes(d.stage)).map(d => opt(d.id, `${client(d.client).name}: ${d.project}`))]))),
    field('Deliverable', el('input', {name:'deliverable', placeholder:'What done looks like'})),
    el('div', {class:'checks2'}, ['clear:Deliverable is defined', 'client:Goes to a client', 'legal:Signature or legal step', 'security:Security issue'].map(s => { const [k, l] = s.split(':'); return el('label', null, el('input', {type:'checkbox', name:k, checked:k === 'clear'}), l); })),
    el('div', {class:'opts'}, el('button', {class:'btn primary', type:'submit'}, 'Add and run IRIS'), el('button', {class:'btn', type:'submit', name:'only', value:'1'}, 'Just add')));
  f.onsubmit = e => { e.preventDefault(); const x = Object.fromEntries(new FormData(f)); const num = (k, d) => { const n = parseInt(x[k], 10); return isNaN(n) ? d : n; };
    const it = {id:uid('i'), title:x.title.trim(), src:x.src || 'Typed in', ws:x.ws, impact:Math.min(5, Math.max(1, num('impact', 3))), urgency:Math.min(5, Math.max(1, num('urgency', 3))), skill:x.skill, hours:num('hours', 4), spend:num('spend', 0), budget:x.budget, planned:!!x.budget, dueDays:num('dueDays', 5), deal:x.deal, deliverable:x.deliverable || 'As described', clear:!!x.clear, client:!!x.client, legal:!!x.legal, security:!!x.security, received:today()};
    W.inbox.unshift(it); save(); closeDrawer(); sel = it.id; location.hash = '#inbox'; render();
    if (!(e.submitter && e.submitter.name === 'only')) setTimeout(() => run(it), 60); };
  openDrawer('New item for IRIS', f);
}

/* ---------- chrome, routing ---------- */
function route() { const h = (location.hash || '#today').slice(1); return ROUTES.find(r => r.id === h) ? h : 'today'; }
function renderChrome() {
  const r = route(), pend = W.pending.length, newIn = W.inbox.filter(i => !i.status).length;
  const nav = $('nav'); nav.textContent = '';
  ROUTES.forEach(x => nav.append(el('a', {href:`#${x.id}`, 'aria-current':x.id === r ? 'page' : null}, svgIcon(x.id), x.label, x.id === 'today' && pend ? el('span', {class:'count hot'}, pend) : x.id === 'inbox' && newIn ? el('span', {class:'count'}, newIn) : null)));
  const tb = $('tabbar'); tb.textContent = '';
  TAB_ROUTES.forEach(id => { const x = ROUTES.find(y => y.id === id) || {id:'more', label:'More'};
    const cur = id === 'more' ? !['today','inbox','pipeline','clients'].includes(r) : id === r;
    tb.append(el('a', {href:id === 'more' ? '#more' : `#${id}`, 'aria-current':cur ? 'page' : null, onclick:id === 'more' ? e => { e.preventDefault(); openMore(); } : null}, svgIcon(id), x.label, id === 'today' && pend ? el('span', {class:'badge'}, pend) : null)); });
  $('ws-name').textContent = W.meta.name || 'Workspace';
  $('ws-badge').textContent = W.meta.kind === 'demo' ? 'Sample data' : 'Live workspace';
  $('standdown').checked = !!W.standDown; $('sd-label').textContent = W.standDown ? 'Stood down' : 'Operating';
  document.body.classList.toggle('stood-down', !!W.standDown);
}
function openMore() {
  const l = el('ul', {class:'rows panel'});
  ROUTES.filter(x => !['today','inbox','pipeline','clients'].includes(x.id)).forEach(x => l.append(el('li', {style:'cursor:pointer', onclick:() => { closeDrawer(); location.hash = '#' + x.id; }}, svgIcon(x.id), el('div', null, el('div', {class:'t'}, x.label), el('div', {class:'m'}, x.sub)))));
  l.querySelectorAll('svg').forEach(s => { s.style.width = '18px'; s.style.height = '18px'; s.style.stroke = 'var(--ink-2)'; s.style.fill = 'none'; s.style.strokeWidth = '1.6'; s.style.marginTop = '2px'; });
  const sd = el('label', {class:'sd', style:'margin-top:16px'}, el('span', {class:'switch'}, el('input', {type:'checkbox', checked:!!W.standDown, onchange:e => setStandDown(e.target.checked)}), el('span', {class:'slider'})), 'Stand down');
  openDrawer('More', el('div', null, l, sd, el('p', null, el('a', {class:'btn', href:'https://wa.me/18764876913?text=IRIS%20feedback%3A%20', target:'_blank', rel:'noopener'}, 'Feedback on WhatsApp'))));
}
/* CEO dashboard: live data from the iCelestial Portal (staff only); shares the icelestial.com sign-in */
function loadAsset(src, css) { return new Promise((ok, bad) => { if (document.querySelector(`[data-asset="${src}"]`)) return ok(); const t = css ? Object.assign(document.createElement('link'), { rel:'stylesheet', href:src }) : Object.assign(document.createElement('script'), { src }); t.dataset.asset = src; t.onload = ok; t.onerror = bad; document.head.append(t); }); }
let ceoSb = null;
function vCeo() {
  const box = el('div', null, el('div', {class:'ceo-empty'}, 'Loading the CEO dashboard…'));
  view().append(box);
  if (!/(^|\.)icelestial\.com$/.test(location.hostname) && !/[?&]live=1/.test(location.search)) { box.textContent = ''; box.append(el('div', {class:'ceo-empty'}, 'The CEO dashboard reads live company data, so it opens at icelestial.com/iris. ', el('a', {href:'https://icelestial.com/iris/#ceo'}, 'Open it there'))); return; }
  Promise.all([loadAsset('/vendor/supabase.js'), loadAsset('/ceo.css?v=20261212d', true), loadAsset('/ceo.js?v=20261212d')]).then(() => {
    ceoSb = ceoSb || window.supabase.createClient('https://fiozgamkvcwtumanaqnh.supabase.co', 'sb_publishable_pp4hqLS7tIuA_lS20brv2g_AVaTTAZo', { auth:{ persistSession:true, autoRefreshToken:true, detectSessionInUrl:false } });
    box.textContent = ''; window.ICEL_CEO.mount(box, ceoSb);
  }).catch(() => { box.textContent = 'Could not load the dashboard. Check your connection and refresh.'; });
}
function render() {
  renderChrome();
  const r = route(), meta = ROUTES.find(x => x.id === r);
  $('title').textContent = meta.label; $('subtitle').textContent = meta.sub;
  view().textContent = '';
  ({today:vToday, ceo:vCeo, inbox:vInbox, pipeline:vPipeline, clients:vClients, billing:vBilling, tasks:vTasks, plan:vPlan, log:vLog, settings:vSettings})[r]();
}
function setStandDown(on) { W.standDown = on; log('IRIS', 'Owner decided', on ? 'IRIS, stand down: act-tier actions paused' : 'IRIS, resume: act-tier actions restored', 'L0'); save(); render(); }

window.addEventListener('hashchange', () => { closeDrawer(); render(); window.scrollTo(0, 0); });
$('standdown').addEventListener('change', e => setStandDown(e.target.checked));
$('new-item').addEventListener('click', openNewItem);
$('drawer-close').addEventListener('click', closeDrawer);
$('scrim').addEventListener('click', closeDrawer);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') return closeDrawer();
  if (e.target.closest('input,textarea,select') || $('drawer').classList.contains('open') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'n') { e.preventDefault(); openNewItem(); }
  if (route() === 'inbox') {
    const ids = W.inbox.map(i => i.id), i = ids.indexOf(sel);
    if (e.key === 'j' && i < ids.length - 1) { sel = ids[i + 1]; render(); }
    if (e.key === 'k' && i > 0) { sel = ids[i - 1]; render(); }
    if (e.key === 'Enter' && sel) { e.preventDefault(); run(item(sel)); }
  }
});

/* ---------- theme ---------- */
const getTheme = () => { try { return localStorage.getItem('iris-theme') || 'dark'; } catch (e) { return 'dark'; } };
function applyTheme(pref) {
  const t = pref === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : pref;
  document.documentElement.setAttribute('data-theme', t);
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', t === 'light' ? '#F2F1ED' : '#161616');
}
function setTheme(pref) { try { localStorage.setItem('iris-theme', pref); } catch (e) {} applyTheme(pref); }
matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (getTheme() === 'auto') applyTheme('auto'); });
applyTheme(getTheme());

/* ---------- install (PWA) ---------- */
let deferred = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('install').hidden = false; });
function installApp() { if (deferred) { deferred.prompt(); deferred.userChoice.finally(() => { deferred = null; $('install').hidden = true; }); } else toast('Use your browser menu: Install app, or Share → Add to Home Screen on iPhone'); }
$('install').addEventListener('click', installApp);
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});

render();
})();
