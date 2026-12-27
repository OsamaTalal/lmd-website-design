// node src/maison/build.mjs  ->  maison/
import fs from 'node:fs';
import { INFO, FAQ } from '../lp/info.mjs';
import { LOGOS } from '../shop/logos.mjs';
import { PLACE, MALL, GOOGLE } from '../shop/google.mjs';
const D = new URL('.', import.meta.url).pathname, OUT = D + '../../maison/', read = f => fs.readFileSync(D + f, 'utf8'), json = f => JSON.parse(read(f));
const WA = '966533301664', PHONE = '+966 53 330 1664', MAIL = 'customercare@lamaisondoree.com';

// ---------- what the store sells, in the order the shelves show it
const DEPTS = {
  living: { n: 'غرفة المعيشة', d: 'كنب وكراسٍ وطاولات تُختار معًا، من مجلس الضيوف إلى ركن القراءة.', pic: 'sc-living', feat: ['مجلس كامل من خمس قطع', '#sets'], k: { sofa: ['كنب', 6723], chair: ['كراسٍ', 6671], coffee: ['طاولات قهوة', 6686], side: ['طاولات جانبية', 6707], console: ['كونسول وخزائن', 6756], pouf: ['بوف ومقاعد', 6704] } },
  dining: { n: 'غرفة الطعام', d: 'طاولات لأربعة ولعشرة، وكراسيها، وما يُقدَّم عليها.', pic: 'sc-dining', feat: ['سفرة كاملة لستة أشخاص', '#sets'], k: { dtable: ['طاولات طعام', 6706], dchair: ['كراسي طعام', 6688], bar: ['كراسي بار', 6690], serve: ['عربات وتقديم', 6761] } },
  bedroom: { n: 'غرفة النوم', d: 'أسرّة وكومودينو وتسريحات ومقاعد لطرف السرير.', pic: 'sc-bedroom', k: { bed: ['أسرّة', 2844], night: ['كومودينو', 1826], dresser: ['تسريحات وأدراج', 2862], bench: ['مقاعد طرف السرير', 2884] } },
  outdoor: { n: 'الجلسات الخارجية', d: 'كنب وكراسي استرخاء ومظلات، بخامات تتحمّل الشمس والماء.', pic: 'sc-outdoor', feat: ['جلسة Marina الخارجية', '#sets'], k: { osofa: ['كنب خارجي', 92], ochair: ['كراسٍ خارجية', 114], lounger: ['كراسي استرخاء', 4922], otable: ['طاولات خارجية', 128], shade: ['مظلات', 3800], oextra: ['وسائد وفوانيس', 1508] } },
  lighting: { n: 'الإضاءة', d: 'ثريات وإضاءة سقف وأباجورات، ومصابيح لاسلكية تنتقل معك.', pic: 'sc-lighting', k: { ceiling: ['سقف وجدار', 5420], lamp: ['أباجورات ومصابيح', 3362] } },
  rugs: { n: 'السجاد', d: 'سجاد منسوج للمجلس وغرفة النوم والمدخل.', pic: 'sc-rugs', k: { rug: ['سجاد', 6700] } },
  hospitality: { n: 'الضيافة والديكور', d: 'ترامس وصوانٍ من الجلد الإيطالي، وورد وفازات.', pic: 'sc-hospitality', k: { flask: ['ترامس', 2214], tray: ['صوانٍ', 2118], cup: ['شاي وقهوة', 5172], flower: ['ورد معطّر', 6793], vase: ['فازات وقطع ديكور', 3436] } },
  scents: { n: 'العطور والهدايا', d: 'فوّاحات وشموع من Baobab وCôte Noire، وصناديق جاهزة للإهداء.', pic: 'sc-scents', k: { scent: ['فوّاحات', 457], candle: ['شموع', 1493], gift: ['هدايا', 3736] } }
};
const BEST = ['457', '2214', '1087', '3736', '3362', '1851', '3662'];   // the store's best sellers, same list as shop/
// the colour behind each department's picture, taken from its set (scenes/scenes.py)
const TONE = { living: '#a9aa8f', dining: '#93a2a6', bedroom: '#a3907f', outdoor: '#d9cbb8', lighting: '#3b2a20', rugs: '#bba98c', hospitality: '#1f4644', scents: '#6b2830' }, DARK = ['lighting', 'hospitality', 'scents'];
// pins: [id, x%, y% on the wide picture, x%, y% on the tall one]
const SLIDES = [
  { sc: 'living', alt: 'كنبة مخملية بنية وطاولة خشب وكرسي عنّابي على سجادة', t: 'مجلس <mark>يليق بضيوفك</mark>', p: 'كنب وكراسٍ وطاولات من دور أوروبية، <b>جاهزة للتوصيل</b>.', go: ['تسوّق غرفة المعيشة', 'living/'], pins: [[6695, 34.1, 62, 45.7, 69], [6697, 62.4, 70.6, 86.1, 75.1], [6686, 31.5, 79.6, 43.9, 80.3]] },
  { sc: 'scents', alt: 'فوّاحات وشمعة من Baobab على منصات عنّابية', t: 'العطور <mark>الأكثر مبيعًا</mark>', p: 'فوّاحات وشموع Baobab، <b>تصلك خلال 1 إلى 3 أيام</b> داخل الرياض.', go: ['تسوّق العطور والهدايا', 'scents/'], pins: [[457, 14.6, 53, 17.6, 60.5], [1087, 32.4, 35, 47.4, 47.5], [1851, 50.4, 48, 78.8, 57]] },
  { sc: 'dining', alt: 'طاولة طعام من خشب الجوز وكراسيها تحت إضاءة منسوجة', t: 'سفرة <mark>تجمع البيت كله</mark>', p: 'طاولات وكراسٍ وإضاءة تُختار معًا، و<b>4 دفعات مع تابي</b>.', go: ['تسوّق غرفة الطعام', 'dining/'], pins: [[6656, 25.2, 70.6, 35.5, 74.5], [6689, 8.1, 70.4, 9.6, 74.4], [5420, 25.9, 17, 35.3, 41.6]] },
  { sc: 'outdoor', alt: 'كنبة خارجية وكرسي كحلي على أرضية فخار تحت ظل نخلة', t: 'جلستك الخارجية <mark>جاهزة للموسم</mark>', p: 'خامات تتحمّل الشمس والماء، و<b>توصيلها مجاني</b> داخل الرياض.', go: ['تسوّق الجلسات الخارجية', 'outdoor/'], pins: [[118, 30.6, 60, 43.3, 69.5], [125, 60.2, 68.9, 84.8, 74.3], [129, 39.3, 74.5, 57.2, 77]] }
];
// the first item is the one the pin points at: [id, quantity], pin: x%, y%
const SETS = [
  { t: 'المجلس', h: 'مجلس مخملي من خمس قطع', sc: 'living', pic: '6695-0', alt: 'كنبة مخملية بنية وطاولة خشب وكرسي عنّابي وطاولة جانبية على سجادة', pin: [45.7, 69], l: [[6695, 1], [6697, 1], [6686, 1], [6707, 1], [6700, 1]] },
  { t: 'السفرة', h: 'سفرة لستة أشخاص', pic: '6683-1', alt: 'طاولة طعام بلون الجوز حولها كراسٍ فاتحة', pin: [55, 48], l: [[6683, 1], [6689, 6]] },
  { t: 'ركن الروطان', h: 'ركن من الروطان الطبيعي', pic: '6754-0', alt: 'طاولة قهوة روطان بحواف مموّجة', pin: [50, 52], l: [[6754, 1], [6756, 1], [6755, 1], [6761, 1]] }
];

