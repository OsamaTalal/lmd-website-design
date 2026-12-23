// The new store: a home page, a page for every section and a real page for every product.
// node src/shop/prices.mjs   reads today's prices and stock from the live store
// node src/shop/build.mjs    writes shop/ (HTML, CSS and JS). Pictures and fonts live in shop/img and shop/fonts.
import fs from 'node:fs';
import path from 'node:path';
import cfg from '../config.mjs';
import { ROOT, byId } from '../lib/data.mjs';
import { copyFor } from '../copy.mjs';
import { I as ICONS } from '../lib/icons.mjs';
import { esc } from '../lib/ui.mjs';
import { LOGOS } from './logos.mjs';
import { NOTES, CARD } from './notes.mjs';
import { PLACE, MALL, GOOGLE, ROOMS } from './google.mjs';

const I = { ...ICONS, bolt: '<path class="d" d="M96,240l16-80L48,136,160,16,144,96l64,24Z"/><path d="M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z"/>' };
const OUT = path.join(ROOT, 'shop'), here = f => new URL(f, import.meta.url);
const STORE = 'https://www.lamaisondoree.com/index.php?route=product/product&product_id=';
const { products: RAW, colors: COLORS, sizes: SIZES } = JSON.parse(fs.readFileSync(here('products.json')));
const GAL = JSON.parse(fs.readFileSync(here('gallery.json')));   // [picture, type]: c on white, p in a room, b the piece on a plain coloured backdrop, s sizes, m the real candle in a drawn setting
const LIVE = JSON.parse(fs.readFileSync(here('live.json')));

