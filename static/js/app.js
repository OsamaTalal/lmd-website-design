/* La Maison Dorée storefront: cart, search, filters, set builder, tracking. No dependencies. */
(() => {
'use strict';
const D = document, H = D.documentElement, C = window.LMD_CFG, P = window.LMD_P;
const AR = H.lang === 'ar', ROOT = H.dataset.root, BASE = H.dataset.base;
const $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
const t = (a, e) => (AR ? a : e);
const LIVE = location.hostname === C.host || location.hostname.endsWith('.' + C.host);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const num = n => Math.round(n).toLocaleString('en-US');
const sar = n => `<span class="sar"><bdi>${num(n)}</bdi> ${t('ر.س', 'SAR')}</span>`;
const url = p => (BASE + p) || './';
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };
const icon = n => `<svg class="i i-${n}" viewBox="0 0 256 256" aria-hidden="true">${window.LMD_I[n]}</svg>`;
const addon = id => C.addons.find(a => a.id === id);
const item = id => { const p = P[id]; if (p) return { id, name: AR ? p.n : p.e, brand: p.b, price: p.p, p }; const a = addon(id); return a && { id, name: AR ? a.ar : a.en, brand: '', price: a.price, addon: 1 }; };
/* the measured size of the piece inside its photo, see src/data/fit.json */
const fitOf = k => { const z = window.LMD_Z[k]; return z ? ` style="--z:${z[0]};--tx:${z[1]}%;--ty:${z[2]}%"` : ''; };
const thumb = it => it.p && it.p.i ? `<span class="shot${it.p.f ? ' is-photo' : ''}"${it.p.f ? '' : fitOf(it.p.i)}><img src="${ROOT}static/img/${it.p.i}s.webp" alt="" width="440" height="440" loading="lazy"></span>` : `<span class="addon-i">${icon('gift')}</span>`;
const href = p => url(`p/${p.s}/`);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- live store ---------- */
const api = (action, body) => fetch(`${C.api}${action}&language=${AR ? 'ar' : 'en-gb'}`, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin' } : { credentials: 'same-origin' }).then(r => r.json().then(j => (r.ok && !j.error ? j : Promise.reject(j))));

/* ---------- tracking: one event_id shared by browser and server ---------- */
const Q = new URLSearchParams(location.search);
(() => { const a = store.get('lmd_attr', {}), now = {}; ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'ttclid', 'ScCid'].forEach(k => { if (Q.get(k)) now[k] = Q.get(k).slice(0, 200); });
  if (a.at && Date.now() - a.at > 90 * 864e5) { delete a.first; delete a.last; delete a.at; }
  if (Object.keys(now).length) { now.page = location.pathname; if (!a.first) { a.first = now; a.at = Date.now(); } a.last = now; store.set('lmd_attr', a); } })();
const FB = { view_item: 'ViewContent', add_to_cart: 'AddToCart', begin_checkout: 'InitiateCheckout', add_payment_info: 'AddPaymentInfo', purchase: 'Purchase', contact: 'Contact', search: 'Search' };
const TT = { ...FB, purchase: 'CompletePayment' }, SC = { view_item: 'VIEW_CONTENT', add_to_cart: 'ADD_CART', begin_checkout: 'START_CHECKOUT', add_payment_info: 'ADD_BILLING', purchase: 'PURCHASE', contact: 'CUSTOM_EVENT_1', search: 'SEARCH' };
window.dataLayer = window.dataLayer || [];
function track(name, items = [], extra = {}) {
  const ids = items.map(i => i.id), value = extra.value ?? items.reduce((s, i) => s + i.price * (i.q || 1), 0), event_id = extra.event_id || `${name}.${Date.now().toString(36)}.${Math.random().toString(36).slice(2, 8)}`;
  const gi = items.map((i, x) => ({ item_id: i.id, item_name: i.p ? i.p.n : i.name, item_brand: i.brand || 'La Maison Dorée', item_category: i.p ? i.p.c : 'addon', price: i.price, quantity: i.q || 1, index: x }));
  window.dataLayer.push({ ecommerce: null }); window.dataLayer.push({ event: name, event_id, ...extra, ecommerce: { currency: 'SAR', value, items: gi, ...(extra.transaction_id && { transaction_id: extra.transaction_id }) } });
  const d = { currency: 'SAR', value, content_type: 'product', content_ids: ids, contents: gi.map(g => ({ id: g.item_id, quantity: g.quantity, item_price: g.price })) };
  try { if (window.fbq && FB[name]) fbq('track', FB[name], d, { eventID: event_id }); if (window.ttq && TT[name]) ttq.track(TT[name], { ...d, content_id: ids[0] }, { event_id }); if (window.snaptr && SC[name]) snaptr('track', SC[name], { price: value, currency: 'SAR', item_ids: ids, client_dedup_id: event_id, transaction_id: extra.transaction_id }); } catch { /* a blocked pixel never stops the shop */ }
  return event_id;
}
if (LIVE) {
  const add = src => { const s = D.createElement('script'); s.async = true; s.src = src; D.head.append(s); };
  const px = C.pixels;
  if (px.gtm) { dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' }); add(`https://www.googletagmanager.com/gtm.js?id=${px.gtm}`); }
  if (px.ga4 && !px.gtm) { add(`https://www.googletagmanager.com/gtag/js?id=${px.ga4}`); window.gtag = function () { dataLayer.push(arguments); }; gtag('js', new Date()); gtag('config', px.ga4); }
  if (px.meta) { const n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; window._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = []; add('https://connect.facebook.net/en_US/fbevents.js'); fbq('init', px.meta); fbq('track', 'PageView'); }
  if (px.tiktok) { const q = window.ttq = []; window.TiktokAnalyticsObject = 'ttq'; ['page', 'track', 'identify'].forEach(m => { q[m] = (...a) => q.push([m, ...a]); }); q._i = { [px.tiktok]: [] }; q._t = { [px.tiktok]: Date.now() }; q._o = {}; add(`https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${px.tiktok}&lib=ttq`); q.page(); }
  if (px.snap) { const s = window.snaptr = function () { s.handleRequest ? s.handleRequest.apply(s, arguments) : s.queue.push(arguments); }; s.queue = []; add('https://sc-static.net/scevent.min.js'); snaptr('init', px.snap); snaptr('track', 'PAGE_VIEW'); }
}

/* ---------- live price and stock, kept for the visit so every page opens with the right number ---------- */
/* Ratings: real reviews only. On the store they come from OpenCart; before that, from the config. */
const RATE = {}; C.reviews.forEach(r => { const k = RATE[r.id] || (RATE[r.id] = [0, 0]); k[0] = (k[0] * k[1] + r.stars) / (k[1] + 1); k[1]++; });
/* Until the first real reviews arrive, the design preview fills the stars with sample numbers and says so on every page.
   It runs on the preview address only: any other host, the real store included, shows real reviews or nothing. */
const SS = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch { /* private mode */ } } };
const PREVIEW = /(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
if (PREVIEW && Q.get('demo')) SS.set('lmd_demo', Q.get('demo') === 'off' ? '0' : '1');
const DEMO = PREVIEW && !LIVE && !C.reviews.length && SS.get('lmd_demo') !== '0';
if (DEMO) { Object.keys(P).forEach(id => { const h = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7); RATE[id] = [4.3 + h % 6 / 10, 3 + h % 34]; }); D.body.insertAdjacentHTML('afterbegin', `<p class="demo-b">${t('معاينة: التقييمات أمثلة للشكل، وتُستبدل بآراء عملائكم', 'Preview: sample ratings, not real reviews')} <a href="?demo=off">${t('إخفاء', 'Hide')}</a></p>`); }
const stars = a => `<i class="st" style="--s:${(a / 5 * 100).toFixed(0)}%" aria-hidden="true"></i>`;
const rates = () => $$('[data-rate]').forEach(e => { const r = RATE[e.dataset.rate]; e.hidden = !r; if (r) { e.innerHTML = `${stars(r[0])}<b>${r[0].toFixed(1)}</b> <span>(${num(r[1])})</span>`; e.setAttribute('aria-label', t(`التقييم ${r[0].toFixed(1)} من 5، عدد المقيّمين ${r[1]}`, `Rated ${r[0].toFixed(1)} of 5 by ${r[1]} people`)); } });
function applyLive(list) {
  Object.keys(list || {}).forEach(id => { const v = list[id]; if (v.n) RATE[id] = [v.r, v.n]; else delete RATE[id]; }); rates();
  let ch = false; if (!list || !Object.keys(list).length) return ch;
  Object.keys(P).forEach(id => { const p = P[id], v = list[id]; if (v && p.p !== v.price) { p.p = v.price; ch = true; } const o = v && v.stock ? 0 : 1; if (p.o !== o) { p.o = o; ch = true; } });
  C.addons = C.addons.filter(a => list[a.id] && list[a.id].stock).map(a => ({ ...a, price: list[a.id].price }));
  $$('.card[data-id],[data-product]').forEach(e => {
    const id = e.dataset.id || e.dataset.product, p = P[id], page = e === D.body; if (!p) return;
    $$('[data-q4]', e).forEach(x => { x.textContent = num(p.p / 4); }); $$('[data-qm]', e).forEach(x => { x.textContent = num(p.p / C.tm); });
    $$(page ? '.buy>.price .sar,.stick .price .sar,.btn-price .sar' : '.price .sar', e).forEach(x => { x.outerHTML = sar(p.p); });
    if (p.o) $$(page ? '[data-buy],.stick' : '.card-b', e).forEach(x => { const k = $('.duo', x) || $('[data-add]', x); if (k) k.outerHTML = `<button class="btn btn-line" data-notify="${id}">${t('أبلغني عند التوفر', 'Notify me when available')}</button>`; });
  });
  return ch;
}
const refresh = () => api('products').then(r => { setTimeout(() => D.dispatchEvent(new CustomEvent('lmd:live'))); try { sessionStorage.setItem('lmd_live', JSON.stringify({ at: Date.now(), p: r.products })); } catch { /* private mode */ } return applyLive(r.products); });
if (LIVE) { try { const c = JSON.parse(sessionStorage.getItem('lmd_live')); if (c && Date.now() - c.at < 9e5) applyLive(c.p); } catch { /* first visit */ } }

