// Ad landing pages. node src/ads/build.mjs writes ads/: a page for each ad (ads/outdoor/, ads/scent/, ads/majlis/) and ads/index.html, a preview that holds the three.
// The words, sets and offers are in data.mjs.
import fs from 'node:fs';
import path from 'node:path';
import cfg from '../config.mjs';
import { ROOT } from '../lib/data.mjs';
import { I } from '../lib/icons.mjs';
import { esc } from '../lib/ui.mjs';
import { PLACE, MALL, GOOGLE } from '../shop/google.mjs';
import { FAQ } from '../lp/info.mjs';
import { ADS, PIECES } from './data.mjs';

const OUT = path.join(ROOT, 'ads'), F = path.join(OUT, 'files'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const LIVE = JSON.parse(read('src/shop/live.json')).items, NAMES = {}, SITE = 'https://osamatalal.github.io/lmd-website-design/lp/';
for (const p of JSON.parse(read('src/shop/products.json')).products) for (const v of p.variants) NAMES[v.id] = p.name[0];
const CAT = Object.fromEntries(JSON.parse(read('src/lp/catalog.json')).items.map(o => [o.i, o]));
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(F, { recursive: true });

const price = id => LIVE[id]?.price ?? CAT[id].p, num = h => (h / 100).toLocaleString('en-US', { minimumFractionDigits: h % 100 ? 2 : 0, maximumFractionDigits: 2 }), sar = h => `<span class="sar"><bdi>${num(h)}</bdi> ر.س</span>`;
const lat = t => t.replace(/[A-Z][\w&]*(?: [A-Z][\w&]*)*/g, m => `<bdi lang="en">${m}</bdi>`);
const icon = n => `<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${I[n]}</svg>`;
const used = new Set(), src = k => { const f = `${k.replace('/', '-')}.webp`; if (!used.has(k)) { used.add(k); fs.copyFileSync(path.join(ROOT, k.startsWith('c/') ? `lp/files/${k}.webp` : k.startsWith('set-') ? `src/lp/img/${k}.webp` : `shop/img/${k}.webp`), path.join(F, f)); } return `%R%files/${f}`; };
const pic = (k, alt = '', x = 'loading="lazy"') => `<img src="${src(k)}" alt="${esc(alt)}" decoding="async" ${x}>`;
const wa = (t, code) => esc(`https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(`${t}\nرمز الصفحة: ${code}`)}`);
const btn = (t, code, label, c = '') => `<a class="btn wa ${c}" data-wa href="${wa(t, code)}" target="_blank" rel="noopener">${icon('wa')}<span>${label}</span></a>`;
const total = s => s.items.reduce((n, [i, q]) => n + price(i) * q, 0), cut = i => pic(`${i}-0`), list = s => s.items.map(([i, q]) => `${q > 1 ? `${q} × ` : ''}${NAMES[i]}`);

const chips = (name, l, on) => `<div class="chips" role="group">${l.map(([t], i) => `<label><input type="radio" name="${name}" value="${i}"${i === on ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
const slider = (k, id, t, v, a, b) => `<label class="sl"><span>${t}</span><output id="${id}-o"><bdi>${v}</bdi> م</output><input type="range" id="${id}" data-r="${k}" min="${a}" max="${b}" step="0.5" value="${v}"></label>`;
const planner = (a, k) => { const P = a.plan; return `<section class="plan" id="${k}-start"><div class="w"><div class="hd2"><h2>${P.h}</h2><p>${P.p}</p></div>
<div class="desk"><div class="draw"><svg role="img" aria-label="رسم المكان من الأعلى والقطع بمقاسها"></svg></div>
<div class="ask"><div class="quick">${P.quick.map(([t, x, y]) => `<button type="button" data-q="${x},${y}">${t} <bdi>${x}×${y}</bdi></button>`).join('')}</div>${slider('l', `${k}-l`, 'الطول', P.room[0], 2, 10)}${slider('s', `${k}-s`, 'العرض', P.room[1], 1.5, 8)}
<fieldset><legend>كم شخصًا يجلس عادة؟</legend>${chips(`${k}-who`, P.who, 1)}</fieldset><fieldset><legend>الميزانية بالريال</legend>${chips(`${k}-money`, P.money, 3)}</fieldset></div></div>
<div class="res" aria-live="polite"></div></div></section>`; };
const nose = (a, k) => { const N = a.nose; return `<section class="plan nose" id="${k}-start"><div class="w"><div class="hd2"><h2>${N.h}</h2><p>${N.p}</p></div>
<div class="desk"><div class="draw"></div><div class="ask"><fieldset><legend>المكان</legend>${chips(`${k}-where`, N.where, 0)}</fieldset><fieldset><legend>الطابع</legend>${chips(`${k}-kind`, N.kind, 0)}</fieldset><div class="res" aria-live="polite"></div></div></div></div></section>`; };

const sets = (a, k) => { const S = a.sets, code = a.code; const cards = S.cut ? S.cut.map(x => { const [id, im, n, notes, size] = a.nose.pick[x]; return `<li><figure class="c1">${pic(im)}</figure><div><h3>${n}</h3><p>${[notes.join('، '), size].filter(Boolean).join('، ') || 'شمعة بغطاء زجاجي في علبتها'}</p><p class="tot">${sar(price(id))}</p>${btn(`السلام عليكم، أرغب في ${n} (رقم ${id})، ${num(price(id))} ر.س.`, code, 'اطلبها')}</div></li>`; })
  : S.l.map(x => { const s = a.plan.sets.find(q => q.k === x), t = total(s); return `<li><figure${s.img ? '' : ' class="cN"'}>${s.img ? pic(s.img, `${s.n}، صورة تصوّرية`) : s.items.map(([i]) => cut(i)).join('')}</figure><div><h3>${lat(s.n)}</h3><p>${lat(list(s).join('، '))}</p><p class="tot">${sar(t)}</p>${btn(`السلام عليكم، أرغب في ${s.n}:\n${list(s).join('\n')}\nالإجمالي: ${num(t)} ر.س`, code, 'اسأل عنها')}</div></li>`; });
  return `<section class="sets"><div class="w"><div class="hd2"><h2>${S.h}</h2><p>${S.p}</p></div><ul class="n${cards.length}">${cards.join('')}</ul></div></section>`; };

const ad = (k, a) => { const min = a.plan ? Math.min(...a.plan.sets.map(total)) : Math.min(...Object.values(a.nose.pick).map(x => price(x[0]))), H = a.hero, first = (a.plan || a.nose);
  return `<main class="ad" data-ad="${k}" id="${k}"><section class="hero${H.lite ? ' lite' : ''}${H.side ? ' side' : ''}"><picture><source media="(max-width:760px)" srcset="${src(H.m)}">${pic(H.d, '', 'fetchpriority="high"')}</picture>
<header class="w"><a class="lg" href="${SITE}" aria-label="La Maison Dorée">${read('src/shop/logo.svg').trim()}</a>${btn(first.photo, a.code, 'واتساب', 'sm')}</header>
<div class="w tx"><h1>${a.h.join('<br>')}</h1><p>${lat(a.p.replace('{min}', `${num(min)} ر.س`))}</p><div class="bt"><a class="btn" href="#${k}-start">${a.go}</a>${btn(first.photo, a.code, a.plan ? 'أرسل صورة' : 'اسألنا مباشرة', 'ln')}</div></div></section>
${a.plan ? planner(a, k) : nose(a, k)}
${sets(a, k)}
${a.close ? `<section class="close"><div class="w"><h2>${a.close.h}</h2><ul>${a.close.l.map(([im, t, p, z, x, y]) => `<li><figure><img src="${src(im)}" alt="" loading="lazy" decoding="async" style="transform:scale(${z});transform-origin:${x}% ${y}%"></figure><h3>${t}</h3><p>${p}</p></li>`).join('')}</ul></div></section>` : ''}
<section class="how"><div class="w"><div class="flm"><video data-v="${a.film[0]}" src="${(fs.copyFileSync(path.join(ROOT, `shop/vid/${a.film[0]}.mp4`), path.join(F, `${a.film[0]}.mp4`)), `%R%files/${a.film[0]}.mp4`)}" poster="${src(`v-${a.film[0]}`)}" muted loop playsinline preload="none"></video><p class="hand">${a.film[1]}</p><small>${a.film[2]}</small></div><div><h2>من الرسالة إلى بيتك</h2><ol>${a.steps.map(([t, p]) => `<li><b>${t}</b><p>${p}</p></li>`).join('')}</ol>${btn(first.photo, a.code, 'ابدأ على واتساب', 'big')}</div></div></section>
<section class="say"><div class="w"><div class="hd2"><h2>من زوّار المعرض</h2><p>${PLACE.rating} من 5 على Google، من ${PLACE.count} تقييمًا لمعرض حطين.</p></div><ul>${a.rev.map(n => { const r = GOOGLE.find(g => g.n === n); return `<li><p${r.en ? ' lang="en-x" dir="ltr"' : ''}>${esc(r.t)}</p><a href="${esc(r.u)}" target="_blank" rel="noopener"><b><bdi>${esc(r.n)}</bdi></b> ${r.w}، على Google</a></li>`; }).join('')}</ul></div></section>
<section class="ask2"><div class="w"><div><h2>قبل أن ترسل</h2>${a.faq.map(q => { const f = FAQ.find(x => x[1] === q); return `<details><summary>${f[1]}</summary><p>${f[2]}</p></details>`; }).join('')}</div><div class="vis"><h2>أو زرنا</h2><p>${PLACE.address}<br>${MALL.name}</p><div class="bt"><a class="btn ln" href="${PLACE.url}" target="_blank" rel="noopener">موقع معرض حطين</a><a class="btn ln" href="${MALL.url}" target="_blank" rel="noopener">موقع صحارى مول</a></div></div></div></section>
<footer><div class="w"><p><bdi lang="en">La Maison Dorée</bdi>، الرياض. الأسعار شاملة ضريبة القيمة المضافة.</p><nav><a href="${SITE}shipping/" target="_blank" rel="noopener">التوصيل</a><a href="${SITE}returns/" target="_blank" rel="noopener">الاستبدال والإرجاع</a><a href="${SITE}privacy/" target="_blank" rel="noopener">الخصوصية</a></nav></div></footer>
<div class="dock"><a class="btn wa" data-send href="${wa(first.photo, a.code)}" target="_blank" rel="noopener">${icon('wa')}<span>أرسل على واتساب</span></a></div></main>`; };

const faces = read('src/shop/theme.css').match(/@font-face\{[^}]*\}/g).filter(f => /plex-\w+-(400|600|700)|nilland-400|ruqaa/.test(f)).join('\n');
for (const [, f] of faces.matchAll(/url\(fonts\/([\w-]+\.woff2)/g)) fs.copyFileSync(path.join(ROOT, 'lp/files', f), path.join(F, f));
fs.writeFileSync(path.join(F, 'ads.css'), faces.replace(/url\(fonts\//g, 'url(') + '\n' + read('src/ads/ads.css'));
const data = keys => JSON.stringify({ wa: cfg.whatsapp, icon: I.wa, pc: PIECES, ads: Object.fromEntries(keys.map(k => { const a = ADS[k]; return [k, { code: a.code, plan: a.plan && { ...a.plan, sets: a.plan.sets.map(s => ({ ...s, total: total(s), list: list(s), im: s.img ? src(s.img).replace('%R%', '') : 0, cuts: s.items.map(([i]) => src(`${i}-0`).replace('%R%', '')) })) }, nose: a.nose && { ...a.nose, pick: Object.fromEntries(Object.entries(a.nose.pick).map(([x, v]) => [x, [v[0], src(v[1]).replace('%R%', ''), ...v.slice(2), price(v[0])]])) } }]; })) });
const page = (keys, R, title, desc, bar = '') => `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${title}</title><meta name="claude:search" content="${desc}"><meta name="description" content="${desc}"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><link rel="stylesheet" href="${R}files/ads.css"></head>
<body>${bar}${keys.map(k => ad(k, ADS[k])).join('\n').replaceAll('%R%', R)}<script>window.AD=${data(keys)};window.R='${R}'</script><script src="${R}files/ads.js"></script></body></html>`;
for (const k in ADS) { fs.mkdirSync(path.join(OUT, k)); fs.writeFileSync(path.join(OUT, k, 'index.html'), page([k], '../', ADS[k].title, ADS[k].desc)); }
fs.writeFileSync(path.join(OUT, 'index.html'), page(Object.keys(ADS), '', 'صفحات الإعلانات', 'معاينة لثلاث صفحات هبوط لإعلانات واتساب: الجلسات الخارجية والفوّاحات والمجلس. الزائر يدخل مقاس المكان ويرى القطع مرسومة فيه بمقاسها وسعرها، ثم يرسل الطلب على واتساب.', `<nav class="pv" aria-label="صفحات المعاينة"><span>معاينة</span>${Object.entries(ADS).map(([k, a]) => `<a href="#${k}">${a.tab}</a>`).join('')}</nav>`));
fs.copyFileSync(path.join(ROOT, 'src/ads/ads.js'), path.join(F, 'ads.js'));
console.log('ads/:', Object.keys(ADS).length, 'pages,', used.size, 'pictures');
