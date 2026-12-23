// WhatsApp landing pages for the ads: one page for each group of pieces, all from one template.
// node src/lp/build.mjs    writes lp/ (one folder that runs on any host)
// To add a page, add an entry to PAGES. Prices and stock are the shop's: run `node src/shop/prices.mjs` first to refresh them.
import fs from 'node:fs';
import path from 'node:path';
import cfg from '../config.mjs';
import { ROOT } from '../lib/data.mjs';
import { I } from '../lib/icons.mjs';
import { esc } from '../lib/ui.mjs';
import { PLACE, MALL, GOOGLE } from '../shop/google.mjs';

const OUT = path.join(ROOT, 'lp'), read = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'src/shop', f), 'utf8'));
const { products, colors: COLORS, sizes: SIZES } = read('products.json'), LIVE = read('live.json').items, GAL = read('gallery.json');

/* ---------- the pages ---------- */
/* pieces: variant ids, in order. list: what the piece is for; its last value is the product in the message.
   look: the picture beside the list, and what its button asks for. fields: the short form, see field() */
const CITY = { id: 'city', label: 'المدينة', hint: 'مثال: الرياض', auto: 'address-level2' }, NAME = { id: 'name', label: 'الاسم', hint: 'اكتب اسمك', auto: 'name', need: 'اكتب اسمك لنعرف من نخاطب.' };
const AREA = { id: 'area', label: 'المساحة التقريبية', hint: 'مثال: 4 × 5 أمتار' };
/* hero: 'split' (picture beside the words), 'wide' (words on the picture) or 'three' (three pieces side by side).
   order: the sections between the opening and the reviews. look: one scene and its pieces: [variant, how many, dot x%, dot y%].
   rooms: tall panels: [name, line, picture, words of the message, 1 = cut-out on a plain ground]. chat: the sample conversation; 0 = customer, 1 = the store */