/* ---------- cart ---------- */
let cart = store.get('lmd_cart', []).filter(l => item(l.id) && l.q > 0);
const lines = () => cart.map(l => ({ ...item(l.id), q: l.q }));
const total = () => lines().reduce((s, l) => s + l.price * l.q, 0);
const qtyAll = () => cart.reduce((s, l) => s + l.q, 0);
const save = () => { store.set('lmd_cart', cart); if (!cart.some(l => P[l.id])) { cart = []; store.set('lmd_cart', cart); } counts(); D.dispatchEvent(new CustomEvent('lmd:cart')); };
function counts(bounce) { const n = qtyAll(); $$('[data-cart-all]').forEach(b => { b.textContent = n; }); $$('[data-wish-all]').forEach(b => { b.textContent = store.get('lmd_wish', []).length; }); if (bounce) $$('.cartlink,.menu-c').forEach(b => { b.classList.remove('bounce'); void b.offsetWidth; b.classList.add('bounce'); }); $$('[data-cart-n]').forEach(b => { b.hidden = !n; b.textContent = n; if (bounce) { b.classList.remove('bounce'); void b.offsetWidth; b.classList.add('bounce'); } }); const w = store.get('lmd_wish', []).length; $$('[data-wish-n]').forEach(b => { b.hidden = !w; b.textContent = w; }); }
let last = null;
function put(id, q = 1, silent) { const l = cart.find(x => x.id === id); if (l) l.q = Math.min(l.q + q, 20); else cart.push({ id, q }); if (P[id]) last = id; save(); if (!silent) track('add_to_cart', [{ ...item(id), q }]); }
function setQ(id, q) { const l = cart.find(x => x.id === id); if (!l) return; const was = l.q; if (q < 1) return drop(id); l.q = Math.min(q, 20); save(); track(l.q > was ? 'add_to_cart' : 'remove_from_cart', [{ ...item(id), q: Math.abs(l.q - was) }]); draw(id); }
function drop(id) { const i = cart.findIndex(x => x.id === id); if (i < 0) return; const [l] = cart.splice(i, 1), before = [...cart]; $$(`.ci[data-id="${id}"]`).forEach(e => e.classList.add('out')); track('remove_from_cart', [{ ...item(id), q: l.q }]);
  setTimeout(() => { save(); draw(); }, calm ? 0 : 250);
  toast(t('أُزيلت القطعة من السلة', 'Removed from your cart'), t('تراجع', 'Undo'), () => { cart = before; cart.splice(i, 0, l); save(); draw(); }, 5000); }
const freeBar = () => { const s = total(), left = C.free - s;
  // furniture travels free only inside Riyadh, so say so before checkout does
  if (cart.some(l => P[l.id] && P[l.id].w)) return `<div class="free big"><p>${icon('truck')}<span>${t('توصيل وتركيب داخل الرياض. خارجها نؤكد لك التكلفة قبل التوصيل', 'Delivered and installed in Riyadh. Elsewhere we confirm the cost before delivery')}</span></p></div>`;
  return `<div class="free${left <= 0 ? ' full' : ''}"><p>${left > 0 ? t(`باقي ${num(left)} ر.س ويصلك التوصيل مجانًا`, `SAR ${num(left)} more for free delivery`) : t('طلبك يصلك بتوصيل مجاني', 'Your order ships free')}</p><div><i></i></div></div>`; };
