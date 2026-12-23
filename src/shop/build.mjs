// The new store: a home page, a page for every section and a real page for every product.
// node src/shop/prices.mjs   reads today's prices and stock from the live store
// node src/shop/build.mjs    writes shop/ (HTML, CSS and JS). Pictures and fonts live in shop/img and shop/fonts.
import fs from 'node:fs';
import path from 'node:path';
import cfg from '../config.mjs';
import { ROOT, byId } from '../lib/data.mjs';
import { copyFor } from '../copy.mjs';
import { I } from '../lib/icons.mjs';
import { esc, pay } from '../lib/ui.mjs';

const OUT = path.join(ROOT, 'shop'), here = f => new URL(f, import.meta.url);
const STORE = 'https://www.lamaisondoree.com/index.php?route=product/product&product_id=';
const { products: RAW, colors: COLORS, sizes: SIZES } = JSON.parse(fs.readFileSync(here('products.json')));
const LIVE = JSON.parse(fs.readFileSync(here('live.json')));

/* ---------- what is sold, and in which section ---------- */
export const SECTIONS = {
  sofas: { name: 'الكنب', line: 'قلب المجلس، بمقاسات تناسب الصالة الواسعة والركن الصغير.', t: 'sage' },
  chairs: { name: 'الكراسي', line: 'كراسي استرخاء وطعام، بألوان ومخامل تكمّل الركن.', t: 'blush' },
  tables: { name: 'الطاولات', line: 'طاولات قهوة وجانبية وسفرة، بالحجر والخشب والمعدن.', t: 'sand' },
  outdoor: { name: 'الجلسات الخارجية', line: 'للحوش والسطح والشرفة، بخامات تتحمّل الشمس.', t: 'sky' },
  scent: { name: 'العطور المنزلية', line: 'فوّاحات وشموع تستقبل ضيوفك من أول خطوة.', t: 'ice' },
  noire: { name: 'ورد Côte Noire', line: 'ورد فرنسي معطّر بملمس طبيعي، لا يذبل.', t: 'rose' },
  decor: { name: 'الديكور والإضاءة', line: 'مرايا وأباجورات ومزهريات.. اللمسة الأخيرة في الغرفة.', t: 'butter' },
  gifts: { name: 'الهدايا والكتب', line: 'صناديق وكتب وقطع ضيافة، جاهزة للإهداء.', t: 'coral' }
};
const KINDS = { sofa: 'كنب', chair: 'كراسي استرخاء', dchair: 'كراسي طعام', table: 'طاولات قهوة', stable: 'طاولات جانبية', dtable: 'طاولات طعام', console: 'كونسول', cushion: 'وسائد', mirror: 'مرايا', light: 'إضاءة', decor: 'قطع ديكور', diffuser: 'فوّاحات', candle: 'شموع', flowers: 'ورد معطّر', giftbox: 'صناديق هدايا', book: 'كتب', serve: 'ضيافة', keep: 'صناديق حفظ' };
const FURN = ['sofa', 'chair', 'dchair', 'table', 'stable', 'dtable', 'console'];
const BEST = ['457', '1087', '1851', '3736', '2214', '3362', '2344', '3662'];   // the audit sheet's best sellers first, then the store's own order
const NOIRE = ['6793', '6632', '6453', '6451'];
const GIFTS = [['أقل من 500 ر.س', 0, 50000], ['500 إلى 1,000 ر.س', 50000, 100000], ['أكثر من 1,000 ر.س', 100000, 1e12]];
const RELATED = { 6723: ['6713', '4547', '2766'], 6695: ['4547', '6686', '6687'], 4549: ['4550', '2749', '6664'], 6694: ['6673', '6664', '2766'], 6726: ['6722', '6713', '2766'], 2662: ['2766', '2749', '85'], 2281: ['2279', '6697', '85'], 2247: ['2279', '85', '2766'], 2656: ['4550', '2749', '6664'], 2262: ['2766', '2749', '6664'], 6724: ['6722', '6713', '2766'], 92: ['128', '129', '114'], 103: ['128', '129', '1563'], 6656: ['1357', '2642'], 6683: ['6658', '2642', '2214'], 1357: ['6656', '2642'], 6658: ['6683', '2642'], 114: ['92', '128', '129'], 128: ['92', '114', '129'], 129: ['92', '114', '128'], 4547: ['6695', '6686', '6687'], 1509: ['128', '129', '1563'], 6686: ['6695', '6687', '4547'], 6687: ['6695', '6686', '4547'], 6713: ['6723', '6726', '2766'], 2766: ['6723', '3362', '2749'], 6756: ['6765', '3362', '3928'], 85: ['6647', '2279', '3362'], 6793: ['6414', '6799'], 6632: ['6451', '6799'], 457: ['1493', '6272'], 1087: ['1493', '1851'], 1851: ['1493', '1087'], 2214: ['2173', '3662'] };
const LOOKS = [
  { tab: 'جلسة Marina', img: 's-set', w: 1800, h: 1018, name: 'جلسة Marina الخارجية', line: 'كنبة ثلاثية وكرسيان وطاولة قهوة، من مجموعة واحدة.', items: [['92', 1, [[32, 62]]], ['114', 2, [[73, 60], [87, 77]]], ['128', 1, [[57, 73]]]] },
  { tab: 'ركن الكراميل', img: 'look-velvet', w: 1000, h: 883, name: 'ركن الكراميل', line: 'مخمل دافئ مع خشب منقوش، لصالة يطول فيها الجلوس.', items: [['6695', 1, [[55.7, 62]]], ['4547', 1, [[18, 67]]], ['6686', 1, [[60, 80]]], ['6687', 1, [[83.5, 66]]]] },
  { tab: 'سفرة هادئة', img: 'look-dining', w: 1000, h: 883, name: 'سفرة هادئة', line: 'طاولة بقاعدة مضلّعة وأربعة كراسي وثريا خرز.', items: [['6656', 1, [[50, 66]]], ['1357', 4, [[21, 63]]], ['2642', 1, [[50, 24]]]] },
  { tab: 'ركن كلاسيكي', img: 'look-classic', w: 1000, h: 883, name: 'ركن كلاسيكي', line: 'كحلي وعنّابي ومرآة ذهبية.. ركن يلفت من أول نظرة.', items: [['2281', 1, [[31, 65]]], ['6697', 1, [[81.4, 68]]], ['85', 1, [[35, 33]]], ['2279', 1, [[55.8, 66]]]] }
];

