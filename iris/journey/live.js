/* iCelestial live mode: connects the site to the iCelestial Portal Supabase project.
   On icelestial.com, next.icelestial.com and the workers.dev address it uses real accounts and data;
   everywhere else (GitHub preview, local tests) the prototype keeps its sample data.
   Add ?live=0 to force the prototype, ?live=1 to force live mode. */
(() => {
'use strict';
const SB_URL = 'https://fiozgamkvcwtumanaqnh.supabase.co';
const SB_KEY = 'sb_publishable_pp4hqLS7tIuA_lS20brv2g_AVaTTAZo';
const qs = new URLSearchParams(location.search);
const hostLive = /(^|\.)icelestial\.com$/.test(location.hostname) || /\.workers\.dev$/.test(location.hostname);
const on = qs.get('live') === '1' || (hostLive && qs.get('live') !== '0');
const LIVE = window.ICEL_LIVE = { on };
if (!on) return;

/* Project stages as stored in projects.stage (0–4) */
const DB_STAGES = ['Brief', 'Design', 'Build', 'Review', 'Live'];
const SITE_TYPE = { business:'biz', store:'shop', booking:'book', league:'biz' };
let A, sb, D = { profile:null, projects:[], payments:[], documents:[], checklist:[], notes:[], requests:[], uploads:[], bank:'', staff:false };

const errText = e => (e && (e.message || e.error_description || e.error)) || 'Something went wrong. Try again.';
async function safe(p, fallback) { try { const r = await p; if (r && r.error) throw r.error; return r ? r.data : fallback; } catch (e) { console.warn(e); return fallback; } }

LIVE.init = async api => {
  A = api;
  const bar = document.querySelector('.demo-bar'); if (bar) bar.style.display = 'none'; document.body.classList.add('is-live');
  document.title = 'iCelestial: websites, audits, Academy and your workspace';
  try { await new Promise((ok, bad) => { const t = document.createElement('script'); t.src = '../vendor/supabase.js'; t.onload = ok; t.onerror = bad; document.head.append(t); }); } catch (e) { /* handled below */ }
  if (!window.supabase || !window.supabase.createClient) { A.toast('Could not load sign-in. Refresh the page.'); A.render(); return; }
  sb = window.supabase.createClient(SB_URL, SB_KEY, { auth:{ persistSession:true, autoRefreshToken:true, detectSessionInUrl:true, flowType:'implicit' } });
  // Invite and password-reset links land with tokens in the address; supabase-js reads them, then we tidy the URL.
  const p = location.pathname.replace(/\/+$/, '');
  const fromLink = /access_token=|type=(invite|recovery|signup|magiclink)/.test(location.hash);
  const { data:{ session } } = await sb.auth.getSession();
  sb.auth.onAuthStateChange(async (ev, s) => {
    if (ev === 'PASSWORD_RECOVERY') { setPasswordDrawer('Choose a new password'); }
    if (ev === 'SIGNED_OUT') { clearUser(); A.render(); }
    if (ev === 'SIGNED_IN' && s && !(A.S.user && A.S.user.id === s.user.id)) { await load(s.user); if (D.staff && !location.hash.startsWith('#/admin')) go(); else if (!location.hash.startsWith('#/app') && !location.hash.startsWith('#/admin')) { location.hash = '#/app'; } else A.render(); }
  });
  if (session) await load(session.user); else clearUser();
  if (fromLink) {
    const invited = /type=invite/.test(location.hash);
    history.replaceState(null, '', '/' + (D.staff ? (landing() || staffHome()) : '#/app'));
    if (invited) setPasswordDrawer('Welcome to iCelestial. Set a password for next time');
  } else if (p === '/login' || p === '/portal' || p === '/dashboard') { history.replaceState(null, '', '/' + (session ? (D.staff ? staffHome() : '#/app') : '#/login')); }
  else if (p === '/admin') { try { sessionStorage.setItem('icel-want-admin', '1'); } catch (e) {} history.replaceState(null, '', '/' + (session ? '#/app/ceo' : '#/login')); }
  else if (p === '/pricing') { history.replaceState(null, '', '/#/pricing'); }
  else if (p === '/products' || p === '/services' || p.startsWith('/services/') || p === '/store') { history.replaceState(null, '', '/#/services'); }
  A.render();
};

/* After sign-in: staff land on the CEO dashboard (or the page they were sent from), clients on their workspace. */
let leaving = false;
function landing() { if (leaving) return null; let next = null; try { next = sessionStorage.getItem('icel-next'); sessionStorage.removeItem('icel-next'); sessionStorage.removeItem('icel-want-admin'); } catch (e) {}
  if (!D.staff) return '#/app';
  if (next && next.startsWith('/') && !next.startsWith('//')) { leaving = true; location.href = next; return null; }
  return staffHome(); }
function go() { const h = landing(); if (h && !leaving) { location.hash = h; A.render(); } }
LIVE.staff = () => !!D.staff;
LIVE.sb = () => sb;
LIVE.tier = () => D.tier;
const staffHome = () => D.tier === 'manager' ? '#/app/manage' : D.tier === 'employee' ? '#/app/work' : '#/app/ceo';
LIVE.home = go;
function clearUser() { if (window.ICEL_NOTIFY) window.ICEL_NOTIFY.reset(); const S = A.S; S.user = null; S.project = null; S.audit = S.audit && S.audit.live ? S.audit : null; D = { profile:null, projects:[], payments:[], documents:[], checklist:[], notes:[], requests:[], uploads:[], bank:'', staff:false }; A.S.crm = { contacts:[], deals:[], tasks:[] }; A.save(); }

async function load(user) {
  const S = A.S;
  const [profile, projects, payments, documents, notes, requests, bank, staff, audits] = await Promise.all([
    safe(sb.from('profiles').select('id,email,first_name,last_name,display_name,onboarding').eq('id', user.id).maybeSingle(), null),
    safe(sb.from('projects').select('*').eq('owner_id', user.id).order('created_at', { ascending:false }), []),
    safe(sb.from('payments').select('*').eq('owner_id', user.id).order('created_at', { ascending:false }), []),
    safe(sb.from('documents').select('id,kind,number,title,issue_date,due_date,status,total_jmd').eq('owner_id', user.id).order('created_at', { ascending:false }), []),
    safe(sb.from('portal_notifications').select('*').eq('user_id', user.id).order('created_at', { ascending:false }).limit(30), []),
    safe(sb.from('project_requests').select('id,code,subject,details,status,created_at').eq('owner_id', user.id).order('created_at', { ascending:true }).limit(50), []),
    safe(sb.from('payment_settings').select('bank_details').limit(1).maybeSingle(), null),
    safe(sb.rpc('staff_tier'), null),
    safe(sb.from('audits').select('site_url,score,findings,created_at').eq('user_id', user.id).order('created_at', { ascending:false }).limit(1), [])
  ]);
  D = { profile, uploads:[], projects:projects || [], payments:payments || [], documents:documents || [], notes:notes || [], requests:requests || [], bank:(bank && bank.bank_details) || '', staff:!!staff, tier:staff || null, checklist:[] };
  const pr = D.projects[0];
  const [ups, chk] = await Promise.all([
    safe(sb.from('uploads').select('id,filename,size_bytes,created_at').eq('owner_id', user.id).order('created_at', { ascending:false }), []),
    pr ? safe(sb.from('checklist_items').select('*').eq('project_id', pr.id).order('position'), []) : Promise.resolve([]),
    loadCrm(user.id)]);
  D.uploads = ups || []; D.checklist = chk || [];
  const meta = user.user_metadata || {};
  const first = (profile && profile.first_name) || meta.first_name || (profile && profile.display_name) || (user.email || '').split('@')[0];
  const last = (profile && profile.last_name) || meta.last_name || '';
  const prevPlan = S.user && S.user.id === user.id ? S.plan : 'free';
  S.user = { id:user.id, first, last, email:user.email, business:meta.business || (pr && pr.name) || `${first} ${last}`.trim(), live:true, invited:false };
  S.plan = prevPlan || 'free'; applyPlan();
  const depositDue = D.payments.find(x => x.status === 'due' || x.status === 'overdue');
  S.project = pr ? { name:pr.name, stage:pr.stage, live:true, site:pr.site_url, care:pr.care_plan, careJmd:pr.care_monthly_jmd, files:[], history:[], paid:!depositDue, deposit:depositDue ? Number(depositDue.amount_jmd) - Number(depositDue.amount_paid_jmd || 0) : 0 } : null;
  S.messages = D.requests.flatMap(r => [{ from:'me', text:r.subject + (r.details && r.details !== r.subject ? ` — ${r.details}` : ''), at:r.created_at }, r.status !== 'new' ? { from:'iCelestial', text:`${r.code || 'Request'}: ${r.status === 'done' ? 'done' : 'in progress'}`, at:r.created_at } : null].filter(Boolean));
  if (!S.messages.length) S.messages = [{ from:'iCelestial', text:`Welcome, ${first}. Send us a message here and the team replies within 30 minutes during business hours.`, at:new Date().toISOString() }];
  if (D.staff && window.ICEL_HIER && window.ICEL_HIER.live()) {
    const hyd = window.ICEL_HIER.hydrate(sb, user, D.tier).catch(e => console.warn(e));
    // Executives land on the CEO dashboard, which doesn't need the team data, so it loads in the background.
    if (D.tier && D.tier !== 'executive') await hyd;
    else hyd.then(() => { if (/^#\/app\/(team|manage|work|contractor)/.test(location.hash)) A.render(); });
  }
  if (D.staff && (!D.tier || D.tier === 'executive') && window.ICEL_INBOX) window.ICEL_INBOX.prime(sb);
  if (window.ICEL_NOTIFY) window.ICEL_NOTIFY.prime(sb, user, D.staff);
  if (window.ICEL_OFFICE) { try { await window.ICEL_OFFICE.load(sb, A, user); } catch (e) { console.warn(e); } }  // staff: iCelestial's own workspace
  if (audits && audits[0]) S.audit = { url:audits[0].site_url, score:audits[0].score, findings:(audits[0].findings || []).map(f => f.txt || f.label || String(f)), live:true, at:audits[0].created_at };
  A.save();
}

/* ---------- CRM (crm_contacts, crm_deals, crm_tasks; Free plan limits enforced in the database) ---------- */
async function loadCrm(uid) {
  const [contacts, deals, tasks, sub] = await Promise.all([
    safe(sb.from('crm_contacts').select('*').eq('owner_id', uid).order('created_at'), []),
    safe(sb.from('crm_deals').select('*').eq('owner_id', uid).order('created_at'), []),
    safe(sb.from('crm_tasks').select('*').eq('owner_id', uid).order('created_at'), []),
    safe(sb.from('subscriptions').select('plan,seats,status').eq('user_id', uid).maybeSingle(), null)]);
  A.S.crm = { contacts:(contacts || []).map(c => ({ ...c, company:c.company || '' })), deals:(deals || []).map(d => ({ ...d, value:Number(d.value_jmd) })), tasks:tasks || [] };
  D.sub = sub; applyPlan();
}
function applyPlan() { const sub = D.sub; if (D.staff) { A.S.plan = 'business'; A.S.seats = 1; } else if (sub && sub.status === 'active') { A.S.plan = sub.plan; A.S.seats = sub.seats; } else A.S.plan = 'free'; }
async function crmDo(q, ok) { const { error } = await q; if (error) { A.toast(error.message || errText(error)); return false; } await loadCrm(A.S.user.id); A.save(); A.render(); if (ok) A.toast(ok); return true; }
LIVE.crm = () => {
  const el = A.el, c = A.S.crm, free = A.S.plan === 'free';
  const addC = el('form', { class:'form', style:'grid-template-columns:1fr 1fr 1fr auto;display:grid;align-items:end', onsubmit:e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); crmDo(sb.from('crm_contacts').insert({ name:x.name.trim(), company:x.company.trim() || null, phone:x.phone.trim() || null }), 'Contact added'); } },
    el('label', null, 'Name', el('input', { name:'name', required:true })), el('label', null, 'Company', el('input', { name:'company' })), el('label', null, 'Phone', el('input', { name:'phone', type:'tel' })), el('button', { class:'btn', type:'submit' }, 'Add'));
  const stages = ['New', 'Talking', 'Won'];
  const board = el('div', { class:'board-mini' }, stages.map(s => el('div', { class:'colm' }, el('h4', null, s), c.deals.filter(d => d.stage === s).map(d => el('div', { class:'cardm' }, el('div', null, d.name), d.value ? el('div', { class:'muted num', style:'font-size:12.5px' }, A.jmd(d.value)) : null,
    s !== 'Won' ? el('button', { class:'btn ghost sm', style:'padding:2px 0', onclick:() => crmDo(sb.from('crm_deals').update({ stage:stages[stages.indexOf(s) + 1], updated_at:new Date().toISOString() }).eq('id', d.id), stages[stages.indexOf(s) + 1] === 'Won' ? 'Deal won.' : null) }, `Move to ${stages[stages.indexOf(s) + 1]}`) : null)))));
  const addD = el('form', { class:'form', style:'grid-template-columns:1fr 1fr auto;display:grid;align-items:end;margin-top:12px', onsubmit:e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); crmDo(sb.from('crm_deals').insert({ name:x.name.trim(), value_jmd:Number(x.value) || 0 }), 'Deal added'); } },
    el('label', null, 'Deal', el('input', { name:'name', required:true })), el('label', null, 'Value (J$)', el('input', { name:'value', type:'number', min:'0' })), el('button', { class:'btn', type:'submit' }, 'Add'));
  const today = new Date().toISOString().slice(0, 10);
  const taskPop = t => { let close = null; const f = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); const title = (x.title || '').trim(); if (!title) { A.toast('Give the task a name.'); return; }
      const row = { title, due:x.due || null, done:!!x.done };
      const ok = await crmDo(t ? sb.from('crm_tasks').update(row).eq('id', t.id) : sb.from('crm_tasks').insert(row), t ? 'Task saved' : 'Task added'); if (ok && close) close(); } },
    el('label', null, 'Task', el('input', { name:'title', required:true, value:t ? t.title : '', maxlength:'300' })),
    el('label', null, 'Due date', el('input', { name:'due', type:'date', value:t && t.due ? t.due : '' })),
    t ? el('label', { style:'display:flex;gap:8px;align-items:center' }, el('input', { name:'done', type:'checkbox', checked:t.done }), 'Done') : null,
    el('div', { class:'actions' }, t ? el('button', { class:'btn ghost', type:'button', onclick:async () => { if (!confirmDel(t.title)) return; if (await crmDo(sb.from('crm_tasks').delete().eq('id', t.id), 'Task deleted') && close) close(); } }, 'Delete') : null, el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, t ? 'Save task' : 'Add task')));
    close = A.modal(t ? 'Task' : 'New task', f); };
  const open = c.tasks.filter(t => !t.done), done = c.tasks.filter(t => t.done);
  const tl = el('ul', { class:'rows' }, open.concat(done).map(t => el('li', null, el('input', { type:'checkbox', checked:t.done, 'aria-label':`Mark ${t.title} done`, onchange:() => crmDo(sb.from('crm_tasks').update({ done:!t.done }).eq('id', t.id)) }),
    el('button', { class:'task-row', type:'button', onclick:() => taskPop(t) }, el('span', { class:'t', style:t.done ? 'text-decoration:line-through;color:var(--ink-3)' : '' }, t.title), t.due ? el('span', { class:'due' + (!t.done && t.due < today ? ' late' : '') }, t.due < today && !t.done ? `Overdue · ${t.due}` : t.due) : null))));
  const addT = el('div', { class:'body' }, el('button', { class:'btn primary', type:'button', onclick:() => taskPop(null) }, 'New task'));
  return el('div', { class:'grid' },
    el('div', { class:'grid g-2' },
      el('section', { class:'panel' }, el('header', null, el('h2', null, 'Contacts'), el('div', { class:'grow' }), el('span', { class:'muted num' }, free ? `${c.contacts.length} of 100` : String(c.contacts.length))),
        c.contacts.length ? el('ul', { class:'rows' }, c.contacts.map(x => el('li', null, el('span', { class:'dot ac' }), el('div', null, el('div', { class:'t' }, x.name), el('div', { class:'m' }, [x.company, x.phone].filter(Boolean).join(' · '))), el('button', { class:'btn ghost sm r', 'aria-label':`Delete ${x.name}`, onclick:() => { if (confirmDel(x.name)) crmDo(sb.from('crm_contacts').delete().eq('id', x.id), 'Contact deleted'); } }, 'Delete')))) : el('div', { class:'empty' }, 'Add your first customer below.'),
        el('div', { class:'body' }, addC)),
      el('section', { class:'panel' }, el('header', null, el('h2', null, free ? 'Pipeline (1 on Free)' : 'Pipeline')), el('div', { class:'body' }, board, addD))),
    el('section', { class:'panel' }, el('header', null, el('h2', null, 'Tasks'), el('div', { class:'grow' }), el('span', { class:'muted num' }, `${open.length} open`)), c.tasks.length ? tl : el('div', { class:'empty' }, 'No tasks yet.'), addT),
    el('p', { class:'muted', style:'font-size:13px;margin:0' }, D.staff ? 'Saved to your iCelestial account. No limits on team accounts.' : 'Saved to your iCelestial account. Only you and the iCelestial team can see it.'));
};
let delArmed = '';
function confirmDel(name) { if (delArmed === name) { delArmed = ''; return true; } delArmed = name; A.toast(`Tap Delete again to remove ${name}`); setTimeout(() => { delArmed = ''; }, 4000); return false; }

