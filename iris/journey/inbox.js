/* WhatsApp inbox for the iCelestial team, built on the existing WhatsApp Business connection
   (wa-webhook stores every message in wa_messages; wa-send replies inside WhatsApp's 24-hour window).
   window.ICEL_INBOX.view(api) draws the page; .count() is the number of chats waiting for a reply. */
(() => {
'use strict';
const IB = window.ICEL_INBOX = {};
let sb = null, A = null, el = null, ch = null;
const S = { rows:[], leads:{}, optout:{}, sel:null, filter:'all', q:'', loaded:false, drafts:{}, mobileOpen:false, sending:false };
const DAY = 864e5, WINDOW = DAY;
const fmtTime = iso => new Date(iso).toLocaleTimeString([], { hour:'numeric', minute:'2-digit' });
const fmtWhen = iso => { const d = new Date(iso), n = new Date(); if (d.toDateString() === n.toDateString()) return fmtTime(iso); const y = new Date(n - DAY); if (d.toDateString() === y.toDateString()) return 'Yesterday'; return d.toLocaleDateString([], { day:'numeric', month:'short' }); };
const dayLabel = iso => { const d = new Date(iso), n = new Date(); if (d.toDateString() === n.toDateString()) return 'Today'; if (d.toDateString() === new Date(n - DAY).toDateString()) return 'Yesterday'; return d.toLocaleDateString([], { weekday:'long', day:'numeric', month:'long' }); };
const initials = s => { const w = String(s || '').replace(/[^A-Za-z\s]/g, ' ').trim().split(/\s+/).filter(Boolean); return w.length ? (w[0][0] + (w[1] ? w[1][0] : '')).toUpperCase() : '#'; };
const prettyPhone = p => { const d = String(p || '').replace(/\D/g, ''); return d.length === 11 && d[0] === '1' ? `+1 ${d.slice(1, 4)} ${d.slice(4, 7)} ${d.slice(7)}` : p; };

function threads() {
  const by = {};
  S.rows.forEach(m => { (by[m.phone_e164] = by[m.phone_e164] || []).push(m); });
  return Object.entries(by).map(([phone, msgs]) => {
    msgs.sort((a, b) => a.created_at < b.created_at ? -1 : 1);
    const last = msgs[msgs.length - 1], lastIn = [...msgs].reverse().find(m => m.direction === 'in');
    const name = [...msgs].reverse().find(m => m.contact_name)?.contact_name || (S.leads[phone] && S.leads[phone].name) || null;
    const waiting = msgs.filter(m => m.direction === 'in' && m.handled === false).length;
    const open = lastIn ? Date.now() - new Date(lastIn.created_at) < WINDOW : false;
    return { phone, msgs, last, lastIn, name, waiting, open, lead:S.leads[phone] || null, optedOut:!!S.optout[phone] };
  }).sort((a, b) => (b.waiting > 0) - (a.waiting > 0) || (a.last.created_at < b.last.created_at ? 1 : -1));
}
IB.count = () => threads().filter(t => t.waiting).length;
IB.badge = () => badge();

async function load() {
  const since = new Date(Date.now() - 120 * DAY).toISOString();
  const [msgs, leads, opt] = await Promise.all([
    sb.from('wa_messages').select('id,phone_e164,direction,body,status,contact_name,sent_by,handled,created_at').gte('created_at', since).order('created_at', { ascending:false }).limit(3000),
    sb.from('wa_leads').select('phone_e164,name,business,need,budget,ref_code,created_at').order('created_at', { ascending:false }).limit(500),
    sb.from('wa_optout').select('phone_e164')]);
  if (msgs.error) throw msgs.error;
  S.rows = msgs.data || [];
  S.leads = {}; (leads.data || []).forEach(l => { if (!S.leads[l.phone_e164]) S.leads[l.phone_e164] = l; });
  S.optout = {}; (opt.data || []).forEach(o => { S.optout[o.phone_e164] = true; });
  S.loaded = true; badge();
}
function badge() {
  const n = IB.count();
  document.querySelectorAll('a[href="#/app/inbox"]').forEach(a => { let b = a.querySelector('.nav-badge'); if (!n) { if (b) b.remove(); return; } if (!b) { b = document.createElement('span'); b.className = 'nav-badge'; a.append(b); } b.textContent = n > 99 ? '99+' : String(n); b.setAttribute('aria-label', `${n} waiting`); });
}
/* Called after sign-in so the sidebar badge is right on every page. */
IB.prime = async (client) => { sb = client; try { await load(); listen(); } catch (e) { /* not staff, or WhatsApp tables not readable */ } };
function listen() {
  if (ch || !sb) return;
  let t = null;
  ch = sb.channel('wa-inbox-' + Math.random().toString(36).slice(2))
    .on('postgres_changes', { event:'*', schema:'public', table:'wa_messages' }, () => { clearTimeout(t); t = setTimeout(async () => { try { await load(); if (IB.redraw) IB.redraw(true); } catch (e) {} }, 400); })
    .subscribe();
}

IB.view = api => {
  A = api; el = api.el; sb = sb || api.sb;
  const root = el('div', { class:'ib' });
  let listBox, convBox;
  const draw = keepScroll => {
    const ts = threads();
    if (!S.sel && ts.length && window.innerWidth > 900) S.sel = ts[0].phone;
    const sel = ts.find(t => t.phone === S.sel) || null;
    const ls = listBox ? listBox.querySelector('.ib-list') : null, lsTop = ls ? ls.scrollTop : 0;
    const msgsEl = convBox ? convBox.querySelector('.ib-msgs') : null; const atBottom = !msgsEl || msgsEl.scrollHeight - msgsEl.scrollTop - msgsEl.clientHeight < 60, msTop = msgsEl ? msgsEl.scrollTop : 0;
    const active = document.activeElement && root.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    root.textContent = '';
    root.classList.toggle('conv-open', !!(sel && S.mobileOpen));
    listBox = list(ts); convBox = conv(sel);
    root.append(listBox, convBox);
    const nl = listBox.querySelector('.ib-list'); if (nl && keepScroll) nl.scrollTop = lsTop;
    const nm = convBox.querySelector('.ib-msgs'); if (nm) nm.scrollTop = atBottom || !keepScroll ? nm.scrollHeight : msTop;
    if (active) { const f = root.querySelector(`[data-k="${active}"]`); if (f) { f.focus(); if (f.setSelectionRange && f.value) f.setSelectionRange(f.value.length, f.value.length); } }
    badge();
  };
  IB.redraw = keep => { if (root.isConnected) draw(keep); };

  function list(ts) {
    const q = S.q.trim().toLowerCase();
    const counts = { all:ts.length, waiting:ts.filter(t => t.waiting).length, leads:ts.filter(t => t.lead).length, open:ts.filter(t => t.open).length };
    const shown = ts.filter(t => (S.filter === 'all' || (S.filter === 'waiting' && t.waiting) || (S.filter === 'leads' && t.lead) || (S.filter === 'open' && t.open)) &&
      (!q || [t.name, t.phone, t.lead && t.lead.business, t.last.body].join(' ').toLowerCase().includes(q)));
    const chip = (id, l) => el('button', { type:'button', class:'ib-chip', 'aria-pressed':String(S.filter === id), onclick:() => { S.filter = id; draw(); } }, l, el('span', null, String(counts[id])));
    return el('section', { class:'ib-side', 'aria-label':'Conversations' },
      el('div', { class:'ib-side-head' },
        el('input', { type:'search', class:'ib-search', placeholder:'Search name, number or message', 'aria-label':'Search conversations', value:S.q, 'data-k':'search', oninput:e => { S.q = e.target.value; draw(true); } }),
        el('div', { class:'ib-chips', role:'group', 'aria-label':'Filter' }, chip('all', 'All'), chip('waiting', 'Needs reply'), chip('open', 'Can reply'), chip('leads', 'Leads'))),
      el('div', { class:'ib-list', role:'list' }, !S.loaded ? el('div', { class:'ib-empty' }, 'Loading conversations…')
        : shown.length ? shown.map(t => {
            const who = t.name || prettyPhone(t.phone);
            const pre = t.last.direction === 'out' ? (t.last.sent_by ? 'You: ' : 'Auto: ') : '';
            return el('button', { type:'button', role:'listitem', class:'ib-thread' + (t.phone === S.sel ? ' on' : '') + (t.waiting ? ' waiting' : ''), onclick:() => { S.sel = t.phone; S.mobileOpen = true; draw(true); } },
              el('span', { class:'ib-av', 'aria-hidden':'true' }, initials(t.name || '')),
              el('span', { class:'ib-tx' }, el('span', { class:'ib-row1' }, el('b', null, who), el('time', null, fmtWhen(t.last.created_at))),
                el('span', { class:'ib-row2' }, el('span', { class:'ib-prev' }, pre + (t.last.body || '').replace(/\s+/g, ' ')), t.waiting ? el('span', { class:'ib-count', 'aria-label':`${t.waiting} waiting` }, String(t.waiting)) : null),
                t.lead || t.optedOut ? el('span', { class:'ib-tags' }, t.lead ? el('span', { class:'ib-tag lead' }, 'Lead') : null, t.optedOut ? el('span', { class:'ib-tag' }, 'Opted out') : null) : null));
          }) : el('div', { class:'ib-empty' }, S.filter === 'waiting' ? 'Nothing waiting. Every chat has an answer.' : 'No conversations match.')));
  }

  function conv(t) {
    if (!t) return el('section', { class:'ib-conv ib-none' }, el('div', null, el('h2', null, 'WhatsApp inbox'), el('p', null, S.loaded && !S.rows.length ? 'No WhatsApp messages yet. When someone messages +1 876 487 6913 it appears here.' : 'Choose a conversation to read and reply.')));
    const who = t.name || prettyPhone(t.phone);
    const left = t.lastIn ? Math.max(0, WINDOW - (Date.now() - new Date(t.lastIn.created_at))) : 0;
    const hrs = Math.floor(left / 36e5), mins = Math.floor(left % 36e5 / 6e4);
    let lastDay = '';
    const bubbles = t.msgs.map(m => {
      const d = dayLabel(m.created_at), sep = d !== lastDay ? el('div', { class:'ib-day' }, el('span', null, d)) : null; lastDay = d;
      const auto = m.direction === 'out' && !m.sent_by;
      const tick = m.direction === 'out' ? ({ read:'Read', delivered:'Delivered', sent:'Sent', failed:'Not delivered' })[m.status] || '' : '';
      return [sep, el('div', { class:`ib-msg ${m.direction}${auto ? ' auto' : ''}${m.status === 'failed' ? ' failed' : ''}${m.direction === 'in' && m.handled === false ? ' waiting' : ''}` },
        auto ? el('span', { class:'ib-auto' }, 'Auto-reply') : null,
        el('div', { class:'ib-body' }, m.body || ''),
        el('div', { class:'ib-meta' }, fmtTime(m.created_at), tick ? el('span', { class:'ib-tick ' + m.status }, tick) : null))];
    });
    const ta = el('textarea', { rows:2, 'data-k':'compose-' + t.phone, placeholder:t.open ? 'Type a reply. Enter sends, Shift+Enter adds a line.' : 'The 24-hour reply window is closed', disabled:!t.open || t.optedOut, 'aria-label':`Reply to ${who}`, maxlength:'1500',
      oninput:e => { S.drafts[t.phone] = e.target.value; },
      onkeydown:e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(t, ta); } } });
    ta.value = S.drafts[t.phone] || '';
    const sendBtn = el('button', { class:'btn primary', type:'button', disabled:!t.open || t.optedOut || S.sending, onclick:() => send(t, ta) }, S.sending ? 'Sending…' : 'Send');
    const L = t.lead;
    return el('section', { class:'ib-conv', 'aria-label':`Conversation with ${who}` },
      el('header', { class:'ib-conv-head' },
        el('button', { class:'ib-back', type:'button', 'aria-label':'Back to conversations', onclick:() => { S.mobileOpen = false; draw(true); } }, '‹'),
        el('span', { class:'ib-av lg', 'aria-hidden':'true' }, initials(t.name || '')),
        el('div', { class:'ib-who' }, el('b', null, who), el('small', null, prettyPhone(t.phone), t.optedOut ? ' · opted out of updates' : '')),
        el('span', { class:'ib-window ' + (t.open ? 'open' : 'closed'), title:'WhatsApp lets businesses send free-form replies for 24 hours after the customer’s last message' }, t.open ? `Reply window: ${hrs ? hrs + ' h ' : ''}${mins} min left` : 'Reply window closed'),
        el('div', { class:'ib-acts' },
          t.waiting ? el('button', { class:'btn sm', type:'button', onclick:() => markDone(t) }, 'Mark as answered') : null,
          el('button', { class:'btn sm', type:'button', onclick:() => addDeal(t) }, 'Add to Sales'),
          el('a', { class:'btn ghost sm', href:`https://wa.me/${t.phone.replace(/\D/g, '')}`, target:'_blank', rel:'noopener' }, 'Open in WhatsApp'))),
      L ? el('div', { class:'ib-lead' }, el('b', null, 'Lead from the WhatsApp quote questions'), el('span', null, [L.business && `Business: ${L.business}`, L.need && `Needs: ${L.need}`, L.budget && `Budget: ${L.budget}`, L.ref_code && `Ambassador: ${L.ref_code}`].filter(Boolean).join(' · ') || 'No answers saved')) : null,
      el('div', { class:'ib-msgs', 'aria-live':'polite' }, bubbles),
      el('footer', { class:'ib-compose' },
        !t.open ? el('p', { class:'ib-closed' }, 'It’s been more than 24 hours since their last message, so WhatsApp only allows an approved template. Send one from WhatsApp Business, or wait for them to write back.') : null,
        el('div', { class:'ib-composer' }, ta, sendBtn)));
  }

  async function send(t, ta) {
    const text = (ta.value || '').trim(); if (!text || S.sending) return;
    S.sending = true; draw(true);
    const { data, error } = await sb.functions.invoke('wa-send', { body:{ phone:t.phone, text } });
    let err = data && data.error ? data : null;
    if (!err && error) { try { err = await error.context.json(); } catch (e) { err = { message:'Could not send. Check your connection and try again.' }; } }
    S.sending = false;
    if (err) { A.toast(err.message || ({ window_closed:'The 24-hour reply window is closed.', no_token:'WhatsApp isn’t connected on the server yet.', staff_only:'Only executives can reply from here.' })[err.error] || 'WhatsApp didn’t accept that message.'); draw(true); return; }
    S.drafts[t.phone] = ''; A.toast('Sent'); try { await load(); } catch (e) {} draw();
  }
  async function markDone(t) {
    const { error } = await sb.from('wa_messages').update({ handled:true }).eq('phone_e164', t.phone).eq('direction', 'in').eq('handled', false);
    if (error) return A.toast(error.message || 'Could not update that chat.');
    t.msgs.forEach(m => { if (m.direction === 'in') m.handled = true; }); S.rows.forEach(m => { if (m.phone_e164 === t.phone && m.direction === 'in') m.handled = true; });
    A.toast('Marked as answered'); draw(true);
  }
  async function addDeal(t) {
    const org = window.ICEL_OFFICE && window.ICEL_OFFICE.org();
    if (!org) return A.toast('Your workspace isn’t loaded yet. Refresh and try again.');
    const name = ((t.lead && t.lead.business) || t.name || prettyPhone(t.phone)) + ' · WhatsApp';
    const { data:{ user } } = await sb.auth.getUser();
    const { error } = await sb.from('crm_deals').insert({ owner_id:user.id, org_id:org.id, pipeline:'main', name:name.slice(0, 160), stage:'Lead', value_jmd:0, source:'WhatsApp' });
    if (error) return A.toast(error.message || 'Could not add the deal.');
    A.toast('Added to Sales as a new lead');
  }

  if (!S.loaded) load().then(() => draw(), e => { root.textContent = ''; root.append(el('div', { class:'ib-empty' }, 'Could not load WhatsApp messages: ' + (e.message || e))); });
  listen();
  draw();
  return root;
};
})();
