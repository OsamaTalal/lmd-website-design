# La Maison Dorée: putting the new store on OpenCart

Preview: https://osamatalal.github.io/lmd-website-design/shop/
Checkout with a sample cart: https://osamatalal.github.io/lmd-website-design/shop/checkout/?demo=1

The preview is plain HTML, one CSS file and one JS file, with no framework and no build tools beyond Node. The design is final markup: copy it into the theme's Twig files and replace the fixed values with the store's own.

## Where things are

| Preview | File | OpenCart template |
|---|---|---|
| Home | `shop/index.html` | `common/home` |
| Header, menu panel, search, cart panel, footer | on every page | `common/header`, `common/menu`, `common/search`, `common/cart`, `common/footer` |
| Section, best sellers, all pieces | `shop/c/<section>/`, `shop/best/`, `shop/all/` | `product/category`, `product/search` |
| Product | `shop/p/<product_id>/` | `product/product` |
| Checkout and thank-you | `shop/checkout/` | the checkout page and `checkout/success` |

- Styles: `shop/theme.css`. Colours and fonts are variables at the top. It is right to left.
- Behaviour: `shop/app.js`, plain JavaScript.
- Pictures, fonts and videos: `shop/img`, `shop/fonts`, `shop/vid`.
- The ids in the preview are the live store's own `product_id`. Colours and sizes that are separate products today are joined on one page: the list is in `src/shop/products.json` (`variants`).

## What is simulated today, and what replaces it

1. **Cart**: kept in the browser (`lmd-cart`). Replace `put()` in `app.js` with `checkout/cart/add`, `edit` and `remove`, then redraw from the store's answer.
2. **Prices and stock**: a copy read from the live store on 23 Dec 2026 (`src/shop/live.json`). In the theme they come from the product itself.
3. **Checkout**: the form checks its fields, but no order is created and nothing is charged. Connect it to the store's order, delivery and payment steps. Card details must be typed only in the payment provider's own fields.
4. **Search, filters, sorting**: work in the browser on 84 products. Connect them to the store's search for the full catalogue.
5. **Product ratings, product reviews, videos**: samples, shown only on github.io. They disappear on any other domain. Real ones go in `REVIEWS` and `VIDEOS` in `app.js`.
6. **"Best seller" badge**: a fixed list (`BEST` in `src/shop/build.mjs`). Connect it to real sales.
7. **Product pages' notes with arrows**: `src/shop/notes.mjs`, positions in % of the picture. Keep them in a custom field for each product.
8. **Google rating and reviews**: real, copied on 23 Dec 2026 (`src/shop/google.mjs`). Update by hand, or connect Google Places.

## Before it goes live

- Remove `<meta name="robots" content="noindex">` from every page and the beige preview strip.
- Keep the current product and category URLs, or redirect the old ones (301).
- Get permission for the visitors' photos from Google (`g-*.webp`, `h-room*.webp`), or replace them with the store's own.
- Confirm: 35 SAR delivery under 1,500 SAR, free furniture delivery in Riyadh, cash on delivery, Tabby up to 5,000 SAR, Tamara active, and the return periods.
- Keep the Meta pixel events: `ViewContent`, `AddToCart`, `InitiateCheckout`. `Purchase` must come from the real success page, with the order number as `event_id`.
- Work on a staging copy first. Take a full backup of files and database before the switch.

## Test before switching

On an iPhone, an Android phone and a computer: search, open a piece, change colour and size, add it, change the quantity, pay with each method, receive the order email, and see the order in the admin. Then a piece out of stock, an empty cart and a refused card.

## الشراء السريع وصفحة الدفع

- كل كارت فيه زران: «أضف للسلة» (`data-add`) و«شراء سريع» (`data-now`). الشراء السريع يفتح نافذة فيها القطعة وخياراتها والكمية والعنوان والدفع، ولا يغيّر السلة. الكود في `fast()` داخل `app.js`.
- Apple Pay والبطاقة وتابي وتمارا محاكاة في المعاينة. في المتجر الحقيقي يستبدل المطوّر الدالة `send()` (واحدة في `fast()` وواحدة في صفحة الدفع) بإنشاء الطلب ثم تحويل العميل إلى بوابة الدفع. لا تُكتب بيانات البطاقة داخل الموقع.
- خريطة Google تُحمّل بعد أن تظهر على الشاشة ويتوقف التمرير، لأن تحميلها المبكر كان يوقف الصفحة ربع ثانية تقريبًا.