/* ---------- WhatsApp code sign-in (edge function wa-otp) ---------- */
LIVE.whatsapp = mode => {
  const el = A.el, body = el('div', { class:'form' });
  const call = async payload => { const { data, error } = await sb.functions.invoke('wa-otp', { body:payload }); if (data && (data.error || data.need_name || data.ok)) return data; let msg = 'Something went wrong. Try again.'; try { const j = await error.context.json(); msg = j.error || msg; } catch (e) {} return { error:msg }; };
  const step1 = () => { body.textContent = '';
    const f = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const phone = new FormData(f).get('phone'); const b = f.querySelector('button'); b.disabled = true; b.textContent = 'Sending…'; const r = await call({ action:'send', phone }); b.disabled = false; b.textContent = 'Send me a code'; if (r.error) { A.toast(r.error); return; } step2(r.phone || phone, false); } },
      el('label', null, 'Your WhatsApp number', el('input', { name:'phone', type:'tel', inputmode:'tel', autocomplete:'tel', placeholder:'+1 876 555 0123', required:true })), el('button', { class:'btn primary', type:'submit', style:'min-height:48px' }, 'Send me a code'));
    body.append(el('p', { class:'muted', style:'margin:0' }, 'We send a 6-digit code to your WhatsApp. No password needed.'), f); };
  const step2 = (phone, needName, code) => { body.textContent = '';
    const f = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(f)); const b = f.querySelector('button'); b.disabled = true;
      const r = await call({ action:'verify', phone, code:x.code || code, first_name:x.first, last_name:x.last, business:x.business }); b.disabled = false;
      if (r.need_name) { step2(phone, true, x.code); return; } if (r.error) { A.toast(r.error); return; }
      const { data, error } = await sb.auth.verifyOtp({ type:'magiclink', token_hash:r.token_hash }); if (error) { A.toast(errText(error)); return; }
      A.closeDrawer(); await load(data.user); go(); } },
      needName ? null : el('label', null, '6-digit code', el('input', { name:'code', inputmode:'numeric', autocomplete:'one-time-code', maxlength:'6', required:true })),
      needName ? [el('p', { style:'margin:0' }, 'New here. Tell us who you are.'), el('div', { class:'two' }, el('label', null, 'First name', el('input', { name:'first', required:true })), el('label', null, 'Last name', el('input', { name:'last', required:true }))), el('label', null, 'Business name', el('input', { name:'business', required:true }))] : null,
      el('button', { class:'btn primary', type:'submit', style:'min-height:48px' }, needName ? 'Create my account' : 'Verify'));
    body.append(el('p', { class:'muted', style:'margin:0' }, `Code sent to ${phone} on WhatsApp.`), f); };
  step1(); A.openDrawer(mode === 'login' ? 'Log in with WhatsApp' : 'Sign up with WhatsApp', body);
};

