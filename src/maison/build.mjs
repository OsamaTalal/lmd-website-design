// node src/maison/build.mjs  ->  maison/
import fs from 'node:fs';
import { INFO, FAQ } from '../lp/info.mjs';
import { LOGOS } from '../shop/logos.mjs';
import { PLACE, MALL, GOOGLE } from '../shop/google.mjs';
const D = new URL('.', import.meta.url).pathname, OUT = D + '../../maison/', read = f => fs.readFileSync(D + f, 'utf8'), json = f => JSON.parse(read(f));
const WA = '966533301664', PHONE = '+966 53 330 1664', MAIL = 'customercare@lamaisondoree.com';

// the short delivery promise on the strip, the cards and the product page. The terms still need the client's word: change the wording here
const FREE_T = 'توصيل مجاني';
// ---------- what the store sells, in the order the shelves show it
const DEPTS = {
  living: { n: 'غرفة المعيشة', d: 'كنب وكراسي وطاولات تُختار معًا، من مجلس الضيوف إلى ركن القراءة.', pic: 't-living', feat: ['مجلس كامل من خمس قطع', '#sets'], k: { sofa: ['كنب', 6723], chair: ['كراسي', 6671], coffee: ['طاولات قهوة', 6686], side: ['طاولات جانبية', 6707], console: ['كونسول وخزائن', 6756], pouf: ['بوف ومقاعد', 6704] } },
  dining: { n: 'غرفة الطعام', d: 'طاولات لأربعة ولعشرة، وكراسيها، وما يُقدَّم عليها.', pic: 't-dining', feat: ['سفرة كاملة لستة أشخاص', '#sets'], k: { dtable: ['طاولات طعام', 6706], dchair: ['كراسي طعام', 6688], bar: ['كراسي بار', 6690], serve: ['عربات وتقديم', 6761] } },
  bedroom: { n: 'غرفة النوم', d: 'أسرّة وكومودينو وتسريحات ومقاعد لطرف السرير.', pic: 't-bedroom', k: { bed: ['أسرّة', 2844], night: ['كومودينو', 1826], dresser: ['تسريحات وأدراج', 2862], bench: ['مقاعد طرف السرير', 2884] } },
  outdoor: { n: 'الجلسات الخارجية', d: 'كنب وكراسي استرخاء ومظلات، بخامات تتحمّل الشمس والماء.', pic: 't-outdoor', feat: ['جلسة Marina الخارجية', '#sets'], k: { osofa: ['كنب خارجي', 92], ochair: ['كراسي خارجية', 114], lounger: ['كراسي استرخاء', 4922], otable: ['طاولات خارجية', 128], shade: ['مظلات', 3800], oextra: ['وسائد وفوانيس', 1508] } },
  lighting: { n: 'الإضاءة', d: 'ثريات وإضاءة سقف وأباجورات، ومصابيح لاسلكية تنتقل معك.', pic: 't-lighting', k: { ceiling: ['سقف وجدار', 5420], lamp: ['أباجورات ومصابيح', 3362] } },
  rugs: { n: 'السجاد', d: 'سجاد منسوج للمجلس وغرفة النوم والمدخل.', pic: 't-rugs', k: { rug: ['سجاد', 6700] } },
  hospitality: { n: 'الضيافة والديكور', d: 'ترامس وصواني من الجلد الإيطالي، وورد وفازات.', pic: 't-hospitality', k: { flask: ['ترامس', 2214], tray: ['صواني', 2118], cup: ['شاي وقهوة', 5172], flower: ['ورد معطّر', 6793], vase: ['فازات وقطع ديكور', 3436] } },
  scents: { n: 'العطور والهدايا', d: 'فوّاحات وشموع من Baobab وCôte Noire، وصناديق جاهزة للإهداء.', pic: 't-scents', k: { scent: ['فوّاحات', 457], candle: ['شموع', 1493], gift: ['هدايا', 3736] } }
};
const BEST = ['457', '2214', '1087', '3736', '3362', '1851', '3662'];   // the store's best sellers, same list as shop/
// the colour behind each department's picture, taken from its set (scenes/scenes.py)
const TONE = d => d == 'lighting' ? '#3b302a' : '#f0ebe4', DARK = ['lighting'];
// Banners are the store's own photographs, cut by scenes/photos.py: hw- wide, ht- tall, bc- card, t- tile. The words sit in the middle, over the picture
const SLIDES = [
  { sc: 'living', alt: 'كنبة مخملية بنية مقسّمة بمربعات على سجادة فاتحة أمام جدار من الخشب', t: 'مجلس <mark>يليق بضيوفك</mark>', p: 'كنب وكراسي وطاولات من دور أوروبية، <b>جاهزة للتوصيل</b>.', go: ['تسوّق غرفة المعيشة', 'living/'] },
  { sc: 'chairs', alt: 'كرسي أبيض بذراعين من الخشب بجانبه طاولة جانبية', t: 'كراسي <mark>تليق بركنك المفضل</mark>', p: 'من كرسي القراءة إلى كرسي المجلس، <b>بتوصيل مجاني</b>.', go: ['تسوّق الكراسي', 'living/#chair'] },
  { sc: 'scents', alt: 'شمعة في وعاء طيني مفتوح وبجانبها غطاؤها المخروطي', t: 'عطر <mark>يستقبل ضيوفك</mark>', p: 'فوّاحات وشموع وصناديق هدايا، <b>تصلك خلال 1 إلى 3 أيام</b> داخل الرياض.', go: ['تسوّق العطور والهدايا', 'scents/'] },
  { sc: 'dining', alt: 'طاولة طعام بلون الجوز حولها كراسي فاتحة', t: 'سفرة <mark>تجمع البيت كله</mark>', p: 'طاولات وكراسي وإضاءة <b>تُختار معًا</b>.', go: ['تسوّق غرفة الطعام', 'dining/'] },
  { sc: 'outdoor', alt: 'سرير خارجي بستائر بيضاء على حافة مسبح يطل على البحر', t: 'جلستك الخارجية <mark>جاهزة للموسم</mark>', p: 'خامات تتحمّل الشمس والماء، و<b>توصيلها مجاني</b>.', go: ['تسوّق الجلسات الخارجية', 'outdoor/'] }
];
// [id, quantity]
const SETS = [
  { t: 'المجلس', h: 'مجلس فاتح من خمس قطع', sc: 'living', pic: '4549-0', alt: 'كنبة بيج وطاولة بسطح من الحجر وكرسي بلون الكراميل وطاولة جانبية على سجادة', l: [[4549, 1], [6672, 1], [6713, 1], [6707, 1], [6700, 1]] },
  { t: 'السفرة', h: 'سفرة لستة أشخاص', pic: '6683-1', alt: 'طاولة طعام بلون الجوز حولها كراسي فاتحة', l: [[6683, 1], [6689, 6]] },
  { t: 'ركن الروطان', h: 'ركن من الروطان الطبيعي', pic: '6754-0', alt: 'طاولة قهوة روطان بحواف مموّجة', l: [[6754, 1], [6756, 1], [6755, 1], [6761, 1]] }
];