const PAGES = {
  best: {
    code: 'BEST', title: 'الأكثر مبيعًا | La Maison Dorée', desc: 'فوّاحات وصناديق هدايا وقطع ضيافة، تطلبها عبر واتساب.',
    hero: { type: 'three', items: [['1851', '1851-3', 537, 800], ['3736', '3736-1', 733, 1100], ['3662', 'v-book', 540, 960]] },
    h1: ['أكثر ما يُطلب', 'من معرضنا'], lead: f => `فوّاحات Baobab وصناديق هدايا وكتب Assouline، من ${f} ر.س.`,
    cta: 'اطلب عبر واتساب', hello: 'السلام عليكم، أرغب في الطلب من القطع الأكثر مبيعًا.',
    say: 'اختر القطعة واكتب اسمك، ونجهّز لك الرسالة. نؤكد لك التوفّر والسعر مع التوصيل، ثم تقرر.',
    facts: [['التوصيل', 'داخل الرياض خلال 1 إلى 3 أيام'], ['الدفع', 'على 4 دفعات مع تابي للطلبات حتى 5,000 ر.س'], ['المعارض', 'حطين وصحارى مول، الرياض']],
    brands: ['Baobab', 'Giobagnara', 'Assouline'], order: ['pieces', 'look'],
    head: ['الأكثر مبيعًا', 'كل سعر شامل ضريبة القيمة المضافة.'], feature: ['1851', '1851-4', 534, 800], pieces: ['1851', '3736', '2214', '1087', '457', '2344', '3662', '3362'],
    more: ['تبحث عن هدية؟', 'أخبرنا لمن الهدية وميزانيتك، ونرشّح لك قطعًا متوفرة.', 'السلام عليكم، أبحث عن هدية، وأحتاج ترشيحكم.', 'هدية'],
    look: { img: '6272-1', w: 733, h: 1100, tall: 1, h: ['صندوق مراكش،', 'هدية في علبتها'], p: 'شمعة وفوّاحة من Baobab بنقوش مراكش، في علبة واحدة جاهزة للإهداء.', t: 'صندوق هدايا مراكش', items: [['6272', 1]], alt: 'شمعة وفوّاحة مراكش على طاولة زرقاء', cta: 'اطلب الصندوق' },
    chat: [[1, 'وعليكم السلام، أهلًا بك. نراجع لك التوفّر الآن.'], [0, 'هل يصل قبل نهاية الأسبوع؟ العنوان في الرياض.'], [1, 'القطع المتوفرة تصل داخل الرياض خلال 1 إلى 3 أيام. نرسل لك الإجمالي مع التوصيل لتوافق عليه.']],
    reviews: ['Atheer Almousa', 'Maha Sa', 'أمل عبدالله', 'munira', 'Aroob', 'Hessa HM'],
    form: { h: ['أخبرنا', 'عمّا تبحث عنه'], img: 'p-best1', w: 700, hh: 1000, pos: '50% 60%', say: 'السلام عليكم، أبحث عن قطعة من الأكثر مبيعًا.', fields: [NAME, { id: 'for', label: 'لمن تختار؟', pick: ['هدية', 'لبيتي', 'لضيافة المجلس'] }, { id: 'budget', label: 'الميزانية', pick: ['حتى 1,000', '1,000 إلى 2,500', 'أكثر من 2,500'], unit: ' ر.س' }, CITY] },
    faq: [['هل القطع جاهزة للإهداء؟', 'صناديق Baobab تأتي في علبتها الأصلية. إن أردت بطاقة أو تغليفًا، فاذكر ذلك في رسالتك ونخبرك بالمتاح.'], ['هل يمكنني شمّ الرائحة قبل الشراء؟', 'نعم، في معرضنا بحي حطين أو صحارى مول. راسلنا قبل الزيارة لنتأكد أن الرائحة التي تريدها موجودة.'], ['هل يمكنني الاستبدال؟', 'نعم، خلال 7 أيام بالحالة الأصلية والتغليف. العطور والشموع لا تُسترجع بعد استلامها.']]
  },
  outdoor: {
    code: 'OUT', title: 'الجلسات الخارجية | La Maison Dorée', desc: 'جلسات للحوش والسطح والشرفة، ترسل مساحتك على واتساب ونرشّح لك ما يناسبها.',
    hero: { type: 'wide', img: 's-h3', w: 1800, h: 900, m: 's-h3m' },
    h1: ['مساء أطول', 'في حوشك'], lead: () => 'كنب وكراسي وطاولات من Indian Ocean.',
    cta: 'أرسل مساحتك عبر واتساب', hello: 'السلام عليكم، أرغب في جلسة خارجية، وأودّ معرفة ما يناسب مساحتي.',
    say: 'أرسل لنا مقاس المكان وصورة له إن أمكن، ونرشّح لك القطع التي تناسبه بمقاساتها وأسعارها.',
    facts: [['التوصيل', 'مجاني للأثاث داخل الرياض، خلال 1 إلى 3 أيام للقطع المتوفرة'], ['الخامة', 'حبل منسوج مقاوم للأشعة والعوامل الجوية في مجموعتي Marina و Pimlico Club'], ['المعارض', 'حطين وصحارى مول، الرياض']],
    brands: null, order: ['look', 'rooms', 'pieces'],
    head: ['قطع الجلسة', 'كل قطعة تُطلب وحدها، والسعر شامل ضريبة القيمة المضافة.'], feature: ['114', '114-b', 1000, 1000], pieces: ['114', '92', '128', '111', '1509', '1500', '129', '1563'],
    more: ['لا تعرف المقاس؟', 'أرسل صورة للمكان، ونساعدك في تقديره واختيار القطع.', 'السلام عليكم، أودّ إرسال صورة للمكان لترشّحوا لي جلسة مناسبة.', 'ترشيح حسب المكان'],
    look: { img: 'set', w: 1772, h: 1018, h: ['جلسة Marina', 'كاملة'], p: 'كنبة ثلاثية وكرسيان وطاولة قهوة. تطلبها معًا أو تختار منها ما يكفي مساحتك.', t: 'جلسة Marina كاملة', items: [['92', 1, 31, 47], ['114', 2, 76, 56], ['128', 1, 56, 71]], alt: 'جلسة Marina الخارجية على شرفة، صورة تصوّرية', cta: 'اطلب الجلسة كاملة' },
    roomsHead: 'أين ستكون جلستك؟',
    rooms: [['الحوش', 'كنبة ثلاثية بعرض 220 سم، وكرسيان، وطاولة بينها.', 'v-terrace', 'جلسة للحوش'], ['الشرفة', 'كرسي واحد وطاولة قهوة منخفضة.', 'v-marina', 'جلسة للشرفة'], ['السطح', 'كنبة Pimlico Club بمقعدين وعرض 151 سم.', '111-b', 'جلسة للسطح'], ['العشاء في الخارج', 'طاولة طعام قطرها 150 سم بأرجل من خشب الساج.', '1500-0', 'طاولة طعام خارجية', 1]],
    chat: [[1, 'وعليكم السلام، أهلًا بك. ما مقاس المكان تقريبًا؟'], [0, 'حوش 4 × 5 أمتار في الرياض.'], [1, 'يناسبه كنبة ثلاثية بعرض 220 سم وكرسيان. نرسل لك الإجمالي مع التوصيل لتوافق عليه.']],
    reviews: ['Bee blogg', 'alanood', 'Maha Sa', 'Hessa HM', 'أمل عبدالله', 'Awad Majeed'],
    form: { h: ['أخبرنا', 'عن مساحتك'], img: '6273-1', w: 1100, hh: 1100, pos: '50% 60%', say: 'السلام عليكم، أبحث عن جلسة خارجية.', fields: [NAME, { id: 'place', label: 'أين ستضع الجلسة؟', pick: ['حوش', 'سطح', 'شرفة', 'استراحة'] }, AREA, CITY] },
    faq: [['لا أعرف المقاس بالضبط، ماذا أرسل؟', 'أرسل صورة للمكان وتقديرًا للطول والعرض، ونراجع معك المقاس قبل تأكيد الطلب.'], ['هل يمكنني شراء قطعة واحدة من الجلسة؟', 'نعم، كل قطعة لها سعرها وتُطلب وحدها.'], ['هل تتحمّل القطع الشمس؟', 'الحبل المنسوج في مجموعتي Marina و Pimlico Club مقاوم للأشعة والعوامل الجوية. اسألنا عن بقية القطع ونوضح لك خامة كل واحدة.'], ['هل يمكنني الاستبدال؟', 'نعم، خلال 7 أيام بالحالة الأصلية والتغليف.']]
  },
  home: {
    code: 'HOME', title: 'أثاث المجلس والصالة | La Maison Dorée', desc: 'كنب وكراسي وطاولات للمجلس والصالة وغرفة الطعام، تطلبها عبر واتساب.',
    hero: { type: 'split', img: 's-sofam', w: 900, h: 1125 },
    h1: ['مجلس يليق', 'بضيوفك'], lead: () => 'كنب وكراسي وطاولات من دور عالمية، تختارها من هنا أو تراها في معرضنا بالرياض.',
    cta: 'اختر أثاثك عبر واتساب', hello: 'السلام عليكم، أرغب في أثاث لبيتي، وأحتاج مساعدة في الاختيار.',
    say: 'أخبرنا بالغرفة ومساحتها، ونرشّح لك القطع التي تناسبها. ونؤكد لك السعر والموعد قبل أن تدفع.',
    facts: [['التوصيل', 'مجاني للأثاث داخل الرياض، خلال 1 إلى 3 أيام للقطع المتوفرة'], ['الاستبدال', 'خلال 7 أيام بالحالة الأصلية والتغليف'], ['المعارض', 'حطين وصحارى مول، الرياض']],
    brands: ['Casa Magna', 'Zuiver', 'Bizzotto', 'Richmond', 'Laskasas', 'Abhika'], order: ['rooms', 'look', 'pieces'],
    head: ['قطع مختارة', 'المقاس تحت كل قطعة، والسعر شامل ضريبة القيمة المضافة.'], feature: ['6671', '6671-2', 734, 1100], pieces: ['6671', '6723', '6694', '6656', '2749', '6722', '4549', '6713'],
    more: ['لم تجد ما تريد؟', 'أرسل لنا صورة الغرفة، ونرشّح لك من بقية قطع المعرض.', 'السلام عليكم، أودّ إرسال صورة الغرفة لترشّحوا لي قطعًا مناسبة.', 'ترشيح حسب الغرفة'],
    look: { img: 'p-tables', w: 1000, h: 1000, tall: 1, h: ['مخمل كراميل', 'وخشب منقوش'], p: 'طاولة قهوة منخفضة بنقشة خشب واضحة، وكنبة مخملية بعرض 214 سم. تطلبهما معًا أو كل قطعة وحدها.', t: 'الكنبة والطاولة', items: [['6695', 1, 89, 66], ['6686', 1, 38, 72]], alt: 'طاولة قهوة خشبية أمام كنبة مخملية بنية', cta: 'اطلب القطعتين' },
    roomsHead: 'أي غرفة تجهّز الآن؟',
    rooms: [['المجلس', 'كنب ثلاثي وكنب زاوية، بعرض يبدأ من 214 سم.', '6695-1', 'أثاث للمجلس'], ['ركن القراءة', 'كرسي استرخاء واحد وطاولة جانبية.', '6722-1', 'كرسي وطاولة لركن القراءة'], ['غرفة الطعام', 'طاولات بطول 180 و200 سم، وكراسي تكمّلها.', '6683-1', 'طاولة وكراسي طعام'], ['مدخل البيت', 'كونسول من الروطان أو السيراميك، ومرآة فوقه.', 'v-console', 'كونسول ومرآة للمدخل']],
    chat: [[1, 'وعليكم السلام، أهلًا بك. ما الغرفة التي تجهّزها، وما مساحتها تقريبًا؟'], [0, 'مجلس 5 × 6 أمتار في الرياض.'], [1, 'نرشّح لك كنبًا وطاولة بمقاسات تناسبه. نرسل لك الإجمالي مع التوصيل لتوافق عليه.']],
    reviews: ['Hessa HM', 'Maha Sa', 'أمل عبدالله', 'Awad Majeed', 'Aroob', 'munira'],
    form: { h: ['أخبرنا', 'عن غرفتك'], img: '6656-1', w: 683, hh: 1024, pos: '50% 80%', say: 'السلام عليكم، أبحث عن أثاث لبيتي.', fields: [NAME, { id: 'room', label: 'أي غرفة تجهّز؟', pick: ['المجلس', 'الصالة', 'غرفة الطعام', 'البيت كله'] }, AREA, CITY] },
    faq: [['هل يمكنني مشاهدة القطعة قبل الشراء؟', 'نعم، في معرضنا بحي حطين أو صحارى مول. راسلنا قبل الزيارة لنتأكد أن القطعة معروضة.'], ['كيف أعرف أن المقاس يناسب غرفتي؟', 'أرسل لنا طول الغرفة وعرضها، ونراجع معك مقاس القطعة قبل تأكيد الطلب.']]
  }
};
const FAQ = [
  ['ماذا يحدث بعد أن أرسل الرسالة؟', 'يردّ عليك فريقنا على واتساب، ويؤكد التوفّر والسعر النهائي وموعد التوصيل. لا تدفع شيئًا قبل أن توافق.'],
  ['هل الأسعار شاملة الضريبة؟', 'نعم، كل سعر في هذه الصفحة شامل ضريبة القيمة المضافة.'],
  ['متى يصل طلبي؟', 'القطع المتوفرة تصل داخل الرياض خلال 1 إلى 3 أيام، وإلى بقية مدن المملكة خلال 1 إلى 4 أيام عمل. قطع الطلب المسبق تصل خلال 4 إلى 7 أشهر، ونخبرك بذلك قبل الطلب.']
];

