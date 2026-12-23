// The small store for the ads: one page with three groups, a cart, online ordering and ordering on WhatsApp.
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

const OUT = path.join(ROOT, 'lp'), read = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'src/shop', f), 'utf8'));
const { products: RAW, colors: COLORS, sizes: SIZES } = read('products.json'), LIVE = read('live.json').items, GAL = read('gallery.json');

/* online ordering. 'demo': every step works and nothing is charged or sent. 'off': hides it everywhere, and WhatsApp stays the only way to order.
   Turn it to 'off' if the page goes to ads before the payment gateway is connected (see pay() in lp.js) */
const ONLINE = 'demo';
/* delivery, as in the shop's checkout: free for furniture in Riyadh and for other orders from FREE, FEE below that (halalas) */
const FREE = 150000, FEE = 3500, TABBY = 500000;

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
    rooms: [['المجلس', 'p-tables', 1000, 1000, '50% 80%', ['6695', '6686', '6723', '6694', '4549', '6713']], ['ركن القراءة', 'p-chairs', 1000, 1000, '60% 70%', ['6671', '6687', '4547', '6722', '6697', '2766']], ['غرفة الطعام', '6683-1', 734, 1100, '50% 60%', ['6683', '6658', '6656', '1357', '2642', '3463']], ['المدخل', 'v-console', 540, 960, '50% 60%', ['6756', '6765', '6647', '85', '333', '3928']]]
  }
};
const REVIEWS = ['Atheer Almousa', 'Bee blogg', 'أمل عبدالله', 'Maha Sa', 'Hessa HM', 'Aroob'];
const FAQ = [
  ['ما الفرق بين الطلب أونلاين وعبر واتساب؟', 'السعر نفسه في الحالتين. أونلاين تكمل بياناتك وتدفع في دقيقة، وعلى واتساب يؤكد لك الفريق التوفّر والمقاس ثم ترتّب معه الدفع.'],
  ['متى يصل طلبي؟', 'القطع المتوفرة تصل داخل الرياض خلال 1 إلى 3 أيام، وإلى بقية مدن المملكة خلال 1 إلى 4 أيام عمل. قطع الطلب المسبق تصل خلال 4 إلى 7 أشهر، وستجد ذلك مكتوبًا على القطعة.'],
  ['كم تكلفة التوصيل؟', 'توصيل الأثاث داخل الرياض مجاني، وخارجها نرسل لك التكلفة قبل الشحن. لبقية القطع التوصيل مجاني من 1,500 ر.س، وأقل من ذلك 35 ر.س.'],
  ['هل يمكنني مشاهدة القطعة قبل الشراء؟', 'نعم، في معرضنا بحي حطين أو صحارى مول. راسلنا قبل الزيارة لنتأكد أن القطعة معروضة.'],
  ['هل يمكنني الاستبدال؟', 'نعم، خلال 7 أيام بالحالة الأصلية والتغليف. العطور والشموع لا تُسترجع بعد استلامها.'],
  ['هل الأسعار شاملة الضريبة؟', 'نعم، كل سعر هنا شامل ضريبة القيمة المضافة.']
];
const AREA = ['الرياض', 'مكة المكرمة', 'المدينة المنورة', 'المنطقة الشرقية', 'القصيم', 'عسير', 'تبوك', 'حائل', 'الحدود الشمالية', 'جازان', 'نجران', 'الباحة', 'الجوف'];

