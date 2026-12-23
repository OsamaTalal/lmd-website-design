// The home page, section by section, in the audit sheet's order:
// slider, departments, best sellers, the complete set, Côte Noire, shop the look, services. Each one names its reference in the audit sheet.
import { cfg, byId, esc, icon, waIcon, waHref, img, shot, card, head, STRIP } from './lib/ui.mjs';

const live = ids => ids.map(i => byId[i]).filter(p => p && p.imgs.length && !p.out);

/* ---------- 1. slider: five slides, one per department (sheet row 3, look AR8 and AR9) ---------- */
export const HERO = [
  { pic: 'h1', ar: ['لكلّ بيتٍ حكاية', 'قطع مختارة بعناية لتكتمل بها تفاصيل بيتك', 'اكتشف المجموعة'], en: ['Every home has a story', 'Pieces chosen with care, to complete every detail of your home', 'Discover the collection'], to: 'furniture/' },
  { pic: 'h2', ar: ['الأكثر مبيعًا', 'قطع تستقبل ضيوفك بعطر وحضور', 'تسوّق الأكثر مبيعًا'], en: ['Best sellers', 'Pieces that greet your guests with scent and presence', 'Shop best sellers'], to: 'best-sellers/' },
  { pic: 'h3', ar: ['أمسيات تطول في الحوش', 'جلسات خارجية متكاملة بقطع متناسقة', 'اكتشف الجلسات'], en: ['Long evenings in the courtyard', 'Complete outdoor sets with matching pieces', 'Discover the sets'], to: 'outdoor/' },
  { pic: 'h4', cn: 1, ar: ['Côte Noire', 'ورود فرنسية معطّرة بجمال لا يذبل', 'اكتشف المجموعة'], en: ['Côte Noire', 'Scented French roses that never fade', 'Discover the collection'], to: 'cote-noire/' },
  { pic: 'h5', ar: ['هدايا تُقدَّم بأناقة', 'صناديق وكتب فاخرة تصل جاهزة للإهداء', 'تسوّق الهدايا'], en: ['Gifts presented with elegance', 'Luxury boxes and books that arrive ready to give', 'Shop gifts'], to: 'gifts/' },
];
export const hero = c => `<section class="wrap hero" data-hero aria-roledescription="carousel" aria-label="${c.L('مختارات', 'Highlights')}"><div class="hero-s">${HERO.map((h, i) => { const [t, s, b] = h[c.lang], H = i ? 'h2' : 'h1'; return `<div class="slide${i ? '' : ' on'}"${i ? ' aria-hidden="true" inert' : ''}><picture><source media="(max-width:760px)" ${i ? 'data-' : ''}srcset="${c.a(`static/img/s/${h.pic}m.webp`)}"><img ${i ? 'data-src' : 'fetchpriority="high" src'}="${c.a(`static/img/s/${h.pic}.webp`)}" alt="" width="1800" height="900"></picture><div class="hero-t"><${H}${h.cn ? ' class="cn" lang="en"' : ''}>${t}</${H}><p>${s}</p><a class="btn btn-out" href="${c.u(h.to)}">${b}</a></div></div>`; }).join('')}</div>
<div class="hero-n"><button class="ra" data-prev aria-label="${c.L('السابق', 'Previous')}">${icon(c.ar ? 'next' : 'prev')}</button><div class="dots">${HERO.map((h, i) => `<button${i ? '' : ' aria-current="true"'} aria-label="${c.L('الشريحة', 'Slide')} ${i + 1}: ${h[c.lang][0]}"></button>`).join('')}</div><button class="ra" data-next aria-label="${c.L('التالي', 'Next')}">${icon(c.ar ? 'prev' : 'next')}</button></div></section>`;

