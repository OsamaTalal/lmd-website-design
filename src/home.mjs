// The home page, section by section, in the order Saudi furniture buyers already know:
// slider, departments, collections, a product row, a band, shop the look, picks, more rows, services.
import { cfg, products, byId, cats, esc, num, icon, waIcon, waHref, pay, img, shot, card, head, page, FACTS } from './lib/ui.mjs';
import { sorted } from './lib/data.mjs';

const live = ids => ids.map(i => byId[i]).filter(p => p && p.imgs.length && !p.out);
const more = (c, u, t) => `<a class="va" href="${c.u(u)}">${t || c.L('عرض الكل', 'View all')}</a>`;

/* ---------- 1. slider: every piece in the picture is a piece on sale, with its name and price ----------
   dots: [product, x%, y%] on the wide picture, then x%, y% on the phone picture (leave out to hide there) */
export const HERO = [
  { pic: 'r-majlis', tone: 'lt', ar: ['كنب المجلس', 'كنب وكراسي وطاولات من دور تصميم عالمية', 'تسوّق الآن'], en: ['Majlis seating', 'Sofas, armchairs and tables from international design houses', 'Shop now'], to: 'furniture/', dots: [['6723', 28.6, 56, 44, 65], ['6674', 68.9, 66, 89, 76]] },
  { pic: 'h3', ar: ['الجلسات الخارجية', 'مجموعات متكاملة للحوش والسطح', 'تسوّق الجلسات'], en: ['Outdoor seating', 'Complete collections for courtyard and rooftop', 'Shop outdoor'], to: 'outdoor/', dots: [['92', 25, 62, 50, 66]] },
  { pic: 'r-dining', tone: 'lt', ar: ['غرف الطعام', 'طاولات وكراسي بخشب ومخمل', 'تسوّق غرف الطعام'], en: ['Dining rooms', 'Tables and chairs in wood and velvet', 'Shop dining'], to: 'furniture/dining/', dots: [['6656', 50, 71, 50, 65], ['1357', 25.4, 68, 12.5, 65]] },
  { pic: 'h4', ar: ['زهور Côte Noire', 'باقات معطّرة للمنزل والهدايا', 'تسوّق الآن'], en: ['Côte Noire flowers', 'Scented bouquets for the home and for gifts', 'Shop now'], to: 'cote-noire/', dots: [] },
];
const spot = (c, [id, x, y, mx, my]) => { const p = byId[id]; return `<a class="hp${mx == null ? ' not-m' : ''}" href="${c.u(`p/${p.slug}/`)}" style="--x:${x}%;--y:${y}%;--mx:${mx}%;--my:${my}%"><i></i><span><b>${esc(c.N(p.name))}</b>${c.sar(p.price)}</span></a>`; };
export const hero = c => `<section class="hero" data-hero aria-roledescription="carousel" aria-label="${c.L('مختارات', 'Highlights')}"><div class="hero-s">${HERO.map((h, i) => { const [t, s, b] = h[c.lang]; return `<div class="slide ${h.tone || ''}${i ? '' : ' on'}"${i ? ' aria-hidden="true" inert' : ''}><div class="stage"><picture><source media="(max-width:760px)" ${i ? 'data-' : ''}srcset="${c.a(`static/img/s/${h.pic}m.webp`)}"><img ${i ? 'data-src' : 'fetchpriority="high" src'}="${c.a(`static/img/s/${h.pic}.webp`)}" alt="" width="1800" height="900"></picture>${h.dots.map(d => spot(c, d)).join('')}</div><div class="hero-t"><${i ? 'h2' : 'h1'}>${t}</${i ? 'h2' : 'h1'}><p>${s}</p><a class="btn btn-hero" href="${c.u(h.to)}">${b}</a></div></div>`; }).join('')}</div>
<div class="hero-n"><button class="ra" data-prev aria-label="${c.L('السابق', 'Previous')}">${icon(c.ar ? 'next' : 'prev')}</button><div class="dots">${HERO.map((h, i) => `<button${i ? '' : ' aria-current="true"'} aria-label="${c.L('الشريحة', 'Slide')} ${i + 1}: ${h[c.lang][0]}"></button>`).join('')}</div><button class="ra" data-next aria-label="${c.L('التالي', 'Next')}">${icon(c.ar ? 'prev' : 'next')}</button></div></section>`;

