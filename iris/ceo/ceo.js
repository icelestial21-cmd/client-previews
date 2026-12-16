/* iCelestial CEO dashboard: six months of work, charts and the rolling business plan.
   Staff only (Supabase RLS: is_admin). Mounted in the account dashboard at icelestial.com/#/app/ceo. Live: refreshes on any change (Supabase Realtime).
   window.ICEL_CEO.mount(container, supabaseClient) */
(() => {
'use strict';
const PAL = ['#710014', '#B38F6F', '#6E6A64', '#D9566A', '#3E3A36', '#C9C3B8'];
const AREAS = ['Build', 'Care', 'Sales', 'Strategy', 'Content', 'Internal'];
const STAGES = ['Lead', 'Proposal sent', 'Invoiced - deposit due', 'Deposit paid', 'In delivery', 'Paid in full', 'Lost'];
const STATUSES = ['done', 'in progress', 'sent', 'won', 'lost', 'paused'];
const MONTHS = 7; // June 2026 to now, rolling
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const el = (t, a, ...k) => { const n = document.createElement(t); if (a) for (const x in a) { const v = a[x]; if (v == null || v === false) continue; if (x === 'class') n.className = v; else if (x.startsWith('on')) n.addEventListener(x.slice(2), v); else n.setAttribute(x, v === true ? '' : v); } k.flat(9).forEach(c => { if (c != null && c !== false) n.append(c.nodeType ? c : String(c)); }); return n; };
const NS = 'http://www.w3.org/2000/svg';
const s = (t, a, ...k) => { const n = document.createElementNS(NS, t); for (const x in a || {}) n.setAttribute(x, a[x]); k.flat(9).forEach(c => c != null && n.append(c.nodeType ? c : document.createTextNode(String(c)))); return n; };
const jmd = n => 'J$' + Math.round(Number(n) || 0).toLocaleString('en-US');
const short = n => { n = Number(n) || 0; const a = Math.abs(n); return (n < 0 ? '−' : '') + (a >= 1e6 ? (a / 1e6).toFixed(a >= 1e7 ? 0 : 1) + 'M' : a >= 1e3 ? Math.round(a / 1e3) + 'k' : String(Math.round(a))); };
const ym = d => String(d).slice(0, 7);
const cj = n => { n = Number(n) || 0; const a = Math.abs(n); if (a < 1e6) return jmd(n); const v = (a / 1e6).toFixed(a >= 1e7 ? 1 : 2).replace(/\.?0+$/, ''); return (n < 0 ? '−' : '') + 'J$' + v + 'M'; };
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const monLabel = k => MON[+k.slice(5, 7) - 1] + (k.slice(5, 7) === '01' ? ' ' + k.slice(2, 4) : '');
const today = () => new Date().toISOString().slice(0, 10);
function lastMonths(n, from) { const d = new Date(from || Date.now()); const out = []; for (let i = n - 1; i >= 0; i--) { const x = new Date(d.getFullYear(), d.getMonth() - i, 1); out.push(x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0')); } return out; }
function nextMonths(n) { const d = new Date(); const out = []; for (let i = 0; i < n; i++) { const x = new Date(d.getFullYear(), d.getMonth() + i, 1); out.push(x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0')); } return out; }

/* ---------- Charts (plain SVG, theme-aware text) ---------- */
function legend(series) { return el('div', { class: 'ceo-legend' }, series.map((x, i) => el('span', null, el('i', { style: `background:${x.color || PAL[i]}` }), x.name))); }
function bars(labels, series, opt = {}) {
  const W = 640, H = opt.h || 240, pl = 48, pr = 8, pt = 12, pb = 28, stacked = !!opt.stacked;
  const tot = labels.map((_, i) => stacked ? series.reduce((a, x) => a + Math.max(0, x.values[i] || 0), 0) : Math.max(...series.map(x => x.values[i] || 0)));
  const minV = Math.min(0, ...series.flatMap(x => x.values.map(v => v || 0)));
  let maxV = Math.max(1, ...tot) * 1.1; if (opt.int) maxV = Math.max(4, Math.ceil(Math.max(1, ...tot) / 4) * 4); const span = maxV - minV;
  const y = v => pt + (H - pt - pb) * (1 - (v - minV) / span);
  const g = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'ceo-chart', role: 'img', 'aria-label': opt.label || 'Chart' });
  for (let t = 0; t <= 4; t++) { const v = minV + span * t / 4; g.append(s('line', { x1: pl, x2: W - pr, y1: y(v), y2: y(v), class: 'grid' }), s('text', { x: pl - 6, y: y(v) + 4, 'text-anchor': 'end', class: 'ax' }, opt.int ? String(Math.round(v)) : short(v))); }
  if (minV < 0) g.append(s('line', { x1: pl, x2: W - pr, y1: y(0), y2: y(0), class: 'zero' }));
  const bw = (W - pl - pr) / labels.length, inner = bw * 0.7, gap = (bw - inner) / 2;
  labels.forEach((lab, i) => {
    const x0 = pl + i * bw + gap;
    if (stacked) { let acc = 0; series.forEach((se, k) => { const v = Math.max(0, se.values[i] || 0); if (!v) return; const r = s('rect', { x: x0, y: y(acc + v), width: inner, height: Math.max(0, y(acc) - y(acc + v)), fill: se.color || PAL[k], rx: 2 }); r.append(s('title', null, `${lab} · ${se.name}: ${opt.fmt ? opt.fmt(v) : v}`)); g.append(r); acc += v; }); if (opt.totals) g.append(s('text', { x: x0 + inner / 2, y: y(acc) - 4, 'text-anchor': 'middle', class: 'val' }, opt.fmt ? opt.fmt(acc) : acc)); }
    else { const w = inner / series.length; series.forEach((se, k) => { const v = se.values[i] || 0; const top = y(Math.max(v, 0)), bot = y(Math.min(v, 0)); const r = s('rect', { x: x0 + k * w, y: top, width: Math.max(1, w - 2), height: Math.max(0, bot - top), fill: se.color || PAL[k], rx: 2 }); r.append(s('title', null, `${lab} · ${se.name}: ${opt.fmt ? opt.fmt(v) : v}`)); g.append(r); }); }
    g.append(s('text', { x: x0 + inner / 2, y: H - 8, 'text-anchor': 'middle', class: 'ax' }, lab));
  });
  return g;
}
function hbars(rows, opt = {}) {
  const W = 640, rh = 38, H = rows.length * rh + 8, pl = 150, pr = 80;
  const max = Math.max(1, ...rows.map(r => r.value));
  const g = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'ceo-chart', role: 'img', 'aria-label': opt.label || 'Chart' });
  rows.forEach((r, i) => { const y = 4 + i * rh, w = (W - pl - pr) * r.value / max;
    g.append(s('text', { x: pl - 10, y: y + 23, 'text-anchor': 'end', class: 'lab' }, r.label), s('rect', { x: pl, y: y + 8, width: Math.max(3, w), height: rh - 16, fill: r.color || PAL[0], rx: 4 }), s('text', { x: pl + w + 8, y: y + 23, class: 'val' }, opt.fmt ? opt.fmt(r.value) : r.value)); });
  return g;
}
const TIP = l => window.ICEL_TIP ? window.ICEL_TIP(l) : null;
const panel = (title, sub, ...body) => el('section', { class: 'panel ceo-panel' }, el('header', null, el('div', null, el('h2', null, title, TIP(title)), sub ? el('div', { class: 'ceo-sub' }, sub) : null)), el('div', { class: 'body' }, body));

/* ---------- Mount ---------- */
function mount(root, sb, opts) {
  opts = opts || {}; const extra = opts.extra || [];
  const st = { tab: opts.tab || 'overview', data: null, plan: null, editing: false, filter: { area: 'all', q: '' } };
  const toast = m => { const t = document.getElementById('toast'); if (t) { t.textContent = m; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); } };
  const nice = e => { const c = e && e.code; if (c === '23514' || c === '23502') return 'Fill in every field marked as needed, then try again.'; if (c === '42501') return 'Your sign-in has expired. Sign in again, then retry.'; return (e && e.message) || 'Something went wrong. Try again.'; };
  const pop = (title, body) => window.ICEL_MODAL ? window.ICEL_MODAL(title, body) : (root.prepend(body), () => body.remove());
  async function load() {
    const since = lastMonths(MONTHS)[0] + '-01';
    const q = (p) => p.then(r => { if (r.error) throw r.error; return r.data; });
    const [pay, fin, reqs, work, pipe, plan, quotes, cash, contacts, tasks] = await Promise.all([
      q(sb.from('payments').select('title,status,amount_jmd,amount_paid_jmd,due_date,paid_at,kind')),
      q(sb.from('finance_lines').select('kind,amount_jmd,entry_date').gte('entry_date', since)),
      q(sb.from('project_requests').select('status,created_at').gte('created_at', since)),
      q(sb.from('ceo_work_log').select('*').order('occurred_on', { ascending: false })),
      q(sb.from('ceo_pipeline').select('*').order('expected_close', { ascending: true, nullsFirst: false })),
      q(sb.from('ceo_plan').select('doc,updated_at').eq('id', 'main').maybeSingle()),
      q(sb.from('build_quotes').select('created_at,quote_low_jmd,status').gte('created_at', since)),
      q(sb.from('ceo_cash').select('*').order('occurred_on', { ascending: false })),
      q(sb.from('crm_contacts').select('*').eq('owner_id', st.uid).order('name')),
      q(sb.from('crm_tasks').select('*').eq('owner_id', st.uid).order('due', { ascending: true, nullsFirst: false }))]);
    const stats = await sb.rpc('ceo_platform_stats', { p_months: MONTHS }).then(r => r.error ? null : r.data, () => null);
    // The AI rep check can take a few seconds on a cold start, so it never holds up the dashboard.
    if (st.repReady == null && !st.repAsked) { st.repAsked = true; sb.functions.invoke('iris-rep', { body: { status: true } }).then(r => { const v = r.data && typeof r.data.ready === 'boolean' ? r.data.ready : null; if (v != null) { st.repReady = v; if (root.isConnected && st.tab === 'overview' && st.data) { const y = window.scrollY; render(); window.scrollTo(0, y); } } }, () => {}); }
    st.data = { pay, fin, reqs, work, pipe, quotes, cash, contacts, tasks, stats }; st.loadedAt = new Date(); st.plan = plan ? plan.doc : null; st.planAt = plan ? plan.updated_at : null;
  }
  async function start() {
    root.textContent = ''; root.append(el('div', { class: 'ceo-empty' }, 'Loading your numbers…'));
    const { data: { session } } = await sb.auth.getSession();
    if (!session) return signIn();
    st.uid = session.user.id;
    let loadErr = null; const loading = load().catch(e => { loadErr = e; });
    const { data: staff } = await sb.rpc('is_admin');
    if (!staff) { root.textContent = ''; root.append(el('div', { class: 'ceo-empty' }, el('b', null, 'Staff only. '), `Signed in as ${session.user.email}, which is not on the staff list.`, el('div', { style: 'margin-top:12px' }, el('button', { class: 'btn', onclick: async () => { await sb.auth.signOut(); start(); } }, 'Use another account')))); return; }
    await loading; if (loadErr) { root.textContent = ''; root.append(el('div', { class: 'ceo-empty' }, 'Could not load: ' + (loadErr.message || loadErr))); return; }
    st.email = session.user.email; render(); live();
  }
  /* Live: any change to these tables (from this screen, another device, the portal or a teammate) reloads the numbers and redraws. */
  function live() {
    if (window.__icelCeoCh) { try { sb.removeChannel(window.__icelCeoCh); } catch (e) {} }
    let t = null;
    const refresh = async () => {
      if (!root.isConnected) { try { sb.removeChannel(ch); } catch (e) {} document.removeEventListener('visibilitychange', vis); return; }
      const busy = document.querySelector('.modal-wrap') || st.editing || (document.activeElement && root.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
      if (busy) { clearTimeout(t); t = setTimeout(refresh, 2000); return; }
      try { await load(); const y = window.scrollY; render(); window.scrollTo(0, y); } catch (e) {}
    };
    const soon = () => { clearTimeout(t); t = setTimeout(refresh, 500); };
    const ch = sb.channel('ceo-live-' + Math.random().toString(36).slice(2));
    ['ceo_work_log', 'ceo_pipeline', 'ceo_plan', 'ceo_cash', 'payments', 'finance_lines', 'crm_contacts', 'crm_tasks', 'project_requests', 'build_quotes', 'organizations', 'clip_jobs'].forEach(tb => ch.on('postgres_changes', { event: '*', schema: 'public', table: tb }, soon));
    ch.subscribe(status => { st.live = status === 'SUBSCRIBED'; const w = root.querySelector('.ceo-live'); if (w) w.replaceWith(liveTag()); });
    window.__icelCeoCh = ch;
    const vis = () => { if (document.visibilityState === 'visible') soon(); };
    document.addEventListener('visibilitychange', vis);
  }
  const liveTag = () => el('span', { class: 'ceo-live' + (st.live ? ' on' : ''), title: st.live ? 'Charts update by themselves when anything changes' : 'Connecting…' }, st.live ? 'Live' : 'Connecting', st.loadedAt ? ' · updated ' + st.loadedAt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '');
  const after = async (msg) => { await load(); render(); if (msg) toast(msg); };
  function signIn() {
    root.textContent = '';
    if (/(^|\.)icelestial\.com$/.test(location.hostname) || /workers\.dev$/.test(location.hostname)) {
      // One login for everything: use the main icelestial.com sign-in, then come straight back here.
      try { sessionStorage.setItem('icel-next', location.pathname + location.hash); } catch (e) {}
      root.append(el('div', { class: 'card ceo-signin', style: 'padding:24px;max-width:460px' }, el('h2', null, 'Sign in to open the CEO dashboard'), el('p', { class: 'ceo-sub' }, 'Use your usual iCelestial login. You come straight back here.'), el('a', { class: 'btn primary', href: '/#/login' }, 'Sign in')));
      return;
    }
    const f = el('form', { class: 'form ceo-signin', onsubmit: async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(f)); const b = f.querySelector('button'); b.disabled = true; const { error } = await sb.auth.signInWithPassword({ email: x.email.trim(), password: x.pw }); b.disabled = false; if (error) { toast(error.message === 'Invalid login credentials' ? 'That email and password do not match.' : error.message); return; } start(); } },
      el('h2', null, 'Sign in to the CEO dashboard'), el('p', { class: 'ceo-sub' }, 'Use your iCelestial staff login (i.celestial21@gmail.com).'),
      el('label', null, 'Email', el('input', { name: 'email', type: 'email', required: true, autocomplete: 'email' })), el('label', null, 'Password', el('input', { name: 'pw', type: 'password', required: true, autocomplete: 'current-password' })),
      el('button', { class: 'btn primary', type: 'submit', style: 'min-height:48px' }, 'Sign in'));
    root.append(f);
  }
  function render() {
    root.textContent = '';
    const tabs = [['overview', 'Overview'], ['work', 'Work log'], ...extra.map(x => [x.id, x.label]), ['pipeline', 'Pipeline'], ['contacts', 'Contacts'], ['tasks', 'Tasks'], ['plan', 'Business plan']];
    root.append(el('div', { class: 'ceo-head' }, el('div', { class: 'ceo-tabs', role: 'tablist', 'aria-label': 'CEO dashboard sections' }, tabs.map(([k, l]) => el('button', { type: 'button', role: 'tab', 'aria-selected': String(st.tab === k), onclick: () => { st.tab = k; st.editing = false; render(); } }, l))), el('span', { class: 'ceo-who' }, liveTag(), el('span', { class: 'ceo-email' }, st.email))));
    const ex = extra.find(x => x.id === st.tab); root.append(ex ? ex.render() : (({ overview, work: workLog, pipeline, contacts: contactsView, tasks: tasksView, plan: planView })[st.tab] || overview)());
  }

  /* Overview */
  function overview() {
    const D = st.data, months = lastMonths(MONTHS);
    const cashBy = dir => months.map(m => D.cash.filter(c => c.direction === dir && ym(c.occurred_on) === m).reduce((a, c) => a + Number(c.amount_jmd || 0), 0));
    const cIn = cashBy('in'), cOut = cashBy('out');
    const inBy = months.map(m => D.pay.filter(p => p.paid_at && ym(p.paid_at) === m).reduce((a, p) => a + Number(p.amount_paid_jmd || p.amount_jmd || 0), 0) + D.pay.filter(p => !p.paid_at && Number(p.amount_paid_jmd) > 0 && p.due_date && ym(p.due_date) === m && p.status !== 'paid').reduce((a, p) => a + Number(p.amount_paid_jmd), 0));
    const outBy = months.map(m => D.fin.filter(f => (f.kind === 'expense' || f.kind === 'monthly_cost') && ym(f.entry_date) === m).reduce((a, f) => a + Number(f.amount_jmd || 0), 0) + cOut[months.indexOf(m)]);
    inBy.forEach((v, i) => { inBy[i] = v + cIn[i]; });
    const open = D.pipe.filter(p => !['Paid in full', 'Lost'].includes(p.stage));
    const openVal = open.reduce((a, p) => a + Number(p.value_jmd || 0), 0);
    const ahead = nextMonths(12), owed = D.pay.filter(p => p.status === 'due' || p.status === 'overdue');
    const billed = D.pipe.filter(p => ['Invoiced - deposit due', 'Deposit paid', 'In delivery'].includes(p.stage) && Number(p.value_jmd || 0) > Number(p.paid_jmd || 0));
    const inMonth = (d, m) => d && (ym(d) === m || (m === ahead[0] && ym(d) < m));
    const recv = ahead.map(m => owed.filter(p => inMonth(p.due_date, m)).reduce((a, p) => a + Number(p.amount_jmd) - Number(p.amount_paid_jmd || 0), 0)
      + billed.filter(p => inMonth(p.expected_close || today(), m)).reduce((a, p) => a + Number(p.value_jmd) - Number(p.paid_jmd || 0), 0));
    const openTasks = D.tasks.filter(t => !t.done), late = openTasks.filter(t => t.due && t.due < today());
    const plan = st.plan || {}, cash = (plan.horizons || []).find(h => h.key === 'now')?.cash;
    const tin = inBy.reduce((a, b) => a + b, 0), tout = outBy.reduce((a, b) => a + b, 0);
    const due30 = owed.filter(p => p.due_date && p.due_date <= addDays(30)).reduce((a, p) => a + Number(p.amount_jmd) - Number(p.amount_paid_jmd || 0), 0);
    const kpis = el('div', { class: 'ceo-strip' },
      kpi(cj(tin), `Cash in, ${monLabel(months[0])} to now`, `${jmd(inBy[inBy.length - 1])} this month`, jmd(tin)),
      kpi(cj(tout), `Spend, ${monLabel(months[0])} to now`, `${jmd(outBy[outBy.length - 1])} this month`, jmd(tout)),
      kpi(cj(tin - tout), 'Net cash flow', `${monLabel(months[0])} to now`, jmd(tin - tout), tin - tout < 0 ? 'neg' : 'pos'),
      kpi(cj(openVal), 'Open pipeline', (() => { const o = window.ICEL_OFFICE && window.ICEL_OFFICE.org(), t = o && Number(o.sales_target); return t ? `${open.length} deals · ${(openVal / t).toFixed(1)}× your ${cj(t)} monthly target` : `${open.length} deals in progress · set a target in Sales`; })(), jmd(openVal)),
      kpi(cj(due30), 'Due in the next 30 days', `${cj(recv.reduce((a, b) => a + b, 0))} over 12 months`, jmd(due30)),
      kpi(cash ? cj(cash.in[0]) : '—', 'Recurring a month from January', 'From the plan', cash ? jmd(cash.in[0]) : null));
    const byStage = STAGES.filter(sg => sg !== 'Lost').map((sg, i) => ({ label: sg.replace(' - deposit due', ''), value: D.pipe.filter(p => p.stage === sg).reduce((a, p) => a + Number(p.value_jmd || 0), 0), color: PAL[i % PAL.length] })).filter(r => r.value > 0);
    const workBy = AREAS.map((a, i) => ({ name: a, color: PAL[i], values: months.map(m => D.work.filter(w => w.area === a && ym(w.occurred_on) === m).length) }));
    const rp = plan.revenuePath;
    const grid = el('div', { class: 'ceo-grid' },
      panel('Money in and out', `${monLabel(months[0])} to now, J$`, legend([{ name: 'In' }, { name: 'Out', color: PAL[1] }]), bars(months.map(monLabel), [{ name: 'In', values: inBy }, { name: 'Out', values: outBy, color: PAL[1] }], { fmt: jmd, label: 'Money in and out by month' })),
      panel('Pipeline by stage', 'Value of deals, J$', hbars(byStage, { fmt: v => 'J$' + short(v), label: 'Pipeline value by stage' })),
      panel('Work delivered', 'Items logged per month, by area', legend(workBy), bars(months.map(monLabel), workBy, { stacked: true, totals: true, int: true, label: 'Work items per month' })),
      panel('Money due to you', 'Unpaid invoices and billed deals by due month, J$ (overdue rolls into this month)', bars(ahead.map(monLabel), [{ name: 'Due', values: recv }], { fmt: jmd, label: 'Receivables by month' })),
      cash ? panel('Q4 cash plan', 'January to March 2027, J$', legend([{ name: 'In' }, { name: 'Out', color: PAL[1] }, { name: 'Net', color: PAL[2] }]), bars(cash.months.map(m => m.slice(0, 3)), [{ name: 'In', values: cash.in }, { name: 'Out', values: cash.out, color: PAL[1] }, { name: 'Net', values: cash.in.map((v, i) => v - (cash.out[i] || 0)), color: PAL[2] }], { fmt: jmd, label: 'Q4 cash plan' }), el('p', { class: 'ceo-note' }, cash.note)) : null,
      rp ? panel('Path to J$100M', 'Revenue by line, J$ millions; staff count under each year', legend(rp.lines), bars(rp.years.map((y, i) => `${y.replace('FY ', '')} · ${rp.staff[i]} staff`), rp.lines, { stacked: true, totals: true, fmt: v => (Math.round(v * 10) / 10) + 'M', label: 'Revenue path to J$100 million' })) : null);
    const recent = el('ul', { class: 'rows' }, D.work.slice(0, 6).map(w => el('li', null, el('span', { class: 'dot ' + (w.status === 'done' || w.status === 'won' ? 'ok' : 'L1') }), el('div', null, el('div', { class: 't' }, w.title), el('div', { class: 'm' }, `${w.client} · ${w.area} · ${w.occurred_on}`)), w.value_jmd ? el('div', { class: 'r num' }, jmd(w.value_jmd)) : null)));
    const sec = (t, sub) => el('div', { class: 'ceo-sec' }, el('h2', null, t), sub ? el('p', null, sub) : null);
    return el('div', null, briefing({ inBy, owed, late, openTasks }),
      sec('Money and pipeline', 'Cash, deals and what clients owe iCelestial'), kpis, grid,
      platform(months), sec('Work', 'What the team delivered'), panel('Latest work', null, recent, el('button', { class: 'btn sm', style: 'margin-top:10px', onclick: () => { st.tab = 'work'; render(); } }, 'Open the work log')));
  }
  /* Today: the one place that says what needs you */
  function briefing({ inBy, owed, late, openTasks }) {
    const D = st.data, P = D.stats || {}, d0 = today(), wk = addDays(7), now = new Date();
    const overdue = owed.filter(p => p.due_date && p.due_date < d0), soon = owed.filter(p => p.due_date && p.due_date >= d0 && p.due_date <= wk);
    const left = p => Number(p.amount_jmd) - Number(p.amount_paid_jmd || 0), tot = a => a.reduce((x, p) => x + left(p), 0);
    const stale = D.pipe.filter(p => !['Paid in full', 'Lost'].includes(p.stage) && p.expected_close && p.expected_close < d0);
    const newReq = (D.reqs || []).filter(r => r.status === 'new').length;
    const items = [];
    if (overdue.length) items.push({ lv: 'hot', t: `${overdue.length} payment${overdue.length > 1 ? 's' : ''} overdue`, m: 'Chase these first', v: cj(tot(overdue)), go: 'pipeline' });
    if (soon.length) items.push({ lv: 'soon', t: `${soon.length} payment${soon.length > 1 ? 's' : ''} due this week`, m: soon.slice(0, 2).map(p => p.title).join(' · '), v: cj(tot(soon)), go: 'pipeline' });
    if (late.length) items.push({ lv: 'hot', t: `${late.length} task${late.length > 1 ? 's' : ''} overdue`, m: late.slice(0, 2).map(t => t.title).join(' · '), go: 'tasks' });
    if (newReq) items.push({ lv: 'soon', t: `${newReq} new client request${newReq > 1 ? 's' : ''}`, m: 'Waiting for someone to pick them up', go: 'ops' });
    if (stale.length) items.push({ lv: 'soon', t: `${stale.length} deal${stale.length > 1 ? 's' : ''} past the close date`, m: stale.slice(0, 2).map(p => p.client).join(' · '), v: cj(stale.reduce((a, p) => a + Number(p.value_jmd || 0), 0)), go: 'pipeline' });
    if (P.trial_ending) items.push({ lv: 'soon', t: `${P.trial_ending} IRIS trial${P.trial_ending > 1 ? 's' : ''} ending in 3 days`, m: 'A good moment to offer a paid plan' });
    if (st.repReady === false) items.push({ lv: 'info', t: 'AI reps are switched off', m: 'Add ANTHROPIC_API_KEY in Supabase secrets' });
    const hour = now.getHours(), hi = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const thisMo = inBy[inBy.length - 1], lastMo = inBy[inBy.length - 2] || 0;
    const urgent = items.filter(i => i.lv === 'hot').length;
    const go = tab => () => { st.tab = tab; render(); window.scrollTo(0, 0); };
    return el('section', { class: 'ceo-brief' },
      el('div', { class: 'ceo-today' },
        el('div', { class: 'ceo-date' }, `${WD[now.getDay()]} ${now.getDate()} ${MONL[now.getMonth()]}`),
        el('h2', null, `${hi}.`),
        el('p', { class: 'ceo-lead' }, el('b', null, jmd(thisMo)), ` came in this month${lastMo ? `, ${thisMo >= lastMo ? 'up' : 'down'} from ${jmd(lastMo)} last month` : ''}. `,
          items.length ? `${items.length} thing${items.length > 1 ? 's' : ''} need${items.length > 1 ? '' : 's'} you${urgent ? `, ${urgent} urgent` : ''}.` : 'Nothing needs you right now.'),
        el('dl', { class: 'ceo-today-stats' },
          el('div', null, el('dt', null, 'Due this week'), el('dd', { class: 'num' }, cj(tot(soon)))),
          el('div', null, el('dt', null, 'Overdue'), el('dd', { class: 'num' + (overdue.length ? ' hot' : '') }, cj(tot(overdue)))),
          el('div', null, el('dt', null, 'Open tasks'), el('dd', { class: 'num' }, String(openTasks.length)))),
        el('div', { class: 'ceo-today-acts' }, el('button', { class: 'btn primary', type: 'button', onclick: () => taskForm(null) }, 'New task'), el('button', { class: 'btn', type: 'button', onclick: () => moneyForm(null) }, 'Record money in or out'))),
      el('div', { class: 'ceo-attn' }, el('h3', null, 'Needs you', el('span', null, String(items.length))),
        items.length ? el('ul', null, items.slice(0, st.allAttn ? 99 : 5).map(i => el('li', { class: i.lv }, i.go ? el('button', { type: 'button', onclick: go(i.go) }, el('span', { class: 'mk', 'aria-hidden': 'true' }), el('span', { class: 'tx' }, el('b', null, i.t), i.m ? el('small', null, i.m) : null), i.v ? el('span', { class: 'v num' }, i.v) : null)
          : el('div', { class: 'row' }, el('span', { class: 'mk', 'aria-hidden': 'true' }), el('span', { class: 'tx' }, el('b', null, i.t), i.m ? el('small', null, i.m) : null))))) : el('p', { class: 'ceo-clear' }, 'All clear. Payments, tasks and requests are up to date.'),
        items.length > 5 ? el('button', { class: 'ceo-more', type: 'button', onclick: () => { st.allAttn = !st.allAttn; render(); } }, st.allAttn ? 'Show fewer' : `Show ${items.length - 5} more`) : null));
  }
  /* Platform: IRIS workspaces, clients, orders, team and what's live */
  function platform(months) {
    const P = st.data.stats, D = st.data;
    if (!P) return el('div', { class: 'ceo-empty' }, 'Platform numbers are for executives.');
    const get = (o, m) => Number((o || {})[m] || 0), sum = o => Object.values(o || {}).reduce((a, b) => a + Number(b || 0), 0);
    const tiers = P.staff_by_tier || {}, staffN = sum(tiers);
    const repMo = get(P.rep_by_month, months[months.length - 1]);
    const k = el('div', { class: 'ceo-strip' },
      kpi(String(P.workspaces), 'IRIS workspaces', P.workspaces ? `${P.members} people signed in to them` : 'None set up yet'),
      kpi(String(P.trialing), 'On free trial', P.trial_ending ? `${P.trial_ending} ending in 3 days` : 'None ending this week'),
      kpi(String(P.orders_open), 'Service orders open', `${sum(P.orders_by_month)} since ${monLabel(months[0])}`),
      kpi(String(P.req_open), 'Client requests open', 'New or in progress'),
      kpi(String(P.accounts), 'Accounts', `${P.paid_subs} on a paid plan`),
      kpi(String(repMo), 'AI rep messages', st.repReady === false ? 'Reps are off: add the API key' : 'This month'));
    const lab = months.map(monLabel);
    const REQ = [['new', 'New', PAL[0]], ['in_progress', 'In progress', PAL[3]], ['done', 'Done', PAL[1]]];
    const reqSeries = REQ.map(([key, name, color]) => ({ name, color, values: months.map(m => get((P.req_by_month || {})[m], key)) }));
    const ind = { media: 'Media', sports: 'Sports', tourism: 'Tourism', technology: 'Technology', trades: 'Trades and services' };
    const indRows = Object.entries(P.ws_by_industry || {}).map(([k2, v], i) => ({ label: ind[k2] || k2, value: Number(v), color: PAL[i % PAL.length] })).sort((a, b) => b.value - a.value);
    const dashRows = Object.entries(P.dashboards || {}).map(([k2, v], i) => ({ label: k2 === 'hr' ? 'HR' : k2[0].toUpperCase() + k2.slice(1), value: Number(v), color: PAL[i % PAL.length] })).sort((a, b) => b.value - a.value);
    const tierRows = [['executive', 'Executives'], ['manager', 'Managers'], ['employee', 'Employees'], ['contractor', 'Contractors']].map(([k2, l], i) => ({ label: l, value: Number(tiers[k2] || 0), color: PAL[i] })).filter(r => r.value);
    const none = t => el('div', { class: 'ceo-empty sm' }, t);
    const grid = el('div', { class: 'ceo-grid' },
      panel('Client request status', 'Requests from client workspaces each month', legend(reqSeries), bars(lab, reqSeries, { stacked: true, totals: true, int: true, label: 'Client requests by status per month' })),
      panel('New accounts', 'Logins and IRIS workspaces created each month', legend([{ name: 'Accounts' }, { name: 'IRIS workspaces', color: PAL[1] }]), bars(lab, [{ name: 'Accounts', values: months.map(m => get(P.accounts_by_month, m)) }, { name: 'IRIS workspaces', values: months.map(m => get(P.ws_by_month, m)), color: PAL[1] }], { int: true, label: 'New accounts and workspaces per month' })),
      panel('Quotes and audits', 'From the website each month', legend([{ name: 'Website quotes' }, { name: 'Quick Scans', color: PAL[1] }, { name: 'Service orders', color: PAL[2] }]), bars(lab, [{ name: 'Website quotes', values: months.map(m => get(P.quotes_by_month, m)) }, { name: 'Quick Scans', values: months.map(m => get(P.audits_by_month, m)), color: PAL[1] }, { name: 'Service orders', values: months.map(m => get(P.orders_by_month, m)), color: PAL[2] }], { int: true, label: 'Quotes, audits and orders per month' })),
      panel('AI rep messages', 'Answers given by the dashboard assistants each month', bars(lab, [{ name: 'Messages', values: months.map(m => get(P.rep_by_month, m)) }], { int: true, label: 'AI rep messages per month' })),
      panel('Workspaces by industry', 'Which kinds of companies use IRIS', indRows.length ? hbars(indRows, { label: 'Workspaces by industry' }) : none('No customer workspaces yet. They appear here as companies finish onboarding.')),
      panel('Dashboards in use', 'How many workspaces switched on each dashboard', dashRows.length ? hbars(dashRows, { label: 'Dashboards in use' }) : none('Nothing yet.')),
      panel('Team', `${staffN} on the iCelestial team`, tierRows.length ? hbars(tierRows, { label: 'Team by access level' }) : none('No team members yet.'), el('button', { class: 'btn sm', style: 'margin-top:10px', onclick: () => { location.hash = '#/app/team'; } }, 'Open the team page')));
    const clipsEver = sum(P.clips), clipsDone = Number((P.clips || {}).done || 0);
    const LIVE = [
      ['Website, Services store and sign-up', 'ok', 'Live on icelestial.com'],
      ['Customer onboarding with brand scan', 'ok', 'Live: company, brand, type and dashboards'],
      ['IRIS dashboards: Marketing, Operations, Finance, Sales, HR, Admin', 'ok', `Live · ${P.workspaces} workspace${P.workspaces === 1 ? '' : 's'} so far`],
      ['Team dashboards: CEO, Team dashboard, My work, Team', 'ok', `Live · ${staffN} staff`],
      ['AI reps and caption writer', st.repReady ? 'ok' : 'L1', st.repReady ? 'Live' : st.repReady === false ? 'Hidden from customers until ANTHROPIC_API_KEY is added in Supabase › Edge Functions › Secrets' : 'Could not check'],
      ['Clip studio', clipsDone ? 'ok' : 'L1', clipsDone ? 'Live' : 'Hidden from customers until the OpenShorts clip server is connected' + (clipsEver ? ` · ${clipsEver} video${clipsEver === 1 ? '' : 's'} already queued` : '')],
      ['Posting to Facebook, Instagram, Threads and TikTok', 'L2', 'Hidden from customers until it is built'],
      ['Paid IRIS plans (PayPal subscriptions)', P.paid_subs ? 'ok' : 'L1', P.paid_subs ? `Live · ${P.paid_subs} paying` : 'Not switched on yet: trials drop to Free when they end'],
      ['Live updates on this dashboard', st.live ? 'ok' : 'L1', st.live ? 'Connected' : 'Connecting']];
    const live = panel('What\u2019s live', 'Every part of the platform and whether it works today', el('ul', { class: 'rows ceo-status' }, LIVE.map(([t, d, m]) => el('li', null, el('span', { class: 'dot ' + d }), el('div', null, el('div', { class: 't' }, t), el('div', { class: 'm' }, m))))));
    const sec = (t, sub) => el('div', { class: 'ceo-sec' }, el('h2', null, t), sub ? el('p', null, sub) : null);
    return el('div', null, sec('Platform and clients', 'IRIS workspaces, client requests, orders and the team'), k, grid, sec('Systems'), live);
  }
  function kpi(v, l, sub, full, tone) { return el('div', { class: 'kpi' + (tone ? ' ' + tone : '') }, el('span', { class: 'lbl' }, l, TIP(l)), el('b', { class: 'num', title: full || null }, v), sub ? el('small', null, sub) : null); }

  /* Work log */
  function workLog() {
    const D = st.data, f = st.filter;
    const rows = D.work.filter(w => (f.area === 'all' || w.area === f.area) && (!f.q || (w.client + ' ' + w.title).toLowerCase().includes(f.q.toLowerCase())));
    const logForm = () => { let close = null; const f = el('form', { class: 'form ceo-add', onsubmit: async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target));
      if (!x.client.trim() || !x.title.trim()) return toast('Add the client and what happened.');
      const b = e.target.querySelector('button[type=submit]'); b.disabled = true;
      const { error } = await sb.from('ceo_work_log').insert({ occurred_on: x.date, client: x.client.trim(), area: x.area, title: x.title.trim(), status: x.status, value_jmd: x.value ? Number(x.value) : null, source: 'manual' });
      b.disabled = false; if (error) return toast(nice(error)); if (close) close(); toast('Logged'); await load(); render(); } },
      el('label', null, 'Date', el('input', { name: 'date', type: 'date', value: today(), required: true })), el('label', null, 'Client', el('input', { name: 'client', required: true, list: 'ceo-clients' })),
      el('label', { class: 'wide' }, 'What happened', el('input', { name: 'title', required: true })),
      el('label', null, 'Area', el('select', { name: 'area' }, AREAS.map(a => el('option', null, a)))), el('label', null, 'Status', el('select', { name: 'status' }, STATUSES.map(a => el('option', null, a)))),
      el('label', null, 'Value (J$)', el('input', { name: 'value', type: 'number', min: '0' })), el('button', { class: 'btn primary', type: 'submit' }, 'Add to log'),
      el('datalist', { id: 'ceo-clients' }, [...new Set(D.work.map(w => w.client))].map(c => el('option', { value: c }))));
      close = pop('Log work', f); };
    const tools = el('div', { class: 'ceo-tools' }, el('input', { type: 'search', placeholder: 'Search client or work', value: f.q, oninput: e => { f.q = e.target.value; const pos = e.target.selectionStart; render(); const i = root.querySelector('.ceo-tools input'); i.focus(); i.setSelectionRange(pos, pos); } }),
      el('div', { class: 'ceo-chips' }, ['all', ...AREAS].map(a => el('button', { type: 'button', 'aria-pressed': String(f.area === a), onclick: () => { f.area = a; render(); } }, a === 'all' ? 'All' : a))));
    const table = el('div', { class: 'tbl-wrap' }, el('table', null, el('thead', null, el('tr', null, ['Date', 'Client', 'Work', 'Area', 'Status', 'Value', ''].map((h, i) => el('th', { class: i === 5 ? 'n' : null }, h)))),
      el('tbody', null, rows.map(w => el('tr', null, el('td', { class: 'num' }, w.occurred_on), el('td', null, w.client), el('td', null, w.title), el('td', null, w.area), el('td', null, w.status), el('td', { class: 'n' }, w.value_jmd ? jmd(w.value_jmd) : '—'),
        el('td', null, el('button', { class: 'btn ghost sm', 'aria-label': 'Delete ' + w.title, onclick: async () => { if (!confirm2(w.id)) return; const { error } = await sb.from('ceo_work_log').delete().eq('id', w.id); if (error) return toast(nice(error)); await load(); render(); } }, 'Delete')))))));
    return el('div', { class: 'grid' }, panel(`Work log (${rows.length})`, 'June 2026 onwards, from the portal, the HQ ledger, Drive and our chats', el('div', { class: 'ceo-bar' }, el('button', { class: 'btn primary', type: 'button', onclick: logForm }, 'Log work')), tools, table));
  }
  let armed = null; function confirm2(id) { if (armed === id) { armed = null; return true; } armed = id; toast('Press Delete again to remove it'); setTimeout(() => { if (armed === id) armed = null; }, 4000); return false; }

  /* Pipeline */
  const busyDeal = {};
  function pipeline() {
    const D = st.data;
    const upd = async (p, patch) => {
      if (busyDeal[p.id]) return; busyDeal[p.id] = true; try {
      if (patch.stage === 'Paid in full' && Number(p.value_jmd || 0) > Number(p.paid_jmd || 0)) patch.paid_jmd = Number(p.value_jmd);
      const { error } = await sb.from('ceo_pipeline').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', p.id); if (error) return toast(nice(error));
      const delta = patch.paid_jmd != null ? Number(patch.paid_jmd) - Number(p.paid_jmd || 0) : 0;
      if (delta) { const r = await sb.from('ceo_cash').insert({ direction: 'in', amount_jmd: delta, client: p.client, deal_id: p.id, note: delta > 0 ? `Payment on ${p.project}` : `Correction on ${p.project}` }); if (r.error) toast(nice(r.error)); }
      await after(delta ? `Saved. ${delta > 0 ? jmd(delta) + ' added to money in' : jmd(-delta) + ' taken off money in'}.` : 'Saved'); } finally { busyDeal[p.id] = false; } };
    const table = el('div', { class: 'tbl-wrap' }, el('table', null, el('thead', null, el('tr', null, ['Client', 'Project', 'Stage', 'Value', 'Deposit', 'Paid', 'Close by', 'Next step'].map((h, i) => el('th', { class: [3, 4, 5].includes(i) ? 'n' : null }, h)))),
      el('tbody', null, D.pipe.map(p => el('tr', null, el('td', null, p.client), el('td', null, p.project, p.notes ? el('div', { class: 'ceo-sub' }, p.notes) : null),
        el('td', null, el('select', { 'aria-label': 'Stage for ' + p.client, onchange: e => upd(p, { stage: e.target.value }) }, STAGES.map(sg => el('option', { selected: sg === p.stage }, sg)))),
        el('td', { class: 'n' }, p.value_jmd ? jmd(p.value_jmd) : '—'), el('td', { class: 'n' }, p.deposit_jmd ? jmd(p.deposit_jmd) : '—'),
        el('td', { class: 'n' }, el('input', { type: 'number', min: '0', value: p.paid_jmd || 0, class: 'ceo-num', 'aria-label': 'Paid by ' + p.client, onchange: e => upd(p, { paid_jmd: Number(e.target.value) || 0 }) })),
        el('td', { class: 'num' }, p.expected_close || '—'), el('td', null, p.next_step || '—'))))));
    const dealForm = () => { let close = null; const f = el('form', { class: 'form ceo-add', onsubmit: async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target));
      if (!x.client.trim() || !x.project.trim()) return toast('Add the client and the project.');
      const { error } = await sb.from('ceo_pipeline').insert({ client: x.client.trim(), project: x.project.trim(), value_jmd: x.value ? Number(x.value) : null, stage: x.stage, deposit_jmd: x.value ? Math.round(Number(x.value) / 2) : null, expected_close: x.close || null, next_step: x.next || null });
      if (error) return toast(nice(error)); if (close) close(); toast('Deal added'); await load(); render(); } },
      el('label', null, 'Client', el('input', { name: 'client', required: true })), el('label', { class: 'wide' }, 'Project', el('input', { name: 'project', required: true })),
      el('label', null, 'Value (J$)', el('input', { name: 'value', type: 'number', min: '0' })), el('label', null, 'Stage', el('select', { name: 'stage' }, STAGES.map(sg => el('option', null, sg)))),
      el('label', null, 'Close by', el('input', { name: 'close', type: 'date' })), el('label', { class: 'wide' }, 'Next step', el('input', { name: 'next' })), el('button', { class: 'btn primary', type: 'submit' }, 'Add deal'));
      close = pop('Add a deal', f); };
    return el('div', { class: 'grid' }, panel(`Pipeline (${D.pipe.length})`, 'Change a stage or the amount paid and the charts update. Payments you enter here count as money in.', el('div', { class: 'ceo-bar' }, el('button', { class: 'btn primary', type: 'button', onclick: dealForm }, 'Add a deal')), table));
  }

  /* Money in or out (ceo_cash) */
  function moneyForm(c) { let close = null; const f = el('form', { class: 'form ceo-add', onsubmit: async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); const amt = Number(x.amount);
      if (!amt || amt <= 0) return toast('Enter the amount.');
      const { error } = await sb.from('ceo_cash').insert({ direction: x.direction, amount_jmd: amt, occurred_on: x.date, client: x.client.trim() || null, note: x.note.trim() || null });
      if (error) return toast(nice(error)); close(); await after(x.direction === 'in' ? 'Money in recorded' : 'Spend recorded'); } },
    el('label', null, 'Type', el('select', { name: 'direction' }, el('option', { value: 'in' }, 'Money in'), el('option', { value: 'out' }, 'Money out'))), el('label', null, 'Amount (J$)', el('input', { name: 'amount', type: 'number', min: '1', required: true })),
    el('label', null, 'Date', el('input', { name: 'date', type: 'date', value: today(), required: true })), el('label', null, 'Client or supplier', el('input', { name: 'client', list: 'ceo-clients2' })),
    el('label', { class: 'wide' }, 'Note', el('input', { name: 'note', maxlength: '300' })), el('button', { class: 'btn primary', type: 'submit' }, 'Record'),
    el('datalist', { id: 'ceo-clients2' }, [...new Set(st.data.pipe.map(w => w.client).concat(st.data.work.map(w => w.client)))].map(v => el('option', { value: v }))));
    close = pop('Record money in or out', f); }

  /* Tasks (crm_tasks, your own) */
  function taskForm(t) { let close = null; const f = el('form', { class: 'form', onsubmit: async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); const title = (x.title || '').trim(); if (!title) return toast('Give the task a name.');
      const row = { title, due: x.due || null, done: !!x.done };
      const { error } = t ? await sb.from('crm_tasks').update(row).eq('id', t.id) : await sb.from('crm_tasks').insert(row); if (error) return toast(nice(error)); close(); await after(t ? 'Task saved' : 'Task added'); } },
    el('label', null, 'Task', el('input', { name: 'title', required: true, maxlength: '300', value: t ? t.title : '' })), el('label', null, 'Due date', el('input', { name: 'due', type: 'date', value: t && t.due ? t.due : '' })),
    t ? el('label', { style: 'display:flex;gap:8px;align-items:center' }, el('input', { name: 'done', type: 'checkbox', checked: t.done }), 'Done') : null,
    el('div', { class: 'actions' }, t ? el('button', { class: 'btn ghost', type: 'button', onclick: async () => { if (!confirm2(t.id)) return; const { error } = await sb.from('crm_tasks').delete().eq('id', t.id); if (error) return toast(nice(error)); close(); await after('Task deleted'); } }, 'Delete') : null, el('span', { class: 'grow' }), el('button', { class: 'btn primary', type: 'submit' }, t ? 'Save task' : 'Add task')));
    close = pop(t ? 'Task' : 'New task', f); }
  function tasksView() {
    const T = st.data.tasks, open = T.filter(t => !t.done), done = T.filter(t => t.done), d0 = today();
    const row = t => el('li', null, el('input', { type: 'checkbox', checked: t.done, 'aria-label': `Mark ${t.title} done`, onchange: async () => { const { error } = await sb.from('crm_tasks').update({ done: !t.done }).eq('id', t.id); if (error) return toast(nice(error)); await after(); } }),
      el('button', { class: 'task-row', type: 'button', onclick: () => taskForm(t) }, el('span', { class: 't', style: t.done ? 'text-decoration:line-through;opacity:.6' : '' }, t.title), t.due ? el('span', { class: 'due' + (!t.done && t.due < d0 ? ' late' : '') }, !t.done && t.due < d0 ? 'Overdue · ' + t.due : t.due) : null));
    return el('div', { class: 'grid' }, panel(`Tasks (${open.length} open)`, 'Your tasks. Select one to edit it.', el('div', { class: 'ceo-bar' }, el('button', { class: 'btn primary', type: 'button', onclick: () => taskForm(null) }, 'New task')),
      T.length ? el('ul', { class: 'rows' }, open.concat(done).map(row)) : el('div', { class: 'ceo-empty' }, 'No tasks yet.')));
  }

  /* Contacts (crm_contacts, your own) */
  function contactForm(c) { let close = null; const f = el('form', { class: 'form ceo-add', onsubmit: async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); if (!x.name.trim()) return toast('Add a name.');
      const row = { name: x.name.trim(), company: x.company.trim() || null, phone: x.phone.trim() || null, email: x.email.trim() || null, note: x.note.trim() || null };
      const { error } = c ? await sb.from('crm_contacts').update(row).eq('id', c.id) : await sb.from('crm_contacts').insert(row); if (error) return toast(nice(error)); close(); await after(c ? 'Contact saved' : 'Contact added'); } },
    el('label', null, 'Name', el('input', { name: 'name', required: true, value: c ? c.name : '' })), el('label', null, 'Company', el('input', { name: 'company', value: c && c.company || '' })),
    el('label', null, 'Phone', el('input', { name: 'phone', type: 'tel', value: c && c.phone || '' })), el('label', null, 'Email', el('input', { name: 'email', type: 'email', value: c && c.email || '' })),
    el('label', { class: 'wide' }, 'Note', el('input', { name: 'note', value: c && c.note || '' })),
    el('div', { class: 'actions wide' }, c ? el('button', { class: 'btn ghost', type: 'button', onclick: async () => { if (!confirm2(c.id)) return; const { error } = await sb.from('crm_contacts').delete().eq('id', c.id); if (error) return toast(nice(error)); close(); await after('Contact deleted'); } }, 'Delete') : null, el('span', { class: 'grow' }), el('button', { class: 'btn primary', type: 'submit' }, c ? 'Save contact' : 'Add contact')));
    close = pop(c ? 'Contact' : 'New contact', f); }
  function contactsView() {
    const q = (st.cq || '').toLowerCase(), C = st.data.contacts.filter(c => !q || [c.name, c.company, c.phone, c.email].join(' ').toLowerCase().includes(q));
    const tools = el('div', { class: 'ceo-tools' }, el('input', { type: 'search', placeholder: 'Search contacts', value: st.cq || '', oninput: e => { st.cq = e.target.value; const pos = e.target.selectionStart; render(); const i = root.querySelector('.ceo-tools input'); i.focus(); i.setSelectionRange(pos, pos); } }));
    return el('div', { class: 'grid' }, panel(`Contacts (${st.data.contacts.length})`, 'Your contacts. Select one to edit it. Deals live in the Pipeline tab.', el('div', { class: 'ceo-bar' }, el('button', { class: 'btn primary', type: 'button', onclick: () => contactForm(null) }, 'New contact')), tools,
      C.length ? el('ul', { class: 'rows' }, C.map(c => el('li', null, el('button', { class: 'task-row', type: 'button', onclick: () => contactForm(c) }, el('span', { class: 't' }, el('div', null, c.name), el('div', { class: 'ceo-sub' }, [c.company, c.phone, c.email].filter(Boolean).join(' · '))))))) : el('div', { class: 'ceo-empty' }, q ? 'No contact matches that search.' : 'No contacts yet.')));
  }

  /* Business plan */
  function planView() {
    const p = st.plan;
    if (!p) return panel('Business plan', null, el('p', null, 'No plan saved yet.'));
    if (st.editing) return planEditor(p);
    const now = p.horizons.find(h => h.key === 'now');
    const list = items => el('ul', { class: 'ceo-list' }, items.map(i => el('li', null, i)));
    return el('div', { class: 'grid' },
      el('section', { class: 'panel ceo-panel ceo-plan-head' }, el('div', { class: 'body' }, el('h2', null, p.title), el('p', null, p.how),
        el('div', { class: 'ceo-meta' }, el('span', null, 'Next review: ', el('b', null, p.nextReview || '—')), st.planAt ? el('span', null, 'Last saved ' + String(st.planAt).slice(0, 10)) : null),
        el('div', { class: 'opts' }, el('button', { class: 'btn primary', onclick: () => { st.editing = true; render(); } }, 'Edit the plan'), el('button', { class: 'btn', onclick: rollForward }, 'Mark this month reviewed')))),
      panel('North-star numbers', null, el('div', { class: 'tbl-wrap' }, el('table', null, el('thead', null, el('tr', null, el('th', null, 'Number'), el('th', null, 'Now'), el('th', null, 'Target'))), el('tbody', null, p.northStar.map(n => el('tr', null, el('td', null, el('b', null, n.metric)), el('td', null, n.now), el('td', null, n.target))))))),
      el('section', { class: 'panel ceo-panel' }, el('header', null, el('div', null, el('h2', null, now.name), el('div', { class: 'ceo-sub' }, now.summary))),
        el('div', { class: 'body ceo-months' }, now.months.map(m => el('div', { class: 'ceo-month' }, el('div', { class: 'ceo-sub' }, m.month), el('h3', null, m.theme), list(m.items), el('div', { class: 'ceo-gate' }, el('b', null, 'Gate: '), m.gate)))),
        el('div', { class: 'body' }, el('h3', { style: 'margin:0 0 8px' }, 'Workstreams'), el('div', { class: 'ceo-ws' }, now.workstreams.map(w => el('span', null, el('b', null, w.code), ' ', w.name, ' · ', w.owner))))),
      ...p.horizons.filter(h => h.key !== 'now').map(h => panel(h.name, h.summary, list(h.items))),
      el('div', { class: 'grid g-2' }, panel('How the plan stays current', null, list(p.cadence)), panel('Risks to watch', null, list(p.risks))));
  }
  async function savePlan(doc, msg) { const { error } = await sb.from('ceo_plan').upsert({ id: 'main', doc, updated_at: new Date().toISOString() }); if (error) { toast(nice(error)); return false; } st.plan = doc; st.planAt = new Date().toISOString(); toast(msg || 'Plan saved'); return true; }
  async function rollForward() { const d = new Date(); const n = new Date(d.getFullYear(), d.getMonth() + 1, 1); let day = n.getDay(); n.setDate(1 + ((8 - day) % 7)); const doc = { ...st.plan, nextReview: n.toISOString().slice(0, 10) }; if (await savePlan(doc, 'Reviewed. Next review set for ' + doc.nextReview)) render(); }
  function planEditor(p) {
    const now = p.horizons.find(h => h.key === 'now');
    const ta = (name, lines, rows) => el('textarea', { name, rows: rows || Math.max(3, lines.length + 1) }, lines.join('\n'));
    const f = el('form', { class: 'form ceo-edit', onsubmit: async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(f)); const L = k => String(x[k] || '').split('\n').map(t => t.trim()).filter(Boolean);
      const doc = JSON.parse(JSON.stringify(p));
      doc.how = x.how.trim(); doc.nextReview = x.nextReview;
      doc.northStar = L('northStar').map(l => { const [metric, nw, target] = l.split('|').map(t => (t || '').trim()); return { metric, now: nw || '', target: target || '' }; });
      const n = doc.horizons.find(h => h.key === 'now'); n.name = x.nowName.trim(); n.summary = x.nowSummary.trim();
      n.months.forEach((m, i) => { m.theme = x['theme' + i].trim(); m.items = L('items' + i); m.gate = x['gate' + i].trim(); });
      doc.horizons.filter(h => h.key !== 'now').forEach(h => { h.name = x[h.key + 'Name'].trim(); h.summary = x[h.key + 'Summary'].trim(); h.items = L(h.key + 'Items'); });
      doc.cadence = L('cadence'); doc.risks = L('risks');
      if (n.cash) { n.cash.in = n.cash.months.map((_, i) => Number(x['cin' + i]) || 0); n.cash.out = n.cash.months.map((_, i) => Number(x['cout' + i]) || 0); n.cash.net = n.cash.in.map((v, i) => v - n.cash.out[i]); }
      if (doc.revenuePath) { const r = doc.revenuePath; r.lines.forEach((ln, k) => { ln.values = r.years.map((_, i) => Number(x[`rp${k}_${i}`]) || 0); }); r.staff = r.years.map((_, i) => Number(x['rs' + i]) || 0); }
      if (await savePlan(doc)) { st.editing = false; render(); } } },
      el('p', { class: 'ceo-sub' }, 'One item per line. Saved to your Supabase; only staff can read or change it.'),
      el('label', null, 'How the plan works', el('textarea', { name: 'how', rows: 3 }, p.how)), el('label', null, 'Next review', el('input', { type: 'date', name: 'nextReview', value: p.nextReview || '' })),
      el('label', null, 'North-star numbers (Number | Now | Target)', ta('northStar', p.northStar.map(n => `${n.metric} | ${n.now} | ${n.target}`))),
      el('h3', null, 'Now'), el('label', null, 'Name', el('input', { name: 'nowName', value: now.name })), el('label', null, 'Summary', el('textarea', { name: 'nowSummary', rows: 2 }, now.summary)),
      now.months.map((m, i) => el('fieldset', { class: 'ceo-fs' }, el('legend', null, m.month), el('label', null, 'Theme', el('input', { name: 'theme' + i, value: m.theme })), el('label', null, 'Work', ta('items' + i, m.items)), el('label', null, 'Gate', el('input', { name: 'gate' + i, value: m.gate })))),
      p.horizons.filter(h => h.key !== 'now').map(h => el('fieldset', { class: 'ceo-fs' }, el('legend', null, h.key === 'next' ? 'Next' : 'Later'), el('label', null, 'Name', el('input', { name: h.key + 'Name', value: h.name })), el('label', null, 'Summary', el('textarea', { name: h.key + 'Summary', rows: 2 }, h.summary)), el('label', null, 'Items', ta(h.key + 'Items', h.items)))),
      now.cash ? el('fieldset', { class: 'ceo-fs' }, el('legend', null, 'Q4 cash plan (J$ a month)'), el('div', { class: 'tbl-wrap' }, el('table', { class: 'ceo-numtbl' }, el('thead', null, el('tr', null, el('th', null, ''), now.cash.months.map(m => el('th', null, m)))),
        el('tbody', null, el('tr', null, el('td', null, 'Money in'), now.cash.months.map((_, i) => el('td', null, el('input', { type: 'number', name: 'cin' + i, value: now.cash.in[i] || 0, class: 'ceo-num', 'aria-label': 'Money in ' + now.cash.months[i] })))),
          el('tr', null, el('td', null, 'Money out'), now.cash.months.map((_, i) => el('td', null, el('input', { type: 'number', name: 'cout' + i, value: now.cash.out[i] || 0, class: 'ceo-num', 'aria-label': 'Money out ' + now.cash.months[i] })))))))) : null,
      p.revenuePath ? el('fieldset', { class: 'ceo-fs' }, el('legend', null, 'Path to J$100M (J$ millions)'), el('div', { class: 'tbl-wrap' }, el('table', { class: 'ceo-numtbl' }, el('thead', null, el('tr', null, el('th', null, ''), p.revenuePath.years.map(y => el('th', null, y)))),
        el('tbody', null, p.revenuePath.lines.map((ln, k) => el('tr', null, el('td', null, ln.name), p.revenuePath.years.map((y, i) => el('td', null, el('input', { type: 'number', step: '0.1', name: `rp${k}_${i}`, value: ln.values[i] || 0, class: 'ceo-num', 'aria-label': `${ln.name} ${y}` }))))),
          el('tr', null, el('td', null, 'Staff'), p.revenuePath.years.map((y, i) => el('td', null, el('input', { type: 'number', name: 'rs' + i, value: p.revenuePath.staff[i] || 0, class: 'ceo-num', 'aria-label': 'Staff ' + y })))))))) : null,
      el('label', null, 'Cadence', ta('cadence', p.cadence)), el('label', null, 'Risks', ta('risks', p.risks)),
      el('div', { class: 'opts' }, el('button', { class: 'btn primary', type: 'submit', style: 'min-height:48px' }, 'Save plan'), el('button', { class: 'btn', type: 'button', onclick: () => { st.editing = false; render(); } }, 'Cancel')));
    return panel('Edit the business plan', null, f);
  }
  start();
}
window.ICEL_CEO = { mount };
})();
