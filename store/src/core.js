/* Data access, state, money, delivery, badges, search and tracking. No markup here. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- state ---------- */
const KEY = 'lmd-store-v1';
const S = { lang: 'ar', cart: [], wish: [], cmp: [], recent: [], city: 'riyadh', wrap: false, card: '', orders: [], form: {}, voted: [] };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* private mode: keep defaults */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable */ } };

/* ---------- language ---------- */
const L = (ar, en) => S.lang === 'ar' ? ar : en;
const T = pair => Array.isArray(pair) ? pair[S.lang === 'ar' ? 0 : 1] : (pair ?? '');
const comma = () => L('، ', ', ');
const pending = () => `<span class="pending">${T(CONFIG.pending)}</span>`;
const num = (n, d = 0) => new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const money = h => { const s = num(h / 100, h % 100 ? 2 : 0); return `<bdi class="money">${L(`${s} ر.س`, `SAR ${s}`)}</bdi>`; };
const moneyText = h => money(h).replace(/<[^>]+>/g, '');
/* Arabic counts: 1, 2, 3 to 10, 11 and above take different forms. */
const count = (n, one, two, few, many, en1, en2) => L(n === 1 ? one : n === 2 ? two : `${num(n)} ${n % 100 >= 3 && n % 100 <= 10 ? few : many}`, `${num(n)} ${n === 1 ? en1 : en2}`);
const nReviews = n => count(n, 'تقييم واحد', 'تقييمان', 'تقييمات', 'تقييمًا', 'review', 'reviews');
const nItems = n => count(n, 'قطعة واحدة', 'قطعتان', 'قطع', 'قطعة', 'piece', 'pieces');
const dateText = iso => new Intl.DateTimeFormat(L('ar-SA-u-ca-gregory-nu-latn', 'en-GB'), { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(iso + 'T12:00:00'));

/* ---------- catalogue ---------- */
const TODAY = Date.now(), PRODUCTS = DATA.products, BY = {}, V = {};
for (const p of PRODUCTS) {
  BY[p.id] = p;
  const demo = CONFIG.demo && DEMO_PRODUCTS[p.id];
  if (demo) { p.demo = Object.keys(demo); if (demo.compareAt) p.compareAt = demo.compareAt; if (demo.exclusive) p.exclusive = true; if (demo.addedDaysAgo) p.addedAt = TODAY - demo.addedDaysAgo * 864e5; }
  for (const v of p.variants) {
    v.p = p; V[v.id] = v; v.live = { stock: v.stock };
    const d = CONFIG.demo && DEMO_VARIANTS[v.id];
    if (d) { Object.assign(v, d); v.demoStock = true; }
  }
}
const REVIEWS = CONFIG.demo ? buildDemoReviews(PRODUCTS, TODAY) : REAL_REVIEWS;
const reviewsOf = id => REVIEWS[id] || [];
/* The only place a rating is computed, so card, product page and lists always agree. */
const RATE = {};
const rating = id => RATE[id] ??= (() => { const r = reviewsOf(id); return r.length ? { n: r.length, avg: Math.round(r.reduce((a, x) => a + x.stars, 0) / r.length * 10) / 10 } : { n: 0, avg: 0 }; })();

const isFurniture = p => FURNITURE.includes(p.kind);
const isPre = v => !!v.pre;
const soldOut = p => p.variants.every(v => v.stock < 1);
const colourName = v => v.color ? T(DATA.colors[v.color]) : '';
const sizeName = v => v.size ? T(DATA.sizes[v.size]) : '';
const variantName = v => [colourName(v), sizeName(v)].filter(Boolean).join(L('، ', ', '));
const wasPrice = v => v.p.compareAt && v.p.compareAt > v.price ? v.p.compareAt : 0;
const instalment = h => CONFIG.instalments.enabled && h <= CONFIG.instalments.maxAmount ? Math.ceil(h / CONFIG.instalments.parts) : 0;

/* ---------- badges ---------- */
const BADGES = {
  soldOut: (p, v) => (v ? v.stock < 1 : soldOut(p)) && [L('نفد من المخزون', 'Sold out'), 'plain', p.variants.some(x => x.demoStock)],
  discount: (p, v) => { v = v || p.variants[0]; const w = wasPrice(v); return w && [L(`خصم ${Math.round((1 - v.price / w) * 100)}%`, `${Math.round((1 - v.price / w) * 100)}% off`), 'sale', p.demo?.includes('compareAt')]; },
  lowStock: (p, v) => { v = v || (p.variants.length === 1 && p.variants[0]); return v && v.stockConfirmed && v.stock > 0 && v.stock <= CONFIG.badges.lowStockMax && [v.stock === 1 ? L('بقيت قطعة', 'Only 1 left') : v.stock === 2 ? L('بقيت قطعتان', 'Only 2 left') : L(`بقي ${v.stock} قطع`, `Only ${v.stock} left`), 'navy', v.demoStock]; },
  bestSeller: p => p.salesRank && p.salesRank <= CONFIG.badges.bestSellerTop && [L('الأكثر مبيعًا', 'Best seller'), 'navy'],
  topRated: p => { const r = rating(p.id); return r.n >= CONFIG.badges.topRatedMinCount && r.avg >= CONFIG.badges.topRatedMin && [L('الأعلى تقييمًا', 'Top rated'), 'plain', CONFIG.demo]; },
  isNew: p => p.addedAt && TODAY - p.addedAt <= CONFIG.badges.newDays * 864e5 && [L('وصل حديثًا', 'New in'), 'plain', p.demo?.includes('addedDaysAgo')],
  exclusive: p => p.exclusive && [L('إصدار محدود', 'Limited edition'), 'navy', p.demo?.includes('exclusive')]
};
function badges(p, v, max) {
  const out = [];
  for (const k of CONFIG.badges.order) { const b = BADGES[k](p, v); if (b) out.push(b); if (out.length === max) break; }
  return out;
}

/* ---------- cart and delivery ---------- */
const lines = () => S.cart.map(l => ({ ...l, v: V[l.id] })).filter(l => l.v);
const cartCount = () => S.cart.reduce((a, l) => a + l.q, 0);
const subtotal = (ls = lines()) => ls.reduce((a, l) => a + l.v.price * l.q, 0);
function delivery(ls = lines(), city = S.city, pickup = false) {
  const furniture = ls.some(l => isFurniture(l.v.p)), small = ls.some(l => !isFurniture(l.v.p)), sum = subtotal(ls);
  if (pickup || !ls.length) return { fee: 0, quote: false };
  return { fee: small && sum < CONFIG.delivery.freeOver ? CONFIG.delivery.fee : 0, quote: furniture && city !== 'riyadh', toFree: small ? Math.max(0, CONFIG.delivery.freeOver - sum) : 0 };
}
function totals(pickup = false) {
  const ls = lines(), sub = subtotal(ls), d = delivery(ls, S.city, pickup);
  const later = ls.filter(l => isPre(l.v)).reduce((a, l) => a + Math.round(l.v.price * l.q * (1 - CONFIG.preorder.depositShare)), 0);
  return { ls, sub, ...d, total: sub + d.fee, later, now: sub + d.fee - later, vat: Math.round(sub - sub / (1 + CONFIG.vatRate)) };
}
function deliveryText(p, v, city) {
  if (isPre(v)) return L('طلب مسبق، يصل خلال 4 إلى 7 أشهر', 'Pre-order, arrives in 4 to 7 months');
  if (city === 'riyadh') return isFurniture(p) ? L('توصيل مجاني خلال 1 إلى 3 أيام', 'Free delivery in 1 to 3 days') : L('توصيل خلال 1 إلى 3 أيام', 'Delivery in 1 to 3 days');
  return isFurniture(p) ? L('نرسل لك عرض سعر للتوصيل، ولا نشحن قبل موافقتك', 'We send you a delivery quote and ship only once you approve it') : L('مع DHL خلال 1 إلى 4 أيام عمل', 'By DHL in 1 to 4 working days');
}
function deliveryCost(p, v, city) {
  if (isFurniture(p)) return city === 'riyadh' ? L('مجاني', 'Free') : L('حسب عرض السعر', 'By quote');
  return v.price >= CONFIG.delivery.freeOver ? L('مجاني', 'Free') : L(`${moneyText(CONFIG.delivery.fee)}، ومجاني للطلبات من ${moneyText(CONFIG.delivery.freeOver)}`, `${moneyText(CONFIG.delivery.fee)}, free from ${moneyText(CONFIG.delivery.freeOver)}`);
}

/* ---------- search ---------- */
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, '').normalize('NFC')
  .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const SYN = { كنبه: 'كنب', كنبات: 'كنب', اريكه: 'كنب', ارايك: 'كنب', صوفا: 'كنب', صوفه: 'كنب', couch: 'sofa', settee: 'sofa', كراسي: 'كرسي', كرسيين: 'كرسي', طاولات: 'طاوله', ترابيزه: 'طاوله', سفره: 'طعام', شموع: 'شمعه', فواحات: 'فواحه', معطر: 'فواحه', مرايه: 'مراه', مرايا: 'مراه', اباجوره: 'مصباح', لمبه: 'مصباح', هديه: 'هدايا', هدايه: 'هدايا', gift: 'gifts', زهور: 'ورد', ورود: 'ورد', مزهريه: 'فازه', كتب: 'كتاب', باوباب: 'baobab', بوباب: 'baobab', باباب: 'baobab', كوت: 'cote', نوار: 'noire', اسولين: 'assouline', زويفر: 'zuiver', ابيكا: 'abhika', شانيل: 'chanel', رمادي: 'رمادي', بيبج: 'بيج' };
