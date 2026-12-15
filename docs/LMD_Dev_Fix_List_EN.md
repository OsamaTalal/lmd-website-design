# La Maison Dorée — Website Fix List (for Pandi)
Audit date: 15 Dec 2026. Tested from the public site only (desktop + 375px mobile, EN + AR). Platform seen: OpenCart 3.0.3.6 on Apache.

Context: online campaigns will focus on (1) Best Sellers, (2) the **Côte Noire** brand, (3) **Outdoor**. Furniture traffic will go to WhatsApp, not checkout.

---

## 0. Before anything: backup + PHP upgrade
- [ ] Take a **full backup** (all files + full database dump) and **download it off the server** (disk is at 66/100 GB, so don't keep extra copies there). Confirm it restores.
- [ ] Set up a **staging copy** and upgrade PHP **7.4 → 8.1** there first. PHP 7.4 has been end-of-life since Nov 2022.
- [ ] On staging, test: home, category, product, cart, full checkout with each payment method, the xform module, giftwrap, the Facebook Business extension, and the admin. OpenCart 3.0.3.6 may need core patches (or moving to 3.0.4.x) and updated extensions for PHP 8.
- [ ] Only then switch production, during a low-traffic window, with the backup ready.

## P1 — Must fix before ads launch

### 1. Best Sellers landing page
- [ ] Create a **"Best Sellers / الأكثر مبيعاً"** page that can be linked directly (category or landing page with a clean SEO URL, e.g. `/best-sellers/`, with an Arabic equivalent). Product list will come from the client.
- [ ] Add it to the main menu and as a section on the home page (above "What's New").
- [ ] Header **"Shop Now"** currently links to `/special` which shows only 3 products. Point it to Best Sellers instead.
- [ ] (Optional) Add "Best Selling" as a sort option on category pages.

### 2. Côte Noire brand page is broken
- [ ] The brand link in the home "Brands" carousel is `https://www.lamaisondoree.com/Côte Noire/` and returns **403 Forbidden** (space + accented character in the SEO keyword). Change the manufacturer SEO keyword to `cote-noire` and fix the link.
- [ ] Add **Côte Noire** to the main menu (under Home Fragrances or as its own item), in EN and AR.
- [ ] Add Arabic search tags to these products (e.g. "كوت نوار", "كوت نوير") — searching "كوت نوار" returns 0 results today. ~78 products match "noire".

### 3. Snap + TikTok pixels (we'll send the IDs)
- [ ] Install **Snap Pixel** and **TikTok Pixel** site-wide (via GTM or the official OpenCart extensions).
- [ ] Fire standard events with value + currency (SAR) + content IDs: PAGE_VIEW / VIEW_CONTENT / ADD_CART / START_CHECKOUT / PURCHASE (Snap) and ViewContent / AddToCart / InitiateCheckout / CompletePayment (TikTok).
- [ ] If possible, also set up the server-side APIs (Snap CAPI, TikTok Events API) with the same event_id for deduplication.

### 4. GA4 e-commerce tracking
- [ ] Today GA4 only sends `page_view` and `scroll`. Add `view_item`, `view_item_list`, `add_to_cart`, `begin_checkout`, `add_payment_info`, `purchase` (with `transaction_id`, `value`, `currency: SAR`, `items[]`).
- [ ] Clarify the GA4 ID: the page source configures `G-N83BXWX2J6`, but hits go to `G-4QB3B0P5FB`. Confirm which property belongs to the client and remove the duplicate gtag snippets (gtag.js is loaded twice).
- [ ] Confirm the Google Ads purchase conversion (`AW-11206404764`) fires on the order success page with value.
- [ ] Meta Pixel `476834850964780` is OK (PageView, ViewContent, AddToCart, InitiateCheckout confirmed). Please confirm **Purchase** fires on order success with value and that the Conversions API is enabled in the Facebook extension.

### 5. Mobile speed
Home page on mobile currently: ~250 requests, ~18.5 MB, 470 images, no lazy loading; TTFB 1.6–2.2 s.
- [ ] Convert product thumbnails to **WebP/JPEG** (thumbnails at 270x330 are PNGs of 120–160 KB each). Target < 30 KB.
- [ ] Add `loading="lazy"` to all images below the fold; reduce the number of products/carousels rendered on the home page.
- [ ] Remove **AddThis** (`s7.addthis.com`, service discontinued in 2023).
- [ ] Remove duplicate libraries (swiper loaded twice, select2 loaded twice, gtag loaded twice) and defer non-critical JS.
- [ ] Enable caching: HTML is sent with `no-store`; turn on OpenCart/server page cache, gzip/brotli for static files and long cache headers for images/CSS/JS. Consider a CDN (e.g. Cloudflare).
- [ ] The sitemap (`/sitemap.xml`) is generated on every request (~20 s, 2.8 MB). Generate it as a static file on a schedule.

## P2 — Conversion

### 6. Price consistency (VAT)
- [ ] Product page shows **1,345.50** (incl. VAT) but mini-cart and cart show **1,170** with no VAT line. Show prices the same way everywhere (VAT-inclusive) and add a "VAT included" line in the cart totals.

### 7. Checkout
- [ ] Make **Guest Checkout** the default (today "Register Account" is pre-selected).
- [ ] Reduce steps (one-page checkout extension), show shipping cost/estimate in the cart, and show Apple Pay / Mada / Tabby-Tamara (whatever is active) as badges on product and cart.
- [ ] Fix text "Apply pay works in iPhone Safari browser" → "Apple Pay available on iPhone (Safari)".

### 8. Arabic as a linkable version
- [ ] Arabic is switched by JavaScript on the same URL, so ads can't land directly in Arabic. Add a URL parameter or path that sets the language (e.g. `?language=ar` or `/ar/`), plus `hreflang` tags and Arabic page titles.

### 9. Outdoor category
- [ ] Clean subcategory URLs (`/outdoor/cushions-2081544550/` → `/outdoor/cushions/`, etc.).
- [ ] Rename products with descriptive names (many are just "Scatter Cushion"; many sofas are just "Sofa") — e.g. "Scatter Cushion – Navy Stripe 50x50".

## P3 — WhatsApp flow for furniture
- [ ] On **Furniture** (and large Outdoor furniture) product pages, add a prominent **"Ask about this piece on WhatsApp / اسأل عن القطعة على واتساب"** button.
- [ ] Use `https://wa.me/966533301664?text=` with a prefilled message containing the **product name, SKU and URL** (today the only link is the header icon with text "Hello").
- [ ] Decide with the client whether to hide Add to Cart / Buy Now on furniture or keep both.
- [ ] Track WhatsApp clicks: Meta `Contact` event, GA4 event `whatsapp_click` (with item id), Snap/TikTok `CONTACT` equivalents.

## P4 — Cleanup
- [ ] JS console errors on every page: `main.js:319 $(...).onclick is not a function`, `zoomElement is not defined` (category pages), `$(...).onHover is not a function` and `countChar` (product page).
- [ ] 404 images: `catalog/view/theme/default/en/images/prev.png`, `next.png`, `close.png`.
- [ ] Raw text `latest_link` visible on the home page (mobile).
- [ ] Typos: "La Masion Doree" (footer/home), "Sclupters", "Celling Lights", "Serning Plates", "Table Lambs" (URL).
- [ ] Product pages: fill `og:description`, add **Product JSON-LD** (name, image, price, availability, brand). Canonical points to `index.php?route=product/product&product_id=…` — use SEO URLs.
- [ ] robots.txt is a generic generator file; block `/index.php?route=checkout`, `account`, `search` and filter URLs.