/* ---------- pieces ---------- */
const VAR = Object.fromEntries(products.flatMap(p => p.variants.map(v => [v.id, { ...v, p }])));
const here = id => LIVE[id] && /متوفر|مسبق/.test(LIVE[id].stock), pre = id => /مسبق/.test(LIVE[id].stock), price = id => LIVE[id].price;
const num = h => { const n = h / 100; return n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
const total = l => l.reduce((s, [id, q]) => s + price(id) * q, 0);
const size = v => { const d = (v.dims || []).filter(Boolean); return d.length > 1 ? `<bdi dir="ltr">${d.join(' × ')}</bdi> سم` : ''; };
const about = v => [size(v) || esc(v.p.volume?.[0] || ''), esc(v.p.scent?.[0] || ''), !v.p.scent && v.color && v.color !== 'multi' && v.p.kind !== 'giftbox' ? COLORS[v.color][0] : ''].filter(Boolean).slice(0, 2).join('، ');

/* ---------- small parts ---------- */
const used = new Set();
const pic = (k, alt, w, h, x = 'loading="lazy"') => { used.add(k); return `<img src="../files/${k}.webp" alt="${esc(alt)}" width="${w}" height="${h}" decoding="async" ${x}>`; };
const icon = n => `<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${I[n]}</svg>`;
const logo = fs.readFileSync(path.join(ROOT, 'src/shop/logo.svg'), 'utf8').replace('<svg ', '<svg class="logo" aria-hidden="true" ');
const lat = t => t.replace(/Baobab|Indian Ocean|Giobagnara|Assouline|Pimlico Club|Marina|Côte Noire/g, '<bdi lang="en">$&</bdi>');
const stars = `<span class="str" aria-hidden="true">${icon('star').repeat(5)}</span>`;

/* real screenshots of customers' chats: put them in src/lp/shots as best-1.webp, outdoor-1.webp, home-1.webp or all-1.webp (every page).
   Ask the customer first and cover the name and number. With no files, the row does not show */
const SHOTDIR = path.join(ROOT, 'src/lp/shots'), SHOTS = fs.existsSync(SHOTDIR) ? fs.readdirSync(SHOTDIR).filter(f => /\.(webp|png|jpe?g)$/i.test(f)).sort() : [];

/* one page */
function page(slug, P) {
  /* every link opens WhatsApp with its own words; `ref` tells the team which page it came from, and the script adds the ad's name to it */
  const say = t => `${t}\nرمز الصفحة: ${P.code}`, href = t => `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(say(t))}`;
  /* direct: straight to WhatsApp. The others open the short form first; what: the name of the piece on top of that form */
  const go = (text, at, { direct, what, ids = [], sum = total(ids.map(i => [i, 1])) } = {}) => `href="${esc(href(text))}" data-wa="${at}"${direct ? '' : ' data-ask'}${what ? ` data-what="${esc(what)}"` : ''}${ids.length ? ` data-ids="${ids.join(',')}" data-value="${sum / 100}"` : ''}`;
  const btn = (label, text, at, o = {}, cls = '') => `<a class="btn ${cls}" ${go(text, at, o)}>${icon('wa')}<span>${label}</span></a>`;
  const line = (label, text, at, o = {}) => `<a class="ln" ${go(text, at, o)}>${icon('wa')}<span>${label}</span></a>`;
  const money = n => `<bdi>${num(n)}</bdi> ر.س`;
  const order = v => { const n = v.p.name[0], sz = v.size ? SIZES[v.size][0] : ''; return `السلام عليكم، أرغب في طلب هذه القطعة:\n${n}${sz && !n.includes(sz) ? `، ${sz}` : ''}${v.color && v.color !== 'multi' && v.p.kind !== 'giftbox' ? `، ${COLORS[v.color][0]}` : ''} (${v.p.brand})\nالسعر: ${num(price(v.id))} ر.س\nرقم القطعة: ${v.id}`; };
  const pieces = P.pieces.filter(here).map(id => VAR[id]), from = num(Math.min(...pieces.map(v => price(v.id))));
  const one = v => ({ what: v.p.name[0], ids: [v.id] });

  const H = P.hero, words = `<div class="hx"><h1>${P.h1[0]}<br>${P.h1[1]}</h1><p>${lat(P.lead(from))}</p>${btn(P.cta, P.hello, 'hero', {}, 'big')}</div>`;
  const hero = H.type === 'three'
    ? `<section class="hero three" id="top"><ul class="tri">${H.items.filter(([id]) => here(id)).map(([id, k, w, h], i) => `<li data-box><a ${go(order(VAR[id]), 'piece', one(VAR[id]))}>${pic(k, '', w, h, i ? '' : 'fetchpriority="high"')}<span><b>${esc(VAR[id].p.name[0])}</b><small data-pr>${money(price(id))}</small></span></a></li>`).join('')}</ul><div class="w">${words}</div></section>`
    : `<section class="hero ${H.type}" id="top"><picture>${H.m ? (used.add(H.m), `<source media="(max-width:900px)" srcset="../files/${H.m}.webp">`) : ''}${pic(H.img, '', H.w, H.h, 'fetchpriority="high"')}</picture><div class="w">${words}</div></section>`;

  const intro = `<section class="in"><div class="w"><p class="big rise">${lat(P.say)}</p><dl class="rise">${P.facts.map(([t, x]) => `<div><dt>${t}</dt><dd>${lat(x)}</dd></div>`).join('')}</dl>${P.brands ? `<ul class="brs rise" aria-label="من الدور التي نقدّمها">${P.brands.map(b => `<li lang="en" dir="ltr">${esc(b)}</li>`).join('')}</ul>` : ''}</div></section>`;

  const L = { ...P.look, items: P.look.items.filter(([id]) => here(id)) }, whole = L.items.length === P.look.items.length, many = L.items.length > 1;
  const list = L.items.map(([id, q]) => `${q > 1 ? `${q} × ` : ''}${VAR[id].p.name[0]} (رقم ${id})`).join('\n');
  const look = `<section class="look${L.tall ? ' tall' : ''}" data-box><figure class="wipe">${pic(L.img, L.alt, L.w, L.h)}${many ? L.items.map(([, , x, y], i) => `<i style="left:${x}%;top:${y}%" data-dot="${i}"><b>${i + 1}</b></i>`).join('') : ''}</figure>
<div class="lx rise"><h2>${L.h[0]}<br>${L.h[1]}</h2><p>${L.p}</p>${many ? `<ol>${L.items.map(([id, q], i) => `<li data-box data-row="${i}"><a ${go(order(VAR[id]), 'piece', one(VAR[id]))}><b>${i + 1}</b><span class="th">${pic(GAL[id][0][0], '', 1000, 1000)}</span><span><strong>${q > 1 ? `${q} × ` : ''}${lat(esc(VAR[id].p.name[0]))}</strong><small data-pr>${money(price(id) * q)}</small></span></a></li>`).join('')}</ol>` : ''}
${whole ? `<p class="tot"><span>${many ? 'الإجمالي' : 'السعر'}</span><b data-sum>${money(total(L.items))}</b></p>` : ''}${btn(L.cta, `السلام عليكم، أرغب في طلب ${many ? 'هذه القطع معًا' : 'هذه القطعة'}:\n${list}${whole ? `\nالإجمالي: ${num(total(L.items))} ر.س` : ''}`, 'look', { what: L.t, ids: L.items.map(([id]) => id), sum: total(L.items) }, 'full')}</div></section>`;

  const rooms = P.rooms ? `<section class="rm" id="rooms"><div class="w"><h2 class="rise">${P.roomsHead}</h2></div><ul tabindex="0" aria-label="${P.roomsHead}">${P.rooms.map(([t, x, k, ask, cut]) => `<li><a${cut ? ' class="cut"' : ''} ${go(`السلام عليكم، أبحث عن ${ask}، وأحتاج ترشيحكم.`, 'list', { what: ask })}>${pic(k, '', 736, 1100)}<span><strong>${t}</strong><small>${lat(x)}</small></span></a></li>`).join('')}</ul></section>` : '';

  const [fid, fk, fw, fh] = P.feature;
  const card = v => { const n = v.p.name[0], big = v.id === fid; return `<li class="card rise${big ? ' xl' : ''}" data-box><a ${go(order(v), 'piece', one(v))}><div class="ph">${big ? pic(fk, n, fw, fh) : pic(GAL[v.id][0][0], n, 1000, 1000)}${pre(v.id) ? '<i>طلب مسبق</i>' : ''}</div><p class="br" lang="en" dir="ltr">${esc(v.p.brand)}</p><h3>${lat(esc(n))}</h3><p class="ab">${about(v)}</p><p class="pr" data-pr>${money(price(v.id))}</p><span class="od">${icon('wa')}اطلبها</span></a></li>`; };
  const shelf = `<section class="sc" id="pieces"><div class="w"><header class="sh rise"><h2>${P.head[0]}</h2><p>${P.head[1]}</p></header><ul class="cards">${pieces.map(card).join('\n')}<li class="card ask-t rise"><h3>${P.more[0]}</h3><p>${P.more[1]}</p>${line('راسلنا', P.more[2], 'list', { what: P.more[3] })}</li></ul></div></section>`;
  const parts = { look, rooms, pieces: shelf };

  /* a sample of how an order goes; it says it is a sample */
  const v0 = pieces[1] || pieces[0], first = slug === 'best' ? `السلام عليكم، أرغب في طلب ${v0.p.name[0]}.` : P.hello;
  const chat = `<section class="how" id="steps"><div class="w"><div class="hwx rise"><h2>من أول رسالة<br>إلى باب بيتك</h2><ol><li><strong>أرسل طلبك</strong>الرسالة جاهزة، وتراجعها قبل الإرسال.</li><li><strong>نؤكد لك التفاصيل</strong>التوفّر والمقاس واللون، مع السعر النهائي.</li><li><strong>توافق وتدفع</strong>لا تدفع شيئًا قبل أن توافق على الإجمالي.</li><li><strong>نوصل الطلب</strong>في الموعد الذي نتفق عليه معك.</li></ol></div>
<figure class="ch"><figcaption><span class="av">${logo}</span><b lang="en" dir="ltr">La Maison Dorée</b><small>مثال توضيحي للمحادثة</small></figcaption><div>${[[0, first], ...P.chat].map(([who, t], i) => `<p class="${who ? 'us' : 'me'}" style="--i:${i}">${slug === 'best' && !i ? pic(GAL[v0.id][0][0], '', 1000, 1000) : ''}${t}</p>`).join('')}</div></figure></div></section>`;

  const shots = SHOTS.filter(f => f.startsWith(`${slug}-`) || f.startsWith('all-')), reviews = P.reviews.map(n => GOOGLE.find(g => g.n === n));
  const said = `<section class="sc rvs" id="reviews"><div class="w"><header class="sh two rise"><h2>ما كتبه زوّارنا<br>على Google</h2><a class="gr" href="${PLACE.url}"><b>${PLACE.rating}</b><span>من 5، حسب ${PLACE.count} تقييمًا<small>عرض جميع التقييمات</small></span></a></header>
<ul class="rv" tabindex="0" aria-label="تقييمات من Google">${reviews.map((g, i) => `<li class="sho rise"><p class="top"><b>${PLACE.name}</b><span>تقييمات Google</span></p><p class="who"><i class="c${i % 4}" aria-hidden="true">${esc(g.n[0].toUpperCase())}</i><b><bdi>${esc(g.n)}</bdi></b></p><p class="st">${stars}<span class="vh">5 من 5</span><small>${g.w}</small></p><q${g.en ? ' lang="en" dir="ltr" class="en"' : ''}>${esc(g.t)}</q><a href="${g.u}" aria-label="تقييم ${esc(g.n)} على Google">اقرأه على Google</a></li>`).join('')}</ul>${shots.length ? `<h3 class="sht">من محادثات عملائنا</h3><ul class="rv im" tabindex="0" aria-label="صور محادثات العملاء">${shots.map(f => `<li class="rise"><img src="../files/${f}" alt="صورة محادثة مع أحد العملاء" loading="lazy" decoding="async"></li>`).join('')}</ul>` : ''}</div></section>`;

  const F = P.form;
  const field = (f, k) => { const id = `${k}-${f.id}`;
    return f.pick ? `<fieldset data-l="${f.label}"><legend>${f.label}</legend><div class="pk">${f.pick.map(o => `<label><input type="radio" name="${f.id}" value="${esc(o + (f.unit || ''))}"><span>${o}</span></label>`).join('')}</div></fieldset>`
      : `<p class="fd"><label for="${id}">${f.label}${f.need ? '' : ' <small>(اختياري)</small>'}</label><input data-l="${f.label}" id="${id}" name="${f.id}" placeholder="${f.hint}" autocomplete="${f.auto || 'off'}" maxlength="80"${f.need ? ` required aria-describedby="${id}-e" data-need="${f.need}"` : ''}>${f.need ? `<span class="er" id="${id}-e" hidden></span>` : ''}</p>`; };
  const form = (k, h, top = '', end = '') => `<form class="fm" data-form="${k}" data-say="${esc(F.say)}" novalidate>${h}${top}${F.fields.map(f => field(f, k)).join('')}${end}<button class="btn full big">${icon('wa')}<span>أرسل عبر واتساب</span></button><p class="lk">يفتح واتساب برسالة جاهزة تراجعها قبل الإرسال. لا نحفظ ما تكتبه هنا.</p></form>`;
  const last = `<section class="fin" id="contact"><figure class="wipe">${pic(F.img, '', F.w, F.hh, `loading="lazy" style="object-position:${F.pos}"`)}</figure><div class="fx">${form('b', `<h2>${F.h[0]}<br>${F.h[1]}</h2>`)}<ul class="ad"><li><a href="${PLACE.url}">معرض حطين، الرياض</a></li><li><a href="${MALL.url}">${MALL.name}</a></li><li><a href="tel:${cfg.phone.replace(/ /g, '')}"><bdi dir="ltr">${cfg.phone}</bdi></a></li></ul></div></section>`;

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${P.title}</title><meta name="description" content="${P.desc}"><meta name="robots" content="noindex"><meta name="theme-color" content="#fbf9f5">
<meta property="og:title" content="${P.title}"><meta property="og:description" content="${P.desc}"><link rel="icon" href="../files/icon.svg" type="image/svg+xml">
${['300', '400'].map(w => `<link rel="preload" href="../files/plex-arabic-${w}.woff2" as="font" type="font/woff2" crossorigin>`).join('')}
<link rel="stylesheet" href="../files/lp.css"><script>document.documentElement.classList.add('js')</script></head>
<body data-code="${P.code}" class="p-${slug}"><a class="skip" href="#main">انتقل إلى المحتوى</a>
<header class="hd"><div class="w"><nav aria-label="أقسام الصفحة"><a href="#pieces">القطع</a><a href="#steps">كيف تطلب</a><a href="#reviews">التقييمات</a></nav><a class="lg" href="#top" aria-label="La Maison Dorée، أعلى الصفحة">${logo}</a>${line('واتساب', P.hello, 'header', { direct: 1 })}</div></header>
<main id="main">
${[hero, intro, ...P.order.map(k => parts[k]), chat, said, last].join('\n\n')}

<section class="sc" id="faq"><div class="w qa"><header class="rise"><h2>قبل أن تطلب</h2>${line('اسألنا عبر واتساب', 'السلام عليكم، لدي سؤال قبل الطلب.', 'faq', { direct: 1 })}</header>
<div class="fq">${[...P.faq, ...FAQ].map(([q, a]) => `<details><summary>${q}${icon('plus')}</summary><p>${lat(a)}</p></details>`).join('')}</div></div></section>
</main>
<footer class="ft"><div class="w">${logo}<nav aria-label="تواصل"><a href="https://www.instagram.com/lamaisondoree.sa/">انستجرام</a><a href="https://www.tiktok.com/@lamaisondoree.sa">تيك توك</a><a href="https://www.snapchat.com/add/lamaisondoree">سناب شات</a><a href="mailto:${cfg.email}">${cfg.email}</a></nav><small>الأسعار شاملة ضريبة القيمة المضافة.${slug === 'outdoor' ? ' صور الجلسات على الشرفة تصوّرية، والقطع فيها بصورها الحقيقية.' : ''}</small></div></footer>
<div class="bar" id="bar">${btn(P.cta, P.hello, 'bar', {}, 'full')}</div>
<a class="flo" ${go(P.hello, 'float', { direct: 1 })} aria-label="تواصل معنا عبر واتساب">${icon('wa')}</a>
<dialog class="ask" id="ask" aria-labelledby="ask-t"><button class="x" type="button" aria-label="إغلاق">${icon('plus')}</button>${form('s', `<h2 id="ask-t">${F.h.join(' ')}</h2>`, '<div class="it" hidden><img alt="" width="72" height="72"><p><b></b><span></span></p></div>', '<div class="pv"><small>رسالتك الجاهزة</small><p></p></div>')}</dialog>
<script src="../files/lp.js" defer></script></body></html>`;
}

/* ---------- write ---------- */
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });
for (const [slug, P] of Object.entries(PAGES)) {
  const gone = P.pieces.filter(id => !here(id)); if (gone.length) console.log(`${slug}: left out, not in stock: ${gone.join(', ')}`);
  fs.mkdirSync(path.join(OUT, slug)); fs.writeFileSync(path.join(OUT, slug, 'index.html'), page(slug, P).replace(/[ \t]+$/gm, ''));
}
const put = (from, to = path.basename(from)) => fs.copyFileSync(path.join(ROOT, from), path.join(OUT, 'files', to));
for (const k of used) put(k === 'set' ? 'src/lp/img/set.webp' : `shop/img/${k}.webp`);
for (const s of ['arabic', 'latin']) put(`src/lp/fonts/plex-${s}-300.woff2`);
for (const w of [400, 500, 600]) for (const s of ['arabic', 'latin']) put(`shop/fonts/plex-${s}-${w}.woff2`);
for (const f of SHOTS) put(`src/lp/shots/${f}`);
put('shop/fonts/nilland-400.woff2'); put('shop/fonts/PLEX-LICENSE.txt'); put('src/shop/icon.svg');
/* the font faces are the shop's own, so they are read from its stylesheet */
const faces = fs.readFileSync(path.join(ROOT, 'src/shop/theme.css'), 'utf8').match(/@font-face\{[^}]*\}/g).filter(f => /plex-\w+-[4-6]00|nilland-400/.test(f)).join('\n').replace(/url\(fonts\//g, 'url(');
const light = faces.split('\n').filter(f => /plex-\w+-400/.test(f)).join('\n').replace(/400/g, '300');
fs.writeFileSync(path.join(OUT, 'files/lp.css'), light + '\n' + faces + '\n' + fs.readFileSync(path.join(ROOT, 'src/lp/lp.css'), 'utf8'));
fs.writeFileSync(path.join(OUT, 'files/lp.js'), fs.readFileSync(path.join(ROOT, 'src/lp/lp.js'), 'utf8').replace('__PIXEL__', cfg.pixels.meta || ''));
console.log(`lp/: ${Object.keys(PAGES).join(', ')}`);
