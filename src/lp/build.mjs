// The small store for the ads: a home page, a page for each group and each piece, a cart, checkout, and the store's policies.
// node src/lp/build.mjs    writes lp/ (one folder that runs on any host)
// Prices, stock, names and pictures are the shop's: run `node src/shop/prices.mjs` first to refresh prices and stock.
import fs from 'node:fs';
import path from 'node:path';
import cfg from '../config.mjs';
import { ROOT, byId } from '../lib/data.mjs';
import { copyFor } from '../copy.mjs';
import { I } from '../lib/icons.mjs';
import { esc } from '../lib/ui.mjs';
import { LOGOS } from '../shop/logos.mjs';
import { PLACE, MALL, GOOGLE } from '../shop/google.mjs';
import { INFO, FAQ } from './info.mjs';

const OUT = path.join(ROOT, 'lp'), read = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'src/shop', f), 'utf8'));
const { products: RAW, colors: COLORS, sizes: SIZES } = read('products.json'), LIVE = read('live.json').items, GAL = read('gallery.json');

/* online ordering. 'demo': every step works and nothing is charged or sent. 'off': hides it everywhere, and WhatsApp stays the only way to order.
   Turn it to 'off' if the page goes to ads before the payment gateway is connected (see pay() in lp.js) */
const ONLINE = 'demo';
/* delivery (halalas): free for furniture in Riyadh and for other orders from FREE, FEE below that */
const FREE = 150000, FEE = 3500;

/* ---------- the three groups ---------- */
/* code: ends every WhatsApp message, so the team knows the group. hero: d (wide) and m (phone) pictures; d can be three tall pictures. tag: the piece in the picture */
const GROUPS = {
  outdoor: {
    code: 'OUT', name: 'الجلسات الخارجية', short: 'الخارجية', icon: 'home', hero: { d: 's-h3', m: 's-h3m', tag: '92' },
    h: ['مساء أطول', 'في حوشك'], p: 'كنب وكراسي وطاولات من Indian Ocean، للحوش والسطح والشرفة.',
    say: 'السلام عليكم، أرغب في جلسة خارجية، وأودّ معرفة ما يناسب مساحتي.', ids: ['92', '114', '128', '103', '1509', '1500', '129', '1563'],
    set: { img: 'set', w: 1772, h: 1018, name: 'جلسة Marina كاملة', line: 'كنبة ثلاثية وكرسيان وطاولة قهوة. أضفها كلها بضغطة، أو اختر منها ما يكفي مساحتك.', items: [['92', 1, 31, 47], ['114', 2, 76, 56], ['128', 1, 56, 71]] }
  },
  best: {
    code: 'BEST', name: 'الأكثر مبيعًا', short: 'الأكثر مبيعًا', icon: 'gift', hero: { d: ['1851-2', '3736-1', '1851-3'], m: '3736-1', tag: '3736' },
    h: ['الأكثر طلبًا', 'في معرضنا'], p: 'فوّاحات وصناديق هدايا من Baobab، ودوارق ضيافة وكتب.',
    say: 'السلام عليكم، أرغب في الطلب من القطع الأكثر مبيعًا.', ids: ['1851', '3736', '2214', '1087', '457', '2344', '3662', '3362']
  },
  home: {
    code: 'HOME', name: 'المجلس والصالة', short: 'المجلس', icon: 'couch', hero: { d: 's-sofa', m: 's-sofam', tag: '6694' },
    h: ['مجلس يليق', 'بضيوفك'], p: 'كنب وكراسي وطاولات من دور عالمية، تختارها من هنا أو تراها في معرضنا.',
    say: 'السلام عليكم، أرغب في أثاث لبيتي، وأحتاج مساعدة في الاختيار.',
    rooms: [['المجلس', 'majlis', 'p-tables', 1000, 1000, '50% 80%', ['6695', '6686', '6723', '6694', '4549', '6713']], ['ركن القراءة', 'reading', 'p-chairs', 1000, 1000, '60% 70%', ['6671', '6687', '4547', '6722', '6697', '2766']], ['غرفة الطعام', 'dining', '6683-1', 734, 1100, '50% 60%', ['6683', '6658', '6656', '1357', '2642', '3463']], ['المدخل', 'entrance', 'v-console', 540, 960, '50% 60%', ['6756', '6765', '6647', '85', '333', '3928']]]
  }
};
/* what goes beside each group on its own page. sets: ready combinations, [piece, how many]. care: what the client's shop already advises */
const MORE = {
  outdoor: {
    lead: 'قطع صُنعت لتبقى في الخارج: حبل منسوج يتحمّل الشمس، وفولاذ مقاوم للصدأ، وزجاج مقسّى.', title: 'الجلسات الخارجية | Marina وPimlico Club',
    gh: ['جلسات جاهزة', 'حسب مساحتك'], gp: 'اختر الأقرب لمكانك، وأضفها كاملة.',
    sets: [['ركن صغير', 'لشرفة أو زاوية هادئة', '114-0', [['114', 1], ['129', 1]]], ['جلسة لشخصين', 'كرسيان متقابلان وطاولة قهوة', '1509-0', [['1509', 2], ['128', 1]]], ['جلسة عائلية', 'كنبة ثلاثية وكرسيان وطاولة', 'set', [['92', 1], ['114', 2], ['128', 1]]]],
    care: [['الحبل المنسوج', 'اغسله بالماء وصابون خفيف.'], ['الوسائد', 'احفظها في الداخل وقت المطر والغبار.'], ['الزجاج والمعدن', 'امسحهما بقطعة ناعمة، دون مواد كاشطة.']],
    tips: [['قِس المكان أولًا', 'كنبة Marina الثلاثية عرضها 220 سم وعمقها 80 سم. اترك حولها ممرًا مريحًا للحركة.'], ['ابدأ بالقطعة الأكبر', 'ضع الكنبة أولًا، ثم وزّع الكراسي والطاولة أمامها.'], ['اختر لونين', 'الكحلي مع الأبيض أو البيج يسهّل إضافة الوسائد الملوّنة لاحقًا.']],
    faq: ['متى يصل طلبي؟', 'ما هو الطلب المسبق؟', 'كيف أعتني بأثاثي الخارجي؟', 'هل يمكنني مشاهدة القطعة قبل الشراء؟']
  },
  best: {
    lead: 'عطور منزلية وصناديق هدايا وقطع ضيافة وكتب، تطلبها اليوم وتصلك في علبتها.', title: 'الأكثر مبيعًا | فوّاحات وهدايا Baobab',
    occ: [['home', 'بيت جديد'], ['thanks', 'شكر وتقدير'], ['wedding', 'زواج'], ['visit', 'زيارة']],
    care: [['الفوّاحات', 'اقلب الأعواد مرة في الأسبوع، وأبعدها عن المكيّف والشمس.'], ['الشموع', 'في أول إشعال اتركها حتى يذوب السطح كاملًا، وقصّ الفتيل إلى نصف سنتيمتر قبل كل مرة.'], ['الجلد', 'امسحه بقطعة ناعمة جافة، وابتعد عن الماء الزائد.']],
    tips: [['للمداخل', 'ضع الفوّاحة على الكونسول أو طاولة المدخل، فيستقبل عطرها الضيوف من أول خطوة.'], ['للمجلس', 'الأحجام الكبيرة من 2 لتر تناسب المساحات الواسعة.'], ['للإهداء', 'صناديق الهدايا تصل في علبتها، وتناسب من لا تعرف ذوقه في العطور.']],
    faq: ['كم تكلفة التوصيل؟', 'متى يصل طلبي؟', 'هل العطور والشموع تُسترجع؟', 'ما الفرق بين الطلب أونلاين وعبر واتساب؟']
  },
  home: {
    lead: 'قطع مختارة لأربع غرف، تراها معًا قبل أن تقرر.', title: 'أثاث المجلس والصالة وغرفة الطعام',
    care: [['المخمل', 'نظّف الغبار بفرشاة ناعمة في اتجاه الوبر، وجفّف أي انسكاب فورًا دون فرك.'], ['الخشب', 'امسحه بقطعة شبه جافة، وأبعده عن الشمس المباشرة.'], ['الحجر والرخام', 'امسحه بقطعة رطبة وصابون محايد، وابتعد عن الخل والليمون.']],
    tips: [['قِس الباب والممر', 'قبل الطلب قِس الباب والممر والمصعد، وقارنها بمقاسات القطعة المكتوبة في صفحتها.'], ['بين الكنبة والطاولة', 'اترك 40 إلى 45 سم بينهما، لتصل إلى فنجانك وتمر بسهولة.'], ['حول طاولة الطعام', 'اترك 90 سم تقريبًا خلف الكراسي للحركة.']],
    faq: ['هل يمكنني مشاهدة القطعة قبل الشراء؟', 'كم تكلفة التوصيل؟', 'هل يمكنني الاستبدال أو الإرجاع؟', 'متى يصل طلبي؟']
  }
};
const REVIEWS = ['Atheer Almousa', 'Bee blogg', 'أمل عبدالله', 'Maha Sa', 'Hessa HM', 'Aroob'];
const AREA = ['الرياض', 'مكة المكرمة', 'المدينة المنورة', 'المنطقة الشرقية', 'القصيم', 'عسير', 'تبوك', 'حائل', 'الحدود الشمالية', 'جازان', 'نجران', 'الباحة', 'الجوف'];