/* ---------- Auth ---------- */
LIVE.signUp = async (x, intent) => {
  const btn = document.querySelector('form button[type=submit]'); if (btn) { btn.disabled = true; btn.textContent = 'Creating your account…'; }
  const { data, error } = await sb.auth.signUp({ email:x.email.trim(), password:x.pw, options:{ data:{ first_name:x.first.trim(), last_name:x.last.trim(), business:x.business.trim() }, emailRedirectTo:location.origin + '/#/app' } });
  if (btn) { btn.disabled = false; btn.textContent = 'Create my free account'; }
  if (error) { A.toast(errText(error)); return; }
  if (intent === 'build') await saveQuote({ name:`${x.first} ${x.last}`.trim(), contact:x.email.trim(), business:x.business.trim() }, data.session ? data.user.id : null);
  if (data.session) { await load(data.user); location.hash = '#/app'; A.toast('Account created. Welcome to your workspace.'); }
  else A.openDrawer('Check your email', A.el('div', { class:'form' }, A.el('p', { style:'margin:0' }, `We sent a confirmation link to ${x.email}. Open it on this device to finish creating your account.`), intent === 'build' ? A.el('p', { class:'muted', style:'margin:0' }, 'Your quote is saved and the team has been told.') : null));
};
LIVE.login = async (email, pw) => {
  const { data, error } = await sb.auth.signInWithPassword({ email:String(email).trim(), password:pw });
  if (error) { A.toast(error.message === 'Invalid login credentials' ? 'That email and password do not match.' : errText(error)); return; }
  await load(data.user); go();
};
LIVE.google = async () => {
  const { error } = await sb.auth.signInWithOAuth({ provider:'google', options:{ redirectTo:location.origin + '/#/app' } });
  if (error) A.toast(errText(error));
};
LIVE.logout = async () => { await sb.auth.signOut(); clearUser(); location.hash = '#/'; A.render(); };
function setPasswordDrawer(title) {
  const f = A.el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const pw = new FormData(f).get('pw'); const { error } = await sb.auth.updateUser({ password:pw }); if (error) { A.toast(errText(error)); return; } A.closeDrawer(); A.toast('Password saved'); } },
    A.el('label', null, 'New password', A.el('input', { name:'pw', type:'password', minlength:'8', required:true, autocomplete:'new-password' })),
    A.el('button', { class:'btn primary', type:'submit', style:'min-height:48px' }, 'Save password'));
  setTimeout(() => A.openDrawer(title, f), 300);
}
LIVE.stagesBar = cur => A.el('div', { class:'stages', style:'grid-template-columns:repeat(5,minmax(0,1fr))', role:'list', 'aria-label':'Project stages' }, DB_STAGES.map((x, i) => A.el('div', { role:'listitem', class:i < cur ? 'done' : i === cur ? 'now' : '' }, x)));
LIVE.inviteView = () => A.el('div', null, A.siteNav(), A.el('div', { class:'auth' }, A.el('h1', null, 'Accept your invite'),
  A.el('div', { class:'why' }, 'Open the invite email from iCelestial and tap the link. It signs you in and asks you to set a password. Your builds, invoices and care reports are already in your workspace.'),
  A.el('a', { class:'btn primary', href:'#/login', style:'justify-content:center;min-height:48px' }, 'I already set my password: log in')));