/* ---------- 2. departments: eight photos in one warm light (AR10). The first six are the sheet's six ---------- */
const TILES = [['furniture', 'الأثاث', 'Furniture', 'furniture/'], ['outdoor', 'الجلسات الخارجية', 'Outdoor seating', 'outdoor/'], ['decor', 'الديكور والإضاءة', 'Decor and lighting', 'decor/'], ['fragrance', 'العطور المنزلية', 'Home fragrance', 'fragrance/'], ['gifts', 'الهدايا', 'Gifts', 'gifts/'], ['best', 'الأكثر مبيعًا', 'Best sellers', 'best-sellers/'], ['dining', 'غرف الطعام', 'Dining rooms', 'furniture/dining/'], ['noire', 'زهور Côte Noire', 'Côte Noire flowers', 'cote-noire/']];
const depts = c => `<section class="wrap depts">${head(c.L('تسوّق حسب القسم', 'Shop by category'), c.L('لكلّ ركن في بيتك ما يليق به', 'Something fitting for every corner of your home'))}<div class="tiles">${TILES.map(([f, a, e, u]) => `<a class="tile" href="${c.u(u)}">${img(c, `static/img/s/d-${f}.webp`, '', { w: 760, h: 760 })}<span>${c.L(a, e)}</span></a>`).join('')}</div></section>`;

/* ---------- 3. best sellers: framed cards, one line across with the button in the middle (Z3) ---------- */
export const boxed = (c, u, t) => `<p class="boxed"><a href="${c.u(u)}">${t || c.L('تسوّق الكل', 'Shop all')}</a></p>`;
const bestRow = c => `<section class="wrap best" data-list="home-best">${head(c.L('الأكثر مبيعًا', 'Best sellers'), c.L('قطع اختارها عملاؤنا', 'Pieces our clients chose'))}${`<div class="grid g4">${live(['457', '1087', '3736', '2214', '1851', '1089']).slice(0, 4).map(p => card(c, p)).join('')}</div>`}${boxed(c, 'best-sellers/')}</section>`;

/* ---------- 4. shop the look: only pieces that are really in the picture carry a point ----------
   items: [product, quantity, [x%, y%] …] */
export const LOOKS = [
  { pic: 'l-majlis', ar: 'مجلس بمخمل أخضر', en: 'Majlis with green velvet', items: [['6723', 1, [31, 57]], ['6674', 2, [73.7, 63.5], [89.3, 69.3]], ['6713', 1, [31, 79]]] },
  { pic: 'l-velvet', ar: 'صالة بألوان دافئة', en: 'Living room in warm tones', items: [['6695', 1, [55.7, 62]], ['4547', 1, [18, 67]], ['6686', 1, [60, 80]], ['6687', 1, [83.5, 66]]] },
  { pic: 'l-classic', ar: 'جلسة كلاسيكية', en: 'Classic corner', items: [['2281', 1, [31, 65]], ['6697', 1, [81.4, 68]], ['85', 1, [35, 33]], ['2279', 1, [55.8, 66]], ['6664', 1, [8, 78]]] },
  { pic: 'l-dining', ar: 'غرفة طعام لأربعة', en: 'Dining for four', items: [['6656', 1, [50, 66]], ['1357', 4, [21, 63], [10, 68], [79, 63], [90, 68]], ['2642', 1, [50, 24]]] },
];
const sumOf = l => l.items.reduce((s, [id, q]) => s + byId[id].price * q, 0);
export const looks = (c, L = LOOKS) => `<section class="wrap looks" data-looks data-tabs data-list="shop-the-look">${head(c.L('تسوّق الإطلالة', 'Shop the look'), c.L('استلهم من تنسيقاتنا، وتسوّق قطع الإطلالة من مكان واحد', 'Take an idea from our rooms, and shop the pieces in one place'))}
<div class="lk-w">${L.map((l, i) => `<div class="lk" role="tabpanel" id="p-l${i}" aria-labelledby="t-l${i}"${i ? ' hidden' : ''} data-look="${l.items.map(([id, q]) => `${id}:${q}`).join()}" data-name="${esc(l.ar)}"><div class="lk-p"><div class="stage">${img(c, `static/img/s/${l.pic}.webp`, l[c.lang], { w: 1200, h: 1060 })}${l.items.flatMap(([id, , ...xy]) => xy.map(([x, y]) => `<button class="spot" style="--x:${x}%;--y:${y}%;--mx:${x}%" data-pt="${id}" aria-label="${esc(c.N(byId[id].name))}">${icon('plus')}</button>`)).join('')}</div></div>
<div class="lk-b"><p class="lk-t">${c.L('قطع هذه الإطلالة', 'Pieces in this look')}</p><ul>${l.items.map(([id, q]) => { const p = byId[id]; return `<li data-pc="${id}"><a href="${c.u(`p/${p.slug}/`)}">${shot(c, p, p.imgs[0], 0, '')}<b>${esc(c.N(p.name))}</b><small>${c.sar(p.price)}${q > 1 ? ` <em>× ${q}</em>` : ''}</small></a><button class="ad" data-add="${id}" data-quiet aria-label="${c.L('أضف إلى السلة:', 'Add to cart:')} ${esc(c.N(p.name))}"><span>${icon('plus')}</span></button></li>`; }).join('')}</ul>
<div class="lk-f"><p><span>${c.L('إجمالي الإطلالة', 'Look total')}</span><strong>${c.sar(sumOf(l))}</strong></p><p class="inst">${c.L(`قسّطها حتى ${cfg.tamaraMonths} شهرًا مع تمارا`, `Pay over up to ${cfg.tamaraMonths} months with Tamara`)}</p><div class="duo"><button class="btn" data-look-add><span>${c.L('أضف الإطلالة كاملة', 'Add the whole look')}</span></button><a class="btn btn-line" data-look-wa href="${waHref('')}" target="_blank" rel="noopener">${waIcon}<span>${c.L('اطلبها عبر واتساب', 'Order via WhatsApp')}</span></a></div></div></div></div>`).join('')}<button class="ra" data-turn-look="-1" aria-label="${c.L('الإطلالة السابقة', 'Previous look')}">${icon(c.ar ? 'next' : 'prev')}</button><button class="ra" data-turn-look="1" aria-label="${c.L('الإطلالة التالية', 'Next look')}">${icon(c.ar ? 'prev' : 'next')}</button></div>
<div class="lk-n" role="tablist" aria-label="${c.L('الإطلالات', 'Looks')}">${L.map((l, i) => `<button role="tab" id="t-l${i}" aria-controls="p-l${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''} aria-label="${l[c.lang]}"></button>`).join('')}</div></section>`;