/* ---------- product model ---------- */
const PRE = /طلب مسبق|مسبق|pre/i;
const P = RAW.map(p => {
  const section = p.brand === 'Côte Noire' ? 'noire' : ['92', '103'].includes(p.id) ? 'outdoor' : p.section;
  const vs = p.variants.filter(v => LIVE.items[v.id]).map(v => ({ ...v, price: LIVE.items[v.id].price, pre: PRE.test(LIVE.items[v.id].stock), out: !/متوفر|مسبق/.test(LIVE.items[v.id].stock) }));
  return { ...p, section, vs: [...vs.filter(v => !v.out), ...vs.filter(v => v.out)], furn: FURN.includes(p.kind) || section === 'outdoor', wa: FURN.includes(p.kind) || section === 'outdoor', ...copyFor(byId[p.id]) };
}).filter(p => p.vs.length);
const BY = Object.fromEntries(P.map(p => [p.id, p])), VAR = Object.fromEntries(P.flatMap(p => p.vs.map(v => [v.id, { ...v, p }])));
const BRANDS = ['Baobab', 'Côte Noire', 'Assouline', 'Indian Ocean', 'Casa Magna', 'Zuiver', 'Giobagnara', 'Bizzotto'].filter(b => P.some(p => p.brand === b));
const nm = p => p.name[0], slug = p => `p/${p.id}/`, from = l => Math.min(...l.map(p => p.vs[0].price));
const inSec = k => P.filter(p => p.section === k), live = id => BY[id] && !BY[id].vs[0].out;
const brands = new Set(P.map(p => p.brand).filter(b => b !== 'La Maison Dorée'));