/* ---------- pieces ---------- */
const FURN = ['sofa', 'chair', 'dchair', 'table', 'stable', 'dtable', 'console'], OTHER = ['6694', '6722', '6686', '6683'];   // OTHER: the room picture shows another colour or is already beside the cards, so the card keeps the plain one
const used = new Set(), use = k => (used.add(k), k);
const P = Object.fromEntries(RAW.map(p => {
  const vs = p.variants.filter(v => LIVE[v.id] && /متوفر|مسبق/.test(LIVE[v.id].stock)).map(v => ({ ...v, price: LIVE[v.id].price, pre: /مسبق/.test(LIVE[v.id].stock) })).sort((a, b) => a.pre - b.pre);
  return [p.id, { ...p, ...copyFor(byId[p.id]), vs, furn: FURN.includes(p.kind) || p.section === 'outdoor' || ['92', '103'].includes(p.id) }];
}).filter(([, p]) => p.vs.length));
const ids = G => (G.ids || G.rooms.flatMap(r => r[6])).filter(i => P[i]);
const ALL = [...new Set(Object.values(GROUPS).flatMap(ids))];
const room = p => (OTHER.includes(p.id) ? null : GAL[p.vs[0].id].find(([, t]) => t === 'p')?.[0]);
const plain = v => GAL[v.id].find(([, t]) => t === 'c')?.[0] || GAL[v.id][0][0];
const num = h => (h / 100).toLocaleString('en-US', { minimumFractionDigits: h % 100 ? 2 : 0, maximumFractionDigits: 2 });
const sar = h => `<span class="sar"><bdi>${num(h)}</bdi> ر.س</span>`;
const dims = v => (v.dims || []).filter(Boolean);
/* returns, as the store's published policy puts it: furniture before delivery only, scents and household pieces not once opened, the rest 7 and 3 days */
const back = p => (p.furn ? 'قبل التسليم. افحصها عند وصولها، وأبلغنا خلال 48 ساعة عن أي ضرر' : p.noReturn || p.kind === 'giftbox' || p.section === 'scent' || p.brand === 'Côte Noire' ? 'لا تُستبدل ولا تُسترجع بعد فتحها. أبلغنا خلال 48 ساعة إن وصلت متضررة' : 'استبدال خلال 7 أيام وإرجاع خلال 3 أيام، بحالتها وتغليفها');
const shipsAs = p => (p.furn ? 'مجاني داخل الرياض، وخارجها نرسل لك التكلفة لتوافق عليها قبل الشحن' : 'مجاني للطلبات من 1,500 ر.س، و35 ر.س للطلبات الأقل');
/* what the script needs about each piece. Written once, to files/data.js */
const DATA = Object.fromEntries(ALL.map(id => { const p = P[id]; return [id, { n: p.name[0], f: p.furn ? 1 : 0,
  v: p.vs.map(v => ({ id: v.id, p: v.price, c: v.color, z: v.size, o: v.pre ? 1 : 0, w: v.dims, g: GAL[v.id].slice(0, 5).map(([k, t]) => [use(k), t]) })) }]; }));

/* ---------- small parts ---------- */
const pic = (k, alt, w, h, x = 'loading="lazy"') => `<img src="%R%files/${use(k)}.webp" alt="${esc(alt)}" width="${w}" height="${h}" decoding="async" ${x}>`;
const icon = n => `<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${I[n]}</svg>`;
const logo = fs.readFileSync(path.join(ROOT, 'src/shop/logo.svg'), 'utf8').replace('<svg ', '<svg class="logo" aria-hidden="true" ');
const lat = t => t.replace(/Baobab|Indian Ocean|Pimlico Club|Marina|California/g, '<bdi lang="en">$&</bdi>');
const mark = t => `<em>${t}</em>`;
const wa = (t, code = 'WEB') => esc(`https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(`${t}\nرمز الصفحة: ${code}`)}`);
const waBtn = (label, t, G, cls = '') => `<a class="btn ${cls}" href="${wa(t, G?.code)}" data-wa target="_blank" rel="noopener">${icon('wa')}<span>${label}</span></a>`;
const pays = (...k) => `<ul class="pays" aria-label="طرق الدفع">${k.map(x => `<li>${LOGOS[x]}</li>`).join('')}</ul>`;
const card = (id, extra = '') => { const p = P[id], v = p.vs[0], r = room(p), few = p.vs.length > 1 && new Set(p.vs.map(x => x.color)).size > 1, d = dims(v);
  return `<li class="card"${extra}><a class="ph${r ? ' in' : ''}" href="%R%p/${id}/">${r ? pic(r, p.name[0], 736, 1100) : ''}${pic(plain(v), r ? '' : p.name[0], 1000, 1000, `loading="lazy"${r ? ' class="alt"' : ''}`)}${v.pre ? '<i>طلب مسبق</i>' : ''}</a>
<div class="ct"><p class="br" lang="en" dir="ltr">${esc(p.brand)}</p><h3><a href="%R%p/${id}/">${lat(esc(p.name[0]))}</a></h3><p class="ab">${few ? `<span class="sw">${[...new Set(p.vs.map(x => x.color))].slice(0, 4).map(c => `<i style="background:${COLORS[c][2]}" title="${COLORS[c][0]}"></i>`).join('')}</span>` : ''}${d.length > 1 ? `<span class="sar"><bdi dir="ltr">${d.join(' × ')}</bdi> سم</span>` : esc(p.volume?.[0] || p.line?.[0]?.split(/[،.]/)[0] || '')}</p><p class="pr">${sar(v.price)}</p>
<div class="do">${v.pre ? `<a class="btn add" href="%R%p/${id}/"><span>اطلبها مسبقًا</span></a>` : `<button type="button" class="btn add" data-add="${v.id}">${icon('bag')}<span>أضف للسلة</span></button>`}<a class="btn wab" data-order="${v.id}" href="${wa(`السلام عليكم، أرغب في طلب ${p.name[0]} (رقم ${v.id}).`)}" target="_blank" rel="noopener" aria-label="اطلب ${esc(p.name[0])} عبر واتساب">${icon('wa')}</a></div></div></li>`; };
const rail = (l, name) => `<div class="rail"><ul class="cards" tabindex="0" aria-label="${name}">${l.filter(i => P[i]).map(i => card(i)).join('\n')}</ul><button type="button" class="ar nx" aria-label="التالي">${icon('prev')}</button><button type="button" class="ar pv" aria-label="السابق">${icon('prev')}</button></div>`;