/* ---------- Quotes and audits ---------- */
async function saveQuote(who, userId) {
  const S = A.S, q = S.quote, r = A.quoteRange(q);
  const ref = 'Q' + Date.now().toString(36).toUpperCase().slice(-7);
  const row = { ref, user_id:userId || null, name:who.name.slice(0, 120), contact:who.contact.slice(0, 200), business:(who.business || '').slice(0, 160) || null,
    site_type:SITE_TYPE[q.type] || 'biz', scheme:'Crimson/Pearl', extra_pages:Math.max(0, Math.min(15, q.pages - 5)), quote_low_jmd:r.lo, quote_high_jmd:r.hi, rate:155,
    brief:{ source:'icelestial.com build', type:q.type, pages:q.pages, features:q.features }, status:'quote_sent' };
  const { error } = await sb.from('build_quotes').insert(row);
  if (error) console.warn('quote', error);
}
LIVE.scan = async url => {
  const S = A.S; A.toast('Scanning…');
  const { data, error } = await sb.functions.invoke('quick-scan', { body:{ url } });
  if (error || !data || data.error) { A.toast((data && data.error) || 'We could not scan that site. Check the address.'); return; }
  S.audit = { url:data.host || url, score:data.score, findings:(data.checks || []).filter(c => c.st !== 'ok').map(c => `${c.label}: ${c.txt}`), checks:data.checks, live:true, at:data.scanned_at };
  if (!S.audit.findings.length) S.audit.findings = ['No problems found in the five quick checks.'];
  S.intent = 'audit'; A.save(); A.render();
  if (S.user && S.user.id) await safe(sb.from('audits').insert({ user_id:S.user.id, site_url:S.audit.url, score:data.score, findings:data.checks }), null);
};