/* ---------- pieces ---------- */
const FURN = ['sofa', 'chair', 'dchair', 'table', 'stable', 'dtable', 'console'], OTHER = ['6694', '6722', '6686', '6683'];   // OTHER: the room picture shows another colour or is already beside the cards, so the card keeps the plain one
const used = new Set(), use = k => (used.add(k), k);
const P = Object.fromEntries(RAW.map(p => {
  const vs = p.variants.filter(v => LIVE[v.id] && /متوفر|مسبق/.test(LIVE[v.id].stock)).map(v => ({ ...v, price: LIVE[v.id].price, pre: /مسبق/.test(LIVE[v.id].stock) })).sort((a, b) => a.pre - b.pre);
  return [p.id, { ...p, ...copyFor(byId[p.id]), vs, furn: FURN.includes(p.kind) || p.section === 'outdoor' || ['92', '103'].includes(p.id) }];
}).filter(([, p]) => p.vs.length));
const ids = G => (G.ids || G.rooms.flatMap(r => r[5])).filter(i => P[i]);
const ALL = [...new Set(Object.values(GROUPS).flatMap(ids))];
const room = p => (OTHER.includes(p.id) ? null : GAL[p.vs[0].id].find(([, t]) => t === 'p')?.[0]);
const plain = v => GAL[v.id].find(([, t]) => t === 'c')?.[0] || GAL[v.id][0][0];
const num = h => (h / 100).toLocaleString('en-US', { minimumFractionDigits: h % 100 ? 2 : 0, maximumFractionDigits: 2 });
const sar = h => `<span class="sar"><bdi>${num(h)}</bdi> ر.س</span>`;
const dims = v => (v.dims || []).filter(Boolean);
/* what the script needs about each piece */
const DATA = Object.fromEntries(ALL.map(id => { const p = P[id]; return [id, { n: p.name[0], b: p.brand, l: p.line?.[0] || '', d: p.desc?.[0] || '', m: p.material?.[0], s: p.scent?.[0], i: p.includes?.[0], f: p.furn ? 1 : 0, r: p.noReturn || p.kind === 'giftbox' || p.section === 'scent' || p.brand === 'Côte Noire' ? 0 : 1,
  v: p.vs.map(v => ({ id: v.id, p: v.price, c: v.color, z: v.size, k: v.sku, o: v.pre ? 1 : 0, w: v.dims, g: GAL[v.id].slice(0, 4).map(([k, t]) => [use(k), t]) })) }]; }));

/* ---------- small parts ---------- */
const pic = (k, alt, w, h, x = 'loading="lazy"') => `<img src="files/${use(k)}.webp" alt="${esc(alt)}" width="${w}" height="${h}" decoding="async" ${x}>`;
const icon = n => `<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${I[n]}</svg>`;
const logo = fs.readFileSync(path.join(ROOT, 'src/shop/logo.svg'), 'utf8').replace('<svg ', '<svg class="logo" aria-hidden="true" ');
const lat = t => t.replace(/Baobab|Indian Ocean|Pimlico Club|Marina|California/g, '<bdi lang="en">$&</bdi>');
const mark = t => `<em>${t}</em>`;
const wa = (t, code = 'WEB') => esc(`https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(`${t}\nرمز الصفحة: ${code}`)}`);
const waBtn = (label, t, G, cls = '') => `<a class="btn ${cls}" href="${wa(t, G?.code)}" data-wa target="_blank" rel="noopener">${icon('wa')}<span>${label}</span></a>`;
const pays = (...k) => `<ul class="pays" aria-label="طرق الدفع">${k.map(x => `<li>${LOGOS[x]}</li>`).join('')}</ul>`;
const card = (id, cls = '') => { const p = P[id], v = p.vs[0], r = room(p), few = p.vs.length > 1 && new Set(p.vs.map(x => x.color)).size > 1, d = dims(v);
  return `<li class="card ${cls}"><a class="ph${r ? ' in' : ''}" href="#p-${id}">${r ? pic(r, p.name[0], 736, 1100) : ''}${pic(plain(v), r ? '' : p.name[0], 1000, 1000, `loading="lazy"${r ? ' class="alt"' : ''}`)}${v.pre ? '<i>طلب مسبق</i>' : ''}</a>
<div class="ct"><p class="br" lang="en" dir="ltr">${esc(p.brand)}</p><h3><a href="#p-${id}">${lat(esc(p.name[0]))}</a></h3><p class="ab">${few ? `<span class="sw">${[...new Set(p.vs.map(x => x.color))].slice(0, 4).map(c => `<i style="background:${COLORS[c][2]}" title="${COLORS[c][0]}"></i>`).join('')}</span>` : ''}${d.length > 1 ? `<span class="sar"><bdi dir="ltr">${d.join(' × ')}</bdi> سم</span>` : esc(p.volume?.[0] || p.line?.[0]?.split(/[،.]/)[0] || '')}</p><p class="pr">${sar(v.price)}</p>
<div class="do"><button type="button" class="btn add" data-add="${v.id}">${icon('bag')}<span>أضف للسلة</span></button><a class="btn wab" data-order="${v.id}" href="${wa(`السلام عليكم، أرغب في طلب ${p.name[0]} (رقم ${v.id}).`)}" target="_blank" rel="noopener" aria-label="اطلب ${esc(p.name[0])} عبر واتساب">${icon('wa')}</a></div></div></li>`; };
const rail = (l, name) => `<div class="rail"><ul class="cards" tabindex="0" aria-label="${name}">${l.filter(i => P[i]).map(i => card(i)).join('\n')}</ul><button type="button" class="ar nx" aria-label="التالي">${icon('prev')}</button><button type="button" class="ar pv" aria-label="السابق">${icon('prev')}</button></div>`;