/* ---------- pages ---------- */
const K = Object.entries(GROUPS), S = GROUPS.outdoor.set;
const groupOf = id => K.find(([, g]) => ids(g).includes(id))[0];
const title = (a, b, p = '', more = '') => `<header class="sh rise"><div><h2>${a} ${mark(b)}</h2>${p ? `<p>${p}</p>` : ''}</div>${more}</header>`;
const all = (k, t) => `<a class="all" href="%R%${k}/">${t}${icon('prev')}</a>`;
const crumb = (...l) => `<nav class="crumb" aria-label="المسار"><a href="%R%">الرئيسية</a>${l.map(([t, h]) => (h ? `<a href="%R%${h}">${t}</a>` : `<span aria-current="page">${t}</span>`)).join('')}</nav>`;
const qs = l => `<div class="fq">${FAQ.filter(f => l.includes(f[1])).sort((a, b) => l.indexOf(a[1]) - l.indexOf(b[1])).map(([, q, a]) => `<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')}</div>`;
const bg = (g, x) => (Array.isArray(g.hero.d) ? `<div class="tri">${g.hero.d.map(d => pic(d, '', 733, 1100, x)).join('')}</div>${pic(g.hero.m, '', 733, 1100, `${x} class="mo"`)}` : `<picture><source media="(max-width:800px)" srcset="%R%files/${use(g.hero.m)}.webp">${pic(g.hero.d, '', 1800, 900, x)}</picture>`);
const tag = (k, g, x) => { const t = P[g.hero.tag]; return t ? `<a class="tag" href="%R%p/${t.id}/"><span class="th">${pic(plain(t.vs[0]), '', 1000, 1000, x)}</span><span><small>${k === 'home' ? 'من نفس الموديل' : 'في الصورة'}</small><b>${lat(esc(t.name[0]))}</b>${sar(t.vs[0].price)}</span></a>` : ''; };
const bundle = (items, label = 'أضفها للسلة') => { const l = items.map(([i, q]) => `${P[i].vs[0].id}:${q}`).join(','); return `<div class="bs"><button type="button" class="btn" data-addset="${l}">${icon('bag')}<span>${label}</span></button><a class="btn wab" data-order-set="${l}" href="${wa('السلام عليكم، أرغب في جلسة خارجية.', 'OUT')}" target="_blank" rel="noopener" aria-label="اطلبها عبر واتساب">${icon('wa')}</a></div>`; };
const sum = l => l.reduce((s, [i, q]) => s + P[i].vs[0].price * q, 0), stocked = l => l.every(([i]) => P[i] && !P[i].vs[0].pre);

const hero = `<section class="hero" id="top" aria-roledescription="عرض شرائح" aria-label="المجموعات">${K.map(([k, g], i) => { const x = i ? 'loading="eager" fetchpriority="low"' : 'fetchpriority="high"';
  return `<div class="sl${i ? '' : ' on'}" data-k="${k}"${i ? ' inert' : ''}><div class="bgs">${bg(g, x)}</div>
<div class="w"><div class="tx"><h2>${g.h[0]}<br>${g.h[1]}</h2><p>${lat(g.p)}</p><div class="bs"><a class="btn lt" href="%R%${k}/"><span>تسوّق المجموعة</span></a>${waBtn('اسألنا على واتساب', g.say, g, 'glass')}</div></div>${tag(k, g, x)}</div></div>`; }).join('\n')}
<div class="w swt"><div class="sws">${K.map(([k, g], i) => `<button type="button" data-sl="${k}" aria-pressed="${!i}"><u></u><b>${g.name}</b><b class="sm">${g.short}</b></button>`).join('')}</div><button type="button" class="ps" aria-label="إيقاف الحركة">${icon('pause')}</button></div></section>`;
const promises = `<section class="prom"><ul class="w"><li>${icon('truck')}<span><b>توصيل الأثاث مجاني</b>داخل الرياض</span></li><li>${icon('shield')}<span><b>إن وصلت متضررة</b>أبلغنا خلال 48 ساعة</span></li><li>${icon('store')}<span><b>معرضان في الرياض</b>حطين وصحارى مول</span></li><li>${icon('star')}<span><b>${PLACE.rating} من 5 على Google</b>${PLACE.count} تقييمًا</span></li></ul></section>`;
const scene = stocked(S.items) ? `<div class="scene rise"><figure>${pic(S.img, 'جلسة Marina الخارجية على شرفة، صورة تصوّرية', S.w, S.h)}${S.items.map(([i, , x, y], n) => `<a class="dot" style="left:${x}%;top:${y}%" href="%R%p/${i}/" aria-label="${esc(P[i].name[0])}"><b>${n + 1}</b></a>`).join('')}</figure>
<div class="set"><h3>${lat(S.name)}</h3><p>${S.line}</p><ol>${S.items.map(([i, q]) => `<li><a href="%R%p/${i}/"><span class="th">${pic(plain(P[i].vs[0]), '', 1000, 1000)}</span><span><b>${q > 1 ? `${q} × ` : ''}${lat(esc(P[i].name[0]))}</b>${sar(P[i].vs[0].price * q)}</span></a></li>`).join('')}</ol><p class="tot"><span>الإجمالي</span><b>${sar(sum(S.items))}</b></p>${bundle(S.items, 'أضف الجلسة للسلة')}</div></div>` : '';
const tiles = `<div class="tiles">${GROUPS.home.rooms.map(([t, a, k, w, h, pos, l]) => `<a class="tile rise" href="%R%home/#${a}">${pic(k, '', w, h, `loading="lazy" style="object-position:${pos}"`)}<span><b>${t}</b>من ${sar(Math.min(...l.filter(i => P[i]).map(i => P[i].vs[0].price)))}</span></a>`).join('')}</div>`;

