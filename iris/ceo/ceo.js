/* iCelestial CEO dashboard: six months of work, charts and the rolling business plan.
   Staff only (Supabase RLS: is_admin). Mounted in the staff view (icelestial.com/#/admin/ceo) and in IRIS (icelestial.com/iris/#ceo).
   window.ICEL_CEO.mount(container, supabaseClient) */
(() => {
'use strict';
const PAL = ['#710014', '#B38F6F', '#6E6A64', '#D9566A', '#3E3A36', '#C9C3B8'];
const AREAS = ['Build', 'Care', 'Sales', 'Strategy', 'Content', 'Internal'];
const STAGES = ['Lead', 'Proposal sent', 'Invoiced - deposit due', 'Deposit paid', 'In delivery', 'Paid in full', 'Lost'];
const STATUSES = ['done', 'in progress', 'sent', 'won', 'lost', 'paused'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const el = (t, a, ...k) => { const n = document.createElement(t); if (a) for (const x in a) { const v = a[x]; if (v == null || v === false) continue; if (x === 'class') n.className = v; else if (x.startsWith('on')) n.addEventListener(x.slice(2), v); else n.setAttribute(x, v === true ? '' : v); } k.flat(9).forEach(c => { if (c != null && c !== false) n.append(c.nodeType ? c : String(c)); }); return n; };
const NS = 'http://www.w3.org/2000/svg';
const s = (t, a, ...k) => { const n = document.createElementNS(NS, t); for (const x in a || {}) n.setAttribute(x, a[x]); k.flat(9).forEach(c => c != null && n.append(c.nodeType ? c : document.createTextNode(String(c)))); return n; };
const jmd = n => 'J$' + Math.round(Number(n) || 0).toLocaleString('en-US');
const short = n => { n = Number(n) || 0; const a = Math.abs(n); return (n < 0 ? '−' : '') + (a >= 1e6 ? (a / 1e6).toFixed(a >= 1e7 ? 0 : 1) + 'M' : a >= 1e3 ? Math.round(a / 1e3) + 'k' : String(Math.round(a))); };
const ym = d => String(d).slice(0, 7);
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
  const maxV = Math.max(1, ...tot) * 1.1, span = maxV - minV;
  const y = v => pt + (H - pt - pb) * (1 - (v - minV) / span);
  const g = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'ceo-chart', role: 'img', 'aria-label': opt.label || 'Chart' });
  for (let t = 0; t <= 4; t++) { const v = minV + span * t / 4; g.append(s('line', { x1: pl, x2: W - pr, y1: y(v), y2: y(v), class: 'grid' }), s('text', { x: pl - 6, y: y(v) + 4, 'text-anchor': 'end', class: 'ax' }, short(v))); }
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
  const W = 640, rh = 30, H = rows.length * rh + 8, pl = 170, pr = 70;
  const max = Math.max(1, ...rows.map(r => r.value));
  const g = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'ceo-chart', role: 'img', 'aria-label': opt.label || 'Chart' });
  rows.forEach((r, i) => { const y = 4 + i * rh, w = (W - pl - pr) * r.value / max;
    g.append(s('text', { x: pl - 8, y: y + 18, 'text-anchor': 'end', class: 'lab' }, r.label), s('rect', { x: pl, y: y + 5, width: Math.max(2, w), height: rh - 12, fill: r.color || PAL[0], rx: 3 }), s('text', { x: pl + w + 6, y: y + 18, class: 'val' }, opt.fmt ? opt.fmt(r.value) : r.value)); });
  return g;
}
const panel = (title, sub, ...body) => el('section', { class: 'panel ceo-panel' }, el('header', null, el('div', null, el('h2', null, title), sub ? el('div', { class: 'ceo-sub' }, sub) : null)), el('div', { class: 'body' }, body));