/* ---------- small pieces ---------- */
const num = h => { const n = h / 100; return n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
const sar = h => `<span class="sar"><bdi>${num(h)}</bdi> ر.س</span>`;
const icon = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 256 256" aria-hidden="true">${I[n]}</svg>`;
const wa = t => `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(t)}`;
const mark = t => `<em class="fr">${t}</em>`;               // the key words of a heading, with a gold stroke under them
const head = (h, s, eye = '') => `<header class="sh">${eye ? `<p class="ey">${eye}</p>` : ''}<h2>${h}</h2>${s ? `<p>${s}</p>` : ''}</header>`;
// Pictures saved with a transparent background: they keep their own colours on a tinted panel
const OWN = fs.readdirSync(path.join(OUT, 'img')).filter(f => { const b = fs.readFileSync(path.join(OUT, 'img', f)).subarray(0, 21); return b.toString('latin1', 12, 16) === 'VP8X' && b[20] & 16; }).map(f => f.replace('.webp', ''));
const im = (r, k, alt, w = 640, h = 640, x = 'loading="lazy"') => `<img src="${r}img/${k}.webp" alt="${esc(alt)}" width="${w}" height="${h}" decoding="async"${OWN.includes(k) ? ' data-own' : ''} ${x}>`;
const logo = fs.readFileSync(path.join(ROOT, 'src/shop/logo.svg'), 'utf8').replace('<svg ', '<svg class="logo" aria-hidden="true" ');
const cut = t => t === 'c' || t === 'a';                     // pictures on white, which sit on the coloured panel
const second = v => v.img.find(x => x[1] === 'r' || (x[1] === 'p' && v.img[0][1] !== 'p'));
const badge = p => (BEST.includes(p.id) ? 'الأكثر مبيعًا' : p.vs[0].pre ? 'طلب مسبق' : '');
const swatches = p => { const c = [...new Set(p.vs.map(v => v.color))].filter(Boolean); return c.length > 1 ? `<span class="sw" title="${c.length} ألوان">${c.map(k => `<i style="background:${COLORS[k][2]}"></i>`).join('')}</span>` : ''; };
const rt = id => `<span class="rt" data-rt="${id}" hidden></span>`;
const btn = (label, attr, cls = '', ic = '') => `<button type="button" class="btn ${cls}" ${attr}><span>${ic ? icon(ic) : ''}${label}</span></button>`;
const link = (label, href, cls = '', attr = '', ic = '') => `<a class="btn ${cls}" href="${href}" ${attr}><span>${ic ? icon(ic) : ''}${label}</span></a>`;

function card(r, p, o = {}) {
  const v = p.vs[0], s = second(v), m = v.img[0], many = new Set(p.vs.map(x => x.price)).size > 1, b = badge(p);
  return `<li class="card" data-price="${v.price}" data-kind="${p.kind}" data-name="${esc([p.name.join(' '), p.brand, KINDS[p.kind], SECTIONS[p.section].name, ...p.vs.map(x => COLORS[x.color]?.[0] || '')].join(' '))}">
<a class="pic t-${SECTIONS[p.section].t}" href="${r}${slug(p)}" tabindex="-1" aria-hidden="true">${im(r, m[0], '', 640, 640, o.eager ? '' : 'loading="lazy"').replace('<img', `<img class="${cut(m[1]) ? 'cut' : 'full'}"`)}${s ? im(r, s[0], '').replace('<img', '<img class="full alt"') : ''}</a>
${b ? `<span class="bdg">${b}</span>` : ''}<button type="button" class="hrt" data-wish="${p.id}" aria-pressed="false" aria-label="المفضلة: ${esc(nm(p))}">${icon('heart')}</button>
<div class="cb"><p class="br"><bdi lang="en">${esc(p.brand)}</bdi>${rt(p.id)}</p><h3><a href="${r}${slug(p)}">${esc(nm(p))}</a></h3>
<p class="pr">${many ? '<small>من</small> ' : ''}${sar(v.price)}${swatches(p)}</p><p class="tb">${v.price <= 500000 ? `أو 4 × ${num(Math.round(v.price / 4))} مع تابي` : v.pre ? 'تصل خلال 4 إلى 7 أشهر' : p.furn ? 'توصيل مجاني داخل الرياض' : 'السعر شامل الضريبة'}</p>
${p.vs.length > 1 ? link(p.vs.some(x => x.color !== v.color) ? 'اختر اللون' : 'اختر المقاس', r + slug(p), 'ghost') : btn('أضف إلى السلة', `data-add="${v.id}"`)}</div></li>`;
}
const grid = (r, l, c = '', o) => `<ul class="grid ${c}">${l.map(p => card(r, p, o)).join('\n')}</ul>`;

/* ---------- page shell ---------- */
const MENU = ['sofas', 'chairs', 'tables', 'outdoor', 'scent', 'noire', 'decor', 'gifts'];
function page(file, o) {
  const r = '../'.repeat(file.split('/').length - 1);
  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(o.title)}</title><meta name="description" content="${esc(o.desc)}"><meta name="robots" content="noindex"><meta name="theme-color" content="#12284c">
<meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.desc)}"><link rel="icon" href="${r}icon.svg" type="image/svg+xml">
<link rel="preload" href="${r}fonts/alexandria-arabic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>${o.pre ? `<link rel="preload" as="image" href="${r}img/${o.pre}.webp">` : ''}
<link rel="stylesheet" href="${r}theme.css">${o.ld ? `<script type="application/ld+json">${JSON.stringify(o.ld).replace(/</g, '\\u003c')}</script>` : ''}</head>
<body data-r="${r}" class="${o.cls || ''}"><a class="skip" href="#main">انتقل إلى المحتوى</a>
<div class="top"><div class="w"><p>توصيل الأثاث مجاني داخل الرياض</p><p class="d">معرضان في الرياض: حطين وصحارى مول</p></div></div>
<header class="hd"><div class="w"><button type="button" class="ib mn" data-open="menu" aria-label="القائمة">${icon('menu')}</button><a class="lg" href="${r || './'}" aria-label="La Maison Dorée، الرئيسية">${logo}</a>
<nav class="nv" aria-label="الأقسام">${MENU.map(k => `<a href="${r}c/${k}/"${o.sec === k ? ' aria-current="page"' : ''}>${SECTIONS[k].name}</a>`).join('')}</nav>
<div class="ac"><a class="ib" href="${r}all/" data-search aria-label="ابحث">${icon('search')}</a><a class="ib d" href="${r}all/?wish=1" aria-label="المفضلة">${icon('heart')}<b data-wn hidden></b></a><button type="button" class="ib" data-open="cart" aria-label="السلة">${icon('bag')}<b data-cn hidden></b></button></div></div></header>
<main id="main">${o.body(r)}</main>
<footer class="ft"><div class="w"><div class="ft-b">${logo}<p>أثاث فاخر وإكسسوارات منزلية وتصميم داخلي، من الرياض.</p><div class="so"><a href="https://www.instagram.com/lamaisondoree.sa/">انستجرام</a><a href="https://www.tiktok.com/@lamaisondoree.sa">تيك توك</a><a href="https://www.snapchat.com/add/lamaisondoree">سناب شات</a></div></div>
<nav aria-label="تسوّق"><h2>تسوّق</h2>${MENU.map(k => `<a href="${r}c/${k}/">${SECTIONS[k].name}</a>`).join('')}</nav>
<nav aria-label="تواصل"><h2>تواصل</h2><a href="${wa('السلام عليكم، أحتاج مساعدة في اختيار قطعة.')}" data-wa>واتساب</a><a href="tel:+966533301664"><bdi dir="ltr">+966 53 330 1664</bdi></a><a href="mailto:customercare@lamaisondoree.com">customercare@lamaisondoree.com</a><a href="https://goo.gl/maps/gEGLuHJuoTV7WEYz9">معرض حطين</a><a href="https://maps.app.goo.gl/AUzoGBrgd1hKjKvaA">معرض صحارى مول، بوابة 5</a></nav>
<div class="ft-p">${pay('mada', 'visa', 'mc', 'apple', 'tabby').replace(/undefined/g, '')}<p>الأسعار شاملة ضريبة القيمة المضافة.</p></div></div></footer>
<nav class="tabs" aria-label="تنقل سريع"><a href="${r || './'}"${o.cls === 'home' ? ' aria-current="page"' : ''}>${icon('home')}الرئيسية</a><button type="button" data-open="menu">${icon('grid')}الأقسام</button><a href="${r}all/" data-search>${icon('search')}بحث</a><button type="button" data-open="cart">${icon('bag')}السلة<b data-cn hidden></b></button></nav>
<dialog class="dr" id="menu" aria-label="الأقسام"><div class="dr-h"><h2>الأقسام</h2><button type="button" class="ib" data-close aria-label="إغلاق">${icon('x')}</button></div><div class="mm">${MENU.map(k => `<a href="${r}c/${k}/"><span class="t-${SECTIONS[k].t}">${im(r, COVER[k], '', 120, 120)}</span>${SECTIONS[k].name}</a>`).join('')}</div><div class="dr-f">${link('تواصل معنا عبر واتساب', wa('السلام عليكم، أحتاج مساعدة في اختيار قطعة.'), 'ghost', 'data-wa', 'wa')}</div></dialog>
<dialog class="dr" id="cart" aria-label="السلة"><div class="dr-h"><h2>سلتك</h2><button type="button" class="ib" data-close aria-label="إغلاق">${icon('x')}</button></div><div id="cart-in"></div></dialog>
<script src="${r}data.js" defer></script><script src="${r}app.js" defer></script></body></html>`;
  const f = path.join(OUT, file); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html);
}
const COVER = { sofas: '6695-m', chairs: '6697-m', tables: '6686-m', outdoor: '92-m', scent: '457-m', noire: '6632-m', decor: '85-m', gifts: '6272-m' };

/* ---------- home ---------- */
const dep = (r, k, cls = '') => { const s = SECTIONS[k], l = inSec(k); return `<a class="dp t-${s.t} ${cls}" href="${r}c/${k}/"><span><b>${s.name}</b><small>${cls ? s.line : `${l.length} قطعة`}</small></span>${im(r, COVER[k], '')}<i>${icon('prev')}</i></a>`; };
const look = (r, L, i) => { const it = L.items.filter(([id]) => live(id)), sum = it.reduce((s, [id, q]) => s + BY[id].vs[0].price * q, 0); let n = 0;
  return `<div class="lk" id="lk${i}" role="tabpanel" aria-labelledby="lt${i}"${i ? ' hidden' : ''}><div class="lk-p">${im(r, L.img, `${L.name}، صورة تصوّرية`, L.w, L.h)}${it.map(([id, , s]) => { n++; return s.map(([x, y]) => `<button type="button" class="hs" style="left:${x}%;top:${y}%" data-hs="${id}" aria-label="${esc(nm(BY[id]))}">${n}</button>`).join(''); }).join('')}</div>
