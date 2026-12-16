/* iCelestial Services: the agency catalogue (formerly the Framer store at /products), living inside the same
   site and workspace as IRIS. Pick services, see the price range, send one order. Signed-out visitors keep their
   order while they create an account; signed-in clients send it straight to the team as a request. */
(() => {
'use strict';
const KEY = 'icel-cart', PENDING = 'icel-cart-pending';

/* Prices in JMD, as listed on the old store. lo/hi are the range; one fixed price is confirmed in the written quote. */
const CATS = [
  { id:'online', name:'Get online', line:'A website your customers can find and trust' },
  { id:'sell', name:'Sell online', line:'Take orders and payments' },
  { id:'automate', name:'Automate', line:'Let the busywork run itself' },
  { id:'brand', name:'Build a brand', line:'Look like the business you are' },
  { id:'addons', name:'Add-ons', line:'Extras for a site you have or are building' },
  { id:'bigger', name:'Something bigger', line:'Custom systems, agents and apps' },
  { id:'care', name:'Keep it running', line:'Care after launch' }
];
const ITEMS = [
  ['starter-site','online','Starter Site',46350,55000,'5 pages, mobile-ready, contact form and basic SEO.','main'],
  ['landing-page','online','Landing Page',8000,15000,'One focused page for a launch, an offer or an ad campaign.','main'],
  ['launch-store','sell','Launch Store',66350,66350,'5-page online store with Shopify set up.','main'],
  ['payment-gateway','sell','Payment Gateway',20000,28000,'Take card payments on your site.'],
  ['paypal-checkout','sell','PayPal Checkout',10000,16000,'Let customers pay with PayPal or card through PayPal.'],
  ['stripe-square','sell','Stripe / Square Card Setup',12000,20000,'Card payments through Stripe or Square.'],
  ['shopify-connection','sell','Shopify Store Connection',12000,18000,'Connect an existing Shopify store to your site.'],
  ['product-pack','sell','Product Pack',5000,7500,'Load a batch of products into your store.'],
  ['product-graphics','sell','Product Graphics Pack',5000,8000,'Clean product images and graphics for your listings.'],
  ['whatsapp-catalogue','sell','WhatsApp Catalogue Sync',8000,12000,'Keep your WhatsApp catalogue in step with your store.'],
  ['invoices-links','sell','Invoices + Payment Links',8000,12000,'Send invoices and pay links from your business.'],
  ['business-automation','automate','Business Automation',40000,70000,'Automate a repeated process end to end.','main'],
  ['ai-chatbot','automate','AI Chatbot',30000,45000,'A chatbot that answers customers on your site.','main'],
  ['email-followup','automate','Email Follow-up',18000,25000,'Automatic follow-up emails for new leads.'],
  ['zapier-make','automate','Zapier / Make Workflow',25000,40000,'Connect your apps so data moves on its own.'],
  ['crm-integration','automate','CRM Integration',8000,12000,'Send website leads straight into your CRM.'],
  ['google-workspace','automate','Google Workspace Connection',8000,14000,'Link your site and forms to Google Workspace.'],
  ['task-tool','automate','Task Tool Connection (ClickUp / Trello)',8000,12000,'Turn enquiries into tasks in ClickUp or Trello.'],
  ['e-signature','automate','E-signature + Document Intake',12000,20000,'Collect signatures and documents online.'],
  ['booking-calendar','automate','Booking Calendar',6000,10000,'Customers book appointments on your site.'],
  ['brand-starter','brand','Brand Starter',46200,55000,'Logo, colour palette, fonts and a one-page brand guide.','main'],
  ['brand-consultation','brand','Brand Consultation',20000,25000,'A working session to sharpen your brand and message.'],
  ['extra-page','addons','Extra Page',5000,8000,'One more page on your site.'],
  ['whatsapp-button','addons','WhatsApp Button + Setup',12000,16000,'A WhatsApp chat button, set up and tested.'],
  ['analytics','addons','Analytics + Lead Tracking',10000,15000,'See where visitors and leads come from.'],
  ['google-business','addons','Google Business Profile Link-up',8000,12000,'Connect your site and Google Business Profile.'],
  ['search-console','addons','Search Console + Sitemap Setup',6000,9000,'Get your pages submitted to Google.'],
  ['local-seo','addons','Local SEO Schema Pack',10000,15000,'Help Google show your business in local results.'],
  ['ad-pixel','addons','Ad Pixel + Conversion Tracking',10000,15000,'Measure what your ads bring in.'],
  ['smart-forms','addons','Smart Enquiry Forms',8000,14000,'Forms that ask the right questions and route replies.'],
  ['live-chat','addons','Live Chat Widget',8000,12000,'Chat with visitors while they browse.'],
  ['click-to-call','addons','Click-to-Call + Callback Request',5000,8000,'One-tap calling and callback requests.'],
  ['popup-lead','addons','Pop-up + Lead Magnet Capture',10000,16000,'Collect emails with an offer or download.'],
  ['newsletter','addons','Email Marketing Signup + Newsletter',10000,15000,'Grow a list and send newsletters.'],
  ['reviews-wall','addons','Review Collection + Testimonials Wall',8000,12000,'Ask for reviews and show the ones you get.'],
  ['social-feeds','addons','Social Feeds on Your Site',6000,10000,'Show your latest posts on your site.'],
  ['database-migration','bigger','Database Migration',15000,20000,'Move your data from an old system safely.'],
  ['ai-agent','bigger','AI Agent',60000,100000,'An AI agent that handles a whole job for your team.','main'],
  ['crm-dashboard','bigger','CRM Dashboard',80000,130000,'A custom CRM built around how you sell.','main'],
  ['custom-app','bigger','Custom App',100000,200000,'A web or mobile app built for your business.','main'],
  ['scope-sprint','bigger','Scope Sprint',15000,15000,'We map a bigger build with you. Credited back if the project goes ahead.'],
  ['care-plan','care','Site Care plan',0,0,'Updates, backups and fixes after launch. Monthly price on your quote.','main']
].map(([id, cat, name, lo, hi, line, main]) => ({ id, cat, name, lo, hi, line, main:!!main }));
const BY = Object.fromEntries(ITEMS.map(i => [i.id, i]));

const read = () => { try { const c = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(c) ? c.filter(id => BY[id]) : []; } catch (e) { return []; } };
const write = c => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} };
let cart = read(), filter = 'all', query = '';
const total = () => cart.reduce((t, id) => ({ lo:t.lo + BY[id].lo, hi:t.hi + BY[id].hi }), { lo:0, hi:0 });
const priceOf = (i, J) => i.lo === 0 ? 'Monthly · on your quote' : i.lo === i.hi ? J.jmd(i.lo) : `${J.jmd(i.lo)} – ${J.jmd(i.hi)}`;

