/* iCelestial Corporate Hierarchy, RBAC & Tiered Dashboards Prototype
   Benchmarked against ClickUp (item-level project sharing & guest isolation),
   QuickBooks Online (financial segregation of duties & immutable audit logs),
   and HubSpot (hierarchical teams, 3-scope record visibility, and reusable permission sets). */
(() => {
'use strict';

const HKEY = 'icel-hier-v2';
const ENABLE_CONTRACTOR_VIEW = false; // Built and staged; dormant until explicitly enabled
const STAGES = ['Brief', 'Design', 'Build', 'Review', 'Live'];

const TEAMS_SEED = [
  { id: 't-exec', name: 'Executive', parent_team_id: null },
  { id: 't-tech', name: 'Technology', parent_team_id: 't-exec' },
  { id: 't-ops', name: 'Operations', parent_team_id: 't-exec' },
  { id: 't-sales', name: 'Sales & Marketing', parent_team_id: 't-exec' },
  { id: 't-fin', name: 'Finance', parent_team_id: 't-exec' }
];

const PERM_SEED = {
  executive: {
    tier: 'executive', label: 'Executive', record_scope: 'Everything',
    can_view_company_cash: true, can_edit_business_plan: true,
    can_view_project_budgets: true, can_manage_team_scope: 'All tiers',
    can_delete_records: true, is_enabled: true
  },
  manager: {
    tier: 'manager', label: 'Manager', record_scope: 'Team & child teams',
    can_view_company_cash: false, can_edit_business_plan: false,
    can_view_project_budgets: true, can_manage_team_scope: 'Direct-report Employees',
    can_delete_records: false, is_enabled: true
  },
  employee: {
    tier: 'employee', label: 'Employee', record_scope: 'Assigned & owned only',
    can_view_company_cash: false, can_edit_business_plan: false,
    can_view_project_budgets: false, can_manage_team_scope: 'Directory view only',
    can_delete_records: false, is_enabled: true
  },
  contractor: {
    tier: 'contractor', label: 'Contractor', record_scope: 'Single project only',
    can_view_company_cash: false, can_edit_business_plan: false,
    can_view_project_budgets: false, can_manage_team_scope: 'None',
    can_delete_records: false, is_enabled: false
  }
};

const PROJECTS_SEED = [
  {
    id: 'p-csq', name: 'Caribbean Sports Quest', client: 'CSQ', team_id: 't-tech',
    stage: 4, value_jmd: 19812500, paid_jmd: 280800,
    payStatus: '2026 settlement due Dec 28 (J$45,000); J$50k/mo Care from Jan 28',
    checklist: [
      { id: 'c1', title: 'Cloudflare Pages & own Supabase migration verified', done: true },
      { id: 'c2', title: 'Leagues & Tournaments module handover signed', done: true },
      { id: 'c3', title: 'Wire ticketing checkout once CSQ registration clears', done: false }
    ],
    files: ['CSQ_Terms_Sheet_2027.pdf', 'CSQ_Platform_Update_Dec4.pdf']
  },
  {
    id: 'p-koc', name: 'Kings of the Cage (Website & App)', client: 'KOC Trinidad', team_id: 't-tech',
    stage: 2, value_jmd: 386300, paid_jmd: 33150,
    payStatus: 'Website deposit received; App build 1st instalment due',
    checklist: [
      { id: 'c4', title: 'WordPress.com Premium setup & social integrations', done: true },
      { id: 'c5', title: 'Mobile app 4v4 brackets & team registration flow', done: false },
      { id: 'c6', title: 'OWASP MASVS Level 1 security verification before handover', done: false }
    ],
    files: ['KOC_App_Scope_Dec8.pdf', 'KOC_Brand_Assets.zip']
  },
  {
    id: 'p-lex', name: 'LEXSTOPMEDIA.com Media Hub', client: 'LexStop Media', team_id: 't-ops',
    stage: 1, value_jmd: 85000, paid_jmd: 35000,
    payStatus: 'Social audit paid in full; Phase 1 build deposit pending',
    checklist: [
      { id: 'c7', title: 'SportGlobe & Karib Vybez Chat hub wireframe', done: true },
      { id: 'c8', title: 'Integrate Locker Room discussion module', done: false },
      { id: 'c9', title: 'Confirm domain ownership transfer in writing', done: false }
    ],
    files: ['LexStop_Media_Hub_Brief.pdf']
  },
  {
    id: 'p-fhs', name: 'Ferncourt High School Athletics Site', client: 'Ferncourt High School', team_id: 't-ops',
    stage: 0, value_jmd: 65000, paid_jmd: 0,
    payStatus: '50% deposit invoiced (J$32,500)',
    checklist: [
      { id: 'c10', title: 'Confirm signed service agreement & 50% deposit', done: false }
    ],
    files: ['Ferncourt_Proposal_Nov30.pdf']
  }
];

const MEMBERS_SEED = [
  { id: 'u-kamal', name: 'Kamal Harvey', email: 'i.celestial21@gmail.com', role: 'President & CEO', tier: 'executive', team_id: 't-exec', reports_to: null, is_active: true, invited: false, lastActive: '2 h ago', assignments: [] },
  { id: 'u-czedale', name: 'Czedale Heath', email: 'info@icelestial.com', role: 'Director of Technology', tier: 'executive', team_id: 't-tech', reports_to: 'u-kamal', is_active: true, invited: false, lastActive: 'just now', you: true, assignments: [] },
  { id: 'u-simone', name: 'Simone Grant', email: 'simone@icelestial.com', role: 'Lead Technical Manager', tier: 'manager', team_id: 't-tech', reports_to: 'u-czedale', is_active: true, invited: false, lastActive: '18 min ago', assignments: [{ project_id: 'p-csq', access_level: 'full_edit' }, { project_id: 'p-koc', access_level: 'full_edit' }] },
  { id: 'u-devon', name: 'Devon Campbell', email: 'devon@icelestial.com', role: 'Delivery & Operations Manager', tier: 'manager', team_id: 't-ops', reports_to: 'u-kamal', is_active: true, invited: false, lastActive: '1 h ago', assignments: [{ project_id: 'p-lex', access_level: 'full_edit' }, { project_id: 'p-fhs', access_level: 'full_edit' }] },
  { id: 'u-andre', name: 'Andre Thompson', email: 'andre@icelestial.com', role: 'Frontend Builder', tier: 'employee', team_id: 't-tech', reports_to: 'u-simone', is_active: true, invited: false, lastActive: '42 min ago', assignments: [{ project_id: 'p-koc', access_level: 'edit' }, { project_id: 'p-csq', access_level: 'view' }] },
  { id: 'u-brianna', name: 'Brianna Reid', email: 'brianna@icelestial.com', role: 'QA & Automation Specialist', tier: 'employee', team_id: 't-tech', reports_to: 'u-simone', is_active: true, invited: false, lastActive: '3 h ago', assignments: [{ project_id: 'p-koc', access_level: 'edit' }, { project_id: 'p-lex', access_level: 'comment' }] },
  { id: 'u-marcus', name: 'Marcus Blake', email: 'marcus@icelestial.com', role: 'Client Onboarding Coordinator', tier: 'employee', team_id: 't-ops', reports_to: 'u-devon', is_active: true, invited: true, lastActive: null, assignments: [{ project_id: 'p-lex', access_level: 'edit' }, { project_id: 'p-fhs', access_level: 'edit' }] },
  { id: 'u-troy', name: 'Troy Edwards', email: 'troy.ext@example.com', role: 'External Mobile Specialist', tier: 'contractor', team_id: null, reports_to: 'u-simone', is_active: false, invited: false, lastActive: null, assignments: [{ project_id: 'p-koc', access_level: 'edit' }] }
];

const TASKS_SEED = [
  { id: 'tk-1', title: 'Finalize KOC tournament bracket screens', project_id: 'p-koc', assigned_to: 'u-andre', assigned_by: 'u-simone', due: '2026-12-16', done: false },
  { id: 'tk-2', title: 'Run OWASP MASVS Level 1 checklist on KOC build', project_id: 'p-koc', assigned_to: 'u-brianna', assigned_by: 'u-simone', due: '2026-12-18', done: false },
  { id: 'tk-3', title: 'Verify CSQ Cloudflare DNS and SSL headers', project_id: 'p-csq', assigned_to: 'u-andre', assigned_by: 'u-simone', due: '2026-12-10', done: true },
  { id: 'tk-4', title: 'Collect LexStop Media domain transfer confirmation', project_id: 'p-lex', assigned_to: 'u-marcus', assigned_by: 'u-devon', due: '2026-12-15', done: false },
  { id: 'tk-5', title: 'Follow up Ferncourt High School 50% deposit', project_id: 'p-fhs', assigned_to: 'u-marcus', assigned_by: 'u-devon', due: '2026-12-19', done: false },
  { id: 'tk-6', title: 'Review Q4 FSC incorporation pack with attorney', project_id: null, assigned_to: 'u-czedale', assigned_by: 'u-kamal', due: '2026-12-20', done: false }
];

const REQUESTS_SEED = [
  { id: 'rq-1', code: 'REQ-108', project_id: 'p-koc', client: 'Kings of the Cage', subject: 'Add team jersey colour selector to registration form', status: 'in progress', assigned_to: 'u-andre', at: '2026-12-12' },
  { id: 'rq-2', code: 'REQ-107', project_id: 'p-lex', client: 'LexStop Media', subject: 'Connect Instagram feed to Karib Vybez Chat section', status: 'new', assigned_to: 'u-marcus', at: '2026-12-11' },
  { id: 'rq-3', code: 'REQ-106', project_id: 'p-csq', client: 'Caribbean Sports Quest', subject: 'Confirm 2027 maintenance schedule start date', status: 'new', assigned_to: 'u-simone', at: '2026-12-10' }
];

const WORKLOG_SEED = [
  { id: 'wl-1', occurred_on: '2026-12-12', client: 'iCelestial', project_id: null, title: 'Shipped unified login & CEO Realtime dashboard', area: 'Internal', status: 'done', author_id: 'u-czedale', value_jmd: null },
  { id: 'wl-2', occurred_on: '2026-12-12', client: 'KOC Trinidad', project_id: 'p-koc', title: 'Built 4v4 match card & standings view', area: 'Build', status: 'in progress', author_id: 'u-andre', value_jmd: 320000 },
  { id: 'wl-3', occurred_on: '2026-12-11', client: 'KOC Trinidad', project_id: 'p-koc', title: 'Automated mobile viewport regression checks', area: 'Build', status: 'done', author_id: 'u-brianna', value_jmd: null },
  { id: 'wl-4', occurred_on: '2026-12-11', client: 'LexStop Media', project_id: 'p-lex', title: 'Prepared Phase 1 sitemap and content checklist', area: 'Care', status: 'done', author_id: 'u-marcus', value_jmd: 50000 },
  { id: 'wl-5', occurred_on: '2026-12-10', client: 'CSQ', project_id: 'p-csq', title: 'Completed Lovable to Cloudflare & Supabase cutover review', area: 'Care', status: 'done', author_id: 'u-simone', value_jmd: 45000 }
];

const AUDIT_SEED = [
  { at: '2026-12-12 22:15', actor: 'Czedale Heath', action: 'hierarchy.init', detail: 'Initialized 4-tier RBAC schema (Contractor tier dormant).' },
  { at: '2026-12-12 17:45', actor: 'Kamal Harvey', action: 'team.update', detail: 'Assigned Simone Grant as Lead Technical Manager (Technology).' }
];

function seedHier() {
  return {
    viewTier: 'executive',
    teamMode: 'list', // 'list' | 'org'
    filterDept: 'all',
    search: '',
    workArea: 'all',
    teams: structuredClone(TEAMS_SEED),
    perms: structuredClone(PERM_SEED),
    projects: structuredClone(PROJECTS_SEED),
    members: structuredClone(MEMBERS_SEED),
    tasks: structuredClone(TASKS_SEED),
    requests: structuredClone(REQUESTS_SEED),
    workLog: structuredClone(WORKLOG_SEED),
    auditLog: structuredClone(AUDIT_SEED)
  };
}

/* On icelestial.com (live mode) the hierarchy runs on real Supabase data: it starts empty and is filled by hydrate().
   The sample data above is only used by the GitHub preview prototype. */
const LIVE_ON = !!(window.ICEL_LIVE && window.ICEL_LIVE.on);
const LV = { sb: null, uid: null, tier: null, user: null, loaded: false };
const UIKEY = 'icel-hier-ui';
function emptyHier() { let ui = {}; try { ui = JSON.parse(localStorage.getItem(UIKEY)) || {}; } catch (e) {}
  return { viewTier: ui.viewTier || 'executive', teamMode: ui.teamMode || 'list', filterDept: ui.filterDept || 'all', search: '', workArea: 'all', teams: [], perms: {}, projects: [], members: [], tasks: [], requests: [], workLog: [], auditLog: [] }; }
let H;
if (LIVE_ON) H = emptyHier();
else { try { H = JSON.parse(localStorage.getItem(HKEY)) || seedHier(); } catch (e) { H = seedHier(); } }
const saveH = () => {
  if (LIVE_ON) { try { localStorage.setItem(UIKEY, JSON.stringify({ viewTier: H.viewTier, teamMode: H.teamMode, filterDept: H.filterDept })); } catch (e) {} return; }
  try { localStorage.setItem(HKEY, JSON.stringify(H)); } catch (e) {}
};

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, ...kids) => {
  const n = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  kids.flat(9).forEach(c => { if (c != null && c !== false) n.append(c.nodeType ? c : String(c)); });
  return n;
};
const svgEl = (t, a, ...kids) => {
  const n = document.createElementNS(NS, t);
  for (const k in a || {}) n.setAttribute(k, a[k]);
  kids.flat(9).forEach(c => { if (c != null) n.append(c.nodeType ? c : document.createTextNode(String(c))); });
  return n;
};
const ico = d => {
  const s = svgEl('svg', { viewBox: '0 0 24 24', class: 'h-ico', 'aria-hidden': 'true' });
  s.innerHTML = d;
  return s;
};
const ICONS = {
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  org: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M5 16v-4h14v4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  log: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>'
};

const jmd = n => 'J$' + Math.round(Number(n) || 0).toLocaleString('en-US');
const shortJmd = n => { const a = Math.abs(Number(n) || 0); return a >= 1e6 ? (a / 1e6).toFixed(1) + 'M' : a >= 1e3 ? Math.round(a / 1e3) + 'k' : String(Math.round(a)); };
const today = () => new Date().toISOString().slice(0, 10);
const initials = name => String(name || '?').split(/\s+/).slice(0, 2).map(s => s[0] || '').join('').toUpperCase();
const teamName = id => (H.teams.find(t => t.id === id) || {}).name || 'Unassigned';
const memberById = id => H.members.find(m => m.id === id) || null;
const projectById = id => H.projects.find(p => p.id === id) || null;
const toast = m => { const t = document.getElementById('toast'); if (t) { t.textContent = m; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); } };
const modal = (title, body, opts) => window.ICEL_MODAL ? window.ICEL_MODAL(title, body, opts) : (() => {});

