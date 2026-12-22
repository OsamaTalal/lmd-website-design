import fs from 'node:fs';
import path from 'node:path';
import cfg from '../config.mjs';
import { ROOT, products, byId, cats, catOf } from './data.mjs';
import { copyFor } from '../copy.mjs';

export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const num = n => Math.round(n).toLocaleString('en-US');
const logo = fs.readFileSync(path.join(ROOT, 'src/logo.svg'), 'utf8').replace('<svg ', '<svg class="logo-svg" role="img" aria-label="La Maison Dorée" ');

const I = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c.8-4 3.6-6 7.5-6s6.7 2 7.5 6"/>',
  heart: '<path d="M12 20S4 15 4 9.3C4 6.5 6 4.7 8.2 4.7c1.7 0 3 .9 3.8 2.5.8-1.6 2.1-2.5 3.8-2.5C18 4.7 20 6.5 20 9.3 20 15 12 20 12 20Z"/>',
  bag: '<path d="M5 8.5h14l-1 12H6Z"/><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>',
  truck: '<path d="M3 6.5h11v10H3zM14 10h4l3 3.3v3.2h-7"/><circle cx="7" cy="17.5" r="1.7"/><circle cx="17.5" cy="17.5" r="1.7"/>',
  split: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17"/>', seal: '<circle cx="12" cy="9.5" r="5.5"/><path d="m9 14-1.5 6.5L12 18l4.5 2.5L15 14M9.8 9.6l1.6 1.6 2.9-3"/>',
  plus: '<path d="M12 6v12M6 12h12"/>', minus: '<path d="M6 12h12"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="1.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  gift: '<path d="M4.5 11h15v9.5h-15zM3.5 7.5h17V11h-17zM12 7.5v13M12 7.5C9 7.5 7.5 6.3 7.5 5s2.5-2.5 4.5 2.5C14 2.5 16.5 3.7 16.5 5S15 7.5 12 7.5Z"/>',
  swap: '<path d="M4 9h14l-3.500-3.500M20 15H6l3.500 3.500"/>', shield: '<path d="M12 3.500 5 6v5.500c0 4.500 3 7.500 7 9 4-1.500 7-4.500 7-9V6Z"/><path d="m9 12 2.200 2.200L15.200 10"/>', share: '<path d="M12 15V4M8 7.500 12 3.500l4 4M6 11.500v8h12v-8"/>',
  pin: '<path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>', next: '<path d="m9 5 7 7-7 7"/>', prev: '<path d="m15 5-7 7 7 7"/>', down: '<path d="m6 9.5 6 6 6-6"/>', filter: '<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>',
};
export const icon = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
export const waIcon = '<svg class="i i-wa" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.6 21.4l4.8-1.250A9.4 9.4 0 1 0 12 2.5Zm0 1.7a7.7 7.7 0 1 1-4 14.3l-.3-.18-2.7.7.72-2.620-.2-.32A7.7 7.7 0 0 1 12 4.2Zm-3.3 3.7c-.2 0-.45.06-.68.32-.24.26-.9.88-.9 2.1 0 1.250.92 2.450 1.050 2.620.13.17 1.780 2.830 4.4 3.860 2.180.86 2.620.69 3.1.64.47-.04 1.520-.62 1.730-1.220.22-.6.22-1.110.15-1.220-.06-.1-.24-.17-.5-.3-.26-.13-1.520-.75-1.760-.84-.23-.08-.4-.13-.58.13-.17.26-.66.84-.8 1-.16.18-.3.2-.56.07-.26-.13-1.080-.4-2.060-1.270-.76-.68-1.270-1.520-1.420-1.770-.15-.26-.02-.4.11-.53.12-.12.26-.3.39-.45.13-.15.17-.26.26-.43.08-.17.04-.32-.02-.45-.07-.13-.57-1.420-.8-1.940-.2-.48-.41-.42-.56-.43Z"/></svg>';
const PAY = {
  apple: '<b class="pl pl-apple"><svg viewBox="0 0 17 20" aria-hidden="true"><path fill="currentColor" d="M14.1 10.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.8-.8-3-.8C4.7 5.4 3.2 6.3 2.4 7.7.7 10.6 2 14.9 3.6 17.3c.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8s1.9.8 3.1.8c1.3 0 2.1-1.2 2.9-2.3.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.9-1.1-2.9-4.1ZM11.9 3.7c.6-.8 1.1-1.9 1-3-1 0-2.1.6-2.8 1.4-.6.7-1.2 1.8-1 2.9 1.1.1 2.2-.5 2.8-1.3Z"/></svg>Pay</b>',
  mada: '<b class="pl pl-mada"><i></i>mada</b>', visa: '<b class="pl pl-visa">VISA</b>', mc: '<b class="pl pl-mc"><i></i><i></i></b>', tabby: '<b class="pl pl-tabby">tabby</b>', tamara: '<b class="pl pl-tamara">tamara</b>',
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
export const shot = (c, p, k, big, alt, eager) => `<span class="shot${p.isPhoto(k) ? ' is-photo' : ''}">${img(c, `static/img/p/${k}${big ? '' : 's'}.webp`, alt, { w: big ? 900 : 440, h: big ? 900 : 440, eager })}</span>`;

export const waText = p => `السلام عليكم، أرغب في طلب ${p.name.ar} – كود ${p.sku} – بسعر ${num(p.price)} ر.س. أرجو تأكيد مدة التوصيل والتركيب.\n${cfg.siteUrl}p/${p.slug}/`;
export const waHref = t => `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(t)}`;
export const buttons = (c, p, big) => {
  if (p.out) return `<button class="btn btn-line" data-notify="${p.id}">${c.L('أبلغني عند التوفر', 'Notify me when available')}</button>`;
  if (!p.wa) return `<button class="btn ${big ? '' : 'btn-line'}" data-add="${p.id}"><span>${c.L('أضف إلى السلة', 'Add to cart')}</span></button>`;
  return `<div class="duo"><button class="btn" data-add="${p.id}"><span>${c.L('اطلبها من الموقع', big ? 'Order on the website' : 'Order online')}</span></button><a class="btn btn-line" data-wa="${p.id}" href="${esc(waHref(waText(p)))}" target="_blank" rel="noopener">${waIcon}<span>${c.L('اطلبها عبر واتساب', big ? 'Order via WhatsApp' : 'WhatsApp')}</span></a></div>`;
};
export const badge = (c, p) => {
  const t = p.flags.has('best') ? c.L('الأكثر مبيعًا', 'Best seller') : p.flags.has('new') ? c.L('جديد', 'New') : p.pre ? c.L('طلب مسبق', 'Pre-order') : '';
  return t ? `<span class="badge">${t}</span>` : '';
};
export const inst = (c, p) => `<p class="inst">${c.L(`أو 4 × <b data-q4>${num(p.price / 4)}</b> ر.س مع تابي`, `or 4 × SAR <b data-q4>${num(p.price / 4)}</b> with Tabby`)}</p>`;
/* one useful fact on every card: size for furniture, scent or material for the rest */
export const spec = (p, ar) => { const d = p.facts.dims, f = p.facts, v = o => (o ? (ar ? o.ar : o.en) : ''); return d && (p.cat === 'furniture' || p.cat === 'outdoor' || p.sub === 'mirrors') ? d.filter(x => x && x !== '—').join(' × ') + (ar ? ' سم' : ' cm') : v(f.scent) || v(f.size) || v(f.material); };
export function card(c, p, o = {}) {
  const url = c.u(`p/${p.slug}/`), n = c.N(p.name), k0 = p.imgs[0];
  return `<article class="card" data-id="${p.id}" data-price="${p.price}" data-color="${p.color}" data-brand="${esc(p.brand)}" data-sub="${p.sub}">
<a class="card-img" href="${url}" tabindex="-1" aria-hidden="true">${k0 ? shot(c, p, k0, 0, '', o.eager) + (p.hover && p.hover !== k0 ? `<span class="alt">${shot(c, p, p.hover, 0, '')}</span>` : '') : pending(c, p)}</a>
${o.noBadge ? '' : badge(c, p)}<button class="heart" data-wish="${p.id}" aria-label="${c.L('أضف إلى المفضلة', 'Add to wishlist')}" aria-pressed="false">${icon('heart')}</button>
<div class="card-b">${p.brand ? `<p class="brand" lang="en" dir="ltr">${esc(p.brand)}</p>` : '<p class="brand">&nbsp;</p>'}<h3><a href="${url}">${esc(n)}</a></h3><p class="spec">${esc(spec(p, c.ar)) || '&nbsp;'}</p><a class="rate" data-rate="${p.id}" href="${url}#reviews" hidden></a><div class="card-p"><p class="price">${c.sar(p.price)}</p>${inst(c, p)}</div>${buttons(c, p)}</div></article>`;
}
export const grid = (c, list, o = {}) => `<div class="grid ${o.cls || ''}">${list.map(p => card(c, p, o)).join('\n')}</div>`;
export const head = (h, s, link = '') => `<header class="sec-h"><h2>${h}</h2>${s ? `<p>${s}</p>` : ''}${link}</header>`;

export const trust = c => `<section class="trust" aria-label="${c.L('لماذا نحن', 'Why us')}"><ul>
<li>${icon('truck')}<span>${c.L('توصيل وتركيب في الرياض', 'Delivery and installation in Riyadh')}</span></li>
<li>${icon('split')}<span>${c.L('قسّطها مع تابي وتمارا', 'Pay in instalments with Tabby and Tamara')}</span></li>
<li>${icon('pin')}<span>${c.L('معرض في حي حطين، الرياض', 'A showroom in Hittin, Riyadh')}</span></li>
<li>${icon('seal')}<span>${c.L('قطع أصلية من دور تصميم عالمية', 'Authentic pieces from international design houses')}</span></li></ul></section>`;

const MENU = [
  { ar: 'الأكثر مبيعًا', en: 'Best sellers', url: 'best-sellers/' }, ...cats.map(k => ({ ar: k.ar, en: k.en, url: k.key + '/', cat: k })),
  { ar: 'خدمة التصميم', en: 'Design service', url: 'design-service/' },
];
export const subUrl = (cat, sub) => (sub === 'cote-noire' ? 'cote-noire/' : `${cat}/${sub}/`);
const DROP = { furniture: 'majlis', outdoor: 'b-marina', decor: 'b-lighting', fragrance: 'b-diffusers', gifts: 'c-gifts' };

const header = (c, cur, alt) => `<div class="bar"><div class="wrap"><span>${c.L('توصيل وتركيب داخل الرياض', 'Delivery and installation in Riyadh')}</span><a href="${alt}" hreflang="${c.ar ? 'en' : 'ar'}" lang="${c.ar ? 'en' : 'ar'}" data-lang>${c.ar ? 'English' : 'العربية'}</a></div></div>
<header class="hd" id="hd"><div class="wrap hd-top">
<button class="ic only-m" data-open="menu" aria-label="${c.L('القائمة', 'Menu')}">${icon('menu')}</button>
<form class="srch" action="${c.u('search/')}" role="search"><input name="q" type="search" autocomplete="off" placeholder="${c.L('ابحث عن قطعة أو عطر', 'Search for a piece or a scent')}" aria-label="${c.L('بحث', 'Search')}" aria-controls="sug" aria-expanded="false"><button aria-label="${c.L('ابحث', 'Search')}">${icon('search')}</button><div class="sug" id="sug" hidden></div></form>
<a class="logo" href="${c.u('')}">${logo}<span>${c.L('فخامة تكتمل بها تفاصيل بيتك', 'Luxury that completes every detail of your home')}</span></a>
<nav class="tools" aria-label="${c.L('حسابك', 'Your account')}"><a class="not-m" href="${c.u('account/')}">${c.L('حسابي', 'My account')}</a><a class="not-m" href="${c.u('wishlist/')}">${c.L('المفضلة', 'Wishlist')}<b data-wish-n hidden></b></a><a class="cartlink" href="${c.u('cart/')}" data-open-cart><span class="not-m">${c.L('السلة', 'Cart')}</span>${icon('bag', 'only-m')}<b data-cart-n hidden></b></a></nav></div>
<nav class="menu" aria-label="${c.L('القائمة الرئيسية', 'Main menu')}"><ul class="wrap">${MENU.map(m => `<li${m.cat ? ' class="has"' : ''}><a href="${c.u(m.url)}"${cur === m.url ? ' aria-current="page"' : ''}>${c.N(m)}</a>${m.cat ? `<div class="drop"><ul>${m.cat.subs.map(s => `<li><a href="${c.u(subUrl(m.cat.key, s[0]))}">${c.ar ? s[1] : s[2]}</a></li>`).join('')}<li><a class="all" href="${c.u(m.url)}">${c.L('عرض الكل', 'View all')}</a></li></ul><a href="${c.u(m.url)}" tabindex="-1" aria-hidden="true">${img(c, `static/img/s/${DROP[m.cat.key]}.webp`, '', { w: 520, h: 520 })}</a></div>` : ''}</li>`).join('')}</ul></nav></header>`;

const mobileMenu = (c, alt) => `<aside class="panel panel-menu" id="menu" role="dialog" aria-modal="true" aria-label="${c.L('القائمة', 'Menu')}" hidden><div class="panel-h"><strong>${c.L('القائمة', 'Menu')}</strong><button class="ic" data-close aria-label="${c.L('إغلاق', 'Close')}">${icon('x')}</button></div><div class="panel-b"><ul class="mm">${MENU.map(m => m.cat ? `<li><details name="mm"><summary>${c.N(m)}${icon('down')}</summary><ul>${m.cat.subs.map(s => `<li><a href="${c.u(subUrl(m.cat.key, s[0]))}">${c.ar ? s[1] : s[2]}</a></li>`).join('')}<li><a href="${c.u(m.url)}">${c.L('عرض الكل', 'View all')}</a></li></ul></details></li>` : `<li><a href="${c.u(m.url)}">${c.N(m)}</a></li>`).join('')}</ul></div><div class="panel-f mm-f"><a href="${waHref('السلام عليكم')}" target="_blank" rel="noopener" data-wa-help>${waIcon}${c.L('واتساب', 'WhatsApp')}</a><a href="${c.u('account/')}">${icon('user')}${c.L('حسابي', 'My account')}</a><a href="${alt}" data-lang lang="${c.ar ? 'en' : 'ar'}">${c.ar ? 'English' : 'العربية'}</a></div></aside>`;

const footer = c => `<footer class="ft"><div class="wrap ft-g">
<div><a class="ft-logo" href="${c.u('')}">${logo}</a><p>${c.L('مجالس وجلسات خارجية متكاملة، وعطور وهدايا تليق ببيتك. من الرياض منذ 2018.', 'Complete majlises and outdoor sets, with fragrance and gifts worthy of your home. From Riyadh since 2018.')}</p></div>
<div><h2>${c.L('تواصل معنا', 'Contact us')}</h2><ul><li><a href="tel:+${cfg.whatsapp}"><bdi dir="ltr">${cfg.phone}</bdi></a></li><li><a href="${waHref('السلام عليكم')}" target="_blank" rel="noopener" data-wa-help>${c.L('واتساب', 'WhatsApp')}</a></li><li><a href="mailto:${cfg.email}">${cfg.email}</a></li>${cfg.hours ? `<li>${c.N(cfg.hours)}</li>` : ''}<li><a href="${cfg.mapUrl}" target="_blank" rel="noopener">${c.N(cfg.address)}</a></li></ul></div>
<div><h2>${c.L('خدمة العملاء', 'Customer service')}</h2><ul><li><a href="${c.u('faq/')}">${c.L('الأسئلة الشائعة', 'FAQ')}</a></li><li><a href="${c.u('policies/')}#delivery">${c.L('التوصيل والتركيب', 'Delivery and installation')}</a></li><li><a href="${c.u('policies/')}#exchange">${c.L('الاستبدال والإرجاع', 'Exchanges and returns')}</a></li><li><a href="${c.u('policies/')}#privacy">${c.L('الخصوصية', 'Privacy')}</a></li></ul></div>
<div><h2>La Maison Dorée</h2><ul><li><a href="${c.u('about/')}">${c.L('من نحن', 'About us')}</a></li><li><a href="${c.u('design-service/')}">${c.L('خدمة التصميم', 'Design service')}</a></li><li><a href="${c.u('cote-noire/')}">Côte Noire</a></li><li><a href="${c.u('marina-set/')}">${c.L('جلسة Marina الكاملة', 'The Marina Set')}</a></li></ul></div></div>
<div class="wrap ft-b"><p>© ${new Date().getFullYear()} La Maison Dorée${cfg.crNumber ? ` <span>${c.L('السجل التجاري', 'CR')} <bdi>${cfg.crNumber}</bdi></span>` : ''}${cfg.vatNumber ? ` <span>${c.L('الرقم الضريبي', 'VAT')} <bdi>${cfg.vatNumber}</bdi></span>` : ''}</p>${pay('mada', 'visa', 'mc', 'apple', 'tabby', 'tamara')}</div></footer>`;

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
${o.bare ? '' : footer(c) + mobileMenu(c, alt) + cartPanel(c)}<div class="veil" id="veil"></div><div class="toast" id="toast" role="status" aria-live="polite"></div>
<script src="${c.a('static/js/products.js')}?v=${V}" defer></script><script src="${c.a('static/js/app.js')}?v=${V}" defer></script>${(o.js || []).map(j => `<script src="${c.a('static/js/' + j)}?v=${V}" defer></script>`).join('')}
</body></html>`;
}
export const altPath = c => c.ar ? c.a('en/' + c.out.replace(/index\.html$/, '')) : c.a(c.out.slice(3).replace(/index\.html$/, '')) || './';
export const crumbs = (c, ...x) => `<nav class="crumbs wrap" aria-label="${c.L('المسار', 'Breadcrumb')}"><ol><li><a href="${c.u('')}">${c.L('الرئيسية', 'Home')}</a></li>${x.map(([t, u]) => `<li>${u ? `<a href="${c.u(u)}">${t}</a>` : `<span aria-current="page">${t}</span>`}</li>`).join('')}</ol></nav>`;
export { cfg, products, byId, cats, catOf, copyFor };