/* ---------- the opening ---------- */
const K = Object.entries(GROUPS).map(([k, g]) => [k, g]);
const hero = `<section class="hero" id="top" aria-roledescription="عرض شرائح" aria-label="المجموعات">${K.map(([k, g], i) => { const t = P[g.hero.tag], x = i ? 'loading="eager" fetchpriority="low"' : 'fetchpriority="high"';
  return `<div class="sl${i ? '' : ' on'}" data-k="${k}"${i ? ' inert' : ''}><div class="bgs">${Array.isArray(g.hero.d) ? `<div class="tri">${g.hero.d.map(d => pic(d, '', 733, 1100, x)).join('')}</div>${pic(g.hero.m, '', 733, 1100, `${x} class="mo"`)}` : `<picture><source media="(max-width:800px)" srcset="files/${use(g.hero.m)}.webp">${pic(g.hero.d, '', 1800, 900, x)}</picture>`}</div>
<div class="w"><div class="tx"><h2>${g.h[0]}<br>${g.h[1]}</h2><p>${lat(g.p)}</p><div class="bs"><a class="btn lt" href="#${k}" data-go="${k}"><span>تسوّق المجموعة</span></a>${waBtn('اسألنا على واتساب', g.say, g, 'glass')}</div></div>${t ? `<a class="tag" href="#p-${t.id}"><span class="th">${pic(plain(t.vs[0]), '', 1000, 1000, x)}</span><span><small>${k === 'home' ? 'من نفس الموديل' : 'في الصورة'}</small><b>${lat(esc(t.name[0]))}</b>${sar(t.vs[0].price)}</span></a>` : ''}</div></div>`; }).join('\n')}
<div class="w swt"><div class="sws">${K.map(([k, g], i) => `<button type="button" data-sl="${k}" aria-pressed="${!i}"><u></u><b>${g.name}</b><b class="sm">${g.short}</b></button>`).join('')}</div><button type="button" class="ps" aria-label="إيقاف الحركة">${icon('pause')}</button></div></section>`;