/* ---------- what is sold, and in which section ---------- */
/* name: as in the menu. hook: the big line of the section's own opening. Its pictures are three of its products, listed in FRONT */
export const SECTIONS = {
  sofas: { name: 'الكنب', hook: ['قلب المجلس', 'يبدأ من هنا'], line: 'كنب بمقاسات تناسب الصالة الواسعة والركن الصغير، وتفاصيل تُلمس قبل أن تُرى.' },
  chairs: { name: 'الكراسي', hook: ['ركن صغير', 'لك وحدك'], line: 'كراسي استرخاء وطعام، تكمّل المجلس أو تصنع زاوية قهوة هادئة.' },
  tables: { name: 'الطاولات', hook: ['القهوة تستحق', 'طاولة تليق بها'], line: 'طاولات قهوة وجانبية وسفرة، بالحجر والخشب والمعدن.' },
  outdoor: { name: 'الجلسات الخارجية', hook: ['مساء الحوش', 'له جلسته'], line: 'جلسات للحوش والسطح والشرفة، بحبل منسوج يتحمّل الشمس.' },
  scent: { name: 'العطور والشموع', hook: ['بيتك يُعرف', 'من رائحته'], line: 'فوّاحات وشموع تستقبل ضيوفك من أول خطوة، وتبقى قطعة ديكور حتى بعد أن تنطفئ.' },
  noire: { name: 'Côte Noire', hook: ['ورد فرنسي', 'لا يذبل'], line: 'باقات بملمس طبيعي وعطر ناعم، وكل باقة معها عطر تجدّد به رائحتها.' },
  decor: { name: 'الديكور والإضاءة', hook: ['اللمسة التي', 'تُكمل الغرفة'], line: 'مرايا وأباجورات ومزهريات، لمن بقي على غرفته شيء واحد.' },
  gifts: { name: 'الهدايا والكتب', hook: ['هدية تبقى', 'في الذاكرة'], line: 'صناديق وكتب وقطع ضيافة، جاهزة للإهداء.' }
};
const TOP = { name: 'الأكثر مبيعًا', hook: ['قطع لها', 'مقامها'], line: 'القطع التي تخرج من معرضنا أكثر من غيرها. إن احترت من أين تبدأ، فابدأ من هنا.' };
const KINDS = { sofa: 'كنب', chair: 'كراسي استرخاء', dchair: 'كراسي طعام', table: 'طاولات قهوة', stable: 'طاولات جانبية', dtable: 'طاولات طعام', console: 'كونسول', cushion: 'وسائد', mirror: 'مرايا', light: 'إضاءة', decor: 'قطع ديكور', diffuser: 'فوّاحات', candle: 'شموع', flowers: 'ورد معطّر', giftbox: 'صناديق هدايا', book: 'كتب', serve: 'ضيافة', keep: 'صناديق حفظ' };
const FURN = ['sofa', 'chair', 'dchair', 'table', 'stable', 'dtable', 'console'];
const BEST = ['457', '1087', '1851', '3736', '2214', '3362', '2344', '3662'];   // the audit sheet's best sellers first, then the store's own order
/* the three products in each section's opening, and the picture each one shows */
const FRONT = { best: [['3736', '3736-1'], ['1851', '1851-2'], ['2214', '2214-0']], sofas: [['6695', '6695-1'], ['6723', '6723-b'], ['4548', '4548-b']], chairs: [['6671', '6671-2'], ['6722', '6722-1'], ['4550', '4550-b']], tables: [['6683', '6683-1'], ['6686', '6686-1'], ['6656', '6656-1']], outdoor: [['118', '118-b'], ['114', '114-b'], ['111', '111-b']], scent: [['6514', '6514-1'], ['284', '284-1'], ['1847', '1847-2']], noire: [['6784', '6784-1'], ['6632', '6632-b'], ['6413', '6413-1']], decor: [['6718', '6718-1'], ['333', '333-0'], ['6756', '6756-0']], gifts: [['4149', '4149-1'], ['6272', '6272-1'], ['3170', '3170-b']] };
const NOIRE = ['6793', '6632', '6453', '6451'];
const GIFTS = [['أقل من 500 ر.س', 0, 50000], ['500 إلى 1,000 ر.س', 50000, 100000], ['أكثر من 1,000 ر.س', 100000, 1e12]];
const RELATED = { 6723: ['6713', '4547', '2766'], 6695: ['4547', '6686', '6687'], 4549: ['4550', '2749', '6664'], 6694: ['6673', '6664', '2766'], 6726: ['6722', '6713', '2766'], 2662: ['2766', '2749', '85'], 2281: ['2279', '6697', '85'], 2247: ['2279', '85', '2766'], 2656: ['4550', '2749', '6664'], 2262: ['2766', '2749', '6664'], 6724: ['6722', '6713', '2766'], 92: ['128', '129', '114'], 103: ['128', '129', '1563'], 6656: ['1357', '2642'], 6683: ['6658', '2642', '2214'], 1357: ['6656', '2642'], 6658: ['6683', '2642'], 114: ['92', '128', '129'], 128: ['92', '114', '129'], 129: ['92', '114', '128'], 4547: ['6695', '6686', '6687'], 1509: ['128', '129', '1563'], 6686: ['6695', '6687', '4547'], 6687: ['6695', '6686', '4547'], 6713: ['6723', '6726', '2766'], 2766: ['6723', '3362', '2749'], 6756: ['6765', '3362', '3928'], 85: ['6647', '2279', '3362'], 6793: ['6414', '6799'], 6632: ['6451', '6799'], 457: ['1493', '6272'], 1087: ['1493', '1851'], 1851: ['1493', '1087'], 2214: ['2173', '3662'] };
const LOOKS = [
  { tab: 'جلسة Marina', img: 's-set', w: 1800, h: 1018, name: 'جلسة Marina الخارجية', line: 'كنبة ثلاثية وكرسيان وطاولة قهوة، من مجموعة واحدة.', items: [['92', 1, [[32, 62]]], ['114', 2, [[73, 60], [87, 77]]], ['128', 1, [[57, 73]]]] },
  { tab: 'ركن الكراميل', img: 'look-velvet', w: 1000, h: 883, name: 'ركن الكراميل', line: 'مخمل دافئ مع خشب منقوش، لصالة يطول فيها الجلوس.', items: [['6695', 1, [[55.7, 62]]], ['4547', 1, [[18, 67]]], ['6686', 1, [[60, 80]]], ['6687', 1, [[83.5, 66]]]] },
  { tab: 'سفرة هادئة', img: 'look-dining', w: 1000, h: 883, name: 'سفرة هادئة', line: 'طاولة بقاعدة مضلّعة وأربعة كراسي وثريا خرز.', items: [['6656', 1, [[50, 66]]], ['1357', 4, [[21, 63]]], ['2642', 1, [[50, 24]]]] }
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
const lat = t => t.replace(/Côte Noire/g, '<bdi lang="en">Côte Noire</bdi>');
const head = (h, s, more = '') => `<header class="sh rise"><div><h2>${h}</h2>${s ? `<p>${s}</p>` : ''}</div>${more}</header>`;
const more = (href, t) => `<a class="mo" href="${href}">${t}${icon('prev')}</a>`;
const im = (r, k, alt, w = 480, h = 480, x = 'loading="lazy"') => `<img src="${r}img/${k}.webp" alt="${esc(alt)}" width="${w}" height="${h}" decoding="async" ${x}>`;
const logo = fs.readFileSync(path.join(ROOT, 'src/shop/logo.svg'), 'utf8').replace('<svg ', '<svg class="logo" aria-hidden="true" ');
const pays = (...k) => `<ul class="pays" aria-label="طرق الدفع">${k.map(x => `<li class="p-${x}">${LOGOS[x]}</li>`).join('')}</ul>`;
const gal = v => GAL[v.id], first = v => gal(v)[0][0];
/* the best-seller mark: two laurel branches around the words. On a card it is a small navy medal, on the product page one line */
const laurel = (() => {
  const n = v => v.toFixed(1), R = 32.5, at = (k, f) => [40 + k * R * Math.sin(f), 40 + R * Math.cos(f)];
  const branch = k => { const a = at(k, .16), b = at(k, 2.36);
    return `<path d="M${n(a[0])} ${n(a[1])}A${R} ${R} 0 0 ${k > 0 ? 0 : 1} ${n(b[0])} ${n(b[1])}" fill="none" stroke="currentColor"/>` + Array.from({ length: 8 }, (_, i) => { const f = .34 + i * .28, [x, y] = at(k, f), t = Math.atan2(-Math.sin(f), k * Math.cos(f)) * 180 / Math.PI, l = 9 - i * .35;
      return (i === 7 ? [0] : [34, -34]).map(o => `<path d="M0 0C${n(l * .25)} ${n(-l * .3)} ${n(l * .7)} ${n(-l * .28)} ${n(l)} 0 ${n(l * .7)} ${n(l * .28)} ${n(l * .25)} ${n(l * .3)} 0 0z" transform="translate(${n(x)} ${n(y)})rotate(${Math.round(t + o)})"/>`).join(''); }).join(''); };
  return `<svg viewBox="0 0 80 80" aria-hidden="true">${branch(1)}${branch(-1)}</svg>`;
})();
const sprig = `<svg viewBox="0 0 12 26" aria-hidden="true"><path d="M10.500 25C4 21 2 13 6.500 2" fill="none" stroke="currentColor" stroke-width="1.100"/><path d="M6.500 2c2.600.8 3.200 2.700 1.800 4.600C6.300 5.800 5.700 4 6.500 2zM4.800 7.500C2.400 7 1 8.200 1 10.400c2.200.4 3.600-.7 3.800-2.900zM4.300 10c2.300-.9 4 0 4.500 2.100-2.100 1-3.900.2-4.500-2.100zM4.600 14C2.200 14 1.200 15.500 1.600 17.600c2.200 0 3.400-1.400 3-3.600zM5 16.500c2-1.400 3.900-.8 4.800 1.100-1.800 1.400-3.800 1-4.800-1.100zM6.500 20c-2.300.6-3 2.200-2.200 4.200 2.200-.5 3.100-2.200 2.200-4.200z"/></svg>`;
const badge = (p, line) => (BEST.includes(p.id) ? (line ? `<span class="bdl">${sprig}الأكثر مبيعًا${sprig}</span>` : `<span class="bdg">${laurel}<b>الأكثر<br>مبيعًا</b></span>`) : p.vs[0].pre ? `<span class="bdg pre${line ? ' in' : ''}">طلب مسبق</span>` : '');
const swatches = p => { const c = [...new Set(p.vs.map(v => v.color))].filter(Boolean); return c.length > 1 ? `<span class="sw" title="${c.length} ألوان">${c.map(k => `<i style="background:${COLORS[k][2]}"></i>`).join('')}</span>` : ''; };
const rt = id => `<span class="rt" data-rt="${id}" hidden></span>`;
const btn = (label, attr, cls = '', ic = '') => `<button type="button" class="btn ${cls}" ${attr}><span>${ic ? icon(ic) : ''}${label}</span></button>`;
const link = (label, href, cls = '', attr = '', ic = '') => `<a class="btn ${cls}" href="${href}" ${attr}><span>${ic ? icon(ic) : ''}${label}</span></a>`;
const split = (v, tag = '') => (v.price <= 500000 ? `أو 4 × <b>${num(Math.round(v.price / 4))}</b> مع <span class="lg-t" title="تابي">${LOGOS.tabby}</span>` : tag);
/* the drawn notes: a curved line leaves the piece and ends in an arrow at the words. It is an inked shape, so its width varies as a pen's does */
let inks = 0;
const R2 = n => (+n).toFixed(2);
const ink = ([x, y, a, b], i, B = 1) => {
  const up = b < y, ex = a + (x - a) * .1, ey = up ? Math.max(b, 9.8) + 5.6 : b - 5, dx = ex - x, dy = ey - y, d = Math.hypot(dx, dy) || 1, id = `k${++inks}`;
  let nx = -dy / d, ny = dx / d;
  if (nx * ((x + ex) / 2 - 50) < 0) { nx = -nx; ny = -ny; }                                   // bend away from the piece
  const h = Math.min(d * .3, 9), c1 = [x + dx * .2 + nx * h * 1.15, y + dy * .2 + ny * h * 1.15], c2 = [x + dx * .72 + nx * h * .75, y + dy * .72 + ny * h * .75];
  const on = (t, k) => { const u = 1 - t; return u ** 3 * [x, y][k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t ** 3 * [ex, ey][k]; };
  const at = t => [on(t, 0) + Math.sin(t * 9 + i * 2) * .12, on(t, 1) + Math.cos(t * 7 + i) * .12];
  const L = [], M = [], N = 22;
  for (let q = 0; q <= N; q++) {
    const t = q / N, [px, py] = at(t), [qx, qy] = at(Math.min(1, t + .02)), [ox, oy] = at(Math.max(0, t - .02)), g = Math.hypot(qx - ox, qy - oy) || 1;
    const w = B * (.14 + .2 * Math.sin(Math.PI * Math.min(.97, t * .9 + .05)) ** .8 + .04 * Math.sin(t * 11 + i)), sx = (qy - oy) / g * w, sy = (qx - ox) / g * w;
    L.push([px - sx, py + sy]); M.unshift([px + sx, py - sy]);
  }
  const e = at(1), p = at(.9), an = Math.atan2(e[1] - p[1], e[0] - p[0]), xy = v => v.map(R2).join(' ');
  const barb = (s, l) => { const z = an + Math.PI + s, k = Math.sign(s) * .4, n = [Math.cos(z + 1.57), Math.sin(z + 1.57)], T = [e[0] + Math.cos(z) * l, e[1] + Math.sin(z) * l], m = [(e[0] + T[0]) / 2 + n[0] * k, (e[1] + T[1]) / 2 + n[1] * k], w = .28 * B; return `M${xy([e[0] + n[0] * w, e[1] + n[1] * w])}Q${xy([m[0] + n[0] * w, m[1] + n[1] * w])} ${xy(T)}Q${xy([m[0] - n[0] * w, m[1] - n[1] * w])} ${xy([e[0] - n[0] * w, e[1] - n[1] * w])}Z`; };
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-5" y="-5" width="110" height="130"><path pathLength="1" style="--n:${i}" d="M${xy([x, y])}C${xy(c1)} ${xy(c2)} ${xy([ex, ey])}"/></mask><path mask="url(#${id})" d="M${[...L, ...M].map(xy).join('L')}Z${barb(.52, 2.9 * B ** .7)}${barb(-.44, 2.5 * B ** .7)}"/>`;
};
const notes = k => { const o = NOTES[k]; return o ? `<span class="nts${o.w ? ' w' : ''}" aria-hidden="true"><svg viewBox="0 0 100 100">${o.l.map((l, i) => ink(l, i, 1.3)).join('')}</svg>${o.l.map(([, y, a, b, t], i) => `<b class="${b < y ? 'ab' : ''}" style="left:${a}%;top:${b < y ? Math.max(b, 9.8) + 3.6 : b - 4.6}%;--n:${i}">${t}</b>`).join('')}</span>` : ''; };

/* on a card there is one note, always there, in the strip under the piece */
const note = k => { const c = CARD[k]; if (!c) return ''; const x = 8 + c[0] * .84, y = 4 + c[1] * .84, a = Math.min(66, Math.max(34, x < 50 ? x + 16 : x - 16)); return `<span class="nt1" aria-hidden="true"><svg viewBox="0 0 100 116">${ink([x, y, a, 104], 0, 1.9).replace(/<mask.*<\/mask>/, '').replace(/ mask="[^"]*"/, '')}</svg><b style="left:${R2(a)}%">${c[2]}</b></span>`; };

/* one line worth knowing under the name: size, scent or material */
const spec = p => { const d = (p.vs[0].dims || []).filter(Boolean); return (p.furn || ['mirror', 'light', 'decor'].includes(p.kind)) && d.length > 1 ? `<span><bdi dir="ltr">${d.join(' × ')}</bdi> سم</span>` : `<span>${esc(p.scent?.[0] || p.volume?.[0] || p.material?.[0] || KINDS[p.kind])}</span>`; };
/* the store's own earlier price, only when products.json has a real one in compareAt */
const was = (p, v) => (p.compareAt > v.price ? `<s><span class="vh">السعر السابق </span><bdi>${num(p.compareAt)}</bdi></s>` : '');
/* the two ways to buy, on every card: into the cart, or straight to the order */
const buy = (p, v) => v.out ? '<p class="cb-b"><span class="ad off">غير متوفرة حاليًا</span></p>' : `<div class="cb-b"><button type="button" class="ad" data-add="${v.id}"${p.vs.length > 1 ? ' aria-haspopup="dialog"' : ''} aria-label="أضف ${esc(nm(p))} إلى السلة">${icon('bag')}<span>أضف للسلة</span><b hidden></b></button><button type="button" class="qk" data-now="${v.id}" aria-haspopup="dialog" aria-label="اشترِ ${esc(nm(p))} الآن">${icon('bolt')}<span>شراء سريع</span></button></div>`;
function card(r, p, o = {}) {
  const v = p.vs[0], g = gal(v).filter(x => x[1] !== 's').slice(0, 4), many = new Set(p.vs.map(x => x.price)).size > 1, b = badge(p), href = r + slug(p), alt = g.find((x, i) => i && 'mpb'.includes(x[1])) || g[1];
  return `<li class="card" data-price="${v.price}" data-kind="${p.kind}" data-name="${esc([p.name.join(' '), p.brand, KINDS[p.kind], SECTIONS[p.section].name, ...p.vs.map(x => COLORS[x.color]?.[0] || '')].join(' '))}">
<div class="pic"><a class="rl-s" href="${href}" tabindex="-1" aria-hidden="true">${g.map(([k, t], i) => `<span class="f-${t}">${im(r, k + 's', '', 480, 480, i || !o.eager ? 'loading="lazy"' : '')}${i ? '' : note(k)}</span>`).join('')}</a>${alt ? `<span class="alt f-${alt[1]}" aria-hidden="true">${im(r, alt[0] + 's', '')}</span><button type="button" class="ar nx" data-sl="1" tabindex="-1" aria-hidden="true">${icon('prev')}</button><button type="button" class="ar pv" data-sl="-1" tabindex="-1" aria-hidden="true">${icon('prev')}</button><span class="dots" aria-hidden="true">${g.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span>` : ''}</div>
${b}<button type="button" class="hrt" data-wish="${p.id}" aria-pressed="false" aria-label="المفضلة: ${esc(nm(p))}">${icon('heart')}</button>
<div class="cb"><p class="br"><bdi lang="en">${esc(p.brand)}</bdi>${rt(p.id)}</p><div class="ch"><h3><a href="${href}">${esc(nm(p))}</a></h3><i class="go" aria-hidden="true">${icon('prev')}</i></div><p class="sp">${spec(p)}${swatches(p)}</p>
<div class="cf"><p class="pr">${was(p, v)}${many ? '<small>من</small> ' : ''}${sar(v.price)}</p><p class="tb">${split(v, v.pre ? 'تصل خلال 4 إلى 7 أشهر' : p.furn ? 'توصيل مجاني داخل الرياض' : 'شامل الضريبة')}</p>
${buy(p, v)}</div></div></li>`;
}
const grid = (r, l, c = '', o) => `<ul class="grid ${c}">${l.map(p => card(r, p, o)).join('\n')}</ul>`;

/* one row that slides, with a line showing how far you are */
const rail = (r, l) => `<div class="rail">${grid(r, l, 'row')}<div class="rl-c"><i></i><button type="button" class="ib" data-rail="-1" aria-label="السابق">${icon('next')}</button><button type="button" class="ib" data-rail="1" aria-label="التالي">${icon('prev')}</button></div></div>`;

/* a section's own opening: used on the home page and at the top of the section's page */
const pola = (r, [id, k], first) => { const v = VAR[id], p = v.p, t = (gal(v).find(x => x[0] === k) || [])[1] || 'p'; return `<li><a class="vc pc f-${t}" href="${r}${slug(p)}${v === p.vs[0] ? '' : `?v=${v.id}`}"><span>${im(r, k, '', 800, 1000, first ? '' : 'loading="lazy"')}</span><b>${esc(nm(p).split('،')[0])}</b><small>${sar(v.price)}</small></a>${v.out ? '' : `<button type="button" class="pc-a" data-add="${v.id}" aria-label="أضف ${esc(nm(p))} إلى السلة">${icon('bag')}<span>أضف للسلة</span></button>`}</li>`; };
const band = (r, k, o = {}) => {
  const s = k === 'best' ? TOP : SECTIONS[k], T = o.h1 ? 'h1' : 'h2', url = k === 'best' ? r + 'best/' : `${r}c/${k}/`;
  return `<div class="bd bd-${k} rise"><div class="bd-t">${o.h1 ? `<nav class="crumb" aria-label="المسار"><a href="${r}">الرئيسية</a><span>${lat(s.name)}</span></nav>` : ''}<${T}><small>${lat(s.name)}</small>${s.hook[0]} ${mark(s.hook[1])}</${T}><p>${s.line}</p>${o.h1 ? '' : `<div class="bs">${link(o.cta || 'تصفّح القسم', url)}</div>`}</div><ul class="fan" aria-label="من ${esc(s.name)}">${FRONT[k].filter(([id]) => VAR[id]).map(x => pola(r, x, o.h1)).join('')}</ul></div>`;
};

/* ---------- page shell ---------- */
const MENU = ['sofas', 'chairs', 'tables', 'outdoor', 'scent', 'noire', 'decor', 'gifts'];
const tile = (r, k, cls = '') => `<a class="ct ${cls}" href="${r}${k === 'best' ? 'best/' : `c/${k}/`}">${im(r, 't-' + k, '', 800, 800)}<b>${lat((SECTIONS[k] || TOP).name)}</b></a>`;
function page(file, o) {
  const r = '../'.repeat(file.split('/').length - 1), top = (href, t, on) => `<a href="${r}${href}"${on ? ' aria-current="page"' : ''}>${t}</a>`, co = o.cls === 'co';
  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(o.title)}</title><meta name="description" content="${esc(o.desc)}"><meta name="robots" content="noindex"><meta name="theme-color" content="#0c1c38">
<meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.desc)}"><link rel="icon" href="${r}icon.svg" type="image/svg+xml">
${['400', '700'].map(w => `<link rel="preload" href="${r}fonts/plex-arabic-${w}.woff2" as="font" type="font/woff2" crossorigin>`).join('')}${o.pre ? o.pre.map(([k, m]) => `<link rel="preload" as="image" href="${r}img/${k}.webp"${m ? ` media="${m}"` : ''}>`).join('') : ''}
<link rel="stylesheet" href="${r}theme.css"><script type="speculationrules">{"prerender":[{"where":{"selector_matches":".card a[href], .pc, .ct, .nv a[href], .hero .btn, .bd .btn, [data-co]"},"eagerness":"moderate"}]}</script><script>document.documentElement.classList.add('js')</script>${o.ld ? `<script type="application/ld+json">${JSON.stringify(o.ld).replace(/</g, '\\u003c')}</script>` : ''}</head>
<body data-r="${r}" class="${o.cls || ''}"><a class="skip" href="#main">انتقل إلى المحتوى</a>
<div class="top"><div class="w"><p>توصيل الأثاث مجاني داخل الرياض</p><p class="d"><a href="${r}#map">معرضان في الرياض: حطين وصحارى مول</a></p></div></div>
<header class="hd" id="hd"><div class="w">${co ? `<a class="ib-t" href="${r}all/">${icon('next')}أكمل التسوّق</a>` : `<button type="button" class="ib mn" data-open="menu" aria-label="القائمة">${icon('menu')}</button>`}<a class="lg" href="${r || './'}" aria-label="La Maison Dorée، الرئيسية">${logo}</a>
${co ? `<p class="safe">${icon('shield')}<span>دفع آمن</span></p>` : `<nav class="nv" aria-label="الأقسام"><button type="button" data-open="menu" aria-haspopup="dialog">الأقسام${icon('down')}</button>${top('best/', 'الأكثر مبيعًا', o.sec === 'best')}${['scent', 'noire', 'sofas', 'outdoor', 'gifts'].map(k => top(`c/${k}/`, lat(SECTIONS[k].name), o.sec === k)).join('')}</nav>
<div class="ac"><button type="button" class="ib" data-open="find" aria-label="ابحث">${icon('search')}</button><a class="ib d" href="${r}all/?wish=1" aria-label="المفضلة">${icon('heart')}<b data-wn hidden></b></a><button type="button" class="ib ct-b" data-open="cart" aria-label="السلة">${icon('bag')}<span>السلة</span><b data-cn hidden></b></button><a class="btn hd-co" href="${r}checkout/" data-co hidden><span>إتمام الطلب</span></a></div>`}</div></header>
<main id="main">${o.body(r)}</main>
<footer class="ft"><div class="w"><div class="ft-b">${logo}<p>أثاث فاخر وإكسسوارات منزلية وتصميم داخلي، من الرياض.</p><div class="so"><a href="https://www.instagram.com/lamaisondoree.sa/">انستجرام</a><a href="https://www.tiktok.com/@lamaisondoree.sa">تيك توك</a><a href="https://www.snapchat.com/add/lamaisondoree">سناب شات</a></div></div>
<nav aria-label="تسوّق"><h2>تسوّق</h2><a href="${r}best/">الأكثر مبيعًا</a>${MENU.map(k => `<a href="${r}c/${k}/">${lat(SECTIONS[k].name)}</a>`).join('')}</nav>
<nav aria-label="تواصل"><h2>تواصل</h2><a href="${wa('السلام عليكم، أحتاج مساعدة في اختيار قطعة.')}" data-wa>واتساب</a><a href="tel:+966533301664"><bdi dir="ltr">+966 53 330 1664</bdi></a><a href="mailto:customercare@lamaisondoree.com">customercare@lamaisondoree.com</a><a href="https://goo.gl/maps/gEGLuHJuoTV7WEYz9">معرض حطين</a><a href="https://maps.app.goo.gl/AUzoGBrgd1hKjKvaA">معرض صحارى مول، بوابة 5</a></nav>
<div class="ft-p"><p>الأسعار شاملة ضريبة القيمة المضافة.</p>${pays('mada', 'visa', 'mc', 'apple', 'tabby', 'tamara')}</div></div></footer>
${co ? '' : `${o.cls === 'pdp' ? '' : `<a class="cob" href="${r}checkout/" data-co hidden><span><b></b><small></small></span><em>إتمام الطلب${icon('prev')}</em></a>`}<nav class="tabs" aria-label="تنقل سريع"><a href="${r || './'}"${o.cls === 'home' ? ' aria-current="page"' : ''}>${icon('home')}الرئيسية</a><button type="button" data-open="menu">${icon('grid')}الأقسام</button><button type="button" data-open="find">${icon('search')}بحث</button><button type="button" data-open="cart">${icon('bag')}السلة<b data-cn hidden></b></button></nav>
<dialog class="sd" id="menu" aria-label="الأقسام"><div class="dr-h"><h2>الأقسام</h2><button type="button" class="ib" data-close aria-label="إغلاق">${icon('x')}</button></div><div class="sd-in">
<div class="mg-g">${tile(r, 'best', 'sm wide')}${MENU.map(k => tile(r, k, 'sm')).join('')}</div>
<div class="mg-l"><a href="${r}all/">كل القطع</a><a href="${r}#looks">غرف كاملة</a><a href="${r}all/?wish=1">المفضلة</a><a href="${r}#map">معارضنا</a></div>
<h3 data-seen-t>ابدأ من الأكثر مبيعًا</h3><ul class="mini" data-seen>${BEST.slice(0, 3).filter(live).map(i => mini(r, BY[i])).join('')}</ul>${link('محتار؟ اسألنا على واتساب', wa('السلام عليكم، أحتاج مساعدة في اختيار قطعة.'), 'ghost full', 'data-wa', 'wa')}</div></dialog>
<dialog class="mg" id="find" aria-label="البحث"><div class="mg-in"><div class="fd-h"><label class="sb">${icon('search')}<span class="vh">ابحث</span><input type="search" id="fq" placeholder="كنبة، فوّاحة، Baobab" autocomplete="off" enterkeyhint="search"></label><button type="button" class="ib" data-close aria-label="إغلاق">${icon('x')}</button></div>
<div class="fd-w" id="fw"><h3>الأكثر بحثًا في الأقسام</h3><p class="tags">${['فوّاحة', 'شمعة', 'ورد', 'كنبة', 'مرآة', 'صندوق هدايا', 'Baobab', 'Assouline'].map(t => `<button type="button" data-term="${t}">${t}</button>`).join('')}</p></div><h3 id="ft-h">الأكثر مبيعًا</h3><ul class="mini big" id="fr"></ul><p class="fd-n" id="fn" hidden></p><a class="mo" id="fa" href="${r}all/">كل القطع${icon('prev')}</a></div></dialog>
${o.vd ? `<dialog class="vd" id="vd" aria-label="فيديو القطعة"><div class="vd-v"><video playsinline muted loop preload="none"></video><span class="vd-n"></span><span class="vd-s">نموذج</span><button type="button" class="ib l" data-vgo="1" aria-label="الفيديو التالي">${icon('prev')}</button><button type="button" class="ib r" data-vgo="-1" aria-label="الفيديو السابق">${icon('next')}</button><button type="button" class="ib pp" aria-label="إيقاف">${icon('pause')}</button><i class="vd-p"></i></div><div class="vd-t"><button type="button" class="ib" data-close aria-label="إغلاق">${icon('x')}</button><div id="vd-in"></div></div></dialog>` : ''}
<dialog class="dr" id="cart" aria-label="السلة"><div class="dr-h"><h2>سلتك</h2><button type="button" class="ib" data-close aria-label="إغلاق">${icon('x')}</button></div><div id="cart-in"></div></dialog>`}
<script src="${r}data.js" defer></script><script src="${r}app.js" defer></script></body></html>`;
  const f = path.join(OUT, file); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html.replace(/[ \t]+$/gm, ''));
}
const mini = (r, p) => `<li><a href="${r}${slug(p)}"><span class="th">${im(r, first(p.vs[0]) + 's', '', 120, 120)}</span><span class="nm"><b>${esc(nm(p))}</b><small>${sar(p.vs[0].price)}</small></span></a></li>`;

/* ---------- videos: one row for each section, each with its own title ---------- */
/* clip: the products it shows, the main one first. The clips are samples made from the store's own photos */
const CLIPS = { pearl: ['1851', '1493'], womenbox: ['3736', '444'], pearl2: ['1851', '1087'], book: ['3662', '6285'], paz: ['6504', '6514'], vony: ['6514', '6504'], black: ['1847', '1493'], paris: ['284', '444'], marrakech: ['6272', '284'], orchid: ['6784', '6793'], urn: ['6786', '6632'], rose: ['6438', '6430'], jar: ['6414', '6413'], jarw: ['6413', '6414'], sofa: ['6694', '6686'], velvet: ['6695', '4547'], fire: ['6722', '2766'], burl: ['6686', '6687'], chair: ['6671', '6687'], barrel: ['6697', '2766'], dining: ['6683', '6658'], dining2: ['6656', '1357'], console: ['6756', '333'], lamp: ['6273', '6276'], lamp2: ['6276', '6273'], mirror: ['6718', '85'], rattan: ['6765', '6756'], gold: ['333', '1731'], jewel: ['4149', '3703'], marina: ['128', '114'], terrace: ['92', '128'] };
const ROWS = {
  best: [['أكثر ما يُطلب،', 'كما هو'], 'شاهد القطعة قبل أن تطلبها، وستجدها جاهزة بجانب الفيديو.', ['pearl', 'womenbox', 'pearl2', 'book']],
  scent: [['لحظة', 'إشعال الشمعة'], '', ['paz', 'black', 'vony', 'paris', 'marrakech']],
  noire: [['ورد', 'تقترب منه'], '', ['orchid', 'urn', 'rose', 'jar', 'jarw']],
  sofas: [['المجلس', 'بعد وصولها'], '', ['sofa', 'velvet', 'terrace']],
  chairs: [['زاويتك', 'من كل جهة'], '', ['chair', 'barrel', 'fire']],
  tables: [['الخشب والحجر', 'عن قرب'], '', ['burl', 'dining', 'dining2', 'console']],
  outdoor: [['من العصر', 'إلى المغرب'], '', ['terrace', 'marina', 'lamp']],
  decor: [['الغرفة', 'بعد اللمسة الأخيرة'], '', ['lamp', 'mirror', 'gold', 'lamp2', 'rattan']],
  gifts: [['ماذا', 'داخل العلبة؟'], '', ['womenbox', 'marrakech', 'jewel', 'book']]
};
const vids = (k, inside) => { const [[a, b], p] = ROWS[k], h = inside ? 'h3' : 'h2'; return `<section class="vids ${inside ? 'ins' : 'sc warm'}" data-vids="${k}" hidden><div${inside ? '' : ' class="w"'}><header class="vh-t rise"><${h}>${a} ${mark(b)}</${h}>${p ? `<p>${p}</p>` : ''}</header><div class="vl-w"></div></div></section>`; };

/* ---------- home ---------- */
/* a row that can be in or out of the order: the word on the pill changes, no tick */
const pickRow = (r, p, q, on, tag = '') => { const v = p.vs[0]; return `<li data-row="${p.id}"><label class="pk"><input type="checkbox" class="vh" ${on ? 'checked ' : ''}data-id="${v.id}" data-q="${q}" data-p="${v.price}"><span class="th">${im(r, first(v) + 's', '', 120, 120)}</span><span class="nm"><b>${tag}${esc(nm(p))}</b><small>${q > 1 ? `${q} × ` : ''}${sar(v.price)}</small></span><span class="pl-t" aria-hidden="true"><i>أضفها</i><i>معك</i></span></label></li>`; };
const look = (r, L, i) => { const it = L.items.filter(([id]) => live(id)), sum = it.reduce((s, [id, q]) => s + BY[id].vs[0].price * q, 0); let n = 0;
  return `<div class="lk" id="lk${i}" role="tabpanel" aria-labelledby="lt${i}"${i ? ' hidden' : ''}><div class="lk-p">${im(r, L.img, `${L.name}، صورة تصوّرية`, L.w, L.h)}${it.map(([id, , s]) => { n++; return s.map(([x, y]) => `<button type="button" class="hs" style="left:${x}%;top:${y}%" data-hs="${id}" aria-label="${esc(nm(BY[id]))}"></button>`).join(''); }).join('')}</div>
<form class="lk-l" data-look><h3>${L.name}</h3><p>${L.line}</p><ul>${it.map(([id, q]) => pickRow(r, BY[id], q, true)).join('')}</ul>
<p class="tot"><span data-n>${it.length} قطع مختارة</span><b data-tot>${sar(sum)}</b></p>${btn('أضف الإطلالة إلى السلة', 'data-addlook')}</form></div>`; };

const FAQ = [
  ['هل الأسعار شاملة الضريبة؟', 'نعم، كل سعر تراه هنا شامل ضريبة القيمة المضافة.'],
  ['متى يصل طلبي؟', 'القطع المتوفرة تصل داخل الرياض خلال 1 إلى 3 أيام، وإلى بقية مدن المملكة خلال 1 إلى 4 أيام عمل. قطع الطلب المسبق تصل خلال 4 إلى 7 أشهر، ويظهر ذلك في صفحة القطعة.'],
  ['كم تكلفة توصيل الأثاث؟', 'توصيل الأثاث مجاني داخل الرياض. خارجها نرسل لك التكلفة لتوافق عليها قبل الشحن.'],
  ['هل يمكنني مشاهدة القطعة قبل الشراء؟', 'نعم، في معرضنا بحي حطين أو صحارى مول. راسلنا على واتساب قبل الزيارة لنتأكد أن القطعة معروضة.'],
  ['هل يمكنني استبدال القطعة؟', 'الاستبدال خلال 7 أيام والاسترجاع خلال 3 أيام، بحالتها الأصلية وتغليفها. العطور والشموع لا تُسترجع بعد استلامها.']
];
const giftList = P.filter(p => ['gifts', 'scent', 'noire'].includes(p.section) && !p.vs[0].out && !p.vs[0].pre);
const faqs = l => `<div class="fq">${l.map(([q, a]) => `<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')}</div>`;
const price = k => num(from(inSec(k)));
/* the hero: [picture, heading, line, button, link, credit, the product in the picture] */
const has = k => fs.existsSync(path.join(OUT, 'img', k + '.webp'));
const SLIDES = [
  ['h-majlis', `بيتك يستحق ${mark('الفخامة')}`, 'أثاث وعطور وجلسات خارجية من دور عالمية، تختارها من هنا ونوصلها إلى بابك.', 'تسوّق الأكثر مبيعًا', 'best/', '', '6723'],
  ['h-scent', `ضيوفك يستحقون ${mark('هذا العطر')}`, `فوّاحات وشموع تسبقك إلى الترحيب بهم، من ${price('scent')} ر.س.`, 'تسوّق العطور والشموع', 'c/scent/', '', '6514'],
  ['h-noire', `ركنك يستحق ${mark('وردًا يدوم')}`, `ورد وأوركيد Côte Noire بملمس طبيعي وعطر فرنسي، من ${price('noire')} ر.س.`, 'تسوّق الورد المعطّر', 'c/noire/', '', '6784'],
  ['h-out', `مساؤك يستحق ${mark('جلسة كهذه')}`, 'جلسات خارجية بحبل منسوج يتحمّل الشمس، للحوش والسطح والشرفة.', 'تسوّق الجلسات الخارجية', 'c/outdoor/', '', '92'],
  ...(has('h-room') ? [['h-room', `معرضنا يستحق ${mark('زيارتك')}`, 'شاهد القطع في مكانها والمس الأقمشة، في حطين أو صحارى مول.', 'موقع المعرض', '#map', ROOMS[1].u]] : [])
];
/* four reasons, each shown by a small picture of what it says */
const EX = BY['3736'].vs[0];
const WHY = r => [
  ['g', `<a href="#homes" class="wy-v"><span class="n">${PLACE.rating}</span>${stars(4)}<small>${PLACE.count} تقييمًا على Google</small></a>`, 'زوّارنا قيّموا المعرض', 'اقرأ ما كتبوه عن القطع وتعامل الفريق، بأسمائهم وكما كتبوه.'],
  ['t', `<span class="wy-v"><i>${icon('bag')}<small>تطلب اليوم</small></i><i>${icon('truck')}<small>1 إلى 3 أيام</small></i><i>${icon('home')}<small>في بيتك</small></i></span>`, 'أثاثك يصلك مجانًا داخل الرياض', 'للقطع المتوفرة. ولبقية المدن نرسل لك التكلفة لتوافق عليها أولًا.'],
  ['p', `<a href="#map" class="wy-v">${im(r, has('g-room1') ? 'g-room1' : 'showroom', '', 900, 680)}<small>حطين</small><small>صحارى مول</small></a>`, 'شاهدها والمسها قبل أن تطلب', 'معرضان في الرياض، وفريق يساعدك في المقاس واللون.'],
  ['s', `<span class="wy-v">${[1, 2, 3, 4].map(i => `<i><bdi>${num(Math.round(EX.price / 4))}</bdi><small>${['اليوم', 'بعد شهر', 'بعد شهرين', 'بعد 3 أشهر'][i - 1]}</small></i>`).join('')}</span>`, 'قسّم طلبك على 4 دفعات', `مع تابي للطلبات حتى 5,000 ر.س. المثال لقطعة بسعر ${num(EX.price)} ر.س.`]
];
const stars = s => `<span class="str" role="img" aria-label="${s} من 5">${[1, 2, 3, 4, 5].map(i => icon('star', i > s ? 'off' : '')).join('')}</span>`;
const by = (l, ...k) => l.filter(p => k.includes(p.kind));
const scentTabs = [['فوّاحات', by(inSec('scent'), 'diffuser').filter(p => !BEST.includes(p.id)).concat(by(inSec('scent'), 'diffuser')).filter((p, i, a) => a.indexOf(p) === i)], ['شموع', by(inSec('scent'), 'candle')]].map(([t, l]) => [t, l.filter(p => !p.vs[0].out).slice(0, 4)]);

page('index.html', { cls: 'home', vd: 1, title: 'La Maison Dorée | أثاث وعطور وجلسات خارجية في الرياض', desc: 'أثاث فاخر وعطور منزلية وورد معطّر وجلسات خارجية من دور عالمية، بسعر واضح وتوصيل داخل الرياض.', pre: [['h-majlis', '(min-width:701px)'], ['h-majlism', '(max-width:700px)']],
  body: r => `<section class="hero" id="hero" aria-roledescription="معرض صور" aria-label="أبرز الأقسام">${SLIDES.map(([a, h, t, c, href, by, id], i) => `<div class="hs-l${i ? '' : ' on'}" role="group" aria-label="${i + 1} من ${SLIDES.length}"${i ? ' inert' : ''}><picture><source media="(max-width:700px)" srcset="${r}img/${a}m.webp">${im(r, a, '', 1300, 980, i ? 'loading="lazy"' : 'fetchpriority="high"')}</picture>${by ? `<a class="cr" href="${by}">الصورة لأحد زوّار المعرض على Google</a>` : ''}<div class="w"><div class="hs-t"><${i ? 'h2' : 'h1'}>${h}</${i ? 'h2' : 'h1'}><p>${lat(t)}</p>${link(c, href[0] === '#' ? href : r + href, 'big')}</div></div>${id && live(id) ? `<div class="hs-p"><a href="${r}${slug(BY[id])}"><b>${esc(nm(BY[id]))}</b>${sar(BY[id].vs[0].price)}</a><button type="button" class="ad" data-add="${BY[id].vs[0].id}" aria-label="أضف ${esc(nm(BY[id]))} إلى السلة">${icon('bag')}<span>أضف للسلة</span></button></div>` : ''}</div>`).join('')}
<div class="hs-c"><div class="w"><button type="button" class="ib" id="hp" aria-label="إيقاف الحركة">${icon('pause')}</button><div class="hs-d">${SLIDES.map((s, i) => `<button type="button" data-hero="${i}" aria-label="الشريحة ${i + 1}"${i ? '' : ' aria-current="true"'}><i></i></button>`).join('')}</div><button type="button" class="ib go" data-hero="prev" aria-label="السابقة">${icon('next')}</button><button type="button" class="ib go" data-hero="next" aria-label="التالية">${icon('prev')}</button></div></div></section>
<section class="w sc bst">${head(`الأكثر ${mark('مبيعًا')}`, 'أضفها إلى سلتك من هنا، أو اطلبها مباشرة بالشراء السريع.', more(r + 'best/', 'كل الأكثر مبيعًا'))}${rail(r, BEST.filter(live).map(i => BY[i]))}</section>
<section class="w sc t0"><h2 class="vh">الأقسام</h2><div class="cts rise">${MENU.map(k => tile(r, k)).join('')}</div></section>
${vids('best')}
<section class="warm why"><ul class="w wy">${WHY(r).map(([k, v, t, x]) => `<li class="wy-${k} rise">${v}<h3>${t}</h3><p>${x}</p></li>`).join('')}</ul></section>
<section class="tint sc" id="looks"><div class="w">${head(`غرفة كاملة ${mark('بضغطة واحدة')}`, 'اختر الإطلالة، وأخرج منها ما لا تحتاجه، والإجمالي يتغيّر معك.', `<div class="rms" role="tablist" aria-label="الإطلالات">${LOOKS.map((L, i) => `<button type="button" role="tab" id="lt${i}" aria-controls="lk${i}" aria-selected="${!i}" data-tab="lk">${im(r, L.img, '', 120, 120)}<span>${L.tab}</span></button>`).join('')}</div>`)}
${LOOKS.map((L, i) => look(r, L, i)).join('')}<p class="nt">صور الغرف تصوّرية، والمقاسات والأسعار في صفحة كل قطعة.</p></div></section>
<section class="w sc">${band(r, 'scent', { cta: 'كل العطور والشموع' })}${vids('scent', 1)}<div class="seg c" role="tablist" aria-label="العطور والشموع">${scentTabs.map(([t], i) => `<button type="button" role="tab" id="st${i}" aria-controls="sb${i}" aria-selected="${!i}" data-tab="sb">${t}</button>`).join('')}</div>${scentTabs.map(([, l], i) => `<div id="sb${i}" role="tabpanel" aria-labelledby="st${i}"${i ? ' hidden' : ''}>${grid(r, l)}</div>`).join('')}</section>
<section class="sc blush"><div class="w">${band(r, 'noire', { cta: 'كل باقات الورد' })}${vids('noire', 1)}${grid(r, NOIRE.filter(live).map(i => BY[i]), 'lap')}</div></section>
<section class="brs"><div class="w"><ul tabindex="0" aria-label="العلامات">${BRANDS.map(b => `<li lang="en" dir="ltr"><a href="${r}all/?q=${encodeURIComponent(b)}">${esc(b)}</a></li>`).join('')}</ul></div></section>
<section class="w sc">${head(`هدية تناسب ${mark('ميزانيتك')}`, 'حدّد المبلغ، ونرشّح لك ما يناسبه.', `<div class="seg" role="tablist" aria-label="ميزانية الهدية">${GIFTS.map(([t], i) => `<button type="button" role="tab" id="gt${i}" aria-controls="gb${i}" aria-selected="${i === 1}" data-tab="gb">${t}</button>`).join('')}</div>`)}
${GIFTS.map(([, a, b], i) => { const seen = {}; const l = giftList.filter(p => p.vs[0].price >= a && p.vs[0].price < b && !BEST.includes(p.id) && !NOIRE.includes(p.id)).filter(p => (seen[p.kind] = (seen[p.kind] || 0) + 1) < 3).slice(0, 4); return `<div id="gb${i}" role="tabpanel" aria-labelledby="gt${i}"${i === 1 ? '' : ' hidden'}>${grid(r, l)}</div>`; }).join('')}</section>
<section class="sc warm" id="homes"><div class="w">${head(`من تجارب عملائنا مع ${mark('لاميزون')}`, 'كلمات كتبها زوّار معرضنا على خرائط Google، كما هي.', `<a class="gr" href="${PLACE.url}"><b>${PLACE.rating}</b><span>${stars(4)}<small>من ${PLACE.count} تقييمًا على Google</small></span></a>`)}
<div class="rail"><ul class="hm row" tabindex="0" aria-label="تقييمات من Google">${GOOGLE.map(g => `<li${g.ph && has('g-' + g.ph) ? '' : ' class="tx"'}>${g.ph && has('g-' + g.ph) ? im(r, 'g-' + g.ph, `صورة نشرها ${g.n} من المعرض`, 640, 480) : ''}<div>${stars(5)}<q${g.en ? ' lang="en" dir="ltr"' : ''}>${esc(g.t)}</q><p class="wh"><i aria-hidden="true">${esc(g.n[0].toUpperCase())}</i><span><b><bdi>${esc(g.n)}</bdi></b><small>${g.w}، على Google</small></span><a href="${g.u}" aria-label="تقييم ${esc(g.n)} على Google">اقرأه هناك</a></p></div></li>`).join('')}</ul><div class="rl-c"><i></i><button type="button" class="ib" data-rail="-1" aria-label="السابق">${icon('next')}</button><button type="button" class="ib" data-rail="1" aria-label="التالي">${icon('prev')}</button></div></div>
<p class="nt">مختارات من ${PLACE.count} تقييمًا. <a href="${PLACE.url}">اقرأها كلها على Google</a></p></div></section>
<section class="w sc" id="map">${head(`زورونا في ${mark('المعرض')}`, 'شاهد القطع عن قرب، والمس الأقمشة، واسأل الفريق عن المقاس واللون.')}<div class="mp"><div class="mp-m">${im(r, has('g-front') ? 'g-front' : 'showroom', '', 900, 700)}<iframe data-src="${PLACE.map}" title="موقع معرض حطين على خرائط Google" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
<div class="mp-t"><h3>معرض حطين</h3><p class="mp-r"><b>${PLACE.rating}</b>${stars(4)}<small>${PLACE.count} تقييمًا</small></p><ul><li>${icon('pin')}${PLACE.address}</li><li>${icon('phone')}<a href="tel:${PLACE.phone.replace(/ /g, '')}"><bdi dir="ltr">${PLACE.phone}</bdi></a></li><li>${icon('store')}<span>وأيضًا في <a href="${MALL.url}">${MALL.name}</a></span></li></ul>
${has('g-room1') ? `<div class="mp-p">${ROOMS.map(x => `<a href="${x.u}">${im(r, x.k, 'المعرض من الداخل، صورة لأحد الزوّار على Google', 640, 480)}</a>`).join('')}</div><p class="mp-c">الصور لزوّار المعرض على Google</p>` : ''}<div class="bs">${link('ابدأ الاتجاهات', PLACE.dir, '', '', 'pin')}${link('احجز استشارة تصميم', wa('السلام عليكم، أرغب في حجز استشارة تصميم لبيتي.'), 'ghost', 'data-wa', 'wa')}</div></div></div></section>
<section class="warm sc"><div class="w qa">${head(`قبل أن ${mark('تطلب')}`, 'إجابات أكثر ما يسألنا عنه العملاء.')}${faqs(FAQ)}</div></section>` });

/* ---------- section pages and the full list ---------- */
const kindsOf = l => [...new Set(l.map(p => p.kind))];
const listing = (r, l, top, search) => `<section class="w pt">${top}</section>
<section class="w ls">${search ? `<label class="sb">${icon('search')}<span class="vh">ابحث</span><input type="search" id="q" placeholder="ابحث عن كنبة أو فوّاحة أو ماركة" autocomplete="off"></label>` : ''}${kindsOf(l).length > 1 ? `<div class="kd" role="group" aria-label="النوع"><button type="button" aria-pressed="true" data-k=""><span class="all">${l.length}</span>الكل</button>${kindsOf(l).map(k => `<button type="button" aria-pressed="false" data-k="${k}"><span>${im(r, first(l.find(p => p.kind === k).vs[0]) + 's', '', 120, 120)}</span>${KINDS[k]}</button>`).join('')}</div>` : ''}
<div class="fl"><p id="cnt" role="status">${l.length} قطعة</p><label class="so-l">ترتيب <select id="sort"><option value="">الأنسب</option><option value="up">السعر من الأقل</option><option value="down">السعر من الأعلى</option></select></label></div>${grid(r, l, 'full', { eager: 1 })}<div class="em" id="em" hidden><h2>لم نجد قطعة بهذا الوصف</h2><p>جرّب كلمة أبسط مثل «كنبة» أو «شمعة»، أو أرسل لنا ما تبحث عنه.</p><div class="bs">${btn('اعرض كل القطع', 'id="clr"')}${link('اسألنا على واتساب', wa('السلام عليكم، أبحث عن قطعة ولم أجدها في الموقع.'), 'ghost', 'data-wa', 'wa')}</div></div></section>
<section class="w sc t0" data-seen-s hidden>${head(`شاهدتها ${mark('مؤخرًا')}`, '')}<ul class="mini wide" data-seen></ul></section>`;
const order = l => [...l].sort((a, b) => (a.vs[0].out - b.vs[0].out) || (BEST.includes(b.id) - BEST.includes(a.id)) || gal(b.vs[0]).length - gal(a.vs[0]).length);
const others = (r, k) => `<section class="w sc">${head(`أكمل ${mark('جولتك')}`, '')}<div class="cts four">${MENU.filter(x => x !== k).slice(0, 4).map(x => tile(r, x)).join('')}</div></section>`;
for (const k of MENU) { const s = SECTIONS[k]; page(`c/${k}/index.html`, { sec: k, vd: 1, title: `${s.name} | La Maison Dorée`, desc: s.line, body: r => listing(r, order(inSec(k)), band(r, k, { h1: 1 })) + vids(k) + others(r, k) }); }
const tops = BEST.filter(live).map(i => BY[i]);
page('best/index.html', { sec: 'best', vd: 1, title: 'الأكثر مبيعًا | La Maison Dorée', desc: TOP.line, body: r => listing(r, tops, band(r, 'best', { h1: 1 })) + vids('best') + others(r, '') });
page('all/index.html', { title: 'كل القطع | La Maison Dorée', desc: 'كل قطع La Maison Dorée في مكان واحد.', body: r => listing(r, order(P), `<div class="pl-h"><nav class="crumb" aria-label="المسار"><a href="${r}">الرئيسية</a><span>كل القطع</span></nav><h1>كل القطع</h1><p>ابحث بالاسم أو الماركة أو اللون.</p></div>`, true) });

/* ---------- checkout: one page ---------- */
const AREA = ['الرياض', 'مكة المكرمة', 'المدينة المنورة', 'المنطقة الشرقية', 'القصيم', 'عسير', 'تبوك', 'حائل', 'الحدود الشمالية', 'جازان', 'نجران', 'الباحة', 'الجوف'];
const fld = (id, label, attr, o = {}) => `<p class="fd ${o.c || ''}"><label for="${id}">${label}${o.opt ? ' <small>(اختياري)</small>' : ''}</label>${o.el || `<input id="${id}" name="${id}" ${attr}${o.opt ? '' : ' required'}>`}<span class="er" id="${id}-e" hidden></span></p>`;
/* key, name, line under it, what opens when it is chosen, short name, logos */
const PAYS = [
  ['card', 'بطاقة مدى أو ائتمانية', 'مدى وفيزا وماستركارد', `${icon('shield')}<p>بعد التأكيد تفتح صفحة البنك الآمنة لتكتب بيانات بطاقتك هناك. لا نراها ولا نحفظها.</p>`, 'بطاقة', ['mada', 'visa', 'mc']],
  ['apple', 'Apple Pay', 'بلمسة واحدة من جهازك', `${icon('phone')}<p>يظهر لك Apple Pay بعد التأكيد، وتوافق ببصمتك أو وجهك.</p>`, '', ['apple']],
  ['tabby', 'قسّمها على 4 مع تابي', '', '<ol class="t4" id="t4"></ol>', '4 دفعات', ['tabby']],
  ['tamara', 'قسّمها مع تمارا', 'تظهر لك الخطة قبل التأكيد', `${icon('swap')}<p>تختار الخطة التي تناسبك في صفحة تمارا قبل تسجيل الطلب.</p>`, 'تقسيط', ['tamara']],
  ['cod', 'الدفع عند الاستلام', 'للقطع المتوفرة داخل الرياض', `${icon('truck')}<p>تدفع عندما تصلك القطعة، بعد أن نتصل بك لتأكيد الموعد.</p>`, 'عند الاستلام', []]
];
const sec = (n, t, s, x) => `<section class="bx-c" data-st="${n}"><header><i>${n}${icon('check')}</i><div><h2>${t}</h2>${s ? `<p class="hn">${s}</p>` : ''}</div></header>${x}</section>`;
page('checkout/index.html', { cls: 'co', title: 'إتمام الطلب | La Maison Dorée', desc: 'أكمل طلبك في صفحة واحدة.',
  body: r => `<div class="w"><div class="co-h"><h1>إتمام الطلب</h1><ol class="stp" id="stp" aria-label="خطوات الطلب">${['بياناتك', 'التوصيل', 'الدفع'].map((t, i) => `<li data-s="${i + 1}"><i>${i + 1}${icon('check')}</i>${t}</li>`).join('')}</ol></div><div class="co-g" id="co" hidden><form id="cf" novalidate>
<section class="bx-c ex"><h2>الدفع السريع</h2><button type="button" class="ap" data-ap aria-label="ادفع الآن بواسطة Apple Pay"><span>ادفع بـ</span>${LOGOS.apple}</button><p class="or"><span>أو أكمل بياناتك</span></p></section>
${sec(1, 'بياناتك', 'لا تحتاج إلى إنشاء حساب.', `<div class="fg">${fld('name', 'الاسم الكامل', 'autocomplete="name"')}${fld('tel', 'رقم الجوال', 'type="tel" inputmode="tel" dir="ltr" autocomplete="tel" placeholder="05xxxxxxxx"')}${fld('mail', 'البريد الإلكتروني', 'type="email" inputmode="email" dir="ltr" autocomplete="email"', { opt: 1, c: 'wd' })}</div>`)}
${sec(2, 'أين نوصلها؟', '', `<div class="fg">${fld('area', 'المنطقة', '', { el: `<select id="area" name="area" autocomplete="address-level1">${AREA.map(a => `<option>${a}</option>`).join('')}</select>` })}${fld('city', 'المدينة', 'autocomplete="address-level2" value="الرياض"')}${fld('addr', 'الحي والشارع ورقم المبنى', 'autocomplete="street-address"', { c: 'wd' })}${fld('near', 'علامة قريبة تسهّل الوصول', '', { opt: 1, c: 'wd' })}</div><p class="shp" id="shp">${icon('truck')}<span></span></p>
<label class="tgl"><input type="checkbox" class="vh" id="gift"><i></i><span><b>هذا الطلب هدية</b><small>نغلّفها ونكتب رسالتك على البطاقة</small></span></label><div class="fg" id="gf" hidden>${fld('gto', 'إلى', '', { opt: 1 })}${fld('gfr', 'من', '', { opt: 1 })}${fld('gms', 'رسالتك', '', { opt: 1, c: 'wd', el: '<textarea id="gms" name="gms" rows="3" maxlength="200"></textarea>' })}</div>`)}
${sec(3, 'كيف تحب أن تدفع؟', '', `<div class="py">${PAYS.map(([k, t, s, w, , l], i) => `<div class="po-w"><label class="po"><input type="radio" name="pay" value="${k}"${i ? '' : ' checked'}><i></i><span><b>${t}</b><small${k === 'tabby' ? ' id="tq"' : ''}>${s}</small></span>${l.length ? pays(...l).replace(' aria-label="طرق الدفع"', '') : icon('box')}</label><div class="po-x"><div><div class="po-i">${w}</div></div></div></div>`).join('')}</div>`)}
<div class="pay-b"><button type="submit" class="btn big full" id="pay"><span>أكّد الطلب</span></button></div><p class="hn c">هذه معاينة للتصميم: لا يُخصم أي مبلغ، ولا تُحفظ بياناتك.</p></form>
<aside class="sm-b" aria-label="ملخص الطلب"><details open id="sm"><summary><span>طلبك</span><b id="s-t"></b>${icon('down')}</summary><ul class="ci" id="s-l"></ul></details><dl id="s-s"></dl><div class="up" id="s-u" hidden><h3>يكمل طلبك</h3><ul class="mt-l"></ul></div><ul class="as"><li>${icon('shield')}<span><b>دفع آمن</b>بتحقق البنك قبل أي خصم</span></li><li>${icon('swap')}<span><b>استبدال خلال 7 أيام</b>للقطع القابلة للاستبدال</span></li><li>${icon('store')}<span><b>معرضان في الرياض</b>${PLACE.rating} من 5 على Google من ${PLACE.count} تقييمًا</span></li><li>${icon('wa')}<a href="${wa('السلام عليكم، أحتاج مساعدة في إتمام طلبي.')}" data-wa><b>تحتاج مساعدة؟</b>نرد عليك في واتساب</a></li></ul></aside></div>
<div class="ok" id="ok" hidden tabindex="-1"></div><div class="em" id="ce" hidden><h2>سلتك فارغة</h2><p>اختر قطعة، وستجدها هنا جاهزة لإتمام الطلب.</p><div class="bs">${link('تصفّح الأكثر مبيعًا', r + 'best/')}</div><ul class="mini wide">${BEST.slice(0, 4).filter(live).map(i => mini(r, BY[i])).join('')}</ul></div></div>` });

/* ---------- product pages ---------- */
const CAP = { p: 'في المكان', m: 'صورة تصوّرية', s: 'المقاسات' };
const CARE = { velvet: 'نظّف الغبار بفرشاة ناعمة في اتجاه الوبر، وجفّف أي انسكاب فورًا بقطعة قماش دون فرك.', stone: 'امسح بقطعة رطبة وصابون محايد، وابتعد عن الخل والليمون.', wood: 'امسح بقطعة شبه جافة، وأبعد القطعة عن الشمس المباشرة.', metal: 'امسح بقطعة ناعمة جافة، دون مواد كاشطة.', weave: 'اغسل الحبل بالماء وصابون خفيف، واحفظ الوسائد وقت المطر والغبار.', leather: 'امسح بقطعة ناعمة جافة، وابتعد عن الماء الزائد.', candle: 'في أول إشعال اتركها حتى يذوب السطح كاملًا، وقصّ الفتيل إلى نصف سنتيمتر قبل كل مرة.', diffuser: 'اقلب الأعواد مرة في الأسبوع، وأبعدها عن المكيّف والشمس.', flowers: 'رشّ القليل من عطر البتلات كلما أردت تجديد الرائحة.' };
const vname = v => [COLORS[v.color]?.[0], SIZES[v.size]?.[0]].filter(Boolean).join('، ');
const eta = (p, v) => v.out ? '' : v.pre ? 'طلب مسبق، تصل خلال 4 إلى 7 أشهر' : 'تصل داخل الرياض خلال 1 إلى 3 أيام';
const dims = v => (v.dims || []).some(Boolean) ? [['العرض', v.dims[0]], ['العمق', v.dims[1]], ['الارتفاع', v.dims[2]]].filter(x => x[1]) : [];
const drawing = v => { const [w, d, h] = v.dims || []; if (!w || !h) return ''; const D = (d || 0) * .32, H = Math.max(h, 200), k = Math.min(300 / (w + D), 190 / (H + D)), s = x => x * k, x = 60, b = 232, y = b - s(h), dx = s(D), dy = dx * .6, X = x + s(w) + dx + 34;
  return `<svg class="dw" viewBox="0 0 ${Math.round(X + s(90) + 20)} 276" role="img" aria-label="رسم بالمقاسات بجانب باب 90 في 200 سم" direction="ltr"><path class="sd" d="M${x} ${y}l${dx} ${-dy}h${s(w)}l${-dx} ${dy}zM${x + s(w)} ${y}l${dx} ${-dy}v${s(h)}l${-dx} ${dy}z"/><rect x="${x}" y="${y}" width="${s(w)}" height="${s(h)}"/><path class="dr-l" d="M${X} ${b}V${b - s(200)}h${s(90)}V${b}M10 ${b}H${X + s(90) + 12}"/><text x="${x + s(w) / 2}" y="${b + 24}" text-anchor="middle">${w}</text><text x="${x - 10}" y="${y + s(h) / 2 + 5}" text-anchor="end">${h}</text>${d ? `<text x="${x + s(w) + dx / 2 + 6}" y="${b + 24}" text-anchor="middle">${d}</text>` : ''}<text class="s" x="${X + s(45)}" y="${b + 24}" text-anchor="middle">باب 90×200</text></svg>`; };
const slides = (r, p, v) => gal(v).map(([k, t], i) => `<figure class="f-${t}${NOTES[k]?.s < 1 ? ' in' : ''}">${im(r, k, i ? `${nm(p)}، ${CAP[t] || 'صورة إضافية'}` : nm(p), 1000, 1000, i ? 'loading="lazy"' : 'fetchpriority="high"')}${notes(k)}${i && CAP[t] ? `<figcaption>${CAP[t]}</figcaption>` : ''}</figure>`).join('');

for (const p of P) {
  const v = p.vs[0], s = SECTIONS[p.section], rel = (RELATED[p.id] || []).filter(live).map(i => BY[i]);
  const mates = rel.filter(x => x.vs.length).slice(0, 2);
  const like = P.filter(x => x !== p && x.section === p.section && !mates.includes(x) && !x.vs[0].out).sort((a, b) => (b.kind === p.kind) - (a.kind === p.kind) || Math.abs(a.vs[0].price - v.price) - Math.abs(b.vs[0].price - v.price)).slice(0, 4);
  const cols = [...new Set(p.vs.map(x => x.color))].filter(Boolean), szs = [...new Set(p.vs.map(x => x.size))].filter(Boolean);
  const noRet = p.noReturn || ['scent', 'noire'].includes(p.section), care = CARE[p.kind] || CARE[(p.mats || []).find(m => CARE[m])];
  const row = (k, x) => (x ? `<div><dt>${k}</dt><dd>${x}</dd></div>` : '');
  page(`${slug(p)}index.html`, { sec: p.section, cls: 'pdp', title: `${nm(p)} | ${p.brand} | La Maison Dorée`, desc: p.line[0], pre: [[first(v)]],
    ld: { '@context': 'https://schema.org', '@graph': [{ '@type': 'Product', name: nm(p), description: p.desc[0], brand: { '@type': 'Brand', name: p.brand }, sku: v.sku, offers: { '@type': 'Offer', price: (v.price / 100).toFixed(2), priceCurrency: 'SAR', availability: 'https://schema.org/' + (v.out ? 'OutOfStock' : v.pre ? 'PreOrder' : 'InStock') } }, { '@type': 'BreadcrumbList', itemListElement: [['الرئيسية'], [s.name], [nm(p)]].map(([n], i) => ({ '@type': 'ListItem', position: i + 1, name: n })) }] },
    body: r => `<div class="w"><nav class="crumb" aria-label="المسار"><a href="${r}">الرئيسية</a><a href="${r}c/${p.section}/">${lat(s.name)}</a><span>${esc(nm(p))}</span></nav>
<div class="pd" data-pid="${p.id}"><div class="gl"><div class="gm-w"><div class="gm" id="gm" tabindex="0" aria-label="صور القطعة">${slides(r, p, v)}</div><button type="button" class="ar nx" id="gn" aria-label="الصورة التالية">${icon('prev')}</button><button type="button" class="ar pv" id="gp" aria-label="الصورة السابقة">${icon('prev')}</button><span class="gc" id="gc" aria-hidden="true"></span></div><div class="gt" id="gt"></div></div>
<div class="bx"><div class="bx-t"><bdi lang="en" class="bn">${esc(p.brand)}</bdi>${badge(p, 1)}</div><h1>${esc(nm(p))}</h1><a class="rl" href="#reviews" data-rl hidden>${rt(p.id)}<u>اقرأ التقييمات</u></a><p class="ln">${p.line[0]}</p>
<div class="pb"><p class="pr" id="pr">${sar(v.price)}</p><p class="tb"><span id="q4">${split(v, 'اسألنا عن خيارات التقسيط لهذه القطعة')}</span><span class="vat">السعر شامل الضريبة</span></p></div>
${cols.length > 1 ? `<fieldset class="op"><legend>اللون: <b id="cn">${COLORS[v.color][0]}</b></legend>${cols.map(c => `<label class="cl" title="${COLORS[c][0]}"><input type="radio" name="color" value="${c}"${c === v.color ? ' checked' : ''}><i style="background:${COLORS[c][2]}"></i><span class="vh">${COLORS[c][0]}</span></label>`).join('')}</fieldset>` : ''}${szs.length > 1 ? `<fieldset class="op"><legend>المقاس</legend>${szs.map(z => `<label class="sz"><input type="radio" name="size" value="${z}"${z === v.size ? ' checked' : ''}><span>${SIZES[z][0]}</span></label>`).join('')}</fieldset>` : ''}
<p class="av" id="av">${v.out ? 'غير متوفرة حاليًا' : eta(p, v)}</p>
<div class="by" id="by">${btn(v.out ? 'غير متوفرة' : 'أضف إلى السلة', `id="add" data-add="${v.id}"${v.out ? ' disabled' : ''}`, 'big', 'bag')}${btn('شراء سريع', `id="now" data-now="${v.id}"${v.out ? ' disabled' : ''}`, 'big gold', 'bolt')}<button type="button" class="ib hrt" data-wish="${p.id}" aria-pressed="false" aria-label="أضف إلى المفضلة">${icon('heart')}</button></div>
<div class="by-p">${pays('mada', 'visa', 'mc', 'apple', 'tabby', 'tamara')}<a class="wl" id="alt" href="#" data-wa target="_blank" rel="noopener">${icon('wa')}اسأل عنها على واتساب</a></div>
${mates.length ? `<form class="mt" data-look><div class="mt-h"><h2>أكملها مع</h2><p class="stk" aria-hidden="true"><span class="th">${im(r, first(v) + 's', '', 120, 120)}</span>${mates.map(x => `<span class="th" data-st="${x.vs[0].id}">${im(r, first(x.vs[0]) + 's', '', 120, 120)}</span>`).join('')}</p></div><ul class="mt-l">${mates.map(x => pickRow(r, x, 1, false)).join('')}</ul><div class="mt-f" data-mt><div><p class="tot"><span>مع هذه القطعة</span><b data-tot data-base="${v.price}"></b></p>${btn('أضفها معًا إلى السلة', `data-addlook data-with="${v.id}"`)}</div></div></form>` : ''}
<ul class="pm"><li>${icon('truck')}<span><b>${p.furn ? 'توصيل مجاني داخل الرياض' : 'توصيل لكل مدن المملكة'}</b><small>${p.furn ? 'خارجها نرسل لك التكلفة قبل الشحن' : 'مجاني للطلبات من 1,500 ر.س'}</small></span></li><li>${icon('swap')}<span><b>${noRet ? 'فحص عند الاستلام' : 'استبدال خلال 7 أيام'}</b><small>${noRet ? 'أبلغنا خلال 48 ساعة إن وصلت متضررة' : 'بحالتها الأصلية وتغليفها'}</small></span></li><li>${icon('store')}<span><b>معرضان في الرياض</b><small>حطين وصحارى مول</small></span></li></ul></div></div></div>
<section class="warm sc tb-s"><div class="w n"><div class="seg c" role="tablist" aria-label="معلومات القطعة">${['لماذا ستحبها', dims(v).length ? 'التفاصيل والمقاسات' : 'التفاصيل', 'التوصيل والاستبدال'].map((t, i) => `<button type="button" role="tab" id="it${i}" aria-controls="in${i}" aria-selected="${!i}" data-tab="in">${t}</button>`).join('')}</div>
<div class="tp" id="in0" role="tabpanel" aria-labelledby="it0"><p class="lead">${p.desc[0]}</p>${care ? `<h3>العناية بها</h3><p>${care}</p>` : ''}</div>
<div class="tp" id="in1" role="tabpanel" aria-labelledby="it1" hidden><div class="dt"><dl id="dl">${dims(v).map(([k, x]) => row(k, `<bdi>${x}</bdi> سم`)).join('')}${row('الوزن', v.kg && `<bdi>${v.kg}</bdi> كغ`)}${row('الخامة', p.material && esc(p.material[0]))}${row('الرائحة', p.scent && esc(p.scent[0]))}${row('الحجم', p.volume && `<span id="vol">${esc(SIZES[v.size]?.[0] || p.volume[0])}</span>`)}${row('يشمل', p.includes && esc(p.includes[0]))}${row('بلد المنشأ', p.origin && esc(p.origin[0]))}${row('الماركة', `<bdi lang="en">${esc(p.brand)}</bdi>`)}${row('كود القطعة', `<bdi id="sku">${v.sku}</bdi>`)}</dl><div id="dw">${p.furn ? drawing(v) : ''}</div></div>${p.furn ? '<p class="wn">قبل الطلب، قِس الباب والممر والمصعد. الباب في الرسم 90 × 200 سم للمقارنة.</p>' : ''}</div>
<div class="tp" id="in2" role="tabpanel" aria-labelledby="it2" hidden>${faqs([FAQ[1], FAQ[2], noRet ? ['هل يمكنني استرجاعها؟', 'هذه القطعة لا تُسترجع ولا تُستبدل بعد استلامها. إذا وصلت متضررة أو مختلفة، أبلغنا خلال 48 ساعة مع صورة.'] : FAQ[4]])}</div></div></section>
<section class="w sc" id="reviews" hidden>${head(`آراء من ${mark('جرّبوها')}`, '')}<div id="rv"></div></section>
<section class="w sc t0">${head(`قطع قد ${mark('تعجبك')}`, '', more(`${r}c/${p.section}/`, 'كل القسم'))}${grid(r, like)}</section>
<section class="w sc t0" data-seen-s hidden>${head(`شاهدتها ${mark('مؤخرًا')}`, '')}<ul class="mini wide" data-seen></ul></section>
<div class="sk" id="sk"><div class="w"><span class="th">${im(r, first(v) + 's', '', 120, 120)}</span><p><b>${esc(nm(p))}</b><span id="pr2">${sar(v.price)}</span></p>${btn('أضف إلى السلة', `id="add2" data-add="${v.id}"${v.out ? ' disabled' : ''}`)}</div></div>
<script type="application/json" id="vs">${JSON.stringify(p.vs.map(x => ({ id: x.id, c: x.color, z: x.size, s: SIZES[x.size]?.[0], p: x.price, k: x.sku, o: x.out ? 1 : 0, e: eta(p, x), g: slides(r, p, x), d: dims(x), w: x.kg || 0, dw: p.furn ? drawing(x) : '' }))).replace(/</g, '\\u003c')}</script>` });
}

/* ---------- shared files ---------- */
const data = Object.fromEntries(Object.values(VAR).map(v => [v.id, [v.p.id, nm(v.p) + (v.p.vs.length > 1 && vname(v) ? `، ${vname(v)}` : ''), v.price, first(v) + 's', v.sku, v.p.furn ? 1 : 0, ...(v.p.vs.length > 1 ? [v.color, v.size] : ['', '']), v.out ? 1 : 0, eta(v.p, v)]]));
/* colours and sizes for the small window that asks before a piece with choices goes in the cart */
const multi = P.filter(p => p.vs.length > 1).flatMap(p => p.vs), names = (all, k, f) => Object.fromEntries([...new Set(multi.map(v => v[k]))].filter(x => all[x]).map(x => [x, f(all[x])]));
/* search: [product, name, brand, lowest price, picture, words]; rel: what goes with a piece; quick: small pieces to suggest in the cart */
const find = P.map(p => [p.id, nm(p), p.brand, p.vs[0].price, first(p.vs[0]) + 's', [KINDS[p.kind], SECTIONS[p.section].name, p.name[1], ...p.vs.map(x => COLORS[x.color]?.[0] || '')].join(' '), p.section, p.kind]);
const relMap = Object.fromEntries(P.map(p => [p.id, (RELATED[p.id] || []).filter(live).map(i => BY[i].vs[0].id)]).filter(x => x[1].length));
const quick = [...BEST, '6414', '6438', '3928', '284', '6285'].filter(live).map(i => BY[i].vs[0].id);
const icons = Object.fromEntries(['star', 'plus', 'minus', 'wa', 'bag', 'x', 'pause', 'play', 'prev', 'next', 'bolt', 'shield', 'truck', 'check', 'box'].map(k => [k, I[k]]));
fs.writeFileSync(path.join(OUT, 'data.js'), `window.LMD=${JSON.stringify({ v: data, find, rel: relMap, quick, best: BEST.filter(live), clips: Object.fromEntries(Object.entries(CLIPS).map(([k, l]) => [k, l.filter(i => VAR[i])])), rows: Object.fromEntries(Object.entries(ROWS).map(([k, x]) => [k, x[2]])), cl: names(COLORS, 'color', c => [c[0], c[2]]), sz: names(SIZES, 'size', z => z[0]), area: AREA, pays: PAYS.map(([k, t, , , w, l]) => [k, w, t, l.map(x => LOGOS[x]).join('')]), tabby: LOGOS.tabby, i: icons, pixel: cfg.pixels.meta, wa: cfg.whatsapp, free: cfg.freeDeliveryFrom * 100, fee: cfg.deliveryFee * 100 })};\n`);
for (const f of ['theme.css', 'app.js']) fs.copyFileSync(here(f), path.join(OUT, f));
fs.copyFileSync(path.join(ROOT, 'src/shop/icon.svg'), path.join(OUT, 'icon.svg'));
const used = new Set(); (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (/\.(html|js)$/.test(e.name)) for (const m of fs.readFileSync(f, 'utf8').matchAll(/([\w-]+)\.webp|"([\w-]+)"/g)) used.add(m[1] || m[2]); } })(OUT);
const pics = fs.readdirSync(path.join(OUT, 'img')).map(f => f.slice(0, -5));
console.log(`${P.length} products, prices of ${LIVE.date}. Unused pictures: ${pics.filter(f => !used.has(f)).join(' ') || 'none'}`);
