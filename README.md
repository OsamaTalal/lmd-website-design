# La Maison Dorée, the website

Live preview: https://osamatalal.github.io/lmd-website-design/ (Arabic) and [/en/](https://osamatalal.github.io/lmd-website-design/en/) (English).

Built from the audit sheet: sections, copy, product names, cart, checkout and references. The site is plain HTML, CSS and JavaScript with no dependencies. `node build.mjs` writes every page.

| Where | What |
|---|---|
| `src/config.mjs` | Phone, address, opening hours, CR and VAT numbers, delivery fee, instalment terms, reviews, client photos, pixel ids. Lines marked `TODO` wait for the client. A `null` value hides its line on the site. |
| `src/data/catalog.txt` | 221 products: names in Arabic and English, category, colour, dimensions, scent, badges |
| `src/data/store.json` | SKU, price and stock taken from the store |
| `src/copy.mjs` | Product copy, FAQ, policies |
| `src/trust.mjs` | Ratings, key facts, service block, “will it fit”, what happens after the order, reviews |
| `src/home.mjs` | The home page: slider, departments, best sellers, the Marina set, Côte Noire, shop the look, services (each follows its reference in the audit sheet) |
| `src/data/fit.json` | How much to scale each cut-out photo so every piece looks the same size on its tile |
| `src/pages.mjs`, `src/lib/ui.mjs` | Page templates and shared parts |
| `static/` | Styles, scripts, fonts, images |
| `backend/opencart/` | The OpenCart module: live prices, orders, payment, reminders, catalogue feed |
| `v2` to `v7`, `concepts`, `assets` | Earlier design rounds, kept for reference |

## Change something

1. Edit `src/config.mjs`, `src/data/catalog.txt` or `src/copy.mjs`.
2. Run `node build.mjs` (Node 18 or later).
3. Commit. GitHub Pages updates in about a minute.

To add a review or a photo from a client's home, fill `reviews` or `homes` in the config. On the preview address (github.io) the stars show sample numbers with a notice on every page, until `reviews` holds a real one; `?demo=off` hides them. Any other host, the real store included, shows real reviews or nothing.

Product photos: put a product's studio set in `static/img/g/` as `<id>-1.webp`, `<id>-2.webp` … (1200 × 1200) with a small copy `<id>-1s.webp` (600 × 600), then run the build. They come first in the gallery and on the cards, before the store photos in `static/img/p/`. Every gallery and card with two photos or more moves by itself every 1.5 seconds, and stops when someone takes over.

Icons are Phosphor Icons (MIT), kept in `src/lib/icons.mjs`.

## Home page

`src/home.mjs` holds each section in page order. In `HERO` and `LOOKS`, a dot is a product id with its place on the picture in percent. Every furniture room picture shows only pieces that are on sale: the rooms are 3D renders, the pieces are the store's own photos at their real size. When a piece is no longer sold, take its picture down too.

## Stories, turning gallery, gift box

All three live in `src/play.mjs`; their behaviour is in `static/js/shop.js`.

- Stories open from the play buttons on the collection banners. Edit `STORIES`. A frame is a picture and up to three product ids. A video works too: put it in `static/video/` and write its path, such as `video/marina.mp4`, in place of the picture.
- Turning gallery, on the armchairs page: edit `RING`. Each id needs a transparent picture at `static/img/c/<id>.webp`.
- Gift box: `KINDS` decides which products can go in the box.

## Campaign page

`campaign/` is a temporary page for the ads while the new store is being finished. It is one folder that runs on any host. Gifts open the product on the current store, outdoor pieces open WhatsApp, and prices are the current store's own.

- `node src/campaign.mjs --prices` reads today's prices and stock from the store and rebuilds the folder. Pieces that are not in stock drop out.
- `#best`, `#cote-noire` and `#outdoor` at the end of the link open that section, so each ad can lead to its own.
- `#p-457` at the end of the link opens that product's details, for ads about one piece.
- Ratings: real ones come from `reviews` in the config. Samples show on github.io only, with a notice, and never on another host.
- The Meta pixel runs only on `lamaisondoree.com` and its subdomains.

## New store design

