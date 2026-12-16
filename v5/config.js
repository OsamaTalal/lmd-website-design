/* ================================================================
   La Maison Dorée — store settings (v5)
   Change these values without touching the design code.
   On OpenCart these map to: a store setting (threshold) and a
   per-product custom field (order_mode = auto | whatsapp | cart).
   ================================================================ */
window.LMD_CFG = {
  /* Products priced at or above this amount (SAR) are ordered via WhatsApp.
     Products below it go through cart → checkout. */
  waThreshold: 5000,

  /* Per-product override: 'whatsapp' or 'cart'. Anything not listed = auto (by price). */
  orderMode: {
    /* made-to-order sofas need a consultation, so they always go to WhatsApp */
    sf0:'whatsapp', sf1:'whatsapp', sf2:'whatsapp', sf3:'whatsapp', sf4:'whatsapp', sf5:'whatsapp', sf6:'whatsapp',
    sf7:'whatsapp', sf8:'whatsapp', sf9:'whatsapp', sf10:'whatsapp', sf11:'whatsapp', sf12:'whatsapp', sf13:'whatsapp'
  },

  /* Per-category override (applies before the price threshold).
     Outdoor seating goes through the site cart for now; switch to 'whatsapp' to route it to WhatsApp. */
  categoryMode: { outdoor: 'cart' },

  /* "إتمام الطلب" opens the full checkout page (checkout.html) instead of the side pop-up,
     so begin_checkout / add_shipping_info / add_payment_info / purchase fire on their own page.
     Events are pushed to window.dataLayer (GA4 / GTM format) and to Meta Pixel (fbq) when present. */
  checkoutPage: true,

  waNumber: '966533301664',

  /* Ratings: keep false until real reviews are connected from the store.
     When false, cards hide the stars and the product page shows "no reviews yet". */
  reviewsAreReal: false,
  /* Design preview: show the sample ratings from the catalogue so the layout can be approved.
     Set to false (or connect real reviews and set reviewsAreReal: true) before going live. */
  demoRatings: true,

  /* Card badges. By default they come from the store data (badge label / best seller flag).
     Set a label per product here to override, e.g. od22:'وصل حديثًا'.
     On OpenCart: a per-product custom field "badge". */
  badges: {},

  freeShippingFrom: 1000,
  coupon: { code: 'WELCOME100', amount: 100 }
};