function summary(J, inApp) {
  const t = total(), items = cart.map(id => BY[id]);
  const lines = items.map(i => `• ${i.name}: ${priceOf(i, J)}`).join('\n');
  return { subject:`Service order: ${items.map(i => i.name).join(', ')}`.slice(0, 160),
    details:`${lines}\n\nEstimated range: ${J.jmd(t.lo)} – ${J.jmd(t.hi)}${items.some(i => i.lo === 0) ? ' plus the monthly care plan' : ''}.\nSent from ${inApp ? 'the Services page in IRIS' : 'icelestial.com/services'}.`.slice(0, 3000),
    kind:items.some(i => i.main) ? 'setup' : 'addon' };
}
async function send(J, inApp, redraw) {
  if (!cart.length) return J.toast('Add a service first.');
  const S = J.S();
  if (!S.user) {
    try { localStorage.setItem(PENDING, '1'); } catch (e) {}
    S.intent = 'services'; J.save(); location.hash = '#/signup'; J.toast('Create your free account and your order goes straight to the team.'); return;
  }
  const s = summary(J, inApp);
  if (J.live && J.live.order) { const ok = await J.live.order(s); if (!ok) return; }
  else { S.messages = S.messages || []; S.messages.push({ from:'me', text:s.subject, at:new Date().toISOString() }); J.save(); }
  cart = []; write(cart); try { localStorage.removeItem(PENDING); } catch (e) {}
  J.toast('Order sent. The team replies with your written quote in Messages.');
  if (inApp) location.hash = '#/app/messages'; else redraw();
}