<form class="lk-l" data-look><h3>${L.name}</h3><p>${L.line}</p><ul>${it.map(([id, q], j) => { const p = BY[id], v = p.vs[0]; return `<li data-row="${id}"><label><input type="checkbox" checked data-id="${v.id}" data-q="${q}" data-p="${v.price}"><span class="th">${im(r, v.img[0][0], '', 120, 120)}</span><span class="nm"><b>${j + 1}. ${esc(nm(p))}</b><small>${q > 1 ? `${q} × ` : ''}${sar(v.price)}</small></span></label><a href="${r}${slug(p)}" aria-label="تفاصيل ${esc(nm(p))}">${icon('prev')}</a></li>`; }).join('')}</ul>
<p class="tot"><span>الإجمالي</span><b data-tot>${sar(sum)}</b></p>${btn('أضف الإطلالة إلى السلة', 'data-addlook', 'gold')}</form></div>`; };

const bouquet = BY['6786'], giftList = P.filter(p => ['gifts', 'scent', 'noire'].includes(p.section) && !p.vs[0].out && !p.vs[0].pre);
const FAQ = [
  ['هل الأسعار شاملة الضريبة؟', 'نعم، كل سعر تراه هنا شامل ضريبة القيمة المضافة.'],
  ['متى يصل طلبي؟', 'القطع المتوفرة تصل داخل الرياض خلال 1 إلى 3 أيام، وإلى بقية مدن المملكة خلال 1 إلى 4 أيام عمل. قطع الطلب المسبق تصل خلال 4 إلى 7 أشهر، ويظهر ذلك في صفحة القطعة.'],
  ['كم تكلفة توصيل الأثاث؟', 'توصيل الأثاث مجاني داخل الرياض. خارجها نرسل لك التكلفة لتوافق عليها قبل الشحن.'],
  ['هل يمكنني مشاهدة القطعة قبل الشراء؟', 'نعم، في معرضنا بحي حطين أو صحارى مول. راسلنا على واتساب قبل الزيارة لنتأكد أن القطعة معروضة.'],
  ['هل يمكنني استبدال القطعة؟', 'الاستبدال خلال 7 أيام والاسترجاع خلال 3 أيام، بحالتها الأصلية وتغليفها. العطور والشموع لا تُسترجع بعد استلامها.']
];
const faq = l => `<div class="fq">${l.map(([q, a]) => `<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')}</div>`;
const door = (r, k, img, t, s, href, cls = '') => `<a class="hc ${cls}" href="${r}${href}">${im(r, img, '', 900, 1125, k ? '' : 'fetchpriority="high"')}<span><b>${t}</b><small>${s}</small><i class="btn gold"><span>${cls ? 'اكتشف الورد' : 'تسوّق الآن'}</span></i></span></a>`;

page('index.html', { cls: 'home', title: 'La Maison Dorée | أثاث وعطور وجلسات خارجية في الرياض', desc: 'أثاث فاخر وعطور منزلية وورد معطّر وجلسات خارجية من دور عالمية، بسعر واضح وتوصيل داخل الرياض.', pre: 's-h4m',
  body: r => `<section class="hero">${logo.replace('class="logo"', 'class="wm"')}<div class="w"><h1>بيتك يستحق ${mark('الفخامة')}</h1><p><b>أثاث وعطور وجلسات خارجية</b> من دور عالمية، تختارها من هنا ونوصلها إلى بيتك.</p>
<div class="hcs">${door(r, 1, 's-h3m', 'الجلسات الخارجية', `من ${num(from(inSec('outdoor')))} ر.س`, 'c/outdoor/')}${door(r, 0, 's-h4m', '<bdi lang="en">Côte Noire</bdi>', 'ورد فرنسي معطّر، لا يذبل', 'c/noire/', 'mid')}${door(r, 1, 's-h2m', 'العطور والشموع', `من ${num(from(inSec('scent')))} ر.س`, 'c/scent/')}</div></div></section>
<section class="w"><ul class="st"><li><b>${P.length}</b><span>قطعة مختارة بعناية</span></li><li><b>${brands.size}</b><span>دار وعلامة عالمية</span></li><li><b>4</b><span>دفعات مع تابي</span></li><li><b>2</b><span>معرضان في الرياض</span></li></ul></section>
<section class="w sc">${head(`لكل ركن في بيتك ${mark('ما يليق به')}`, 'ابدأ من القسم الأقرب لما تبحث عنه.', 'الأقسام')}
<div class="bento">${dep(r, 'sofas', 'wide')}${dep(r, 'chairs')}${dep(r, 'tables')}${dep(r, 'scent')}${dep(r, 'gifts')}${dep(r, 'outdoor', 'wide')}${dep(r, 'decor', 'wide')}${dep(r, 'noire', 'wide')}</div></section>
<section class="navy sc">${logo.replace('class="logo"', 'class="wm"')}<div class="w">${head(`غرفة كاملة.. ${mark('بضغطة واحدة')}`, 'اختر الإطلالة، واحذف منها ما لا تحتاجه، ويتحدّث <b>الإجمالي</b> مباشرة.', 'تسوّق الإطلالة')}
<div class="seg" role="tablist" aria-label="الإطلالات">${LOOKS.map((L, i) => `<button type="button" role="tab" id="lt${i}" aria-controls="lk${i}" aria-selected="${!i}" data-tab="lk">${L.tab}</button>`).join('')}</div>${LOOKS.map((L, i) => look(r, L, i)).join('')}<p class="nt">صور الغرف تصوّرية، والمقاسات والأسعار في صفحة كل قطعة.</p></div></section>
<section class="ice sc"><div class="w">${head(`قطع اختارها ${mark('عملاؤنا')}`, '<b>فوّاحات وهدايا وقطع ضيافة</b>، لبيتك أو للإهداء.', 'الأكثر مبيعًا')}${grid(r, BEST.filter(live).map(i => BY[i]))}<p class="mr">${link('تصفّح كل القطع', r + 'all/', 'ghost')}</p></div></section>
<section class="brs"><div class="w"><p>علامات عالمية تجدها في معرضنا</p><ul tabindex="0" aria-label="العلامات">${BRANDS.map(b => `<li lang="en" dir="ltr"><a href="${r}all/?q=${encodeURIComponent(b)}">${esc(b)}</a></li>`).join('')}</ul></div></section>
<section class="w sc"><div class="duo"><div class="du-t"><p class="cn" lang="en" dir="ltr">Côte Noire</p><h2>ورد معطّر ${mark('لا يذبل')}</h2><p>${bouquet.desc[0]}</p><p class="pr">${sar(bouquet.vs[0].price)}</p><p class="tb">${esc(nm(bouquet))}، أو 4 × ${num(Math.round(bouquet.vs[0].price / 4))} مع تابي</p><div class="bs">${link('شاهد الباقة', r + slug(bouquet), 'gold')}${link('كل الورد', r + 'c/noire/', 'line')}</div></div>${im(r, 's-noirem', 'باقة ورد أبيض في مزهرية سوداء', 900, 1100)}</div>
${grid(r, NOIRE.filter(live).map(i => BY[i]), 'four')}</section>
<section class="blush sc"><div class="w">${head(`هدية تناسب ${mark('ميزانيتك')}`, 'اختر الميزانية، ونرشّح لك ما يناسبها.', 'الهدايا')}
<div class="seg" role="tablist" aria-label="ميزانية الهدية">${GIFTS.map(([t], i) => `<button type="button" role="tab" id="gt${i}" aria-controls="gb${i}" aria-selected="${i === 1}" data-tab="gb">${t}</button>`).join('')}</div>${GIFTS.map(([, a, b], i) => { const seen = {}; const l = giftList.filter(p => p.vs[0].price >= a && p.vs[0].price < b && !BEST.includes(p.id) && !NOIRE.includes(p.id)).filter(p => (seen[p.kind] = (seen[p.kind] || 0) + 1) < 3).slice(0, 4); return `<div id="gb${i}" role="tabpanel" aria-labelledby="gt${i}"${i === 1 ? '' : ' hidden'}>${grid(r, l, 'four')}</div>`; }).join('')}</div></section>
<section class="w sc">${head(`كيف تطلب ${mark('قطعتك؟')}`, '<b>ثلاث خطوات</b> واضحة، من الاختيار حتى التوصيل.', 'خطوات الطلب')}<ol class="sp"><li><h3>اختر القطعة</h3><p>تجد السعر شامل الضريبة والمقاس واللون في صفحتها.</p></li><li><h3>أكّد الطلب</h3><p>من المتجر مباشرة، أو أرسل سلتك إلى فريقنا على واتساب.</p></li><li><h3>نوصلها إلى بيتك</h3><p>نتفق معك على الموعد، وتوصيل الأثاث مجاني داخل الرياض.</p></li></ol>
<div class="sv"><a href="${wa('السلام عليكم، أرغب في حجز استشارة تصميم لبيتي.')}" data-wa>${im(r, 's-v-design', '', 720, 520)}<span><b>استشارة تصميم لبيتك</b><small>نساعدك في تنسيق المساحة والألوان واختيار القطع.</small><i class="btn gold"><span>احجز استشارتك</span></i></span></a><a href="https://goo.gl/maps/gEGLuHJuoTV7WEYz9">${im(r, 'showroom', '', 900, 700)}<span><b>زوروا معرضنا</b><small>شاهد القطع عن قرب والمس الأقمشة، في حطين أو صحارى مول.</small><i class="btn gold"><span>موقع المعرض</span></i></span></a></div></section>
<section class="ice sc"><div class="w n">${head(`الأسئلة ${mark('الشائعة')}`, '', 'قبل أن تطلب')}${faq(FAQ)}</div></section>` });

/* ---------- section pages and the full list ---------- */
const listing = (r, l, h, line, t, kinds) => `<section class="ph t-${t}"><div class="w"><nav class="crumb" aria-label="المسار"><a href="${r}">الرئيسية</a><span>${h}</span></nav><h1>${h}</h1><p>${line}</p></div></section>
<section class="w ls"><div class="fl">${kinds === 'search' ? `<label class="sb">${icon('search')}<span class="vh">ابحث</span><input type="search" id="q" placeholder="ابحث عن كنبة أو فوّاحة أو ماركة" autocomplete="off"></label>` : ''}<div class="ch" role="group" aria-label="النوع"><button type="button" aria-pressed="true" data-k="">الكل</button>${(kinds === 'search' ? Object.keys(KINDS).filter(k => l.some(p => p.kind === k)) : [...new Set(l.map(p => p.kind))]).map(k => `<button type="button" aria-pressed="false" data-k="${k}">${KINDS[k]}</button>`).join('')}</div>
<p id="cnt" role="status">${l.length} قطعة</p><label class="so-l">ترتيب <select id="sort"><option value="">الأنسب</option><option value="up">السعر من الأقل</option><option value="down">السعر من الأعلى</option></select></label></div>${grid(r, l, 'full')}<div class="em" id="em" hidden><h2>لم نجد قطعة بهذا الوصف</h2><p>جرّب كلمة أبسط مثل «كنبة» أو «شمعة»، أو أرسل لنا ما تبحث عنه.</p><div class="bs">${btn('اعرض كل القطع', 'id="clr"')}${link('اسألنا على واتساب', wa('السلام عليكم، أبحث عن قطعة ولم أجدها في الموقع.'), 'ghost', 'data-wa', 'wa')}</div></div></section>`;
const order = l => [...l].sort((a, b) => (a.vs[0].out - b.vs[0].out) || (BEST.includes(b.id) - BEST.includes(a.id)) || (!!second(b.vs[0]) - !!second(a.vs[0])));
for (const k of MENU) { const s = SECTIONS[k]; page(`c/${k}/index.html`, { sec: k, title: `${s.name} | La Maison Dorée`, desc: s.line, body: r => listing(r, order(inSec(k)), s.name, s.line, s.t) }); }
page('all/index.html', { title: 'كل القطع | La Maison Dorée', desc: 'كل قطع La Maison Dorée في مكان واحد.', body: r => listing(r, order(P), 'كل القطع', 'ابحث بالاسم أو الماركة أو اللون.', 'ice', 'search') });

/* ---------- product pages ---------- */
const CAP = { c: '', a: 'زاوية أخرى', d: 'تفاصيل الخامة', r: 'صورة تصوّرية', p: 'في المكان' };
const CARE = { velvet: 'نظّف الغبار بفرشاة ناعمة في اتجاه الوبر، وجفّف أي انسكاب فورًا بقطعة قماش دون فرك.', stone: 'امسح بقطعة رطبة وصابون محايد، وابتعد عن الخل والليمون.', wood: 'امسح بقطعة شبه جافة، وأبعد القطعة عن الشمس المباشرة.', metal: 'امسح بقطعة ناعمة جافة، دون مواد كاشطة.', weave: 'اغسل الحبل بالماء وصابون خفيف، واحفظ الوسائد وقت المطر والغبار.', leather: 'امسح بقطعة ناعمة جافة، وابتعد عن الماء الزائد.', candle: 'في أول إشعال اتركها حتى يذوب السطح كاملًا، وقصّ الفتيل إلى نصف سنتيمتر قبل كل مرة.', diffuser: 'اقلب الأعواد مرة في الأسبوع، وأبعدها عن المكيّف والشمس.', flowers: 'رشّ القليل من عطر البتلات كلما أردت تجديد الرائحة.' };
const vname = v => [COLORS[v.color]?.[0], SIZES[v.size]?.[0]].filter(Boolean).join('، ');
const eta = (p, v) => v.out ? '' : v.pre ? 'طلب مسبق، تصل خلال 4 إلى 7 أشهر' : 'تصل داخل الرياض خلال 1 إلى 3 أيام';
const dims = v => (v.dims || []).some(Boolean) ? [['العرض', v.dims[0]], ['العمق', v.dims[1]], ['الارتفاع', v.dims[2]]].filter(x => x[1]) : [];
const drawing = v => { const [w, d, h] = v.dims || []; if (!w || !h) return ''; const D = (d || 0) * .32, H = Math.max(h, 200), k = Math.min(300 / (w + D), 190 / (H + D)), s = x => x * k, x = 60, b = 232, y = b - s(h), dx = s(D), dy = dx * .6, X = x + s(w) + dx + 34;
  return `<svg class="dw" viewBox="0 0 ${Math.round(X + s(90) + 20)} 276" role="img" aria-label="رسم بالمقاسات بجانب باب 90 في 200 سم" direction="ltr"><path class="sd" d="M${x} ${y}l${dx} ${-dy}h${s(w)}l${-dx} ${dy}zM${x + s(w)} ${y}l${dx} ${-dy}v${s(h)}l${-dx} ${dy}z"/><rect x="${x}" y="${y}" width="${s(w)}" height="${s(h)}"/><path class="dr-l" d="M${X} ${b}V${b - s(200)}h${s(90)}V${b}M10 ${b}H${X + s(90) + 12}"/><text x="${x + s(w) / 2}" y="${b + 24}" text-anchor="middle">${w}</text><text x="${x - 10}" y="${y + s(h) / 2 + 5}" text-anchor="end">${h}</text>${d ? `<text x="${x + s(w) + dx / 2 + 6}" y="${b + 24}" text-anchor="middle">${d}</text>` : ''}<text class="s" x="${X + s(45)}" y="${b + 24}" text-anchor="middle">باب 90×200</text></svg>`; };

for (const p of P) {
  const v = p.vs[0], s = SECTIONS[p.section], rel = (RELATED[p.id] || []).filter(live).map(i => BY[i]);
  const mates = rel.filter(x => x.vs.length).slice(0, 2);
  const like = P.filter(x => x !== p && x.section === p.section && !mates.includes(x) && !x.vs[0].out).sort((a, b) => (b.kind === p.kind) - (a.kind === p.kind) || Math.abs(a.vs[0].price - v.price) - Math.abs(b.vs[0].price - v.price)).slice(0, 4);
  const cols = [...new Set(p.vs.map(x => x.color))].filter(Boolean), szs = [...new Set(p.vs.map(x => x.size))].filter(Boolean);
  const noRet = p.noReturn || ['scent', 'noire'].includes(p.section), care = CARE[p.kind] || CARE[(p.mats || []).find(m => CARE[m])];
  const row = (k, x) => (x ? `<div><dt>${k}</dt><dd>${x}</dd></div>` : '');
  page(`${slug(p)}index.html`, { sec: p.section, cls: 'pdp', title: `${nm(p)} | ${p.brand} | La Maison Dorée`, desc: p.line[0], pre: v.img[0][0],
    ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'Product', name: nm(p), description: p.desc[0], brand: { '@type': 'Brand', name: p.brand }, sku: v.sku, offers: { '@type': 'Offer', price: (v.price / 100).toFixed(2), priceCurrency: 'SAR', availability: 'https://schema.org/' + (v.out ? 'OutOfStock' : v.pre ? 'PreOrder' : 'InStock') } }, { '@type': 'BreadcrumbList', itemListElement: [['الرئيسية'], [s.name], [nm(p)]].map(([n], i) => ({ '@type': 'ListItem', position: i + 1, name: n })) }] },
    body: r => `<div class="w"><nav class="crumb" aria-label="المسار"><a href="${r}">الرئيسية</a><a href="${r}c/${p.section}/">${s.name}</a><span>${esc(nm(p))}</span></nav>
<div class="pd" data-pid="${p.id}"><div class="gl"><div class="gm t-${s.t}" id="gm">${v.img.map(([k, t], i) => `<figure class="${cut(t) ? 'cut' : 'full'}">${im(r, k, i ? `${nm(p)}، ${CAP[t] || 'صورة إضافية'}` : nm(p), 760, 760, i ? 'loading="lazy"' : 'fetchpriority="high"')}${CAP[t] ? `<figcaption>${CAP[t]}</figcaption>` : ''}</figure>`).join('')}</div><div class="gt" id="gt"></div></div>
<div class="bx"><div class="bx-t">${badge(p) ? `<span class="bdg">${badge(p)}</span>` : ''}<bdi lang="en" class="bn">${esc(p.brand)}</bdi></div><h1>${esc(nm(p))}</h1><a class="rl" href="#reviews" data-rl hidden>${rt(p.id)}<u>اقرأ التقييمات</u></a><p class="ln">${p.line[0]}</p>
<div class="pb"><p class="pr" id="pr">${sar(v.price)}</p><p class="tb"><span id="q4">${v.price <= 500000 ? `أو 4 دفعات × ${num(Math.round(v.price / 4))} ر.س مع تابي` : 'اسألنا عن خيارات التقسيط لهذه القطعة'}</span><br>السعر شامل الضريبة</p></div>
${cols.length > 1 ? `<fieldset class="op"><legend>اللون: <b id="cn">${COLORS[v.color][0]}</b></legend>${cols.map(c => `<label class="cl" title="${COLORS[c][0]}"><input type="radio" name="color" value="${c}"${c === v.color ? ' checked' : ''}><i style="background:${COLORS[c][2]}"></i><span class="vh">${COLORS[c][0]}</span></label>`).join('')}</fieldset>` : ''}${szs.length > 1 ? `<fieldset class="op"><legend>المقاس</legend>${szs.map(z => `<label class="sz"><input type="radio" name="size" value="${z}"${z === v.size ? ' checked' : ''}><span>${SIZES[z][0]}</span></label>`).join('')}</fieldset>` : ''}
<p class="av" id="av">${v.out ? 'غير متوفرة حاليًا' : eta(p, v)}</p>
<div class="by" id="by">${btn(v.out ? 'غير متوفرة' : 'أضف إلى السلة', `id="add" data-add="${v.id}"${v.out ? ' disabled' : ''}`, '', 'bag')}${p.wa ? link('اطلبها عبر واتساب', '#', 'ghost', 'id="alt" data-wa target="_blank" rel="noopener"', 'wa') : link('ادفع من المتجر', STORE + v.id, 'ghost', 'id="alt" data-buy')}<button type="button" class="ib hrt" data-wish="${p.id}" aria-pressed="false" aria-label="أضف إلى المفضلة">${icon('heart')}</button></div>
<ul class="pm"><li>${icon('truck')}<span><b>${p.furn ? 'توصيل مجاني داخل الرياض' : 'توصيل لكل مدن المملكة'}</b><small>${p.furn ? 'خارجها نرسل لك التكلفة قبل الشحن' : 'مجاني للطلبات فوق 1,500 ر.س'}</small></span></li><li>${icon('swap')}<span><b>${noRet ? 'فحص عند الاستلام' : 'استبدال خلال 7 أيام'}</b><small>${noRet ? 'أبلغنا خلال 48 ساعة إن وصلت متضررة' : 'بحالتها الأصلية وتغليفها'}</small></span></li><li>${icon('store')}<span><b>معرضان في الرياض</b><small>حطين وصحارى مول</small></span></li></ul>
${mates.length ? `<form class="mt" data-look><h2>${mark('أكملها')} مع</h2><ul>${mates.map(x => `<li><label><input type="checkbox" data-id="${x.vs[0].id}" data-q="1" data-p="${x.vs[0].price}"><span class="th">${im(r, x.vs[0].img[0][0], '', 120, 120)}</span><span class="nm"><b>${esc(nm(x))}</b><small>${sar(x.vs[0].price)}</small></span></label><a href="${r}${slug(x)}" aria-label="تفاصيل ${esc(nm(x))}">${icon('prev')}</a></li>`).join('')}</ul><div data-mt hidden><p class="tot"><span>مع هذه القطعة</span><b data-tot data-base="${v.price}"></b></p>${btn('أضفها معًا', `data-addlook data-with="${v.id}"`)}</div></form>` : ''}</div></div></div>
<section class="ice sc tb-s"><div class="w n"><div class="seg" role="tablist" aria-label="معلومات القطعة">${['لماذا ستحبها', dims(v).length ? 'التفاصيل والمقاسات' : 'التفاصيل', 'التوصيل والاستبدال'].map((t, i) => `<button type="button" role="tab" id="it${i}" aria-controls="in${i}" aria-selected="${!i}" data-tab="in">${t}</button>`).join('')}</div>
<div class="tp" id="in0" role="tabpanel" aria-labelledby="it0"><p class="lead">${p.desc[0]}</p>${care ? `<h3>العناية بها</h3><p>${care}</p>` : ''}</div>
<div class="tp" id="in1" role="tabpanel" aria-labelledby="it1" hidden><div class="dt"><dl id="dl">${dims(v).map(([k, x]) => row(k, `<bdi>${x}</bdi> سم`)).join('')}${row('الوزن', v.kg && `<bdi>${v.kg}</bdi> كغ`)}${row('الخامة', p.material && esc(p.material[0]))}${row('الرائحة', p.scent && esc(p.scent[0]))}${row('الحجم', p.volume && esc(p.volume[0]))}${row('يشمل', p.includes && esc(p.includes[0]))}${row('بلد المنشأ', p.origin && esc(p.origin[0]))}${row('الماركة', `<bdi lang="en">${esc(p.brand)}</bdi>`)}${row('كود القطعة', `<bdi id="sku">${v.sku}</bdi>`)}</dl><div id="dw">${p.furn ? drawing(v) : ''}</div></div>${p.furn ? '<p class="wn">قبل الطلب، قِس الباب والممر والمصعد. الباب في الرسم 90 × 200 سم للمقارنة.</p>' : ''}</div>
<div class="tp" id="in2" role="tabpanel" aria-labelledby="it2" hidden>${faq([FAQ[1], FAQ[2], noRet ? ['هل يمكنني استرجاعها؟', 'هذه القطعة لا تُسترجع ولا تُستبدل بعد استلامها. إذا وصلت متضررة أو مختلفة، أبلغنا خلال 48 ساعة مع صورة.'] : FAQ[4]])}</div></div></section>
<section class="w sc n" id="reviews" hidden>${head(`تقييمات ${mark('العملاء')}`)}<div id="rv"></div></section>
<section class="w sc">${head(`قطع قد ${mark('تعجبك')}`)}${grid(r, like, 'four')}</section>
<div class="sk" id="sk"><div class="w"><span class="th">${im(r, v.img[0][0], '', 120, 120)}</span><p><b>${esc(nm(p))}</b><span id="pr2">${sar(v.price)}</span></p>${btn('أضف إلى السلة', `id="add2" data-add="${v.id}"${v.out ? ' disabled' : ''}`)}</div></div>
<script type="application/json" id="vs">${JSON.stringify(p.vs.map(x => ({ id: x.id, c: x.color, z: x.size, p: x.price, k: x.sku, o: x.out ? 1 : 0, e: eta(p, x), g: x.img, d: dims(x), w: x.kg || 0, dw: p.furn ? drawing(x) : '' }))).replace(/</g, '\\u003c')}</script>` });
}