// ---------- data
const live = json('live.json'), lines = json('lines.json'), cat = Object.fromEntries(json('../lp/catalog.json').items.map(x => [x.i, x]));
const DK = Object.keys(DEPTS), deptOf = Object.fromEntries(DK.flatMap(d => Object.keys(DEPTS[d].k).map(k => [k, d]))), kn = k => DEPTS[deptOf[k]].k[k][0];
// the store's own text, only the sentences that read well as they are
const tidy = d => (d || '').replace(/الأبعاد:.*$/s, '').split(/(?<=\.)\s+|\s{2,}/).map(s => s.trim()).filter(s => s.length > 24 && s.length < 220 && s.endsWith('.') && !/[a-z]{3,} [a-z]{3,} [a-z]{3,}|تعليمات|شمعة|متوفر/i.test(s)).slice(0, 2).join(' ');
const ALL = read('pieces.txt').split('\n').filter(l => l && l[0] != '#').map(l => {
  const [i, k, n] = l.split('|'), v = live[i], c = cat[i], w = lines[i] || {}, p = v.pr.map(x => +x.replace(/,/g, ''));
  const b = i == 3362 ? 'La Maison Dorée' : (c.b || '').replace('Côté Bougie', 'Côté Bougie');
  return { i, k, n, d: deptOf[k], p: Math.min(...p), old: p.length > 1 ? Math.max(...p) : 0, pre: v.st != 'متوفر', mx: +v.mx || 1, g: v.g.slice(0, 5), b, sku: c.k, size: w.size ?? c.f.size, mat: c.f.mat?.join('، '), col: c.f.col, l: w.l || tidy(c.f.d), note: w.note };
});
// a whole rug, or a piece cut out right to its edges, is shown whole on the tile
for (const x of ALL) if (x.i == 2288 || x.k == 'rug' && !x.g.some(g => g[1] == 'c')) x.g[0] = [x.g[0][0], 'c', ...x.g[0].slice(2)];
const BY = Object.fromEntries(ALL.map(x => [x.i, x]));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const nf = p => p.toLocaleString('en-US', { minimumFractionDigits: p % 1 ? 2 : 0, maximumFractionDigits: 2 });
const price = (p, cls = 'pr') => `<span class="${cls}" aria-label="${nf(p)} ريال"><bdi aria-hidden="true">${nf(p)}</bdi><i aria-hidden="true">&#x20C1;</i></span>`;
const wa = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const I = (d, x = '') => `<svg viewBox="0 0 24 24" aria-hidden="true"${x}><path d="${d}"/></svg>`;
const ic = {
  search: I('M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16 16l4.5 4.5'), heart: I('M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20Z'), bag: I('M5 8h14l1 12H4L5 8Zm4 0V7a3 3 0 0 1 6 0v1'),
  menu: I('M3 7h18M3 12h18M3 17h18'), x: I('M5 5l14 14M19 5 5 19'), truck: I('M2 6h12v10H2V6Zm12 4h4l4 3v3h-8M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm11 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z'), swap: I('M4 8h14l-3-3M20 16H6l3 3'), store: I('M4 10v10h16V10M3 10l2-6h14l2 6H3Zm6 10v-6h6v6'),
  card: I('M3 6h18v12H3V6Zm0 4h18M7 15h4'), next: I('M14 6l-6 6 6 6'), prev: I('M10 6l6 6-6 6'), chat: I('M4 20l1.5-4.5A8 8 0 1 1 9 19L4 20Z'), check: I('M5 12.5l4.5 4.5L19 7.5'), filter: I('M4 7h16M7 12h10M10 17h4')
};
const img = (R, x, g, alt, { sizes = '(min-width:1000px) 24vw, 46vw', lazy = 1 } = {}) => {
  const lv = live[x.i]?.g.find(q => q[0] == g[0]) || g, sw = lv[1] == 'p' ? Math.min(640, g[2]) : Math.min(460, Math.round(g[2] * 460 / Math.max(g[2], g[3]))), s = `${R}img/${x.i}-${g[0]}`;
  return `<img src="${s}.webp" srcset="${s}s.webp ${sw}w, ${s}.webp ${g[2]}w" sizes="${sizes}" width="${g[2]}" height="${g[3]}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async">`;
};
const mainG = x => x.g.find(g => g[1] == 'c') || x.g[0];
const wide = (R, n, alt, lazy = 1) => `<picture><source media="(max-width:799px)" srcset="${R}img/${n}-m.webp"><img src="${R}img/${n}.webp" width="1800" height="857" alt="${alt}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async"></picture>`;
// buyers' own rating of a piece, when the store has one: id: [stars, count]. Until then a card shows what visitors gave the showroom on Google, and says so
const RATE = {};
const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9L12 2.6Z"/></svg>';
const rate = x => RATE[x.i] ? `<p class="rg">${STAR}<b>${RATE[x.i][0].toFixed(1)}</b><span>${RATE[x.i][1]} تقييمًا</span></p>` : `<p class="rg" title="تقييم معرض حطين من ${PLACE.count} زائرًا على Google">${STAR}<b>${PLACE.rating}</b><span>المعرض على Google</span></p>`;
const TBY = '<svg class="tl4" role="img" aria-label="تابي"><use href="#tby"/></svg>', q4 = p => nf(Math.ceil(p / 4));
const four = x => x.pre ? '<p class="in4"><b>50%</b> الآن والباقي قبل التوصيل</p>' : `<p class="in4">أو 4 × <b>${q4(x.p)}</b> ${TBY}</p>`;
const FREE = d => !['hospitality', 'scents'].includes(d);
const comes = x => `<p class="dv">${x.pre ? 'تصل خلال 4 إلى 7 أشهر' : FREE(x.d) || x.p >= 1500 ? '<mark>توصيل مجاني</mark> في الرياض' : 'خلال <mark>1 إلى 3 أيام</mark> في الرياض'}</p>`;
const heart = x => `<button class="hrt" data-w="${x.i}" aria-pressed="false" aria-label="أضف ${esc(x.n)} إلى المفضلة">${ic.heart}</button>`;
const isNew = new Set([...ALL].filter(x => !x.pre).sort((a, b) => b.i - a.i).slice(0, 16).map(x => x.i));
const flag = x => x.old ? `<em class="fl sale">وفّر ${nf(x.old - x.p)}</em>` : BEST.includes(x.i) ? '<em class="fl best">الأكثر مبيعًا</em>' : x.pre ? '<em class="fl">طلب مسبق</em>' : isNew.has(x.i) ? '<em class="fl">جديد</em>' : '';
const preMsg = x => `مرحبًا، أرغب في طلب مسبق لهذه القطعة:\n${x.n}\nرقم القطعة: ${x.sku || x.i}\nالسعر: ${nf(x.p)} ريال`;
const card = (R, x, H = 'h3') => {
  const g = mainG(x), g2 = x.g.find(q => q != g && q[1] == 'p') || x.g.find(q => q != g), ph = g[1] == 'p';
  return `<article class="pc" data-i="${x.i}" data-k="${x.k}" data-p="${x.p}" data-b="${esc(x.b)}" data-d="${x.d}"${x.old ? ' data-o' : ''}${x.pre ? ' data-pre' : ''}><div class="im"><a href="${R}p/${x.i}/" class="${ph ? 'ph' : 'cu'}" tabindex="-1" aria-hidden="true">${img(R, x, g, '')}${g2 ? img(R, x, g2, '').replace('<img', `<img class="alt ${g2[1] == 'p' ? 'ph' : 'cu'}"`) : ''}</a>${flag(x)}${heart(x)}</div><p class="br">${x.b ? `<bdi>${esc(x.b)}</bdi>` : '&nbsp;'}</p><${H}><a href="${R}p/${x.i}/">${x.n}</a></${H}>${rate(x)}<p class="pp">${price(x.p)}${x.old ? `<s>${nf(x.old)}</s>` : ''}</p>${four(x)}${comes(x)}${x.pre ? `<a class="add" href="${wa(preMsg(x))}" target="_blank" rel="noopener">اطلب مسبقًا</a>` : `<button class="add" data-add="${x.i}">أضف إلى السلة</button>`}</article>`;
};
const ARS = `<button class="ar p" data-ar="-1" aria-label="السابق">${ic.prev}</button><button class="ar n" data-ar="1" aria-label="التالي">${ic.next}</button>`;
const rail = (R, L, label) => `<div class="rw"><div class="rail" tabindex="0" role="group" aria-label="${label}">${L.map(x => card(R, x)).join('')}</div>${ARS}</div>`;
const T8 = (R, d, alt = '') => `<img src="${R}img/${DEPTS[d].pic}-s.webp" width="640" height="640" alt="${alt}" loading="lazy" decoding="async">`;
const nOf = d => { const c = ALL.filter(x => x.d == d).length; return c + (c > 10 ? ' منتجًا' : ' منتجات'); };
const head = (t, more, sub) => `<header class="sh"><div><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${more ? `<a class="mr" href="${more[1]}">${more[0]}</a>` : ''}</header>`;
const shelfPic = (R, id) => img(R, BY[id], mainG(BY[id]), '', { sizes: '160px' });