function activeTier() {
  if (LIVE_ON) { const real = LV.tier || 'employee'; if (real !== 'executive') return real; return ['executive', 'manager', 'employee'].includes(H.viewTier) ? H.viewTier : 'executive'; }
  if (H.viewTier === 'contractor' && !ENABLE_CONTRACTOR_VIEW) return 'executive';
  return H.viewTier || 'executive';
}

function activeActor() {
  const t = activeTier();
  if (LIVE_ON) { const me = H.members.find(m => m.id === LV.uid) || { id: LV.uid, name: 'You', role: '', tier: LV.tier, team_id: null, reports_to: null, is_active: true, assignments: [], you: true };
    return t === me.tier ? me : (H.members.find(m => m.tier === t && m.is_active) || me); }
  if (t === 'executive') return memberById('u-czedale') || H.members[0];
  if (t === 'manager') return memberById('u-simone') || H.members.find(m => m.tier === 'manager');
  if (t === 'employee') return memberById('u-andre') || H.members.find(m => m.tier === 'employee');
  return memberById('u-troy') || H.members.find(m => m.tier === 'contractor');
}

function logAudit(action, detail) {
  if (LIVE_ON) return; // the team function writes the real audit log
  const actor = activeActor();
  const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
  H.auditLog.unshift({ at: stamp, actor: actor ? actor.name : 'System', action, detail });
  saveH();
}