const ways = `<section class="ways" id="ways"><div class="w"><header class="sh c rise"><div><h2>اطلبها ${mark('بالطريقة')} التي تريحك</h2><p>السعر نفسه في الحالتين.</p></div></header><div class="wy">
<article class="on rise" data-online><h3>أونلاين</h3><p>أضف القطع إلى السلة، واكتب العنوان، وادفع. كل ذلك في صفحة واحدة ومن دون حساب.</p><div class="mock" aria-hidden="true"><p class="m-t"><span>طلبك</span><b>${sar(P['3736'].vs[0].price)}</b></p><div class="m-i">${pic(plain(P['3736'].vs[0]), '', 1000, 1000)}<span>${P['3736'].name[0]}</span></div><span class="m-a">ادفع بـ ${LOGOS.apple}</span><span class="m-b">أكّد الطلب</span></div>${pays('mada', 'visa', 'mc', 'apple', 'tabby')}<a class="btn full" href="%R%best/"><span>ابدأ التسوّق</span></a></article>
<article class="wt rise"><h3>عبر واتساب</h3><p>أرسل القطعة أو صورة المكان، ويردّ عليك الفريق بالتوفّر والمقاس والسعر مع التوصيل.</p><div class="chat" aria-hidden="true"><small>مثال توضيحي</small><p class="me">السلام عليكم، أرغب في جلسة لحوش 4 × 5 أمتار.</p><p class="us">وعليكم السلام، يناسبه كنبة ثلاثية بعرض 220 سم وكرسيان. نرسل لك الإجمالي مع التوصيل.</p><p class="me">ممتاز، أكّدوا لي الطلب.</p></div>${waBtn('ابدأ المحادثة', 'السلام عليكم، أرغب في الطلب من المتجر.', null, 'full grn')}</article></div></div></section>`;
/* customers' chat screenshots: any .webp in src/lp/shots/ joins the reviews. Real chats only, with the customer's consent and the name and number covered */
const SHOTS = path.join(ROOT, 'src/lp/shots'), shots = fs.existsSync(SHOTS) ? fs.readdirSync(SHOTS).filter(f => f.endsWith('.webp')).sort() : [];
const stars = `<span class="str" aria-hidden="true">${icon('star').repeat(5)}</span>`;
const reviews = (n = 6) => `<section class="gp" id="reviews"><div class="w"><header class="sh two rise"><h2>ماذا يقول ${mark('زوّارنا')}</h2><a class="gr" href="${PLACE.url}" target="_blank" rel="noopener"><b>${PLACE.rating}</b><span>من 5 على Google<small>${PLACE.count} تقييمًا</small></span></a></header><ul class="rv" tabindex="0" aria-label="تقييمات من Google">${REVIEWS.slice(0, n).map(n => GOOGLE.find(g => g.n === n)).map((g, i) => `<li class="sho"><p class="top"><b>${PLACE.name}</b><span>تقييمات Google</span></p><p class="who"><i class="c${i % 4}" aria-hidden="true">${esc(g.n[0].toUpperCase())}</i><b><bdi>${esc(g.n)}</bdi></b></p><p class="st">${stars}<span class="vh">5 من 5</span><small>${g.w}</small></p><q${g.en ? ' lang="en" dir="ltr" class="en"' : ''}>${esc(g.t)}</q><a href="${g.u}" target="_blank" rel="noopener" aria-label="تقييم ${esc(g.n)} على Google">اقرأه على Google</a></li>`).join('')}${shots.map(f => `<li class="sho"><img src="%R%files/chat-${f}" alt="محادثة واتساب مع عميل" loading="lazy"></li>`).join('')}</ul></div></section>`;
const WANT = { best: 'هدية', outdoor: 'جلسة خارجية', home: 'أثاث للمجلس' };
const help = k => `<section class="help" id="help"><div class="hp rise"><figure>${pic('6656-1', '', 683, 1024, 'loading="lazy" style="object-position:50% 78%"')}</figure><form id="hf" novalidate><h2>محتار؟ ${mark('نختار معك')}</h2><p>اكتب ما تبحث عنه، ونجهّز لك رسالة واتساب تراجعها قبل الإرسال.</p>
<fieldset><legend class="vh">ماذا تبحث عنه؟</legend><div class="pk">${['هدية', 'جلسة خارجية', 'أثاث للمجلس', 'غرفة طعام'].map(t => `<label><input type="radio" name="want" value="${t}"${t === (WANT[k] || 'هدية') ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
<div class="fg"><p class="fd"><label for="h-name">الاسم</label><input id="h-name" autocomplete="name" maxlength="60" required><span class="er" id="h-name-e" hidden></span></p><p class="fd"><label for="h-note">المساحة أو الميزانية <small>(اختياري)</small></label><input id="h-note" maxlength="100"></p></div><button class="btn grn big">${icon('wa')}<span>أرسل عبر واتساب</span></button></form></div></section>`;
const visit = `<p class="ad"><a href="${PLACE.url}" target="_blank" rel="noopener">موقع معرض حطين</a><a href="${MALL.url}" target="_blank" rel="noopener">موقع صحارى مول</a><a href="tel:${cfg.phone.replace(/ /g, '')}"><bdi dir="ltr">${cfg.phone}</bdi></a></p>`;
const faq = (l, h = ['قبل أن', 'تطلب']) => `<section class="gp" id="faq"><div class="w qa"><header class="sh"><div><h2>${h[0]} ${mark(h[1])}</h2><p>${PLACE.address}، و${MALL.name}.</p>${visit}</div></header><div>${qs(l)}<a class="all" href="%R%faq/">كل الأسئلة${icon('prev')}</a></div></div></section>`;

const PAGES = {};
const page = (dir, o) => { PAGES[dir] = o; };

/* home */
page('', { name: 'home0', title: 'La Maison Dorée | أثاث وهدايا وجلسات خارجية', desc: 'الأكثر مبيعًا والجلسات الخارجية وأثاث المجلس. اطلب أونلاين أو عبر واتساب.', body: `<h1 class="vh">La Maison Dorée</h1>${hero}\n${promises}
<section class="gp out" data-g="outdoor"><div class="w">${title('الجلسات', 'الخارجية', 'اضغط الأرقام على الصورة لترى كل قطعة وسعرها.', all('outdoor', 'كل الجلسات'))}${scene}</div></section>
<section class="gp" data-g="best"><div class="w">${title('الأكثر', 'مبيعًا', 'هدايا وعطور وقطع ضيافة.', all('best', 'كل الأكثر مبيعًا'))}</div>${rail(ids(GROUPS.best), 'الأكثر مبيعًا')}</section>
<section class="gp rm" data-g="home"><div class="w">${title('المجلس', 'والصالة', 'اختر الغرفة، وشاهد ما يناسبها.', all('home', 'كل الغرف'))}${tiles}</div></section>
${ways}\n${reviews()}\n${help()}\n${faq(['ما الفرق بين الطلب أونلاين وعبر واتساب؟', 'متى يصل طلبي؟', 'كم تكلفة التوصيل؟', 'هل يمكنني الاستبدال أو الإرجاع؟', 'هل يمكنني مشاهدة القطعة قبل الشراء؟'])}` });

/* the three groups */
const grid = (l, x) => `<ul class="cards grid">${l.map(i => card(i, x ? x(i) : '')).join('\n')}</ul>`;
const tips = m => `<section class="gp tp"><div class="w">${title('قبل أن', 'تختار')}<div class="tps">${m.tips.map(([h, t]) => `<article class="rise"><h3>${h}</h3><p>${lat(t)}</p></article>`).join('')}</div><div class="cr rise"><h3>${icon('shield')}العناية</h3><dl>${m.care.map(([h, t]) => `<div><dt>${h}</dt><dd>${t}</dd></div>`).join('')}</dl></div></div></section>`;
const others = k => `<section class="gp ot"><div class="w">${title('تابع', 'التسوّق')}<div class="tiles two">${K.filter(([x]) => x !== k).map(([x, g]) => `<a class="tile rise" href="%R%${x}/">${pic(g.hero.m, '', 733, 1100)}<span><b>${g.name}</b>من ${sar(Math.min(...ids(g).map(i => P[i].vs[0].price)))}</span></a>`).join('')}</div></div></section>`;
for (const [k, g] of K) {
  const m = MORE[k]; let main;
  if (k === 'outdoor') main = `<section class="gp out"><div class="w">${title('جلسة Marina', 'كاملة', 'اضغط الأرقام على الصورة لترى كل قطعة وسعرها.')}${scene}</div></section>
<section class="gp" id="all"><div class="w">${title('كل', 'القطع', 'الحبل المنسوج والخشب والزجاج، بأبعادها وأسعارها.')}${grid(ids(g))}</div></section>
<section class="gp out" id="sets"><div class="w">${title(m.gh[0], m.gh[1], m.gp)}<div class="sts">${m.sets.filter(x => stocked(x[3])).map(([n, d, im, l]) => `<article class="st-c rise"><figure>${pic(im, '', 1000, 1000)}</figure><div><h3>${n}</h3><p>${d}</p><ul>${l.map(([i, q]) => `<li><a href="%R%p/${i}/">${q > 1 ? `${q} × ` : ''}${lat(esc(P[i].name[0]))}</a></li>`).join('')}</ul><p class="tot"><span>الإجمالي</span><b>${sar(sum(l))}</b></p>${bundle(l)}</div></article>`).join('')}</div></div></section>`;
  if (k === 'best') { const l = ids(g), oc = i => ` data-occ="${(P[i].occ || []).join(' ')}"`, sc = l.filter(i => P[i].scent);
    main = `<section class="gp" id="all"><div class="w">${title('اختر حسب', 'المناسبة')}<div class="tabs" role="group" aria-label="المناسبة"><button type="button" data-f="" aria-pressed="true">الكل</button>${m.occ.filter(([o]) => l.some(i => P[i].occ?.includes(o))).map(([o, t]) => `<button type="button" data-f="${o}" aria-pressed="false">${t}</button>`).join('')}</div>${grid(l, oc)}</div></section>
<section class="gp out" id="scents"><div class="w">${title('دليل', 'الروائح', 'اختر الرائحة أولًا، ثم القطعة التي تحملها.')}<ul class="scn">${sc.map(i => `<li class="rise"><a href="%R%p/${i}/"><span class="th">${pic(plain(P[i].vs[0]), '', 1000, 1000)}</span><span><b>${P[i].scent[0]}</b><small>${esc(P[i].name[0])}</small></span>${sar(P[i].vs[0].price)}</a></li>`).join('')}</ul></div></section>`; }
  if (k === 'home') main = g.rooms.map(([t, a, im, w, h, pos, l], i) => `<section class="gp${i % 2 ? ' out' : ''}" id="${a}"><div class="w">${title(...(t.includes(' ') ? [t.split(' ')[0], t.split(' ')[1]] : ['', t]))}<div class="room"><figure>${pic(im, `${t}، من صور الدار المصنّعة`, w, h, `loading="lazy" style="object-position:${pos}"`)}</figure><ul class="cards">${l.filter(x => P[x]).map(x => card(x)).join('\n')}</ul></div></div></section>`).join('\n');
  const subs = { outdoor: [['all', 'كل القطع'], ['sets', 'جلسات جاهزة'], ['tips', 'قبل أن تختار'], ['faq', 'أسئلة']], best: [['all', 'كل القطع'], ['scents', 'دليل الروائح'], ['tips', 'قبل أن تختار'], ['faq', 'أسئلة']], home: [...(g.rooms || []).map(r => [r[1], r[0]]), ['tips', 'قبل أن تختار']] }[k];
  page(k, { name: 'group', k, code: g.code, title: `${m.title} | La Maison Dorée`, desc: m.lead, body: `<section class="hero one"><div class="sl on" data-k="${k}"><div class="bgs">${bg(g, 'fetchpriority="high"')}</div><div class="w"><div class="tx"><h1>${g.name}</h1><p>${lat(m.lead)}</p><div class="bs"><a class="btn lt" href="#${subs[0][0]}"><span>شاهد القطع</span></a>${waBtn('اسألنا على واتساب', g.say, g, 'glass')}</div></div>${tag(k, g, '')}</div></div></section>
<nav class="sub" aria-label="أقسام الصفحة"><div class="w">${subs.map(([h, t]) => `<a href="#${h}">${t}</a>`).join('')}</div></nav>
<div data-g="${k}">${main}</div>\n${tips(m).replace('<section class="gp tp"', '<section class="gp tp" id="tips"')}\n${reviews(3)}\n${help(k)}\n${faq(m.faq)}\n${others(k)}` });
}

/* a page for each piece */
const CARE = { velvet: 'نظّف الغبار بفرشاة ناعمة في اتجاه الوبر، وجفّف أي انسكاب فورًا دون فرك.', stone: 'امسح بقطعة رطبة وصابون محايد، وابتعد عن الخل والليمون.', wood: 'امسح بقطعة شبه جافة، وأبعد القطعة عن الشمس المباشرة.', metal: 'امسح بقطعة ناعمة جافة، دون مواد كاشطة.', weave: 'اغسل الحبل بالماء وصابون خفيف، واحفظ الوسائد وقت المطر والغبار.', leather: 'امسح بقطعة ناعمة جافة، وابتعد عن الماء الزائد.', candle: 'في أول إشعال اتركها حتى يذوب السطح كاملًا، وقصّ الفتيل إلى نصف سنتيمتر قبل كل مرة.', diffuser: 'اقلب الأعواد مرة في الأسبوع، وأبعدها عن المكيّف والشمس.' };
const WITH = { 6723: ['6713', '4547', '2766'], 6695: ['4547', '6686', '6687'], 4549: ['6713', '2766', '6671'], 6694: ['2766', '6713', '6697'], 92: ['114', '128', '129'], 103: ['128', '129', '1563'], 114: ['92', '128', '129'], 128: ['92', '114', '129'], 129: ['92', '114', '128'], 1509: ['128', '129', '1563'], 1500: ['1509', '1563', '129'], 1563: ['92', '114', '1509'], 6656: ['1357', '2642', '3463'], 6683: ['6658', '2642', '2214'], 1357: ['6656', '2642', '3463'], 6658: ['6683', '2642', '3463'], 6756: ['6765', '333', '3928'], 6647: ['85', '333', '3928'], 85: ['6647', '333', '3928'], 6765: ['6756', '3928', '333'] };
/* the piece beside a 90 × 200 cm door, at one scale */
const drawing = v => { const [w, d, h] = v.dims || []; if (!w || !h) return ''; const D = (d || 0) * .32, H = Math.max(h, 200), k = Math.min(300 / (w + D), 190 / (H + D)), s = x => +(x * k).toFixed(1), b = 232, x = 60, y = b - s(h), dx = s(D), dy = +(dx * .6).toFixed(1), X = x + s(w) + dx + 34;
  return `<svg class="dw" viewBox="0 0 ${Math.round(X + s(90) + 20)} 276" role="img" aria-label="رسم للقطعة بمقاسها بجانب باب 90 في 200 سم" direction="ltr"><path class="f2" d="M${x} ${y}l${dx} ${-dy}h${s(w)}l${-dx} ${dy}zM${x + s(w)} ${y}l${dx} ${-dy}v${s(h)}l${-dx} ${dy}z"/><rect x="${x}" y="${y}" width="${s(w)}" height="${s(h)}"/><path class="ln2" d="M${X} ${b}V${b - s(200)}h${s(90)}V${b}M10 ${b}H${X + s(90) + 12}"/><text x="${x + s(w) / 2}" y="${b + 24}" text-anchor="middle">${w}</text><text x="${x - 10}" y="${y + s(h) / 2 + 5}" text-anchor="end">${h}</text>${d ? `<text x="${x + s(w) + dx / 2 + 6}" y="${b + 24}" text-anchor="middle">${d}</text>` : ''}<text x="${X + s(45)}" y="${b - s(100)}" text-anchor="middle">باب</text></svg>`; };
for (const id of ALL) {
  const p = P[id], v = p.vs[0], k = groupOf(id), g = GROUPS[k], n = p.name[0], cs = [...new Set(p.vs.map(x => x.color))].filter(c => COLORS[c]), zs = [...new Set(p.vs.map(x => x.size))].filter(z => SIZES[z]);
  const like = [...new Set([...(WITH[id] || []), ...(k === 'home' ? g.rooms.find(r => r[6].includes(id))[6] : ids(g))])].filter(i => i !== id && P[i]).slice(0, 4), care = CARE[p.kind] || CARE[(p.mats || []).find(m => CARE[m])];
  const row = (a, b, x = '') => (b ? `<div${x}><dt>${a}</dt><dd>${b}</dd></div>` : ''), room0 = k === 'home' ? g.rooms.find(r => r[6].includes(id)) : null;
  page(`p/${id}`, { name: 'piece', k, code: g.code, id, title: `${n} | ${p.brand} | La Maison Dorée`, desc: p.line?.[0] || p.desc?.[0] || n,
    ld: { '@context': 'https://schema.org', '@type': 'Product', name: n, description: p.desc?.[0], brand: { '@type': 'Brand', name: p.brand }, sku: v.sku, offers: { '@type': 'Offer', price: (v.price / 100).toFixed(2), priceCurrency: 'SAR', availability: `https://schema.org/${v.pre ? 'PreOrder' : 'InStock'}` } },
    body: `<div class="w pc" data-g="${k}">${crumb([g.name, `${k}/`], ...(room0 ? [[room0[0], `home/#${room0[1]}`]] : []), [esc(n)])}<div class="pd">
<div class="gl"><div class="gm" tabindex="0" aria-label="صور القطعة">${GAL[v.id].slice(0, 5).map(([q, t], i) => pic(q, i ? '' : n, 1000, 1000, `class="t-${t}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}`)).join('')}</div><div class="gt"></div></div>
<div class="in"><p class="br" lang="en" dir="ltr">${esc(p.brand)}</p><h1>${lat(esc(n))}</h1><p class="de">${esc(p.line?.[0] || '')}</p><p class="pr">${sar(v.price)}</p><p class="tb" data-online></p>
${cs.length > 1 ? `<fieldset class="op"><legend>اللون: <b class="cn2">${COLORS[v.color][0]}</b></legend>${cs.map(c => `<label title="${COLORS[c][0]}"><input type="radio" name="c" value="${c}"${c === v.color ? ' checked' : ''}><i style="background:${COLORS[c][2]}"></i><span class="vh">${COLORS[c][0]}</span></label>`).join('')}</fieldset>` : ''}${zs.length > 1 ? `<fieldset class="op sz"><legend>المقاس</legend>${zs.map(z => `<label><input type="radio" name="z" value="${z}"${z === v.size ? ' checked' : ''}><span>${SIZES[z][0]}</span></label>`).join('')}</fieldset>` : ''}
<p class="av"></p><div class="by"><button type="button" class="btn big" data-now="${v.id}" data-online><span>اطلبها أونلاين</span></button><a class="btn big grn" data-buy="${v.id}" href="${wa(`السلام عليكم، أرغب في طلب ${n} (رقم ${v.id}).`, g.code)}" target="_blank" rel="noopener">${icon('wa')}<span>اطلبها عبر واتساب</span></a><button type="button" class="btn big ln" data-add="${v.id}">${icon('bag')}<span>أضفها للسلة</span></button></div>
<ul class="pm"><li>${icon('truck')}<span><b>التوصيل</b>${shipsAs(p)}. <a href="%R%shipping/">التفاصيل</a></span></li><li>${icon('swap')}<span><b>الاستبدال والإرجاع</b>${back(p)}. <a href="%R%returns/">التفاصيل</a></span></li><li>${icon('store')}<span><b>شاهدها أولًا</b>في معرض حطين أو صحارى مول، ونؤكد لك أنها معروضة. <a href="${wa(`السلام عليكم، هل ${n} (رقم ${v.id}) معروضة في المعرض؟`, g.code)}" data-wa target="_blank" rel="noopener">اسألنا</a></span></li></ul></div></div></div>
<section class="gp out"><div class="w dt2"><div class="rise"><h2>التفاصيل</h2><p class="lead">${esc(p.desc?.[0] || '')}</p><dl class="spec">${row('العلامة', `<bdi lang="en">${esc(p.brand)}</bdi>`)}${row('المقاس', dims(v).length ? '<span class="dm2"></span>' : '')}${row('ارتفاع الجلوس', p.seat ? `${p.seat} سم` : '')}${row('الخامة', p.material?.[0])}${row('الرائحة', p.scent?.[0])}${row('الحجم', p.volume?.[0])}${row('يشمل', p.includes?.[0])}${row('المنشأ', p.origin?.[0])}${row('عدد الصفحات', p.pages?.[0])}${row('العناية', care)}${row('رقم القطعة', `<bdi class="no">${v.id}</bdi>`)}</dl></div>${p.vs.some(drawing) ? `<figure class="dwf rise">${p.vs.map((x, i) => (drawing(x) ? `<div data-dw="${x.id}"${i ? ' hidden' : ''}>${drawing(x)}</div>` : '')).join('')}<figcaption>القطعة بجانب باب 90 × 200 سم، والأرقام بالسنتيمتر.</figcaption></figure>` : ''}</div></section>
<section class="gp"><div class="w">${title(...(WITH[id] ? ['تكتمل', 'معها'] : ['قد', 'تعجبك']), '', all(k, g.name))}${grid(like)}</div></section>
${faq(['متى يصل طلبي؟', 'هل يمكنني مشاهدة القطعة قبل الشراء؟', p.furn ? 'هل يمكنني الاستبدال أو الإرجاع؟' : p.section === 'scent' ? 'هل العطور والشموع تُسترجع؟' : 'هل يمكنني الاستبدال أو الإرجاع؟', 'وصلت القطعة متضررة، ماذا أفعل؟'])}
<div class="bar" data-g="${k}"><p>${sar(v.price)}</p><button type="button" class="btn" data-now="${v.id}" data-online><span>اطلبها أونلاين</span></button><a class="btn grn" data-buy="${v.id}" href="${wa(`السلام عليكم، أرغب في طلب ${n} (رقم ${v.id}).`, g.code)}" target="_blank" rel="noopener" aria-label="اطلبها عبر واتساب">${icon('wa')}<span>واتساب</span></a></div>` });
}

/* policies, questions and the store's story */
const para = x => (Array.isArray(x) ? `<ul>${x.map(i => `<li>${lat(i)}</li>`).join('')}</ul>` : `<p>${lat(x)}</p>`);
const INFOS = [...Object.entries(INFO).map(([k, i]) => [k, i.t]), ['faq', 'الأسئلة الشائعة'], ['about', 'من نحن ومعارضنا']];
const doc = (k, t, d, body, sum = '') => page(k, { name: 'doc', title: `${t} | La Maison Dorée`, desc: d, body: `<div class="w dc">${crumb([t])}<header class="dh"><h1>${t}</h1><p>${d}</p></header>${sum}<div class="dc-g"><nav class="dn" aria-label="صفحات المساعدة">${INFOS.map(([x, n]) => `<a href="%R%${x}/"${x === k ? ' aria-current="page"' : ''}>${n}</a>`).join('')}${waBtn('اسألنا', 'السلام عليكم، لدي سؤال.', null, 'grn')}</nav><div class="dt">${body}</div></div></div>` });
for (const [k, i] of Object.entries(INFO)) doc(k, i.t, i.d, i.s.map(([h, ...b]) => `<section><h2>${h}</h2>${b.map(para).join('')}</section>`).join('\n'), i.sum ? `<ul class="sm3">${i.sum.map(([c, a, b]) => `<li>${icon(c)}<span><b>${a}</b>${b}</span></li>`).join('')}</ul>` : '');
doc('faq', 'الأسئلة الشائعة', 'إجابات قصيرة عن الطلب والتوصيل والدفع والعناية.', [...new Set(FAQ.map(f => f[0]))].map(c => `<section><h2>${c}</h2>${qs(FAQ.filter(f => f[0] === c).map(f => f[1]))}</section>`).join('\n'));
const shop = (n, a, u, k, w, h) => `<li><figure>${pic(k, '', w, h)}</figure><div><h3>${n}</h3><p>${a}</p><a class="btn ln" href="${u}" target="_blank" rel="noopener">${icon('pin')}<span>افتح الموقع على الخريطة</span></a></div></li>`;
page('about', { name: 'doc', title: 'من نحن ومعارضنا | La Maison Dorée', desc: 'معرض في الرياض منذ 2018، يجمع الأثاث والديكور والجلسات الخارجية من علامات عالمية.', body: `<div class="w dc">${crumb(['من نحن ومعارضنا'])}<section class="ab1"><div><h1>بيت للأثاث ${mark('في الرياض')}</h1><p>بدأ La Maison Dorée في حي حطين نهاية 2018. نختار الأثاث والإكسسوارات والجلسات الخارجية من علامات عالمية، أغلبها أوروبية، ونجمعها في مكان واحد تراها فيه وتلمسها قبل أن تشتري.</p><p>هدفنا أن نكون خيارك الأول لتأثيث بيتك، بقطع عالية الجودة وتصاميم لا تتكرر في كل بيت.</p></div><figure>${pic('p-sofas', 'كنب بخامات بنية دافئة', 1000, 1000)}</figure></section>
<ol class="tl"><li><b>2018</b>افتتاح معرض حي حطين</li><li><b>2019</b>توسعة صالة العرض وإضافة قسم التصميم وخيارات الأقمشة</li><li><b>2022</b>افتتاح المتجر الإلكتروني</li></ol>
<section><header class="sh"><h2>زرنا في ${mark('الرياض')}</h2></header><ul class="shs">${shop('معرض حطين', `${PLACE.address}، الدائري الشمالي الفرعي. <bdi dir="ltr">${PLACE.phone}</bdi>`, PLACE.url, 'p-chairs', 1000, 1000)}${shop('صحارى مول', 'بوابة 5، الرياض.', MALL.url, 'p-best2', 1000, 1000)}</ul></section>
<section class="cta2"><h2>قبل الزيارة</h2><p>أخبرنا بالقطعة التي تريد رؤيتها، ونؤكد لك أنها معروضة.</p>${waBtn('رتّب زيارتك', 'السلام عليكم، أرغب في زيارة المعرض ومشاهدة بعض القطع.', null, 'grn')}</section></div>${reviews(3)}` });

/* checkout */
const fld = (id, label, attr, o = {}) => `<p class="fd ${o.c || ''}"><label for="${id}">${label}</label>${o.el || `<input id="${id}" name="${id}" ${attr} required>`}<span class="er" id="${id}-e" hidden></span></p>`;
const PAYS = [['card', 'بطاقة مدى أو ائتمانية', 'تكتب بيانات البطاقة في صفحة البنك الآمنة', ['mada', 'visa', 'mc']], ['apple', 'Apple Pay', 'بلمسة واحدة من جهازك', ['apple']], ['tabby', '4 دفعات مع تابي', '', ['tabby']]];
if (ONLINE !== 'off') page('checkout', { name: 'checkout', title: 'إتمام الطلب | La Maison Dorée', desc: 'أكمل بياناتك وادفع.', body: `<section class="w co" id="co"><h1 tabindex="-1">إتمام الطلب</h1><div class="none" hidden><p>سلتك فارغة. اختر قطعة أولًا، ثم عد لإتمام الطلب.</p><a class="btn big" href="%R%best/"><span>الأكثر مبيعًا</span></a></div><div class="co-g"><form id="cf" novalidate>
<section><h2><i>1</i>بياناتك</h2><div class="fg">${fld('name', 'الاسم الكامل', 'autocomplete="name" maxlength="60"')}${fld('tel', 'رقم الجوال', 'type="tel" inputmode="tel" dir="ltr" autocomplete="tel" placeholder="05xxxxxxxx"')}</div></section>
<section><h2><i>2</i>التوصيل</h2><div class="fg">${fld('area', 'المنطقة', '', { el: `<select id="area" name="area" autocomplete="address-level1">${AREA.map(a => `<option>${a}</option>`).join('')}</select>` })}${fld('city', 'المدينة', 'autocomplete="address-level2" maxlength="40"')}${fld('addr', 'الحي والشارع ورقم المبنى', 'autocomplete="street-address" maxlength="120"', { c: 'wd' })}</div><p class="shp" id="shp"></p></section>
<section><h2><i>3</i>الدفع</h2><div class="py">${PAYS.map(([k, t, s, l], i) => `<label class="po" data-p="${k}"><input type="radio" name="pay" value="${k}"${i ? '' : ' checked'}><i></i><span><b>${t}</b><small>${s}</small></span>${pays(...l).replace(' aria-label="طرق الدفع"', '')}</label>`).join('')}</div></section>
<button class="btn big full" id="pay"><span>أكّد الطلب</span></button><p class="agr">بتأكيد الطلب أنت توافق على <a href="%R%terms/">الشروط والأحكام</a> و<a href="%R%returns/">سياسة الاستبدال والإرجاع</a>.</p><p class="dm">نسخة تجريبية: لا يُخصم أي مبلغ، ولا يصل الطلب إلى المعرض.</p></form>
<aside><h2>طلبك</h2><ul class="ci" id="s-l"></ul><dl id="s-s"></dl><a class="btn full wab2" id="cowa" href="${wa('السلام عليكم، أرغب في إتمام طلبي.')}" target="_blank" rel="noopener">${icon('wa')}<span>أكمل الطلب عبر واتساب</span></a></aside></div></section>
<section class="ok" id="ok" hidden><div class="w"><i class="ok-i">${icon('check')}</i><h1 tabindex="-1"></h1><p>هكذا تظهر صفحة التأكيد للعميل بعد الدفع، ومعها رقم الطلب وموعد التوصيل.</p><p class="dm">نسخة تجريبية: لم يُخصم أي مبلغ، ولم يصل الطلب إلى المعرض.</p><ul class="ok-l"></ul><a class="btn big" href="%R%"><span>العودة للتسوّق</span></a></div></section>` });

/* ---------- the frame around every page ---------- */
const nav = k => K.map(([x, g]) => `<a href="%R%${x}/"${x === k ? ' class="on"' : ''} data-n="${x}">${g.name}</a>`).join('');
const header = o => `<header class="hd" id="hd"><div class="w"><nav aria-label="المجموعات">${nav(o.k)}</nav><a class="lg" href="%R%" aria-label="La Maison Dorée، الصفحة الرئيسية">${logo}</a><div class="ac"><a class="ib" href="${wa('السلام عليكم، لدي سؤال.', o.code)}" data-wa target="_blank" rel="noopener" aria-label="واتساب">${icon('wa')}</a><button type="button" class="ib" data-cart aria-label="السلة">${icon('bag')}<b class="cn" hidden></b></button></div></div></header>`;
const col = (h, l) => `<div><h2>${h}</h2>${l.map(([t, u]) => `<a href="${u}">${t}</a>`).join('')}</div>`;
const footer = o => `<footer class="ft"><div class="w"><div class="ft-g"><div class="ft-l">${logo}<p>${PLACE.address}<br>${MALL.name}، الرياض</p></div>${col('تسوّق', K.map(([x, g]) => [g.name, `%R%${x}/`]))}${col('المساعدة', INFOS.filter(([x]) => ['shipping', 'returns', 'payment', 'faq'].includes(x)).map(([x, n]) => [n, `%R%${x}/`]))}${col('المتجر', INFOS.filter(([x]) => ['about', 'terms', 'privacy'].includes(x)).map(([x, n]) => [n, `%R%${x}/`]))}${col('تواصل', [['واتساب', wa('السلام عليكم، لدي سؤال.', o.code)], [`<bdi dir="ltr">${cfg.phone}</bdi>`, `tel:${cfg.phone.replace(/ /g, '')}`], ['البريد الإلكتروني', `mailto:${cfg.email}`], ['انستجرام', 'https://www.instagram.com/lamaisondoree.sa/'], ['سناب شات', 'https://www.snapchat.com/add/lamaisondoree']])}</div><div class="ft-b">${pays('mada', 'visa', 'mc', 'apple', 'tabby')}<small>© 2026 La Maison Dorée. الأسعار شاملة ضريبة القيمة المضافة.</small></div></div></footer>`;
const dock = o => `<nav class="dock" aria-label="تنقّل سريع">${K.map(([x, g]) => `<a href="%R%${x}/"${x === o.k ? ' class="on"' : ''} data-n="${x}">${icon(g.icon)}<span>${g.short}</span></a>`).join('')}<a href="${wa('السلام عليكم، لدي سؤال.', o.code)}" data-wa target="_blank" rel="noopener">${icon('wa')}<span>واتساب</span></a><button type="button" data-cart>${icon('bag')}<span>السلة</span><b class="cn" hidden></b></button></nav>`;
const html = (dir, o) => { const R = '../'.repeat(dir ? dir.split('/').length : 0) || './', flat = !/class="hero/.test(o.body);
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(o.title)}</title><meta name="description" content="${esc(o.desc)}"><meta name="robots" content="noindex"><meta name="theme-color" content="#fbf8f3"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.desc)}">
<link rel="icon" href="%R%files/icon.svg" type="image/svg+xml">${['400', '700'].map(w => `<link rel="preload" href="%R%files/plex-arabic-${w}.woff2" as="font" type="font/woff2" crossorigin>`).join('')}
<link rel="stylesheet" href="%R%files/lp.css"><script>document.documentElement.classList.add('js')</script>${o.ld ? `<script type="application/ld+json">${JSON.stringify(o.ld).replace(/</g, '\\u003c')}</script>` : ''}</head>
<body data-root="%R%" class="pg-${o.name}${flat ? ' flat' : ''}"><a class="skip" href="#main">انتقل إلى المحتوى</a>
${header(o)}
<main id="main" data-page="${o.name}" data-k="${o.k || ''}" data-code="${o.code || 'WEB'}"${o.id ? ` data-id="${o.id}"` : ''}>
${o.body}
</main>
${footer(o)}
${dock(o)}
<dialog class="ca" id="ca" aria-labelledby="ca-h"></dialog>
<script src="%R%files/data.js" defer></script><script src="%R%files/lp.js" defer></script></body></html>`.replace(/%R%/g, R).replace(/[ \t]+$/gm, ''); };