/* ---------- 2. eight departments ---------- */
const TILES = [['sofas', 'الكنب', 'Sofas', 'furniture/sofas/'], ['armchairs', 'الكراسي', 'Armchairs', 'furniture/armchairs/'], ['tables', 'الطاولات', 'Tables', 'furniture/coffee-tables/'], ['dining', 'غرف الطعام', 'Dining rooms', 'furniture/dining/'], ['outdoor', 'الجلسات الخارجية', 'Outdoor', 'outdoor/'], ['lighting', 'الإضاءة', 'Lighting', 'decor/lighting/'], ['fragrance', 'العطور المنزلية', 'Home fragrance', 'fragrance/'], ['gifts', 'الهدايا', 'Gifts', 'gifts/']];
const tiles = (c, l, cls = '') => `<div class="tiles ${cls}">${l.map(([k, a, e, u]) => `<a class="tile" href="${c.u(u)}">${img(c, `static/img/s/t-${k}.webp`, '', { w: 720, h: 720 })}<span>${c.L(a, e)}</span></a>`).join('')}</div>`;

/* ---------- 3. three collections; the play button opens the matching story ---------- */
const COLL = [
  { pic: 'k-velvet', ar: ['كراسي المخمل', 'أخضر وعنّابي وزيتوني'], en: ['Velvet armchairs', 'Emerald, burgundy and olive'], to: 'furniture/armchairs/', story: 1 },
  { pic: 'k-marina', ar: ['مجموعة Marina', 'حبال منسوجة ومفاصل معدنية'], en: ['Marina collection', 'Woven rope and metal joints'], to: 'outdoor/marina/', story: 0 },
  { pic: 'k-scent', ar: ['شموع وفوّاحات', 'عطر يستقبل ضيوفك'], en: ['Candles and diffusers', 'A scent that greets your guests'], to: 'fragrance/', story: 3 },
];
const collections = c => `<section class="wrap colls" aria-label="${c.L('المجموعات', 'Collections')}"><div class="coll-s" data-scroll>${COLL.map(k => { const [t, s] = k[c.lang]; return `<article class="coll"><a href="${c.u(k.to)}">${img(c, `static/img/s/${k.pic}.webp`, '', { w: 880, h: 1100 })}<span><b>${t}</b><small>${s}</small><u>${c.L('عرض المجموعة', 'View collection')}</u></span></a><button class="ply" data-story="${k.story}" aria-label="${c.L('شاهد القطع:', 'Watch the pieces:')} ${t}">${icon('play')}</button></article>`; }).join('')}</div></section>`;

/* ---------- a row of products that slides ---------- */
export const row = (c, key, t, s, to, ps) => `<section class="wrap rw" data-row data-list="${key}">${head(t, s, more(c, to))}<div class="rw-w"><div class="rw-s" data-scroll>${ps.map(p => card(c, p)).join('')}</div><button class="ra" data-go="-1" aria-label="${c.L('السابق', 'Previous')}">${icon(c.ar ? 'next' : 'prev')}</button><button class="ra" data-go="1" aria-label="${c.L('التالي', 'Next')}">${icon(c.ar ? 'prev' : 'next')}</button></div></section>`;

