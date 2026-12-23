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
const SET = [['92', 1], ['114', 2], ['128', 1]], VELVET = [['6695', 1], ['4547', 1], ['6686', 1], ['6687', 1]];
const PAGES = {
  best: {
    code: 'BEST', title: 'الأكثر مبيعًا | La Maison Dorée', desc: 'فوّاحات وصناديق هدايا وقطع ضيافة، تطلبها عبر واتساب.',
    h1: ['هدايا وعطور', 'اختارها عملاؤنا أكثر من غيرها'],
    lead: f => `فوّاحات Baobab وصناديق هدايا وقطع ضيافة، من ${f} ر.س. اختر القطعة وراسلنا على واتساب، ونؤكد لك التوفّر وموعد التوصيل قبل أن تدفع.`,
    cta: 'اطلب عبر واتساب', hello: 'السلام عليكم، أرغب في الطلب من القطع الأكثر مبيعًا.',
    form: { t: 'أخبرنا عمّا تبحث عنه', say: 'السلام عليكم، أبحث عن قطعة من الأكثر مبيعًا.', fields: [NAME, { id: 'for', label: 'لمن تختار؟', pick: ['هدية', 'لبيتي', 'لضيافة المجلس'] }, { id: 'budget', label: 'الميزانية', pick: ['حتى 1,000', '1,000 إلى 2,500', 'أكثر من 2,500'], unit: ' ر.س' }, CITY] },
    head: ['القطع', 'الأكثر', 'مبيعًا', 'اضغط زر القطعة واكتب اسمك، ونجهّز لك رسالة واتساب باسمها وسعرها.'],
    pieces: ['1851', '3736', '2214', '1087', '457', '2344', '3662', '3362'],
    list: { eye: 'حسب المناسبة', h: ['محتار؟ ابدأ', 'من المناسبة'], p: 'اختر ما يناسبك، ونكمل معك الاختيار على واتساب.', items: [
      ['gift', 'هدية جاهزة', 'صناديق Baobab في علبتها، جاهزة للإهداء.', 'صندوق هدايا'],
      ['home', 'مدخل البيت والمجلس', 'فوّاحة بسعة 2 لتر، معها العطر والأعواد.', 'فوّاحة للمدخل أو المجلس'],
      ['heartd', 'ضيافة القهوة', 'دورق شانتيي من Giobagnara بمقبض جلدي، صناعة يدوية في إيطاليا.', 'دورق شانتيي للضيافة'],
      ['box', 'طاولة القهوة', 'كتاب «السعودية: واحة الأحساء» من دار Assouline.', 'كتاب لطاولة القهوة']] },
    look: { img: 't-gifts', w: 800, h: 800, pos: '50% 60%', alt: 'شمعة وفوّاحة من صندوق مراكش', t: 'صندوق هدايا مراكش', items: [['6272', 1]], cta: 'اطلب الصندوق' },
    stats: [['1–3', 'أيام لتوصيل القطع المتوفرة داخل الرياض'], ['2', 'معرضان في الرياض: حطين وصحارى مول'], ['4', 'دفعات مع تابي للطلبات حتى 5,000 ر.س'], ['7', 'أيام للاستبدال، عدا العطور والشموع']],
    why: { img: '1851-2', h: ['تعرف ما ستدفعه', 'قبل أن تطلب.'], p: 'السعر مكتوب تحت كل قطعة، ونرسل لك الإجمالي مع التوصيل لتوافق عليه.' },
    ship: ['نوصل إلى مدن المملكة', 'داخل الرياض خلال 1 إلى 3 أيام، وبقية المدن خلال 1 إلى 4 أيام عمل للقطع المتوفرة.'],
    back: ['استبدال خلال 7 أيام', 'بحالتها الأصلية وتغليفها. العطور والشموع لا تُسترجع بعد استلامها.'],
    steps: [['اختر القطعة', 'اضغط الزر الذي تحتها واكتب اسمك، ويفتح لك واتساب برسالة جاهزة.'], ['نؤكد لك التوفّر', 'نراجع المخزون، ونجيب عن أسئلتك في الرائحة أو اللون أو الحجم.'], ['توافق على الإجمالي', 'نرسل لك السعر النهائي مع التوصيل وطريقة الدفع والموعد.'], ['تصلك إلى الباب', 'داخل الرياض خلال 1 إلى 3 أيام للقطع المتوفرة.']],
    brands: ['Baobab', 'Giobagnara', 'Assouline'], reviews: ['Atheer Almousa', 'Maha Sa', 'أمل عبدالله', 'munira', 'Aroob', 'Hessa HM'],
    end: ['خطوتك الأولى', 'رسالة على واتساب.'],
    faq: [['هل القطع جاهزة للإهداء؟', 'صناديق Baobab تأتي في علبتها الأصلية. إن أردت بطاقة أو تغليفًا، فاذكر ذلك في رسالتك ونخبرك بالمتاح.'], ['هل يمكنني شمّ الرائحة قبل الشراء؟', 'نعم، في معرضنا بحي حطين أو صحارى مول. راسلنا قبل الزيارة لنتأكد أن الرائحة التي تريدها موجودة.']]
  },
  outdoor: {
    code: 'OUT', title: 'الجلسات الخارجية | La Maison Dorée', desc: 'جلسات للحوش والسطح والشرفة، ترسل مساحتك على واتساب ونرشّح لك ما يناسبها.',
    h1: ['جلسات خارجية', 'تناسب مساحة حوشك'],
    lead: () => 'كنب وكراسي وطاولات من Indian Ocean، للحوش والسطح والشرفة. أرسل لنا المساحة على واتساب، ونرشّح لك القطع التي تناسبها بمقاساتها وأسعارها.',
    cta: 'أرسل مساحتك عبر واتساب', hello: 'السلام عليكم، أرغب في جلسة خارجية، وأودّ معرفة ما يناسب مساحتي.',
    form: { t: 'أخبرنا عن مساحتك', say: 'السلام عليكم، أبحث عن جلسة خارجية.', fields: [NAME, { id: 'place', label: 'أين ستضع الجلسة؟', pick: ['حوش', 'سطح', 'شرفة', 'استراحة'] }, AREA, CITY] },
    head: ['قطع الجلسة', 'اختر قطعة', 'أو كوّن جلستك', 'المقاس والسعر تحت كل قطعة، والزر يجهّز لك رسالة باسمها.'],
    pieces: ['92', '114', '128', '111', '1509', '1500', '129', '1563'],
    list: { eye: 'حسب المكان', h: ['أين ستكون', 'جلستك؟'], p: 'لكل مكان قطع تناسب مساحته. اختر مكانك ونكمل معك التفاصيل.', items: [
      ['home', 'الحوش', 'كنبة ثلاثية بعرض 220 سم، وكرسيان، وطاولة قهوة بينها.', 'جلسة للحوش'],
      ['grid', 'السطح', 'كنبة Pimlico Club بمقعدين وعرض 151 سم، لركن يطلّ على الخارج.', 'جلسة للسطح'],
      ['couch', 'الشرفة', 'كرسي واحد وطاولة جانبية 50 × 50 سم، لقهوة العصر.', 'جلسة للشرفة'],
      ['store', 'العشاء في الخارج', 'طاولة طعام قطرها 150 سم بسطح زجاجي وأرجل من خشب الساج.', 'طاولة طعام خارجية']] },
    look: { img: 's-set', w: 1800, h: 1018, pos: '36% 50%', alt: 'جلسة Marina الخارجية، صورة تصوّرية', t: 'كنبة وكرسيان وطاولة', items: SET, cta: 'اطلب الجلسة كاملة' },
    stats: [['0', 'ر.س لتوصيل الأثاث داخل الرياض'], ['1–3', 'أيام لوصول القطع المتوفرة داخل الرياض'], ['2', 'معرضان في الرياض: حطين وصحارى مول'], ['7', 'أيام للاستبدال بحالتها الأصلية']],
    why: { img: '111-b', h: ['تعرف مقاسها', 'قبل أن تطلبها.'], p: 'المقاس مكتوب تحت كل قطعة، ونراجعه معك على مساحتك قبل تأكيد الطلب.' },
    ship: ['توصيل مجاني داخل الرياض', 'لبقية مدن المملكة نرسل لك تكلفة التوصيل لتوافق عليها قبل الشحن.'],
    back: ['خامات للجلوس في الخارج', 'الحبل المنسوج في مجموعتي Marina و Pimlico Club مقاوم للأشعة والعوامل الجوية.'],
    steps: [['أرسل مساحتك', 'اكتب المقاس التقريبي ونوع المكان، وصورة له إن أمكن.'], ['نرشّح لك القطع', 'نقترح ما يناسب المساحة، مع المقاس والسعر لكل قطعة.'], ['توافق على الإجمالي', 'نرسل لك السعر النهائي وطريقة الدفع وموعد التوصيل.'], ['تصلك الجلسة', 'داخل الرياض خلال 1 إلى 3 أيام للقطع المتوفرة.']],
    brands: null, reviews: ['Bee blogg', 'alanood', 'Maha Sa', 'Hessa HM', 'أمل عبدالله', 'Awad Majeed'],
    end: ['جلستك تبدأ', 'برسالة فيها مساحتك.'],
    faq: [['لا أعرف المقاس بالضبط، ماذا أرسل؟', 'أرسل صورة للمكان وتقديرًا للطول والعرض، ونراجع معك المقاس قبل تأكيد الطلب.'], ['هل يمكنني شراء قطعة واحدة من الجلسة؟', 'نعم، كل قطعة لها سعرها وتُطلب وحدها.'], ['هل تتحمّل القطع الشمس؟', 'الحبل المنسوج في مجموعتي Marina و Pimlico Club مقاوم للأشعة والعوامل الجوية. اسألنا عن بقية القطع ونوضح لك خامة كل واحدة.']]
  },
  home: {
    code: 'HOME', title: 'أثاث المجلس والصالة | La Maison Dorée', desc: 'كنب وكراسي وطاولات للمجلس والصالة وغرفة الطعام، تطلبها عبر واتساب.',
    h1: ['أثاث فاخر', 'لمجلسك وصالتك'],
    lead: () => 'كنب وكراسي وطاولات طعام من دور عالمية. أخبرنا بالغرفة ومساحتها على واتساب، ونرشّح لك القطع التي تناسبها بمقاساتها وأسعارها.',
    cta: 'اختر أثاثك عبر واتساب', hello: 'السلام عليكم، أرغب في أثاث لبيتي، وأحتاج مساعدة في الاختيار.',
    form: { t: 'أخبرنا عن غرفتك', say: 'السلام عليكم، أبحث عن أثاث لبيتي.', fields: [NAME, { id: 'room', label: 'أي غرفة تجهّز؟', pick: ['المجلس', 'الصالة', 'غرفة الطعام', 'البيت كله'] }, AREA, CITY] },
    head: ['قطع مختارة', 'ابدأ بالقطعة', 'التي تجمع الغرفة', 'المقاس والسعر تحت كل قطعة، والزر يجهّز لك رسالة باسمها.'],
    pieces: ['6723', '6671', '6694', '6656', '2749', '6722', '4549', '6713'],
    list: { eye: 'حسب الغرفة', h: ['أي غرفة', 'تجهّز الآن؟'], p: 'اختر الغرفة، ونكمل معك المقاس واللون على واتساب.', items: [
      ['couch', 'المجلس', 'كنب ثلاثي وكنب زاوية، بعرض يبدأ من 214 سم.', 'أثاث للمجلس'],
      ['heartd', 'ركن القراءة', 'كرسي استرخاء واحد وطاولة جانبية، لزاوية هادئة.', 'كرسي وطاولة لركن القراءة'],
      ['grid', 'غرفة الطعام', 'طاولات بطول 180 و200 سم، وكراسي تكمّلها.', 'طاولة وكراسي طعام'],
      ['home', 'مدخل البيت', 'كونسول من الروطان أو السيراميك، ومرآة فوقه.', 'كونسول ومرآة للمدخل']] },
    look: { img: 'look-velvet', w: 1000, h: 883, pos: '50% 70%', alt: 'ركن الكراميل، صورة تصوّرية', t: 'الركن كما في الصورة', items: VELVET, cta: 'اطلب الركن كاملًا' },
    stats: [['0', 'ر.س لتوصيل الأثاث داخل الرياض'], ['1–3', 'أيام لوصول القطع المتوفرة داخل الرياض'], ['2', 'معرضان في الرياض: حطين وصحارى مول'], ['7', 'أيام للاستبدال بحالتها الأصلية']],
    why: { img: '6671-2', h: ['تراها وتلمسها', 'قبل أن تشتريها.'], p: 'راسلنا قبل زيارة المعرض، لنتأكد أن القطعة التي اخترتها معروضة.' },
    ship: ['توصيل مجاني داخل الرياض', 'لبقية مدن المملكة نرسل لك تكلفة التوصيل لتوافق عليها قبل الشحن.'],
    back: ['استبدال خلال 7 أيام', 'بحالتها الأصلية وتغليفها.'],
    steps: [['أخبرنا عن الغرفة', 'اكتب نوعها ومساحتها التقريبية، وصورة لها إن أمكن.'], ['نرشّح لك القطع', 'نقترح ما يناسب المساحة، مع المقاس والسعر لكل قطعة.'], ['توافق على الإجمالي', 'نرسل لك السعر النهائي وطريقة الدفع وموعد التوصيل.'], ['يصلك أثاثك', 'داخل الرياض خلال 1 إلى 3 أيام للقطع المتوفرة.']],
    brands: ['Casa Magna', 'Zuiver', 'Bizzotto', 'Richmond', 'Laskasas', 'Abhika'], reviews: ['Hessa HM', 'Maha Sa', 'أمل عبدالله', 'Awad Majeed', 'Aroob', 'munira'],
    end: ['غرفتك تبدأ', 'برسالة على واتساب.'],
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
const mark = t => `<em>${t}</em>`;
const stars = `<span class="str" aria-hidden="true">${icon('star').repeat(5)}</span>`;
const eye = t => `<p class="eye">${t}</p>`;

/* real screenshots of customers' chats: put them in src/lp/shots as best-1.webp, outdoor-1.webp, home-1.webp or all-1.webp (every page).
   Ask the customer first and cover the name and number. With no files, the row does not show */
const SHOTDIR = path.join(ROOT, 'src/lp/shots'), SHOTS = fs.existsSync(SHOTDIR) ? fs.readdirSync(SHOTDIR).filter(f => /\.(webp|png|jpe?g)$/i.test(f)).sort() : [];

/* one page */
function page(slug, P) {
  /* every link opens WhatsApp with its own words; `ref` tells the team which page it came from, and the script adds the ad's name to it */
  const say = t => `${t}\nرمز الصفحة: ${P.code}`, href = t => `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(say(t))}`;
  const wa = (label, text, cls = '', at = '', ids = [], what = '', sum = total(ids.map(i => [i, 1]))) => `<a class="btn ${cls}" href="${esc(href(text))}" data-wa="${at}"${/header|faq/.test(at) ? '' : ' data-ask'}${what ? ` data-what="${esc(what)}"` : ''}${ids.length ? ` data-ids="${ids.join(',')}" data-value="${sum / 100}"` : ''}>${icon('wa')}<span>${label}</span></a>`;
  const L = { ...P.look, items: P.look.items.filter(([id]) => here(id)) }, whole = L.items.length === P.look.items.length;
  const pieces = P.pieces.filter(here).map(id => VAR[id]);
  const card = v => { const n = v.p.name[0], more = v.p.variants.filter(x => here(x.id)).length - 1, sz = v.size ? SIZES[v.size][0] : '';
    return `<li class="card rise"><div class="ph">${pic(GAL[v.id][0][0], n, 1000, 1000)}${pre(v.id) ? '<i>طلب مسبق</i>' : ''}</div><div class="cb"><p class="br" lang="en" dir="ltr">${esc(v.p.brand)}</p><h3>${lat(esc(n))}</h3><p class="ab">${about(v)}</p>${more > 0 ? `<p class="mr">ومنها ${more === 1 ? 'خيار آخر' : more === 2 ? 'خياران آخران' : `${more} خيارات أخرى`}</p>` : ''}<p class="pr"><b><bdi>${num(price(v.id))}</bdi></b> ر.س</p>${wa('اطلبها', `السلام عليكم، أرغب في طلب هذه القطعة:\n${n}${sz && !n.includes(sz) ? `، ${sz}` : ''}${v.color && v.color !== 'multi' && v.p.kind !== 'giftbox' ? `، ${COLORS[v.color][0]}` : ''} (${v.p.brand})\nالسعر: ${num(price(v.id))} ر.س\nرقم القطعة: ${v.id}`, 'full', 'piece', [v.id], n)}</div></li>`; };
  const field = (f, k) => { const id = `${k}-${f.id}`;
    return f.pick ? `<fieldset><legend>${f.label}</legend><div class="pk">${f.pick.map((o, i) => `<label><input type="radio" name="${f.id}" value="${esc(o + (f.unit || ''))}"><span>${o}</span></label>`).join('')}</div></fieldset>`
      : `<p class="fd"><label for="${id}">${f.label}${f.need ? '' : ' <small>(اختياري)</small>'}</label><input id="${id}" name="${f.id}" placeholder="${f.hint}" autocomplete="${f.auto || 'off'}" maxlength="80"${f.need ? ` required aria-describedby="${id}-e" data-need="${f.need}"` : ''}>${f.need ? `<span class="er" id="${id}-e" hidden></span>` : ''}</p>`; };
  const form = (k, top = '', end = '') => `<form class="fm" data-form="${k}" data-say="${esc(P.form.say)}" novalidate><h2>${P.form.t}</h2>${top}${P.form.fields.map(f => field(f, k).replace('<fieldset', `<fieldset data-l="${f.label}"`).replace('<input id', `<input data-l="${f.label}" id`)).join('')}${end}<button class="btn full">${icon('wa')}<span>أرسل عبر واتساب</span></button><p class="lk">${icon('lock')}<span>يفتح واتساب برسالة جاهزة تراجعها قبل الإرسال. لا نحفظ ما تكتبه هنا.</span></p></form>`;
  const from = num(Math.min(...pieces.map(v => price(v.id))));
  const reviews = P.reviews.map(n => GOOGLE.find(g => g.n === n));
  const shots = SHOTS.filter(f => f.startsWith(`${slug}-`) || f.startsWith('all-'));
  const why = [['سعر واضح من البداية', 'كل سعر تراه هنا شامل ضريبة القيمة المضافة.'], ['معرضان في الرياض', `${PLACE.address.split('،')[0]}، و${MALL.name}. راسلنا قبل الزيارة.`], P.ship, P.back];
  used.add(`hero-${slug}`); used.add(`hero-${slug}-m`);

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${P.title}</title><meta name="description" content="${P.desc}"><meta name="robots" content="noindex"><meta name="theme-color" content="#ffffff">
<meta property="og:title" content="${P.title}"><meta property="og:description" content="${P.desc}"><link rel="icon" href="../files/icon.svg" type="image/svg+xml">
${['400', '700'].map(w => `<link rel="preload" href="../files/plex-arabic-${w}.woff2" as="font" type="font/woff2" crossorigin>`).join('')}
<link rel="preload" as="image" href="../files/hero-${slug}.webp" media="(min-width:901px)"><link rel="preload" as="image" href="../files/hero-${slug}-m.webp" media="(max-width:900px)">
<link rel="stylesheet" href="../files/lp.css"><script>document.documentElement.classList.add('js')</script></head>
<body data-code="${P.code}" class="p-${slug}"><a class="skip" href="#main">انتقل إلى المحتوى</a>
<header class="hd"><div class="w"><a href="#top" aria-label="La Maison Dorée، أعلى الصفحة">${logo}</a><nav aria-label="أقسام الصفحة"><a href="#pieces">القطع</a><a href="#why">لماذا نحن؟</a><a href="#steps">خطوات الطلب</a><a href="#faq">الأسئلة الشائعة</a></nav>${wa('واتساب', P.hello, 'sm', 'header')}</div></header>
<main id="main">
<section class="hero" id="top"><picture><source media="(max-width:900px)" srcset="../files/hero-${slug}-m.webp"><img src="../files/hero-${slug}.webp" alt="" width="2130" height="1040" fetchpriority="high"></picture>
<div class="w"><div class="hx"><h1>${P.h1[0]} <span>${P.h1[1]}</span></h1><p>${lat(P.lead(from))}</p>${wa(P.cta, P.hello, 'big', 'hero')}</div>${form('a')}</div></section>

<section class="sc tint" id="pieces"><div class="w"><header class="sh c rise">${eye(P.head[0])}<h2>${P.head[1]} ${mark(P.head[2])}</h2><p>${P.head[3]}</p></header><ul class="cards">${pieces.map(card).join('\n')}</ul></div></section>

<section class="sc"><div class="w ess"><div class="ess-t"><header class="sh rise">${eye(P.list.eye)}<h2>${P.list.h[0]} ${mark(P.list.h[1])}</h2><p>${P.list.p}</p></header>
<ul class="ls">${P.list.items.map(([i, t, x, ask], n) => `<li class="rise"><a href="${esc(href(`السلام عليكم، أبحث عن ${ask}، وأحتاج ترشيحكم.`))}" data-wa="list" data-ask data-what="${esc(ask)}"><b>0${n + 1}</b><i>${icon(i)}</i><span><strong>${t}</strong>${lat(x)}</span>${icon('prev')}</a></li>`).join('')}</ul></div>
<figure class="lkp rise">${pic(L.img, L.alt, L.w, L.h, `loading="lazy" style="object-position:${L.pos}"`)}<figcaption><span><small>${L.t}</small>${whole ? `<b><bdi>${num(total(L.items))}</bdi> ر.س</b>` : ''}</span>${wa(L.cta, `السلام عليكم، أرغب في طلب ${L.items.length > 1 ? 'هذه القطع معًا' : 'هذه القطعة'}:\n${L.items.map(([id, q]) => `${q > 1 ? `${q} × ` : ''}${VAR[id].p.name[0]} (رقم ${id})`).join('\n')}${whole ? `\nالإجمالي: ${num(total(L.items))} ر.س` : ''}`, 'sm', 'look', L.items.map(([id]) => id), L.t, total(L.items))}</figcaption></figure></div></section>

<section class="sc navy cor stats"><div class="w"><div class="big rise">${eye('بالأرقام')}<h2>زوّار معرضنا ${mark('قيّمونا')}</h2><p class="n"><span data-n="${PLACE.rating}">${PLACE.rating}</span><small>من 5</small></p><a href="${PLACE.url}">من ${PLACE.count} تقييمًا على Google</a></div><dl class="rise">${P.stats.map(([n, t]) => `<div><dt>${t}</dt><dd><bdi dir="ltr">${n}</bdi></dd></div>`).join('')}</dl></div><div class="mid">${wa(P.cta, P.hello, 'gold', 'stats')}</div></section>

<section class="sc" id="why"><div class="w"><header class="sh two rise"><div>${eye('لماذا La Maison Dorée؟')}<h2>كل شيء واضح ${mark('قبل الطلب')}</h2></div><p>نؤكد لك التوفّر والسعر والموعد على واتساب أولًا، وبعدها تقرر.</p></header>
<div class="why"><div class="wm rise"><div><h3>${P.why.h[0]}<br><span>${P.why.h[1]}</span></h3><p>${P.why.p}</p></div>${pic(P.why.img, '', 736, 900)}</div>${why.map(([t, x], i) => `<div class="wc rise"><b>0${i + 1}</b><h3>${t}</h3><p>${lat(x)}</p></div>`).join('')}</div></div></section>

<section class="sc navy steps" id="steps">${logo}<div class="w"><header class="sh c rise">${eye('خطوات الطلب')}<h2>كيف ${mark('تطلب؟')}</h2><p>أربع خطوات، كلها في محادثة واحدة.</p></header><ol>${P.steps.map(([t, x], i) => `<li><i>0${i + 1}</i><div><small>الخطوة 0${i + 1}</small><h3>${t}</h3><p>${x}</p></div></li>`).join('')}</ol><div class="mid">${wa('ابدأ طلبك', P.hello, 'gold', 'steps')}</div></div></section>
${P.brands ? `
<section class="brs"><div class="w"><p>من الدور التي نقدّمها</p><ul>${P.brands.map(b => `<li lang="en" dir="ltr">${esc(b)}</li>`).join('')}</ul></div></section>` : ''}
<section class="sc tint" id="reviews"><div class="w"><header class="sh two rise"><div>${eye('تقييمات Google')}<h2>ماذا يقول ${mark('زوّارنا؟')}</h2></div><a class="gr" href="${PLACE.url}"><b>${PLACE.rating}</b><span>${PLACE.count} تقييمًا على Google<small>عرض جميع التقييمات</small></span></a></header>
<ul class="rv" tabindex="0" aria-label="تقييمات من Google">${reviews.map((g, i) => `<li class="sho rise"><p class="top"><b>${PLACE.name}</b><span>تقييمات Google</span></p><p class="who"><i class="c${i % 4}" aria-hidden="true">${esc(g.n[0].toUpperCase())}</i><b><bdi>${esc(g.n)}</bdi></b></p><p class="st">${stars}<span class="vh">5 من 5</span><small>${g.w}</small></p><q${g.en ? ' lang="en" dir="ltr" class="en"' : ''}>${esc(g.t)}</q><a href="${g.u}" aria-label="تقييم ${esc(g.n)} على Google">اقرأه على Google</a></li>`).join('')}</ul>${shots.length ? `<h3 class="sht">من محادثات عملائنا</h3><ul class="rv im" tabindex="0" aria-label="صور محادثات العملاء">${shots.map(f => `<li class="rise"><img src="../files/${f}" alt="صورة محادثة مع أحد العملاء" loading="lazy" decoding="async"></li>`).join('')}</ul>` : ''}</div></section>

<section class="sc" id="contact"><div class="w fin"><div class="rise">${eye('ابدأ طلبك')}<h2>${P.end[0]}<br><span>${P.end[1]}</span></h2><p>أرسل لنا ما تبحث عنه، ونراجعه ونردّ عليك بالقطع المناسبة وأسعارها.</p>${wa('تواصل معنا عبر واتساب', P.hello, 'big', 'final')}<ul class="ad"><li>${icon('pin')}<a href="${PLACE.url}">معرض حطين، الرياض</a></li><li>${icon('pin')}<a href="${MALL.url}">${MALL.name}</a></li><li>${icon('phone')}<a href="tel:${cfg.phone.replace(/ /g, '')}"><bdi dir="ltr">${cfg.phone}</bdi></a></li></ul></div>${form('b')}</div></section>

<section class="sc tint" id="faq"><div class="w qa"><div><header class="sh rise">${eye('قبل أن تطلب')}<h2>الأسئلة ${mark('الشائعة')}</h2></header><aside class="cor"><h3>لم تجد إجابتك؟</h3><p>اسألنا مباشرة عن أي قطعة أو مقاس.</p>${wa('اسألنا عبر واتساب', 'السلام عليكم، لدي سؤال قبل الطلب.', 'gold', 'faq')}</aside></div>
<div class="fq">${[...P.faq, ...FAQ].map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}${icon('plus')}</summary><p>${lat(a)}</p></details>`).join('')}</div></div></section>
</main>
<footer class="ft"><div class="w">${logo}<p>أثاث فاخر وإكسسوارات منزلية وتصميم داخلي، من الرياض.</p><nav aria-label="تواصل"><a href="https://www.instagram.com/lamaisondoree.sa/">انستجرام</a><a href="https://www.tiktok.com/@lamaisondoree.sa">تيك توك</a><a href="https://www.snapchat.com/add/lamaisondoree">سناب شات</a><a href="mailto:${cfg.email}">${cfg.email}</a></nav><small>الأسعار شاملة ضريبة القيمة المضافة. صور الغرف والجلسات تصوّرية، والقطع فيها بصورها الحقيقية.</small></div></footer>
<div class="bar" id="bar">${wa(P.cta, P.hello, 'full', 'bar')}</div>
<a class="flo" href="${esc(href(P.hello))}" data-wa="float" aria-label="تواصل معنا عبر واتساب">${icon('wa')}</a>
<dialog class="ask" id="ask" aria-labelledby="ask-t"><button class="x" type="button" aria-label="إغلاق">${icon('plus')}</button>${form('s', '<div class="it" hidden><img alt="" width="64" height="64"><p><b></b><span></span></p></div>', '<div class="pv"><small>رسالتك الجاهزة</small><p></p></div>').replace('<h2>', '<h2 id="ask-t">')}</dialog>
<script src="../files/lp.js" defer></script></body></html>`;
}

/* ---------- write ---------- */
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });
for (const [slug, P] of Object.entries(PAGES)) {
  const gone = P.pieces.filter(id => !here(id)); if (gone.length) console.log(`${slug}: left out, not in stock: ${gone.join(', ')}`);
  fs.mkdirSync(path.join(OUT, slug)); fs.writeFileSync(path.join(OUT, slug, 'index.html'), page(slug, P).replace(/[ \t]+$/gm, ''));
}
const put = (from, to = path.basename(from)) => fs.copyFileSync(path.join(ROOT, from), path.join(OUT, 'files', to));
for (const k of used) put(k.startsWith('hero-') ? `src/lp/img/${k}.webp` : `shop/img/${k}.webp`);
for (const w of [400, 500, 600, 700]) for (const s of ['arabic', 'latin']) put(`shop/fonts/plex-${s}-${w}.woff2`);
for (const f of SHOTS) put(`src/lp/shots/${f}`);
put('shop/fonts/nilland-400.woff2'); put('shop/fonts/PLEX-LICENSE.txt'); put('src/shop/icon.svg');
/* the font faces are the shop's own, so they are read from its stylesheet */
const faces = fs.readFileSync(path.join(ROOT, 'src/shop/theme.css'), 'utf8').match(/@font-face\{[^}]*\}/g).filter(f => /plex-\w+-[4-7]00|nilland-400/.test(f)).join('\n').replace(/url\(fonts\//g, 'url(');
fs.writeFileSync(path.join(OUT, 'files/lp.css'), faces + '\n' + fs.readFileSync(path.join(ROOT, 'src/lp/lp.css'), 'utf8'));
fs.writeFileSync(path.join(OUT, 'files/lp.js'), fs.readFileSync(path.join(ROOT, 'src/lp/lp.js'), 'utf8').replace('__PIXEL__', cfg.pixels.meta || ''));
console.log(`lp/: ${Object.keys(PAGES).join(', ')}`);