`shop/` is the store preview in the brand's own identity: colours and logo from the official files, IBM Plex Sans Arabic for the text, Nilland for the names of the Latin brands. Every piece has its own page, and best sellers, scents and Côte Noire each have a page with their own opening. It is generated from `src/shop/`:

- `node src/shop/build.mjs` rebuilds all the pages. Words, sections, slides and rooms are at the top of that file, colours and fonts at the top of `src/shop/theme.css`.
- `node src/shop/prices.mjs` reads today's prices and stock from the current store; rebuild after it.
- `gallery.json` lists each piece's pictures, `notes.mjs` the hand-drawn arrows and the words at their ends (its header explains the format; only facts from `products.json` or plain in the photo), `logos.mjs` the official payment marks.
- A price before a reduction shows only when a product in `products.json` has a real one in `compareAt`. None has today.
- The Google rating, reviews and visitors' photos are real and live in `src/shop/google.mjs`; the photos belong to the people who took them, so ask before the live store. The three products in each section's opening are in `FRONT` in `build.mjs`, and the one note on each card is in `CARD` in `notes.mjs`.
- `checkout/?demo=1` opens the checkout with a sample cart, on the preview only.
- What the developer needs to move it to OpenCart is in `src/shop/HANDOVER.md`.
- Product ratings, product reviews and videos are samples, show on the GitHub preview only, and say so. `DEMO` in `src/shop/app.js` turns them all off; real ones go in `REVIEWS` and `VIDEOS` in the same file. `VIDEOS` is a list per section; the titles of the rows are in `ROWS` in `build.mjs`.
- Pictures of kind `m` in `gallery.json` show the real candle in a drawn setting, and the page says so under them.
- A piece with colours or sizes opens a small window to choose them before it goes in the cart (`ask` in `app.js`).
- The checkout is a preview: nothing is charged, sent or stored, and it never asks for a card number. The delivery fee (`fee`) and Tamara still need the store's confirmation.
- IBM Plex Sans Arabic is under the SIL Open Font License (`shop/fonts/PLEX-LICENSE.txt`), and so is Aref Ruqaa, used for the drawn notes (`shop/fonts/RUQAA-LICENSE.txt`).
- Nilland is by Manfred Klein. His terms allow commercial use and ask for a donation (for example to Doctors Without Borders).

## The small store for ads

`lp/` is a one-page store with three groups (outdoor, best sellers, majlis and living room), a cart, online checkout and ordering on WhatsApp. The folder runs on any host.

- `node src/lp/build.mjs` rebuilds it. The groups, their pieces, pictures and words are in `GROUPS` in that file. Prices and stock are the store's own (`src/shop/live.json`), so run `node src/shop/prices.mjs` first; pieces that are not in stock drop out.
- Links for ads: `lp/outdoor/`, `lp/best/` and `lp/home/` open the store with that group first. `lp/#p-3736` opens one piece. Add `?utm_content=sofa1` before the `#` to name the ad.
- Every WhatsApp message ends with a code: `OUT`, `BEST`, `HOME` or `WEB`, then the ad's name, such as `OUT-sofa1`, so the team knows which ad the chat came from.
- Online payment is a preview: every step works, nothing is charged and no order is sent. To connect a gateway, replace `pay()` in `src/lp/lp.js`. To run ads before that, set `ONLINE` to `'off'` in `build.mjs`: online ordering disappears and the cart is sent on WhatsApp.
- Delivery fees and the Tabby limit are at the top of `build.mjs`. The visitor's cart stays in their browser, separate from the cart of `shop/`.
- Customers' chat screenshots: put real ones in `src/lp/shots/` as `.webp`, with the customer's consent and the name and number covered. They join the reviews.
- The Meta pixel sends `ViewContent`, `AddToCart`, `InitiateCheckout` and `Contact` on `lamaisondoree.com` and its subdomains only. `Purchase` belongs on the gateway's real success page.

## Preview and real store

On GitHub the checkout is a preview: every step works, no order is sent, nothing is charged, card details are never stored, and pixels do not load. In the preview, card `4000 0000 0000 0002` shows the "payment failed" message and any other valid test number succeeds.

On `lamaisondoree.com` the same files switch to the store through the module in [`backend/opencart`](backend/opencart/README.md).