/* ---------- full-width band ---------- */
const band = c => `<section class="band"><picture><source media="(max-width:760px)" srcset="${c.a('static/img/s/noirem.webp')}">${img(c, 'static/img/s/noire.webp', '', { w: 1800, h: 760 })}</picture><div><h2>${c.L('زهور Côte Noire', 'Côte Noire flowers')}</h2><p>${c.L('ورود مصنوعة يدويًا بملمس طبيعي وعطر فرنسي', 'Handmade flowers with a natural touch and a French scent')}</p><a class="btn btn-hero" href="${c.u('cote-noire/')}">${c.L('تسوّق الآن', 'Shop now')}</a></div></section>`;

/* ---------- 4. shop the look: only pieces that are really in the picture carry a point ----------
   items: [product, quantity, [x%, y%] …] */
export const LOOKS = [
  { pic: 'l-majlis', ar: 'مجلس بمخمل أخضر', en: 'Majlis with green velvet', items: [['6723', 1, [31, 57]], ['6674', 2, [73.7, 63.5], [89.3, 69.3]], ['6713', 1, [31, 79]]] },
  { pic: 'l-velvet', ar: 'صالة بألوان دافئة', en: 'Living room in warm tones', items: [['6695', 1, [55.7, 62]], ['4547', 1, [18, 67]], ['6686', 1, [60, 80]], ['6687', 1, [83.5, 66]]] },
  { pic: 'l-classic', ar: 'جلسة كلاسيكية', en: 'Classic corner', items: [['2281', 1, [31, 65]], ['6697', 1, [81.4, 68]], ['85', 1, [35, 33]], ['2279', 1, [55.8, 66]], ['6664', 1, [8, 78]]] },
  { pic: 'l-dining', ar: 'غرفة طعام لأربعة', en: 'Dining for four', items: [['6656', 1, [50, 66]], ['1357', 4, [21, 63], [10, 68], [79, 63], [90, 68]], ['2642', 1, [50, 24]]] },
  { pic: 'set', ar: 'جلسة Marina الخارجية', en: 'Marina outdoor set', wide: 1, items: [['92', 1, [31, 60]], ['114', 2, [73.5, 60], [88, 79]], ['128', 1, [57, 74]], ['124', 1, [92.5, 56]]] },
];
const sumOf = l => l.items.reduce((s, [id, q]) => s + byId[id].price * q, 0);
export const looks = (c, L = LOOKS) => `<section class="wrap looks" data-looks data-tabs data-list="shop-the-look">${head(c.L('تسوّق الإطلالة', 'Shop the look'), c.L('اختر قطعة، أو أضف الإطلالة كاملة', 'Choose a piece, or add the whole look'))}
<div class="lk-n" role="tablist" aria-label="${c.L('الإطلالات', 'Looks')}">${L.map((l, i) => `<button role="tab" id="t-l${i}" aria-controls="p-l${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${img(c, `static/img/s/${l.pic}t.webp`, '', { w: 160, h: 120 })}<span>${l[c.lang]}</span></button>`).join('')}</div>
${L.map((l, i) => `<div class="lk" role="tabpanel" id="p-l${i}" aria-labelledby="t-l${i}"${i ? ' hidden' : ''} data-look="${l.items.map(([id, q]) => `${id}:${q}`).join()}" data-name="${esc(l.ar)}"><div class="lk-p${l.wide ? ' w' : ''}"><div class="stage">${img(c, `static/img/s/${l.pic}.webp`, l[c.lang], { w: l.wide ? 1800 : 1200, h: l.wide ? 1018 : 1060 })}${l.items.flatMap(([id, , ...xy]) => xy.map(([x, y]) => `<button class="spot" style="--x:${x}%;--y:${y}%;--mx:${x}%" data-pt="${id}" aria-label="${esc(c.N(byId[id].name))}">${icon('plus')}</button>`)).join('')}</div></div>
<div class="lk-b"><h3>${l[c.lang]}</h3><ul>${l.items.map(([id, q]) => { const p = byId[id]; return `<li data-pc="${id}"><a href="${c.u(`p/${p.slug}/`)}">${shot(c, p, p.imgs[0], 0, '')}<span><b>${esc(c.N(p.name))}</b><small>${c.sar(p.price)}${q > 1 ? ` <em>× ${q}</em>` : ''}</small></span></a><button class="ad" data-add="${id}" data-quiet aria-label="${c.L('أضف إلى السلة:', 'Add to cart:')} ${esc(c.N(p.name))}"><span>${icon('plus')}</span></button></li>`; }).join('')}</ul>
<div class="lk-f"><p><span>${c.L('إجمالي الإطلالة', 'Look total')}</span><strong>${c.sar(sumOf(l))}</strong></p><p class="inst">${c.L(`قسّطها حتى ${cfg.tamaraMonths} شهرًا مع تمارا`, `Pay over up to ${cfg.tamaraMonths} months with Tamara`)}</p><div class="duo"><button class="btn" data-look-add><span>${c.L('أضف الإطلالة كاملة', 'Add the whole look')}</span></button><a class="btn btn-line" data-look-wa href="${waHref('')}" target="_blank" rel="noopener">${waIcon}<span>${c.L('اطلبها عبر واتساب', 'Order via WhatsApp')}</span></a></div></div></div></div>`).join('')}</section>`;

/* ---------- 5. picks: one tab per department, eight pieces each ---------- */
const picks = c => {
  const once = (p, i, a) => a.findIndex(q => q.name.en.split(/ — |, | in /)[0] === p.name.en.split(/ — |, | in /)[0]) === i;
  const cut = p => p.imgs.length && !p.out && !p.isPhoto(p.imgs[0]);
  const T = [['armchairs', 'كراسي', 'Armchairs', 'furniture/armchairs/', p => p.sub === 'armchairs'], ['tables', 'طاولات', 'Tables', 'furniture/coffee-tables/', p => ['coffee-tables', 'side-tables'].includes(p.sub)], ['lighting', 'إضاءة ومرايا', 'Lighting and mirrors', 'decor/', p => ['lighting', 'mirrors'].includes(p.sub)], ['scent', 'عطور منزلية', 'Home fragrance', 'fragrance/', p => p.cat === 'fragrance' && p.sub !== 'refills' && p.sub !== 'cote-noire'], ['gifts', 'هدايا', 'Gifts', 'gifts/', p => p.cat === 'gifts']]
    .map(([k, a, e, u, f]) => [k, c.L(a, e), u, sorted(products.filter(p => cut(p) && f(p))).filter(once).slice(0, 8)]);
  return `<section class="wrap picks" data-tabs data-list="home-picks">${head(c.L('اختياراتنا لك', 'Our picks for you'), c.L('قطع مختارة من كل قسم', 'Chosen pieces from every department'))}<div role="tablist">${T.map(([, t], i) => `<button role="tab" id="t-h${i}" aria-controls="p-h${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${t}</button>`).join('')}</div>${T.map(([, , u, ps], i) => `<div role="tabpanel" id="p-h${i}" aria-labelledby="t-h${i}"${i ? ' hidden' : ''}><div class="grid g4 swp">${ps.map(p => card(c, p)).join('')}</div><p class="more"><a class="btn btn-line" href="${c.u(u)}">${c.L('عرض الكل', 'View all')}</a></p></div>`).join('')}</section>`;
};

/* ---------- 6. two slim banners ---------- */
const slim = c => `<section class="wrap slim"><a class="sl-pay" href="${c.u('faq/')}"><span><b>${c.L('الدفع بالتقسيط', 'Pay in instalments')}</b><small>${c.L(`4 دفعات مع تابي، أو حتى ${cfg.tamaraMonths} شهرًا مع تمارا`, `4 payments with Tabby, or up to ${cfg.tamaraMonths} months with Tamara`)}</small><u>${c.L('اعرف المزيد', 'Learn more')}</u></span>${pay('tabby', 'tamara')}</a>
<a class="sl-box" href="${c.u('gift-box/')}">${img(c, 'static/img/s/t-gifts.webp', '', { w: 720, h: 720 })}<span><b>${c.L('كوّن صندوق هديتك', 'Build your gift box')}</b><small>${c.L('اختر حتى 5 قطع، ونغلّفها مع بطاقة باسم من تهديه', 'Choose up to 5 pieces. We wrap them with a card in their name')}</small><u>${c.L('ابدأ الآن', 'Start now')}</u></span></a></section>`;

/* ---------- 7. four services, one button each ---------- */
const services = c => { const S = [
  ['v-design', c.L('خدمة التصميم الداخلي', 'Interior design service'), c.L('نختار معك القطع والمقاسات', 'We choose the pieces and sizes with you'), c.L('احجز استشارتك', 'Book a consultation'), c.u('design-service/')],
  ['v-store', c.L('تفضّل بزيارة معرضنا', 'Visit our showroom'), c.L('حي حطين، الرياض', 'Hittin, Riyadh'), c.L('افتح الموقع', 'Open in Maps'), cfg.mapUrl, 1],
  ['v-gift', c.L('هدايا المنزل', 'Gifts for the home'), c.L('صناديق وكتب وجلديات', 'Boxes, books and leather'), c.L('تسوّق الهدايا', 'Shop gifts'), c.u('gifts/')],
  ['v-wa', c.L('مستشارك على واتساب', 'Your adviser on WhatsApp'), c.L('اسأل عن المقاس والخامة قبل الطلب', 'Ask about size and material before you order'), c.L('تواصل معنا', 'Message us'), waHref('السلام عليكم، أرغب في الاستفسار عن قطعة.'), 2]];
  return `<section class="wrap srv" aria-label="${c.L('خدماتنا', 'Our services')}"><ul>${S.map(([k, t, s, b, u, x]) => `<li>${img(c, `static/img/s/${k}.webp`, '', { w: 720, h: 720 })}<h3>${t}</h3><p>${s}</p><a class="btn btn-line" href="${u}"${x ? ' target="_blank" rel="noopener"' : ''}${x === 2 ? ' data-wa-help' : ''}>${x === 2 ? waIcon : ''}<span>${b}</span></a></li>`).join('')}</ul></section>`; };

const homes = c => cfg.homes.length ? `<section class="wrap homes">${head(c.L('من بيوت عملائنا', 'From our clients’ homes'), '')}<div class="homes-g">${cfg.homes.slice(0, 3).map(h => `<figure>${img(c, h.img, h.name, { w: 800, h: 1000 })}<figcaption><q>${c.N(h.quote)}</q><cite>${h.name}، ${c.N(h.city)}</cite></figcaption></figure>`).join('')}</div></section>` : '';

export const homeBody = c => hero(c) +
  `<section class="wrap depts" aria-label="${c.L('الأقسام', 'Departments')}">${tiles(c, TILES)}</section>` + collections(c) +
  row(c, 'home-sofas', c.L('كنب المجلس', 'Majlis sofas'), '', 'furniture/sofas/', live(['6723', '2281', '6695', '4548', '2247', '6726', '2262', '4549'])) +
  band(c) + looks(c) + picks(c) + slim(c) +
  row(c, 'home-outdoor', c.L('الجلسات الخارجية', 'Outdoor seating'), '', 'outdoor/', live(['92', '114', '128', '103', '125', '1500', '97', '112'])) +
  `<section class="wrap trio">${tiles(c, [['mirrors', 'المرايا', 'Mirrors', 'decor/mirrors/'], ['host', 'أدوات الضيافة', 'Tableware', 'decor/tableware/'], ['books', 'الكتب الفاخرة', 'Coffee-table books', 'gifts/books/']], 't3')}</section>` +
  row(c, 'home-dining', c.L('غرف الطعام', 'Dining rooms'), '', 'furniture/dining/', live(['6656', '1357', '6706', '1359', '6710', '2283', '6683', '6658'])) +
  `<section class="wrap rel" data-seen hidden></section>` + homes(c) + services(c) + FACTS(c);