/* ---------- groups ---------- */
const title = (a, b, p, more = '') => `<header class="sh rise"><h2>${a} ${mark(b)}</h2><p>${p}</p>${more}</header>`;
const B = GROUPS.best, O = GROUPS.outdoor, H = GROUPS.home, S = O.set, items = S.items.filter(([i]) => P[i]), sum = items.reduce((s, [i, q]) => s + P[i].vs[0].price * q, 0);
const best = `<section class="gp" id="best" data-g="best"><div class="w">${title('الأكثر', 'مبيعًا', 'هدايا وعطور وقطع ضيافة، جاهزة للتوصيل.')}</div>${rail(ids(B), B.name)}</section>`;
const outdoor = `<section class="gp out" id="outdoor" data-g="outdoor"><div class="w">${title('الجلسات', 'الخارجية', 'اضغط الأرقام على الصورة لترى كل قطعة وسعرها.')}
<div class="scene rise"><figure>${pic(S.img, 'جلسة Marina الخارجية على شرفة، صورة تصوّرية', S.w, S.h)}${items.map(([i, , x, y], n) => `<a class="dot" style="left:${x}%;top:${y}%" href="#p-${i}" aria-label="${esc(P[i].name[0])}"><b>${n + 1}</b></a>`).join('')}</figure>
<div class="set"><h3>${lat(S.name)}</h3><p>${S.line}</p><ol>${items.map(([i, q]) => `<li><a href="#p-${i}"><span class="th">${pic(plain(P[i].vs[0]), '', 1000, 1000)}</span><span><b>${q > 1 ? `${q} × ` : ''}${lat(esc(P[i].name[0]))}</b>${sar(P[i].vs[0].price * q)}</span></a></li>`).join('')}</ol><p class="tot"><span>الإجمالي</span><b>${sar(sum)}</b></p><div class="bs"><button type="button" class="btn" data-addset="${items.map(([i, q]) => `${P[i].vs[0].id}:${q}`).join(',')}">${icon('bag')}<span>أضف الجلسة للسلة</span></button><a class="btn wab" data-order-set="${items.map(([i, q]) => `${P[i].vs[0].id}:${q}`).join(',')}" href="${wa(O.say, O.code)}" target="_blank" rel="noopener" aria-label="اطلب الجلسة عبر واتساب">${icon('wa')}</a></div></div></div></div>${rail(ids(O), O.name)}</section>`;
const home = `<section class="gp" id="home" data-g="home"><div class="w">${title('المجلس', 'والصالة', 'اختر الغرفة، وشاهد ما يناسبها.')}
<div class="tabs" role="tablist" aria-label="الغرف">${H.rooms.map(([t], i) => `<button type="button" role="tab" id="rt${i}" aria-controls="rp${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${t}</button>`).join('')}</div>
${H.rooms.map(([t, k, w, h, pos, l], i) => `<div class="room" role="tabpanel" id="rp${i}" aria-labelledby="rt${i}"${i ? ' hidden' : ''}><figure>${pic(k, `${t}، من صور الدار المصنّعة`, w, h, `loading="lazy" style="object-position:${pos}"`)}</figure><ul class="cards">${l.filter(x => P[x]).map(x => card(x)).join('\n')}</ul></div>`).join('\n')}</div></section>`;

/* ---------- the two ways to order, and the rest ---------- */
/* customers' chat screenshots: any .webp in src/lp/shots/ joins the reviews. Real chats only, with the customer's consent and the name and number covered */
const SHOTS = path.join(ROOT, 'src/lp/shots'), shots = fs.existsSync(SHOTS) ? fs.readdirSync(SHOTS).filter(f => f.endsWith('.webp')).sort() : [];
const ways = `<section class="ways" id="ways"><div class="w">${`<header class="sh c rise"><h2>اطلبها ${mark('بالطريقة')} التي تريحك</h2><p>السعر نفسه في الحالتين.</p></header>`}<div class="wy">
<article class="on rise" data-online><h3>أونلاين</h3><p>أضف القطع إلى السلة، واكتب العنوان، وادفع. كل ذلك في صفحة واحدة ومن دون حساب.</p><div class="mock" aria-hidden="true"><p class="m-t"><span>طلبك</span><b>${sar(P['3736'].vs[0].price)}</b></p><div class="m-i">${pic(plain(P['3736'].vs[0]), '', 1000, 1000)}<span>${P['3736'].name[0]}</span></div><span class="m-a">ادفع بـ ${LOGOS.apple}</span><span class="m-b">أكّد الطلب</span></div>${pays('mada', 'visa', 'mc', 'apple', 'tabby')}<a class="btn full" href="#best" data-go="best"><span>ابدأ التسوّق</span></a></article>
<article class="wt rise"><h3>عبر واتساب</h3><p>أرسل القطعة أو صورة المكان، ويردّ عليك الفريق بالتوفّر والمقاس والسعر مع التوصيل.</p><div class="chat" aria-hidden="true"><small>مثال توضيحي</small><p class="me">السلام عليكم، أرغب في جلسة لحوش 4 × 5 أمتار.</p><p class="us">وعليكم السلام، يناسبه كنبة ثلاثية بعرض 220 سم وكرسيان. نرسل لك الإجمالي مع التوصيل.</p><p class="me">ممتاز، أكّدوا لي الطلب.</p></div>${waBtn('ابدأ المحادثة', 'السلام عليكم، أرغب في الطلب من المتجر.', null, 'full grn')}</article></div></div></section>`;
const stars = `<span class="str" aria-hidden="true">${icon('star').repeat(5)}</span>`;
const reviews = `<section class="gp" id="reviews"><div class="w"><header class="sh two rise"><h2>ماذا يقول ${mark('زوّارنا')}</h2><a class="gr" href="${PLACE.url}" target="_blank" rel="noopener"><b>${PLACE.rating}</b><span>من 5 على Google<small>${PLACE.count} تقييمًا</small></span></a></header><ul class="rv" tabindex="0" aria-label="تقييمات من Google">${REVIEWS.map(n => GOOGLE.find(g => g.n === n)).map((g, i) => `<li class="sho"><p class="top"><b>${PLACE.name}</b><span>تقييمات Google</span></p><p class="who"><i class="c${i % 4}" aria-hidden="true">${esc(g.n[0].toUpperCase())}</i><b><bdi>${esc(g.n)}</bdi></b></p><p class="st">${stars}<span class="vh">5 من 5</span><small>${g.w}</small></p><q${g.en ? ' lang="en" dir="ltr" class="en"' : ''}>${esc(g.t)}</q><a href="${g.u}" target="_blank" rel="noopener" aria-label="تقييم ${esc(g.n)} على Google">اقرأه على Google</a></li>`).join('')}${shots.map(f => `<li class="sho"><img src="files/chat-${f}" alt="محادثة واتساب مع عميل" loading="lazy"></li>`).join('')}</ul></div></section>`;
const help = `<section class="help" id="help"><div class="hp rise"><figure>${pic('6656-1', '', 683, 1024, 'loading="lazy" style="object-position:50% 78%"')}</figure><form id="hf" novalidate><h2>محتار؟ ${mark('نختار معك')}</h2><p>اكتب ما تبحث عنه، ونجهّز لك رسالة واتساب تراجعها قبل الإرسال.</p>
<fieldset data-l="أبحث عن"><legend class="vh">ماذا تبحث عنه؟</legend><div class="pk">${['هدية', 'جلسة خارجية', 'أثاث للمجلس', 'غرفة طعام'].map((t, i) => `<label><input type="radio" name="want" value="${t}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div></fieldset>
<div class="fg"><p class="fd"><label for="h-name">الاسم</label><input id="h-name" data-l="الاسم" autocomplete="name" maxlength="60" required aria-describedby="h-name-e"><span class="er" id="h-name-e" hidden></span></p><p class="fd"><label for="h-note">المساحة أو الميزانية <small>(اختياري)</small></label><input id="h-note" data-l="ملاحظة" maxlength="100"></p></div><button class="btn grn big">${icon('wa')}<span>أرسل عبر واتساب</span></button></form></div></section>`;
const faq = `<section class="gp" id="faq"><div class="w qa"><header class="sh"><h2>قبل أن ${mark('تطلب')}</h2><p>${lat(PLACE.address)}، و${MALL.name}.</p><p class="ad"><a href="${PLACE.url}" target="_blank" rel="noopener">موقع معرض حطين</a><a href="${MALL.url}" target="_blank" rel="noopener">موقع صحارى مول</a><a href="tel:${cfg.phone.replace(/ /g, '')}"><bdi dir="ltr">${cfg.phone}</bdi></a></p></header><div class="fq">${FAQ.map(([q, a]) => `<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')}</div></div></section>`;

/* ---------- checkout ---------- */
const fld = (id, label, attr, o = {}) => `<p class="fd ${o.c || ''}"><label for="${id}">${label}${o.opt ? ' <small>(اختياري)</small>' : ''}</label>${o.el || `<input id="${id}" name="${id}" ${attr}${o.opt ? '' : ' required'}>`}<span class="er" id="${id}-e" hidden></span></p>`;
const PAYS = [['card', 'بطاقة مدى أو ائتمانية', 'تكتب بيانات البطاقة في صفحة البنك الآمنة', ['mada', 'visa', 'mc']], ['apple', 'Apple Pay', 'بلمسة واحدة من جهازك', ['apple']], ['tabby', '4 دفعات مع تابي', '', ['tabby']], ['cod', 'الدفع عند الاستلام', 'للقطع المتوفرة داخل الرياض', []]];
const checkout = `<section class="co" id="co" hidden><div class="w"><button type="button" class="bk" data-back>${icon('next')}العودة للتسوّق</button><h1 tabindex="-1">إتمام الطلب</h1><div class="co-g"><form id="cf" novalidate>
<section><h2><i>1</i>بياناتك</h2><div class="fg">${fld('name', 'الاسم الكامل', 'autocomplete="name" maxlength="60"')}${fld('tel', 'رقم الجوال', 'type="tel" inputmode="tel" dir="ltr" autocomplete="tel" placeholder="05xxxxxxxx"')}</div></section>
<section><h2><i>2</i>التوصيل</h2><div class="fg">${fld('area', 'المنطقة', '', { el: `<select id="area" name="area" autocomplete="address-level1">${AREA.map(a => `<option>${a}</option>`).join('')}</select>` })}${fld('city', 'المدينة', 'autocomplete="address-level2" maxlength="40"')}${fld('addr', 'الحي والشارع ورقم المبنى', 'autocomplete="street-address" maxlength="120"', { c: 'wd' })}</div><p class="shp" id="shp"></p></section>
<section><h2><i>3</i>الدفع</h2><div class="py">${PAYS.map(([k, t, s, l], i) => `<label class="po" data-p="${k}"><input type="radio" name="pay" value="${k}"${i ? '' : ' checked'}><i></i><span><b>${t}</b><small>${s}</small></span>${l.length ? pays(...l).replace(' aria-label="طرق الدفع"', '') : icon('truck')}</label>`).join('')}</div></section>
<button class="btn big full" id="pay"><span>أكّد الطلب</span></button><p class="dm">نسخة تجريبية: لا يُخصم أي مبلغ، ولا يصل الطلب إلى المعرض.</p></form>
<aside><h2>طلبك</h2><ul class="ci" id="s-l"></ul><dl id="s-s"></dl><a class="btn full wab2" id="cowa" href="${wa('السلام عليكم، أرغب في إتمام طلبي.')}" target="_blank" rel="noopener">${icon('wa')}<span>أكمل الطلب عبر واتساب</span></a></aside></div></div></section>
<section class="ok" id="ok" hidden><div class="w"><i class="ok-i">${icon('check')}</i><h1 tabindex="-1"></h1><p></p><p class="dm">نسخة تجريبية: لم يُخصم أي مبلغ، ولم يصل الطلب إلى المعرض.</p><ul class="ok-l"></ul><button type="button" class="btn big" data-back><span>العودة للتسوّق</span></button></div></section>`;

const T = 'La Maison Dorée | أثاث وهدايا وجلسات خارجية', D = 'الأكثر مبيعًا والجلسات الخارجية وأثاث المجلس. اطلب أونلاين أو عبر واتساب.';
const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${T}</title><meta name="description" content="${D}"><meta name="robots" content="noindex"><meta name="theme-color" content="#fbf8f3"><meta property="og:title" content="${T}"><meta property="og:description" content="${D}">
<link rel="icon" href="files/icon.svg" type="image/svg+xml">${['400', '700'].map(w => `<link rel="preload" href="files/plex-arabic-${w}.woff2" as="font" type="font/woff2" crossorigin>`).join('')}
<link rel="stylesheet" href="files/lp.css"><script>document.documentElement.classList.add('js')</script></head>
<body data-online-mode="${ONLINE}"><a class="skip" href="#main">انتقل إلى المحتوى</a><h1 class="vh">La Maison Dorée</h1>
<header class="hd" id="hd"><div class="w"><nav aria-label="المجموعات">${K.map(([k, g]) => `<a href="#${k}" data-go="${k}">${g.name}</a>`).join('')}</nav><a class="lg" href="#top" data-go="top" aria-label="La Maison Dorée، أعلى الصفحة">${logo}</a><div class="ac"><a class="ib" href="${wa('السلام عليكم، لدي سؤال.')}" data-wa target="_blank" rel="noopener" aria-label="واتساب">${icon('wa')}</a><button type="button" class="ib" data-cart aria-label="السلة">${icon('bag')}<b class="cn" hidden></b></button></div></div></header>
<main id="main">
${hero}
<section class="prom"><ul class="w"><li>${icon('truck')}<span><b>توصيل الأثاث مجاني</b>داخل الرياض</span></li><li>${icon('swap')}<span><b>استبدال خلال 7 أيام</b>عدا العطور والشموع</span></li><li>${icon('store')}<span><b>معرضان في الرياض</b>حطين وصحارى مول</span></li><li>${icon('star')}<span><b>${PLACE.rating} من 5 على Google</b>${PLACE.count} تقييمًا</span></li></ul></section>
<div id="groups">
${outdoor}

${best}

${home}
</div>
${[ways, reviews, help, faq].join('\n\n')}
</main>
${checkout}
<footer class="ft"><div class="w">${logo}<nav aria-label="تواصل"><a href="https://www.instagram.com/lamaisondoree.sa/">انستجرام</a><a href="https://www.tiktok.com/@lamaisondoree.sa">تيك توك</a><a href="https://www.snapchat.com/add/lamaisondoree">سناب شات</a><a href="mailto:${cfg.email}">${cfg.email}</a></nav><small>الأسعار شاملة ضريبة القيمة المضافة. صور الجلسات على الشرفة تصوّرية، والقطع فيها بصورها الحقيقية.</small></div></footer>
<nav class="dock" aria-label="تنقّل سريع">${K.map(([k, g]) => `<a href="#${k}" data-go="${k}">${icon(g.icon)}<span>${g.short}</span></a>`).join('')}<a href="${wa('السلام عليكم، لدي سؤال.')}" data-wa target="_blank" rel="noopener">${icon('wa')}<span>واتساب</span></a><button type="button" data-cart>${icon('bag')}<span>السلة</span><b class="cn" hidden></b></button></nav>
<dialog class="pd" id="pd" aria-labelledby="pd-h"></dialog><dialog class="ca" id="ca" aria-labelledby="ca-h"></dialog>
<script type="application/json" id="data">${JSON.stringify({ p: DATA, c: Object.fromEntries(Object.entries(COLORS).map(([k, c]) => [k, [c[0], c[2]]])), z: Object.fromEntries(Object.entries(SIZES).map(([k, z]) => [k, z[0]])), g: Object.fromEntries(K.map(([k, g]) => [k, g.code])), wa: cfg.whatsapp, px: cfg.pixels.meta || '', free: FREE, fee: FEE, tabby: TABBY, on: ONLINE, i: Object.fromEntries(['x', 'plus', 'minus', 'wa', 'bag', 'prev', 'truck', 'swap', 'store', 'play', 'pause', 'shield'].map(n => [n, I[n]])) }).replace(/</g, '\\u003c')}</script>
<script src="files/lp.js" defer></script></body></html>`;

/* ---------- write ---------- */
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), html.replace(/[ \t]+$/gm, ''));
/* lp/best/, lp/outdoor/, lp/home/: links for the ads. Each opens the store on its own group and keeps the ad's tags */
for (const [k, g] of K) { fs.mkdirSync(path.join(OUT, k)); fs.writeFileSync(path.join(OUT, k, 'index.html'), `<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>${g.name} | La Maison Dorée</title><meta name="robots" content="noindex"><script>location.replace('../?g=${k}'+location.search.replace('?','&')+location.hash)</script><noscript><meta http-equiv="refresh" content="0;url=../#${k}"></noscript><a href="../?g=${k}">${g.name}</a></html>\n`); }
const put = (from, to = path.basename(from)) => fs.copyFileSync(path.join(ROOT, from), path.join(OUT, 'files', to));
for (const k of used) put(k === 'set' ? 'src/lp/img/set.webp' : `shop/img/${k}.webp`);
for (const f of shots) put(`src/lp/shots/${f}`, `chat-${f}`);
for (const w of [400, 500, 600, 700]) for (const s of ['arabic', 'latin']) put(`shop/fonts/plex-${s}-${w}.woff2`);
put('shop/fonts/nilland-400.woff2'); put('shop/fonts/PLEX-LICENSE.txt'); put('src/shop/icon.svg'); put('src/lp/lp.js');
/* the font faces are the shop's own, so they are read from its stylesheet */
const faces = fs.readFileSync(path.join(ROOT, 'src/shop/theme.css'), 'utf8').match(/@font-face\{[^}]*\}/g).filter(f => /plex-\w+-[4-7]00|nilland-400/.test(f)).join('\n').replace(/url\(fonts\//g, 'url(');
fs.writeFileSync(path.join(OUT, 'files/lp.css'), faces + '\n' + fs.readFileSync(path.join(ROOT, 'src/lp/lp.css'), 'utf8'));
const gone = Object.values(GROUPS).flatMap(g => g.ids || g.rooms.flatMap(r => r[5])).filter(i => !P[i]); if (gone.length) console.log(`left out, not in stock: ${gone.join(', ')}`);
console.log(`lp/: ${ALL.length} pieces, ${used.size} pictures`);