/* ---------- Workspace ---------- */
const money = n => A.jmd(Number(n || 0));
LIVE.project = () => {
  const p = A.S.project, el = A.el;
  if (!p) return el('div', { class:'panel' }, el('div', { class:'body' }, el('p', { style:'margin-top:0' }, 'No project yet. Get a price and the team sets up your project here.'), el('div', { class:'opts' }, el('a', { class:'btn primary', href:'#/start/build' }, 'Get a price'), el('a', { class:'btn', href:'https://wa.me/18764876913', target:'_blank', rel:'noopener' }, 'Message us on WhatsApp'))));
  const stages = el('div', { class:'stages', style:'grid-template-columns:repeat(5,minmax(0,1fr))' }, DB_STAGES.map((s, i) => el('div', { class:i < p.stage ? 'done' : i === p.stage ? 'now' : '' }, s)));
  const due = D.payments.filter(x => x.status === 'due' || x.status === 'overdue');
  const items = D.checklist;
  return el('div', { class:'grid' },
    el('section', { class:'panel' }, el('header', null, el('h2', null, p.name), el('div', { class:'grow' }), p.site ? el('a', { class:'btn sm', href:p.site, target:'_blank', rel:'noopener' }, 'Open site') : null),
      el('div', { class:'body' }, stages, due.length ? el('div', { class:'opts', style:'margin-top:14px' }, el('button', { class:'btn primary', onclick:LIVE.deposit }, `Pay ${money(due[0].amount_jmd - (due[0].amount_paid_jmd || 0))}: ${due[0].title}`)) : el('p', { class:'muted', style:'margin:14px 0 0' }, p.stage >= 4 ? 'Live.' : 'Nothing due. The team is working on it.'))),
    el('section', { class:'panel' }, el('header', null, el('h2', null, 'Checklist')),
      items.length ? el('div', null, items.map(c => el('label', { class:'check' + (c.done ? ' done' : ''), style:'cursor:' + (c.party === 'iCelestial' || c.party === 'admin' ? 'default' : 'pointer') },
        el('input', { type:'checkbox', class:'sr', checked:c.done, disabled:!(c.party === 'client' || c.party === 'both'), onchange:async e => { const { error } = await sb.from('checklist_items').update({ done:e.target.checked }).eq('id', c.id); if (error) { A.toast(errText(error)); e.target.checked = !e.target.checked; return; } c.done = e.target.checked; A.render(); } }),
        el('i', null, c.done ? '✓' : ''), el('span', { class:'t' }, c.title, c.party === 'client' || c.party === 'both' ? el('span', { class:'tag' }, 'you') : null)))) : el('div', { class:'empty' }, 'The team adds your checklist when the project starts.')),
    el('section', { class:'panel' }, el('header', null, el('h2', null, 'Files'), el('div', { class:'grow' }), el('label', { class:'btn sm' }, 'Upload', el('input', { type:'file', class:'sr', multiple:true, onchange:e => upload([...e.target.files]) }))),
      D.uploads.length ? el('ul', { class:'rows' }, D.uploads.map(u => el('li', null, el('span', { class:'dot ac' }), el('div', null, el('div', { class:'t' }, u.filename), el('div', { class:'m' }, `${Math.max(1, Math.round((u.size_bytes || 0) / 1024))} KB · ${A.ago(u.created_at)}`))))) : el('div', { class:'empty' }, 'Logo, photos and page text go here. The team is notified when you upload.')));
};
async function upload(files) {
  const S = A.S, pr = D.projects[0];
  for (const f of files) {
    if (f.size > 25 * 1024 * 1024) { A.toast(`${f.name} is over 25 MB. Send it on WhatsApp instead.`); continue; }
    A.toast(`Uploading ${f.name}…`);
    const path = `${S.user.id}/${Date.now()}-${f.name.replace(/[^\w.\-]+/g, '_')}`;
    const { error } = await sb.storage.from('client-uploads').upload(path, f, { contentType:f.type || 'application/octet-stream' });
    if (error) { A.toast(errText(error)); continue; }
    const { error: e2 } = await sb.from('uploads').insert({ owner_id:S.user.id, project_id:pr ? pr.id : null, path, filename:f.name.slice(0, 200), size_bytes:f.size });
    if (e2) { A.toast(errText(e2)); continue; }
  }
  D.uploads = await safe(sb.from('uploads').select('id,filename,size_bytes,created_at').eq('owner_id', S.user.id).order('created_at', { ascending:false }), []) || [];
  A.toast('Uploaded. The team can see your files.'); A.render();
}
LIVE.billing = () => {
  const el = A.el;
  const rows = D.payments.map(x => el('tr', null, el('td', null, x.title, x.period ? el('div', { class:'muted', style:'font-size:12.5px' }, x.period) : null), el('td', null, ({ due:'Due', overdue:'Overdue', paid:'Paid', void:'Void' })[x.status] || x.status, x.due_date && x.status !== 'paid' ? el('div', { class:'muted', style:'font-size:12.5px' }, `by ${x.due_date}`) : null), el('td', { class:'n' }, money(x.amount_jmd)), el('td', null, x.status === 'due' || x.status === 'overdue' ? el('button', { class:'btn sm primary', onclick:() => LIVE.deposit(x) }, 'Pay') : null)));
  const docs = D.documents.map(d => el('li', null, el('span', { class:'dot ' + (d.status === 'paid' ? 'ok' : 'L1') }), el('div', null, el('div', { class:'t' }, `${d.number || ''} ${d.title || d.kind}`), el('div', { class:'m' }, `${d.kind} · ${d.issue_date || ''} · ${d.status}`)), el('div', { class:'r num' }, money(d.total_jmd))));
  return el('div', { class:'grid' },
    el('section', { class:'panel' }, el('header', null, el('h2', null, 'Payments')), rows.length ? el('div', { class:'tbl-wrap' }, el('table', null, el('thead', null, el('tr', null, el('th', null, 'Item'), el('th', null, 'Status'), el('th', { class:'n' }, 'Amount'), el('th', null, ''))), el('tbody', null, rows))) : el('div', { class:'empty' }, 'Nothing billed yet.')),
    el('section', { class:'panel' }, el('header', null, el('h2', null, 'Invoices and documents')), docs.length ? el('ul', { class:'rows' }, docs) : el('div', { class:'empty' }, 'Your invoices appear here when the team sends them.')));
};
LIVE.deposit = (pay) => {
  const el = A.el;
  const x = pay && pay.id ? pay : D.payments.find(p => p.status === 'due' || p.status === 'overdue');
  if (!x) { A.toast('Nothing is due right now.'); return; }
  const owed = Number(x.amount_jmd) - Number(x.amount_paid_jmd || 0);
  const f = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const m = new FormData(f).get('method');
    if (m === 'bank') { A.openDrawer('Pay by bank transfer', el('div', { class:'form' }, el('p', { style:'margin:0' }, `Amount: ${money(owed)}. Use “${x.reference || x.title}” as the reference.`), el('div', { class:'invoice', style:'white-space:pre-wrap' }, D.bank || 'Bank details are being added. Message us on WhatsApp for them.'), el('button', { class:'btn primary', style:'min-height:48px', onclick:async () => { await request(`Bank transfer sent: ${x.title}`, `Client says a transfer of ${money(owed)} was sent for “${x.title}”. Please confirm when it lands.`); A.closeDrawer(); A.toast('Thanks. The team confirms when the transfer lands.'); } }, 'I have sent the transfer'))); }
    else { await request(`PayPal link requested: ${x.title}`, `Please send a PayPal payment link for ${money(owed)} (about ${A.usdJ(owed)}) for “${x.title}”.`); A.closeDrawer(); A.toast('Requested. Your PayPal link arrives by email and in Messages.'); }
  } },
    el('p', { style:'margin:0' }, `${x.title}: ${money(owed)}. Choose how you want to pay.`),
    el('div', { class:'pay-opts', role:'radiogroup', 'aria-label':'Payment method' },
      el('label', { class:'pay-opt' }, el('input', { type:'radio', name:'method', value:'bank', checked:true }), el('div', null, el('b', null, 'Bank transfer'), el('span', null, 'See our bank details and use your invoice as the reference.'))),
      el('label', { class:'pay-opt' }, el('input', { type:'radio', name:'method', value:'paypal' }), el('div', null, el('b', null, 'PayPal (card or PayPal balance)'), el('span', null, `The team sends you a payment link for about ${A.usdJ(owed)}.`)))),
    el('button', { class:'btn primary', type:'submit', style:'min-height:48px' }, 'Continue'));
  A.openDrawer('Make a payment', f);
};
async function request(subject, details) {
  const pr = D.projects[0];
  const { data, error } = await sb.from('project_requests').insert({ owner_id:A.S.user.id, project_id:pr ? pr.id : null, kind:'setup', category:'update', urgency:'normal', status:'new', subject:subject.slice(0, 160), details:details.slice(0, 3000) }).select('id,code,subject,details,status,created_at').single();
  if (error) { A.toast(errText(error)); return null; }
  D.requests.push(data); A.S.messages.push({ from:'me', text:subject, at:data.created_at }); A.save(); A.render();
  return data;
}
LIVE.order = async o => {
  const pr = D.projects[0];
  const { data, error } = await sb.from('project_requests').insert({ owner_id:A.S.user.id, project_id:pr ? pr.id : null, kind:o.kind === 'addon' ? 'addon' : 'setup', category:'new_feature', urgency:'normal', status:'new', subject:String(o.subject).slice(0, 160), details:String(o.details).slice(0, 3000) }).select('id,code,subject,details,status,created_at').single();
  if (error) { A.toast(errText(error)); return false; }
  D.requests.push(data); A.S.messages.push({ from:'me', text:data.subject, at:data.created_at }); A.save();
  return true;
};
LIVE.homeHash = () => staffHome();
LIVE.message = async t => { const r = await request(t.length > 150 ? t.slice(0, 147) + '…' : t, t); if (r) A.toast(`Sent to the team${r.code ? ` (${r.code})` : ''}`); };
LIVE.subscribe = async (p, seats) => { await request(`Upgrade interest: ${p.name}, ${seats} user${seats > 1 ? 's' : ''}`, `Wants ${p.name} at US$${p.usd} per user (${seats} user${seats > 1 ? 's' : ''}). Paid plans open with the January launch.`); A.hideUpsell(); A.toast(`Noted. We'll switch on ${p.name} for you at launch in January.`); location.hash = '#/app/home'; };