/* ---------- write ---------- */
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });
for (const [dir, o] of Object.entries(PAGES)) { fs.mkdirSync(path.join(OUT, dir), { recursive: true }); fs.writeFileSync(path.join(OUT, dir, 'index.html'), html(dir, o)); }
fs.writeFileSync(path.join(OUT, 'files/data.js'), `window.LMD=${JSON.stringify({ p: DATA, c: Object.fromEntries(Object.entries(COLORS).map(([k, c]) => [k, c[0]])), z: Object.fromEntries(Object.entries(SIZES).map(([k, z]) => [k, z[0]])), wa: cfg.whatsapp, px: cfg.pixels.meta || '', free: FREE, fee: FEE, on: ONLINE, i: Object.fromEntries(['x', 'plus', 'minus', 'wa', 'play', 'pause'].map(n => [n, I[n]])) })};\n`);
const put = (from, to = path.basename(from)) => fs.copyFileSync(path.join(ROOT, from), path.join(OUT, 'files', to));
for (const k of used) put(k === 'set' ? 'src/lp/img/set.webp' : `shop/img/${k}.webp`);
for (const f of shots) put(`src/lp/shots/${f}`, `chat-${f}`);
for (const w of [400, 500, 600, 700]) for (const s of ['arabic', 'latin']) put(`shop/fonts/plex-${s}-${w}.woff2`);
put('shop/fonts/nilland-400.woff2'); put('shop/fonts/PLEX-LICENSE.txt'); put('src/shop/icon.svg'); put('src/lp/lp.js');
/* the font faces are the shop's own, so they are read from its stylesheet */
const faces = fs.readFileSync(path.join(ROOT, 'src/shop/theme.css'), 'utf8').match(/@font-face\{[^}]*\}/g).filter(f => /plex-\w+-[4-7]00|nilland-400/.test(f)).join('\n').replace(/url\(fonts\//g, 'url(');
fs.writeFileSync(path.join(OUT, 'files/lp.css'), faces + '\n' + fs.readFileSync(path.join(ROOT, 'src/lp/lp.css'), 'utf8'));
const gone = K.flatMap(([, g]) => g.ids || g.rooms.flatMap(r => r[6])).filter(i => !P[i]); if (gone.length) console.log(`left out, not in stock: ${gone.join(', ')}`);
console.log(`lp/: ${Object.keys(PAGES).length} pages, ${ALL.length} pieces, ${used.size} pictures`);