// ---------- data
const live = json('live.json'), lines = json('lines.json'), cat = Object.fromEntries(json('../lp/catalog.json').items.map(x => [x.i, x]));
const DK = Object.keys(DEPTS), deptOf = Object.fromEntries(DK.flatMap(d => Object.keys(DEPTS[d].k).map(k => [k, d]))), kn = k => DEPTS[deptOf[k]].k[k][0];
// the store's own text, only the sentences that read well as they are
const tidy = d => (d || '').replace(/الأبعاد:.*$/s, '').split(/(?<=\.)\s+|\s{2,}/).map(s => s.trim()).filter(s => s.length > 24 && s.length < 220 && s.endsWith('.') && !/[a-z]{3,} [a-z]{3,} [a-z]{3,}|تعليمات|شمعة|متوفر/i.test(s)).slice(0, 2).join(' ');
const TXT = read('story.txt').split('\n').filter(l => l && l[0] != '#'), SAY = Object.fromEntries(TXT.filter(l => l[0] == '@').map(l => l.slice(1).split('=')));
// id: [text, points]; "@name" in the points is a line shared by a family of pieces
const STORY = Object.fromEntries(TXT.filter(l => l[0] != '@').map(l => { const [i, t, p = ''] = l.split('|'); return [i, [t, p.replace(/@(\w+)/g, (_, k) => SAY[k]).split(' ؛ ').filter(Boolean)]]; }));
const ABOUT = Object.fromEntries(read('about.txt').split('\n').filter(l => l && l[0] != '#').map(l => l.split('|')));
// a colour comes from the piece's own name first, then from the store's field
const HUE = [['كحلي'], ['زمردي'], ['بترولي'], ['زيتوني'], ['عنّابي'], ['مرجاني'], ['خردلي'], ['تراكوتا'], ['الكراميل', 'كراميل'], ['الكونياك', 'كونياك'], ['العسل', 'عسلي'], ['الجوز', 'جوزي'], ['البندق', 'بندقي'], ['الطبيعي', 'طبيعي'], ['البيج', 'بيج'], ['بيج'], ['كريمي'], ['زرقاء', 'أزرق'], ['الزرقاء', 'أزرق'], ['خضراء', 'أخضر'], ['أخضر'], ['سوداء', 'أسود'], ['أسود'], ['الأسود', 'أسود'], ['بيضاء', 'أبيض'], ['أبيض'], ['رمادي'], ['ردي'], ['وردي'], ['بنية', 'بني'], ['بني'], ['البني', 'بني'], ['ذهبي'], ['نحاسي'], ['أصفر'], ['صفراء', 'أصفر'], ['الرملية', 'رملي'], ['فاتح']].filter(h => h[0] != 'ردي');
const hue = (n, c) => (h => h ? h[1] || h[0] : c)(HUE.find(([w]) => n.includes(w)));
const ALL = read('pieces.txt').split('\n').filter(l => l && l[0] != '#').map(l => {
  const [i, k, n] = l.split('|'), v = live[i], c = cat[i], w = lines[i] || {}, p = v.pr.map(x => +x.replace(/,/g, ''));
  const b = i == 3362 ? 'La Maison Dorée' : (c.b || '').replace('Côté Bougie', 'Côté Bougie');
  return { i, k, n, d: deptOf[k], p: Math.min(...p), old: p.length > 1 ? Math.max(...p) : 0, pre: v.st != 'متوفر', mx: +v.mx || 1, g: v.g.slice(0, 5), b, sku: c.k, size: w.size ?? c.f.size, mat: c.f.mat?.join('، '), col: hue(n, c.f.col), l: ABOUT[i] || w.l || tidy(c.f.d), note: w.note };
});
// a whole rug, or a piece cut out right to its edges, is shown whole on the tile
for (const x of ALL) if (x.i == 2288 || x.k == 'rug' && !x.g.some(g => g[1] == 'c')) x.g[0] = [x.g[0][0], 'c', ...x.g[0].slice(2)];
const BY = Object.fromEntries(ALL.map(x => [x.i, x]));
// the other colours, sizes and scents of a piece: id: { h: heading, l: [[id, label]] }
const OPTS = {}; for (const l of read('options.txt').split('\n')) if (l && l[0] != '#') { const [h, t] = l.split('|'), o = { h, l: t.split(',').map(q => q.split(':')).filter(([i]) => BY[i]) }; for (const [i] of o.l) OPTS[i] = o; }
const many = i => { const o = OPTS[i], n = o?.l.length; return !n || n < 2 ? '' : o.h == 'اللون' ? (n == 2 ? 'لونان' : n + ' ألوان') : n == 2 ? 'خياران' : n + ' خيارات'; };
// pieces the store says can be ordered in other colours
const CUSTOM = i => /يمكن تغيير لون المواد|متوفر بتشكيلة واسعة من التشطيبات|يتوفر كرسي Popol في أقمشة/.test(cat[i].f.d || '');
const choose = (R, x) => { const o = OPTS[x.i], has = o?.l.length > 1, dear = has && new Set(o.l.map(([i]) => BY[i].p)).size > 1;
  return `${has ? `<nav class="vr" aria-label="${o.h}"><p>${o.h}: <b>${o.l.find(([i]) => i == x.i)[1]}</b></p><div>${o.l.map(([i, t]) => { const y = BY[i], g = mainG(y), on = i == x.i; return `<a href="${R}p/${i}/"${on ? ' aria-current="page"' : ''}><span class="${g[1] == 'p' ? 'ph' : 'cu'}"><img src="${R}img/${i}-${g[0]}s.webp" width="72" height="72" alt="" decoding="async"></span><b>${t}</b>${dear ? price(y.p) : ''}</a>`; }).join('')}</div></nav>` : ''}${CUSTOM(x.i) ? `<p class="vq">يمكن طلبها بألوان أخرى. <a href="${wa(`مرحبًا، أريد أن أعرف الألوان الأخرى المتاحة لهذه القطعة:\n${x.n}\nرقم القطعة: ${x.sku || x.i}`)}" target="_blank" rel="noopener">اسألنا عن الألوان ومدة التوصيل</a></p>` : ''}`; };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const nf = p => p.toLocaleString('en-US', { minimumFractionDigits: p % 1 ? 2 : 0, maximumFractionDigits: 2 });
const price = (p, cls = 'pr') => `<span class="${cls}" aria-label="${nf(p)} ريال"><bdi aria-hidden="true">${nf(p)}</bdi><i aria-hidden="true">&#x20C1;</i></span>`;
const wa = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const I = (d, x = '') => `<svg viewBox="0 0 24 24" aria-hidden="true"${x}><path d="${d}"/></svg>`;
const ic = {
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.500" width="14" height="9.500" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500M12 14.500v2"/></svg>', clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/></svg>', box: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8l8-4 8 4v8.500l-8 4-8-4V8Zm0 0 8 4 8-4M12 12v8.500"/></svg>', shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500 5 6v5.500c0 4.300 2.900 7.400 7 9 4.100-1.600 7-4.700 7-9V6l-7-2.500Z"/><path d="M9 12l2.200 2.200L15.200 10"/></svg>', doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.500h8.500L18 7v13.500H6v-17ZM9 11h6M9 14.500h6"/></svg>',
  search: I('M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16 16l4.5 4.5'), heart: I('M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20Z'), bag: I('M5 8h14l1 12H4L5 8Zm4 0V7a3 3 0 0 1 6 0v1'),
  ruler: I('M3 8h18v8H3V8Zm4 0v3m4-3v4m4-4v3m4-3v0'), seal: I('M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Zm-3 9l2.2 2.2L15.5 10'), gift: I('M4 10h16v10H4V10Zm-1-4h18v4H3V6Zm9 0v14M12 6C9 6 7 5 7.5 3.500S11 3 12 6c1-3 4-4 4.5-2.500S15 6 12 6'), wa: '<svg class="wai" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8.3 18.900L4 20Z"/><path d="M9 8.300c-.5.9-.2 2.5 1.5 4.200s3.3 2 4.2 1.500l.3-1.3-1.7-.8-.8.8c-.9-.3-1.7-1.1-2-2l.8-.8-.8-1.700L9 8.300Z"/></svg>',
  menu: I('M3 7h18M3 12h18M3 17h18'), x: I('M5 5l14 14M19 5 5 19'), truck: I('M2 6h12v10H2V6Zm12 4h4l4 3v3h-8M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm11 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z'), swap: I('M4 8h14l-3-3M20 16H6l3 3'), store: I('M4 10v10h16V10M3 10l2-6h14l2 6H3Zm6 10v-6h6v6'),
  card: I('M3 6h18v12H3V6Zm0 4h18M7 15h4'), next: I('M14 6l-6 6 6 6'), prev: I('M10 6l6 6-6 6'), chat: I('M4 20l1.5-4.5A8 8 0 1 1 9 19L4 20Z'), check: I('M5 12.5l4.5 4.5L19 7.5'), filter: I('M4 7h16M7 12h10M10 17h4')
};
const img = (R, x, g, alt, { sizes = '(min-width:1000px) 24vw, 46vw', lazy = 1 } = {}) => {
  const lv = live[x.i]?.g.find(q => q[0] == g[0]) || g, sw = lv[1] == 'p' ? Math.min(640, g[2]) : Math.min(460, Math.round(g[2] * 460 / Math.max(g[2], g[3]))), s = `${R}img/${x.i}-${g[0]}`;
  return `<img src="${s}.webp" srcset="${s}s.webp ${sw}w, ${s}.webp ${g[2]}w" sizes="${sizes}" width="${g[2]}" height="${g[3]}" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async">`;
};
const mainG = x => x.g.find(g => g[1] == 'c') || x.g[0];
const wide = (R, n, alt, lazy = 1) => `<picture><source media="(max-width:799px)" srcset="${R}img/${n}-m.webp"><img src="${R}img/${n}.webp" width="1800" height="857" alt="${alt}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async"></picture>`;
// a piece's own rating, when the store has one: id: [stars, count]. Until then the line shows the store's rating and says so
const RATE = {};
const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9L12 2.6Z"/></svg>';
const rate = x => RATE[x.i] ? `<p class="rg">${STAR}<b>${RATE[x.i][0].toFixed(1)}</b><span>(${RATE[x.i][1]})</span></p>` : `<p class="rg">${STAR}<b>${PLACE.rating}</b><span>(${PLACE.count})</span><span>تقييم المتجر</span></p>`;
const TBY = '<svg class="tl4" role="img" aria-label="تابي"><use href="#tby"/></svg>', q4 = p => nf(Math.ceil(p / 4));
// Tabby's own limits in the live store's cart: 200 to 2,000 SAR
const tb = p => p >= 200 && p <= 2000;
const four = x => x.pre ? '<p class="in4"><b>50%</b> الآن والباقي قبل التوصيل</p>' : tb(x.p) ? `<p class="in4 t4">4 دفعات بقيمة <b>${q4(x.p)}</b> <i class="ry" role="img" aria-label="ريال">&#x20C1;</i> مع ${TBY}</p>` : '';
const FREE = d => !['hospitality', 'scents'].includes(d);
const comes = x => `<p class="dv">${x.pre ? 'تصل خلال 4 إلى 7 أشهر' : FREE(x.d) || x.p >= 1500 ? `<mark>${FREE_T}</mark>` : 'خلال <mark>1 إلى 3 أيام</mark> في الرياض'}</p>`;
const heart = x => `<button class="hrt" data-w="${x.i}" aria-pressed="false" aria-label="أضف ${esc(x.n)} إلى المفضلة">${ic.heart}</button>`;
const isNew = new Set([...ALL].filter(x => !x.pre).sort((a, b) => b.i - a.i).slice(0, 16).map(x => x.i));
const flag = x => x.old ? `<em class="fl sale">وفّر ${nf(x.old - x.p)}</em>` : BEST.includes(x.i) ? '<em class="fl best">الأكثر مبيعًا</em>' : x.pre ? '<em class="fl">طلب مسبق</em>' : isNew.has(x.i) ? '<em class="fl">جديد</em>' : '';

