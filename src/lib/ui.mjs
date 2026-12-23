import fs from 'node:fs';
import path from 'node:path';
import cfg from '../config.mjs';
import { ROOT, products, byId, cats, catOf, colors } from './data.mjs';
import { I } from './icons.mjs';
import { copyFor } from '../copy.mjs';

export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const num = n => Math.round(n).toLocaleString('en-US');
/* how much each store photo is enlarged so every piece fills its tile the same way (made by measuring the photos) */
export const FIT = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/fit.json'), 'utf8'));
const fitOf = k => (FIT[k] ? ` style="--z:${FIT[k][0]};--tx:${FIT[k][1]}%;--ty:${FIT[k][2]}%"` : '');
const logo = fs.readFileSync(path.join(ROOT, 'src/logo.svg'), 'utf8').replace('<svg ', '<svg class="logo-svg" role="img" aria-label="La Maison Dorée" ');

export const icon = (n, c = '') => `<svg class="i i-${n} ${c}" viewBox="0 0 256 256" aria-hidden="true">${I[n]}</svg>`;
export const waIcon = icon('wa');
const PAY = {
  apple: '<b class="pl pl-apple" title="Apple Pay"><svg viewBox="0 0 17 20" aria-hidden="true"><path fill="currentColor" d="M14.1 10.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.8-.8-3-.8C4.7 5.4 3.2 6.3 2.4 7.700.7 10.6 2 14.900 3.6 17.300c.8 1.2 1.800 2.500 3 2.400 1.200 0 1.700-.8 3.100-.8s1.900.8 3.100.8c1.300 0 2.100-1.200 2.900-2.300.9-1.300 1.300-2.600 1.300-2.700-.1 0-2.900-1.100-2.900-4.100ZM11.900 3.700c.6-.8 1.100-1.900 1-3-1 0-2.100.6-2.800 1.400-.6.7-1.200 1.800-1 2.900 1.100.1 2.200-.5 2.800-1.300Z"/></svg>Pay</b>',
  mada: '<b class="pl pl-mada" title="mada"><svg viewBox="0 0 24 20" aria-hidden="true"><path fill="#259bd6" d="M0 1h24v7.500H0z"/><path fill="#84b740" d="M0 11.500h24V19H0z"/></svg><span><i lang="ar">مدى</i>mada</span></b>',
  visa: '<b class="pl pl-visa" title="Visa"><svg viewBox="0 8 24 8" role="img" aria-label="Visa"><path fill="#1434cb" d="M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z"/></svg></b>',
  mc: '<b class="pl pl-mc" title="Mastercard"><svg viewBox="0 4 24 16" role="img" aria-label="Mastercard"><circle cx="7.416" cy="12" r="7.416" fill="#eb001b"/><circle cx="16.584" cy="12" r="7.416" fill="#f79e1b"/><path fill="#ff5f00" d="M12 6.174a7.400 7.400 0 0 0 0 11.652 7.400 7.400 0 0 0 0-11.652Z"/></svg></b>',
  tabby: '<b class="pl pl-tabby">tabby</b>', tamara: '<b class="pl pl-tamara">tamara</b>',
};
export const pay = (...k) => `<span class="pays">${k.map(x => PAY[x]).join('')}</span>`;