/* ---------- shared files ---------- */
const data = Object.fromEntries(Object.values(VAR).map(v => [v.id, [v.p.id, nm(v.p) + (v.p.vs.length > 1 && vname(v) ? `، ${vname(v)}` : ''), v.price, v.img[0][0], v.sku, v.p.furn ? 1 : 0]]));
const icons = { star: I.star, plus: I.plus, minus: I.minus, wa: I.wa, bag: I.bag, x: I.x };
fs.writeFileSync(path.join(OUT, 'data.js'), `window.LMD=${JSON.stringify({ v: data, own: OWN, i: icons, pixel: cfg.pixels.meta, wa: cfg.whatsapp, store: STORE, free: 150000 })};\n`);
for (const f of ['theme.css', 'app.js']) fs.copyFileSync(here(f), path.join(OUT, f));
fs.copyFileSync(path.join(ROOT, 'src/shop/icon.svg'), path.join(OUT, 'icon.svg'));
const used = new Set(); (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (/\.(html|js)$/.test(e.name)) for (const m of fs.readFileSync(f, 'utf8').matchAll(/([\w-]+)\.webp|"([\w-]+)"/g)) used.add(m[1] || m[2]); } })(OUT);
const pics = fs.readdirSync(path.join(OUT, 'img')).map(f => f.slice(0, -5));
console.log(`${P.length} products, prices of ${LIVE.date}. Unused pictures: ${pics.filter(f => !used.has(f)).join(' ') || 'none'}`);
