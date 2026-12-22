import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const store = JSON.parse(read('src/data/store.json'));
const photos = new Set(JSON.parse(read('src/data/photos.json')));
const has = f => fs.existsSync(path.join(ROOT, f));

const HOVER = Object.fromEntries(('6269:1 6272:1 6273:1 6276:1 6413:1 6414:1 6438:1 6472:1 6504:1 6505:1 6514:1 6243:1 3736:1 4149:1 4484:2 6671:2 6683:1 6686:1 6694:2 6695:1 6706:1 6708:1 6718:1 6722:1 6784:1 6792:1 6798:1 2693:1 1357:2 1851:3 1847:2 1848:3 284:1 6656:1 6697:1 1732:2 2311:2 3463:1 6758:1').split(' ').map(x => x.split(':')));
export const slugify = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const facts = s => Object.fromEntries((s || '').split(';').filter(Boolean).map(kv => {
  const i = kv.indexOf('='), k = kv.slice(0, i), [ar, en] = kv.slice(i + 1).split('~');
  return [k, k === 'dims' ? ar.split('×') : { ar, en: en ?? ar }];
}));

const seen = new Set();
export const products = read('src/data/catalog.txt').split('\n').filter(l => l && !l.startsWith('#')).map((l, i) => {
  const [id, cs, brand, ar, en, price, color, f, flags] = l.split('|');
  const [cat, sub] = cs.split('/'), st = store[id] || {}, fl = new Set((flags || '').split(',').filter(Boolean));
  let slug = slugify(en); if (seen.has(slug)) slug += '-' + id; seen.add(slug);
  /* store photos live in static/img/p, the studio set (id-1, id-2 …) in static/img/g and always comes first */
  const old = fl.has('noimg') ? [] : [...Array(st.n || 0).keys()].map(k => `p/${id}-${k}`).filter(k => has(`static/img/${k}.webp`));
  if (has(`static/img/p/${id}-x.webp`)) old.splice(1, 0, `p/${id}-x`);
  const set = []; while (has(`static/img/g/${id}-${set.length + 1}.webp`)) set.push(`g/${id}-${set.length + 1}`);
  const hover = `p/${id}-${HOVER[id]}`, second = old.indexOf(hover) > 1 && !old[1].endsWith('-x') ? hover : null;
  const imgs = [...set, ...(second ? [old[0], second, ...old.slice(1).filter(k => k !== second)] : old)];
  return {
    id, cat, sub, brand: brand === 'LMD' ? '' : brand, name: { ar: ar.replace(/ — /g, '\u200f — '), en }, slug, sku: st.sku || '',
    price: Math.round(price ? +price : st.price), color, facts: facts(f), flags: fl, imgs,
    isPhoto: k => k.startsWith('g/') || k.endsWith('-x') || photos.has(k.slice(2)),
    out: !!st.stock && !['In Stock', 'Pre-Order'].includes(st.stock), pre: fl.has('pre') || st.stock === 'Pre-Order',
    wa: cat === 'furniture' || (cat === 'outdoor' && sub !== 'accents'), i,
  };
});
export const byId = Object.fromEntries(products.map(p => [p.id, p]));
// pieces still waiting for their photo come last
const rank = p => (!p.imgs.length ? 9 : p.flags.has('best') ? 0 : p.flags.has('hot') ? 1 : p.imgs.some(p.isPhoto) ? 2 : 3);
export const sorted = list => [...list].sort((a, b) => rank(a) - rank(b) || a.i - b.i);

const near = p => {                       // complements only, never a substitute
  const c = p.cat, s = p.sub, id = p.id;
  const M = {
    457: ['4096'], 1087: ['4096', '1851'], 1851: ['4096', '1087'], 1089: ['4096'], 'saudi-coffee': ['saudi-dates', '2214'], 'saudi-dates': ['saudi-coffee', '2214'],
    2214: ['saudi-coffee', 'saudi-dates'], 92: ['114', '128', '124'], 117: ['114', '115', '116'], 118: ['92', '114'], 127: ['92', '128'], 114: ['120', '92'], 125: ['126', '129'],
    124: ['92', '114'], 116: ['117', '114'], 6793: ['6786', '6799'], 'paris-box': ['3581', '284'], 3736: ['2372', '444'], 6505: ['6504'], 6504: ['6342'], 3345: ['6342'],
  };
  if (M[id]) return M[id];
  if (s === 'marina') return p.name.en.includes('Table') ? ['92', '114'] : ['114', '128'];
  if (s === 'pimlico') return p.name.en.includes('Table') ? ['97', '103'] : ['104', '97'];
  if (s === 'diffusers') return p.brand === 'Baobab' ? ['4096', '3215'] : ['6799'];
  if (s === 'refills') return ['457', '3215'].filter(x => x !== id);
  if (s === 'cote-noire') return ['6793', '6799', '6632'].filter(x => x !== id).slice(0, 2);
  const pick = (cat, sub, n) => sorted(products.filter(q => q.cat === cat && q.sub === sub && q.id !== id && !q.out)).filter((q, i, a) => q.color === p.color || a.length).slice((p.i * 3) % 4, (p.i * 3) % 4 + n).map(q => q.id);
  const T = { sofas: 'coffee-tables', armchairs: 'side-tables', 'coffee-tables': 'sofas', 'side-tables': 'armchairs', consoles: null, dining: 'dining', california: 'california', cove: 'cove' };
  if (c === 'furniture') return T[s] ? pick('furniture', T[s], 2) : ['1087', '6718'];
  if (c === 'outdoor') return s === 'accents' ? ['1563', '114'].filter(x => x !== id) : pick('outdoor', T[s] || 'accents', 2);
  if (s === 'candles') return p.brand === 'Côte Noire' ? ['6793', '6799'] : ['457', '4096'];
  if (s === 'gift-boxes') return ['6793', 'saudi-coffee'].filter(x => x !== id);
  if (s === 'books') return ['saudi-coffee', '6504'].filter(x => x !== id);
  if (c === 'gifts') return ['saudi-coffee', '6793'];
  return ['6504', '1087'];
};
products.forEach(p => { p.up = near(p).filter(x => byId[x]); });
/* the same piece in another colour or size */
const stem = p => p.name.en.split(/ — |, /)[0];
const HUE = /\b(in|soft|pale|light|dark|green|beige|sand|caramel|grey|navy|blue|turquoise|purple|ivory|olive|mustard|copper|burgundy|berry|black|white|brown|pink|gold|red)\b/gi;
const bare = p => p.name.en.replace(HUE, '').replace(/\s+/g, ' ').trim(), size = p => (p.facts.dims || []).join();
products.forEach(p => { p.sib = products.filter(q => q !== p && q.sub === p.sub && q.brand === p.brand && (stem(q) === stem(p) || (size(p) && size(q) === size(p) && bare(q) === bare(p)))); });

