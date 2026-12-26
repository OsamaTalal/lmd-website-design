/* Store settings. Everything a non-developer may want to change lives here. */
const CONFIG = {
  /* THE ONE DEMO SWITCH. false removes every sample review, rating, discount and sample badge. */
  demo: true,

  /* Product badges. Only the first match in this order is shown on a card. */
  badges: {
    order: ['soldOut', 'discount', 'lowStock', 'bestSeller', 'topRated', 'isNew', 'exclusive'],
    maxOnCard: 1,
    maxOnProduct: 2,
    lowStockMax: 3,          // "only X left" at this quantity or less
    bestSellerTop: 10,       // rank inside its own section
    topRatedMin: 4.7,        // average
    topRatedMinCount: 10,    // number of reviews
    newDays: 30              // days since addedAt
  },

  /* Instalments (Tabby). The upper limit is a guess until the client confirms it. */
  instalments: { enabled: true, provider: ['تابي', 'Tabby'], parts: 4, maxAmount: 500000 },

  /* Money is stored in halalas (1 SAR = 100) and already includes VAT. */
  currency: 'SAR',
  vatRate: 0.15,
  delivery: { fee: 10000, freeOver: 150000 },   // from the live site's estimator and banner
  preorder: { depositShare: 0.5 },

  maxCompare: 3,
  pageSize: 12,
  reviewsPerPage: 5,

  contact: {
    whatsapp: '966533301664', phone: '+966 53 330 1664', email: 'customercare@lamaisondoree.com',
    map: 'https://www.google.com/maps/search/?api=1&query=La+Maison+Doree+Riyadh+Hittin'
  },
  pending: ['بانتظار تأكيد العميل', 'Awaiting client confirmation']
};

const SECTIONS = {
  sofas:   ['الكنب', 'Sofas'],
  chairs:  ['الكراسي', 'Chairs'],
  tables:  ['الطاولات', 'Tables'],
  decor:   ['المرايا والإضاءة والديكور', 'Mirrors, lighting and decor'],
  scent:   ['العطور المنزلية والورد', 'Home fragrance and flowers'],
  outdoor: ['الجلسات الخارجية', 'Outdoor'],
  gifts:   ['الهدايا والكتب', 'Gifts and books']
};
const ROOMS = {
  living:   ['المجلس والصالة', 'Living room', 'room-living'],
  dining:   ['غرفة الطعام', 'Dining room', 'room-dining'],
  entrance: ['المدخل', 'Entrance', 'room-entrance'],
  outdoor:  ['الحديقة والشرفة', 'Garden and terrace', 'room-outdoor']
};
const KINDS = {
  sofa: ['كنب', 'Sofas'], chair: ['كراسي استرخاء', 'Armchairs'], dchair: ['كراسي طعام', 'Dining chairs'],
  table: ['طاولات قهوة', 'Coffee tables'], stable: ['طاولات جانبية', 'Side tables'], dtable: ['طاولات طعام', 'Dining tables'],
  console: ['كونسول', 'Consoles'], cushion: ['وسائد', 'Cushions'], mirror: ['مرايا', 'Mirrors'], light: ['إضاءة', 'Lighting'],
  decor: ['قطع ديكور', 'Decor pieces'], diffuser: ['فوّاحات', 'Diffusers'], candle: ['شموع', 'Candles'],
  flowers: ['ورد معطّر', 'Perfumed flowers'], giftbox: ['صناديق هدايا', 'Gift boxes'], book: ['كتب', 'Books'],
  serve: ['ضيافة', 'Serving'], keep: ['صناديق حفظ', 'Keepsake boxes']
};
const FURNITURE = ['sofa', 'chair', 'dchair', 'table', 'stable', 'dtable', 'console'];
const SEATING = ['sofa', 'chair', 'dchair'];
const MATERIALS = {
  velvet: ['مخمل', 'Velvet'], cotton: ['قطن', 'Cotton'], leather: ['جلد', 'Leather'], wood: ['خشب', 'Wood'], stone: ['حجر ورخام', 'Stone and marble'],
  metal: ['معدن', 'Metal'], glass: ['زجاج', 'Glass'], ceramic: ['سيراميك وبورسلان', 'Ceramic and porcelain'],
  rattan: ['روطان', 'Rattan'], weave: ['حبل منسوج', 'Woven rope']
};
const COLOUR_FAMILIES = {
  beige: ['بيج ورملي', 'Beige', '#d6c7ae'], white: ['أبيض وعاجي', 'White', '#f7f5f0'], grey: ['رمادي', 'Grey', '#b9b7b2'],
  black: ['أسود', 'Black', '#1d1d1f'], brown: ['بني وخشبي', 'Brown', '#7a5233'], gold: ['ذهبي وخردلي', 'Gold', '#c9a35a'],
  blue: ['أزرق وكحلي', 'Blue', '#2a4380'], green: ['أخضر', 'Green', '#3f6b57'], red: ['أحمر وعنّابي', 'Red', '#7d1230'],
  pink: ['وردي', 'Pink', '#e3a8a2'], multi: ['متعدد الألوان', 'Multicolour', 'linear-gradient(135deg,#c9a35a 50%,#2f4f9a 50%)']
};
const OCCASIONS = {
  home: ['منزل جديد', 'New home'], wedding: ['زواج', 'Wedding'], visit: ['زيارة', 'A visit'], thanks: ['شكر وتقدير', 'Thank you']
};
const BUDGETS = {
  a: ['أقل من 500 ر.س', 'Under SAR 500', 0, 49999], b: ['500 إلى 1,000 ر.س', 'SAR 500 to 1,000', 50000, 100000],
  c: ['1,000 إلى 2,500 ر.س', 'SAR 1,000 to 2,500', 100001, 250000], d: ['أكثر من 2,500 ر.س', 'Over SAR 2,500', 250001, 1e12]
};
const CITIES = {
  riyadh: ['الرياض', 'Riyadh'], jeddah: ['جدة', 'Jeddah'], makkah: ['مكة المكرمة', 'Makkah'], madinah: ['المدينة المنورة', 'Madinah'],
  dammam: ['الدمام', 'Dammam'], khobar: ['الخبر', 'Khobar'], other: ['مدينة أخرى داخل المملكة', 'Another Saudi city']
};