function isInManagerScope(member, mgr) {
  if (!mgr) return false;
  return member.id === mgr.id || member.reports_to === mgr.id || (mgr.team_id && member.team_id === mgr.team_id);
}

function stageDots(stage) {
  return el('div', { class: 'stage-dots', 'aria-label': `Stage ${stage + 1} of 5: ${STAGES[stage] || ''}` },
    [0, 1, 2, 3, 4].map(i => el('i', { class: i < stage ? 'done' : i === stage ? 'now' : '' })));
}

function tierTag(tier, active) {
  if (active === false) return el('span', { class: 'tier-tag off' }, 'Suspended');
  const cls = { executive: 'exec', manager: 'mgr', employee: 'emp', contractor: 'con' }[tier] || 'emp';
  const lab = { executive: 'Executive', manager: 'Manager', employee: 'Employee', contractor: 'Contractor' }[tier] || tier;
  return el('span', { class: 'tier-tag ' + cls }, lab);
}

function avatarNode(m) {
  const cls = !m.is_active ? 'off' : m.tier === 'executive' ? 'exec' : m.tier === 'manager' ? 'mgr' : '';
  return el('span', { class: 'avatar ' + cls, 'aria-hidden': 'true' }, initials(m.name));
}

/* ---------- Inline SVG Bar Chart (Crimson Depth & Warm Sand) ---------- */
function barChart(labels, series, opts = {}) {
  const W = 560, Hh = 200, pl = 48, pr = 10, pt = 14, pb = 26;
  const maxV = Math.max(1, ...series.flatMap(s => s.values)) * 1.15;
  const y = v => pt + (Hh - pt - pb) * (1 - v / maxV);
  const g = svgEl('svg', { viewBox: `0 0 ${W} ${Hh}`, class: 'h-svg', role: 'img', 'aria-label': opts.label || 'Chart' });
  for (let i = 0; i <= 4; i++) {
    const val = (maxV * i) / 4;
    const yy = y(val);
    g.append(svgEl('line', { x1: pl, x2: W - pr, y1: yy, y2: yy, class: 'grid-line' }),
      svgEl('text', { x: pl - 6, y: yy + 4, 'text-anchor': 'end', class: 'ax-txt' }, shortJmd(val)));
  }
  const bw = (W - pl - pr) / labels.length;
  const inner = bw * 0.68;
  const gap = (bw - inner) / 2;
  const sw = inner / series.length;
  labels.forEach((lab, i) => {
    const x0 = pl + i * bw + gap;
    series.forEach((se, k) => {
      const v = se.values[i] || 0;
      const top = y(v);
      const rect = svgEl('rect', { x: x0 + k * sw, y: top, width: Math.max(2, sw - 3), height: Math.max(1, y(0) - top), fill: se.color, rx: 3 });
      rect.append(svgEl('title', null, `${lab} · ${se.name}: ${jmd(v)}`));
      g.append(rect);
    });
    g.append(svgEl('text', { x: x0 + inner / 2, y: Hh - 8, 'text-anchor': 'middle', class: 'ax-txt' }, lab));
  });
  return g;
}

/* ---------- Executive View Switcher (Sidebar) ---------- */
function sidebarControls(onChange) {
  if (LIVE_ON && LV.tier !== 'executive') return null;
  const cur = activeTier();
  const pick = t => {
    H.viewTier = t;
    saveH();
    const target = t === 'executive' ? '#/app/ceo' : t === 'manager' ? '#/app/manage' : '#/app/work';
    if (location.hash !== '#/app/team') location.hash = target;
    if (onChange) onChange();
  };
  return el('div', { class: 'tier-switch', role: 'region', 'aria-label': 'Preview the dashboard as another role' },
    el('div', { class: 'tier-switch-head' }, el('span', null, LIVE_ON ? 'Preview as' : 'Executive view'), el('span', null, cur.toUpperCase())),
    el('div', { class: 'tier-pills', role: 'group', 'aria-label': 'Preview role dashboard' },
      [['executive', 'Exec'], ['manager', 'Manager'], ['employee', 'Staff']].map(([id, lab]) =>
        el('button', { type: 'button', class: 'tier-pill', 'aria-pressed': String(cur === id), onclick: () => pick(id) }, lab))));
}

function previewBanner(onChange) {
  const cur = activeTier();
  if (cur === 'executive') return null;
  if (LIVE_ON && LV.tier !== 'executive') return null;
  const actor = activeActor();
  const scope = cur === 'manager'
    ? `You\u2019re seeing what a manager sees (${actor.name}, ${teamName(actor.team_id)}): their team, their direct reports and ${H.perms.manager.can_view_project_budgets ? 'project budgets, but not company cash' : 'no money figures'}.`
    : `You\u2019re seeing what a team member sees (${actor.name}): only their projects and tasks, with no money figures.`;
  return el('div', { class: 'preview-bar', role: 'status' },
    el('span', { class: 'preview-bar-text' }, ico(ICONS.shield), el('span', null, el('strong', null, 'Previewing: '), scope)),
    el('button', { class: 'btn sm', type: 'button', onclick: () => { H.viewTier = 'executive'; saveH(); location.hash = '#/app/ceo'; if (onChange) onChange(); } }, 'Back to my view'));
}