const fillFree = box => { const i = $('.free div i', box); if (i) i.style.setProperty('--w', Math.min(100, total() / C.free * 100) + '%'); };
const row = l => `<div class="ci" data-id="${l.id}">${l.p ? `<a href="${href(l.p)}" tabindex="-1" aria-hidden="true">${thumb(l)}</a>` : thumb(l)}<div>${l.brand ? `<p class="brand">${esc(l.brand)}</p>` : ''}<h3>${l.p ? `<a href="${href(l.p)}">${esc(l.name)}</a>` : esc(l.name)}</h3></div><span data-line>${sar(l.price * l.q)}</span><div class="qt"><div class="qty"><button data-q="-1" aria-label="${t('أنقص الكمية', 'Decrease quantity')}">${icon('minus')}</button><b aria-live="polite">${l.q}</b><button data-q="1" aria-label="${t('زد الكمية', 'Increase quantity')}">${icon('plus')}</button></div></div><button class="rm" data-rm>${t('إزالة', 'Remove')}</button></div>`;
function extras() { const src = last && cart.some(l => l.id === last) ? last : (cart.filter(l => P[l.id]).slice(-1)[0] || {}).id; if (!src) return []; const small = (P[src].x || []).filter(i => P[i] && !P[i].o && (P[i].p <= 1000 || P[src].w)); const r = [...small.slice(0, P[src].w ? 2 : 1), ...C.addons.map(a => a.id)]; if (cart.some(l => l.id !== src && P[l.id] && P[l.id].u === 'diffusers') && !r.includes('4096')) r.unshift('4096'); return [...new Set(r)].filter(i => i !== src).slice(0, 3); }
const adds = ids => ids.length ? `<section class="adds"><h3>${t('لمسات تكمّل طلبك', 'Touches to complete your order')}</h3><ul>${ids.map(i => { const it = item(i), on = cart.some(l => l.id === i); return `<li>${thumb(it)}<span>${esc(it.name)}</span>${sar(it.price)}<button class="btn btn-line" data-extra="${i}"${on ? ' disabled' : ''}>${on ? t('✓ في السلة', '✓ In cart') : t('أضف', 'Add')}</button></li>`; }).join('')}</ul></section>` : '';
const pills = '<span class="pays"><b class="pl pl-tabby">tabby</b><b class="pl pl-tamara">tamara</b></span>';
const inst4 = s => t(`أو 4 دفعات × ${num(s / 4)} ر.س`, `or 4 payments × SAR ${num(s / 4)}`);
const emptyBox = () => `<div class="empty"><p>${t('سلتك تنتظر أول قطعة', 'Your cart is waiting for its first piece')}</p><a class="btn" href="${url('best-sellers/')}">${t('تسوّق الأكثر مبيعًا', 'Shop best sellers')}</a></div>`;
const giftLine = () => { const g = store.get('lmd_gift'); return g && g.on ? `<p class="gift-l">${icon('gift')}<span>${t('هدية إلى', 'A gift for')} ${esc(g.gname || '')}</span></p>` : `<p class="gift-l">${icon('gift')}<span>${t('جاهزة للإهداء؟ نغلّفها لك', 'Ready to gift? We’ll wrap it for you')}</span></p>`; };
let shown = 0, added = false, ex = [];
function countUp(el, to) { const from = shown || to; shown = to; if (!el) return; if (calm || from === to) { el.innerHTML = sar(to); return; } const s = performance.now(); (function f(n) { const k = Math.min((n - s) / 300, 1); el.innerHTML = sar(from + (to - from) * k); if (k < 1) requestAnimationFrame(f); })(s); }
function draw(ticked) {
  const side = $('#cart-b'), pg = $('#cartp'), n = qtyAll();
  if (side) { $('#cart-t').textContent = t('سلتك', 'Your cart') + (n ? ` (${n})` : '');
    if (!n) { side.innerHTML = emptyBox(); $('#cart-f').hidden = true; } else {
      const bar = $('.free div i', side), w = bar && bar.style.getPropertyValue('--w');
      const st = side.scrollTop, sx = $('.adds ul', side)?.scrollLeft || 0;
      side.innerHTML = (added ? `<p class="added">${icon('check')}${t('أُضيفت إلى سلتك', 'Added to your cart')}</p>` : '') + freeBar() + lines().map(row).join('') + adds(ex.length ? ex : extras()) + giftLine();
      side.scrollTop = st; if ($('.adds ul', side)) $('.adds ul', side).scrollLeft = sx;
      const b2 = $('.free div i', side); if (w && b2) b2.style.setProperty('--w', w); requestAnimationFrame(() => requestAnimationFrame(() => fillFree(side)));
      const f = $('#cart-f'); f.hidden = false; f.innerHTML = `<p class="tot"><span>${t('الإجمالي شامل الضريبة', 'Total incl. VAT')}</span><strong></strong></p><p class="inst">${inst4(total())} ${pills}</p><a class="btn" href="${url('checkout/')}">${t('إتمام الطلب', 'Checkout')}</a>${D.body.classList.contains('p-cart') ? '' : `<button class="tl" data-close>${t('متابعة التسوّق', 'Continue shopping')}</button>`}`; if (!pg) countUp($('.tot strong', f), total()); else $('.tot strong', f).innerHTML = sar(total()); } }
  if (pg) { pg.innerHTML = n ? `<div>${freeBar()}${lines().map(row).join('')}${giftLine()}${adds(extras())}</div><aside><p class="tot"><span>${t('الإجمالي شامل الضريبة', 'Total incl. VAT')}</span><strong></strong></p><p class="inst">${inst4(total())} ${pills}</p><p class="inst">${total() >= C.free ? '' : t('تُحسب رسوم التوصيل حسب المدينة في الخطوة التالية.', 'Delivery is worked out by city in the next step.')}</p><a class="btn" href="${url('checkout/')}">${t('إتمام الطلب', 'Checkout')}</a><ul class="ca-l"><li>${t('استبدال خلال 7 أيام وإرجاع خلال 3 أيام', 'Exchange within 7 days, return within 3')}</li><li>${t('دفع آمن، ولا نحتفظ ببيانات بطاقتك', 'Secure payment. We never keep your card details')}</li></ul><button class="tl" data-share-cart>${t('أرسل السلة لمن يشاركك القرار', 'Send the cart to whoever decides with you')}</button><a class="tl" href="${url('')}">${t('متابعة التسوّق', 'Continue shopping')}</a></aside>` : emptyBox(); if (n) { countUp($('.tot strong', pg), total()); requestAnimationFrame(() => fillFree(pg)); } }
  if (ticked) $$(`.ci[data-id="${ticked}"] .qty b`).forEach(b => b.classList.add('tick'));
}
D.addEventListener('click', e => {
  const q = e.target.closest('.ci [data-q]'), r = e.target.closest('.ci [data-rm]'), x = e.target.closest('[data-extra]');
  if (q) { const id = q.closest('.ci').dataset.id, d = +q.dataset.q; setQ(id, cart.find(l => l.id === id).q + d); $(`.ci[data-id="${id}"] [data-q="${d}"]`)?.focus({ preventScroll: true }); }
  if (r) { r.disabled = true; drop(r.closest('.ci').dataset.id); }
  if (x) { const keep = last; put(x.dataset.extra); last = keep; draw(); }
});

/* ---------- panels ---------- */
let cur = null, back = null;
$$('main .panel').forEach(p => D.body.append(p)); /* main turns inert while a panel is open */
const veil = $('#veil'), FOC = 'a[href],button:not([disabled]),input,select,textarea,summary,[tabindex="0"]';
function open(id) { const p = $('#' + id); if (!p) return; if (p.tagName === 'DIALOG') { p.showModal(); return; } $$('dialog[open]').forEach(d => d.close()); if (cur) close(true); back = D.activeElement; cur = p; p.hidden = false; void p.offsetWidth; p.classList.add('on'); veil.classList.add('on'); D.body.style.overflow = 'hidden'; $$('main,header.hd,.ft,.bar,.stick,.tabbar').forEach(x => { x.inert = true; }); $('[data-close]', p).focus({ preventScroll: true }); if (id === 'cart') track('view_cart', lines()); }
function close(fast) { if (!cur) return; const p = cur; cur = null; p.classList.remove('on'); veil.classList.remove('on'); D.body.style.overflow = ''; $$('main,header.hd,.ft,.bar,.stick,.tabbar').forEach(x => { x.inert = false; }); setTimeout(() => { if (cur !== p) p.hidden = true; }, fast ? 0 : 300); if (back && back.isConnected) back.focus({ preventScroll: true }); if (p.id === 'cart') { added = false; ex = []; } }
veil.addEventListener('click', () => close());
D.addEventListener('keydown', e => { if (!cur) return; if (e.key === 'Escape') close(); if (e.key === 'Tab') { const f = $$(FOC, cur).filter(x => x.offsetParent); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); } } });
D.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'), oc = e.target.closest('[data-open-cart]');
  if (o) open(o.dataset.open);
  if (oc && $('#cart') && !D.body.classList.contains('p-cart')) { e.preventDefault(); ex = extras(); draw(); open('cart'); }
  if (e.target.closest('[data-close]')) close();
  const x = e.target.closest('[data-x]'); if (x) x.closest('dialog').close();
  if (e.target.tagName === 'DIALOG') e.target.close();
});
let tt; function toast(msg, act, fn, ms = 3500) { const el = $('#toast'); el.innerHTML = `<span>${esc(msg)}</span>`; if (act) { const b = D.createElement('button'); b.textContent = act; b.onclick = () => { el.classList.remove('on'); fn(); }; el.append(b); } el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), ms); }

