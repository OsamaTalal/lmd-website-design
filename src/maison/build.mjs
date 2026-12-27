// node src/maison/build.mjs  ->  maison/
import fs from 'node:fs';
import { WA, PHONE, HOURS, KINDS, P, SIZE, SEATS, MAJLIS } from './data.mjs';
const D = new URL('.', import.meta.url).pathname, OUT = D + '../../maison/';
const live = JSON.parse(fs.readFileSync(D + 'live.json')), cat = Object.fromEntries(JSON.parse(fs.readFileSync(D + '../lp/catalog.json')).items.map(x => [x.i, x]));
const logo = fs.readFileSync(D + 'logo.svg', 'utf8').replace('<svg', '<svg class="logo" aria-hidden="true"');
// number keys lose their order in an object, so the order of the pieces is read from the file
const ORDER = [...fs.readFileSync(D + 'data.mjs', 'utf8').matchAll(/^  (\d+): \['/gm)].map(m => m[1]);
const BR = { 3362: 'La Maison Dorée' };
const it = Object.fromEntries(Object.entries(P).map(([i, [h, k, n, l, note]]) => {
  const v = live[i], c = cat[i] || { f: {} };
  return [i, { i, h, k, n, l, note, p: +v.pr[0].replace(/,/g, ''), mx: +v.mx || 1, g: v.g, b: BR[i] || c.b, sku: c.k, size: i in SIZE ? SIZE[i] : c.f.size, mat: c.f.mat?.join('، '), kg: /كجم/.test(c.f.vol || '') ? c.f.vol : null }];
}));
const nf = p => p.toLocaleString('en-US', { minimumFractionDigits: p % 1 ? 2 : 0 });
const price = p => `<span class="pr" aria-label="${nf(p)} ريال"><bdi aria-hidden="true">${nf(p)}</bdi><i aria-hidden="true">&#x20C1;</i></span>`;
const src = (R, i, g, s = '') => `${R}img/${i}-${g[0]}${s}.webp`;
const img = (R, i, g, alt, { sizes = '50vw', lazy = 1, cls = '', pos = '' } = {}) => {
  const sw = g[1] == 'p' ? Math.min(640, g[2]) : Math.min(460, Math.round(g[2] * 460 / Math.max(g[2], g[3])));
  return `<img src="${src(R, i, g)}" srcset="${src(R, i, g, 's')} ${sw}w, ${src(R, i, g)} ${g[2]}w" sizes="${sizes}" width="${g[2]}" height="${g[3]}" alt="${alt}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async"${cls ? ` class="${cls}"` : ''}${pos ? ` style="object-position:${pos}"` : ''}>`;
};
const byKey = (R, key, alt, o) => { const [i, k] = key.split('-'); return img(R, i, live[i].g.find(g => g[0] == k), alt, o); };
const HK = Object.keys(HOURS), ALL = HK.flatMap(h => ORDER.map(i => it[i]).filter(x => x.h == h)), hrs = h => ALL.filter(x => x.h == h);
const add = (x, t = 'أضف') => `<button class="add" data-add="${x.i}" aria-label="أضف ${x.n} إلى الحقيبة">${t}</button>`;
// a piece: the picture stands on the page itself, no box around it
const piece = (R, x, o = {}) => {
  const g = x.g[0], ph = x.g.find(q => q[1] == 'p' && q !== g);
  return `<article class="pc${g[1] == 'p' ? ' ph' : ''}${o.cls ? ' ' + o.cls : ''}" data-k="${x.k}" data-p="${x.p}"><a href="${R}p/${x.i}/" class="pi">${img(R, x.i, g, x.n, { sizes: o.sizes || '(min-width:900px) 24vw, 46vw' })}${ph && !o.plain ? img(R, x.i, ph, '', { cls: 'in', sizes: o.sizes || '(min-width:900px) 24vw, 46vw' }) : ''}</a><div class="pt"><h3><a href="${R}p/${x.i}/">${x.n}</a></h3><p>${price(x.p)}${add(x)}</p></div></article>`;
};
const pin = (R, id, x, y) => `<a class="pin" href="${R}p/${id}/" style="left:${x}%;top:${y}%"><i></i><span>${it[id].n}<b>${price(it[id].p)}</b></span></a>`;
const day = (R, home, cur) => `<nav class="day" aria-label="ساعات البيت"><i class="dot" aria-hidden="true"></i>${HK.map(h => `<a href="${home ? '#' + h : R + h + '/'}" data-to="${h}"${cur == h ? ' aria-current="page"' : ''}>${HOURS[h].n}</a>`).join('')}</nav>`;
const page = ({ R, h, title, desc, body, home, cls = '', pre = '' }) => `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title><meta name="description" content="${desc}"><meta name="robots" content="noindex"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">
<link rel="icon" href="${R}icon.svg" type="image/svg+xml"><link rel="preload" href="${R}fonts/markazi-arabic.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${R}fonts/zain-arabic-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}style.css">${pre}</head>
<body data-h="${h}" data-r="${R}" class="${cls}"><a class="skip" href="#m">إلى المحتوى</a>
<header class="hd"><a href="${R}" class="lg" aria-label="La Maison Dorée، الصفحة الرئيسية">${logo}</a><button class="mb" data-open="menu" aria-haspopup="dialog">القائمة</button>${day(R, home, cls == 'hour' ? h : '')}<button class="bb" data-open="bag" aria-haspopup="dialog">الحقيبة <b data-n>0</b></button></header>
<main id="m">${body}</main>
<footer class="ft"><div class="fg"><div><h2>المعرض</h2><p>حي حطين، الدائري الشمالي الفرعي، الرياض</p><p><a href="https://goo.gl/maps/gEGLuHJuoTV7WEYz9">افتح الموقع على الخريطة</a></p></div><div><h2>تواصل</h2><p><a href="https://wa.me/${WA}">واتساب</a></p><p><a href="tel:+${WA}"><bdi dir="ltr">${PHONE}</bdi></a></p><p><a href="mailto:customercare@lamaisondoree.com">customercare@lamaisondoree.com</a></p></div><div><h2>البيت</h2>${HK.map(k => `<p><a href="${R}${k}/">${HOURS[k].room}</a></p>`).join('')}<p><a href="${R}all/">كل القطع</a></p></div></div>
<div class="fw" aria-hidden="true"><i class="fs"></i><span lang="fr" dir="ltr">La Maison Dorée</span></div></footer>
<dialog id="menu" class="menu" aria-label="القائمة"><button class="x" data-close>إغلاق</button><ul>${HK.map(k => `<li><a href="${R}${k}/"><b>${HOURS[k].room}</b><span>${HOURS[k].n}</span></a></li>`).join('')}<li><a href="${R}all/"><b>كل القطع</b><span>${Object.keys(it).length} قطعة</span></a></li></ul></dialog>
<dialog id="bag" class="bag" aria-label="الحقيبة"><button class="x" data-close>إغلاق</button><div data-bag></div></dialog>
<div class="sr" aria-live="polite" data-live></div>
<script src="${R}data.js" defer></script><script src="${R}app.js" defer></script></body></html>`;
const put = (f, s) => { fs.mkdirSync(OUT + f.replace(/[^/]*$/, ''), { recursive: true }); fs.writeFileSync(OUT + f, s); };

// ---------- home
{
  const R = '', H = HOURS, x = id => it[id];
  const hero = `<section class="hero" aria-label="البيت على مدار اليوم"><div class="hp">${HK.map((h, k) => `<figure data-hh="${h}">${byKey(R, H[h].main[0], H[h].main[1], { lazy: 1, sizes: '(min-width:900px) 42vw, 100vw', pos: H[h].main[2] }).replace('src=', 'data-src=').replace('srcset=', 'data-srcset=').replace(' loading="lazy"', '')}</figure>`).join('')}</div>
<div class="hs" aria-hidden="true">${HK.map(h => `<figure data-hh="${h}">${byKey(R, H[h].small[0], '', { sizes: '20vw', pos: H[h].small[2] || '' }).replace('src=', 'data-src=').replace('srcset=', 'data-srcset=').replace(' loading="lazy"', '')}</figure>`).join('')}</div>
<svg class="arc" aria-hidden="true"><defs><clipPath id="cp"><rect/></clipPath></defs><path class="a1"/><path class="a2" clip-path="url(#cp)"/></svg>
<button class="sun" role="slider" aria-label="حرّك الشمس لتغيير ساعة البيت" aria-valuemin="0" aria-valuemax="4" aria-valuenow="0"><i></i></button>
<div class="ht"><h1>لا ميزون دوريه، بيتٌ يتبع الضوء</h1>${HK.map(h => `<div class="hw" data-hh="${h}"><p class="w">${H[h].n}</p><p class="tm"><bdi>${H[h].t}</bdi> ${H[h].ap}</p><p class="ln">${H[h].line}</p><a class="btn" href="${h}/">${H[h].go}</a></div>`).join('')}<p class="hint">اسحب الشمس لتغيّر ساعة البيت</p></div></section>`;
  const head = (h, extra = '') => `<header class="ch"><h2>${H[h].n}</h2><div><p class="ln">${H[h].line}</p><p>${H[h].d}</p>${extra}<a class="lk" href="${h}/">كل قطع ${H[h].room}</a></div></header>`;
  const morning = `<section class="cp morning" id="morning" data-sec="morning">${head('morning')}
<div class="m1"><a class="shot" href="p/6671/">${byKey(R, '6671-2', 'كرسي بذراعين من الخشب بجانب مصباح في غرفة مضيئة', { sizes: '(min-width:900px) 34vw, 100vw', pos: '50% 88%' })}<span>${x(6671).n} ${price(x(6671).p)}</span></a><a class="shot s2" href="p/6754/">${byKey(R, '6754-0', 'طاولة قهوة روطان عليها إبريق وكؤوس', { sizes: '(min-width:900px) 58vw, 74vw' })}<span>${x(6754).n} ${price(x(6754).p)}</span></a></div>
<div class="shelf"><h3 class="sh">خمسة ترامس من الجلد، وقهوة واحدة</h3><div class="row">${[2214, 4014, 3794, 4017, 3778].map(i => piece(R, x(i), { plain: 1, sizes: '(min-width:900px) 17vw, 42vw' })).join('')}</div></div></section>`;
  const plan = s => {
    const c = (cx, cy, r) => `<g transform="translate(${cx} ${cy}) rotate(${r})"><rect x="-24" y="-24" width="48" height="46" rx="14"/><path d="M-24 -10V-16a10 10 0 0 1 10-10H14a10 10 0 0 1 10 10V-10"/></g>`;
    let o = '';
    if (s.round) { const r = s.round / 2; for (let k = 0; k < s.n; k++) { const a = k * 360 / s.n + 45, q = a * Math.PI / 180; o += c(Math.cos(q) * (r + 18), Math.sin(q) * (r + 18), a + 90); } o += `<circle r="${r}" class="tb"/>`; }
    else { const w = s.w / 2, d = s.d / 2; for (let k = 0; k < s.side; k++) { const px = -w + s.w * (k + .5) / s.side; o += c(px, -d - 16, 0) + c(px, d + 16, 180); } o += c(-w - 16, 0, -90) + c(w + 16, 0, 90) + `<rect x="${-w}" y="${-d}" width="${s.w}" height="${s.d}" rx="${s.n == 6 ? 3 : d * .7}" class="tb"/>`; }
    return `<svg viewBox="-205 -125 410 250" role="img" aria-label="مخطط من الأعلى لطاولة ${s.n} أشخاص">${o}</svg>`;
  };
  const noon = `<section class="cp noon" id="noon" data-sec="noon">${head('noon')}
<div class="seat"><div class="q"><h3 id="sq">كم شخصًا على السفرة؟</h3><div class="seg" role="radiogroup" aria-labelledby="sq">${SEATS.map((s, k) => `<button role="radio" aria-checked="${k == 1}" tabindex="${k == 1 ? 0 : -1}" data-seat="${k}">${s.n}</button>`).join('')}</div></div>
${SEATS.map((s, k) => { const t = x(s.table), c = x(s.chair); return `<div class="so" data-so="${k}"${k == 1 ? '' : ' hidden'}><div class="pl">${plan(s)}<p>${t.size}</p></div><a class="tp" href="p/${t.i}/">${img(R, t.i, t.g.find(g => g[1] == 'p') || t.g[0], t.n, { sizes: '(min-width:900px) 34vw, 92vw', cls: t.g.find(g => g[1] == 'p') ? 'pho' : 'cut' })}</a><div class="sl"><p><a href="p/${t.i}/">${t.n}</a>${price(t.p)}</p><p><a href="p/${c.i}/">${s.n} × ${c.n}</a>${price(c.p * s.n)}</p><p class="tt"><span>السفرة كاملة</span>${price(t.p + c.p * s.n)}</p><button class="btn" data-set="${t.i}:1,${c.i}:${s.n}">أضف السفرة كاملة</button><p class="fine">نؤكد لك توفّر عدد الكراسي على واتساب قبل الدفع.</p></div></div>`; }).join('')}</div>
<div class="row four">${[4529, 4359, 6761, 4207].map(i => piece(R, x(i), { plain: 1 })).join('')}</div></section>`;
  const asr = `<section class="cp asr" id="asr" data-sec="asr"><figure class="pano">${byKey(R, '4919-1', 'حوش مفتوح تتوسطه نخلة وحولها كراسي استرخاء', { sizes: '100vw' })}${pin(R, 4919, 28, 64)}</figure>${head('asr')}
<div class="strip" tabindex="0" aria-label="قطع الحوش، مرّر أفقيًا">${[92, 114, 128, 3800, 6652, 1508, 6678].map(i => piece(R, x(i), { plain: 1, sizes: '(min-width:900px) 26vw, 62vw' })).join('')}</div>
<div class="duo"><a class="shot" href="p/4920/">${byKey(R, '4920-1', 'سرير خارجي بستائر أمام البحر', { sizes: '(min-width:900px) 60vw, 100vw' })}<span>${x(4920).n} ${price(x(4920).p)}</span></a><a class="shot" href="p/3801/">${byKey(R, '3801-2', 'مظلة وكرسي استرخاء بجانب المسبح', { sizes: '(min-width:900px) 34vw, 100vw' })}<span>${x(3801).n} ${price(x(3801).p)}</span></a></div></section>`;
  const maghrib = `<section class="cp maghrib" id="maghrib" data-sec="maghrib">${head('maghrib')}
<div class="maj"><figure>${byKey(R, '6695-1', 'كنبة مخملية بنية بوسائد تحت أباجورة', { sizes: '(min-width:900px) 46vw, 100vw' })}${pin(R, 6695, 52, 74)}</figure><div class="ml"><h3 class="sh">مجلس كامل من خمس قطع</h3><p>أبقِ ما يناسبك، والمجموع يتغيّر معك.</p><ul>${MAJLIS.map(i => `<li><label><input type="checkbox" checked data-mj="${i}" data-p="${x(i).p}"><span class="th">${img(R, i, x(i).g[0], '', { sizes: '96px' })}</span><span class="nm">${x(i).n}</span>${price(x(i).p)}</label></li>`).join('')}</ul><p class="tt"><span>المجموع</span><span data-mt>${price(MAJLIS.reduce((a, i) => a + x(i).p, 0))}</span></p><button class="btn" data-mjadd>أضف المجلس إلى الحقيبة</button></div></div>
<div class="row four jew">${[6674, 6697, 6673, 6672].map(i => piece(R, x(i), { plain: 1 })).join('')}</div>
<figure class="wide">${byKey(R, '6669-2', 'كراسٍ وطاولتان من الزجاج في ضوء المغرب', { sizes: '100vw' })}${pin(R, 6669, 66, 52)}</figure></section>`;
  const night = `<section class="cp night" id="night" data-sec="night">${head('night')}
<div class="lamps">${[['4443', 1], ['6277', 1], ['6269', 1], ['4458', 1], ['3448', 1], ['6276', 1], ['3451', 1], ['6273', 1]].map(([i, k]) => `<a class="shot" href="p/${i}/">${byKey(R, i + '-' + k, x(i).n, { sizes: '(min-width:900px) 33vw, 50vw' })}<span>${x(i).n} ${price(x(i).p)}</span></a>`).join('')}</div>
<div class="svc"><h3 class="sh">من المعرض إلى بيتك</h3><dl><div><dt>داخل الرياض</dt><dd>من يوم إلى 3 أيام، وتوصيل الأثاث مجاني.</dd></div><div><dt>بقية المملكة</dt><dd>من يوم إلى 4 أيام عمل. ونرسل لك تكلفة توصيل الأثاث لتوافق عليها أولًا.</dd></div><div><dt>الاستبدال</dt><dd>خلال 7 أيام، والقطعة غير مستخدمة وفي تغليفها.</dd></div><div><dt>المعرض</dt><dd>في حطين، الدائري الشمالي. <a href="https://goo.gl/maps/gEGLuHJuoTV7WEYz9">افتح الخريطة</a></dd></div></dl><a class="lk" href="#m" data-top>عد إلى الصباح</a></div></section>`;
  put('index.html', page({ R, h: 'morning', home: 1, cls: 'home', title: 'La Maison Dorée | بيتٌ يتبع الضوء', desc: 'أثاث وضيافة وجلسات خارجية وعطور في الرياض، مرتّبة على ساعات اليوم من أول قهوة إلى آخر ضوء.', pre: `<script>(function(){var q=new URLSearchParams(location.search).get('h'),d=new Date(Date.now()+108e5),t=d.getUTCHours()+d.getUTCMinutes()/60;window.H0=q||(t<5?'night':t<11?'morning':t<15?'noon':t<17.5?'asr':t<20?'maghrib':'night')})()</script>`, body: hero + morning + noon + asr + maghrib + night }));
}
// ---------- one page for each hour
const list = (R, L, bar) => `<div class="bar" role="group" aria-label="اختر النوع"><button aria-pressed="true" data-f="">الكل</button>${[...new Set(L.map(x => x.k))].map(k => `<button aria-pressed="false" data-f="${k}">${KINDS[k]}</button>`).join('')}${bar || ''}</div><div class="grid" data-grid>${L.map(x => piece(R, x)).join('')}</div>`;
for (const h of HK) {
  const R = '../', H = HOURS[h], nx = HK[(HK.indexOf(h) + 1) % 5];
  put(h + '/index.html', page({ R, h, cls: 'hour', title: `${H.room} | La Maison Dorée`, desc: H.line + ' ' + H.d, body: `<section class="hh"><div><p class="tm"><bdi>${H.t}</bdi> ${H.ap}</p><h1>${H.room}</h1><p class="ln">${H.line}</p><p>${H.d}</p></div><figure>${byKey(R, H.main[0], H.main[1], { lazy: 0, sizes: '(min-width:900px) 55vw, 100vw', pos: H.main[2] })}</figure></section>${list(R, hrs(h))}<a class="nx" href="${R}${nx}/" data-nx="${nx}"><span>بعد ${H.n}</span><b>${HOURS[nx].n}</b><span>${HOURS[nx].line}</span></a>` }));
}
put('all/index.html', page({ R: '../', h: 'morning', cls: 'all', title: 'كل القطع | La Maison Dorée', desc: 'كل قطع البيت في صفحة واحدة، بحسب النوع والسعر.', body: `<section class="ah"><h1>كل القطع</h1><label class="se"><span>ابحث باسم القطعة</span><input type="search" data-q autocomplete="off"></label></section>${list('../', ALL, `<label class="so2"><span class="sr">الترتيب</span><select data-sort><option value="">ترتيب اليوم</option><option value="1">الأقل سعرًا</option><option value="-1">الأعلى سعرًا</option></select></label>`)}<p class="none" hidden data-none>لا توجد قطعة بهذا الاسم. جرّب كلمة أقصر مثل «كرسي»، أو <a href="https://wa.me/${WA}">اسألنا على واتساب</a>.</p>` }));
// ---------- one page for each piece
for (const x of ALL) {
  const R = '../../', H = HOURS[x.h], ph = x.g.filter(g => g[1] == 'p'), G = [...x.g].slice(0, 4), out = x.h == 'asr';
  const rel = [...hrs(x.h).filter(y => y.k == x.k && y !== x), ...hrs(x.h).filter(y => y.k != x.k)]; const pick = [rel[0], ...rel.filter(y => y.k != x.k).filter((y, k, a) => a.findIndex(z => z.k == y.k) == k)].filter((y, k, a) => y && a.indexOf(y) == k).slice(0, 4);
  const facts = [['المقاس', x.size], ['الخامة', x.mat], ['الوزن', x.kg], ['العلامة', `<bdi>${x.b}</bdi>`], ['رقم القطعة', x.sku && `<bdi>${x.sku}</bdi>`]].filter(f => f[1]);
  put(`p/${x.i}/index.html`, page({ R, h: x.h, cls: 'prod', title: `${x.n} | La Maison Dorée`, desc: x.l, body: `<div class="pd"><div class="ga${G.length < 2 ? ' one' : ''}">${G.map((g, k) => `<figure class="${g[1] == 'p' ? 'f' : 'c'}">${img(R, x.i, g, k ? `${x.n}، صورة ${k + 1}` : x.n, { lazy: k, sizes: '(min-width:900px) 58vw, 100vw' })}</figure>`).join('')}</div>
<div class="bx"><p class="cr"><a href="${R}${x.h}/">${H.room}</a></p><h1>${x.n}</h1><p class="ds">${x.l}</p><p class="bp">${price(x.p)}<small>شامل الضريبة</small></p><p class="st">متوفرة الآن${x.mx <= 2 ? '، والكمية محدودة' : ''}</p><button class="btn" data-add="${x.i}">أضف إلى الحقيبة</button><a class="btn gh" data-wa="${x.i}" href="https://wa.me/${WA}?text=${encodeURIComponent(`مرحبًا، أرغب في هذه القطعة:\n${x.n}\nرقم القطعة: ${x.sku || x.i}\nالسعر: ${nf(x.p)} ريال`)}">اطلبها على واتساب</a>${x.note ? `<p class="nt">${x.note}</p>` : ''}
<dl>${facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl>
<details><summary>التوصيل</summary><p>داخل الرياض من يوم إلى 3 أيام، وتوصيل الأثاث مجاني. بقية المملكة من يوم إلى 4 أيام عمل، ونرسل لك تكلفة توصيل الأثاث لتوافق عليها أولًا.</p></details><details><summary>الاستبدال والإرجاع</summary><p>${['scent', 'candle'].includes(x.k) ? 'لا تُستبدل العطور والشموع ولا تُسترجع. إن وصلتك قطعة تالفة فأبلغنا خلال 48 ساعة.' : 'الاستبدال خلال 7 أيام والإرجاع خلال 3 أيام، والقطعة غير مستخدمة وفي تغليفها الأصلي. إن وصلتك تالفة فأبلغنا خلال 48 ساعة.'}</p></details></div></div>
<section class="rel"><h2>ومعها في ${H.room}</h2><div class="row four">${pick.map(y => piece(R, y, { plain: 1 })).join('')}</div></section>` }));
}
put('data.js', 'window.LMD=' + JSON.stringify(Object.fromEntries(Object.values(it).map(x => [x.i, [x.n, x.p, `${x.i}-${x.g[0][0]}s`, x.mx, x.sku || x.i, x.g[0][1]]]))));
for (const f of ['style.css', 'app.js']) fs.copyFileSync(D + f, OUT + f);
// pictures no page uses are left out
const used = new Set(); const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => e.isDirectory() ? walk(d + e.name + '/') : e.name.endsWith('.html') && [...fs.readFileSync(d + e.name, 'utf8').matchAll(/img\/([\w-]+\.webp)/g)].forEach(m => used.add(m[1])));
walk(OUT); let n = 0; for (const f of fs.readdirSync(OUT + 'img')) if (!used.has(f)) { fs.unlinkSync(OUT + 'img/' + f); n++; }
console.log(Object.keys(it).length, 'pieces,', used.size, 'pictures,', n, 'removed');