/* ---------- Mount ---------- */
function mount(root, sb, opts) {
  opts = opts || {}; const extra = opts.extra || [];
  const st = { tab: opts.tab || 'overview', data: null, plan: null, editing: false, filter: { area: 'all', q: '' } };
  const toast = m => { const t = document.getElementById('toast'); if (t) { t.textContent = m; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); } };
  const nice = e => { const c = e && e.code; if (c === '23514' || c === '23502') return 'Fill in every field marked as needed, then try again.'; if (c === '42501') return 'Your sign-in has expired. Sign in again, then retry.'; return (e && e.message) || 'Something went wrong. Try again.'; };
  const pop = (title, body) => window.ICEL_MODAL ? window.ICEL_MODAL(title, body) : (root.prepend(body), () => body.remove());
  async function load() {
    const since = lastMonths(6)[0] + '-01';
    const q = (p) => p.then(r => { if (r.error) throw r.error; return r.data; });
    const [pay, fin, reqs, work, pipe, plan, quotes] = await Promise.all([
      q(sb.from('payments').select('title,status,amount_jmd,amount_paid_jmd,due_date,paid_at,kind')),
      q(sb.from('finance_lines').select('kind,amount_jmd,entry_date').gte('entry_date', since)),
      q(sb.from('project_requests').select('status,created_at').gte('created_at', since)),
      q(sb.from('ceo_work_log').select('*').order('occurred_on', { ascending: false })),
      q(sb.from('ceo_pipeline').select('*').order('expected_close', { ascending: true, nullsFirst: false })),
      q(sb.from('ceo_plan').select('doc,updated_at').eq('id', 'main').maybeSingle()),
      q(sb.from('build_quotes').select('created_at,quote_low_jmd,status').gte('created_at', since))]);
    st.data = { pay, fin, reqs, work, pipe, quotes }; st.plan = plan ? plan.doc : null; st.planAt = plan ? plan.updated_at : null;
  }
  async function start() {
    root.textContent = ''; root.append(el('div', { class: 'ceo-empty' }, 'Loading your numbers…'));
    const { data: { session } } = await sb.auth.getSession();
    if (!session) return signIn();
    const { data: staff } = await sb.rpc('is_admin');
    if (!staff) { root.textContent = ''; root.append(el('div', { class: 'ceo-empty' }, el('b', null, 'Staff only. '), `Signed in as ${session.user.email}, which is not on the staff list.`, el('div', { style: 'margin-top:12px' }, el('button', { class: 'btn', onclick: async () => { await sb.auth.signOut(); start(); } }, 'Use another account')))); return; }
    try { await load(); } catch (e) { root.textContent = ''; root.append(el('div', { class: 'ceo-empty' }, 'Could not load: ' + (e.message || e))); return; }
    st.email = session.user.email; render();
  }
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
    const tabs = [['overview', 'Overview'], ['work', 'Work log'], ...extra.map(x => [x.id, x.label]), ['pipeline', 'Pipeline'], ['plan', 'Business plan']];
    root.append(el('div', { class: 'ceo-tabs', role: 'tablist' }, tabs.map(([k, l]) => el('button', { type: 'button', role: 'tab', 'aria-selected': String(st.tab === k), onclick: () => { st.tab = k; st.editing = false; render(); } }, l)), el('span', { class: 'ceo-who' }, st.email)));
    const ex = extra.find(x => x.id === st.tab); root.append(ex ? ex.render() : (({ overview, work: workLog, pipeline, plan: planView })[st.tab] || overview)());
  }

  /* Overview */
  function overview() {
    const D = st.data, months = lastMonths(6);
    const inBy = months.map(m => D.pay.filter(p => p.paid_at && ym(p.paid_at) === m).reduce((a, p) => a + Number(p.amount_paid_jmd || p.amount_jmd || 0), 0) + D.pay.filter(p => !p.paid_at && Number(p.amount_paid_jmd) > 0 && p.due_date && ym(p.due_date) === m && p.status !== 'paid').reduce((a, p) => a + Number(p.amount_paid_jmd), 0));
    const outBy = months.map(m => D.fin.filter(f => (f.kind === 'expense' || f.kind === 'monthly_cost') && ym(f.entry_date) === m).reduce((a, f) => a + Number(f.amount_jmd || 0), 0));
    const open = D.pipe.filter(p => !['Paid in full', 'Lost'].includes(p.stage));
    const openVal = open.reduce((a, p) => a + Number(p.value_jmd || 0), 0);
    const ahead = nextMonths(12), owed = D.pay.filter(p => p.status === 'due' || p.status === 'overdue');
    const recv = ahead.map(m => owed.filter(p => p.due_date && (ym(p.due_date) === m || (m === ahead[0] && ym(p.due_date) < m))).reduce((a, p) => a + Number(p.amount_jmd) - Number(p.amount_paid_jmd || 0), 0));
    const plan = st.plan || {}, cash = (plan.horizons || []).find(h => h.key === 'now')?.cash;
    const kpis = el('div', { class: 'ceo-kpis' },
      kpi(jmd(inBy.reduce((a, b) => a + b, 0)), 'Cash in, last 6 months', 'Portal payments'),
      kpi(jmd(outBy.reduce((a, b) => a + b, 0)), 'Spend, last 6 months', 'Finance lines'),
      kpi(jmd(openVal), `Open pipeline (${open.length} deals)`, 'Proposals and unpaid invoices'),
      kpi(jmd(recv.reduce((a, b) => a + b, 0)), 'Due to you, next 12 months', 'Unpaid portal invoices'),
      kpi(cash ? jmd(cash.in[0]) : '—', 'Recurring a month from January', 'From the plan'));
    const byStage = STAGES.filter(sg => sg !== 'Lost').map((sg, i) => ({ label: sg.replace(' - deposit due', ''), value: D.pipe.filter(p => p.stage === sg).reduce((a, p) => a + Number(p.value_jmd || 0), 0), color: PAL[i % PAL.length] })).filter(r => r.value > 0);
    const workBy = AREAS.map((a, i) => ({ name: a, color: PAL[i], values: months.map(m => D.work.filter(w => w.area === a && ym(w.occurred_on) === m).length) }));
    const rp = plan.revenuePath;
    const grid = el('div', { class: 'ceo-grid' },
      panel('Money in and out', 'Last six months, J$', legend([{ name: 'In' }, { name: 'Out', color: PAL[1] }]), bars(months.map(monLabel), [{ name: 'In', values: inBy }, { name: 'Out', values: outBy, color: PAL[1] }], { fmt: jmd, label: 'Money in and out by month' })),
      panel('Pipeline by stage', 'Value of deals, J$', hbars(byStage, { fmt: v => 'J$' + short(v), label: 'Pipeline value by stage' })),
      panel('Work delivered', 'Items logged per month, by area', legend(workBy), bars(months.map(monLabel), workBy, { stacked: true, totals: true, label: 'Work items per month' })),
      panel('Money due to you', 'Unpaid invoices by due month, J$ (earlier months roll into this one)', bars(ahead.map(monLabel), [{ name: 'Due', values: recv }], { fmt: jmd, label: 'Receivables by month' })),
      cash ? panel('Q4 cash plan', 'January to March 2027, J$', legend([{ name: 'In' }, { name: 'Out', color: PAL[1] }, { name: 'Net', color: PAL[2] }]), bars(cash.months.map(m => m.slice(0, 3)), [{ name: 'In', values: cash.in }, { name: 'Out', values: cash.out, color: PAL[1] }, { name: 'Net', values: cash.net, color: PAL[2] }], { fmt: jmd, label: 'Q4 cash plan' }), el('p', { class: 'ceo-note' }, cash.note)) : null,
      rp ? panel('Path to J$100M', 'Revenue by line, J$ millions; staff count under each year', legend(rp.lines), bars(rp.years.map((y, i) => `${y.replace('FY ', '')} · ${rp.staff[i]} staff`), rp.lines, { stacked: true, totals: true, fmt: v => (Math.round(v * 10) / 10) + 'M', label: 'Revenue path to J$100 million' })) : null);
    const recent = el('ul', { class: 'rows' }, D.work.slice(0, 6).map(w => el('li', null, el('span', { class: 'dot ' + (w.status === 'done' || w.status === 'won' ? 'ok' : 'L1') }), el('div', null, el('div', { class: 't' }, w.title), el('div', { class: 'm' }, `${w.client} · ${w.area} · ${w.occurred_on}`)), w.value_jmd ? el('div', { class: 'r num' }, jmd(w.value_jmd)) : null)));
    return el('div', null, kpis, grid, panel('Latest work', null, recent, el('button', { class: 'btn sm', style: 'margin-top:10px', onclick: () => { st.tab = 'work'; render(); } }, 'Open the work log')));
  }
  function kpi(v, l, sub) { return el('div', { class: 'kpi' }, el('b', { class: 'num' }, v), el('span', null, l), el('small', null, sub)); }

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
  function pipeline() {
    const D = st.data;
    const upd = async (id, patch) => { const { error } = await sb.from('ceo_pipeline').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id); if (error) return toast(nice(error)); await load(); render(); toast('Saved'); };
    const table = el('div', { class: 'tbl-wrap' }, el('table', null, el('thead', null, el('tr', null, ['Client', 'Project', 'Stage', 'Value', 'Deposit', 'Paid', 'Close by', 'Next step'].map((h, i) => el('th', { class: [3, 4, 5].includes(i) ? 'n' : null }, h)))),
      el('tbody', null, D.pipe.map(p => el('tr', null, el('td', null, p.client), el('td', null, p.project, p.notes ? el('div', { class: 'ceo-sub' }, p.notes) : null),
        el('td', null, el('select', { 'aria-label': 'Stage for ' + p.client, onchange: e => upd(p.id, { stage: e.target.value }) }, STAGES.map(sg => el('option', { selected: sg === p.stage }, sg)))),
        el('td', { class: 'n' }, p.value_jmd ? jmd(p.value_jmd) : '—'), el('td', { class: 'n' }, p.deposit_jmd ? jmd(p.deposit_jmd) : '—'),
        el('td', { class: 'n' }, el('input', { type: 'number', min: '0', value: p.paid_jmd || 0, class: 'ceo-num', 'aria-label': 'Paid by ' + p.client, onchange: e => upd(p.id, { paid_jmd: Number(e.target.value) || 0 }) })),
        el('td', { class: 'num' }, p.expected_close || '—'), el('td', null, p.next_step || '—'))))));
    const dealForm = () => { let close = null; const f = el('form', { class: 'form ceo-add', onsubmit: async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target));
      if (!x.client.trim() || !x.project.trim()) return toast('Add the client and the project.');
      const { error } = await sb.from('ceo_pipeline').insert({ client: x.client.trim(), project: x.project.trim(), value_jmd: x.value ? Number(x.value) : null, stage: x.stage, deposit_jmd: x.value ? Math.round(Number(x.value) / 2) : null, expected_close: x.close || null, next_step: x.next || null });
      if (error) return toast(nice(error)); if (close) close(); toast('Deal added'); await load(); render(); } },
      el('label', null, 'Client', el('input', { name: 'client', required: true })), el('label', { class: 'wide' }, 'Project', el('input', { name: 'project', required: true })),
      el('label', null, 'Value (J$)', el('input', { name: 'value', type: 'number', min: '0' })), el('label', null, 'Stage', el('select', { name: 'stage' }, STAGES.map(sg => el('option', null, sg)))),
      el('label', null, 'Close by', el('input', { name: 'close', type: 'date' })), el('label', { class: 'wide' }, 'Next step', el('input', { name: 'next' })), el('button', { class: 'btn primary', type: 'submit' }, 'Add deal'));
      close = pop('Add a deal', f); };
    return el('div', { class: 'grid' }, panel(`Pipeline (${D.pipe.length})`, 'Imported from the HQ ledger on 12 Dec 2026; change stages and payments here', el('div', { class: 'ceo-bar' }, el('button', { class: 'btn primary', type: 'button', onclick: dealForm }, 'Add a deal')), table));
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
  async function savePlan(doc, msg) { const { error } = await sb.from('ceo_plan').upsert({ id: 'main', doc, updated_at: new Date().toISOString() }); if (error) { toast(error.message); return false; } st.plan = doc; st.planAt = new Date().toISOString(); toast(msg || 'Plan saved'); return true; }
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
      if (await savePlan(doc)) { st.editing = false; render(); } } },
      el('p', { class: 'ceo-sub' }, 'One item per line. Saved to your Supabase; only staff can read or change it.'),
      el('label', null, 'How the plan works', el('textarea', { name: 'how', rows: 3 }, p.how)), el('label', null, 'Next review', el('input', { type: 'date', name: 'nextReview', value: p.nextReview || '' })),
      el('label', null, 'North-star numbers (Number | Now | Target)', ta('northStar', p.northStar.map(n => `${n.metric} | ${n.now} | ${n.target}`))),
      el('h3', null, 'Now'), el('label', null, 'Name', el('input', { name: 'nowName', value: now.name })), el('label', null, 'Summary', el('textarea', { name: 'nowSummary', rows: 2 }, now.summary)),
      now.months.map((m, i) => el('fieldset', { class: 'ceo-fs' }, el('legend', null, m.month), el('label', null, 'Theme', el('input', { name: 'theme' + i, value: m.theme })), el('label', null, 'Work', ta('items' + i, m.items)), el('label', null, 'Gate', el('input', { name: 'gate' + i, value: m.gate })))),
      p.horizons.filter(h => h.key !== 'now').map(h => el('fieldset', { class: 'ceo-fs' }, el('legend', null, h.key === 'next' ? 'Next' : 'Later'), el('label', null, 'Name', el('input', { name: h.key + 'Name', value: h.name })), el('label', null, 'Summary', el('textarea', { name: h.key + 'Summary', rows: 2 }, h.summary)), el('label', null, 'Items', ta(h.key + 'Items', h.items)))),
      el('label', null, 'Cadence', ta('cadence', p.cadence)), el('label', null, 'Risks', ta('risks', p.risks)),
      el('div', { class: 'opts' }, el('button', { class: 'btn primary', type: 'submit', style: 'min-height:48px' }, 'Save plan'), el('button', { class: 'btn', type: 'button', onclick: () => { st.editing = false; render(); } }, 'Cancel')));
    return panel('Edit the business plan', null, f);
  }
  start();
}
window.ICEL_CEO = { mount };
})();