/* ---------- add to cart, wishlist, WhatsApp ---------- */
const wait = ms => new Promise(r => setTimeout(r, ms));
function fly(from) { const im = from && $('img', from), to = $$('[data-open-cart]').find(x => x.offsetParent); if (calm || !im || !to) return Promise.resolve(); const a = im.getBoundingClientRect(), b = to.getBoundingClientRect(); if (a.bottom < 0 || a.top > innerHeight) return Promise.resolve(); const s = Math.min(a.width, 220), c = im.cloneNode(); c.className = 'fly'; c.removeAttribute('loading'); Object.assign(c.style, { left: a.left + (a.width - s) / 2 + 'px', top: a.top + (a.height - s) / 2 + 'px', width: s + 'px', height: s + 'px' }); D.body.append(c);
  return c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.12)`, opacity: .4 }], { duration: 500, easing: 'cubic-bezier(.5,0,.3,1)' }).finished.finally(() => c.remove()); }
async function addBtn(btn, ids, from, quiet) {
  if (btn.getAttribute('aria-busy') === 'true' || btn.classList.contains('ok')) return;
  const sp = $('span', btn), was = sp.innerHTML; btn.setAttribute('aria-busy', 'true'); await wait(300); btn.removeAttribute('aria-busy');
  ids.forEach(([id, q]) => put(id, q)); btn.classList.add('ok'); sp.textContent = btn.classList.contains('btn-s') ? '✓' : t('تمت الإضافة ✓', 'Added ✓');
  fly(from).then(() => counts(true)); setTimeout(() => { btn.classList.remove('ok'); sp.innerHTML = was; }, 1200);
  await wait(quiet ? 0 : 420); added = true; ex = extras(); draw(); if (!quiet && $('#cart') && !D.body.classList.contains('p-cart')) open('cart');
}
const siteUrl = p => (LIVE ? location.origin + '/' : C.site) + 'p/' + p.s + '/';
const waMsg = (n, k, p, u) => `السلام عليكم، أرغب في طلب ${n} – كود ${k} – بسعر ${num(p)} ر.س. أرجو تأكيد مدة التوصيل والتركيب.\n${u}`;
const waUrl = m => `https://wa.me/${C.wa}?text=${encodeURIComponent(m)}`;
D.addEventListener('click', e => {
  const b = e.target.closest('[data-add]'); if (b) { const box = b.closest('.card,.sheet,.story,.ring') || b.closest('.mini') || b.closest('.cn-half') || (b.closest('.pdp,.stick') && $('.gal-m')); addBtn(b, [[b.dataset.add, 1]], box, 'quiet' in b.dataset); }
  const w = e.target.closest('[data-wa]'); if (w) { const p = P[w.dataset.wa]; w.href = waUrl(waMsg(p.n, p.k, p.p, siteUrl(p))); track('contact', [item(w.dataset.wa)], { method: 'whatsapp' }); }
  if (e.target.closest('[data-wa-help]')) track('contact', [], { method: 'whatsapp', value: 0 });
  const h = e.target.closest('[data-wish]'); if (h) { let l = store.get('lmd_wish', []); const id = h.dataset.wish, on = !l.includes(id); l = on ? [...l, id] : l.filter(x => x !== id); store.set('lmd_wish', l); hearts(); counts(); if (on) { track('add_to_wishlist', [item(id)]); toast(t('حُفظت في المفضلة', 'Saved to your wishlist')); } if (!on && $('#wishp')) wishPage(); }
  const n = e.target.closest('[data-notify]'); if (n) { const p = P[n.dataset.notify]; window.open(waUrl(`السلام عليكم، أرجو إبلاغي عند توفر ${p.n} – كود ${p.k}.\n${siteUrl(p)}`), '_blank', 'noopener'); if (LIVE) api('notify', { id: n.dataset.notify }).catch(() => {}); }
});
const hearts = () => { rates(); slides(); const l = store.get('lmd_wish', []); $$('[data-wish]').forEach(h => h.setAttribute('aria-pressed', l.includes(h.dataset.wish))); };