/* Page context: language, relative links, string picker */
export function ctx(lang, out) {
  const depth = out.split('/').length - 1, up = '../'.repeat(depth), ar = lang === 'ar';
  const base = ar ? up : up.replace('../', '');
  return {
    lang, ar, out, dir: ar ? 'rtl' : 'ltr', L: (a, e) => (ar ? a : e), P: pair => pair[ar ? 0 : 1], N: o => o[lang],
    u: p => (base + p) || './', a: p => up + p, sar: n => `<span class="sar"><bdi>${num(n)}</bdi> ${ar ? 'ر.س' : 'SAR'}</span>`,
  };
}
export const img = (c, src, alt, o = {}) => `<img src="${c.a(src)}" alt="${esc(alt)}" width="${o.w || 900}" height="${o.h || 900}"${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${o.cls ? ` class="${o.cls}"` : ''}>`;
export const frame = '<svg class="frame" viewBox="0 0 400 260" preserveAspectRatio="none" aria-hidden="true"><path d="M26 24H376L372 222M374 236H24L28 38" vector-effect="non-scaling-stroke"/></svg>';
export const pending = (c, p) => `<span class="pend">${frame}<strong>${esc(c.N(p.name).replace(/^كتاب |^صندوق هدايا /, ''))}</strong><small>${c.L('الصورة قريبًا', 'Photo coming soon')}</small></span>`;
export const shot = (c, p, k, big, alt, eager) => `<span class="shot${p.isPhoto(k) ? ' is-photo' : ''}"${fitOf(k)}>${img(c, `static/img/${k}${big ? '' : 's'}.webp`, alt, { w: big ? 900 : 440, h: big ? 900 : 440, eager })}</span>`;

