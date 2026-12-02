/* iCelestial HQ — passcode-locked dashboard. Data is decrypted only in the browser. */
(() => {
  const $ = (s) => document.querySelector(s);
  const enc = new TextEncoder();
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const INFO = enc.encode('icelestial-hq-v1');
  const subtle = crypto.subtle;
  let DATA = null, PERIOD = 'quarter', DEAL_FILTER = 'all';

  /* ---------- key storage (non-extractable key in IndexedDB) ---------- */
  const idb = () => new Promise((res, rej) => {
    const r = indexedDB.open('ic-hq', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('k');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  async function idbGet() { try { const db = await idb(); return await new Promise((res) => { const q = db.transaction('k').objectStore('k').get('priv'); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); } catch { return null; } }
  async function idbSet(v) { try { const db = await idb(); db.transaction('k', 'readwrite').objectStore('k').put(v, 'priv'); } catch {} }
  async function idbDel() { try { const db = await idb(); db.transaction('k', 'readwrite').objectStore('k').delete('priv'); } catch {} }

  async function unwrapPrivate(keys, passcode) {
    const base = await subtle.importKey('raw', enc.encode(passcode), 'PBKDF2', false, ['deriveKey']);
    const wk = await subtle.deriveKey({ name: 'PBKDF2', salt: unb64(keys.kdf.salt), iterations: keys.kdf.iterations, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const pkcs8 = await subtle.decrypt({ name: 'AES-GCM', iv: unb64(keys.wrapped.iv) }, wk, unb64(keys.wrapped.ct));
    return subtle.importKey('pkcs8', pkcs8, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
  }
  async function openBox(priv, box) {
    const epk = await subtle.importKey('jwk', box.epk, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const bits = await subtle.deriveBits({ name: 'ECDH', public: epk }, priv, 256);
    const hk = await subtle.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
    const key = await subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: INFO }, hk,
      { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const pt = await subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct));
    return JSON.parse(new TextDecoder().decode(pt));
  }
  const fetchJSON = (u) => fetch(u + '?t=' + Date.now(), { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });

  let PRIV = null;
  async function load() {
    const box = await fetchJSON('data.enc.json');
    DATA = await openBox(PRIV, box);
    render();
  }

  /* ---------- lock screen ---------- */
  $('#lockForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#unlockBtn'); btn.disabled = true; btn.textContent = 'Unlocking…'; $('#lockErr').textContent = '';
    try {
      const keys = await fetchJSON('keys.json');
      PRIV = await unwrapPrivate(keys, $('#pass').value.trim());
      if ($('#remember').checked) await idbSet(PRIV);
      await load(); showApp();
    } catch (err) {
      $('#lockErr').textContent = navigator.onLine ? 'That passcode didn’t work.' : 'You’re offline and nothing is saved yet.';
    } finally { btn.disabled = false; btn.textContent = 'Unlock'; }
  });
  function showApp() { $('#lock').hidden = true; $('#lock').style.display = 'none'; $('#app').hidden = false; $('#pass').value = ''; }
  $('#lockBtn').addEventListener('click', async () => { await idbDel(); PRIV = null; DATA = null; location.reload(); });
  $('#refreshBtn').addEventListener('click', async () => { const b = $('#refreshBtn'); b.textContent = '…'; try { await load(); } catch {} b.textContent = 'Reload'; });

  (async () => {
    const saved = await idbGet();
    if (saved) { try { PRIV = saved; await load(); showApp(); return; } catch { PRIV = null; } }
    $('#pass').focus();
  })();

  /* ---------- periods (financial year Apr–Mar, Jamaica time) ---------- */
  const today = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Jamaica' }));
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function periods() {
    const t = today(), y = t.getFullYear(), m = t.getMonth();
    const fyStartY = m >= 3 ? y : y - 1;
    const fyIdx = (m - 3 + 12) % 12, q = Math.floor(fyIdx / 3) + 1;
    const qStartM = 3 + (q - 1) * 3;
    const qs = new Date(fyStartY, qStartM, 1), qe = new Date(fyStartY, qStartM + 3, 0);
    const ms = new Date(y, m, 1), me = new Date(y, m + 1, 0);
    const fs = new Date(fyStartY, 3, 1), fe = new Date(fyStartY + 1, 2, 31);
    const fyLabel = 'FY ' + fyStartY + '/' + String(fyStartY + 1).slice(2);
    return {
      month: { s: iso(ms), e: iso(me), label: MON[m] + ' ' + y, long: MON[m] + ' ' + y + ' · ' + fyLabel + ' Q' + q },
      quarter: { s: iso(qs), e: iso(qe), label: 'Q' + q, long: 'Q' + q + ' ' + fyLabel + ' · ' + MON[qs.getMonth()] + '–' + MON[qe.getMonth()] + ' ' + qe.getFullYear() },
      year: { s: iso(fs), e: iso(fe), label: fyLabel, long: fyLabel + ' · Apr ' + fyStartY + '–Mar ' + (fyStartY + 1) },
      fyStartY,
    };
  }
  const inP = (d, p) => d && d >= p.s && d <= p.e;
  // Billing month (YYYY-MM) from the sheet decides which period an invoice counts in; falls back to the invoice date.
  const bm = (x) => (x.billingMonth ? x.billingMonth + '-01' : x.date);

  /* ---------- helpers ---------- */
  const J = (n) => 'J$' + Math.round(n || 0).toLocaleString('en-US');
  const Jk = (n) => { n = n || 0; return n >= 1e6 ? 'J$' + (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? 'J$' + Math.round(n / 1e3) + 'k' : J(n); };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (v) => (typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(/[^0-9.\-]/g, '')) || 0);
  const STAGES = ['Lead', 'Proposal sent', 'Invoiced - deposit due', 'In build', 'Balance due', 'Paid in full', 'Lost'];
  const WEIGHT = { 'Lead': 0.1, 'Proposal sent': 0.3, 'Invoiced - deposit due': 0.6, 'In build': 0.9, 'Balance due': 0.95, 'Paid in full': 1, 'Lost': 0 };
  const PILL = { 'Lead': 'lead', 'Proposal sent': 'proposal', 'Invoiced - deposit due': 'invoiced', 'In build': 'build', 'Balance due': 'balance', 'Paid in full': 'paid', 'Lost': 'lost' };
  const BILLED = new Set(['Invoiced - deposit due', 'In build', 'Balance due', 'Paid in full']);
  const OPEN = new Set(['Lead', 'Proposal sent', 'Invoiced - deposit due', 'In build', 'Balance due']);

  /* ---------- render ---------- */
  function render() {
    const P = periods(), p = P[PERIOD], d = DATA;
    document.querySelectorAll('.seg button').forEach((b) => b.setAttribute('aria-selected', b.dataset.p === PERIOD));
    $('#periodLabel').textContent = p.long;
    $('#ledgerLink').href = d.ledgerUrl || '#';

    const deals = d.deals.map((x) => ({ ...x, value: num(x.value), paid: num(x.paid), deposit: num(x.deposit) }));
    const payments = (d.payments || []).map((x) => ({ ...x, amount: num(x.amount) }));
    const expenses = (d.expenses || []).map((x) => ({ ...x, amount: num(x.amount) }));
    // Match each payment to a deal by invoice number; otherwise by client when that client has only one billed deal.
    const logged = new Map();
    payments.forEach((pm) => {
      let deal = pm.invoice ? deals.find((x) => x.invoice && String(x.invoice) === String(pm.invoice)) : null;
      if (!deal) { const c = deals.filter((x) => x.client === pm.client && BILLED.has(x.stage)); if (c.length === 1) deal = c[0]; }
      if (deal) logged.set(deal, (logged.get(deal) || 0) + pm.amount);
    });
    deals.forEach((x) => { x.paidTotal = Math.max(x.paid, logged.get(x) || 0); });

    const invoiced = deals.filter((x) => BILLED.has(x.stage) && inP(bm(x), p)).reduce((a, x) => a + x.value, 0);
    const invoicedN = deals.filter((x) => BILLED.has(x.stage) && inP(bm(x), p)).length;
    const collected = payments.filter((x) => inP(x.date, p)).reduce((a, x) => a + x.amount, 0);
    const outstanding = deals.filter((x) => BILLED.has(x.stage)).reduce((a, x) => a + Math.max(0, x.value - x.paidTotal), 0);
    const depositsDue = deals.filter((x) => x.stage === 'Invoiced - deposit due').reduce((a, x) => a + Math.max(0, (x.deposit || x.value) - x.paidTotal), 0);
    const open = deals.filter((x) => OPEN.has(x.stage));
    const pipe = open.filter((x) => !BILLED.has(x.stage)).reduce((a, x) => a + x.value, 0);
    const weighted = open.filter((x) => !BILLED.has(x.stage)).reduce((a, x) => a + x.value * (WEIGHT[x.stage] || 0), 0);
    const spent = expenses.filter((x) => inP(x.date, p)).reduce((a, x) => a + x.amount, 0);
    const g = d.email.gmail[PERIOD] || {}, h = d.email.hostinger[PERIOD] || {};
    const mails = (g.received || 0) + (h.received || 0);

    const kpi = (label, val, hint, cls = '') => `<div class="kpi ${cls}"><div class="label">${label}</div><div class="val">${val}</div><div class="hint">${hint}</div></div>`;
    $('#kpis').innerHTML = [
      kpi('Invoiced ' + p.label, Jk(invoiced), invoicedN + ' invoice' + (invoicedN === 1 ? '' : 's'), 'accent'),
      kpi('Collected ' + p.label, Jk(collected), payments.length ? 'From the Payments tab' : 'No payments logged yet'),
      kpi('Outstanding', Jk(outstanding), Jk(depositsDue) + ' in deposits due'),
      kpi('Open pipeline', Jk(pipe), 'Proposals & leads · ' + Jk(weighted) + ' weighted'),
      kpi('Expenses ' + p.label, Jk(spent), expenses.length ? 'From the Expenses tab' : 'Add costs in the sheet'),
      kpi('Net ' + p.label, Jk(collected - spent), 'Collected minus expenses'),
      kpi('Deals open', String(open.length), open.filter((x) => x.stage === 'Proposal sent').length + ' proposals out'),
      kpi('Emails ' + p.label, mails.toLocaleString('en-US'), ((g.unread || 0) + (h.unread || 0)).toLocaleString('en-US') + ' unread'),
    ].join('');

    renderTrend(deals, payments, P, p);
    renderFunnel(open);
    renderDeals(deals, p);
    renderEmail(d.email, p);
    renderNeeds(d.email.needsReply || []);
    renderSpend(d.receipts || [], expenses, p);
    $('#notes').innerHTML = (d.notes || []).map((n) => `<li>${esc(n)}</li>`).join('') || '<li class="empty">Nothing to flag.</li>';
    const upd = new Date(d.generatedAt);
    $('#foot').textContent = 'Data refreshed ' + upd.toLocaleString('en-JM', { timeZone: 'America/Jamaica', dateStyle: 'medium', timeStyle: 'short' }) + ' Jamaica time · refreshes every morning';
  }

  function renderTrend(deals, payments, P, p) {
    const months = []; for (let i = 0; i < 12; i++) { const dt = new Date(P.fyStartY, 3 + i, 1); months.push({ k: iso(dt).slice(0, 7), l: MON[dt.getMonth()], inv: 0, col: 0 }); }
    const idx = Object.fromEntries(months.map((m, i) => [m.k, i]));
    deals.forEach((x) => { const k = (bm(x) || '').slice(0, 7); if (BILLED.has(x.stage) && idx[k] != null) months[idx[k]].inv += x.value; });
    payments.forEach((x) => { if (x.date && idx[x.date.slice(0, 7)] != null) months[idx[x.date.slice(0, 7)]].col += x.amount; });
    const max = Math.max(1, ...months.map((m) => Math.max(m.inv, m.col)));
    const W = 600, H = 210, padB = 26, padT = 14, bw = W / 12;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Invoiced and collected by month">`;
    [0.5, 1].forEach((f) => { const y = padT + (H - padB - padT) * (1 - f); s += `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="#f1ecd6"/><text x="2" y="${y - 3}" font-size="10" fill="#8f8ab0">${Jk(max * f)}</text>`; });
    months.forEach((m, i) => {
      const x = i * bw, active = (m.k + '-01') >= p.s.slice(0, 7) + '-01' && (m.k + '-01') <= p.e;
      if (active) s += `<rect x="${x + 1}" y="${padT - 6}" width="${bw - 2}" height="${H - padB - padT + 6}" rx="6" fill="#f4f1fb"/>`;
      const hInv = (H - padB - padT) * m.inv / max, hCol = (H - padB - padT) * m.col / max;
      s += `<rect x="${x + bw * 0.2}" y="${H - padB - hInv}" width="${bw * 0.28}" height="${hInv}" rx="3" fill="#1400C3"><title>${m.l}: invoiced ${J(m.inv)}</title></rect>`;
      s += `<rect x="${x + bw * 0.52}" y="${H - padB - hCol}" width="${bw * 0.28}" height="${hCol}" rx="3" fill="#FF4E02"><title>${m.l}: collected ${J(m.col)}</title></rect>`;
      s += `<text x="${x + bw / 2}" y="${H - 8}" font-size="11" text-anchor="middle" fill="${active ? '#261A66' : '#8f8ab0'}" font-weight="${active ? 700 : 400}">${m.l}</text>`;
    });
    s += '</svg><div class="legend"><span><i style="background:#1400C3"></i>Invoiced</span><span><i style="background:#FF4E02"></i>Collected</span></div>';
    $('#trend').innerHTML = s; $('#trendLabel').textContent = periods().year.label;
  }

  function renderFunnel(open) {
    const rows = STAGES.filter((s) => OPEN.has(s)).map((s) => { const ds = open.filter((x) => x.stage === s); return { s, n: ds.length, v: ds.reduce((a, x) => a + Math.max(0, x.value - x.paidTotal), 0) }; });
    const max = Math.max(1, ...rows.map((r) => r.v));
    $('#funnel').innerHTML = rows.map((r) => `<div class="stage"><span>${esc(r.s.replace(' - deposit due', ''))} <span class="muted">(${r.n})</span></span><div class="bar"><span style="width:${(r.v / max * 100).toFixed(1)}%"></span></div><span class="amt">${Jk(r.v)}</span></div>`).join('');
  }

  function renderDeals(deals, p) {
    const F = { all: 'All', period: 'This ' + PERIOD, invoiced: 'Awaiting payment', proposals: 'Proposals & leads', paid: 'Paid' };
    $('#dealFilters').innerHTML = Object.entries(F).map(([k, l]) => `<button class="chip" data-f="${k}" aria-pressed="${DEAL_FILTER === k}">${l}</button>`).join('');
    let rows = deals.slice();
    if (DEAL_FILTER === 'period') rows = rows.filter((x) => inP(bm(x), p));
    if (DEAL_FILTER === 'invoiced') rows = rows.filter((x) => ['Invoiced - deposit due', 'In build', 'Balance due'].includes(x.stage));
    if (DEAL_FILTER === 'proposals') rows = rows.filter((x) => ['Lead', 'Proposal sent'].includes(x.stage));
    if (DEAL_FILTER === 'paid') rows = rows.filter((x) => x.stage === 'Paid in full');
    rows.sort((a, b) => (bm(b) || '').localeCompare(bm(a) || '') || (b.value || 0) - (a.value || 0));
    const head = '<thead><tr><th>Client</th><th>Stage</th><th class="num">Value</th><th class="num sm-hide">Paid</th><th class="num sm-hide">Balance</th><th class="sm-hide">Date</th><th class="sm-hide">Next step</th></tr></thead>';
    const body = rows.map((x) => `<tr><td><div class="client">${esc(x.client)}</div><div class="proj">${esc(x.project)}${x.invoice ? ' · ' + esc(x.invoice) : ''}</div><div class="proj sm-only">${esc(x.date || '')}${x.next ? ' · ' + esc(x.next) : ''}</div>${/check/i.test(x.notes || '') ? `<div class="flag">${esc(x.notes)}</div>` : ''}</td><td><span class="pill ${PILL[x.stage] || 'lead'}">${esc(x.stage === 'Invoiced - deposit due' ? 'Deposit due' : x.stage)}</span></td><td class="num">${x.value ? J(x.value) : '—'}</td><td class="num sm-hide">${x.paidTotal ? J(x.paidTotal) : '—'}</td><td class="num sm-hide">${x.value ? J(Math.max(0, x.value - x.paidTotal)) : '—'}</td><td class="sm-hide">${esc(x.date || '')}</td><td class="sm-hide">${esc(x.next || '')}</td></tr>`).join('');
    $('#dealsTable').innerHTML = head + '<tbody>' + (body || '<tr><td colspan="7" class="empty">No deals in this view.</td></tr>') + '</tbody>';
    document.querySelectorAll('#dealFilters .chip').forEach((b) => b.onclick = () => { DEAL_FILTER = b.dataset.f; renderDeals(deals, p); });
  }

  function renderEmail(e, p) {
    const box = (title, addr, s, now, folders) => `<div class="mbox"><h3>${title} <span>${esc(addr)}</span></h3><div class="trio"><div><b>${(s.received || 0).toLocaleString('en-US')}</b><small>Received</small></div><div><b>${(s.unread || 0).toLocaleString('en-US')}</b><small>Unread</small></div><div><b>${s.sent != null ? s.sent : (now ?? '—')}</b><small>${s.sent != null ? 'Sent' : 'In inbox now'}</small></div></div>${folders ? `<div class="folders">${Object.entries(folders).map(([k, v]) => `<span>${esc(k)} ${v}</span>`).join('')}</div>` : ''}${s.sent != null && now != null ? `<p class="tiny muted" style="margin:8px 0 0">${now.toLocaleString('en-US')} threads still in the inbox</p>` : ''}</div>`;
    $('#email').innerHTML = box('Gmail', e.gmail.address, e.gmail[PERIOD] || {}, e.gmail.inboxNow) + box('Business mail', e.hostinger.address, e.hostinger[PERIOD] || {}, e.hostinger.inboxNow, (e.hostinger[PERIOD] || {}).byFolder);
    $('#emailLabel').textContent = p.label;
  }

  function renderNeeds(items) {
    $('#needs').innerHTML = items.length ? items.map((n) => `<li>${n.link ? `<a href="${esc(n.link)}" target="_blank" rel="noopener">${esc(n.subject)}</a>` : esc(n.subject)}<div class="meta">${esc(n.from)} · ${esc(n.where || n.mailbox)} · ${esc(n.date)}</div></li>`).join('') : '<li class="empty">Nothing waiting.</li>';
  }

  function renderSpend(receipts, expenses, p) {
    const r = receipts.filter((x) => inP(x.date, p));
    const by = {}; r.forEach((x) => { by[x.vendor] = (by[x.vendor] || 0) + 1; });
    const ex = {}; expenses.filter((x) => inP(x.date, p)).forEach((x) => { ex[x.vendor] = (ex[x.vendor] || 0) + x.amount; });
    const vendors = [...new Set([...Object.keys(by), ...Object.keys(ex)])].sort((a, b) => (ex[b] || 0) - (ex[a] || 0) || (by[b] || 0) - (by[a] || 0));
    $('#spend').innerHTML = vendors.length ? vendors.map((v) => `<div class="vendor"><span>${esc(v)} <span class="muted">${by[v] ? by[v] + ' receipt' + (by[v] > 1 ? 's' : '') : ''}</span></span><b>${ex[v] ? J(ex[v]) : '<span class="muted" style="font-weight:400">amount not logged</span>'}</b></div>`).join('') : '<p class="empty">No receipts or expenses in this period.</p>';
    $('#spendLabel').textContent = r.length + ' receipt' + (r.length === 1 ? '' : 's') + ' · ' + p.label;
  }

  document.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => { PERIOD = b.dataset.p; if (DATA) render(); }));

  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