/* ---------- 1. TEAM & CORPORATE HIERARCHY (#/app/team) ---------- */
function viewTeam(rerender) {
  const tier = activeTier();
  const actor = activeActor();
  const isExec = tier === 'executive';
  const isMgr = tier === 'manager';

  if (tier === 'contractor') {
    return el('div', { class: 'panel' }, el('div', { class: 'empty' }, 'Contractors do not have access to the company directory.'));
  }

  const canAdd = isExec || isMgr;
  const canEditMember = m => isExec || (isMgr && m.tier === 'employee' && m.reports_to === actor.id);

  const openMemberModal = m => {
    let close = null;
    const isNew = !m;
    const allowedTiers = isExec ? ['executive', 'manager', 'employee'] : ['employee'];
    const managers = H.members.filter(x => x.is_active && ['executive', 'manager'].includes(x.tier) && (!m || x.id !== m.id));
    const currentAssign = new Map((m && m.assignments || []).map(a => [a.project_id, a.access_level]));

    const f = el('form', {
      class: 'form',
      onsubmit: e => {
        e.preventDefault();
        const x = Object.fromEntries(new FormData(f));
        const name = (x.name || '').trim();
        const email = (x.email || '').trim().toLowerCase();
        const role = (x.role || '').trim();
        if (!name || !role || (isNew && !email)) { toast('Fill in name, email, and job title.'); return; }
        const chosenTier = isMgr ? 'employee' : (x.tier || 'employee');
        const assignments = [];
        H.projects.forEach(p => {
          const chk = f.querySelector(`input[name="proj_${p.id}"]`);
          const sel = f.querySelector(`select[name="lvl_${p.id}"]`);
          if (chk && chk.checked) assignments.push({ project_id: p.id, access_level: sel ? sel.value : 'edit' });
        });
        if (LIVE_ON) {
          const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
          teamCall(isNew ? { action: 'add', name, email, role, tier: chosenTier, team_id: x.team_id || null, reports_to: x.reports_to || null, assignments }
            : { action: 'update', user_id: m.id, name, role, tier: chosenTier, team_id: x.team_id || null, reports_to: x.reports_to || null, is_active: !!x.is_active, assignments }, rerender,
            r => isNew ? (r.invited ? `Invite sent to ${email}` : `${name} added to the team`) : 'Team member updated')
            .then(ok => { btn.disabled = false; if (ok && close) close(); });
          return;
        }

        if (isNew) {
          H.members.push({
            id: 'u-' + Date.now().toString(36), name, email, role, tier: chosenTier,
            team_id: isMgr ? actor.team_id : (x.team_id || 't-ops'),
            reports_to: isMgr ? actor.id : (x.reports_to || null),
            is_active: true, invited: true, lastActive: null, assignments
          });
          logAudit('team.add', `Added ${name} (${chosenTier}, ${role})`);
          toast(`Invite queued for ${name}`);
        } else {
          if (m.tier === 'executive' && (chosenTier !== 'executive' || !x.is_active)) {
            const activeExecs = H.members.filter(u => u.tier === 'executive' && u.is_active).length;
            if (activeExecs <= 1) { toast('At least one active Executive must remain.'); return; }
          }
          m.name = name; m.role = role; m.tier = chosenTier;
          m.team_id = isMgr ? actor.team_id : (x.team_id || null);
          m.reports_to = isMgr ? actor.id : (x.reports_to || null);
          m.is_active = !!x.is_active;
          m.assignments = assignments;
          logAudit('team.update', `Updated ${m.name}: ${m.tier}, ${m.role}, ${assignments.length} project(s)`);
          toast('Team member updated');
        }
        saveH(); if (close) close(); rerender();
      }
    },
      el('div', { class: 'two' },
        el('label', null, 'Full name', el('input', { name: 'name', required: true, value: m ? m.name : '' })),
        el('label', null, 'Email', el('input', { name: 'email', type: 'email', required: isNew, value: m ? m.email : '', disabled: !isNew }))),
      el('div', { class: 'two' },
        el('label', null, 'Job title', el('input', { name: 'role', required: true, value: m ? m.role : '', placeholder: 'e.g. Frontend Builder' })),
        el('label', null, 'Access level', el('select', { name: 'tier', disabled: isMgr },
          allowedTiers.map(t => el('option', { value: t, selected: (m ? m.tier : 'employee') === t }, t[0].toUpperCase() + t.slice(1)))))),
      el('div', { class: 'two' },
        el('label', null, 'Department / Team', el('select', { name: 'team_id', disabled: isMgr },
          H.teams.map(t => el('option', { value: t.id, selected: (m ? m.team_id : (isMgr ? actor.team_id : (LIVE_ON ? null : 't-tech'))) === t.id }, t.name)))),
        el('label', null, 'Reports to', el('select', { name: 'reports_to', disabled: isMgr },
          el('option', { value: '' }, 'None (top of hierarchy)'),
          managers.map(u => el('option', { value: u.id, selected: (m ? m.reports_to : (isMgr ? actor.id : (LIVE_ON ? LV.uid : 'u-kamal'))) === u.id }, `${u.name} (${u.role})`))))),
      el('div', null,
        el('label', { style: 'font-weight:600;display:block;margin-bottom:6px' }, 'Projects they work on'),
        el('div', { class: 'assign-list' }, H.projects.map(p =>
          el('div', { class: 'assign-row' },
            el('input', { type: 'checkbox', name: `proj_${p.id}`, checked: currentAssign.has(p.id), 'aria-label': `Assign ${p.name}` }),
            el('span', null, p.name),
            el('select', { name: `lvl_${p.id}`, 'aria-label': `Access level for ${p.name}` },
              [['full_edit', 'Can manage'], ['edit', 'Can edit'], ['comment', 'Can comment'], ['view', 'Can view']].map(([v, l]) =>
                el('option', { value: v, selected: (currentAssign.get(p.id) || 'edit') === v }, l))))))),
      !isNew ? el('label', { style: 'display:flex;gap:8px;align-items:center' },
        el('input', { type: 'checkbox', name: 'is_active', checked: m.is_active }),
        'Can sign in (untick to pause their access; their work stays on record)') : null,
      el('div', { class: 'actions' },
        !isNew && !m.you ? el('button', {
          class: 'btn ghost', type: 'button',
          onclick: () => {
            if (m.tier === 'executive' && H.members.filter(u => u.tier === 'executive' && u.is_active).length <= 1) {
              toast('Cannot remove the last active Executive.'); return;
            }
            if (LIVE_ON) { teamCall({ action: 'remove', user_id: m.id, name: m.name }, rerender, () => 'Removed from team').then(ok => { if (ok && close) close(); }); return; }
            H.members = H.members.filter(x => x.id !== m.id);
            logAudit('team.remove', `Removed ${m.name} (${m.tier})`);
            saveH(); if (close) close(); rerender(); toast('Removed from team');
          }
        }, 'Remove') : null,
        el('span', { class: 'grow' }),
        el('button', { class: 'btn primary', type: 'submit' }, isNew ? 'Add to team' : 'Save changes'))
    );
    close = modal(isNew ? 'Add a team member' : `Manage ${m.name}`, f, { wide: true });
  };

  const openAuditModal = () => {
    modal('Team change history', el('ul', { class: 'rows' }, H.auditLog.map(a =>
      el('li', null, el('span', { class: 'dot ac' }),
        el('div', null, el('div', { class: 't' }, a.detail), el('div', { class: 'm' }, `${a.actor} · ${a.action}`)),
        el('div', { class: 'r m num' }, a.at)))), { wide: true });
  };

  const q = (H.search || '').toLowerCase();
  const visibleMembers = H.members.filter(m => {
    if (m.tier === 'contractor' && !ENABLE_CONTRACTOR_VIEW) return false;
    if (!isExec && !isMgr && !m.is_active) return false;
    if (H.filterDept !== 'all' && m.team_id !== H.filterDept) return false;
    if (q && ![m.name, m.role, m.email, teamName(m.team_id)].join(' ').toLowerCase().includes(q)) return false;
    return true;
  });

  const groups = [
    { tier: 'executive', title: 'Leadership', desc: 'See the whole business: money, plan, people and every project' },
    { tier: 'manager', title: 'Managers', desc: 'Run their team: projects, client requests and handing out work' },
    { tier: 'employee', title: 'Team', desc: 'Focus on their own projects and tasks' }
  ];

  const toolbar = el('div', { class: 'hier-bar' },
    el('div', { class: 'hier-filters' },
      el('input', {
        class: 'hier-search', type: 'search', placeholder: 'Search by name, job or team', value: H.search || '',
        oninput: e => { H.search = e.target.value; saveH(); rerender(); }
      }),
      [{ id: 'all', name: 'All' }, ...H.teams].map(t =>
        el('button', {
          type: 'button', class: 'hier-chip', 'aria-pressed': String(H.filterDept === t.id),
          onclick: () => { H.filterDept = t.id; saveH(); rerender(); }
        }, t.name))),
    el('div', { class: 'dash-actions' },
      el('div', { class: 'seg-toggle', role: 'group', 'aria-label': 'Directory layout' },
        el('button', { type: 'button', 'aria-pressed': String(H.teamMode !== 'org'), onclick: () => { H.teamMode = 'list'; saveH(); rerender(); } }, ico(ICONS.list), 'List'),
        el('button', { type: 'button', 'aria-pressed': String(H.teamMode === 'org'), onclick: () => { H.teamMode = 'org'; saveH(); rerender(); } }, ico(ICONS.org), 'Org chart')),
      isExec ? el('button', { class: 'btn sm', type: 'button', onclick: openAuditModal }, ico(ICONS.log), 'Change history') : null,
      canAdd ? el('button', { class: 'btn primary sm', type: 'button', onclick: () => openMemberModal(null) }, ico(ICONS.plus), isMgr ? 'Add a team member' : 'Add a team member') : null));

  let directoryNode;
  if (H.teamMode === 'org') {
    directoryNode = el('section', { class: 'panel' },
      el('header', null, el('h2', null, 'Who reports to whom'), el('div', { class: 'grow' }), el('span', { class: 'muted', style: 'font-size:12.5px' }, 'Select someone to change their role, manager or projects')),
      el('div', { class: 'org-tree' }, groups.map(g => {
        const rows = visibleMembers.filter(m => m.tier === g.tier);
        return el('div', { class: 'org-level' },
          el('div', { class: 'org-level-title' }, `${g.title} (${rows.length})`),
          rows.length ? el('div', { class: 'org-nodes' }, rows.map(m => {
            const mgr = memberById(m.reports_to);
            const editable = canEditMember(m);
            return el('button', { type: 'button', class: 'org-node', disabled: !editable, onclick: () => editable && openMemberModal(m) },
              el('div', { class: 'org-node-top' },
                avatarNode(m),
                el('div', null,
                  el('div', { class: 'hier-name' }, m.name + (m.you ? ' (you)' : '')),
                  el('div', { class: 'hier-meta' }, m.role))),
              el('div', { class: 'org-node-foot' },
                el('span', null, `${teamName(m.team_id)} · ${mgr ? 'Reports to ' + mgr.name.split(' ')[0] : 'Top level'}`),
                tierTag(m.tier, m.is_active)));
          })) : el('div', { class: 'muted', style: 'font-size:13px' }, `No ${g.title.toLowerCase()} in this view.`));
      })));
  } else {
    directoryNode = el('div', { class: 'hier-groups' }, groups.map(g => {
      const rows = visibleMembers.filter(m => m.tier === g.tier);
      return el('section', { class: 'panel' },
        el('div', { class: 'hier-group-head' },
          el('h2', null, g.title, el('span', { class: 'tag' }, String(rows.length))),
          el('div', { class: 'hier-group-desc' }, g.desc)),
        rows.length ? el('ul', { class: 'rows' }, rows.map(m => {
          const mgr = memberById(m.reports_to);
          const editable = canEditMember(m);
          const projCount = m.tier === 'executive' ? 'All projects' : `${(m.assignments || []).length} assigned`;
          return el('li', { style: 'padding:0' },
            el('button', { class: 'hier-row-btn', type: 'button', disabled: !editable, onclick: () => editable && openMemberModal(m) },
              el('div', { class: 'hier-id' },
                avatarNode(m),
                el('div', null,
                  el('div', { class: 'hier-name' }, m.name + (m.you ? ' (you)' : ''), tierTag(m.tier, m.is_active)),
                  el('div', { class: 'hier-meta' }, [m.role, (isExec || isMgr) ? m.email : null].filter(Boolean).join(' · ')))),
              el('div', { class: 'hier-org' },
                el('span', null, teamName(m.team_id)),
                el('span', { class: 'muted', style: 'font-size:12px' }, mgr ? `Reports to ${mgr.name}` : 'Top of hierarchy')),
              el('div', { class: 'hier-right' },
                el('span', { class: 'muted num', style: 'font-size:12.5px' }, projCount),
                el('span', { class: 'due' }, !m.is_active ? 'Suspended' : m.invited ? 'Invite sent' : (m.lastActive || 'Active')))));
        })) : el('div', { class: 'empty' }, `No ${g.title.toLowerCase()} match the current filter.`));
    }));
  }

  const permPanel = isExec ? el('section', { class: 'panel' },
    el('header', null, el('h2', null, 'What each role can see'), el('div', { class: 'grow' }), el('span', { class: 'muted', style: 'font-size:12.5px' }, 'Enforced by the database, not just the screen')),
    el('div', { class: 'perm-wrap' }, el('table', { class: 'perm-tbl' },
      el('thead', null, el('tr', null, ['Role', 'Sees', 'Company money and plan', 'Project budgets', 'Manages people', 'Status'].map(h => el('th', null, h)))),
      el('tbody', null, Object.values(H.perms).map(p => el('tr', null,
        el('td', null, tierTag(p.tier, true)),
        el('td', null, p.record_scope),
        el('td', { class: p.can_view_company_cash ? 'perm-yes' : 'perm-no' }, p.can_view_company_cash ? 'Yes' : 'No'),
        el('td', { class: p.can_view_project_budgets ? 'perm-yes' : 'perm-no' }, p.can_view_project_budgets ? (p.tier === 'executive' ? 'Yes' : 'Their projects') : 'No'),
        el('td', null, p.can_manage_team_scope),
        el('td', null, p.is_enabled ? 'Active' : 'Not in use yet')))))),
    el('div', { class: 'perm-ctrl' },
      el('div', null, el('strong', { style: 'font-size:13.5px' }, 'Let managers see project budgets and payments'),
        el('div', { class: 'muted', style: 'font-size:12.5px' }, 'Turn this off to keep all money figures with executives only.')),
      el('label', { class: 'switch', 'aria-label': 'Toggle Manager project budget visibility' },
        el('input', {
          type: 'checkbox', checked: H.perms.manager.can_view_project_budgets,
          onchange: e => {
            if (LIVE_ON) { teamCall({ action: 'toggle_permission', tier: 'manager', field: 'can_view_project_budgets', value: e.target.checked }, rerender, () => `Manager budget visibility ${e.target.checked ? 'enabled' : 'disabled'}`); return; }
            H.perms.manager.can_view_project_budgets = e.target.checked;
            logAudit('permission.toggle', `Manager project budget visibility set to ${e.target.checked ? 'ON' : 'OFF'}`);
            saveH(); rerender();
            toast(`Manager budget visibility ${e.target.checked ? 'enabled' : 'disabled'}`);
          }
        }),
        el('span', { class: 'slider' }))),
    LIVE_ON ? null : el('div', { class: 'dormant-note' },
      el('span', { style: 'display:inline-flex;align-items:center;gap:7px' }, ico(ICONS.lock), 'Contractor tier & single-project workspace are staged in code and remain dormant until enabled.'),
      el('span', { class: 'tier-tag con' }, 'Dormant'))) : null;

  return el('div', { class: 'dash-stack' }, previewBanner(rerender), toolbar, directoryNode, permPanel);
}