export const waText = p => `السلام عليكم، أرغب في طلب ${p.name.ar} – كود ${p.sku} – بسعر ${num(p.price)} ر.س. أرجو تأكيد مدة التوصيل والتركيب.\n${cfg.siteUrl}p/${p.slug}/`;
export const waHref = t => `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(t)}`;
/* both ways to order sit side by side; on a phone card the labels shorten */
const two = (l, m) => `<span><u class="lg">${l}</u><u class="sm">${m}</u></span>`;
export const buttons = (c, p, big) => {
  if (p.out) return `<button class="btn btn-line" data-notify="${p.id}">${c.L('أبلغني عند التوفر', 'Notify me when available')}</button>`;
  if (!p.wa) return `<button class="btn ${big ? 'btn-price' : 'btn-line'}" data-add="${p.id}">${icon(big ? 'bag' : 'plus')}<span>${c.L('أضف إلى السلة', 'Add to cart')}</span>${big ? c.sar(p.price) : ''}</button>`;
  return `<div class="duo"><button class="btn" data-add="${p.id}">${icon('bag')}${big ? `<span>${c.L('اطلبها من الموقع', 'Order on the website')}</span>` : two(c.L('اطلبها من الموقع', 'Order online'), c.L('اطلبها الآن', 'Order now'))}</button><a class="btn btn-line" data-wa="${p.id}" href="${esc(waHref(waText(p)))}" target="_blank" rel="noopener">${waIcon}${big ? `<span>${c.L('اطلبها عبر واتساب', 'Order via WhatsApp')}</span>` : two(c.L('اطلبها عبر واتساب', 'WhatsApp'), c.L('واتساب', 'WhatsApp'))}</a></div>`;
};
/* best sellers come from the client's own list, never from a guess */
export const badge = (c, p) => {
  const [k, t] = p.flags.has('best') ? ['best', c.L('الأكثر مبيعًا', 'Best seller')] : p.flags.has('new') ? ['new', c.L('جديد', 'New')] : p.pre ? ['pre', c.L('طلب مسبق', 'Pre-order')] : p.flags.has('hot') ? ['pick', c.L('من اختياراتنا', 'Our pick')] : [];
  return t ? `<span class="badge b-${k}">${k === 'best' ? icon('star') : ''}${t}</span>` : '';
};
/* colours the same piece comes in */
export const tones = p => { const z = [...new Set([p, ...p.sib].map(q => q.color))]; return z.length > 1 ? z.map(k => colors[k][2]) : []; };
const dots = z => `<span class="tones" aria-hidden="true">${z.slice(0, 4).map(h => `<i style="background:${h}"></i>`).join('')}${z.length > 4 ? `<b>+${z.length - 4}</b>` : ''}</span>`;
const ship = (c, p) => (p.pre ? `<p class="ship pre">${icon('truck')}${c.L('يصلك خلال 4 إلى 7 أشهر', 'Arrives in 4 to 7 months')}</p>` : '');
export const inst = (c, p) => `<p class="inst">${c.L(`أو 4 × <b data-q4>${num(p.price / 4)}</b> ر.س مع تابي`, `or 4 × SAR <b data-q4>${num(p.price / 4)}</b> with Tabby`)}</p>`;
/* one useful fact on every card: size for furniture, scent or material for the rest */
export const spec = (p, ar) => { const d = p.facts.dims, f = p.facts, v = o => (o ? (ar ? o.ar : o.en) : ''); return d && (p.cat === 'furniture' || p.cat === 'outdoor' || p.sub === 'mirrors') ? d.filter(x => x && x !== '—').join(' × ') + (ar ? ' سم' : ' cm') : v(f.scent) || v(f.size) || v(f.material); };
export function card(c, p, o = {}) {
  const url = c.u(`p/${p.slug}/`), n = c.N(p.name), v = p.imgs.slice(0, 5), z = tones(p);
  return `<article class="card" data-id="${p.id}" data-price="${p.price}" data-color="${p.color}" data-brand="${esc(p.brand)}" data-sub="${p.sub}">
<div class="card-m"><a class="card-img" href="${url}" tabindex="-1" aria-hidden="true">${v.length ? `<span class="cs" tabindex="-1">${v.map((k, i) => shot(c, p, k, 0, '', !i && o.eager)).join('')}</span>` : pending(c, p)}</a>${v.length > 1 ? `<span class="cd" aria-hidden="true">${v.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span>` : ''}
${o.noBadge ? '' : badge(c, p)}<button class="heart" data-wish="${p.id}" aria-label="${c.L('أضف إلى المفضلة', 'Add to wishlist')}" aria-pressed="false">${icon('heart')}</button><button class="qk" data-quick="${p.id}" aria-label="${c.L('نظرة سريعة', 'Quick view')}">${icon('eye')}</button></div>
<div class="card-b"><div class="card-t">${p.brand ? `<p class="brand" lang="en" dir="ltr">${esc(p.brand)}</p>` : '<p class="brand">&nbsp;</p>'}${z.length ? dots(z) : ''}</div><h3><a href="${url}">${esc(n)}</a></h3><a class="rate" data-rate="${p.id}" href="${url}#reviews" hidden></a><div class="card-p"><p class="price">${c.sar(p.price)}</p>${inst(c, p)}</div>${ship(c, p)}${buttons(c, p)}</div></article>`;
}
export const grid = (c, list, o = {}) => `<div class="grid ${o.cls || ''}">${list.map((p, i) => card(c, p, o.first && i < 2 ? { ...o, eager: 1 } : o)).join('\n')}</div>`;
export const head = (h, s, link = '') => `<header class="sec-h"><div><h2>${h}</h2>${s ? `<p>${s}</p>` : ''}</div>${link}</header>`;

/* four facts, always true, in one bordered bar */
export const FACTS = c => `<section class="wrap facts" aria-label="${c.L('لماذا نحن', 'Why us')}"><ul>${[
  ['truck', c.L('توصيل وتركيب', 'Delivery and installation'), c.L('داخل الرياض', 'In Riyadh'), 'policies/#delivery'],
  ['split', c.L('قسّطها كما يناسبك', 'Pay in instalments'), c.L('مع تابي وتمارا', 'With Tabby and Tamara'), 'faq/'],
  ['swap', c.L(`استبدال خلال ${cfg.exchangeDays} أيام`, `Exchange within ${cfg.exchangeDays} days`), c.L(`وإرجاع خلال ${cfg.returnDays} أيام`, `Return within ${cfg.returnDays} days`), 'policies/#exchange'],
  ['seal', c.L('قطع أصلية', 'Authentic pieces'), c.L('من دور تصميم عالمية', 'From international design houses'), 'about/']]
  .map(([i, h, t, u]) => `<li><a href="${c.u(u)}">${icon(i)}<span><strong>${h}</strong><small>${t}</small></span></a></li>`).join('')}</ul></section>`;
/* under the slider: three thin icons, no colour */
export const STRIP = c => `<section class="wrap strip" aria-label="${c.L('لماذا نحن', 'Why us')}"><ul>${[['truck', c.L('توصيل وتركيب في الرياض', 'Delivery and installation in Riyadh')], ['split', c.L('قسّطها مع تابي وتمارا', 'Pay in instalments with Tabby and Tamara')], ['seal', c.L('قطع أصلية من دور تصميم عالمية', 'Authentic pieces from international design houses')]].map(([i, t]) => `<li>${icon(i)}<span>${t}</span></li>`).join('')}</ul></section>`;
export const trust = FACTS;

/* shorter names keep the desktop menu on one line */
const SHORT = { outdoor: { sa: 'الجلسات الخارجية', se: 'Outdoor' }, decor: { sa: 'الديكور والإضاءة', se: 'Decor' }, fragrance: { sa: 'العطور', se: 'Fragrance' } };
const MENU = [
  { ar: 'الأكثر مبيعًا', en: 'Best sellers', url: 'best-sellers/' }, ...cats.map(k => ({ ar: k.ar, en: k.en, url: k.key + '/', cat: k, ...SHORT[k.key] })),
  { ar: 'خدمة التصميم', en: 'Design service', url: 'design-service/' },
];
export const subUrl = (cat, sub) => (sub === 'cote-noire' ? 'cote-noire/' : `${cat}/${sub}/`);

const promo = { furniture: ['r-velvet', 'كنب المجلس', 'Majlis sofas', 'furniture/sofas/'], outdoor: ['k-marina', 'جلسة Marina الكاملة', 'The complete Marina set', 'marina-set/'], decor: ['t-lighting', 'الإضاءة', 'Lighting', 'decor/lighting/'], fragrance: ['k-scent', 'زهور Côte Noire', 'Côte Noire flowers', 'cote-noire/'], gifts: ['t-gifts', 'كوّن صندوق هديتك', 'Build your gift box', 'gift-box/'] };
const drop = (c, m) => { const [f, a, e, u] = promo[m.cat.key]; return `<div class="drop"><ul>${m.cat.subs.map(s => `<li><a href="${c.u(subUrl(m.cat.key, s[0]))}">${c.ar ? s[1] : s[2]}</a></li>`).join('')}<li><a class="all" href="${c.u(m.url)}">${c.L('عرض الكل', 'View all')}</a></li></ul><a class="drop-p" href="${c.u(u)}">${img(c, `static/img/s/${f}.webp`, '', { w: 640, h: 420 })}<span>${c.L(a, e)}</span></a></div>`; };
const label = (c, u, i, t, n, x = '') => `<a href="${c.u(u)}"${x}>${icon(i)}<span>${t}${n ? ` <i>(<b data-${n}-all>0</b>)</i>` : ''}</span></a>`;
/* sheet AR8: thin dark bar, search on one side, logo with its line in the middle, three written links on the other, one row of sections */
const header = (c, cur, alt) => `<div class="bar"><div class="wrap"><p>${c.L('توصيل وتركيب داخل الرياض', 'Delivery and installation in Riyadh')}</p><a href="${alt}" hreflang="${c.ar ? 'en' : 'ar'}" lang="${c.ar ? 'en' : 'ar'}" data-lang>${c.ar ? 'English' : 'العربية'}</a></div></div>
<header class="hd" id="hd"><div class="wrap hd-top">
<button class="ic hd-m" data-open="menu" aria-label="${c.L('القائمة', 'Menu')}">${icon('menu')}</button>
<form class="srch" id="srch" action="${c.u('search/')}" role="search"><button aria-label="${c.L('ابحث', 'Search')}">${icon('search')}</button><input name="q" type="search" autocomplete="off" placeholder="${c.L('ابحث عن قطعة أو عطر', 'Search for a piece or a scent')}" aria-label="${c.L('بحث', 'Search')}" aria-controls="sug" aria-expanded="false"><div class="sug" id="sug" hidden></div></form>
<a class="logo" href="${c.u('')}">${logo}<small>${c.L('فخامة تكتمل بها تفاصيل بيتك', 'Luxury that completes every detail of your home')}</small></a>
<nav class="tools" aria-label="${c.L('حسابك', 'Your account')}">${label(c, 'account/', 'user', c.L('حسابي', 'My account'), '')}${label(c, 'wishlist/', 'heart', c.L('المفضلة', 'Wishlist'), 'wish')}${label(c, 'cart/', 'bag', c.L('السلة', 'Cart'), 'cart', ' data-open-cart class="cartlink"')}</nav></div>
<nav class="menu" aria-label="${c.L('القائمة الرئيسية', 'Main menu')}"><div class="wrap"><ul>${MENU.map(m => `<li${m.cat ? ' class="has"' : ''}><a href="${c.u(m.url)}"${cur === m.url ? ' aria-current="page"' : ''}>${c.L(m.sa || m.ar, m.se || m.en)}</a>${m.cat ? drop(c, m) : ''}</li>`).join('')}</ul><a class="menu-c" href="${c.u('cart/')}" data-open-cart aria-label="${c.L('السلة', 'Cart')}">${icon('bag')}<i>(<b data-cart-all>0</b>)</i></a></div></nav></header>`;

/* phone menu: a picture for every department and section, the current one already open */
const pic = (c, f) => `<img src="${c.a(`static/img/s/${f}.webp`)}" alt="" width="200" height="200" loading="lazy">`;
const mobileMenu = (c, cur, alt) => `<aside class="panel panel-menu" id="menu" role="dialog" aria-modal="true" aria-label="${c.L('القائمة', 'Menu')}" hidden><div class="panel-h"><strong>${c.L('تسوّق', 'Shop')}</strong><button class="ic" data-close aria-label="${c.L('إغلاق', 'Close')}">${icon('x')}</button></div><div class="panel-b"><ul class="mm">${MENU.map(m => m.cat ? `<li><details name="mm"${cur === m.url ? ' open' : ''}><summary>${pic(c, m.cat.card)}<span>${c.N(m)}</span>${icon('down')}</summary><ul>${m.cat.subs.map(s => `<li><a href="${c.u(subUrl(m.cat.key, s[0]))}">${pic(c, 'b-' + s[0])}<span>${c.ar ? s[1] : s[2]}</span></a></li>`).join('')}<li><a class="all" href="${c.u(m.url)}"><i>${icon('grid')}</i><span>${c.L('عرض الكل', 'View all')}</span></a></li></ul></details></li>` : `<li><a href="${c.u(m.url)}"${cur === m.url ? ' aria-current="page"' : ''}>${pic(c, m.url === 'best-sellers/' ? 'c-best' : 'majlis')}<span>${c.N(m)}</span>${icon(c.ar ? 'prev' : 'next')}</a></li>`).join('')}</ul></div><div class="panel-f mm-f"><a href="${waHref('السلام عليكم')}" target="_blank" rel="noopener" data-wa-help>${waIcon}${c.L('واتساب', 'WhatsApp')}</a><a href="${c.u('account/')}">${icon('user')}${c.L('حسابي', 'My account')}</a><a href="${alt}" data-lang lang="${c.ar ? 'en' : 'ar'}">${c.ar ? 'English' : 'العربية'}</a></div></aside>`;
/* phone: the five things people reach for, under the thumb */
const tabbar = (c, cur) => `<nav class="tabbar" aria-label="${c.L('تنقّل سريع', 'Quick navigation')}"><a href="${c.u('')}"${cur === '' ? ' aria-current="page"' : ''}>${icon('home')}<span>${c.L('الرئيسية', 'Home')}</span></a><button data-open="menu">${icon('grid')}<span>${c.L('الأقسام', 'Shop')}</span></button><a href="${waHref('السلام عليكم')}" target="_blank" rel="noopener" data-wa-help>${waIcon}<span>${c.L('واتساب', 'WhatsApp')}</span></a><a href="${c.u('wishlist/')}"${c.out.endsWith('wishlist/index.html') ? ' aria-current="page"' : ''}>${icon('heart')}<span>${c.L('المفضلة', 'Wishlist')}</span><b data-wish-n hidden></b></a><a href="${c.u('cart/')}" data-open-cart>${icon('bag')}<span>${c.L('السلة', 'Cart')}</span><b data-cart-n hidden></b></a></nav>`;

const col = (t, l) => `<details class="ft-c"><summary>${t}${icon('plus')}</summary><ul>${l.filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ul></details>`;
const footer = c => { const a = (u, t) => `<a href="${c.u(u)}">${t}</a>`; return `<footer class="ft"><div class="wrap ft-g">
${col(c.L('تواصل معنا', 'Contact us'), [`<a href="mailto:${cfg.email}">${icon('mail')}${cfg.email}</a>`, `<a href="tel:+${cfg.whatsapp}">${icon('phone')}<bdi dir="ltr">${cfg.phone}</bdi></a>`, `<a href="${waHref('السلام عليكم')}" target="_blank" rel="noopener" data-wa-help>${waIcon}${c.L('واتساب', 'WhatsApp')}</a>`, cfg.hours && `<span>${icon('clock')}${c.N(cfg.hours)}</span>`, `<a href="${cfg.mapUrl}" target="_blank" rel="noopener">${icon('pin')}${c.N(cfg.address)}</a>`])}
${col(c.L('الأقسام', 'Shop'), cats.map(k => a(k.key + '/', c.N(k))))}
${col(c.L('خدمة العملاء', 'Customer service'), [a('policies/#exchange', c.L('سياسة الاستبدال والإرجاع', 'Exchanges and returns')), a('policies/#delivery', c.L('سياسة التوصيل والتركيب', 'Delivery and installation')), a('faq/', c.L('الأسئلة الشائعة', 'FAQ')), a('policies/#privacy', c.L('الخصوصية', 'Privacy'))])}
${col(c.L('خدماتنا', 'Our services'), [a('design-service/', c.L('خدمة التصميم', 'Design service')), a('gift-box/', c.L('كوّن صندوق هديتك', 'Build your gift box')), a('marina-set/', c.L('جلسة Marina الكاملة', 'The Marina set')), a('about/', c.L('من نحن', 'About us'))])}</div>
<div class="wrap ft-b"><p>© ${new Date().getFullYear()} La Maison Dorée${cfg.crNumber ? ` <span>${c.L('السجل التجاري', 'CR')} <bdi>${cfg.crNumber}</bdi></span>` : ''}${cfg.vatNumber ? ` <span>${c.L('الرقم الضريبي', 'VAT')} <bdi>${cfg.vatNumber}</bdi></span>` : ''}</p>${pay('mada', 'visa', 'mc', 'apple', 'tabby', 'tamara')}</div></footer>`; };

const cartPanel = c => `<aside class="panel panel-cart" id="cart" role="dialog" aria-modal="true" aria-labelledby="cart-t" hidden><div class="panel-h"><strong id="cart-t">${c.L('سلتك', 'Your cart')}</strong><button class="ic" data-close aria-label="${c.L('إغلاق', 'Close')}">${icon('x')}</button></div><div class="panel-b" id="cart-b"></div><div class="panel-f" id="cart-f"></div></aside>`;

let V = '';
export const setVersion = v => { V = v; };
export function page(c, o) {
  const alt = o.alt ?? altPath(c), title = o.title ? `${o.title} | La Maison Dorée` : c.L('La Maison Dorée | أثاث وجلسات خارجية وعطور منزلية', 'La Maison Dorée | Furniture, outdoor seating and home fragrance');
  const abs = cfg.siteUrl + c.out.replace(/index\.html$/, ''), arUrl = cfg.siteUrl + (c.ar ? c.out : c.out.slice(3)).replace(/index\.html$/, ''), enUrl = cfg.siteUrl + 'en/' + (c.ar ? c.out : c.out.slice(3)).replace(/index\.html$/, '');
  return `<!DOCTYPE html>
<html lang="${c.lang}" dir="${c.dir}" data-root="${c.a('') || './'}" data-base="${c.u('')}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(o.desc || c.L('أثاث وجلسات خارجية متكاملة وعطور منزلية وهدايا فاخرة، مع توصيل وتركيب داخل الرياض.', 'Furniture, complete outdoor sets, home fragrance and luxury gifts, with delivery and installation in Riyadh.'))}">
${o.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${abs}"><link rel="alternate" hreflang="ar" href="${arUrl}"><link rel="alternate" hreflang="en" href="${enUrl}"><link rel="alternate" hreflang="x-default" href="${arUrl}">`}
<meta property="og:title" content="${esc(title)}"><meta property="og:type" content="${o.ogType || 'website'}"><meta property="og:image" content="${cfg.siteUrl}${o.image || 'static/img/s/majlis.webp'}"><meta property="og:url" content="${abs}"><meta name="theme-color" content="#ffffff">
<link rel="icon" href="${c.a('static/img/icon.svg')}" type="image/svg+xml">
<link rel="preload" href="${c.a('static/fonts/' + (c.ar ? 'readex-pro-arabic' : 'readex-pro-latin') + '-wght-normal.woff2')}" as="font" type="font/woff2" crossorigin>${o.preload || ''}
<link rel="stylesheet" href="${c.a('static/css/site.css')}?v=${V}">
<script>document.documentElement.classList.add('js');if(/github\\.io$/.test(location.hostname)){var m=document.createElement('meta');m.name='robots';m.content='noindex';document.head.appendChild(m)}</script>
${o.ld ? `<script type="application/ld+json">${JSON.stringify(o.ld).replace(/</g, '\\u003c')}</script>` : ''}</head>
<body class="${o.cls || ''}"${o.data ? ' ' + Object.entries(o.data).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ') : ''}><a class="skip" href="#main">${c.L('انتقل إلى المحتوى', 'Skip to content')}</a>
${o.bare ? '' : header(c, o.cur, alt)}
<main id="main">${o.body}</main>
${o.bare ? '' : footer(c) + mobileMenu(c, o.cur, alt) + cartPanel(c) + (/p-pdp|p-cart/.test(o.cls || '') ? '' : tabbar(c, o.cur))}<div class="veil" id="veil"></div><div class="toast" id="toast" role="status" aria-live="polite"></div>
<script src="${c.a('static/js/products.js')}?v=${V}" defer></script><script src="${c.a('static/js/app.js')}?v=${V}" defer></script>${o.bare ? '' : `<script src="${c.a('static/js/shop.js')}?v=${V}" defer></script>`}${(o.js || []).map(j => `<script src="${c.a('static/js/' + j)}?v=${V}" defer></script>`).join('')}
</body></html>`;
}
export const altPath = c => c.ar ? c.a('en/' + c.out.replace(/index\.html$/, '')) : c.a(c.out.slice(3).replace(/index\.html$/, '')) || './';
export const crumbs = (c, ...x) => `<nav class="crumbs" aria-label="${c.L('المسار', 'Breadcrumb')}"><ol class="wrap"><li><a href="${c.u('')}">${c.L('الرئيسية', 'Home')}</a></li>${x.map(([t, u]) => `<li>${u ? `<a href="${c.u(u)}">${t}</a>` : `<span aria-current="page">${t}</span>`}</li>`).join('')}</ol></nav>`;
export { cfg, products, byId, cats, catOf, copyFor };