// the other pictures of a piece, for the card to turn through: "1p 2c" is picture 1, a photograph, then picture 2, a cut-out
const more = x => { const g = mainG(x); return x.g.filter(q => q != g).slice(0, 3).map(q => q[0] + q[1]).join(' '); };
const segs = x => `<i class="sgm">${'<b></b>'.repeat(more(x).split(' ').length + 1)}</i>`;
// the words that sell a piece, first match wins: how it was made, what it stands up to, then what it is made of. One underline to a line
const KEYS = ['(?:منسوج|منسوجة|مصنوع|مصنوعة) يدويًا', 'يدويًا', '(?:تقاوم|يقاوم|مقاوم|مقاومة) [ء-ي]+', '[ء-ي]*جلد (?:طبيعي|إيطالي)', 'خشب (?:الجوز|الساج|التيك)', '[ء-ي]*الحجر الطبيعي', 'صوف وحرير(?: نباتي)?', '[ء-ي]*مخمل[ء-ي]*', '[ء-ي]*الروطان المنسوج', '[ء-ي]*روطان[ء-ي]*', '[ء-ي]*خيزران طبيعي', '(?<!نقشة )(?:ال|بال)?رخامي?', '[ء-ي]*سيراميك', '[ء-ي]*الكريستال', 'جوت طبيعي', '[ء-ي]*كتان', '[ء-ي]*صوف', '[ء-ي]*منسوجة?', 'مقعد عميق'].map(k => `(?<![ء-يً-ْ])${k}(?![ء-يً-ْ])`);
const key = t => { for (const k of KEYS) { const n = t.replace(new RegExp(k), '<mark>$&</mark>'); if (n != t) return n; } return t; };
const short = x => x.l.split(/(?<=\.)\s+/)[0];
// the line about a piece shows on best sellers only; elsewhere it waits inside the product page
const card = (R, x, H = 'h3', line) => {
  const g = mainG(x), ph = g[1] == 'p';
  return `<article class="pc" data-i="${x.i}" data-k="${x.k}" data-p="${x.p}" data-b="${esc(x.b)}" data-d="${x.d}"${x.old ? ' data-o' : ''}${x.pre ? ' data-pre' : ''}><div class="im"${more(x) ? ` data-im="${more(x)}"` : ''}><a href="${R}p/${x.i}/" class="${ph ? 'ph' : 'cu'}" tabindex="-1" aria-hidden="true">${img(R, x, g, '')}</a>${more(x) ? segs(x) : ''}${flag(x)}${heart(x)}</div><p class="br">${x.b ? `<bdi>${esc(x.b)}</bdi>` : '&nbsp;'}${many(x.i) ? `<span>${many(x.i)}</span>` : ''}</p><${H}><a href="${R}p/${x.i}/">${x.n}</a></${H}>${rate(x)}${line && x.l ? `<p class="ds">${key(short(x))}</p>` : ''}<p class="pp">${price(x.p)}${x.old ? `<s>${nf(x.old)}</s>` : ''}</p>${four(x)}${comes(x)}<button class="add" data-add="${x.i}">${x.pre ? 'اطلب مسبقًا' : 'أضف إلى السلة'}</button></article>`;
};
const ARS = `<button class="ar p" data-ar="-1" aria-label="السابق">${ic.prev}</button><button class="ar n" data-ar="1" aria-label="التالي">${ic.next}</button>`;
const rail = (R, L, label) => `<div class="rw"><div class="rail" tabindex="0" role="group" aria-label="${label}">${L.map(x => card(R, x)).join('')}</div>${ARS}</div>`;
const T8 = (R, d, alt = '') => `<img src="${R}img/${DEPTS[d].pic}-s.webp" width="640" height="640" alt="${alt}" loading="lazy" decoding="async">`;
const nOf = d => { const c = ALL.filter(x => x.d == d).length; return c + (c > 10 ? ' منتجًا' : ' منتجات'); };
const head = (t, more, sub) => `<header class="sh"><div><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${more ? `<a class="mr" href="${more[1]}">${more[0]}</a>` : ''}</header>`;
// pieces whose main picture has its own backdrop fill the circle instead of floating in it
const SCENE = new Set([6756, 6761]);
const shelfPic = (R, id) => img(R, BY[id], mainG(BY[id]), '', { sizes: '160px' }).replace('<img ', SCENE.has(+id) ? '<img class="scn" ' : '<img ');

