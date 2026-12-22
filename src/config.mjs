// Everything the client can change without touching a template.
// Values marked TODO are still waiting for the client: null hides the line on the site.
export default {
  brand: 'La Maison Dorée',
  siteUrl: 'https://osamatalal.github.io/lmd-website-design/',
  storeHost: 'lamaisondoree.com',          // the real store: orders, payments and pixels run only here
  apiRoute: '/index.php?route=extension/module/lmd/',
  whatsapp: '966533301664',
  phone: '+966 53 330 1664',
  email: 'customercare@lamaisondoree.com',
  address: { ar: 'الدائري الشمالي الفرعي، حي حطين، الرياض', en: 'Northern Ring Branch Road, Hittin, Riyadh' },
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=La+Maison+Doree+Riyadh+Hittin',
  hours: null,                             // TODO { ar:'السبت إلى الخميس، 10 ص – 10 م', en:'...' }
  crNumber: null,                          // TODO commercial registration
  vatNumber: null,                         // TODO VAT number
  instagram: null,
  freeDeliveryFrom: 1500,
  deliveryFee: 35,                         // TODO confirm
  deliveryDaysRiyadh: null,                // TODO e.g. { ar:'3 إلى 5 أيام', en:'3 to 5 days' }
  exchangeDays: 7,
  returnDays: 3,
  tamaraMonths: 24,                        // TODO depends on the Tamara contract
  tamaraFrom: 5000,
  cashOnDelivery: true,                    // TODO confirm
  // Small extras in the cart. Prices are waiting for the client.
  addons: [
    { id: 'gift-card', price: 25, ar: 'بطاقة إهداء باسم المُهدى إليه', en: 'Gift card with the recipient’s name' },
    { id: 'gift-wrap', price: 50, ar: 'تغليف هدايا فاخر', en: 'Luxury gift wrapping' },
  ],
  // Real reviews only: { id:'457', stars:5, name:'', city:'', ar:'', en:'' }. Stars stay hidden while this is empty.
  reviews: [],
  // From our clients' homes: { img:'static/img/s/x.webp', name:'', city:{ar,en}, quote:{ar,en} }
  homes: [],
  googleRating: null,                      // { score:4.8, count:120, url:'' }
  // Pixels load on the real store only. GTM carries the server-side copy of the same event_id.
  pixels: { gtm: null, ga4: null, meta: '476834850964780', tiktok: null, snap: null },
  set: { slug: 'marina-set', items: [ ['92',1], ['114',2], ['128',1], ['124',1] ] },
};