/* ---------- 5. two service cards side by side (AR3) ---------- */
const services = c => `<section class="wrap srv" aria-label="${c.L('خدماتنا', 'Our services')}"><ul>${[
  ['majlis', c.L('استشارة تصميم خاصة ببيتك', 'A design consultation for your home'), c.L('نختار معك القطع والألوان والمقاسات', 'We choose pieces, colours and sizes with you'), c.L('احجز استشارتك', 'Book your consultation'), c.u('design-service/')],
  ['r-majlis', c.L('زوروا معرضنا', 'Visit our showroom'), `${c.N(cfg.address)}${cfg.hours ? `، ${c.N(cfg.hours)}` : ''}`, c.L('موقع المعرض', 'Find the showroom'), cfg.mapUrl, 1]]
  .map(([k, t, s, b, u, x]) => `<li>${img(c, `static/img/s/${k}.webp`, '', { w: 1500, h: 848 })}<h2>${t}</h2><p>${s}</p><a class="btn btn-soft" href="${u}"${x ? ' target="_blank" rel="noopener"' : ''}>${b}</a></li>`).join('')}</ul></section>`;

const homes = c => cfg.homes.length ? `<section class="wrap homes">${head(c.L('من بيوت عملائنا', 'From our clients’ homes'), '')}<div class="homes-g">${cfg.homes.slice(0, 3).map(h => `<figure>${img(c, h.img, h.name, { w: 800, h: 1000 })}<figcaption><q>${c.N(h.quote)}</q><cite>${h.name}، ${c.N(h.city)}</cite></figcaption></figure>`).join('')}</div></section>` : '';

/* the sheet's order, with the departments before the best sellers as Osama asked */
export const homeBody = (c, set, noire) => hero(c) + STRIP(c) + depts(c) + bestRow(c) + set + noire + looks(c) + homes(c) + services(c);