const word = w => { w = w.replace(/^(وال|بال|لل|ال)(?=.{3,})/, ''); return SYN[w] || w; };
const words = s => norm(s).split(' ').filter(Boolean).map(word);
function near(a, b) { // true when the two words differ by at most one edit
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, e = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; } else { if (e++) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } } }
  return e + (a.length - i) + (b.length - j) <= 1;
}
const SEARCH = PRODUCTS.map(p => ({ p, head: new Set(words(p.name.join(' ') + ' ' + p.brand)), all: new Set(words([p.name, p.brand, KINDS[p.kind], SECTIONS[p.section], p.material, p.scent, p.includes, (p.occ || []).map(o => OCCASIONS[o]), (p.rooms || []).map(r => ROOMS[r].slice(0, 2)), (p.mats || []).map(m => MATERIALS[m]), p.section === 'gifts' || (p.occ || []).length ? 'هدايا gifts' : '', p.variants.map(v => [v.sku, v.color && DATA.colors[v.color].slice(0, 2), v.color && COLOUR_FAMILIES[DATA.colors[v.color][3]].slice(0, 2)])].flat(4).filter(Boolean).join(' '))) }));
/* Number words ("three") are never treated as misspelt product words. */
function search(q) {
  const qs = words(q); if (!qs.length) return [];
  const hit = (set, w) => { if (set.has(w)) return 3; for (const x of set) if (w.length > 1 && x.startsWith(w)) return 2; if (w.length > 3) for (const x of set) if (!/^ثلاث/.test(x) && near(w, x)) return 1; return 0; };
  return SEARCH.map(({ p, head, all }) => { let s = 0; for (const w of qs) { const a = hit(all, w); if (!a) return null; s += a + hit(head, w) * 2; } return { p, s }; })
    .filter(Boolean).sort((a, b) => b.s - a.s || popularity(a.p) - popularity(b.p)).map(x => x.p);
}
/* Best-selling order: real sales rank first, then reviews, then catalogue order. */
const popularity = p => p.salesRank ? p.salesRank : 1000 - rating(p.id).n;

/* ---------- tracking (GA4 ecommerce shape; prices include VAT) ---------- */
window.dataLayer = window.dataLayer || [];
const item = (v, q = 1) => ({ item_id: v.id, item_name: v.p.name[1], item_brand: v.p.brand, item_category: v.p.section, item_variant: [v.color && DATA.colors[v.color][1], v.size && DATA.sizes[v.size][1]].filter(Boolean).join(', '), sku: v.sku, price: v.price / 100, quantity: q });
function track(event, list, extra = {}) {
  const value = Math.round(list.reduce((a, i) => a + i.price * i.quantity, 0) * 100) / 100;
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({ event, event_id: `${event}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, ecommerce: { currency: CONFIG.currency, value, items: list, ...extra } });
}
