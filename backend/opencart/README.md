# OpenCart module for the new site

For OpenCart 3.0.3.x and 3.0.4.x, PHP 7.1 or later. It changes no core file and no existing table.

Tested on a clean OpenCart 3.0.4.0 with PHP 8.3 and MariaDB: installing from the admin, live prices, coupon, cash on delivery, a stand-in card gateway (paid, failed, and an attempt to skip payment), sold-out products and the feed. **Not tested yet** with the store's own gateways (Tabby, Tamara, mada, Apple Pay) or on the live server. Do that on a staging copy first.

## Install

1. Back up the store's files and database.
2. Copy everything inside `upload/` over the store's folder.
3. Admin → Extensions → Extensions → Modules → **La Maison Dorée storefront** → Install, then Edit:
   - choose the store's payment extension for each payment method. A method left on "Not offered" is refused by the server, so also remove it from the page (`src/pages.mjs`, checkout) if the client will not have it;
   - enter the category ids of furniture and outdoor, and of diffusers;
   - map the pieces the store did not have yet: `paris-box`, `saudi-coffee`, `saudi-dates`, `gift-card`, `gift-wrap`. Unmapped pieces show as unavailable;
   - choose the pre-order stock status, if the store uses one.
4. In `src/config.mjs` set `siteUrl` to `https://www.lamaisondoree.com/`, fill the `TODO` lines, and run `node build.mjs`.
5. Copy the generated site to the store's web root: `index.html`, `404.html`, `feed.xml`, `sitemap.xml`, `static/`, `en/`, `p/` and the page folders. OpenCart's `index.php` and `admin/` stay where they are. In `.htaccess` add `DirectoryIndex index.html index.php`.
6. Set the storefront price of any product whose price should follow the audit sheet. On the live site the store's price always wins.
7. Place one real order per payment method and check it in the admin and in the pixels' event managers.

## What it does

- `products`, `quote`, `order`: price, stock, delivery and totals are worked out on the server. The browser only sends product ids and quantities.
- `pay`: shows the chosen gateway's own form. Card details go to the gateway and never touch this code.
- After payment the customer returns to the new thank-you page. An order counts as paid only when the gateway has confirmed it in OpenCart.
- `reviews`, `review`: real product ratings from OpenCart's own reviews. A new review is saved switched off and appears on the site only after someone enables it in Catalog → Reviews. An order number with the matching mobile adds the “Verified buyer” mark.
- `feed`: catalogue feed for Meta, TikTok, Snapchat and Google with live price and stock.
- `cron`: run it every 10 minutes with the address shown in the settings. It sends abandoned checkout (1 h and 24 h), refill (45 days), review request (3 days) and back-in-stock messages to your WhatsApp provider's webhook, only for people who agreed at checkout.
- Every purchase event carries an `event_id`, stored in `oc_lmd_order`, so the server-side pixels can send the same id and nothing is counted twice.

Uninstalling removes the module's events and leaves its order records in place.