/* ---------- 2. EXECUTIVE COMMAND DASHBOARD (#/app/ceo prototype) ---------- */
function viewExecutive(rerender) {
  const openTasks = H.tasks.filter(t => !t.done);
  const activeStaff = H.members.filter(m => m.is_active && m.tier !== 'contractor').length;
  const outstandingVal = H.projects.reduce((s, p) => s + Math.max(0, p.value_jmd - p.paid_jmd), 0);

  const cashChart = barChart(
    ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    [
      { name: 'Cash in', color: '#710014', values: [68000, 13500, 27600, 32700, 24000, 45000] },
      { name: 'Spend', color: '#B38F6F', values: [31000, 28500, 34200, 39100, 42000, 48104] }
    ],
    { label: 'Monthly cash in versus spend' }
  );

  const recurringChart = barChart(
    ['CSQ', 'KOC', 'LexStop'],
    [{ name: 'Monthly Care (Jan 2027)', color: '#710014', values: [50000, 52000, 20000] }],
    { label: 'Monthly recurring care by anchor client' }
  );

  return el('div', { class: 'dash-stack' },
    el('div', { class: 'dash-kpis' },
      el('div', { class: 'kpi' }, el('b', { class: 'num' }, 'J$210,100'), el('span', null, 'Cash in (Jun to now)'), el('span', { class: 'kpi-meta' }, 'Executives only')),
      el('div', { class: 'kpi' }, el('b', { class: 'num' }, 'J$48,104'), el('span', null, 'Spend (Jun to now)'), el('span', { class: 'kpi-meta' }, 'Executives only')),
      el('div', { class: 'kpi' }, el('b', { class: 'num' }, jmd(outstandingVal)), el('span', null, 'Outstanding project value'), el('span', { class: 'kpi-meta' }, `${H.projects.length} tracked builds`)),
      el('div', { class: 'kpi' }, el('b', { class: 'num' }, 'J$122,000'), el('span', null, 'Recurring floor from Jan'), el('span', { class: 'kpi-meta' }, 'CSQ + KOC + LexStop')),
      el('div', { class: 'kpi' }, el('b', { class: 'num' }, String(activeStaff)), el('span', null, 'Active team members'), el('span', { class: 'kpi-meta' }, 'Executives, managers and team'))),
    el('div', { class: 'dash-cols-even' },
      el('section', { class: 'panel' },
        el('header', null, el('h2', null, 'Cash in and spend (Executive only)'), el('div', { class: 'grow' }), el('span', { class: 'muted', style: 'font-size:12px' }, 'Jul to Dec 2026, J$')),
        el('div', { class: 'h-chart-wrap' },
          el('div', { class: 'h-legend' }, el('span', null, el('i', { style: 'background:#710014' }), 'Cash in'), el('span', null, el('i', { style: 'background:#B38F6F' }), 'Spend')),
          cashChart)),
      el('section', { class: 'panel' },
        el('header', null, el('h2', null, 'Q4 monthly recurring floor'), el('div', { class: 'grow' }), el('span', { class: 'muted', style: 'font-size:12px' }, 'J$122,000 / month')),
        el('div', { class: 'h-chart-wrap' },
          el('div', { class: 'h-legend' }, el('span', null, el('i', { style: 'background:#710014' }), 'Site Care & App Care (J$)')),
          recurringChart))),
    el('div', { class: 'dash-cols' },
      el('section', { class: 'panel' },
        el('header', null, el('h2', null, 'Company projects & billing'), el('div', { class: 'grow' }), el('a', { class: 'btn sm', href: '#/app/team' }, 'Manage hierarchy')),
        H.projects.map(p => el('div', { class: 'proj-item' },
          el('div', null,
            el('div', { class: 'proj-title' }, p.name, el('span', { class: 'tag' }, teamName(p.team_id))),
            el('div', { class: 'proj-sub' }, p.payStatus),
            stageDots(p.stage)),
          el('div', { class: 'r num', style: 'text-align:right' },
            el('div', { style: 'font-weight:600' }, jmd(p.value_jmd)),
            el('div', { class: 'muted', style: 'font-size:12px' }, `Paid ${jmd(p.paid_jmd)}`))))),
      el('section', { class: 'panel' },
        el('header', null, el('h2', null, `Company work log (${H.workLog.length})`)),
        el('ul', { class: 'rows' }, H.workLog.slice(0, 6).map(w => {
          const auth = memberById(w.author_id);
          return el('li', null, el('span', { class: 'dot ' + (w.status === 'done' ? 'ok' : 'L1') }),
            el('div', null, el('div', { class: 't' }, w.title), el('div', { class: 'm' }, `${w.client} · ${auth ? auth.name : 'Team'} · ${w.occurred_on}`)),
            w.value_jmd ? el('div', { class: 'r num muted', style: 'font-size:12.5px' }, jmd(w.value_jmd)) : null);
        })))),
    el('section', { class: 'panel' },
      el('header', null, el('h2', null, `Open tasks across company (${openTasks.length})`)),
      el('ul', { class: 'rows' }, openTasks.map(t => {
        const who = memberById(t.assigned_to);
        return el('li', null, el('span', { class: 'dot ac' }),
          el('div', null, el('div', { class: 't' }, t.title), el('div', { class: 'm' }, `${who ? who.name : 'Unassigned'} · ${t.project_id ? (projectById(t.project_id) || {}).name : 'Executive'}`)),
          el('div', { class: 'r m num' }, t.due || 'No due date'));
      }))));
}