// ---------- the frame of every page
const pays = ['mada', 'visa', 'mc', 'apple', 'tabby'].map(k => `<span class="pm ${k}">${LOGOS[k]}</span>`).join('');
const nav = (R, cur) => `<nav class="nv" aria-label="أقسام المتجر"><ul>${DK.map(d => { const o = DEPTS[d], ks = Object.entries(o.k); return `<li><a href="${R}${d}/"${cur == d ? ' aria-current="page"' : ''}>${o.n}</a>${ks.length > 1 ? `<div class="mg"><div class="w"><ul>${ks.map(([k, [n, id]]) => `<li><a href="${R}${d}/#${k}"><span class="cu">${shelfPic(R, id)}</span>${n}</a></li>`).join('')}<li class="sc1"><a href="${R}${d}/">${T8(R, d)}<span>كل ${o.n}</span></a></li></ul></div></div>` : ''}</li>`; }).join('')}</ul></nav>`;
const logo = read('logo.svg').replace('<svg', '<svg class="logo" aria-hidden="true"');
const page = ({ R, title, desc, body, cur, cls = '' }) => `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title} | La Maison Dorée</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="noindex"><meta property="og:title" content="${title}"><meta property="og:description" content="${esc(desc)}"><meta name="theme-color" content="#ffffff">
<link rel="icon" href="${R}icon.svg" type="image/svg+xml"><link rel="preload" href="${R}fonts/zain-arabic-400.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${R}fonts/zain-arabic-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}style.css"></head>
<body data-r="${R}" class="${cls}"><a class="skip" href="#m">إلى المحتوى</a>
<div class="tb"><div class="w"><p><mark>توصيل مجاني</mark> للأثاث داخل الرياض</p><p class="dt">4 دفعات مع تابي</p><p class="dt"><a href="${R}showrooms/">معرضان في الرياض</a><a href="https://wa.me/${WA}">واتساب <bdi dir="ltr">${PHONE}</bdi></a></p></div></div>
<header class="hd"><div class="w"><button class="ib mn" data-open="menu" aria-label="القائمة">${ic.menu}</button><a href="${R}" class="lg" aria-label="La Maison Dorée، الصفحة الرئيسية">${logo}</a>
<form class="se" role="search" action="${R}all/"><input type="search" name="q" placeholder="ابحث عن كنبة، طاولة، شمعة" aria-label="ابحث في المتجر" autocomplete="off" data-sq><button aria-label="ابحث">${ic.search}</button><div class="sg" data-sg hidden></div></form>
<div class="ics"><a class="ib" href="${R}wishlist/">${ic.heart}<span>المفضلة</span><b data-wn hidden>0</b></a><button class="ib" data-open="cart" aria-haspopup="dialog">${ic.bag}<span>السلة</span><b data-n hidden>0</b></button></div></div>${nav(R, cur)}</header>
<main id="m">${body}</main>
<section class="sv" aria-label="خدمات المتجر"><div class="w"><a href="${R}shipping/">${ic.truck}<b>توصيل من 1 إلى 3 أيام</b><span>داخل الرياض، والأثاث مجانًا</span></a><a href="${R}returns/">${ic.swap}<b>استبدال خلال 7 أيام</b><span>للقطع غير المستخدمة، وللأثاث قبل تسليمه</span></a><a href="${R}payment/">${ic.card}<b>ادفع كما يناسبك</b><span>مدى وApple Pay و4 دفعات مع تابي</span></a><a href="https://wa.me/${WA}">${ic.chat}<b>اسألنا قبل أن تطلب</b><span>نرد عليك على واتساب</span></a></div></section>
<footer class="ft"><div class="w"><div class="fa">${logo}<p>أثاث وإضاءة وضيافة وعطور من دور عالمية، من معرضنا في الرياض إلى بيتك.</p><p><a href="https://www.instagram.com/lamaisondoree/">إنستغرام</a></p></div>
<details open><summary>الأقسام</summary>${DK.map(d => `<a href="${R}${d}/">${DEPTS[d].n}</a>`).join('')}</details>
<details open><summary>خدمة العملاء</summary>${[['shipping', 'التوصيل والاستلام'], ['returns', 'الاستبدال والإرجاع'], ['payment', 'الدفع والأسعار'], ['faq', 'أسئلة شائعة'], ['terms', 'الشروط والأحكام'], ['privacy', 'سياسة الخصوصية']].map(([k, t]) => `<a href="${R}${k}/">${t}</a>`).join('')}</details>
<details open><summary>تواصل معنا</summary><a href="https://wa.me/${WA}">واتساب</a><a href="tel:+${WA}"><bdi dir="ltr">${PHONE}</bdi></a><a href="mailto:${MAIL}">${MAIL}</a><a href="${R}showrooms/">المعارض ومواقعها</a></details></div>
<div class="fb"><div class="w"><p>© 2026 La Maison Dorée</p><div class="pays">${pays}</div></div></div></footer>
<dialog id="menu" class="dr mnu" aria-label="أقسام المتجر"><header><button class="ib" data-mb hidden aria-label="كل الأقسام">${ic.prev}</button><h2 data-mt tabindex="-1">الأقسام</h2><button class="ib" data-close aria-label="إغلاق">${ic.x}</button></header>
<div class="bd" data-ml><div class="m8">${DK.map(d => { const o = DEPTS[d], in_ = `${T8(R, d)}<b>${o.n}</b><small>${nOf(d)}</small>`; return Object.keys(o.k).length > 1 ? `<button data-m="${d}">${in_}</button>` : `<a href="${R}${d}/">${in_}</a>`; }).join('')}</div>
<nav class="mq" aria-label="روابط سريعة"><a href="${R}#best">${STAR}الأكثر مبيعًا</a><a href="${R}all/">${ic.bag}كل المنتجات</a><a href="${R}wishlist/">${ic.heart}المفضلة</a><a href="${R}showrooms/">${ic.store}معارضنا في الرياض</a><a href="https://wa.me/${WA}">${ic.chat}اسألنا على واتساب</a></nav></div>
${DK.filter(d => Object.keys(DEPTS[d].k).length > 1).map(d => { const o = DEPTS[d]; return `<div class="bd" data-mp="${d}" data-t="${o.n}" hidden><a class="mh" href="${R}${d}/">${T8(R, d)}<span>كل ${o.n}<small>${nOf(d)}</small></span></a><div class="mk">${Object.entries(o.k).map(([k, [n, id]]) => `<a href="${R}${d}/#${k}"><span class="cu">${shelfPic(R, id)}</span>${n}</a>`).join('')}</div></div>`; }).join('')}</dialog>
<dialog id="cart" class="dr" aria-label="سلة المشتريات"><header><h2>السلة</h2><button class="ib" data-close aria-label="إغلاق">${ic.x}</button></header><div class="bd" data-cart></div></dialog>
<dialog id="added" class="pop" aria-labelledby="adt"><div data-added></div></dialog>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">${LOGOS.tabby.replace(/<svg([^>]*)>/, (_, a) => `<symbol id="tby" viewBox="${a.match(/viewBox="([^"]+)"/)[1]}">`).replace('</svg>', '</symbol>')}</svg>
<div class="sr" aria-live="polite" data-live></div>
<script src="${R}data.js" defer></script><script src="${R}app.js" defer></script></body></html>`;
fs.rmSync(OUT + 'p', { recursive: true, force: true });
for (const e of fs.readdirSync(OUT, { withFileTypes: true })) if (e.isDirectory() && !['img', 'fonts'].includes(e.name)) fs.rmSync(OUT + e.name, { recursive: true });
const put = (f, s) => { fs.mkdirSync(OUT + f.replace(/[^/]*$/, ''), { recursive: true }); fs.writeFileSync(OUT + f, s); };

// ---------- home
{
  const R = '', tile = d => { const o = DEPTS[d]; return `<a href="${d}/"><span class="${o.pic ? 'ph' : 'cu'}">${o.pic ? `<img src="img/${o.pic}-s.webp" width="640" height="640" alt="" loading="lazy" decoding="async">` : img(R, BY[1823], BY[1823].g[2] || mainG(BY[1823]), '')}</span><b>${o.n}</b><small>${nOf(d)}</small></a>`; };
  const pin = ([i, x, y, mx, my]) => `<a class="pt" href="p/${i}/" style="--x:${x};--y:${y};--mx:${mx};--my:${my}"><i></i><span>${BY[i].n}<b>${price(BY[i].p)}</b></span></a>`;
  const hero = `<section class="hero" aria-roledescription="عرض شرائح" aria-label="عروض المتجر"><div class="sl" data-sl>${SLIDES.map((s, k) => `<div class="s${DARK.includes(s.sc) ? ' dk' : ''}" id="s${k}" style="--bg:${TONE[s.sc]}"><picture><source media="(max-width:799px)" srcset="img/w-${s.sc}-m.webp"><img src="img/w-${s.sc}.webp" width="2000" height="940" alt="${s.alt}"${k ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async"></picture>${s.pins.map(pin).join('')}<div class="ht"><${k ? 'h2' : 'h1'}>${s.t}</${k ? 'h2' : 'h1'}><p>${s.p}</p><a class="btn" href="${s.go[1]}">${s.go[0]}</a></div></div>`).join('')}</div><div class="dots">${SLIDES.map((s, k) => `<button data-s="${k}" aria-label="${s.t.replace(/<[^>]+>/g, '')}"${k ? '' : ' aria-current="true"'}></button>`).join('')}</div></section>