/* ---------- card built in the browser (search, wishlist, thank-you) ---------- */
const BADGE = { best: ['الأكثر مبيعًا', 'Best seller'], new: ['جديد', 'New'], pre: ['طلب مسبق', 'Pre-order'], pick: ['من اختياراتنا', 'Our pick'] };
const two = (l, m) => `<span><u class="lg">${l}</u><u class="sm">${m}</u></span>`;
const shotH = k => { const cut = k[0] === '!'; return `<span class="shot${cut ? '' : ' is-photo'}"${cut ? fitOf(k.slice(1)) : ''}><img src="${ROOT}static/img/${cut ? k.slice(1) : k}s.webp" alt="" width="440" height="440" loading="lazy"></span>`; };
const views = p => (p.i ? [(p.f ? '' : '!') + p.i, ...p.g] : []);
const badgeH = p => { const b = p.r === 2 ? 'best' : p.m; return b ? `<span class="badge b-${b}">${b === 'best' ? icon('star') : ''}${BADGE[b][AR ? 0 : 1]}</span>` : ''; };
const tonesH = p => (p.z.length ? `<span class="tones" aria-hidden="true">${p.z.slice(0, 4).map(h => `<i style="background:${h}"></i>`).join('')}${p.z.length > 4 ? `<b>+${p.z.length - 4}</b>` : ''}</span>` : '');
const instH = p => t(`أو 4 × ${num(p.p / 4)} ر.س مع تابي`, `or 4 × SAR ${num(p.p / 4)} with Tabby`);
const btns = id => { const p = P[id]; return p.o ? `<button class="btn btn-line" data-notify="${id}">${t('أبلغني عند التوفر', 'Notify me')}</button>` : p.w ? `<div class="duo"><button class="btn" data-add="${id}">${icon('bag')}${two(t('اطلبها من الموقع', 'Order online'), t('اطلبها الآن', 'Order now'))}</button><a class="btn btn-line" data-wa="${id}" href="#" target="_blank" rel="noopener">${icon('wa')}${two(t('اطلبها عبر واتساب', 'WhatsApp'), t('واتساب', 'WhatsApp'))}</a></div>` : `<button class="btn btn-line" data-add="${id}">${icon('plus')}<span>${t('أضف إلى السلة', 'Add to cart')}</span></button>`; };
const cardH = id => { const it = item(id), p = it.p, u = href(p), v = views(p);
  return `<article class="card" data-id="${id}"><div class="card-m"><a class="card-img" href="${u}" tabindex="-1" aria-hidden="true">${v.length ? `<span class="cs" tabindex="-1">${v.map(shotH).join('')}</span>` : `<span class="pend"><strong>${esc(it.name)}</strong></span>`}</a>${v.length > 1 ? `<span class="cd" aria-hidden="true">${v.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span>` : ''}${badgeH(p)}<button class="heart" data-wish="${id}" aria-label="${t('أضف إلى المفضلة', 'Add to wishlist')}" aria-pressed="false">${icon('heart')}</button><button class="qk" data-quick="${id}" aria-label="${t('نظرة سريعة', 'Quick view')}">${icon('eye')}</button></div>
<div class="card-b"><div class="card-t"><p class="brand">${esc(p.b) || '&nbsp;'}</p>${tonesH(p)}</div><h3><a href="${u}">${esc(it.name)}</a></h3><a class="rate" data-rate="${id}" href="${u}#reviews" hidden></a><div class="card-p"><p class="price">${sar(p.p)}</p><p class="inst">${instH(p)}</p></div>${p.m === 'pre' ? `<p class="ship pre">${icon('truck')}${t('يصلك خلال 4 إلى 7 أشهر', 'Arrives in 4 to 7 months')}</p>` : ''}${btns(id)}</div></article>`; };
const gridH = ids => `<div class="grid g4">${ids.map(cardH).join('')}</div>`;

/* ---------- sliders: every product moves by itself, and stops the moment someone takes over ---------- */
const at = b => Math.round(Math.abs(b.scrollLeft) / (b.clientWidth || 1));
const to = (b, i, jump) => b.scrollTo({ left: (AR ? -1 : 1) * i * b.clientWidth, behavior: calm || jump ? 'auto' : 'smooth' });
const autos = new Set(); let beat = 0;
const seenBy = 'IntersectionObserver' in window && new IntersectionObserver(l => l.forEach(e => { e.target.lmdOn = e.isIntersecting; }), { threshold: .55 });
const paused = () => calm || SS.get('lmd_still') === '1';
/* one step: forward to the last photo, then back, so nothing jumps */
function step(b) { const n = b.children.length, i = at(b); if (i >= n - 1) b.lmdDir = -1; if (i <= 0) b.lmdDir = 1; const nx = i + b.lmdDir, im = $('img', b.children[nx]); if (im && !im.complete) { im.loading = 'eager'; return; } to(b, nx); }
function slides() { $$('.cs:not([data-on])').forEach(b => { b.dataset.on = ''; if (b.children.length < 2) return; const d = $$('.cd i', b.closest('.card-m')); let was = 0;
  b.addEventListener('scroll', () => { const i = at(b); if (i !== was) { d.forEach((x, k) => x.classList.toggle('on', k === i)); was = i; } }, { passive: true });
  ['touchstart', 'wheel'].forEach(e => b.addEventListener(e, () => autos.delete(b), { passive: true, once: true }));
  b.lmdAt = autos.size % 3; if (seenBy) { autos.add(b); seenBy.observe(b); } }); }
/* three groups take turns: each card changes every 1.5 seconds, never all at once */
setInterval(() => { beat++; if (D.hidden || cur || paused()) return; autos.forEach(b => { if (!b.isConnected) autos.delete(b); else if (b.lmdOn && beat % 3 === b.lmdAt) step(b); }); }, 500);

/* ---------- search: Arabic and English, forgiving spelling ---------- */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640\u200f]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[«»"'’—–,،.()]/g, ' ').replace(/(^|\s)(وال|بال|ال)(?=\S{3})/g, '$1').replace(/\s+/g, ' ').trim();
const SYN = [['فواحه', 'فواحات', 'diffuser', 'diffusers', 'معطر', 'موزع'], ['اريكه', 'ارايك', 'كنبه', 'كنب', 'صوفا', 'صوفه', 'sofa', 'sofas', 'couch'], ['كرسي', 'كراسي', 'armchair', 'chair', 'chairs'], ['طاوله', 'طاولات', 'ترابيزه', 'table', 'tables'], ['شمعه', 'شموع', 'candle', 'candles'], ['باقه', 'ورد', 'زهور', 'ورود', 'flowers', 'flower', 'rose', 'roses', 'bouquet'], ['زنبق', 'ليلي', 'lily'], ['هديه', 'هدايا', 'بوكس', 'صندوق', 'gift', 'gifts', 'box'], ['كتاب', 'كتب', 'book', 'books'], ['مرايه', 'مراه', 'مرايا', 'mirror', 'mirrors'], ['مصباح', 'لمبه', 'اباجوره', 'اضاءه', 'lamp', 'lamps', 'light'], ['مزهريه', 'فازه', 'vase', 'vases'], ['خارجيه', 'خارجي', 'حوش', 'جلسه', 'جلسات', 'outdoor'], ['تعبيه', 'عبوه', 'ريفيل', 'refill', 'refills'], ['مارينا', 'marina'], ['بيمليكو', 'pimlico'], ['كاليفورنيا', 'california'], ['كوت', 'cote'], ['نوار', 'noire'], ['باوباب', 'baobab'], ['لولو', 'pearls', 'pearl'], ['ابيض', 'بيضاء', 'white'], ['اسود', 'سوداء', 'black'], ['بني', 'بنيه', 'brown'], ['اخضر', 'خضراء', 'green'], ['ازرق', 'زرقاء', 'كحلي', 'كحليه', 'blue', 'navy'], ['وردي', 'ورديه', 'pink'], ['دله', 'دوارق', 'ترمس', 'ترامس', 'carafe', 'carafes'], ['قهوه', 'coffee']].map(g => g.map(norm));
let idx; const index = () => idx || (idx = Object.entries(P).map(([id, p]) => { const c = C.cats.find(k => k[0] === p.c), s = c && c[3].find(z => z[0] === p.u); return { id, r: p.r, n: ` ${norm(p.n + ' ' + p.e)} `, a: ` ${norm([p.n, p.e, p.b, p.k, p.t, c && c[1] + ' ' + c[2], s && s[1] + ' ' + s[2]].join(' '))} ` }; }));
function find(q) { const ws = norm(q).split(' ').filter(Boolean); if (!ws.length) return []; const al = ws.map(w => [...new Set([w, ...SYN.filter(g => g.some(x => x === w || (w.length > 3 && x.startsWith(w)))).flat()])]);
  return index().map(x => { let s = 0; for (const a of al) { const h = a.reduce((m, w, i) => Math.max(m, x.n.includes(' ' + w) ? (i ? 5 : 7) : x.a.includes(' ' + w) ? 3 : w.length > 3 && x.a.includes(w) ? 1 : 0), 0); if (!h) return null; s += h; } return { id: x.id, s: s + x.r * .6 }; }).filter(Boolean).sort((a, b) => b.s - a.s).map(x => x.id); }
$$('.srch').forEach(f => { const inp = $('input', f), box = $('.sug', f); let sel = -1;
  const hide = () => { box.hidden = true; inp.setAttribute('aria-expanded', 'false'); sel = -1; };
  const show = () => { const q = inp.value.trim(); if (q.length < 2) return hide(); const r = find(q); const best = Object.keys(P).filter(i => P[i].r === 2).slice(0, 3); box.innerHTML = (r.length ? r.slice(0, 6) : best).map(i => { const it = item(i); return `<a href="${href(it.p)}">${thumb(it)}<span>${esc(it.name)}</span>${sar(it.price)}</a>`; }).join('') + (r.length ? `<a class="all" href="${url('search/')}?q=${encodeURIComponent(q)}">${t(`كل النتائج (${r.length})`, `All results (${r.length})`)}</a>` : ''); if (!r.length) box.insertAdjacentHTML('afterbegin', `<p>${t('جرّب كلمة أخرى، أو ابدأ من الأكثر مبيعًا:', 'Try another word, or start with the best sellers:')}</p>`); box.hidden = false; inp.setAttribute('aria-expanded', 'true'); sel = -1; };
  let tm; inp.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(show, 90); }); inp.addEventListener('focus', show);
  inp.addEventListener('keydown', e => { const a = $$('a', box); if (e.key === 'Escape') hide(); if (['ArrowDown', 'ArrowUp'].includes(e.key) && !box.hidden) { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length; a.forEach((x, i) => x.setAttribute('aria-selected', i === sel)); a[sel].scrollIntoView({ block: 'nearest' }); } if (e.key === 'Enter' && sel > -1 && a[sel]) { e.preventDefault(); location.href = a[sel].href; } });
  f.addEventListener('submit', e => { if (!inp.value.trim()) e.preventDefault(); }); D.addEventListener('click', e => { if (!f.contains(e.target)) hide(); }); });