/* ---------- 3. MANAGER DASHBOARD (#/app/manage) ---------- */
function viewManager(rerender) {
  const actor = activeActor();
  const showBudgets = !!H.perms.manager.can_view_project_budgets;
  const reports = H.members.filter(m => m.tier === 'employee' && m.is_active && isInManagerScope(m, actor));
  const teamProjects = H.projects.filter(p => p.team_id === actor.team_id || (actor.assignments || []).some(a => a.project_id === p.id));
  const teamProjIds = new Set(teamProjects.map(p => p.id));
  const teamTasks = H.tasks.filter(t => t.assigned_to === actor.id || reports.some(r => r.id === t.assigned_to));
  const openTeamTasks = teamTasks.filter(t => !t.done);
  const overdueTasks = openTeamTasks.filter(t => t.due && t.due < today());
  const teamReqs = H.requests.filter(r => teamProjIds.has(r.project_id));
  const teamLogs = H.workLog.filter(w => w.author_id === actor.id || reports.some(r => r.id === w.author_id));

  const openDelegateModal = () => {
    let close = null;
    const f = el('form', {
      class: 'form',
      onsubmit: e => {
        e.preventDefault();
        const x = Object.fromEntries(new FormData(f));
        if (!x.title.trim()) { toast('Enter a task title.'); return; }
        if (LIVE_ON) { liveDo(() => LV.sb.from('crm_tasks').insert({ title: x.title.trim(), project_id: x.project_id || null, assigned_to: x.assigned_to, assigned_by: LV.uid, due: x.due || null }), rerender, 'Task handed out').then(ok => { if (ok && close) close(); }); return; }
        H.tasks.unshift({
          id: 'tk-' + Date.now().toString(36), title: x.title.trim(),
          project_id: x.project_id || null, assigned_to: x.assigned_to,
          assigned_by: actor.id, due: x.due || null, done: false
        });
        saveH(); if (close) close(); rerender(); toast('Task handed out');
      }
    },
      el('label', null, 'Task', el('input', { name: 'title', required: true, placeholder: 'e.g. Review KOC mobile check-in flow' })),
      el('div', { class: 'two' },
        el('label', null, 'Assign to', el('select', { name: 'assigned_to' },
          [actor, ...reports].map(u => el('option', { value: u.id }, `${u.name} (${u.role})`)))),
        el('label', null, 'Project', el('select', { name: 'project_id' },
          el('option', { value: '' }, 'General team work'),
          teamProjects.map(p => el('option', { value: p.id }, p.name))))),
      el('label', null, 'Due date', el('input', { name: 'due', type: 'date', value: today() })),
      el('button', { class: 'btn primary', type: 'submit' }, 'Assign task'));
    close = modal('Hand out a task', f);
  };

  return el('div', { class: 'dash-stack' },
    previewBanner(rerender),
    el('div', { class: 'dash-kpis' },
      el('div', { class: 'kpi' }, el('b', { class: 'num' }, String(teamProjects.length)), el('span', null, `${teamName(actor.team_id)} projects`), el('span', { class: 'kpi-meta' }, 'Your team')),
      el('div', { class: 'kpi' }, el('b', { class: 'num' }, String(reports.length)), el('span', null, 'Direct-report employees'), el('span', { class: 'kpi-meta' }, 'Manage them on the Team page')),
      el('div', { class: 'kpi' }, el('b', { class: 'num' }, String(openTeamTasks.length)), el('span', null, 'Open team tasks'), el('span', { class: 'kpi-meta' + (overdueTasks.length ? ' alert' : '') }, overdueTasks.length ? `${overdueTasks.length} overdue` : 'All on schedule')),
      el('div', { class: 'kpi' }, el('b', { class: 'num' }, String(teamReqs.filter(r => r.status !== 'done').length)), el('span', null, 'Client requests'), el('span', { class: 'kpi-meta' }, 'Waiting on your team'))),
    el('div', { class: 'dash-cols' },
      el('section', { class: 'panel' },
        el('header', null, el('h2', null, showBudgets ? 'Team projects and budgets' : 'Team projects'),
          el('div', { class: 'grow' }),
          el('span', { class: 'muted', style: 'font-size:12px' }, showBudgets ? 'Company money stays with executives' : 'Money figures are kept with executives')),
        teamProjects.map(p => el('div', { class: 'proj-item' },
          el('div', null,
            el('div', { class: 'proj-title' }, p.name,
              el('select', {
                class: 'inline-sel', 'aria-label': `Stage for ${p.name}`,
                onchange: e => { const st = Number(e.target.value); if (LIVE_ON) return liveDo(() => LV.sb.from('projects').update({ stage: st }).eq('id', p.id), rerender, `${p.name} moved to ${STAGES[st]}`); p.stage = st; saveH(); rerender(); toast(`${p.name} moved to ${STAGES[p.stage]}`); }
              }, STAGES.map((s, idx) => el('option', { value: String(idx), selected: p.stage === idx }, s)))),
            showBudgets ? el('div', { class: 'proj-sub' }, p.payStatus) : null,
            stageDots(p.stage)),
          showBudgets ? el('div', { class: 'r num', style: 'text-align:right' },
            el('div', { style: 'font-weight:600' }, jmd(p.value_jmd)),
            el('div', { class: 'muted', style: 'font-size:12px' }, `Paid ${jmd(p.paid_jmd)}`)) : el('span', { class: 'tier-tag mgr' }, STAGES[p.stage])))),
      el('section', { class: 'panel' },
        el('header', null, el('h2', null, 'Team workload'), el('div', { class: 'grow' }), el('button', { class: 'btn primary sm', type: 'button', onclick: openDelegateModal }, ico(ICONS.plus), 'Hand out a task')),
        reports.map(r => {
          const openCount = H.tasks.filter(t => t.assigned_to === r.id && !t.done).length;
          const pct = Math.min(100, openCount * 28);
          return el('div', { class: 'load-row' },
            el('div', null, el('div', { style: 'font-weight:600;font-size:14px' }, r.name), el('div', { class: 'muted', style: 'font-size:12px' }, r.role)),
            el('div', { class: 'load-track' }, el('i', { class: pct >= 75 ? 'high' : '', style: `width:${pct}%` })),
            el('span', { class: 'num muted', style: 'text-align:right;font-size:12.5px' }, `${openCount} open`));
        }))),
    el('div', { class: 'dash-cols' },
      el('section', { class: 'panel' },
        el('header', null, el('h2', null, 'Client requests')),
        teamReqs.length ? el('ul', { class: 'rows' }, teamReqs.map(r => el('li', null,
          el('span', { class: 'dot ' + (r.status === 'done' ? 'ok' : r.status === 'new' ? 'L2' : 'ac') }),
          el('div', null, el('div', { class: 't' }, r.subject), el('div', { class: 'm' }, `${r.code} · ${r.client} · ${r.at}`)),
          el('div', { class: 'req-controls' },
            el('select', {
              class: 'inline-sel', 'aria-label': `Assign ${r.code}`,
              onchange: e => { if (LIVE_ON) return liveDo(() => LV.sb.from('project_requests').update({ assigned_to: e.target.value || null }).eq('id', r.id), rerender, `${r.code} reassigned`); r.assigned_to = e.target.value; saveH(); rerender(); toast(`${r.code} reassigned`); }
            }, [el('option', { value: '' }, 'Unassigned'), ...[actor, ...reports].map(u => el('option', { value: u.id, selected: r.assigned_to === u.id }, u.name.split(' ')[0]))]),
            el('select', {
              class: 'inline-sel', 'aria-label': `Status for ${r.code}`,
              onchange: e => { if (LIVE_ON) return liveDo(() => LV.sb.from('project_requests').update({ status: e.target.value }).eq('id', r.id), rerender, `${r.code} marked ${e.target.value.replace('_', ' ')}`); r.status = e.target.value; saveH(); rerender(); toast(`${r.code} marked ${r.status}`); }
            }, (LIVE_ON ? [['new', 'New'], ['in_progress', 'In progress'], ['done', 'Done']] : [['new', 'new'], ['in progress', 'in progress'], ['done', 'done']]).map(([st, lab]) => el('option', { value: st, selected: r.status === st }, lab))))))) : el('div', { class: 'empty' }, 'No open client requests for your team.')),
      el('section', { class: 'panel' },
        el('header', null, el('h2', null, 'Team work log')),
        el('ul', { class: 'rows' }, teamLogs.map(w => {
          const auth = memberById(w.author_id);
          return el('li', null, el('span', { class: 'dot ' + (w.status === 'done' ? 'ok' : 'L1') }),
            el('div', null, el('div', { class: 't' }, w.title), el('div', { class: 'm' }, `${w.client} · ${auth ? auth.name : 'Team'} · ${w.occurred_on}`)));
        })))));
}