<a class="bk" href="checkout/" data-bk hidden></a>`;
  const fresh = Object.fromEntries([['living', 'المعيشة'], ['dining', 'الطعام'], ['outdoor', 'الخارجي'], ['lighting', 'الإضاءة']].map(([d, t]) => [d, [t, ALL.filter(x => x.d == d && !x.pre && x.k != 'oextra' && !BEST.includes(x.i)).sort((a, b) => b.i - a.i).filter((x, n, a) => a.slice(0, n).filter(y => y.k == x.k).length < 3).slice(0, 10)]]));
  const tabs = (id, l) => `<div class="tabs" role="tablist">${l.map((t, k) => `<button role="tab" id="${id}t${k}" aria-controls="${id}${k}" aria-selected="${!k}"${k ? ' tabindex="-1"' : ''}>${t}</button>`).join('')}</div>`;
  const banner = (n, alt, t, p, go, href, cls = '') => `<a class="bn ${cls}" href="${href}"><img src="img/${n}.webp" alt="${alt}" loading="lazy" decoding="async"><span><b>${t}</b><small>${p}</small><u>${go}</u></span></a>`;
  const set = (s, k) => { const tot = s.l.reduce((a, [i, q]) => a + BY[i].p * q, 0), [a, b] = s.pic.split('-'), g = live[a].g.find(q => q[0] == b); return `<div class="st" role="tabpanel" id="set${k}" aria-labelledby="sett${k}"${k ? ' hidden' : ''}><figure>${s.sc ? `<img src="img/w-${s.sc}-m.webp" width="1100" height="1240" alt="${s.alt}" loading="lazy" decoding="async">` : img(R, BY[a], g, s.alt, { sizes: '(min-width:1000px) 55vw, 100vw' })}<a class="pin" href="p/${a}/" style="left:${s.pin[0]}%;top:${s.pin[1]}%"><i></i><span>${BY[a].n}<b>${price(BY[a].p)}</b></span></a></figure><div class="sx"><h3>${s.h}</h3><p>أزل ما لا تحتاجه، والمجموع يتغيّر معك.</p><ul>${s.l.map(([i, q]) => `<li><label><input type="checkbox" checked data-si="${i}" data-q="${q}"><span class="th">${img(R, BY[i], mainG(BY[i]), '', { sizes: '90px' })}</span><span class="nm">${q > 1 ? `${q} × ` : ''}${BY[i].n}</span>${price(BY[i].p * q)}</label></li>`).join('')}</ul><p class="tt"><span>المجموع</span><span data-st>${price(tot)}</span></p><button class="btn" data-addset>أضف المجموعة إلى السلة</button></div></div>`; };
  const brands = Object.entries(ALL.reduce((a, x) => (x.b && (a[x.b] = (a[x.b] || 0) + 1), a), {})).sort((a, b) => b[1] - a[1]).slice(0, 12);
  put('index.html', page({
    R, title: 'أثاث وإضاءة وضيافة وعطور في الرياض', cls: 'home', desc: 'كنب وطاولات وجلسات خارجية وإضاءة وعطور من دور عالمية، بأسعار واضحة وتوصيل مجاني للأثاث داخل الرياض.', body: `${hero}