if ($('#searchp')) { const q = (Q.get('q') || '').trim(), r = find(q), best = Object.keys(P).filter(i => P[i].r === 2).slice(0, 8); $$('.srch input').forEach(i => { i.value = q; }); if (q) $('#sq').textContent = `«${q}»`; let n = 24; const go = () => { $('#searchp').innerHTML = q && r.length ? `<p class="lst-h">${t(`${r.length} نتيجة`, `${r.length} results`)}</p>${gridH(r.slice(0, n))}${r.length > n ? `<div class="more"><button class="btn btn-line" id="sm">${t('عرض المزيد', 'Show more')}</button></div>` : ''}` : `<p class="none">${q ? t('لم نجد ما يطابق بحثك. جرّب كلمة أخرى، أو ابدأ من الأكثر مبيعًا.', 'Nothing matched your search. Try another word, or start with the best sellers.') : t('اكتب اسم القطعة أو العطر في خانة البحث.', 'Type a piece or a scent in the search box.')}</p>${gridH(best)}`; hearts(); const m = $('#sm'); if (m) m.onclick = () => { n += 24; go(); }; }; go(); if (q) track('search', [], { search_term: q, results: r.length, value: 0 }); }

/* ---------- wishlist and account ---------- */
function wishPage() { const el = $('#wishp'); if (!el) return; const l = store.get('lmd_wish', []).filter(i => P[i]); el.innerHTML = l.length ? `<div class="wl"><button class="btn" data-wl-add>${icon('bag')}<span>${t('أضفها كلها', 'Add them all')}</span></button><button class="btn btn-line" data-wl-send>${icon('share')}<span>${t('أرسل القائمة', 'Send the list')}</span></button></div>${gridH(l)}` : `<div class="empty"><p>${t('احفظ القطع التي أعجبتك هنا', 'Save the pieces you love here')}</p><a class="btn" href="${url('best-sellers/')}">${t('تسوّق الأكثر مبيعًا', 'Shop best sellers')}</a></div>`; hearts(); }
if ($('#wishp') && Q.get('list')) store.set('lmd_wish', [...new Set([...Q.get('list').split(',').filter(i => P[i]), ...store.get('lmd_wish', [])])].slice(0, 60));
wishPage();
if ($('#acct')) { const o = store.get('lmd_orders', []), a = store.get('lmd_addr'); $('#acct').innerHTML = `<section class="full"><h2>${t('طلباتي', 'My orders')}</h2>${o.length ? o.map(x => `<div class="ord"><span><bdi>${esc(x.no)}</bdi><br><small>${new Date(x.at).toLocaleDateString(AR ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB')}</small></span><span>${x.items.length} ${t('قطع', 'pieces')}</span>${sar(x.total)}</div>`).join('') : `<p>${t('تظهر طلباتك هنا بعد أول طلب.', 'Your orders appear here after your first one.')}</p>`}</section><section><h2>${t('عنواني', 'My address')}</h2>${a ? `<p>${esc(a.name)}<br>${esc([a.street, a.district, a.cityLabel].filter(Boolean).join(t('، ', ', ')))}</p><button class="tl" id="fa">${t('حذف العنوان', 'Delete address')}</button>` : `<p>${t('نحفظ عنوانك هنا بعد أول طلب، لتُكمل الطلب التالي أسرع.', 'We save your address here after your first order, to make the next one quicker.')}</p>`}</section><section><h2>${t('المفضلة', 'Wishlist')}</h2><p>${t('القطع التي حفظتها:', 'Pieces you saved:')} ${store.get('lmd_wish', []).length}</p><a class="tl" href="${url('wishlist/')}">${t('عرض المفضلة', 'View wishlist')}</a></section>${LIVE ? `<section class="full"><h2>${t('الدخول إلى حسابك', 'Sign in')}</h2><p>${t('لمتابعة كل طلباتك السابقة من أي جهاز.', 'Follow all your past orders from any device.')}</p><a class="btn" style="max-width:280px" href="/index.php?route=account/login">${t('تسجيل الدخول', 'Sign in')}</a></section>` : ''}`; const f = $('#fa'); if (f) f.onclick = () => { localStorage.removeItem('lmd_addr'); location.reload(); }; }

/* ---------- hero ---------- */
$$('[data-hero]').forEach(h => { const s = $$('.slide', h), d = $$('.dots button', h); let i = 0, tm, hold = false;
  const load = x => { const im = $('img[data-src]', x), so = $('source[data-srcset]', x); if (so) { so.srcset = so.dataset.srcset; so.removeAttribute('data-srcset'); } if (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); } };
  const go = n => { i = (n + s.length) % s.length; load(s[i]); load(s[(i + 1) % s.length]); s.forEach((x, k) => { x.classList.toggle('on', k === i); x.inert = k !== i; x.toggleAttribute('aria-hidden', false); if (k !== i) x.setAttribute('aria-hidden', 'true'); }); d.forEach((x, k) => (k === i ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'))); play(); };
  const play = () => { clearTimeout(tm); if (!hold && !calm && !D.hidden) tm = setTimeout(() => go(i + 1), 6000); };
  $('[data-next]', h).onclick = () => go(i + 1); $('[data-prev]', h).onclick = () => go(i - 1); d.forEach((x, k) => { x.onclick = () => go(k); });
  h.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hold = true; clearTimeout(tm); } }); h.addEventListener('pointerleave', () => { hold = false; play(); }); h.addEventListener('focusin', () => { hold = true; clearTimeout(tm); }); h.addEventListener('focusout', () => { hold = false; play(); });
  let x0; h.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; hold = true; clearTimeout(tm); }, { passive: true }); h.addEventListener('touchend', e => { hold = false; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 45) go(i + ((dx > 0) === AR ? 1 : -1)); else play(); });
  D.addEventListener('visibilitychange', play); const start = () => { load(s[1]); play(); }; if (D.readyState === 'complete') start(); else addEventListener('load', start); });