/* ---------- 4. EMPLOYEE WORKSPACE (#/app/work) ---------- */
function viewEmployee(rerender) {
  const actor = activeActor();
  const assignMap = new Map((actor.assignments || []).map(a => [a.project_id, a.access_level]));
  const myProjects = H.projects.filter(p => assignMap.has(p.id));
  const myTasks = H.tasks.filter(t => t.assigned_to === actor.id);
  const myOpen = myTasks.filter(t => !t.done);
  const myLogs = H.workLog.filter(w => w.author_id === actor.id);

  const openLogModal = () => {
    let close = null;
    const f = el('form', {
      class: 'form',
      onsubmit: e => {
        e.preventDefault();
        const x = Object.fromEntries(new FormData(f));
        if (!x.title.trim()) { toast('Describe what you completed.'); return; }
        const pr = projectById(x.project_id);
        if (LIVE_ON) { liveDo(() => LV.sb.from('ceo_work_log').insert({ occurred_on: today(), client: pr ? pr.client : 'iCelestial', project_id: pr ? pr.id : null, title: x.title.trim(), area: x.area || 'Build', status: x.status || 'done', source: 'manual' }), rerender, 'Work logged').then(ok => { if (ok && close) close(); }); return; }
        H.workLog.unshift({
          id: 'wl-' + Date.now().toString(36), occurred_on: today(),
          client: pr ? pr.client : 'iCelestial', project_id: pr ? pr.id : null,
          title: x.title.trim(), area: x.area || 'Build', status: x.status || 'done',
          author_id: actor.id, value_jmd: null
        });
        saveH(); if (close) close(); rerender(); toast('Work logged');
      }
    },
      el('label', null, 'Project', el('select', { name: 'project_id' }, el('option', { value: '' }, 'iCelestial (internal)'), myProjects.map(p => el('option', { value: p.id }, p.name)))),
      el('label', null, 'What did you complete?', el('input', { name: 'title', required: true, placeholder: 'e.g. Implemented bracket standings grid' })),
      el('div', { class: 'two' },
        el('label', null, 'Area', el('select', { name: 'area' }, ['Build', 'Care', 'Content', 'Internal'].map(a => el('option', null, a)))),
        el('label', null, 'Status', el('select', { name: 'status' }, ['done', 'in progress'].map(s => el('option', null, s))))),
      el('button', { class: 'btn primary', type: 'submit' }, 'Log work'));
    close = modal('Log my work', f);
  };

  return el('div', { class: 'dash-stack' },
    previewBanner(rerender),
    el('div', { class: 'dash-kpis' },
      el('div', { class: 'kpi' }, el('b', { class: 'num' }, String(myOpen.length)), el('span', null, 'My open tasks'), el('span', { class: 'kpi-meta' }, `${myTasks.length - myOpen.length} completed`)),
      el('div', { class: 'kpi' }, el('b', { class: 'num' }, String(myProjects.length)), el('span', null, 'Assigned projects'), el('span', { class: 'kpi-meta' }, 'Projects you work on')),
      el('div', { class: 'kpi' }, el('b', { class: 'num' }, String(myLogs.length)), el('span', null, 'Work items logged'), el('span', { class: 'kpi-meta' }, 'Logged by you'))),
    el('div', { class: 'dash-cols' },
      el('section', { class: 'panel' },
        el('header', null, el('h2', null, 'My tasks'), el('div', { class: 'grow' }), el('button', { class: 'btn primary sm', type: 'button', onclick: openLogModal }, ico(ICONS.plus), 'Log my work')),
        myTasks.length ? el('ul', { class: 'rows' }, myTasks.map(t => el('li', null,
          el('input', {
            type: 'checkbox', checked: t.done, 'aria-label': `Mark ${t.title} done`,
            onchange: () => { if (LIVE_ON) return liveDo(() => LV.sb.from('crm_tasks').update({ done: !t.done }).eq('id', t.id), rerender, t.done ? 'Reopened' : 'Done'); t.done = !t.done; saveH(); rerender(); }
          }),
          el('div', null,
            el('div', { class: 't', style: t.done ? 'text-decoration:line-through;color:var(--ink-3)' : '' }, t.title),
            el('div', { class: 'm' }, `${t.project_id ? (projectById(t.project_id) || {}).name : 'General'} · Assigned by ${(memberById(t.assigned_by) || {}).name || 'Manager'}`)),
          el('div', { class: 'r m num' }, t.due || '')))) : el('div', { class: 'empty' }, 'No tasks assigned right now.')),
      el('section', { class: 'panel' },
        el('header', null, el('h2', null, 'My projects'), el('div', { class: 'grow' }), el('span', { class: 'muted', style: 'font-size:12px' }, 'Money figures stay with executives')),
        myProjects.length ? myProjects.map(p => {
          const lvl = assignMap.get(p.id) || 'view';
          const canCheck = lvl === 'full_edit' || lvl === 'edit';
          return el('div', { class: 'emp-proj' },
            el('div', { class: 'proj-title' }, p.name, el('span', { class: 'tier-tag ' + (canCheck ? 'mgr' : 'emp') }, ({ full_edit:'Can manage', edit:'Can edit', comment:'Can comment', view:'Can view' })[lvl] || 'Can view')),
            stageDots(p.stage),
            el('div', null, p.checklist.map(c =>
              el('label', { class: 'check' + (c.done ? ' done' : ''), style: `padding:4px 0;cursor:${canCheck ? 'pointer' : 'default'}` },
                el('input', {
                  type: 'checkbox', class: 'sr', checked: c.done, disabled: !canCheck,
                  onchange: () => { if (LIVE_ON) return liveDo(() => LV.sb.from('checklist_items').update({ done: !c.done }).eq('id', c.id), rerender, c.done ? 'Unticked' : 'Ticked off'); c.done = !c.done; saveH(); rerender(); }
                }),
                el('i', null, c.done ? '✓' : ''), el('span', { class: 't' }, c.title)))),
            p.files && p.files.length ? el('div', { class: 'emp-files' }, p.files.map(fn => el('span', { class: 'file-pill' }, ico(ICONS.file), fn))) : null);
        }) : el('div', { class: 'empty' }, 'No projects assigned to you yet.'))),
    el('section', { class: 'panel' },
      el('header', null, el('h2', null, 'My work log')),
      myLogs.length ? el('ul', { class: 'rows' }, myLogs.map(w =>
        el('li', null, el('span', { class: 'dot ' + (w.status === 'done' ? 'ok' : 'L1') }),
          el('div', null, el('div', { class: 't' }, w.title), el('div', { class: 'm' }, `${w.client} · ${w.area} · ${w.occurred_on}`))))) : el('div', { class: 'empty' }, 'Nothing logged yet.')));
}