<section class="w sc"><h2 class="ct">تسوّق حسب القسم</h2><div class="dp">${DK.map(tile).join('')}</div></section>
<section class="w sc" id="best">${head('<mark>الأكثر مبيعًا</mark>', ['كل العطور والهدايا', 'scents/'])}${rail(R, BEST.map(i => BY[i]), 'الأكثر مبيعًا')}</section>
<section class="w sc duo">${banner('sc-chairs', 'كرسي زمردي وكرسي عسلي وكرسي عنّابي على منصات', 'كراسٍ لركنك المفضل', 'من كرسي القراءة إلى كرسي المجلس', 'تسوّق الكراسي', 'living/#chair')}${banner('sc-bedroom', 'سرير بظهر داكن وخطوط نحاسية وكومودينو على الجانبين', 'غرفة نوم كاملة', 'أسرّة وكومودينو وإضاءة هادئة', 'تسوّق غرفة النوم', 'bedroom/')}</section>
<section class="w sc" data-tabs>${head('وصل حديثًا', ['كل المنتجات', 'all/'])}${tabs('new', Object.values(fresh).map(x => x[0]))}${Object.values(fresh).map(([t, l], k) => `<div role="tabpanel" id="new${k}" aria-labelledby="newt${k}"${k ? ' hidden' : ''}>${rail(R, l, 'وصل حديثًا، ' + t)}</div>`).join('')}</section>
<section class="full">${wide(R, 'h-outdoor', 'حوش مفتوح تتوسطه نخلة وحولها كراسي استرخاء')}<div class="hc"><h2>من الصالة إلى الحوش</h2><p>جلسات وطاولات من Indian Ocean وSifas، بخامات مقاومة للشمس والماء.</p><a class="btn" href="outdoor/">تسوّق الجلسات الخارجية</a></div></section>
<section class="w sc" id="sets" data-tabs>${head('غرفة كاملة <mark>بطلب واحد</mark>')}${tabs('set', SETS.map(s => s.t))}${SETS.map(set).join('')}</section>
<section class="w sc">${head('كنب للمجلس', ['كل الكنب', 'living/#sofa'])}${rail(R, ALL.filter(x => x.k == 'sofa').slice(0, 10), 'كنب للمجلس')}</section>
<section class="w sc tri">${banner('sc-lighting', 'إضاءة سقف منسوجة ومصابيح مضاءة', 'الإضاءة', 'ثريات ومصابيح وأباجورات', 'تسوّق الإضاءة', 'lighting/')}${banner('sc-rugs', 'سجادتان على الجدار وكرسي فاتح', 'السجاد', 'منسوج للمجلس والمدخل', 'تسوّق السجاد', 'rugs/')}${banner('sc-hospitality', 'ترمسان من الجلد وصينية وورد على منصات خضراء', 'الضيافة', 'ترامس وصوانٍ وتقديم', 'تسوّق الضيافة', 'hospitality/')}</section>
<section class="w sc">${head('سجاد', ['كل السجاد', 'rugs/'])}${rail(R, ALL.filter(x => x.k == 'rug').slice(0, 10), 'سجاد')}</section>
<section class="w sc" data-seen hidden>${head('شاهدتها مؤخرًا')}<div class="rw"><div class="rail" data-sr tabindex="0" role="group" aria-label="شاهدتها مؤخرًا"></div>${ARS}</div></section>
<section class="rv" id="google"><div class="w"><header><h2>زوّار معرضنا على Google</h2><p class="rt"><b>${PLACE.rating}</b><span>من 5، من ${PLACE.count} تقييمًا</span></p><a class="mr" href="${PLACE.url}">اقرأ كل التقييمات</a></header><div class="rl">${['Hessa HM', 'Aroob', 'Maha Sa'].map(n => GOOGLE.find(g => g.n == n)).map(g => `<blockquote><p>${g.t}</p><footer><a href="${esc(g.u)}"><bdi>${g.n}</bdi></a><span>${g.w}</span></footer></blockquote>`).join('')}</div></div></section>
<section class="w sc"><h2 class="ct">علامات نختار منها</h2><div class="bs">${brands.map(([b]) => `<a href="all/?b=${encodeURIComponent(b)}"><bdi>${esc(b)}</bdi></a>`).join('')}</div></section>` }));
}
// ---------- shelves
const crumb = (R, ...l) => `<nav class="cr" aria-label="المسار"><a href="${R}">الرئيسية</a>${l.map(([t, h]) => h ? `<a href="${h}">${t}</a>` : `<span aria-current="page">${t}</span>`).join('')}</nav>`;
const listing = (R, L, { kinds, depts }) => {
  const br = [...new Set(L.map(x => x.b).filter(Boolean))].sort((a, b) => a.localeCompare(b)), bands = [[0, 1000, 'أقل من 1,000'], [1000, 3000, '1,000 إلى 3,000'], [3000, 7000, '3,000 إلى 7,000'], [7000, 15000, '7,000 إلى 15,000'], [15000, 1e9, 'أكثر من 15,000']].filter(([a, b]) => L.some(x => x.p >= a && x.p < b));
  const box = (n, v, t, c) => `<label><input type="checkbox" name="${n}" value="${esc(v)}">${t}<small>${c}</small></label>`;
  return `<div class="ls"><aside class="fi" data-fi><header><h2>تصفية</h2><button class="ib" data-fx aria-label="إغلاق التصفية">${ic.x}</button></header>