// ---------- the frame of every page
const pays = ['mada', 'visa', 'mc', 'apple', 'tabby'].map(k => `<span class="pm ${k}">${LOGOS[k]}</span>`).join('');
const nav = (R, cur) => `<nav class="nv" aria-label="أقسام المتجر"><ul><li><a href="${R}best/"${cur == 'best' ? ' aria-current="page"' : ''}>الأكثر مبيعًا</a></li>${DK.map(d => { const o = DEPTS[d], ks = Object.entries(o.k); return `<li><a href="${R}${d}/"${cur == d ? ' aria-current="page"' : ''}>${o.n}</a>${ks.length > 1 ? `<div class="mg"><div class="w"><ul>${ks.map(([k, [n, id]]) => `<li><a href="${R}${d}/#${k}"><span class="cu">${shelfPic(R, id)}</span>${n}</a></li>`).join('')}<li class="sc1"><a href="${R}${d}/">${T8(R, d)}<span>كل ${o.n}</span></a></li></ul></div></div>` : ''}</li>`; }).join('')}</ul></nav>`;
const logo = read('logo.svg').replace('<svg', '<svg class="logo" aria-hidden="true"');
const svc = R => `<section class="sv" aria-label="خدمات المتجر" data-in><div class="w">${[['shipping/', ic.truck, 'توصيل من <mark>1 إلى 3 أيام</mark>', 'داخل الرياض، وتوصيل الأثاث مجاني'], ['returns/', ic.swap, 'استبدال <mark>خلال 7 أيام</mark>', 'للقطع غير المستخدمة، وللأثاث قبل تسليمه'], ['payment/', ic.card, 'ادفع <mark>كما يناسبك</mark>', 'مدى وApple Pay وفيزا وتابي'], ['showrooms/', ic.store, 'شاهدها <mark>قبل أن تشتري</mark>', 'معرضان في الرياض: حطين وصحارى مول']].map(([h, i, b, t]) => `<a href="${R}${h}"><i>${i}</i><b>${b}</b><span>${t}</span></a>`).join('')}</div></section>`;
// the four services and, right under them, the questions people ask before buying
const help = (R, l) => `${svc(R)}<section class="w fq"><header><h2>أسئلة شائعة</h2><p>إجابات قصيرة قبل أن تطلب.</p><a class="mr" href="${R}faq/">كل الأسئلة</a></header><div class="info">${l.map(k => FAQ[k]).map(([, q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`;
const page = ({ R, title, desc, body, cur, cls = '', own }) => `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title} | La Maison Dorée</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="noindex"><meta property="og:title" content="${title}"><meta property="og:description" content="${esc(desc)}"><meta name="theme-color" content="#ffffff">
<link rel="icon" href="${R}icon.svg" type="image/svg+xml"><link rel="preload" href="${R}fonts/zain-arabic-400.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="${R}fonts/zain-arabic-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}style.css"></head>
<body data-r="${R}" class="${cls}"><a class="skip" href="#m">إلى المحتوى</a>
<div class="tb"><div class="w"><p><mark>${FREE_T}</mark></p></div></div>
<header class="hd"><div class="w"><button class="ib mn" data-open="menu" aria-label="القائمة">${ic.menu}</button><a href="${R}" class="lg" aria-label="La Maison Dorée، الصفحة الرئيسية">${logo}</a>
<form class="se" role="search" action="${R}all/"><input type="search" name="q" placeholder="ابحث عن كنبة، طاولة، شمعة" aria-label="ابحث في المتجر" autocomplete="off" data-sq><button aria-label="ابحث">${ic.search}</button><div class="sg" data-sg hidden></div></form>
<div class="ics"><a class="ib" href="${R}wishlist/">${ic.heart}<span>المفضلة</span><b data-wn hidden>0</b></a><button class="ib" data-open="cart" aria-haspopup="dialog">${ic.bag}<span>السلة</span><b data-n hidden>0</b></button></div></div>${nav(R, cur)}</header>
<main id="m">${body}</main>
${own ? '' : svc(R)}
<footer class="ft"><div class="w"><div class="fa">${logo}<p>أثاث وإضاءة وضيافة وعطور من دور عالمية، من معرضنا في الرياض إلى بيتك.</p><p><a href="https://www.instagram.com/lamaisondoree/">إنستغرام</a></p></div>
<details open><summary>الأقسام</summary>${DK.map(d => `<a href="${R}${d}/">${DEPTS[d].n}</a>`).join('')}</details>
<details open><summary>خدمة العملاء</summary>${[['shipping', 'التوصيل والاستلام'], ['returns', 'الاستبدال والإرجاع'], ['payment', 'الدفع والأسعار'], ['faq', 'أسئلة شائعة'], ['terms', 'الشروط والأحكام'], ['privacy', 'سياسة الخصوصية']].map(([k, t]) => `<a href="${R}${k}/">${t}</a>`).join('')}</details>
<details open><summary>تواصل معنا</summary><a href="https://wa.me/${WA}">واتساب</a><a href="tel:+${WA}"><bdi dir="ltr">${PHONE}</bdi></a><a href="mailto:${MAIL}">${MAIL}</a><a href="${R}showrooms/">المعارض ومواقعها</a></details></div>
<div class="fb"><div class="w"><p>© 2026 La Maison Dorée</p><div class="pays">${pays}</div></div></div></footer>
<dialog id="menu" class="dr mnu" aria-label="أقسام المتجر"><header><h2>الأقسام</h2><button class="ib" data-close aria-label="إغلاق">${ic.x}</button></header>
<div class="bd" data-ml><a class="mbs" href="${R}best/"><img src="${R}img/hw-best.webp" width="2000" height="900" alt="" loading="lazy" decoding="async"><span><b>الأكثر مبيعًا</b><small>القطع التي يطلبها عملاؤنا أكثر</small><u>شاهدها</u></span></a><div class="m8">${DK.map(d => { const o = DEPTS[d], in_ = `${T8(R, d)}<b>${o.n}</b><small>${nOf(d)}</small>`; return `<a href="${R}${d}/">${in_}</a>`; }).join('')}</div>
<nav class="mq" aria-label="روابط سريعة"><a href="${R}all/">${ic.bag}كل المنتجات</a><a href="${R}wishlist/">${ic.heart}المفضلة</a><a href="${R}showrooms/">${ic.store}معارضنا في الرياض</a><a href="https://wa.me/${WA}">${ic.chat}اسألنا على واتساب</a></nav></div></dialog>
<dialog id="cart" class="dr" aria-label="سلة المشتريات"><header><h2>سلتك <b data-n hidden>0</b></h2><button class="ib" data-close aria-label="إغلاق">${ic.x}</button></header><div class="bd" data-cart></div></dialog>
<section class="nb" data-nb aria-label="أُضيفت إلى السلة" inert></section>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">${LOGOS.tabby.replace(/<svg([^>]*)>/, (_, a) => `<symbol id="tby" viewBox="${a.match(/viewBox="([^"]+)"/)[1]}">`).replace('</svg>', '</symbol>')}</svg>
<div class="tst" data-tst></div><div class="chr" data-chr></div>
<div class="sr" aria-live="polite" data-live></div>
<script src="${R}data.js" defer></script><script src="${R}track.js" defer></script><script src="${R}app.js" defer></script></body></html>`;
if (process.argv.includes('--clean')) for (const e of fs.readdirSync(OUT, { withFileTypes: true })) if (e.isDirectory() && !['img', 'fonts'].includes(e.name)) fs.rmSync(OUT + e.name, { recursive: true });
const put = (f, s) => { fs.mkdirSync(OUT + f.replace(/[^/]*$/, ''), { recursive: true }); fs.writeFileSync(OUT + f, s); };

// ---------- best sellers: what visitors wrote, as prints from a photo booth, then round filters, then the pieces
const QUOTE = ['أمل عبدالله', 'Bee blogg', 'alanood', 'munira', 'Atheer Almousa', 'Hessa HM', 'Aroob', 'Maha Sa', 'Awad Majeed'].map(n => GOOGLE.find(g => g.n == n));
const BF = [['', 'الكل', 't-scents-s'], ['a', 'العطور والشموع', 457, x => x.d == 'scents' && !['gift'].includes(x.k)], ['b', 'الهدايا', 3736, x => x.k == 'gift'], ['c', 'الضيافة والإضاءة', 2214, x => ['hospitality', 'lighting'].includes(x.d)]];
const five = '<span class="s5" role="img" aria-label="5 نجوم">' + STAR.repeat(5) + '</span>';
const booth = R => `<div class="bth"><div class="bt"><h2 id="reviews">قالوا عن <mark>لا ميزون</mark></h2><p class="rt"><b>${PLACE.rating}</b><span>من 5<br>${PLACE.count} تقييمًا</span></p></div><div class="strip" tabindex="0" role="group" aria-label="آراء الزوّار" data-strip><div class="trk">${QUOTE.map((g, k) => `<figure class="prt r${k % 4}${g.ph ? '' : ' wd'}">${g.ph ? `<img src="${R}img/g-${g.ph}.webp" alt="صورة من زيارة ${g.n}" loading="lazy" decoding="async">` : ''}<blockquote>${five}<p${g.en ? ' lang="en" dir="ltr"' : ''}>${g.t}</p></blockquote><figcaption><a href="${esc(g.u)}"><bdi>${g.n}</bdi></a><span>${g.w}</span></figcaption></figure>`).join('')}</div></div></div>`;
const rounds = R => `<div class="rnd" role="group" aria-label="صفِّ الأكثر مبيعًا">${BF.map(([k, n, id]) => `<button data-bf="${k}" aria-pressed="${!k}"><span class="${k ? 'cu' : 'ph'}">${k ? img(R, BY[id], mainG(BY[id]), '', { sizes: '130px' }) : `<img src="${R}img/${id}.webp" width="640" height="640" alt="" loading="lazy" decoding="async">`}</span>${n}</button>`).join('')}</div>`;
const bcard = (R, i, H) => card(R, BY[i], H, 1).replace('<article ', `<article data-g="${BF.find(f => f[3]?.(BY[i]))?.[0] || ''}" `);
// ---------- home
{
  const R = '', tile = d => `<a href="${d}/"><img src="img/${DEPTS[d].pic}.webp" srcset="img/${DEPTS[d].pic}-s.webp 640w, img/${DEPTS[d].pic}.webp 1000w" sizes="${d == 'living' ? '(max-width:799px) 92vw, 48vw' : d == 'outdoor' ? '(max-width:799px) 92vw, 48vw' : '(max-width:799px) 46vw, 24vw'}" width="1000" height="1127" alt="" loading="lazy" decoding="async"><span><b>${DEPTS[d].n}</b><small>${nOf(d)}</small></span><i aria-hidden="true">${ic.prev}</i></a>`;
  const pic = (k, wide, w, h, alt, first) => `<picture><source media="(max-width:799px)" srcset="img/ht-${k}.webp" width="1080" height="1400"><img src="img/${wide}-${k}.webp" width="${w}" height="${h}" alt="${alt}"${first ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></picture>`;
  const hero = `<section class="hero" aria-roledescription="عرض شرائح" aria-label="عروض المتجر" data-hero><div class="sl">${SLIDES.map((s, k) => `<div class="s${k ? '' : ' on'}" id="s${k}"${k ? ' inert' : ''}>${k ? pic(s.sc, 'hw', 2000, 900, s.alt).replace(/ (src|srcset)=/g, ' data-$1=') : pic(s.sc, 'hw', 2000, 900, s.alt, 1)}<div class="ht"><${k ? 'h2' : 'h1'}>${s.t}</${k ? 'h2' : 'h1'}><p>${s.p}</p><a class="btn" href="${s.go[1]}">${s.go[0]}</a></div></div>`).join('')}</div><button class="har p" data-hs="-1" aria-label="الشريحة السابقة">${ic.prev}</button><button class="har n" data-hs="1" aria-label="الشريحة التالية">${ic.next}</button><div class="dots">${SLIDES.map((s, k) => `<button data-s="${k}" aria-label="${s.t.replace(/<[^>]+>/g, '')}"${k ? '' : ' aria-current="true"'}><i></i></button>`).join('')}</div></section>
<a class="bk" href="checkout/" data-bk hidden></a>`;
  const fresh = Object.fromEntries([['living', 'المعيشة'], ['dining', 'الطعام'], ['outdoor', 'الخارجي'], ['lighting', 'الإضاءة']].map(([d, t]) => [d, [t, ALL.filter(x => x.d == d && !x.pre && x.k != 'oextra' && !BEST.includes(x.i)).sort((a, b) => b.i - a.i).filter((x, n, a) => a.slice(0, n).filter(y => y.k == x.k).length < 3).slice(0, 10)]]));
  const tabs = (id, l) => `<div class="tabs" role="tablist">${l.map((t, k) => `<button role="tab" id="${id}t${k}" aria-controls="${id}${k}" aria-selected="${!k}"${k ? ' tabindex="-1"' : ''}>${t}</button>`).join('')}</div>`;
  const banner = (k, half, alt, t, p, go, href) => `<a class="bn${half ? ' hf' : ''}" href="${href}"><img src="img/bc-${k}.webp" width="${half ? 1400 : 1000}" height="${half ? 1000 : 1250}" alt="${alt}" loading="lazy" decoding="async"><span><b>${t}</b><small>${p}</small><u>${go}</u></span></a>`;
  const set = (s, k) => { const tot = s.l.reduce((a, [i, q]) => a + BY[i].p * q, 0), [a, b] = s.pic.split('-'), g = live[a].g.find(q => q[0] == b); return `<div class="st" data-set role="tabpanel" id="set${k}" aria-labelledby="sett${k}"${k ? ' hidden' : ''}><figure>${s.sc ? `<img src="img/w-${s.sc}-m.webp" width="1100" height="1240" alt="${s.alt}" loading="lazy" decoding="async">` : img(R, BY[a], g, s.alt, { sizes: '(min-width:1000px) 55vw, 100vw' })}</figure><div class="sx"><h3>${s.h}</h3><p>أزل ما لا تحتاجه، والمجموع يتغيّر معك.</p><ul>${s.l.map(([i, q]) => `<li><label><input type="checkbox" checked data-si="${i}" data-q="${q}"><span class="th">${img(R, BY[i], mainG(BY[i]), '', { sizes: '90px' })}</span><span class="nm">${q > 1 ? `${q} × ` : ''}${BY[i].n}</span>${price(BY[i].p * q)}</label></li>`).join('')}</ul><p class="tt"><span>المجموع</span><span data-st>${price(tot)}</span></p><button class="btn" data-addset>أضف المجموعة إلى السلة</button></div></div>`; };
  const brands = Object.entries(ALL.reduce((a, x) => (x.b && (a[x.b] = (a[x.b] || 0) + 1), a), {})).sort((a, b) => b[1] - a[1]).slice(0, 18);
  put('index.html', page({
    R, title: 'أثاث وإضاءة وضيافة وعطور في الرياض', cls: 'home', own: 1, desc: 'كنب وطاولات وجلسات خارجية وإضاءة وعطور من دور عالمية، بأسعار واضحة وتوصيل مجاني للأثاث داخل الرياض.', body: `${hero}
<section class="w sc"><h2 class="ct">تسوّق حسب القسم</h2><div class="dp">${DK.map(tile).join('')}</div></section>
<section class="sc bst" id="best" data-best><div class="w"><h2 class="ct"><mark>الأكثر مبيعًا</mark></h2>${rounds(R)}<div class="rw"><div class="rail" tabindex="0" role="group" aria-label="الأكثر مبيعًا">${BEST.map(i => bcard(R, i)).join('')}</div>${ARS}</div></div>${booth(R)}</section>
<section class="w sc duo">${banner('chairs', 1, 'كرسي عريض بلونين بجانب مدفأة', 'ركن هادئ للقراءة', 'كراسي مريحة تدعوك إلى البقاء', 'تسوّق الكراسي', 'living/#chair')}${banner('bedroom', 1, 'سرير بظهر داكن وخطوط نحاسية وكومودينو على الجانبين', 'غرفة نوم كاملة', 'أسرّة وكومودينو وإضاءة هادئة', 'تسوّق غرفة النوم', 'bedroom/')}</section>
<section class="w sc" data-tabs>${head('وصل حديثًا', ['كل المنتجات', 'all/'])}${tabs('new', Object.values(fresh).map(x => x[0]))}${Object.values(fresh).map(([t, l], k) => `<div role="tabpanel" id="new${k}" aria-labelledby="newt${k}"${k ? ' hidden' : ''}>${rail(R, l, 'وصل حديثًا، ' + t)}</div>`).join('')}</section>
<section class="full"><div class="fl1">${pic('yard', 'hw', 2000, 900, 'جلسة خارجية تتوسطها نخلة وحولها كراسي استرخاء')}<div class="ht"><h2>أمسياتك في <mark>الهواء الطلق</mark></h2><p>جلسات خارجية من Indian Ocean وSifas، مريحة كصالتك وتتحمّل الشمس والماء.</p><a class="btn" href="outdoor/">تسوّق الجلسات الخارجية</a></div></div></section>
<section class="w sc odr">${head('من جلساتنا الخارجية', ['كل الجلسات', 'outdoor/'])}${rail(R, [4919, 92, 4920, 114, 4922, 117, 6652, 1500, 97, 128].map(i => BY[i]), 'من جلساتنا الخارجية')}</section>
<section class="w sc" id="sets" data-tabs>${head('غرفة كاملة <mark>بطلب واحد</mark>')}${tabs('set', SETS.map(s => s.t))}${SETS.map(set).join('')}</section>
<section class="w sc"><div class="bsw"><header><h2>علامات <mark>تليق ببيتك</mark></h2><p>دور أوروبية وعالمية في مكان واحد.</p></header><div class="bs">${brands.map(([b, n]) => { const f = b.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, '-'), has = fs.existsSync(`${OUT}img/l-${f}.webp`); return `<a href="all/?b=${encodeURIComponent(b)}"><span>${has ? `<img src="img/l-${f}.webp" alt="" loading="lazy" decoding="async">` : `<em lang="en">${esc(b)}</em>`}</span><bdi>${esc(b)}</bdi><small>${n == 1 ? 'قطعة واحدة' : n == 2 ? 'قطعتان' : n <= 10 ? n + ' قطع' : n + ' قطعة'}</small></a>`; }).join('')}</div></div></section>
${help(R, [3, 4, 8, 0, 6, 1])}
<section class="w sc" data-seen hidden>${head('شاهدتها مؤخرًا')}<div class="rw"><div class="rail" data-sr tabindex="0" role="group" aria-label="شاهدتها مؤخرًا"></div>${ARS}</div></section>` }));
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
  put(d + '/index.html', page({ R, cur: d, title: o.n, desc: o.d, body: `<div class="w">${crumb(R, [o.n])}<header class="ph1 pb"><div><h1>${o.n}</h1><p>${o.d}</p></div><img src="${R}img/hw-${d}.webp" width="2000" height="900" alt=""></header>${ks.length > 1 ? `<div class="kn" role="group" aria-label="أنواع ${o.n}"><button data-k="" aria-pressed="true">${o.pic ? `<span class="ph"><img src="${R}img/${o.pic}-s.webp" width="640" height="640" alt=""></span>` : `<span class="cu">${shelfPic(R, 1823)}</span>`}الكل<small>${L.length}</small></button>${ks.map(([k, [n, id]], z) => { const y = z ? id : (L.filter(x => x.k == k)[1] || BY[id]).i; return `<button data-k="${k}" aria-pressed="false"><span class="cu">${shelfPic(R, y)}</span>${n}<small>${L.filter(x => x.k == k).length}</small></button>`; }).join('')}</div>` : ''}${listing(R, mix, {})}</div>` }));
}
put('best/index.html', page({ R: '../', cur: 'best', title: 'الأكثر مبيعًا', desc: 'القطع الأكثر طلبًا في المتجر، وما كتبه من زاروا لا ميزون.', body: `<div class="w">${crumb('../', ['الأكثر مبيعًا'])}<header class="ph1 pb"><div><h1>الأكثر مبيعًا</h1><p>القطع التي يطلبها عملاؤنا أكثر من غيرها.</p></div><img src="../img/hw-best.webp" width="2000" height="900" alt=""></header></div><section class="bst" data-best>${booth('../')}<div class="w">${rounds('../')}<div class="grid g4">${BEST.map(i => bcard('../', i, 'h2')).join('')}</div></div></section><section class="w sc">${head('هدايا وعطور أخرى', ['كل العطور والهدايا', '../scents/'])}${rail('../', ALL.filter(x => x.d == 'scents' && !BEST.includes(x.i)).slice(0, 10), 'هدايا وعطور أخرى')}</section>` }));
put('all/index.html', page({ R: '../', title: 'كل المنتجات', desc: 'كل منتجات المتجر في صفحة واحدة.', body: `<div class="w">${crumb('../', ['كل المنتجات'])}<header class="ph1"><h1 data-qt>كل المنتجات</h1></header>${listing('../', ALL, { depts: 1 })}</div>` }));
put('wishlist/index.html', page({ R: '../', title: 'المفضلة', desc: 'القطع التي حفظتها.', body: `<div class="w">${crumb('../', ['المفضلة'])}<header class="ph1"><h1>المفضلة</h1></header><div class="grid" data-wl></div><div class="em" data-we hidden><p>لم تحفظ أي قطعة بعد. اضغط القلب على أي منتج لتجده هنا.</p><a class="btn" href="../all/">تصفّح المنتجات</a></div></div>` }));

// ---------- product
const SETOF = i => SETS.find(s => s.l.some(([j]) => j == i));
const PAIR = { sofa: ['coffee', 'chair', 'rug', 'side'], chair: ['side', 'lamp', 'rug', 'pouf'], coffee: ['sofa', 'rug', 'side', 'tray'], side: ['chair', 'lamp', 'sofa', 'vase'], console: ['lamp', 'vase', 'flower', 'scent'], pouf: ['chair', 'side', 'rug', 'coffee'], dtable: ['dchair', 'ceiling', 'serve', 'rug'], dchair: ['dtable', 'ceiling', 'serve', 'rug'], bar: ['serve', 'ceiling', 'cup', 'tray'], serve: ['cup', 'tray', 'flask', 'dtable'], bed: ['night', 'bench', 'lamp', 'rug'], night: ['lamp', 'bed', 'scent', 'dresser'], dresser: ['lamp', 'bed', 'pouf', 'scent'], bench: ['bed', 'night', 'rug', 'lamp'], osofa: ['ochair', 'otable', 'shade', 'oextra'], ochair: ['osofa', 'otable', 'oextra', 'shade'], lounger: ['shade', 'otable', 'oextra', 'ochair'], otable: ['osofa', 'ochair', 'oextra', 'lamp'], shade: ['lounger', 'ochair', 'oextra', 'otable'], oextra: ['osofa', 'ochair', 'otable', 'shade'], ceiling: ['dtable', 'lamp', 'sofa', 'rug'], lamp: ['side', 'console', 'night', 'scent'], rug: ['sofa', 'coffee', 'chair', 'side'], flask: ['tray', 'cup', 'serve', 'flower'], tray: ['flask', 'cup', 'candle', 'coffee'], cup: ['tray', 'flask', 'serve', 'flower'], flower: ['vase', 'console', 'candle', 'tray'], vase: ['flower', 'console', 'candle', 'side'], scent: ['candle', 'gift', 'tray', 'vase'], candle: ['scent', 'gift', 'tray', 'vase'], gift: ['candle', 'scent', 'tray', 'flower'] };
const goods = d => ['hospitality', 'scents'].includes(d);
// what goes with each piece: its own set first, then one piece from each shelf that belongs beside it
const PAIRS = Object.fromEntries(ALL.map((x, n) => { const s = SETOF(x.i), pair = s ? s.l.map(([j]) => BY[j]).filter(y => y != x) : []; for (const k of PAIR[x.k]) { const l = ALL.filter(y => y.k == k && !y.pre && !pair.includes(y)); if (pair.length < 4 && l.length) pair.push(l[n % Math.min(4, l.length)]); } return [x.i, pair.slice(0, 4)]; }));
// width and height drawn beside the picture, for cut-out pieces whose size names them or lists three sides
const dims = (R, x) => {
  const g = mainG(x), t = x.size || '', n = '(\\d+(?:\\.\\d+)?)', f = k => t.match(new RegExp(k + ' ' + n))?.[1], l = t.match(new RegExp(`^${n} × ${n} × ${n} سم$`));
  const w = f('عرض') || f('قطر') || l?.[1], h = f('ارتفاع') || l?.[3]; if (g[1] != 'c' || !w || !h || x.k == 'rug') return '';
  return `<div class="dm" aria-hidden="true"><div>${img(R, x, g, '', { sizes: '220px' })}<span class="dh"><b>${h} سم</b></span><span class="dw"><b>${w} سم</b></span></div></div>`;
};
const fitMsg = x => wa(`مرحبًا، أريد أن أتأكد أن هذه القطعة تناسب مساحتي:\n${x.n}\nرقم القطعة: ${x.sku || x.i}${x.size ? `\nمقاسها: ${x.size}` : ''}\nمقاس المكان: `);
const path = l => `<ol class="pth">${l.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ol>`;
// the piece and what goes with it, one button for all
const bundle = (R, x, pair) => { const l = [x, ...pair.filter(y => !y.pre).slice(0, 3)].filter(y => !y.pre); return `<div class="bdl" data-set><ul>${l.map(y => { const g = mainG(y); return `<li><label><input type="checkbox" checked data-si="${y.i}" data-q="1" aria-label="${esc(y.n)}"><span class="${g[1] == 'p' ? 'ph' : 'cu'}">${img(R, y, g, '')}</span></label>${y == x ? `<b>${y.n}</b>` : `<a href="${R}p/${y.i}/">${y.n}</a>`}${price(y.p)}</li>`; }).join('')}</ul><div class="bdt"><p><span>المجموع</span><span data-st>${price(l.reduce((a, y) => a + y.p, 0))}</span></p><button class="btn" data-addset>أضف المجموعة إلى السلة</button></div></div>`; };
for (const x of ALL) {
  const R = '../../', o = DEPTS[x.d], one = x.g.length < 2, s = SETOF(x.i), n = ALL.indexOf(x);
  const pair = PAIRS[x.i];
  const sim = ALL.filter(y => y.k == x.k && y != x && !OPTS[x.i]?.l.some(([i]) => i == y.i)).sort((a, b) => Math.abs(a.p - x.p) - Math.abs(b.p - x.p)).slice(0, 8);
  const facts = [['المقاس', x.size], ['الخامة', x.mat], ['العلامة', x.b && `<bdi>${esc(x.b)}</bdi>`], ['رقم المنتج', x.sku && `<bdi>${x.sku}</bdi>`]].filter(f => f[1]);
  const ask = wa(`مرحبًا، لدي سؤال عن هذه القطعة:\n${x.n}\nرقم القطعة: ${x.sku || x.i}`);
  put(`p/${x.i}/index.html`, page({
    R, cur: x.d, cls: 'prod', own: 1, title: x.n, desc: x.l || `${x.n}${x.b ? ' من ' + x.b : ''}، ${nf(x.p)} ريال شامل الضريبة.`, body: `<div class="w">${crumb(R, [o.n, `${R}${x.d}/`], ...(Object.keys(o.k).length > 1 ? [[kn(x.k), `${R}${x.d}/#${x.k}`]] : []), [x.n])}
<div class="pd"><header class="ph2">${x.b ? `<a class="br" href="${R}all/?b=${encodeURIComponent(x.b)}"><bdi>${esc(x.b)}</bdi></a>` : ''}<div><h1>${x.n}</h1><a class="rgl" href="#reviews">${rate(x)}</a></div>${x.pre ? '<p class="av pre"><i></i>طلب مسبق</p>' : '<p class="av"><i></i>متوفر الآن</p>'}</header>
<div class="ga${one ? ' one' : ''}">${one ? '' : `<div class="tn">${x.g.map((g, k) => `<button data-g="${k}" aria-label="صورة ${k + 1}"${k ? '' : ' aria-current="true"'}>${img(R, x, g, '', { sizes: '90px' })}</button>`).join('')}</div>`}<div class="gm" data-gm tabindex="0" role="group" aria-label="صور المنتج">${x.g.map((g, k) => `<figure class="${g[1] == 'p' ? 'ph' : 'cu'}">${img(R, x, g, k ? `${x.n}، صورة ${k + 1}` : x.n, { lazy: k, sizes: '(min-width:1000px) 50vw, 100vw' })}</figure>`).join('')}</div>${flag(x)}</div>
<div class="bx"><p class="bp">${price(x.p)}${x.old ? `<s>${nf(x.old)}</s><em>وفّر ${nf(x.old - x.p)} ريال</em>` : ''}<small>شامل الضريبة</small></p>
<div class="abt">${x.l ? `<p>${key(x.l)}</p>` : ''}${STORY[x.i] ? `<p>${STORY[x.i][0]}</p><ul class="fct">${[x.size && `المقاس: ${x.size}`, ...STORY[x.i][1]].filter(Boolean).map(t => `<li>${t}</li>`).join('')}</ul>` : ''}</div>
${choose(R, x)}
<div class="by"><div class="qt"><button data-qm aria-label="أنقص الكمية">−</button><output data-qv>1</output><button data-qp data-max="${x.mx}" aria-label="زد الكمية">+</button></div><button class="btn" data-add="${x.i}" data-qty>${x.pre ? 'اطلب مسبقًا' : 'أضف إلى السلة'}</button>${heart(x)}</div><button class="btn gh" data-now="${x.i}">اشترِ الآن</button>
${x.pre ? `<dl class="hlf"><div><dt>تدفع الآن 50%</dt><dd>${price(x.p / 2)}</dd></div><div><dt>وقبل التوصيل 50%</dt><dd>${price(x.p / 2)}</dd></div></dl><p class="fine">لا يُلغى الطلب المسبق ولا يُستبدل بعد إصداره. <a href="${R}payment/#s4">شروط الطلب المسبق</a></p>` : ''}${tb(x.p) ? `<div class="tby"><p>${TBY}<span>ادفع <b>${nf(Math.ceil(x.p * 25) / 100)} ريال</b> اليوم، والباقي على 3 دفعات شهرية</span></p><ol>${['اليوم', 'بعد شهر', 'بعد شهرين', 'بعد 3 أشهر'].map(t => `<li>${t}</li>`).join('')}</ol><small>بدون فوائد ولا رسوم تأخير، والموافقة من تابي عند الدفع. تابي متوافقة مع الشريعة، وشركة تابي للتمويل خاضعة لإشراف البنك المركزي السعودي.</small></div>` : ''}
<ul class="ps"><li>${ic.truck}<span><b${x.pre ? '' : ' data-eta'}>${x.pre ? 'تصل خلال 4 إلى 7 أشهر من تأكيد الطلب' : 'تصل إلى الرياض خلال 1 إلى 3 أيام'}</b>${goods(x.d) ? 'التوصيل مجاني للطلبات من 1,500 ريال' : `<mark>${FREE_T}</mark> داخل الرياض`}</span></li><li>${ic.store}<span><b>شاهدها في المعرض</b>حي حطين، الرياض. <a href="${ask}" target="_blank" rel="noopener">اسألنا قبل الزيارة</a></span></li><li>${ic.swap}<span><b>${x.pre ? 'طلب مسبق خاص بك' : x.d == 'scents' && x.i != 3662 ? 'استبدال وإرجاع قبل الفتح' : goods(x.d) ? 'استبدال خلال 7 أيام، وإرجاع خلال 3 أيام' : 'استبدال وإرجاع قبل التسليم'}</b>${x.pre ? 'لا يُلغى بعد إصداره. ' : 'والإبلاغ عن أي ضرر خلال 48 ساعة. '}<a href="${R}returns/">سياسة الاستبدال والإرجاع</a></span></li><li>${ic.lock}<span><b>دفع آمن بتقنية 3D Secure</b>${x.pre ? 'مدى وفيزا وماستركارد وApple Pay. ' : 'مدى وفيزا وماستركارد وApple Pay وتابي. '}<a href="${R}payment/">طرق الدفع</a></span></li></ul>
${x.note ? `<p class="nt">${x.note}</p>` : ''}<details open><summary>${ic.ruler}المقاسات والخامات</summary>${dims(R, x)}<dl>${facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl><a class="fit" href="${fitMsg(x)}" target="_blank" rel="noopener">${ic.wa}<span><b>هل تناسب مساحتك؟</b>أرسل لنا مقاس المكان وصورته، ونساعدك في الاختيار.</span></a></details>
<details><summary>${ic.truck}التوصيل والاستلام</summary>${path(x.pre ? [['اليوم', 'تؤكد الطلب'], ['4 إلى 7 أشهر', 'تصل قطعتك'], ['بعدها', 'نوصلها إليك']] : [['اليوم', 'تطلب'], ['بعده', 'نجهّز طلبك'], ['1 إلى 3 أيام', 'يصلك في الرياض']])}<p>${x.pre ? 'تُطلب القطعة من المصنع وتصل خلال 4 إلى 7 أشهر.' : 'داخل الرياض من 1 إلى 3 أيام، وبقية المملكة من 1 إلى 4 أيام عمل.'} ${goods(x.d) ? 'مجاني للطلبات من 1,500 ريال، و35 ريال للطلبات الأقل.' : 'توصيل الأثاث داخل الرياض مجاني، وخارجها نرسل لك التكلفة لتوافق عليها أولًا.'} <a href="${R}shipping/">تفاصيل التوصيل والاستلام</a></p></details>
<details><summary>${ic.swap}الاستبدال والإرجاع</summary>${path(x.d == 'scents' && x.i != 3662 ? [['قبل الفتح', 'تُستبدل أو تُرجع'], ['48 ساعة', 'للإبلاغ عن ضرر']] : goods(x.d) ? [['48 ساعة', 'للإبلاغ عن ضرر'], ['3 أيام', 'للإرجاع'], ['7 أيام', 'للاستبدال']] : [['قبل التسليم', 'استبدال أو إرجاع'], ['عند الوصول', 'افحص القطعة'], ['48 ساعة', 'للإبلاغ عن ضرر']])}<p>${x.d == 'scents' && x.i != 3662 ? 'لا تُستبدل العطور والشموع ولا تُسترجع بعد فتحها.' : goods(x.d) ? 'الاستبدال خلال 7 أيام والإرجاع خلال 3 أيام، والقطعة غير مستخدمة وفي تغليفها الأصلي.' : 'يُستبدل الأثاث أو يُرجع قبل تسليمه، فافحصه عند وصوله.'} إن وصلت القطعة متضررة فأبلغنا خلال 48 ساعة. <a href="${R}returns/">السياسة كاملة</a></p></details></div></div></div>
<section class="w sc">${head(s ? `من مجموعة «${s.t}»` : 'قطع تكمّل اختيارك', null, 'اختر ما تريد، والمجموع يتغيّر معك.')}${bundle(R, x, pair)}</section>
${help(R, x.pre ? [2, 1, 4, 10, 0] : x.d == 'scents' ? [3, 4, 9, 12, 0] : goods(x.d) ? [3, 4, 8, 10, 0] : x.d == 'outdoor' ? [11, 3, 4, 8, 0] : [3, 4, 8, 1, 0])}
<section class="sc bst rvp">${booth(R)}<p class="fine w">آراء كتبها زوّار معارضنا على جوجل عن المتجر وخدمته.</p></section>
${sim.length > 2 ? `<section class="w sc">${head('قطع مشابهة', ['كل ' + kn(x.k), `${R}${x.d}/#${x.k}`])}${rail(R, sim, 'قطع مشابهة')}</section>` : ''}
<section class="w sc" data-seen hidden>${head('شاهدتها مؤخرًا')}<div class="rw"><div class="rail" data-sr tabindex="0" role="group" aria-label="شاهدتها مؤخرًا"></div>${ARS}</div></section>
<div class="sb" data-sb><div><b>${x.n}</b>${price(x.p)} <small>${x.pre ? 'تدفع 50% الآن' : tb(x.p) ? `أو ${q4(x.p)} ريال × 4 مع تابي` : 'شامل الضريبة'}</small></div><button class="btn" data-add="${x.i}" data-qty>${x.pre ? 'اطلب مسبقًا' : 'أضف إلى السلة'}</button></div>` }));
}

// ---------- checkout
const CITY = ['الرياض', 'جدة', 'مكة المكرمة', 'المدينة المنورة', 'الدمام', 'الخبر', 'الظهران', 'الأحساء', 'الطائف', 'بريدة', 'عنيزة', 'حائل', 'تبوك', 'أبها', 'خميس مشيط', 'جازان', 'نجران', 'ينبع', 'مدينة أخرى'];
const fld = (n, t, x = '', w = '') => `<div class="fd ${w}"><label for="${n}">${t}</label><input id="${n}" name="${n}" ${x}><p class="er" id="${n}e" hidden></p></div>`;
put('checkout/index.html', page({ R: '../', title: 'إتمام الطلب', cls: 'chk', desc: 'بياناتك والتوصيل والدفع في صفحة واحدة.', body: `<div class="w"><header class="ph1"><h1>إتمام الطلب</h1><ol class="stp" data-stp><li class="ok"><a href="../all/" data-open="cart">السلة</a></li><li class="on">بياناتك</li><li>الدفع</li><li>التأكيد</li></ol></header><div class="em" data-ce hidden><p>سلتك فارغة. اختر قطعة لتكمل الطلب.</p><a class="btn" href="../all/">تصفّح المنتجات</a></div>
<form class="co" data-co novalidate><div class="cf"><fieldset><legend>بياناتك</legend><div class="f2">${fld('name', 'الاسم', 'autocomplete="name" required')}${fld('tel', 'رقم الجوال', 'type="tel" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="05XXXXXXXX" required')}</div></fieldset>
<fieldset><legend>الاستلام</legend><div class="op"><label><input type="radio" name="how" value="ship" checked><span><b>توصيل إلى البيت</b><small>الرياض 1 إلى 3 أيام، وبقية المملكة 1 إلى 4 أيام عمل</small></span></label><label><input type="radio" name="how" value="pick"><span><b>استلام من معرض حطين</b><small>جاهز خلال 1 إلى 3 أيام عمل، مجانًا</small></span></label></div>
<div class="f2" data-ad><div class="fd"><label for="city">المدينة</label><select id="city" name="city" autocomplete="address-level2">${CITY.map(c => `<option>${c}</option>`).join('')}</select></div>${fld('area', 'الحي', 'required autocomplete="address-level3"')}${fld('street', 'الشارع ورقم المبنى', 'required autocomplete="street-address"', 'fw')}</div></fieldset>
<fieldset><legend>الدفع</legend><div class="op pay"><label><input type="radio" name="pay" value="Apple Pay" checked><span><b>Apple Pay</b></span><i>${LOGOS.apple}</i></label><label><input type="radio" name="pay" value="بطاقة"><span><b>بطاقة بنكية</b></span><i>${LOGOS.mada}${LOGOS.visa}${LOGOS.mc}</i></label><label><input type="radio" name="pay" value="تابي"><span><b>ادفع لاحقًا على 4 دفعات مع تابي</b><small data-tb></small></span><i>${LOGOS.tabby}</i></label></div></fieldset>
<fieldset><legend>إضافات للطلب</legend><label class="gf"><input type="checkbox" name="gift" data-gf>${ic.gift}<span><b>هذا الطلب هدية</b><small>اكتب رسالتك ونرسلها مع الطلب</small></span></label><div class="gfm" data-gfm><div><label class="sr" for="gmsg">رسالة الهدية</label><textarea id="gmsg" name="gmsg" rows="3" maxlength="240" placeholder="اكتب رسالتك هنا"></textarea></div></div><div class="fd"><label for="note">أي شيء نحتاج أن نعرفه عن التوصيل (اختياري)</label><textarea id="note" name="note" rows="3"></textarea></div></fieldset></div>
<aside class="ck"><details class="cs" open><summary><h2>طلبك</h2><span data-ctt></span></summary><div data-cl2></div><dl data-ct2></dl><p class="eta" data-ce2></p></details><div class="cg"><button class="btn" data-ok>أكّد الطلب</button><ul class="cok"><li>${ic.swap}استبدال خلال 7 أيام</li><li>${ic.seal}الأسعار شاملة الضريبة</li><li>${ic.chat}<a href="https://wa.me/${WA}">لديك سؤال؟ راسلنا</a></li></ul><p class="fine">بالتأكيد أنت توافق على <a href="../terms/">الشروط</a> و<a href="../returns/">سياسة الإرجاع</a>.</p></div></aside><div class="cbar" data-cbar><p><small>المجموع</small><span data-ctt></span></p><button class="btn">أكّد الطلب</button></div></form>
<div class="dn" data-dn hidden tabindex="-1"><svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M7 12.4l3.4 3.4L17 9"/></svg><h2>بيانات طلبك مكتملة</h2><p>هذه نسخة معاينة من المتجر. لم يُخصم أي مبلغ ولم يُسجَّل الطلب، وتظهر هنا رسالة تأكيد الطلب ورقمه بعد ربط الدفع.</p><a class="btn" href="../">عد إلى المتجر</a></div></div>` }));

// ---------- information
const POL = [['shipping', 'truck'], ['returns', 'swap'], ['payment', 'card'], ['terms', 'doc'], ['privacy', 'shield']];
// a line of text, a list with ticks, { no } what is not accepted, { steps } an order of steps, { table } first row is the head
const para = p => typeof p == 'string' ? `<p>${p}</p>` : Array.isArray(p) ? `<ul>${p.map(l => `<li>${l}</li>`).join('')}</ul>` : p.no ? `<ul class="no">${p.no.map(l => `<li>${l}</li>`).join('')}</ul>` : p.steps ? `<ol>${p.steps.map(l => `<li>${l}</li>`).join('')}</ol>` : `<table class="c${p.table[0].length}"><thead><tr>${p.table[0].map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${p.table.slice(1).map(([h, ...c]) => `<tr><th scope="row">${h}</th>${c.map((v, k) => `<td data-h="${p.table[0][k + 1]}">${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
for (const [k] of POL) { const o = INFO[k]; put(k + '/index.html', page({ R: '../', title: o.t, desc: o.d, own: 1, body: `<div class="w">${crumb('../', [o.t])}<header class="ph1"><h1>${o.t}</h1><p>${o.d}</p></header><div class="pl"><aside><nav class="pn" aria-label="سياسات المتجر">${POL.map(([q, i]) => `<a href="../${q}/"${q == k ? ' aria-current="page"' : ''}>${ic[i]}${INFO[q].t}</a>`).join('')}</nav><nav class="pt1" aria-label="في هذه الصفحة"><b>في هذه الصفحة</b>${o.s.map(([h], n) => `<a href="#s${n + 1}">${h}</a>`).join('')}</nav></aside>
<div class="pc1">${o.sum ? `<div class="sm">${o.sum.map(([i, a, b]) => `<p>${ic[i]}<b>${a}</b>${b}</p>`).join('')}</div>` : ''}${o.s.map(([h, ...l], n) => `<section id="s${n + 1}"><h2>${h}</h2>${l.map(para).join('')}</section>`).join('')}
<section class="hlp"><h2>لم تجد إجابتك؟</h2><p>فريق خدمة العملاء يجيبك قبل الطلب وبعده.</p><div><a href="tel:+${WA}">${ic.chat}<bdi dir="ltr">${PHONE}</bdi></a><a href="mailto:${MAIL}">${ic.doc}${MAIL}</a><a href="../faq/">${ic.check}الأسئلة الشائعة</a></div></section></div></div></div>`.replace(/%R%/g, '../') })); }
const qs = [...new Set(FAQ.map(f => f[0]))];
put('faq/index.html', page({ R: '../', own: 1, title: 'أسئلة شائعة', desc: 'الطلب والتوصيل والدفع والاستبدال.', body: `<div class="w info">${crumb('../', ['أسئلة شائعة'])}<header class="ph1"><h1>أسئلة شائعة</h1></header></div>${svc('../')}<div class="w info">${qs.map(t => `<section><h2>${t}</h2>${FAQ.filter(f => f[0] == t).map(([, q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`).join('')}<p class="hp">لم تجد إجابتك؟ <a href="https://wa.me/${WA}">اسألنا على واتساب</a>.</p></div>` }));
put('showrooms/index.html', page({ R: '../', title: 'المعارض', desc: 'معرضان في الرياض: حطين وصحارى مول.', body: `<div class="w info">${crumb('../', ['المعارض'])}<header class="ph1"><h1>المعارض</h1><p>شاهد القطعة والمس خامتها قبل أن تطلب. راسلنا قبل الزيارة لنتأكد أنها معروضة.</p></header><div class="sr2"><section><h2>معرض حطين</h2><p>${PLACE.address}، الدائري الشمالي الفرعي</p><p><a href="tel:+966114790007"><bdi dir="ltr">${PLACE.phone}</bdi></a></p><p>${PLACE.rating} من 5 على Google، من ${PLACE.count} تقييمًا</p><a class="btn" href="${esc(PLACE.dir)}">افتح الاتجاهات</a></section><section><h2>معرض صحارى مول</h2><p>${MALL.name}، الرياض</p><p><a href="https://wa.me/${WA}">واتساب <bdi dir="ltr">${PHONE}</bdi></a></p><a class="btn" href="${MALL.url}">افتح الاتجاهات</a></section></div></div>` }));

// ---------- data for the scripts: name, price, picture, stock, number, brand, department, shelf, before price, pre-order, photo
put('data.js', 'window.LMD=' + JSON.stringify(Object.fromEntries(ALL.map(x => { const g = mainG(x); return [x.i, [x.n, x.p, `${x.i}-${g[0]}s`, x.mx, x.sku || x.i, x.b, x.d, x.k, x.old, +x.pre, +(g[1] == 'p'), x.l ? short(x) : '', more(x), x.size || '', x.mat || '', x.col || '']]; }))) + ';window.LMDD=' + JSON.stringify(Object.fromEntries(DK.map(d => [d, [DEPTS[d].n, Object.fromEntries(Object.entries(DEPTS[d].k).map(([k, [n]]) => [k, n]))]]))) + `;window.LMDP=${JSON.stringify(Object.fromEntries(Object.entries(PAIRS).map(([i, l]) => [i, l.filter(y => !y.pre).map(y => +y.i)])))};window.LMDS=${JSON.stringify(SETS.map(s => [s.t, s.l.map(l => l[0])]))};window.LMDX=${JSON.stringify([PLACE.rating, RATE, PLACE.count])}`);
for (const f of ['style.css', 'app.js', 'track.js']) fs.copyFileSync(D + f, OUT + f);
// pictures no page uses are left out
const used = new Set(); const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => e.isDirectory() ? walk(d + e.name + '/') : e.name.endsWith('.html') && [...fs.readFileSync(d + e.name, 'utf8').matchAll(/img\/([\w-]+\.webp)/g)].forEach(m => used.add(m[1])));
walk(OUT); ALL.forEach(x => used.add(`${x.i}-${mainG(x)[0]}s.webp`));
const have = new Set(fs.readdirSync(OUT + 'img')); const miss = [...used].filter(f => !have.has(f)); if (miss.length) console.log('missing', miss);
let n = 0; if (process.argv.includes('--prune')) for (const f of have) if (!used.has(f)) { fs.unlinkSync(OUT + 'img/' + f); n++; }
console.log(ALL.length, 'products,', used.size, 'pictures,', n, 'removed');