/* ---------- the set ---------- */
$$('[data-set]').forEach(s => { const box = $$('.piece input', s), sum = $('[data-set-total]', s); let was = null;
  const pick = () => box.filter(b => b.checked).map(b => [b.value, +b.dataset.q]);
  const upd = () => { const v = pick().reduce((a, [i, q]) => a + P[i].p * q, 0), from = was ?? v; was = v; const st = performance.now(); (function f(n) { const k = calm ? 1 : Math.min((n - st) / 300, 1); sum.innerHTML = sar(from + (v - from) * k); if (k < 1) requestAnimationFrame(f); })(st); const all = box.every(b => b.checked), none = v === 0, a = $('[data-set-add]', s); $('span', a).textContent = all ? t('أضف الجلسة كاملة', 'Add the complete set') : t('أضف القطع المختارة', 'Add the chosen pieces'); a.disabled = none; a.style.opacity = none ? .4 : ''; };
  box.forEach(b => b.addEventListener('change', upd)); upd();
  $('[data-set-add]', s).onclick = e => { const p = pick(); if (p.length) addBtn(e.currentTarget, p, $('.set-l', s)); };
  $('[data-set-wa]', s).onclick = e => { const p = pick(), all = p.length === box.length, v = p.reduce((a, [i, q]) => a + P[i].p * q, 0); const nm = (all ? 'جلسة Marina الكاملة' : 'قطع من جلسة Marina') + ' (' + p.map(([i, q]) => P[i].n + (q > 1 ? ` × ${q}` : '')).join('، ') + ')'; e.currentTarget.href = waUrl(waMsg(nm, p.map(([i]) => P[i].k).join('، '), v, (LIVE ? location.origin + '/' : C.site) + 'marina-set/')); track('contact', p.map(([i, q]) => ({ ...item(i), q })), { method: 'whatsapp' }); };
  const cd = $('.spot-c', s), sp = $$('.spot', s), off = () => { cd.hidden = true; sp.forEach(x => x.setAttribute('aria-expanded', 'false')); };
  sp.forEach(b => { b.onclick = () => { const on = b.getAttribute('aria-expanded') === 'true'; off(); if (on) return; const it = item(b.dataset.spot); b.setAttribute('aria-expanded', 'true'); cd.innerHTML = `<a href="${href(it.p)}">${esc(it.name)}</a>${sar(it.price)}<button class="btn" data-add="${it.id}"><span>${t('أضف', 'Add')}</span></button>`; cd.hidden = false; const R = $('.set-pic', s).getBoundingClientRect(), r = b.getBoundingClientRect(), x = r.left - R.left + 22, y = r.top - R.top + 22, h = cd.offsetHeight; cd.style.left = Math.max(10, Math.min(R.width - 240, x - 115)) + 'px'; cd.style.top = Math.max(10, y + 26 + h > R.height ? y - h - 26 : y + 26) + 'px'; }; });
  D.addEventListener('click', e => { if (!e.target.closest('.spot,.spot-c')) off(); }); });

/* ---------- filters, sort, show more ---------- */
$$('[data-listing]').forEach(l => { const g = $('.grid', l), all = $$('.card', g), st = +l.dataset.step || 12, ff = $('#ff'); let n = st, list = all, key = 'lmd_n_' + location.pathname; const saved = +sessionStorage.getItem(key); if (saved) n = saved;
  const f = () => { const o = {}; if (ff) $$('input:checked', ff).forEach(i => (o[i.name] = o[i.name] || []).push(i.value)); return o; };
  const plural = c => t(c > 10 ? `${c} منتجًا` : c === 1 ? 'منتج واحد' : c === 2 ? 'منتجان' : `${c} منتجات`, c === 1 ? '1 product' : `${c} products`);
  const paint = () => { all.forEach(c => { c.hidden = true; }); list.slice(0, n).forEach(c => { c.hidden = false; g.append(c); }); const m = $('[data-more]', l); if (m) m.hidden = list.length <= n; const e = $('.edi', g); if (e) e.hidden = list.length < all.length; };
  const run = keep => { const o = f(); if (!keep) n = st; list = all.filter(c => Object.entries(o).every(([k, v]) => k === 'price' ? v.some(r => { const [a, b] = r.split('-').map(Number); return +c.dataset.price >= a && +c.dataset.price < b; }) : v.includes(c.dataset[k]))); const s = $('[data-sort]', l)?.value; if (s === 'low') list.sort((a, b) => a.dataset.price - b.dataset.price); if (s === 'high') list.sort((a, b) => b.dataset.price - a.dataset.price); if (s === 'rate') { const v = c => { const r = RATE[c.dataset.id]; return r ? (r[0] * r[1] + 4 * 5) / (r[1] + 5) : 0; }; list = [...list].sort((a, b) => v(b) - v(a)); } paint(); const c = Object.values(o).flat().length, ct = $('[data-count]', l); if (ct) ct.textContent = plural(list.length); const no = $('[data-none]', l); if (no) no.hidden = !!list.length; const b = $('.lst-f b', l); if (b) { b.hidden = !c; b.textContent = c; } const sh = $('[data-show]'); if (sh) sh.textContent = t('عرض ', 'Show ') + plural(list.length);
    const ch = $('[data-chips]', l); if (ch && ff) { ch.innerHTML = ''; $$('input:checked', ff).forEach(i => { const x = D.createElement('button'); x.innerHTML = `${esc(i.closest('label').textContent.trim())}${icon('x')}`; x.onclick = () => { i.checked = false; run(); }; ch.append(x); }); } };
  const top = $('option[value=rate]', l); if (top && Object.keys(RATE).length) top.hidden = top.disabled = false;
  if (ff) ff.addEventListener('change', () => run()); $('[data-sort]', l)?.addEventListener('change', () => run()); $$('[data-clear]').forEach(b => { b.onclick = () => { ff && ff.reset(); run(); }; });
  $('[data-more]', l)?.addEventListener('click', () => { const from = n; n += st; sessionStorage.setItem(key, n); paint(); $('h3 a', list[from])?.focus({ preventScroll: true }); });
  run(true); });

/* ---------- product page ---------- */
const PID = D.body.dataset.product;
if (PID) { track('view_item', [item(PID)]);
  const m = $('.gal-m'), th = $$('.gal-t button'), pl = $('[data-play]');
  if (m && th.length) { let on = !paused(), first = true, was = 0; m.lmdOn = true; m.lmdDir = 1; if (seenBy) seenBy.observe(m);
    const show = v => { on = v; pl.innerHTML = icon(v ? 'pause' : 'play'); pl.setAttribute('aria-label', v ? t('إيقاف العرض التلقائي', 'Pause the slideshow') : t('تشغيل العرض التلقائي', 'Play the slideshow')); };
    const own = i => { show(false); to(m, Math.max(0, Math.min(th.length - 1, i))); };
    show(on); setInterval(() => { if (first) { first = false; return; } if (on && m.lmdOn && !D.hidden && !cur && !$('dialog[open]')) step(m); }, 1500);
    pl.onclick = () => { show(!on); SS.set('lmd_still', on ? '0' : '1'); };
    th.forEach((b, i) => { b.onclick = () => own(i); }); $$('[data-go]').forEach(b => { b.onclick = () => own(at(m) + +b.dataset.go); });
    ['touchstart', 'wheel', 'keydown'].forEach(e => m.addEventListener(e, () => show(false), { passive: true, once: true }));
    m.addEventListener('scroll', () => { const i = at(m); if (i === was) return; was = i; $('.gal-c b').textContent = i + 1; th.forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'))); const box = th[i].parentElement, tr = th[i].getBoundingClientRect(), br = box.getBoundingClientRect(); if (tr.right > br.right || tr.left < br.left) box.scrollBy({ left: tr.left - br.left - br.width / 2 }); if (tr.bottom > br.bottom || tr.top < br.top) box.scrollBy({ top: tr.top - br.top - br.height / 2 }); }, { passive: true }); }
  const st = $('#stick'), bu = $('[data-buy]'); new IntersectionObserver(([e]) => st.classList.toggle('on', !e.isIntersecting && (innerWidth < 761 || e.boundingClientRect.top < innerHeight))).observe(bu); }
$$('[data-tabs]').forEach(bx => { const tb = $$('[role=tab]', bx); tb.forEach((b, i) => { b.onclick = () => tb.forEach(x => { const on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; }); b.onkeydown = e => { const d = { ArrowLeft: AR ? 1 : -1, ArrowRight: AR ? -1 : 1 }[e.key]; if (d) { const n = tb[(i + d + tb.length) % tb.length]; n.focus(); n.click(); } }; }); });

/* ---------- recently viewed ---------- */
{ const l = store.get('lmd_seen', []).filter(i => P[i] && i !== PID), el = $('[data-seen]'); if (el && l.length > 1) { el.hidden = false; el.innerHTML = `<header class="sec-h"><h2>${t('شاهدتها مؤخرًا', 'Recently viewed')}</h2></header>${gridH(l.slice(0, 4))}`; } if (PID) store.set('lmd_seen', [PID, ...l].slice(0, 8)); }

/* ---------- phone: the header steps aside while reading down, and returns on the way up ---------- */
{ const hd = $('#hd'); if (hd) { let y0 = scrollY; const size = () => { H.style.setProperty('--hh', hd.offsetHeight + 'px'); H.style.setProperty('--ht', $('.hd-top', hd).offsetHeight + 'px'); }; size(); addEventListener('resize', size);
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - y0) < 8) return; D.body.classList.toggle('stuck', y > 160); D.body.classList.toggle('down', y > y0 && y > 260 && !hd.contains(D.activeElement)); y0 = y; }, { passive: true }); } }