/* ---------- Staff view (only for accounts in the staff table) ---------- */
/* Staff and CEO pages live inside the one account dashboard (#/app/staff, #/app/ceo). Old #/admin links forward there. */
LIVE.admin = () => {
  const el = A.el;
  if (!A.S.user) { setTimeout(() => { location.hash = '#/login'; }, 0); return el('div'); }
  setTimeout(() => { location.hash = D.staff ? staffHome() : '#/app'; }, 0); return el('div');
};
LIVE.staffBody = () => {
  const el = A.el;
  if (!D.staff) return el('div', { class:'empty' }, 'This area is for the iCelestial team.');
  const box = el('div', { class:'grid' }, el('div', { class:'empty' }, 'Loading…'));
  (async () => {
    const [quotes, due, reqs] = await Promise.all([
      safe(sb.from('build_quotes').select('ref,name,business,site_type,quote_low_jmd,quote_high_jmd,status,created_at').order('created_at', { ascending:false }).limit(25), []),
      safe(sb.from('payments').select('title,amount_jmd,amount_paid_jmd,status,due_date').in('status', ['due', 'overdue']).order('due_date').limit(25), []),
      safe(sb.from('project_requests').select('code,subject,status,created_at').eq('status', 'new').order('created_at', { ascending:false }).limit(25), [])]);
    const owed = (due || []).reduce((s, x) => s + Number(x.amount_jmd) - Number(x.amount_paid_jmd || 0), 0);
    box.textContent = '';
    box.append(el('div', { class:'grid g-kpi' }, A.kpi(String((quotes || []).filter(q => Date.now() - new Date(q.created_at) < 7 * 864e5).length), 'Quotes this week'), A.kpi(String((reqs || []).length), 'New requests'), A.kpi(money(owed), 'Due or overdue')),
      el('div', { class:'grid g-2' },
        el('section', { class:'panel' }, el('header', null, el('h2', null, 'New requests and payment notices')), (reqs || []).length ? el('ul', { class:'rows' }, reqs.map(r => el('li', null, el('span', { class:'dot L2' }), el('div', null, el('div', { class:'t' }, r.subject), el('div', { class:'m' }, `${r.code || ''} · ${A.ago(r.created_at)}`))))) : el('div', { class:'empty' }, 'Nothing new.')),
        el('section', { class:'panel' }, el('header', null, el('h2', null, 'Due or overdue')), (due || []).length ? el('ul', { class:'rows' }, due.map(x => el('li', null, el('span', { class:'dot ' + (x.status === 'overdue' ? 'L3' : 'L1') }), el('div', null, el('div', { class:'t' }, x.title), el('div', { class:'m' }, `${x.status} · ${x.due_date || ''}`)), el('div', { class:'r num' }, money(x.amount_jmd - (x.amount_paid_jmd || 0)))))) : el('div', { class:'empty' }, 'Nothing due.'))),
      el('section', { class:'panel' }, el('header', null, el('h2', null, 'Latest quotes')), el('div', { class:'tbl-wrap' }, el('table', null, el('thead', null, el('tr', null, el('th', null, 'Ref'), el('th', null, 'Client'), el('th', null, 'Type'), el('th', null, 'Status'), el('th', { class:'n' }, 'Range'), el('th', { class:'n' }, 'When'))),
        el('tbody', null, (quotes || []).map(q => el('tr', null, el('td', null, q.ref), el('td', null, q.business || q.name), el('td', null, q.site_type), el('td', null, q.status.replace('_', ' ')), el('td', { class:'n' }, `${money(q.quote_low_jmd)} – ${money(q.quote_high_jmd)}`), el('td', { class:'n' }, A.ago(q.created_at)))))))),
      el('section', { class:'panel' }, el('header', null, el('h2', null, 'Invite an existing client')), el('div', { class:'body' }, inviteForm())));
  })();
  return box;
};
/* ---------- Team (edge function "team": list, add or invite, change role, remove) ---------- */
LIVE.teamBody = () => {
  const el = A.el; if (!D.staff) return el('div', { class:'empty' }, 'This area is for the iCelestial team.');
  const box = el('div', { class:'grid' }, el('div', { class:'empty' }, 'Loading the team…'));
  const call = async payload => { const { data, error } = await sb.functions.invoke('team', { body:payload }); if (data && (data.ok || data.error)) return data; let msg = 'Something went wrong. Try again.'; try { const j = await error.context.json(); msg = j.error || msg; } catch (e) {} return { error:msg }; };
  const memberPop = m => { let close = null; const f = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(e.target)); const b = e.target.querySelector('button[type=submit]'); b.disabled = true;
      const r = m ? await call({ action:'role', user_id:m.user_id, role:x.role }) : await call({ action:'add', email:x.email, role:x.role, first_name:x.first, last_name:x.last }); b.disabled = false;
      if (r.error) { A.toast(r.error); return; } close(); A.toast(m ? 'Role saved' : r.invited ? `Invite sent to ${x.email}` : 'Added to the team'); refresh(); } },
    m ? el('p', { style:'margin:0' }, el('b', null, m.name || m.email), m.name ? el('span', { class:'muted' }, ` · ${m.email}`) : null) : [el('div', { class:'two' }, el('label', null, 'First name', el('input', { name:'first' })), el('label', null, 'Last name', el('input', { name:'last' }))), el('label', null, 'Email', el('input', { name:'email', type:'email', required:true, autocomplete:'off' }))],
    el('label', null, 'Role', el('input', { name:'role', required:true, value:m ? m.role : '', placeholder:'e.g. Director of Technology', maxlength:'80' })),
    m ? null : el('p', { class:'muted', style:'margin:0;font-size:13px' }, 'If they already have an iCelestial account they get team access straight away. Otherwise we email them an invite. Team members see the CEO dashboard, client payments and everyone\u2019s CRM records.'),
    el('div', { class:'actions' }, m && !m.you ? el('button', { class:'btn ghost', type:'button', onclick:async () => { if (!confirmDel(m.name || m.email)) return; const r = await call({ action:'remove', user_id:m.user_id }); if (r.error) { A.toast(r.error); return; } close(); A.toast('Removed from the team'); refresh(); } }, 'Remove from team') : null, el('span', { class:'grow' }), el('button', { class:'btn primary', type:'submit' }, m ? 'Save' : 'Add to team')));
    close = A.modal(m ? 'Team member' : 'Add a team member', f); };
  const refresh = async () => {
    const r = await call({ action:'list' }); box.textContent = '';
    if (r.error) { box.append(el('div', { class:'empty' }, r.error)); return; }
    const ms = r.members || [];
    box.append(el('section', { class:'panel' }, el('header', null, el('h2', null, `Team (${ms.length})`), el('div', { class:'grow' }), el('button', { class:'btn primary sm', type:'button', onclick:() => memberPop(null) }, 'Add a team member')),
      el('ul', { class:'rows' }, ms.map(m => el('li', null, el('span', { class:'dot ' + (m.invited ? 'L1' : 'ac') }),
        el('button', { class:'task-row', type:'button', onclick:() => memberPop(m) }, el('span', { class:'t' }, el('div', null, (m.name || m.email) + (m.you ? ' (you)' : '')), el('div', { class:'team-role' }, [m.role, m.name ? m.email : null].filter(Boolean).join(' · '))),
          el('span', { class:'due' }, m.invited ? 'Invite sent' : m.last_sign_in_at ? `Active ${A.ago(m.last_sign_in_at)}` : '')))))),
      el('p', { class:'muted', style:'font-size:13px;margin:0' }, 'Select a person to change their role or remove them.'));
  };
  refresh(); return box;
};
function loadAsset(src, css) { return new Promise((ok, bad) => { if (document.querySelector(`[data-asset="${src}"]`)) return ok(); const t = css ? Object.assign(document.createElement('link'), { rel:'stylesheet', href:src }) : Object.assign(document.createElement('script'), { src }); t.dataset.asset = src; t.onload = ok; t.onerror = bad; document.head.append(t); }); }
LIVE.ceoBody = () => {
  const el = A.el; if (D.tier !== 'executive') return el('div', { class:'empty' }, 'This area is for the iCelestial team.');
  const box = el('div', { class:'ceo-host' }, el('div', { class:'ceo-empty' }, 'Loading the CEO dashboard…'));
  Promise.all([loadAsset('/ceo.css?v=20261216g', true), loadAsset('/ceo.js?v=20261216g')]).then(() => { box.textContent = ''; window.ICEL_CEO.mount(box, sb, { extra:[{ id:'ops', label:'Operations', render:() => LIVE.staffBody() }] }); }).catch(() => { box.textContent = 'Could not load the dashboard. Refresh the page.'; });
  return box;
};
function inviteForm() {
  const el = A.el;
  const f = el('form', { class:'form', onsubmit:async e => { e.preventDefault(); const x = Object.fromEntries(new FormData(f)); const b = f.querySelector('button'); b.disabled = true;
    const { data, error } = await sb.functions.invoke('invite-client', { body:{ email:x.email, first_name:x.first, last_name:x.last, phone:x.phone } }); b.disabled = false;
    if (error || (data && data.error)) { A.toast((data && data.error) || errText(error)); return; } A.toast(data.message || 'Invite sent'); f.reset(); } },
    el('div', { class:'two' }, el('label', null, 'First name', el('input', { name:'first' })), el('label', null, 'Last name', el('input', { name:'last' }))),
    el('div', { class:'two' }, el('label', null, 'Email', el('input', { name:'email', type:'email', required:true })), el('label', null, 'WhatsApp (optional)', el('input', { name:'phone', type:'tel' }))),
    el('button', { class:'btn primary', type:'submit' }, 'Send invite'));
  return f;
}
})();