export const cats = [
  { key: 'furniture', ar: 'الأثاث', en: 'Furniture', card: 'c-furniture', wide: 1,
    sub: { ar: 'قطع تجمع الراحة والحضور لمجلسك وصالتك', en: 'Pieces with comfort and presence for your majlis and living room' },
    subs: [['sofas', 'الكنب', 'Sofas'], ['armchairs', 'الكراسي', 'Armchairs'], ['coffee-tables', 'طاولات القهوة', 'Coffee tables'], ['side-tables', 'الطاولات الجانبية', 'Side tables'], ['consoles', 'الكونسول', 'Consoles'], ['dining', 'غرف الطعام', 'Dining']] },
  { key: 'outdoor', ar: 'الجلسات الخارجية', en: 'Outdoor seating', card: 'c-outdoor', wide: 1,
    sub: { ar: 'مجموعات متكاملة صُممت لأمسيات الحوش والسطح', en: 'Complete collections designed for courtyard and rooftop evenings' },
    subs: [['marina', 'مجموعة Marina', 'Marina collection'], ['pimlico', 'مجموعة Pimlico Club', 'Pimlico Club collection'], ['california', 'مجموعة California', 'California collection'], ['cove', 'مجموعة Cove', 'Cove collection'], ['accents', 'وسائد وإكسسوارات', 'Cushions and accents']] },
  { key: 'decor', ar: 'الديكور والإضاءة', en: 'Decor and lighting', card: 'c-decor',
    sub: { ar: 'لمسات تمنح كلّ ركن شخصيته', en: 'Touches that give every corner its character' },
    subs: [['lighting', 'الإضاءة', 'Lighting'], ['mirrors', 'المرايا', 'Mirrors'], ['vases', 'المزهريات', 'Vases'], ['tableware', 'أدوات الضيافة', 'Tableware'], ['objects', 'قطع فنية', 'Objects']] },
  { key: 'fragrance', ar: 'العطور المنزلية', en: 'Home fragrance', card: 'c-fragrance',
    sub: { ar: 'عطر يستقبل ضيوفك من أول خطوة', en: 'A scent that welcomes your guests from the first step' },
    subs: [['diffusers', 'الفوّاحات', 'Diffusers'], ['candles', 'الشموع', 'Candles'], ['cote-noire', 'زهور Côte Noire المعطّرة', 'Côte Noire perfumed flowers'], ['refills', 'عبوات إعادة التعبئة', 'Refills']] },
  { key: 'gifts', ar: 'الهدايا', en: 'Gifts', card: 'c-gifts',
    sub: { ar: 'صناديق وكتب فاخرة تصل جاهزة للإهداء', en: 'Luxury boxes and books that arrive ready to give' },
    subs: [['gift-boxes', 'صناديق الهدايا', 'Gift boxes'], ['books', 'الكتب الفاخرة', 'Coffee-table books'], ['leather', 'جلديات', 'Leather pieces']] },
];
export const catOf = Object.fromEntries(cats.map(c => [c.key, c]));
export const colors = { white: ['أبيض', 'White', '#fff'], black: ['أسود', 'Black', '#1a1a1a'], beige: ['بيج', 'Beige', '#d9c7a8'], brown: ['بني', 'Brown', '#7b5236'], grey: ['رمادي', 'Grey', '#9a9a98'], blue: ['أزرق', 'Blue', '#2c4166'], green: ['أخضر', 'Green', '#4d6a54'], pink: ['وردي', 'Pink', '#e3b7b4'], gold: ['ذهبي', 'Gold', '#c5a262'], red: ['أحمر', 'Red', '#98302c'], multi: ['متعدد', 'Multicolour', 'conic-gradient(#c5a262,#2c4166,#e3b7b4,#4d6a54,#c5a262)'] };