function catalogue(J, inApp, redraw) {
  const el = J.el;
  const chips = el('div', { class:'chips sv-chips', role:'group', 'aria-label':'Filter services' },
    [{ id:'all', name:'All' }, ...CATS].map(c => el('button', { class:'chip', type:'button', 'aria-pressed':String(filter === c.id), onclick:() => { filter = c.id; redraw(); } }, c.name)));
  const search = el('input', { type:'search', class:'sv-search', placeholder:'Search services', 'aria-label':'Search services', value:query,
    oninput:e => { query = e.target.value; const pos = e.target.selectionStart; redraw(); const s = document.querySelector('.sv-search'); if (s) { s.focus(); try { s.setSelectionRange(pos, pos); } catch (x) {} } } });
  const q = query.trim().toLowerCase();
  const all = filter === 'all' || !!q;
  const shown = ITEMS.filter(i => (all || i.cat === filter) && (!q || (i.name + ' ' + i.line).toLowerCase().includes(q)));
  const groups = (all ? CATS : CATS.filter(c => c.id === filter)).map(c => {
    const list = shown.filter(i => i.cat === c.id); if (!list.length) return null;
    return el('section', { class:'sv-group' }, el('header', null, el('h2', null, c.name), el('span', null, c.line)),
      el('div', { class:'sv-grid' }, list.map(i => { const on = cart.includes(i.id);
        return el('article', { class:'sv-card' + (i.main ? ' main' : '') + (on ? ' on' : '') },
          el('h3', null, i.name), el('p', null, i.line), el('div', { class:'sv-price num' }, priceOf(i, J)),
          el('button', { class:'btn ' + (on ? 'ghost' : 'primary') + ' sm', type:'button', 'aria-pressed':String(on), onclick:() => { cart = on ? cart.filter(x => x !== i.id) : [...cart, i.id]; write(cart); redraw(); } }, on ? 'Remove' : 'Add to order')); })));
  }).filter(Boolean);
  const t = total();
  const basket = el('aside', { class:'panel sv-basket', 'aria-label':'Your order' }, el('div', { class:'body' },
    el('h2', null, 'Your order'),
    cart.length ? el('ul', { class:'sv-lines' }, cart.map(id => el('li', null, el('span', null, BY[id].name), el('button', { class:'sv-x', type:'button', 'aria-label':`Remove ${BY[id].name}`, onclick:() => { cart = cart.filter(x => x !== id); write(cart); redraw(); } }, '×'))))
      : el('p', { class:'muted' }, 'Add the services you want. You can mix a website, add-ons and automation in one order.'),
    cart.length ? [el('div', { class:'muted' }, 'Estimated range'), el('div', { class:'price num' }, t.lo === t.hi ? J.jmd(t.lo) : `${J.jmd(t.lo)} – ${J.jmd(t.hi)}`), el('div', { class:'usd num' }, `${J.usdJ(t.lo)} – ${J.usdJ(t.hi)}`),
      cart.some(id => BY[id].lo === 0) ? el('p', { class:'muted sv-note' }, 'Plus the monthly care plan.') : null] : null,
    el('button', { class:'btn primary', type:'button', style:'width:100%;justify-content:center;min-height:48px', disabled:!cart.length, onclick:() => send(J, inApp, redraw) }, J.S().user ? 'Send my order' : 'Send my order: create a free account'),
    el('p', { class:'muted sv-note' }, 'Your written quote confirms one fixed price before you pay. 50% deposit to start, by PayPal or bank transfer.'),
    el('a', { class:'sv-help', href:'#/start/build' }, 'Not sure what you need? Answer three quick questions')));
  return el('div', { class:'sv' }, el('div', { class:'sv-tools' }, search, chips), el('div', { class:'sv-layout' }, el('div', { class:'sv-list' }, groups.length ? groups : el('div', { class:'empty' }, 'No service matches that. Try another word, or send us a message.')), basket));
}

window.ICEL_STORE = {
  count:() => cart.length,
  pending:() => { try { return !!localStorage.getItem(PENDING) && cart.length > 0; } catch (e) { return false; } },
  clearPending:() => { try { localStorage.removeItem(PENDING); } catch (e) {} },
  /* Public page at #/services */
  page(J) {
    const el = J.el, holder = el('div');
    const draw = () => { holder.textContent = ''; holder.append(catalogue(J, false, draw)); };
    draw();
    return el('div', null, J.siteNav(), el('div', { class:'wrap sv-page' },
      el('header', { class:'sv-hero' }, el('h1', null, 'Services'), el('p', { class:'lede' }, 'Websites, stores, automation and brand work from the iCelestial team. Pick what you need, see the price range, and track the work in your IRIS workspace.')),
      el('div', { class:'sv-doors' },
        el('a', { href:'#/start/build', class:'sv-door' }, el('b', null, 'Get a website price'), el('span', null, 'Three questions, a price range in a minute.')),
        el('a', { href:'#/pricing', class:'sv-door' }, el('b', null, 'Run your business in IRIS'), el('span', null, 'Your AI office: marketing, sales, operations, finance and HR. 14-day free trial.')),
        el('a', { href:'#/start/audit', class:'sv-door' }, el('b', null, 'Check your current site'), el('span', null, 'Free Quick Scan of any website.'))),
      holder));
  },
  /* In-app page at #/app/services */
  view(J) {
    const holder = J.el('div', { class:'sv-inapp' });
    const draw = () => { holder.textContent = ''; holder.append(catalogue(J, true, draw)); };
    draw(); return holder;
  }
};
})();
