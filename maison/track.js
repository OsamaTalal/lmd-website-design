/* Tracking. One place for the IDs. Follows the project's tracking spec (GA4 e-commerce format in dataLayer, SAR, prices with VAT and without shipping).
   While live is false nothing leaves the browser: events only go to window.dataLayer. Add ?track=1 to an address to see them in the console.
   At launch: set live to true and fill gtm. Fill meta only if the pixel is not already fired from GTM or the platform, so nothing counts twice.
   purchase: the store's order system sets window.LMD_ORDER = { id, coupon, new_customer } on its success page (thanks/) once the payment is confirmed; order.js sends it. */
(() => {
const ID = {
  live: false,
  gtm: '',   // GTM-XXXXXXX
  meta: ''   // the store's pixel is 476834850964780
};
const R = document.body.dataset.r, L = window.LMD, dl = window.dataLayer = window.dataLayer || [], show = /[?&]track=1/.test(location.search) || sessionStorage.getItem('lmd-track');
if (show) try { sessionStorage.setItem('lmd-track', 1); } catch {}
const CAT = { living: 'Furniture', dining: 'Furniture', bedroom: 'Furniture', outdoor: 'Outdoor', lighting: 'Lighting', rugs: 'Rugs', hospitality: 'Home Decor', scents: 'Home Fragrance' };
const uid = p => `${p}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, sar = n => Math.round(n * 100) / 100;
const item = ([i, q = 1]) => ({ item_id: String(i), item_name: L[i][0], item_brand: L[i][5], item_category: CAT[L[i][6]], price: L[i][1], quantity: q });

/* where the visit came from: first and last touch, 90 days */
const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'ScCid', 'ttclid'];
const attr = () => { try { return JSON.parse(decodeURIComponent(document.cookie.match(/(?:^|; )lmd_attr=([^;]*)/)?.[1] || '')) || {}; } catch { return {}; } };
{ const u = new URLSearchParams(location.search), t = {}; KEYS.forEach(k => { if (u.get(k)) t[k] = u.get(k).slice(0, 200); }); if (Object.keys(t).length) { t.at = new Date().toISOString(); document.cookie = `lmd_attr=${encodeURIComponent(JSON.stringify({ first: attr().first || t, last: t }))}; path=/; max-age=7776000; SameSite=Lax`; } }
const letter = () => { const f = attr().first; if (!f) return 'O'; const s = (f.utm_source || '').toLowerCase(); return /meta|facebook|instagram|^fb$|^ig$/.test(s) || !s && f.fbclid ? 'M' : /snap/.test(s) || !s && f.ScCid ? 'S' : /tiktok/.test(s) || !s && f.ttclid ? 'T' : /google/.test(s) || f.gclid || f.gbraid || f.wbraid ? 'G' : /influencer/.test(s) ? 'I' : 'O'; };

/* what Meta calls each event, for the direct pixel */
const META = { view_item: 'ViewContent', add_to_cart: 'AddToCart', begin_checkout: 'InitiateCheckout', add_payment_info: 'AddPaymentInfo', purchase: 'Purchase', whatsapp_click: 'Contact' };
const send = (event, list = [], more = {}, top = {}) => {
  const items = list.filter(c => L[c[0]]).map(item), e = { event, event_id: top.event_id || uid(event), ...top, ecommerce: { currency: 'SAR', value: sar(items.reduce((a, x) => a + x.price * x.quantity, 0)), ...more, items } };
  dl.push({ ecommerce: null }, e); if (show) console.log('[track]', event, JSON.stringify(e));
  if (ID.live && ID.meta && META[event]) window.fbq('track', META[event], { content_ids: items.map(x => x.item_id), contents: items.map(x => ({ id: x.item_id, quantity: x.quantity })), content_type: 'product', ...(items.length == 1 ? { content_name: items[0].item_name } : {}), ...(event == 'begin_checkout' ? { num_items: items.reduce((a, x) => a + x.quantity, 0) } : {}), value: e.ecommerce.value, currency: 'SAR' }, { eventID: e.event_id });
};
window.LMDT = send;

/* the tags themselves, only when live */
const load = src => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); };
if (ID.live && ID.gtm) { dl.push({ 'gtm.start': Date.now(), event: 'gtm.js' }); load('https://www.googletagmanager.com/gtm.js?id=' + ID.gtm); }
if (ID.live && ID.meta) { const f = window.fbq = function () { f.callMethod ? f.callMethod(...arguments) : f.queue.push(arguments); }; window._fbq = f; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = []; load('https://connect.facebook.net/en_US/fbevents.js'); f('init', ID.meta); f('track', 'PageView'); }

/* page views */
const here = location.pathname.match(/\/p\/(\d+)\//)?.[1], grid = document.querySelector('[data-grid],.g4'), form = document.querySelector('[data-co]');
dl.push({ page_type: here ? 'product' : form ? 'checkout' : grid ? 'category' : document.body.classList.contains('home') ? 'home' : 'other', language: 'ar' });
if (here && L[here]) send('view_item', [[here]]);
addEventListener('DOMContentLoaded', () => { if (grid) send('view_item_list', [...grid.querySelectorAll('.pc:not([hidden])')].slice(0, 20).map(c => [c.dataset.i]), { item_list_name: document.querySelector('h1').textContent.trim() }); });

/* WhatsApp: the message carries where the visitor first came from and the end of the product number, such as [M34] */
addEventListener('click', e => {
  const a = e.target.closest?.('a[href*="wa.me/"]'); if (!a) return;
  const one = a.closest('.pd') ? here : '', code = `[${letter()}${one ? one.slice(-2) : ''}]`, u = new URL(a.href), t = u.searchParams.get('text') || 'مرحبًا، لدي استفسار.';
  if (!t.includes(code)) a.href = `${u.origin}${u.pathname}?text=${encodeURIComponent(t + '\n' + code)}`;
  send('whatsapp_click', one ? [[one]] : [], {}, { event_id: uid('wa'), wa_location: one ? 'product_button' : form ? 'checkout' : a.closest('.ft') ? 'footer' : a.closest('.mnu') ? 'menu' : 'other' });
});
})();