${depts ? `<details open><summary>القسم</summary>${DK.map(d => box('d', d, DEPTS[d].n, L.filter(x => x.d == d).length)).join('')}</details>` : ''}<details open><summary>السعر بالريال</summary>${bands.map(([a, b, t]) => box('p', a + '-' + b, t, L.filter(x => x.p >= a && x.p < b).length)).join('')}</details>
<details open><summary>العلامة</summary>${br.map(b => box('b', b, `<bdi>${esc(b)}</bdi>`, L.filter(x => x.b == b).length)).join('')}</details><details open><summary>التوفّر</summary>${box('a', 'in', 'متوفر الآن', L.filter(x => !x.pre).length)}${L.some(x => x.old) ? box('a', 'sale', 'عليه تخفيض', L.filter(x => x.old).length) : ''}</details><button class="btn" data-fx>اعرض <span data-ct></span></button></aside>
<div class="lm"><div class="tl"><p aria-live="polite"><span data-ct>${L.length} منتجًا</span></p><button class="ft2" data-fo>${ic.filter}تصفية</button><label class="so"><span>الترتيب</span><select data-sort><option value="">المقترح</option><option value="n">الأحدث</option><option value="1">السعر من الأقل</option><option value="-1">السعر من الأعلى</option></select></label></div><div class="ch" data-ch hidden></div>
<div class="grid" data-grid>${L.map(x => card(R, x, 'h2')).join('')}</div><div class="em" data-em hidden><p>لا يوجد منتج بهذه الاختيارات.</p><button class="btn gh" data-cl>امسح التصفية</button></div><button class="btn gh more" data-more>اعرض المزيد</button></div></div>`;
};
for (const d of DK) {
  const R = '../', o = DEPTS[d], L = ALL.filter(x => x.d == d), ks = Object.entries(o.k);
  // the first screen mixes the shelves, one piece from each in turn
  const q = ks.map(([k]) => L.filter(x => x.k == k)), mix = []; while (mix.length < L.length) q.forEach(a => a.length && mix.push(a.shift()));
  put(d + '/index.html', page({ R, cur: d, title: o.n, desc: o.d, body: `<div class="w">${crumb(R, [o.n])}<header class="ph1 pb${DARK.includes(d) ? ' dk' : ''}" style="--bg:${TONE[d]}"><div><h1>${o.n}</h1><p>${o.d}</p></div><img src="${R}img/sc-${d}.webp" width="1000" height="1127" alt=""></header>${ks.length > 1 ? `<div class="kn" role="group" aria-label="أنواع ${o.n}"><button data-k="" aria-pressed="true">${o.pic ? `<span class="ph"><img src="${R}img/${o.pic}-s.webp" width="640" height="640" alt=""></span>` : `<span class="cu">${shelfPic(R, 1823)}</span>`}الكل</button>${ks.map(([k, [n, id]], z) => { const y = z ? id : (L.filter(x => x.k == k)[1] || BY[id]).i; return `<button data-k="${k}" aria-pressed="false"><span class="cu">${shelfPic(R, y)}</span>${n}</button>`; }).join('')}</div>` : ''}${listing(R, mix, {})}</div>` }));
}
put('all/index.html', page({ R: '../', title: 'كل المنتجات', desc: 'كل منتجات المتجر في صفحة واحدة.', body: `<div class="w">${crumb('../', ['كل المنتجات'])}<header class="ph1"><h1 data-qt>كل المنتجات</h1></header>${listing('../', ALL, { depts: 1 })}</div>` }));
put('wishlist/index.html', page({ R: '../', title: 'المفضلة', desc: 'القطع التي حفظتها.', body: `<div class="w">${crumb('../', ['المفضلة'])}<header class="ph1"><h1>المفضلة</h1></header><div class="grid" data-wl></div><div class="em" data-we hidden><p>لم تحفظ أي قطعة بعد. اضغط القلب على أي منتج لتجده هنا.</p><a class="btn" href="../all/">تصفّح المنتجات</a></div></div>` }));

// ---------- product
const SETOF = i => SETS.find(s => s.l.some(([j]) => j == i));
const PAIR = { sofa: ['coffee', 'chair', 'rug', 'side'], chair: ['side', 'lamp', 'rug', 'pouf'], coffee: ['sofa', 'rug', 'side', 'tray'], side: ['chair', 'lamp', 'sofa', 'vase'], console: ['lamp', 'vase', 'flower', 'scent'], pouf: ['chair', 'side', 'rug', 'coffee'], dtable: ['dchair', 'ceiling', 'serve', 'rug'], dchair: ['dtable', 'ceiling', 'serve', 'rug'], bar: ['serve', 'ceiling', 'cup', 'tray'], serve: ['cup', 'tray', 'flask', 'dtable'], bed: ['night', 'bench', 'lamp', 'rug'], night: ['lamp', 'bed', 'scent', 'dresser'], dresser: ['lamp', 'bed', 'pouf', 'scent'], bench: ['bed', 'night', 'rug', 'lamp'], osofa: ['ochair', 'otable', 'shade', 'oextra'], ochair: ['osofa', 'otable', 'oextra', 'shade'], lounger: ['shade', 'otable', 'oextra', 'ochair'], otable: ['osofa', 'ochair', 'oextra', 'lamp'], shade: ['lounger', 'ochair', 'oextra', 'otable'], oextra: ['osofa', 'ochair', 'otable', 'shade'], ceiling: ['dtable', 'lamp', 'sofa', 'rug'], lamp: ['side', 'console', 'night', 'scent'], rug: ['sofa', 'coffee', 'chair', 'side'], flask: ['tray', 'cup', 'serve', 'flower'], tray: ['flask', 'cup', 'candle', 'coffee'], cup: ['tray', 'flask', 'serve', 'flower'], flower: ['vase', 'console', 'candle', 'tray'], vase: ['flower', 'console', 'candle', 'side'], scent: ['candle', 'gift', 'tray', 'vase'], candle: ['scent', 'gift', 'tray', 'vase'], gift: ['candle', 'scent', 'tray', 'flower'] };
const goods = d => ['hospitality', 'scents'].includes(d);
// what goes with each piece: its own set first, then one piece from each shelf that belongs beside it
const PAIRS = Object.fromEntries(ALL.map((x, n) => { const s = SETOF(x.i), pair = s ? s.l.map(([j]) => BY[j]).filter(y => y != x) : []; for (const k of PAIR[x.k]) { const l = ALL.filter(y => y.k == k && !y.pre && !pair.includes(y)); if (pair.length < 4 && l.length) pair.push(l[n % Math.min(4, l.length)]); } return [x.i, pair.slice(0, 4)]; }));
for (const x of ALL) {
  const R = '../../', o = DEPTS[x.d], one = x.g.length < 2, s = SETOF(x.i), n = ALL.indexOf(x);
  const pair = PAIRS[x.i];
  const sim = ALL.filter(y => y.k == x.k && y != x).sort((a, b) => Math.abs(a.p - x.p) - Math.abs(b.p - x.p)).slice(0, 8);
  const facts = [['المقاس', x.size], ['الخامة', x.mat], ['العلامة', x.b && `<bdi>${esc(x.b)}</bdi>`], ['رقم المنتج', x.sku && `<bdi>${x.sku}</bdi>`]].filter(f => f[1]);
  const ask = wa(x.pre ? preMsg(x) : `مرحبًا، لدي سؤال عن هذه القطعة:\n${x.n}\nرقم القطعة: ${x.sku || x.i}`);
  put(`p/${x.i}/index.html`, page({
    R, cur: x.d, cls: 'prod', title: x.n, desc: x.l || `${x.n}${x.b ? ' من ' + x.b : ''}، ${nf(x.p)} ريال شامل الضريبة.`, body: `<div class="w">${crumb(R, [o.n, `${R}${x.d}/`], ...(Object.keys(o.k).length > 1 ? [[kn(x.k), `${R}${x.d}/#${x.k}`]] : []), [x.n])}