/* ---------- 5. DORMANT CONTRACTOR WORKSPACE (#/app/contractor) ---------- */
function viewContractor() {
  if (!ENABLE_CONTRACTOR_VIEW) {
    return el('section', { class: 'panel' },
      el('header', null, el('h2', null, 'Contractor workspace')),
      el('div', { class: 'empty' }, 'The Contractor tier is built in code and currently dormant.'));
  }
  const actor = activeActor();
  const assign = (actor.assignments || [])[0];
  const pr = assign ? projectById(assign.project_id) : null;
  if (!pr) return el('div', { class: 'empty' }, 'No single project assigned.');
  return el('div', { class: 'dash-stack' },
    el('section', { class: 'panel' },
      el('header', null, el('h2', null, pr.name), el('div', { class: 'grow' }), el('span', { class: 'tier-tag con' }, 'Contractor · Single project')),
      el('div', { class: 'body' }, stageDots(pr.stage),
        el('p', { class: 'muted', style: 'margin:10px 0 0' }, 'Scoped exclusively to this deliverable. Company directory and billing are inaccessible.'))));
}

function resetHier() { if (LIVE_ON) return; H = seedHier(); saveH(); }

/* ---------- Live data layer ---------- */
const SCOPE_TXT = { everything: 'The whole business', team_only: 'Their team', owned_only: 'Their own work', project_only: 'One project' };
const MANAGE_TXT = { all: 'Everyone', direct_reports: 'Their direct reports', none: 'No one' };
const agoTxt = iso => { const m = Math.round((Date.now() - new Date(iso)) / 6e4); return m < 2 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
async function hydrate(sb, user, tier) {
  if (!LIVE_ON) return;
  Object.assign(LV, { sb, uid: user.id, tier: tier || 'employee', user });
  const safe = p => Promise.resolve(p).then(r => (r && !r.error ? r.data || [] : [])).catch(() => []);
  const [T, projects, tasks, reqs, logs, pays] = await Promise.all([
    sb.functions.invoke('team', { body: { action: 'list' } }).then(r => r.data || {}).catch(() => ({})),
    safe(sb.from('projects').select('id,name,stage,owner_id,site_url,care_monthly_jmd').order('created_at', { ascending: false })),
    safe(sb.from('crm_tasks').select('id,title,project_id,assigned_to,assigned_by,due,done').is('org_id', null).not('assigned_to', 'is', null).order('created_at', { ascending: false }).limit(300)),
    safe(sb.from('project_requests').select('id,code,project_id,subject,status,assigned_to,created_at').order('created_at', { ascending: false }).limit(100)),
    safe(sb.from('ceo_work_log').select('id,occurred_on,client,project_id,title,area,status,author_id,value_jmd').order('occurred_on', { ascending: false }).limit(200)),
    safe(sb.from('payments').select('project_id,amount_jmd,amount_paid_jmd,status,due_date'))]);
  const ids = projects.map(p => p.id);
  const checks = ids.length ? await safe(sb.from('checklist_items').select('id,project_id,title,done,position').in('project_id', ids).order('position')) : [];
  const members = (T.members || []).map(m => ({ id: m.user_id, name: m.name || m.email || 'Team member', email: m.email || '', role: m.role || 'Team member', tier: m.tier, team_id: m.team_id, reports_to: m.reports_to, is_active: m.is_active,
    invited: m.invited, lastActive: m.last_sign_in_at ? agoTxt(m.last_sign_in_at) : null, you: m.you, assignments: m.assignments || [] }));
  const perms = {}; (T.permission_sets || []).forEach(p => { perms[p.tier] = { ...p, record_scope: SCOPE_TXT[p.record_scope] || p.record_scope, can_manage_team_scope: MANAGE_TXT[p.can_manage_team_scope] || p.can_manage_team_scope }; });
  if (!perms.manager) perms.manager = { tier: 'manager', can_view_project_budgets: false };
  const projList = projects.map(p => {
    const pp = pays.filter(x => x.project_id === p.id), value = pp.reduce((a, x) => a + Number(x.amount_jmd || 0), 0), paid = pp.reduce((a, x) => a + Number(x.amount_paid_jmd || 0), 0);
    const next = pp.filter(x => x.status === 'due' || x.status === 'overdue').sort((a, b) => String(a.due_date).localeCompare(String(b.due_date)))[0];
    const firstAssignee = members.find(m => m.assignments.some(a => a.project_id === p.id));
    return { id: p.id, name: p.name, client: p.name, team_id: firstAssignee ? firstAssignee.team_id : null, stage: Number(p.stage) || 0, value_jmd: value, paid_jmd: paid,
      payStatus: next ? `${jmd(Number(next.amount_jmd) - Number(next.amount_paid_jmd || 0))} due ${next.due_date || ''}`.trim() : pp.length ? 'Nothing due right now' : 'No invoices yet',
      checklist: checks.filter(c => c.project_id === p.id).map(c => ({ id: c.id, title: c.title, done: c.done })), files: [] };
  });
  const pname = id => (projList.find(p => p.id === id) || {}).name;
  const ui = emptyHier();
  H = { ...ui, viewTier: LV.tier === 'executive' ? ui.viewTier : LV.tier, teams: T.teams || [], perms, members, projects: projList,
    tasks: tasks.map(t => ({ id: t.id, title: t.title, project_id: t.project_id, assigned_to: t.assigned_to, assigned_by: t.assigned_by, due: t.due, done: t.done })),
    requests: reqs.map(r => ({ id: r.id, code: r.code || 'REQ', project_id: r.project_id, client: pname(r.project_id) || 'Client', subject: r.subject, status: r.status, assigned_to: r.assigned_to, at: String(r.created_at).slice(0, 10) })),
    workLog: logs.map(w => ({ ...w, client: w.client || 'iCelestial' })),
    auditLog: (T.audit || []).map(a => ({ at: String(a.at).slice(0, 16).replace('T', ' '), actor: a.actor_name || 'Team', action: a.action, detail: a.summary || a.action })) };
  LV.loaded = true;
}
async function liveDo(fn, rerender, ok) {
  const r = await fn();
  if (r && r.error) { toast(r.error.code === '42501' ? 'Your role can’t change this.' : (r.error.message || 'Something went wrong. Try again.')); return false; }
  await hydrate(LV.sb, LV.user, LV.tier); if (rerender) rerender(); if (ok) toast(ok); return true;
}
async function teamCall(body, rerender, okMsg) {
  const { data, error } = await LV.sb.functions.invoke('team', { body });
  let r = data; if (!r && error) { try { r = await error.context.json(); } catch (e) { r = { error: 'Something went wrong. Try again.' }; } }
  if (!r || r.error) { toast((r && r.error) || 'Something went wrong. Try again.'); return false; }
  await hydrate(LV.sb, LV.user, LV.tier); if (rerender) rerender(); toast(okMsg ? okMsg(r) : 'Saved'); return true;
}


window.ICEL_HIER = {
  ENABLE_CONTRACTOR_VIEW,
  activeTier,
  sidebarControls,
  viewTeam,
  viewExecutive,
  viewManager,
  viewEmployee,
  viewContractor,
  reset: resetHier,
  hydrate,
  live: () => LIVE_ON
};
})();