/* ---------- large purchases are decided by two: share a piece or the whole cart ---------- */
const send = (title, text, link) => { track('share', [], { method: navigator.share ? 'native' : 'whatsapp', value: 0 }); if (navigator.share) navigator.share({ title, text, url: link }).catch(() => {}); else window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${link}`)}`, '_blank', 'noopener'); };
D.addEventListener('click', e => {
  const s = e.target.closest('[data-share]'); if (s) { const p = P[s.dataset.share], n = AR ? p.n : p.e; send(n, `${n}\n${num(p.p)} ${t('ر.س شامل الضريبة', 'SAR incl. VAT')}${p.d[0] ? `\n${p.d[AR ? 0 : 1]}` : ''}`, location.href.split(/[?#]/)[0]); }
  const wl = () => store.get('lmd_wish', []).filter(i => P[i]), wa = e.target.closest('[data-wl-add]');
  if (wa) addBtn(wa, wl().filter(i => !P[i].o).map(i => [i, 1]), null);
  if (e.target.closest('[data-wl-send]')) send('La Maison Dorée', `${t('اخترت هذه القطع، ما رأيك؟', 'I picked these. What do you think?')}\n${wl().map(i => `${AR ? P[i].n : P[i].e} ${num(P[i].p)} ${t('ر.س', 'SAR')}`).join('\n')}`, new URL(url('wishlist/'), location.href).href + '?list=' + wl().join(','));
  if (e.target.closest('[data-share-cart]')) send('La Maison Dorée', `${t('ما رأيك في هذه الاختيارات؟', 'What do you think of these?')}\n${lines().map(l => `${l.name}${l.q > 1 ? ` × ${l.q}` : ''}`).join('\n')}\n${num(total())} ${t('ر.س', 'SAR')}`, new URL(url('cart/'), location.href).href + '?restore=' + cart.map(l => `${l.id}:${l.q}`).join(','));
});
/* the review request sent after delivery opens the form of the right piece */
if (P[Q.get('review')] && !D.body.dataset.product) location.replace(href(P[Q.get('review')]) + '#write');

/* ---------- gift form (product page dialog and checkout) ---------- */
const giftVals = f => ({ gname: f.gname.value.trim(), gphone: digits(f.gphone.value), gmsg: f.gmsg.value.trim(), ghide: f.ghide.checked });
const digits = s => { let d = s.replace(/[٠-٩]/g, x => x.charCodeAt(0) - 1632).replace(/[۰-۹]/g, x => x.charCodeAt(0) - 1776).replace(/\D/g, ''); return d.replace(/^00966|^966/, '').replace(/^0/, ''); };
function giftWire(f) { const n = $('[data-gp-name]', f), m = $('[data-gp-msg]', f), c = $('.cnt bdi', f), ph = m.textContent, u = () => { n.textContent = f.gname.value; m.textContent = f.gmsg.value || ph; c.textContent = `${f.gmsg.value.length}/150`; }; f.gname.addEventListener('input', u); f.gmsg.addEventListener('input', u); return u; }
$$('[data-gift]').forEach(f => { giftWire(f); f.addEventListener('submit', e => { const v = giftVals(f); if (!v.gname) { e.preventDefault(); const l = f.gname.closest('.f'); l.classList.add('bad'); $('.err', l).textContent = t('اكتب اسم المُهدى إليه', 'Enter the recipient’s name'); f.gname.focus(); return; } if (v.gphone && !/^5\d{8}$/.test(v.gphone)) { e.preventDefault(); const l = f.gphone.closest('.f'); l.classList.add('bad'); $('.err', l).textContent = t('أدخل رقم جوال من 9 أرقام يبدأ بـ 5', 'Enter a 9-digit mobile number starting with 5'); return; } store.set('lmd_gift', { on: true, ...v }); put(f.dataset.gift); added = true; ex = extras(); draw(); counts(true); setTimeout(() => open('cart'), 60); }); });

/* ---------- design consultation ---------- */
if ($('#ds')) $('#ds').addEventListener('submit', e => { e.preventDefault(); const f = e.target, ph = digits(f.phone.value); let ok = true; [[f.elements.name, f.elements.name.value.trim().length > 1, t('اكتب اسمك', 'Enter your name')], [f.phone, /^5\d{8}$/.test(ph), t('أدخل رقم جوال من 9 أرقام يبدأ بـ 5', 'Enter a 9-digit mobile number starting with 5')]].forEach(([el, v, m]) => { const l = el.closest('.f'); l.classList.toggle('bad', !v); $('.err', l).textContent = v ? '' : m; if (!v && ok) { ok = false; el.focus(); } }); if (!ok) return;
  if (LIVE) api('consult', { name: f.elements.name.value, phone: ph, space: f.space.value, note: f.note.value }).catch(() => {}); track('contact', [], { method: 'consultation', value: 0 });
  const u = waUrl(`السلام عليكم، أرغب في حجز استشارة تصميم.\nالاسم: ${f.elements.name.value.trim()}\nالجوال: +966${ph}\nالمساحة: ${f.space.value}${f.note.value.trim() ? `\nملاحظات: ${f.note.value.trim()}` : ''}`); if (!window.open(u, '_blank', 'noopener')) { /* noopener returns null */ } toast(t('فتحنا لك واتساب لإرسال الطلب', 'WhatsApp is open with your request')); });

/* ---------- list views, once visible ---------- */
if ('IntersectionObserver' in window) $$('[data-list]').forEach(s => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); track('view_item_list', $$('.card:not([hidden])', s).slice(0, 12).map(c => item(c.dataset.id)), { item_list_name: s.dataset.list }); } }); o.observe(s); });

/* ---------- start ---------- */
addEventListener('storage', e => { if (e.key === 'lmd_cart') { cart = store.get('lmd_cart', []); counts(); draw(); } });
addEventListener('pageshow', e => { if (e.persisted) { cart = store.get('lmd_cart', []); counts(); draw(); hearts(); } });
$$('[data-lang]').forEach(a => a.addEventListener('click', () => { if (location.search) a.search = location.search; }));
if (Q.get('restore') && !cart.length) { Q.get('restore').split(',').forEach(x => { const [id, q] = x.split(':'); if (item(id)) cart.push({ id, q: Math.min(+q || 1, 20) }); }); save(); }
window.LMD = { at, to, btns, views, badgeH, tonesH, instH, shotH, hearts, addBtn, refresh, RATE, DEMO, stars, rates, toast, open, waUrl, t, AR, LIVE, C, P, $, $$, sar, num, esc, icon, item, thumb, lines, total, qtyAll, track, api, store, digits, giftWire, giftVals, url, countUp, calm, wait, cardH, adds, inst4, clear() { cart = []; store.set('lmd_cart', []); counts(); }, put, draw };
counts(); hearts(); draw(); if (D.body.classList.contains('p-cart') && cart.length) track('view_cart', lines());
/* the store is the source of truth for price and stock */
if (LIVE) refresh().then(ch => { if (ch) draw(); }).catch(() => {});
})();