<div class="pd"><div class="ga${one ? ' one' : ''}">${one ? '' : `<div class="tn">${x.g.map((g, k) => `<button data-g="${k}" aria-label="صورة ${k + 1}"${k ? '' : ' aria-current="true"'}>${img(R, x, g, '', { sizes: '90px' })}</button>`).join('')}</div>`}<div class="gm" data-gm tabindex="0" role="group" aria-label="صور المنتج">${x.g.map((g, k) => `<figure class="${g[1] == 'p' ? 'ph' : 'cu'}">${img(R, x, g, k ? `${x.n}، صورة ${k + 1}` : x.n, { lazy: k, sizes: '(min-width:1000px) 50vw, 100vw' })}</figure>`).join('')}</div>${flag(x)}</div>
<div class="bx">${x.b ? `<a class="br" href="${R}all/?b=${encodeURIComponent(x.b)}"><bdi>${esc(x.b)}</bdi></a>` : ''}<h1>${x.n}</h1><a class="rgl" href="${R}#google">${rate(x)}</a><p class="bp">${price(x.p)}${x.old ? `<s>${nf(x.old)}</s><em>وفّر ${nf(x.old - x.p)} ريال</em>` : ''}<small>شامل الضريبة</small></p>
${x.pre ? `<p class="av pre">طلب مسبق: تصل خلال 4 إلى 7 أشهر</p><a class="btn" href="${ask}" target="_blank" rel="noopener">اطلب مسبقًا على واتساب</a><p class="fine">تدفع 50% عند التأكيد و50% قبل التوصيل، ولا يُلغى الطلب بعد إصداره.</p>` : `<p class="av">${x.mx == 1 ? 'متوفر، <mark>بقيت قطعة واحدة</mark>' : x.mx <= 3 ? `متوفر، <mark>بقي ${x.mx} قطع</mark>` : 'متوفر الآن'}</p>
<div class="by"><div class="qt"><button data-qm aria-label="أنقص الكمية">−</button><output data-qv>1</output><button data-qp data-max="${x.mx}" aria-label="زد الكمية">+</button></div><button class="btn" data-add="${x.i}" data-qty>أضف إلى السلة</button>${heart(x)}</div><button class="btn gh" data-now="${x.i}">اشترِ الآن</button>
<div class="tby"><p>${TBY}<span>4 دفعات، كل دفعة <b>${q4(x.p)} ريال</b></span></p><ol>${['اليوم', 'بعد شهر', 'بعد شهرين', 'بعد 3 أشهر'].map(t => `<li>${t}</li>`).join('')}</ol><small>الموافقة من تابي عند الدفع.</small></div>`}
<ul class="ps"><li>${ic.truck}<span>${goods(x.d) ? '<b>داخل الرياض خلال <mark>1 إلى 3 أيام</mark></b>مجاني للطلبات من 1,500 ريال' : `<b><mark>توصيل مجاني</mark> داخل الرياض</b>${x.pre ? 'عند وصول القطعة' : 'خلال 1 إلى 3 أيام'}`}</span></li><li>${ic.store}<span><b>شاهدها في المعرض</b>حي حطين، الرياض. <a href="${ask}" target="_blank" rel="noopener">اسألنا قبل الزيارة</a></span></li></ul>
${x.note ? `<p class="nt">${x.note}</p>` : ''}<details open><summary>التفاصيل والمقاسات</summary>${x.l ? `<p>${x.l}</p>` : ''}<dl>${facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl></details>
<details><summary>التوصيل</summary><p>داخل الرياض من 1 إلى 3 أيام، وبقية المملكة من 1 إلى 4 أيام عمل. ${goods(x.d) ? 'مجاني للطلبات من 1,500 ريال، و35 ريال للطلبات الأقل.' : 'توصيل الأثاث داخل الرياض مجاني، وخارجها نرسل لك التكلفة لتوافق عليها أولًا.'}</p></details>
<details><summary>الاستبدال والإرجاع</summary><p>${x.d == 'scents' && x.i != 3662 ? 'لا تُستبدل العطور والشموع ولا تُسترجع بعد فتحها.' : goods(x.d) ? 'الاستبدال خلال 7 أيام والإرجاع خلال 3 أيام، والقطعة غير مستخدمة وفي تغليفها الأصلي.' : 'يُستبدل الأثاث أو يُرجع قبل تسليمه، فافحصه عند وصوله.'} إن وصلت القطعة متضررة فأبلغنا خلال 48 ساعة.</p></details></div></div></div>
<section class="w sc">${head(s ? `من مجموعة «${s.t}»` : 'أكملها بهذه القطع')}<div class="grid g4">${pair.slice(0, 4).map(y => card(R, y)).join('')}</div></section>
${sim.length > 2 ? `<section class="w sc">${head('قطع مشابهة', ['كل ' + kn(x.k), `${R}${x.d}/#${x.k}`])}${rail(R, sim, 'قطع مشابهة')}</section>` : ''}
<section class="w sc" data-seen hidden>${head('شاهدتها مؤخرًا')}<div class="rw"><div class="rail" data-sr tabindex="0" role="group" aria-label="شاهدتها مؤخرًا"></div>${ARS}</div></section>
${x.pre ? '' : `<div class="sb" data-sb><div><b>${x.n}</b>${price(x.p)} <small>أو 4 × ${q4(x.p)}</small></div><button class="btn" data-add="${x.i}" data-qty>أضف إلى السلة</button></div>`}` }));
}

// ---------- checkout
const CITY = ['الرياض', 'جدة', 'مكة المكرمة', 'المدينة المنورة', 'الدمام', 'الخبر', 'الظهران', 'الأحساء', 'الطائف', 'بريدة', 'عنيزة', 'حائل', 'تبوك', 'أبها', 'خميس مشيط', 'جازان', 'نجران', 'ينبع', 'مدينة أخرى'];
const fld = (n, t, x = '', w = '') => `<div class="fd ${w}"><label for="${n}">${t}</label><input id="${n}" name="${n}" ${x}><p class="er" id="${n}e" hidden></p></div>`;
put('checkout/index.html', page({ R: '../', title: 'إتمام الطلب', cls: 'chk', desc: 'بياناتك والتوصيل والدفع في صفحة واحدة.', body: `<div class="w"><header class="ph1"><h1>إتمام الطلب</h1></header><div class="em" data-ce hidden><p>سلتك فارغة. اختر قطعة لتكمل الطلب.</p><a class="btn" href="../all/">تصفّح المنتجات</a></div>
<form class="co" data-co novalidate><div class="cf"><fieldset><legend>بياناتك</legend><div class="f2">${fld('name', 'الاسم', 'autocomplete="name" required')}${fld('tel', 'رقم الجوال', 'type="tel" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="05XXXXXXXX" required')}</div></fieldset>
<fieldset><legend>الاستلام</legend><div class="op"><label><input type="radio" name="how" value="ship" checked><span><b>توصيل إلى البيت</b><small>الرياض 1 إلى 3 أيام، وبقية المملكة 1 إلى 4 أيام عمل</small></span></label><label><input type="radio" name="how" value="pick"><span><b>استلام من معرض حطين</b><small>جاهز خلال 1 إلى 3 أيام عمل، مجانًا</small></span></label></div>
<div class="f2" data-ad><div class="fd"><label for="city">المدينة</label><select id="city" name="city" autocomplete="address-level2">${CITY.map(c => `<option>${c}</option>`).join('')}</select></div>${fld('area', 'الحي', 'required autocomplete="address-level3"')}${fld('street', 'الشارع ورقم المبنى', 'required autocomplete="street-address"', 'fw')}</div></fieldset>
<fieldset><legend>الدفع</legend><div class="op pay"><label><input type="radio" name="pay" value="Apple Pay" checked><span><b>Apple Pay</b></span><i>${LOGOS.apple}</i></label><label><input type="radio" name="pay" value="بطاقة"><span><b>بطاقة بنكية</b></span><i>${LOGOS.mada}${LOGOS.visa}${LOGOS.mc}</i></label><label><input type="radio" name="pay" value="تابي"><span><b>4 دفعات مع تابي</b><small data-tb></small></span><i>${LOGOS.tabby}</i></label></div></fieldset>
<fieldset><legend>ملاحظة للطلب</legend><div class="fd"><label for="note">أي شيء نحتاج أن نعرفه عن التوصيل (اختياري)</label><textarea id="note" name="note" rows="3"></textarea></div></fieldset></div>
<aside class="cs"><h2>طلبك</h2><div data-cl2></div><dl data-ct2></dl><button class="btn" data-ok>أكّد الطلب</button><p class="fine">بالتأكيد أنت توافق على <a href="../terms/">الشروط</a> و<a href="../returns/">سياسة الإرجاع</a>.</p></aside></form>
<div class="dn" data-dn hidden tabindex="-1"><h2>طلبك جاهز للإرسال</h2><p>هذه نسخة معاينة من المتجر: لم يُخصم أي مبلغ ولم يُسجَّل الطلب بعد. أرسله على واتساب ليكمله معك الفريق.</p><a class="btn" data-dw target="_blank" rel="noopener">أرسل الطلب على واتساب</a><a class="btn gh" href="../">عد إلى المتجر</a></div></div>` }));

// ---------- information
const para = p => Array.isArray(p) ? `<ul>${p.map(l => `<li>${l}</li>`).join('')}</ul>` : `<p>${p}</p>`;
for (const [k, o] of Object.entries(INFO)) if (k != 'about') put(k + '/index.html', page({ R: '../', title: o.t, desc: o.d, body: `<div class="w info">${crumb('../', [o.t])}<header class="ph1"><h1>${o.t}</h1><p>${o.d}</p></header>${o.sum ? `<div class="sm">${o.sum.map(([, a, b]) => `<p><b>${a}</b>${b}</p>`).join('')}</div>` : ''}${o.s.map(([h, ...l]) => `<section><h2>${h}</h2>${l.map(para).join('')}</section>`).join('')}</div>`.replace(/%R%/g, '../').replace(/ صور الجلسات على الشرفة[^.]*\./, '') }));
const qs = [...new Set(FAQ.map(f => f[0]))];
put('faq/index.html', page({ R: '../', title: 'أسئلة شائعة', desc: 'الطلب والتوصيل والدفع والاستبدال.', body: `<div class="w info">${crumb('../', ['أسئلة شائعة'])}<header class="ph1"><h1>أسئلة شائعة</h1></header>${qs.map(t => `<section><h2>${t}</h2>${FAQ.filter(f => f[0] == t).map(([, q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`).join('')}<p class="hp">لم تجد إجابتك؟ <a href="https://wa.me/${WA}">اسألنا على واتساب</a>.</p></div>` }));
put('showrooms/index.html', page({ R: '../', title: 'المعارض', desc: 'معرضان في الرياض: حطين وصحارى مول.', body: `<div class="w info">${crumb('../', ['المعارض'])}<header class="ph1"><h1>المعارض</h1><p>شاهد القطعة والمس خامتها قبل أن تطلب. راسلنا قبل الزيارة لنتأكد أنها معروضة.</p></header><div class="sr2"><section><h2>معرض حطين</h2><p>${PLACE.address}، الدائري الشمالي الفرعي</p><p><a href="tel:+966114790007"><bdi dir="ltr">${PLACE.phone}</bdi></a></p><p>${PLACE.rating} من 5 على Google، من ${PLACE.count} تقييمًا</p><a class="btn" href="${esc(PLACE.dir)}">افتح الاتجاهات</a></section><section><h2>معرض صحارى مول</h2><p>${MALL.name}، الرياض</p><p><a href="https://wa.me/${WA}">واتساب <bdi dir="ltr">${PHONE}</bdi></a></p><a class="btn" href="${MALL.url}">افتح الاتجاهات</a></section></div></div>` }));

// ---------- data for the scripts: name, price, picture, stock, number, brand, department, shelf, before price, pre-order, photo
put('data.js', 'window.LMD=' + JSON.stringify(Object.fromEntries(ALL.map(x => { const g = mainG(x); return [x.i, [x.n, x.p, `${x.i}-${g[0]}s`, x.mx, x.sku || x.i, x.b, x.d, x.k, x.old, +x.pre, +(g[1] == 'p')]]; }))) + ';window.LMDD=' + JSON.stringify(Object.fromEntries(DK.map(d => [d, [DEPTS[d].n, Object.fromEntries(Object.entries(DEPTS[d].k).map(([k, [n]]) => [k, n]))]]))) + `;window.LMDP=${JSON.stringify(Object.fromEntries(Object.entries(PAIRS).map(([i, l]) => [i, l.filter(y => !y.pre).map(y => +y.i)])))};window.LMDS=${JSON.stringify(SETS.map(s => [s.t, s.l.map(l => l[0])]))};window.LMDX=${JSON.stringify([PLACE.rating, RATE])}`);
for (const f of ['style.css', 'app.js']) fs.copyFileSync(D + f, OUT + f);
// pictures no page uses are left out
const used = new Set(); const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => e.isDirectory() ? walk(d + e.name + '/') : e.name.endsWith('.html') && [...fs.readFileSync(d + e.name, 'utf8').matchAll(/img\/([\w-]+\.webp)/g)].forEach(m => used.add(m[1])));
walk(OUT); ALL.forEach(x => used.add(`${x.i}-${mainG(x)[0]}s.webp`));
const have = new Set(fs.readdirSync(OUT + 'img')); const miss = [...used].filter(f => !have.has(f)); if (miss.length) console.log('missing', miss);
let n = 0; if (process.argv.includes('--prune')) for (const f of have) if (!used.has(f)) { fs.unlinkSync(OUT + 'img/' + f); n++; }
console.log(ALL.length, 'products,', used.size, 'pictures,', n, 'removed');