/* Rooms whose pieces are clickable. x and y are percentages of the picture. */
const HERO = {
  wide:   { img: 'hero',  w: 1760, h: 880, spots: [['6723', 47.4, 62], ['85', 48, 21.2], ['2749', 45, 83.9], ['4547', 87.8, 68.4], ['3362', 16.4, 52], ['2766', 15.9, 72.6]] },
  square: { img: 'herom', w: 840,  h: 840, spots: [['6723', 53, 56], ['85', 52.1, 25.2], ['2749', 33.3, 74], ['4547', 90, 72], ['3362', 11.6, 47], ['2766', 11.5, 66]] }
};
const LOOKS = [
  { img: 'look-velvet',  name: ['جلسة الكراميل', 'The caramel corner'],  spots: [['6695', 55.7, 62], ['4547', 18, 67], ['6686', 60, 80], ['6687', 83.5, 66]] },
  { img: 'look-dining',  name: ['سفرة هادئة', 'A quiet dining room'],     spots: [['6656', 50, 66], ['1357', 21, 63], ['2642', 50, 24]] },
  { img: 'look-classic', name: ['ركن كلاسيكي', 'A classic corner'],       spots: [['2281', 31, 65], ['6697', 81.4, 68], ['85', 35, 33], ['2279', 55.8, 66], ['6664', 8, 78]] }
];
const RELATED = {
  6723: ['6713', '4547', '2766'], 6695: ['4547', '6686', '6687'], 4549: ['4550', '2749', '6664'], 6694: ['6673', '6664', '2766'], 6726: ['6722', '6713', '2766'],
  2662: ['2766', '2749', '85'], 2281: ['2279', '6697', '85'], 2247: ['2279', '85', '2766'], 2656: ['4550', '2749', '6664'], 2262: ['2766', '2749', '6664'],
  6724: ['6722', '6713', '2766'], 92: ['128', '129', '114'], 103: ['128', '129', '1563'], 6656: ['1357', '2642', '6658'], 6683: ['6658', '2642', '2214'],
  1357: ['6656', '2642'], 6658: ['6683', '2642'], 2642: ['6656', '1357'], 6756: ['6765', '3362', '3928'], 6647: ['85', '333', '3928'], 6765: ['6756', '3362'],
  85: ['6647', '2279', '3362'], 3362: ['6756', '6765', '2766'], 333: ['6647', '85'], 3928: ['6756', '6765'], 114: ['92', '128', '129'], 128: ['92', '114', '129'],
  129: ['92', '114', '128'], 4547: ['6695', '6686', '6687'], 2749: ['4549', '4550', '2766'], 6674: ['6697', '6664', '2766'], 1500: ['1563', '6276'], 1509: ['128', '129', '1563'],
  6686: ['6695', '6687', '4547'], 6687: ['6695', '6686', '4547'], 6713: ['6723', '6726', '2766'], 2766: ['6723', '3362', '2749']
};
