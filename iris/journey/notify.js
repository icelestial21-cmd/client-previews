/* iCelestial notifications: top-bar bell, notification centre (#/app/notifications), settings and phone/desktop push.
   Data: portal_notifications (filled by database triggers and the daily/15-minute schedules), notification_prefs, push_subscriptions. */
(function () {
  const VAPID = 'BP4jTc6-8IhDZNdYMxkAIwRH7_L5JUfUTIZ8Sp-DZFLIcoPqZ8jFQLdBNqpVcVR8y4YZwug7TEFx3cRKLi5FulE';
  const CATS = [
    ['messages', 'Messages', 'WhatsApp chats and contact forms', true],
    ['sales', 'Sales', 'Leads, quotes, sign-ups, referrals and deals won', false],
    ['money', 'Money', 'Invoices, payments, receipts and overdue amounts', false],
    ['work', 'Work', 'Tasks, client requests, projects and uploads', false],
    ['calendar', 'Calendar', 'Events and calls starting soon, bookings and cancellations', false],
    ['team', 'Team', 'Leave requests and decisions, new members', false],
    ['plan', 'Plan', 'Morning briefing and strategy reviews due', false],
    ['account', 'Account', 'Your free trial and plan', false]
  ];
  const CAT_NAME = Object.fromEntries(CATS.map(c => [c[0], c[1]]));
  const CAT_IC = {
    messages:'<path d="M4 5.5h16v10.5H9l-5 4z"/>',
    sales:'<path d="M4 18l5-5 3.5 3.5L20 9"/><path d="M15 9h5v5"/>',
    money:'<circle cx="12" cy="12" r="8.5"/><path d="M14.8 8.8c-.6-.8-1.6-1.3-2.8-1.3-1.7 0-2.8.9-2.8 2.2 0 3 5.8 1.6 5.8 4.6 0 1.3-1.2 2.2-3 2.2-1.3 0-2.4-.5-3-1.4M12 6v1.5M12 16.5V18"/>',
    work:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 12l3 3 5-6"/>',
    calendar:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
    team:'<circle cx="8" cy="9" r="3"/><circle cx="17" cy="10" r="2.5"/><path d="M2.5 19c.5-3 2.7-4.8 5.5-4.8S13 16 13.5 19"/>',
    plan:'<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3.5"/>',
    account:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.7-3.6 3.5-6 7-6s6.3 2.4 7 6"/>'
  };
  const BELL = '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>';

  let sb = null, uid = null, isStaff = false, items = [], prefs = null, chan = null, panelOpen = false, filter = 'all', primed = null;

  const svg = (d, c) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.7'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); if (c) s.setAttribute('class', c); s.innerHTML = d; return s; };
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
    }
    kids.flat(Infinity).forEach(k => { if (k == null || k === false) return; e.append(k.nodeType ? k : document.createTextNode(String(k))); });
    return e;
  }
  const toast = m => { const t = document.getElementById('toast'); if (t) { t.textContent = m; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 3200); } };
  const unread = () => items.filter(n => !n.read_at).length;
  const ago = iso => { const s = (Date.now() - new Date(iso)) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago'; const d = Math.floor(s / 86400); return d === 1 ? 'yesterday' : d < 7 ? d + ' days ago' : new Date(iso).toLocaleDateString('en-JM', { day:'numeric', month:'short' }); };
  const hrefFor = l => !l ? '#/app' : l.startsWith('#') ? l : l.startsWith('http') || l.startsWith('/') ? l : '#/app/' + (l === 'payments' ? 'billing' : l);
  const catOf = n => n.category || 'work';
  const muted = c => !!(prefs && (prefs.muted || []).includes(c));
  const pushMuted = c => !!(prefs && (prefs.push_muted || []).includes(c));
  const cats = () => CATS.filter(c => isStaff || !c[3]);

  /* ---------- badge ---------- */
  function paint() {
    const u = unread();
    document.querySelectorAll('.nt-badge, .nt-count').forEach(b => { b.textContent = u > 99 ? '99+' : String(u); b.hidden = !u; });
    document.querySelectorAll('.nt-bell').forEach(b => b.setAttribute('aria-label', u ? `Notifications, ${u} unread` : 'Notifications'));
    if ('setAppBadge' in navigator) { try { u ? navigator.setAppBadge(u) : navigator.clearAppBadge(); } catch (_) {} }
    const pl = document.querySelector('.nt-pop .nt-list'); if (pl) pl.replaceWith(listNode(items.slice(0, 12), true));
    const pg = document.querySelector('.nt-page'); if (pg && pg._redraw) pg._redraw();
  }

  /* ---------- data ---------- */
  async function load() {
    const [{ data:n }, { data:p }] = await Promise.all([
      sb.from('portal_notifications').select('*').eq('user_id', uid).order('created_at', { ascending:false }).limit(100),
      sb.from('notification_prefs').select('*').eq('user_id', uid).maybeSingle()
    ]);
    items = n || []; prefs = p || { user_id:uid, muted:[], push_muted:[], quiet_start:null, quiet_end:null };
    paint();
  }
  function prime(client, user, staff) {
    if (!client || !user) return;
    if (uid === user.id && primed) return primed;
    sb = client; uid = user.id; isStaff = !!staff;
    if (chan) { try { sb.removeChannel(chan); } catch (_) {} chan = null; }
    chan = sb.channel('nt-' + uid)
      .on('postgres_changes', { event:'INSERT', schema:'public', table:'portal_notifications', filter:'user_id=eq.' + uid }, ({ new:n }) => {
        if (items.some(x => x.id === n.id)) return;
        items.unshift(n); paint();
        if (document.visibilityState === 'visible') toast(n.title);
      })
      .on('postgres_changes', { event:'UPDATE', schema:'public', table:'portal_notifications', filter:'user_id=eq.' + uid }, ({ new:n }) => {
        const i = items.findIndex(x => x.id === n.id); if (i >= 0) { items[i] = n; paint(); }
      })
      .subscribe();
    if ('serviceWorker' in navigator && !prime._msg) {
      prime._msg = true;
      navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.type === 'open' && e.data.url) { const u = new URL(e.data.url); location.hash = u.hash || '#/app'; } });
    }
    primed = load().catch(e => console.warn('notifications', e));
    return primed;
  }
  function reset() { if (chan && sb) { try { sb.removeChannel(chan); } catch (_) {} } chan = null; uid = null; items = []; prefs = null; primed = null; paint(); }

  async function markRead(ids) {
    const now = new Date().toISOString();
    items.forEach(n => { if (!n.read_at && (!ids || ids.includes(n.id))) n.read_at = now; });
    paint();
    const { error } = await sb.rpc('mark_notifications_read', { p_ids:ids || null });
    if (error) toast('Could not mark as read. Check your connection.');
  }
  async function remove(id) {
    items = items.filter(n => n.id !== id); paint();
    await sb.from('portal_notifications').delete().eq('id', id);
  }
  async function savePrefs(patch) {
    prefs = Object.assign({}, prefs, patch, { user_id:uid, updated_at:new Date().toISOString() });
    const { error } = await sb.from('notification_prefs').upsert(prefs);
    if (error) toast('Could not save. Try again.'); else toast('Saved');
  }

  /* ---------- push on this device ---------- */
  const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const b64 = s => { const p = '='.repeat((4 - s.length % 4) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(c => c.charCodeAt(0))); };
  async function currentSub() { if (!pushSupported()) return null; const reg = await navigator.serviceWorker.getRegistration(); return reg ? reg.pushManager.getSubscription() : null; }
  async function pushState() {
    if (!pushSupported()) return isIOS() && !standalone() ? 'ios' : 'unsupported';
    if (Notification.permission === 'denied') return 'blocked';
    const s = await currentSub();
    return s ? 'on' : 'off';
  }
  async function enablePush() {
    if (!pushSupported()) { toast(isIOS() ? 'On iPhone, add iCelestial to your Home Screen first, then turn this on from the app.' : 'This browser cannot show notifications.'); return false; }
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') { toast('Notifications are blocked. Allow them in your browser settings for icelestial.com.'); return false; }
    let reg = await navigator.serviceWorker.getRegistration();
    if (!reg) reg = await navigator.serviceWorker.register('/sw.js', { scope:'/' });
    await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:b64(VAPID) });
    const j = sub.toJSON();
    const { error } = await sb.rpc('save_push_subscription', { p_endpoint:j.endpoint, p_p256dh:j.keys.p256dh, p_auth:j.keys.auth, p_ua:navigator.userAgent });
    if (error) { toast('Could not turn on notifications. Try again.'); return false; }
    toast('Notifications are on for this device');
    return true;
  }
  async function disablePush() {
    const s = await currentSub();
    if (s) { await sb.from('push_subscriptions').delete().eq('endpoint', s.endpoint); await s.unsubscribe(); }
    toast('Notifications are off for this device');
  }

  /* ---------- list ---------- */
  function itemNode(n, compact) {
    const c = catOf(n);
    const open = () => { if (!n.read_at) markRead([n.id]); closePanel(); location.hash = hrefFor(n.link); };
    return h('li', { class:'nt-item' + (n.read_at ? '' : ' unread') + (n.severity === 'urgent' ? ' urgent' : n.severity === 'warn' ? ' warn' : '') },
      h('button', { type:'button', class:'nt-open', onclick:open },
        h('span', { class:'nt-ic nt-' + c, 'aria-hidden':'true' }, svg(CAT_IC[c] || CAT_IC.work)),
        h('span', { class:'nt-tx' },
          h('b', null, n.title),
          n.body ? h('span', { class:'nt-body' }, n.body) : null,
          h('small', null, h('span', null, CAT_NAME[c] || 'Update'), h('time', { datetime:n.created_at }, ago(n.created_at))))),
      compact ? null : h('div', { class:'nt-acts' },
        !n.read_at ? h('button', { type:'button', class:'nt-mini', onclick:() => markRead([n.id]) }, 'Mark read') : null,
        h('button', { type:'button', class:'nt-mini', 'aria-label':'Remove ' + n.title, onclick:() => remove(n.id) }, 'Remove')));
  }
  function listNode(list, compact) {
    if (!list.length) return h('div', { class:'nt-list nt-empty' }, svg(BELL, 'nt-empty-ic'), h('b', null, 'You’re all caught up'), h('span', null, 'New requests, payments, messages and reminders show up here.'));
    if (compact) return h('ul', { class:'nt-list' }, list.map(n => itemNode(n, true)));
    const d0 = new Date(); d0.setHours(0, 0, 0, 0); const d1 = new Date(d0 - 86400000);
    const groups = [['Today', list.filter(n => new Date(n.created_at) >= d0)], ['Yesterday', list.filter(n => new Date(n.created_at) >= d1 && new Date(n.created_at) < d0)], ['Earlier', list.filter(n => new Date(n.created_at) < d1)]].filter(g => g[1].length);
    return h('div', { class:'nt-list' }, groups.map(([t, g]) => h('section', { class:'nt-group' }, h('h3', null, t), h('ul', null, g.map(n => itemNode(n, false))))));
  }

  /* ---------- bell + popover ---------- */
  function closePanel() { panelOpen = false; document.querySelectorAll('.nt-pop').forEach(p => p.remove()); document.querySelectorAll('.nt-bell').forEach(b => b.setAttribute('aria-expanded', 'false')); document.removeEventListener('pointerdown', outside, true); }
  function outside(e) { if (!e.target.closest('.nt-pop') && !e.target.closest('.nt-bell')) closePanel(); }
  async function openPanel(btn) {
    panelOpen = true; btn.setAttribute('aria-expanded', 'true');
    const st = await pushState();
    const pop = h('div', { class:'nt-pop', role:'dialog', 'aria-label':'Notifications' },
      h('div', { class:'nt-pop-head' }, h('b', null, 'Notifications'), unread() ? h('button', { type:'button', class:'nt-mini', onclick:() => markRead(null) }, 'Mark all read') : null),
      st === 'off' && uid ? h('div', { class:'nt-nudge' }, h('span', null, 'Get these on this device, even when iCelestial is closed.'), h('button', { type:'button', class:'btn sm', onclick:async e => { e.currentTarget.disabled = true; if (await enablePush()) e.currentTarget.closest('.nt-nudge').remove(); else e.currentTarget.disabled = false; } }, 'Turn on')) : null,
      listNode(items.slice(0, 12), true),
      h('a', { class:'nt-pop-foot', href:'#/app/notifications', onclick:closePanel }, 'All notifications and settings'));
    btn.parentElement.append(pop);
    document.addEventListener('pointerdown', outside, true);
    const f = pop.querySelector('.nt-open, button'); if (f && matchMedia('(min-width:821px)').matches) f.focus();
  }
  function bell() {
    const u = unread();
    const b = h('button', { type:'button', class:'nt-bell', 'aria-haspopup':'dialog', 'aria-expanded':'false', 'aria-label':u ? `Notifications, ${u} unread` : 'Notifications',
      onclick:e => { const t = e.currentTarget; if (panelOpen) closePanel(); else openPanel(t); },
      onkeydown:e => { if (e.key === 'Escape') closePanel(); } },
      svg(BELL), h('span', { class:'nt-badge', hidden:!u }, u > 99 ? '99+' : String(u)));
    panelOpen = false;
    return h('div', { class:'nt-wrap' }, b);
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && panelOpen) closePanel(); });
  window.addEventListener('hashchange', closePanel);

  /* ---------- page ---------- */
  function view() {
    const page = h('div', { class:'nt-page' });
    const pushBox = h('div', { class:'nt-push' }, h('span', null, 'Checking this device…'));
    async function drawPush() {
      const st = await pushState();
      const msg = {
        on:['On for this device', 'Alerts reach you here even when iCelestial is closed.'],
        off:['Off for this device', 'Turn on to get alerts on this phone or computer, even when iCelestial is closed.'],
        blocked:['Blocked in this browser', 'Allow notifications for icelestial.com in your browser’s site settings, then come back here.'],
        ios:['Add to Home Screen first', 'On iPhone and iPad: tap Share, then Add to Home Screen. Open iCelestial from there and turn notifications on.'],
        unsupported:['Not available in this browser', 'Use Chrome, Edge, Safari or Firefox, or install the app.']
      }[st];
      pushBox.replaceChildren(
        h('div', { class:'nt-push-tx' }, h('b', null, msg[0]), h('span', null, msg[1])),
        h('div', { class:'nt-push-acts' },
          st === 'off' ? h('button', { type:'button', class:'btn', onclick:async () => { await enablePush(); drawPush(); } }, 'Turn on notifications') : null,
          st === 'on' ? [h('button', { type:'button', class:'btn ghost sm', onclick:async () => { const { error } = await sb.rpc('notify_test'); if (error) toast('Could not send a test.'); else toast('Test sent. It should arrive in a few seconds.'); } }, 'Send a test'),
            h('button', { type:'button', class:'btn ghost sm', onclick:async () => { await disablePush(); drawPush(); } }, 'Turn off')] : null));
    }
    function settings() {
      const hours = [h('option', { value:'' }, 'Off')].concat([...Array(24).keys()].map(i => h('option', { value:String(i) }, new Date(2026, 0, 1, i).toLocaleTimeString('en-US', { hour:'numeric' }))));
      const sel = (val, on) => { const s = h('select', { class:'nt-sel', onchange:e => on(e.target.value === '' ? null : Number(e.target.value)) }, hours.map(o => o.cloneNode(true))); s.value = val == null ? '' : String(val); return s; };
      const qs = sel(prefs.quiet_start, v => savePrefs({ quiet_start:v, quiet_end:v == null ? null : (prefs.quiet_end == null ? 7 : prefs.quiet_end) }));
      const qe = sel(prefs.quiet_end, v => savePrefs({ quiet_end:v, quiet_start:v == null ? null : (prefs.quiet_start == null ? 22 : prefs.quiet_start) }));
      const tog = (on, label, flip) => h('label', { class:'nt-tog' }, h('input', { type:'checkbox', checked:on, onchange:flip }), h('span', { class:'sr' }, label));
      return h('section', { class:'panel nt-settings' },
        h('header', null, h('h2', null, 'Settings'), h('p', { class:'nt-sub' }, 'Choose what you hear about. Urgent items, like a receipt to check or a call about to start, always come through.')),
        h('div', { class:'nt-cat-head', 'aria-hidden':'true' }, h('span', null, ''), h('span', null, 'Show'), h('span', null, 'Push')),
        h('ul', { class:'nt-cats' }, cats().map(([id, name, desc]) => h('li', null,
          h('span', { class:'nt-ic nt-' + id, 'aria-hidden':'true' }, svg(CAT_IC[id])),
          h('span', { class:'nt-cat-tx' }, h('b', null, name), h('small', null, desc)),
          tog(!muted(id), `Show ${name} notifications`, e => { const m = new Set(prefs.muted || []); e.target.checked ? m.delete(id) : m.add(id); savePrefs({ muted:[...m] }); redraw(); }),
          tog(!muted(id) && !pushMuted(id), `Push ${name} notifications`, e => { const m = new Set(prefs.push_muted || []); e.target.checked ? m.delete(id) : m.add(id); savePrefs({ push_muted:[...m] }); })))),
        h('div', { class:'nt-quiet' }, h('b', null, 'Quiet hours'), h('span', null, 'No push alerts between'), qs, h('span', null, 'and'), qe, h('small', null, 'Jamaica time. Everything still shows in the bell.')));
    }
    function redraw() {
      const visible = filter === 'all' ? items : filter === 'unread' ? items.filter(n => !n.read_at) : items.filter(n => catOf(n) === filter);
      const present = cats().filter(c => items.some(n => catOf(n) === c[0]));
      page.replaceChildren(
        h('section', { class:'panel nt-device' }, h('header', null, h('h2', null, 'This device')), pushBox),
        h('section', { class:'panel nt-feed' },
          h('header', { class:'nt-feed-head' }, h('h2', null, 'All notifications'), unread() ? h('button', { type:'button', class:'btn ghost sm', onclick:() => markRead(null) }, `Mark all read (${unread()})`) : null),
          h('div', { class:'nt-chips', role:'group', 'aria-label':'Filter notifications' },
            [['all', 'All'], ['unread', 'Unread']].concat(present.map(c => [c[0], c[1]])).map(([id, l]) =>
              h('button', { type:'button', class:'nt-chip', 'aria-pressed':String(filter === id), onclick:() => { filter = id; redraw(); } }, l, id === 'unread' && unread() ? h('span', null, String(unread())) : null))),
          listNode(visible, false)),
        prefs ? settings() : null);
    }
    page._redraw = redraw;
    redraw(); drawPush();
    if (!primed && window.ICEL_LIVE_PRIME) window.ICEL_LIVE_PRIME();
    else if (primed) primed.then(() => { redraw(); });
    return page;
  }

  window.ICEL_NOTIFY = { prime, reset, bell, view, unread, enablePush, pushState, markRead, _items:() => items };
})();
