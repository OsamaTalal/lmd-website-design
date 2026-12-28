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

`lp/` is a small store of its own: a home page, a page for each group (`outdoor/`, `best/`, `home/`), a page for each piece (`p/<id>/`), `checkout/`, and `shipping/`, `returns/`, `payment/`, `terms/`, `privacy/`, `faq/` and `about/`. The folder runs on any host.

- `node src/lp/build.mjs` rebuilds it. Groups, pieces and pictures are in `GROUPS` in that file, and what goes beside each group (ready sets, tips, care) is in `MORE`. Prices and stock are the store's own (`src/shop/live.json`), so run `node src/shop/prices.mjs` first; pieces that are not in stock drop out.
- The rest of the store's products are in `src/lp/catalog.json`: `all/`, a list for each section (`c/<section>/`, with search, brand, sort and type), and `p/<id>/`. It is read from lamaisondoree.com by the four scripts in `src/lp/catalog/`; the header of the first one says how to refresh it. Their pictures are kept in `lp/files/c/`, which the build leaves alone.
- The product card is `src/lp/card.mjs`, used by the build and by the browser. The store has no product reviews yet, so the card shows the showroom's Google rating and says so. A piece with `r: [4.8, 12]` shows its own rating instead.
- The outdoor scenes (`src/lp/img/set-*.webp`) are 3D pictures of the store's pieces, modelled from their photos and measurements in `src/lp/scenes/` (Blender's `bpy` module): `python scenes.py family out.png 100 140`.
- Video cards use the clips of `shop/vid/`, listed in `CLIPS`. They are illustrations made from the pieces' photos, and the page says so.
- Policies, questions and the store's story are in `src/lp/info.mjs`. They are an Arabic summary of what lamaisondoree.com published on 24 Dec 2026; the header lists the source pages. Change them there when the store changes its own.
- Links for ads: any page, with `?utm_content=sofa1` to name the ad. Every WhatsApp message ends with the code of the page the visitor landed on and the ad's name, such as `OUT-sofa1`. It stays for the visit.
- Pre-order pieces are ordered on WhatsApp only, because the store takes 50% first and the customer signs the samples.
- Online payment is a preview: every step works, nothing is charged and no order is sent. To connect a gateway, replace `pay()` in `src/lp/lp.js`. To run ads before that, set `ONLINE` to `'off'` in `build.mjs`: online ordering disappears and the cart is sent on WhatsApp.
- The visitor's cart stays in their browser, separate from the cart of `shop/`.
- Customers' chat screenshots: put real ones in `src/lp/shots/` as `.webp`, with the customer's consent and the name and number covered. They join the reviews.
- The Meta pixel sends `ViewContent`, `AddToCart`, `InitiateCheckout` and `Contact` on `lamaisondoree.com` and its subdomains only. `Purchase` belongs on the gateway's real success page.
- Pages carry `noindex` while online payment is a preview.

## The full store concept

`maison/` is a full online store on its own path: home, eight departments, a page for each of 363 products, search, wishlist, cart, a one-page checkout and the policy pages. It replaced the first concept that was at this path, "a house that follows the light", which is still in the git history.

- `node src/maison/build.mjs` rebuilds all the pages. It deletes nothing by itself: `--clean` empties the page folders first and `--prune` removes pictures no page uses. Departments, slides, best sellers and ready sets are at the top of that file. The products are in `src/maison/pieces.txt`: one line each, with the shelf and the name.
- Prices, stock and before prices were read from the store's product pages on 27 December 2026 and are in `src/maison/live.json`. A before price shows only where the store has one. Pre-order pieces go through the cart too: half is paid now and half before delivery (`later` in `app.js`), and Tabby is off for them.
- Payment is not connected. Ordering happens on the site only; WhatsApp links are for questions. The page after it says that this is a preview and nothing was charged. The 35 SAR delivery fee under 1,500 SAR still needs the client's confirmation.
- The Google reviews come from `src/shop/google.mjs`, the policies from `src/lp/info.mjs`, a summary of the client's own pages. A section there can hold text, a list, `{ no }`, `{ steps }` or `{ table }`.
- After payment the customer lands on `maison/thanks/`: order number, summary, expected dates and what happens next. `maison/track/` follows an order by its number and mobile. Both are filled by `src/maison/order.js`. The dates come from the times in the delivery policy, and the stages change for showroom pickup, pre-orders and furniture outside Riyadh.
- In the preview the order number is made up, the order stays in the visitor's browser (with the last four digits of the mobile only) and never moves past the first stage. The sample order is `102548` with `0500000000`, and its stages can be switched. To connect the store, set `window.LMD_ORDER = { id }` on the success page and `window.LMD_TRACK = async (no, tel) => order` before `order.js`; its header gives the shape. The server must check the mobile against the order, and limit the attempts.
- Tracking is `src/maison/track.js`. The ids are at its top, and nothing leaves the browser while `live` is `false`. Add `?track=1` to an address to print each event in the console. `purchase` fires only when the order system sets `window.LMD_ORDER`; the preview sends `purchase_preview`.
- Brand logos are `maison/img/l-<brand>.webp`: the marks from the client's own store, redrawn in the store's brown on a transparent ground. A brand without a file shows its name in type instead.
- The banners are the store's own photographs, cut by `src/maison/scenes/photos.py` (its header says how): `hw-` wide, `ht-` tall for phones, `bc-` card, `t-` department tile. The headline, line and button are live text in the middle of the picture, over a brown shade. The bedroom has no photograph in the store yet, so its set picture stands in. The earlier Canva banners (`bw-`, `bt-`, `bh-`, `bd-`) are no longer used by the pages.
- The opening slider has no pause button: it waits while a finger or pointer is on its words, while it has keyboard focus, and it stays still when the device asks for less motion.
- The brush underline marks what matters: delivery, exchange, payment, and one phrase in a piece's line (`KEYS` in `build.mjs`, first match wins; the words come from the store's own description). The store's 4.2 of 161 shows on every card, on the product page and in the reviews band; a piece with its own entry in `RATE` shows that instead.
- Motion on phones: only transform and opacity move, and nothing animates a height. A question opens in one layout step and what follows it slides over (`trail` in `app.js`). Home sections and shelf cards off the screen are skipped by the browser (`content-visibility`). The reviews are one track that loops by transform and rests off screen.
- The set pictures inside them (`w-*.webp`, `sc-*.webp`) are sets rendered in Blender's `bpy` with the store's own product photos, cut out, laid over them. `scenes/matte.py` cuts the photos out, `scenes/scenes.py` builds and lights each set, `scenes/export.py` writes the sizes. The sizes of the pieces next to each other are approximate.
- Cards show "4.2 (161) تقييم المتجر", the store's rating, because the store has no product reviews yet. To show a piece's own rating, add it to `RATE` in `build.mjs`: `6695: [4.8, 12]`.
- The short descriptions are in `src/maison/about.txt` and show on best-seller cards, in the cart and on the product page. The longer ones are in `src/maison/story.txt`, one for each piece: a plain sentence or two on what it is, where it goes and what it does for the buyer, then its facts as short points (`@name` is a line shared by a family, defined at the top of the file). They show on the product page only. Keep to facts from the store's own data and leave out poetry. The wording of the free delivery promise is `FREE_T` in `build.mjs`; its terms still need the client's confirmation.
- The choices of a piece are in `src/maison/options.txt`, one group in a line: `heading|id:label,id:label`. In the store each colour or size is a product of its own, so a choice opens that product's page, and the card says how many there are. Pieces the store can order in other colours get a line that asks on WhatsApp (`CUSTOM` in `build.mjs`).
- Tabby is worded as an amount, "4 دفعات بقيمة …", and "ادفع … اليوم، والباقي على 3 دفعات شهرية" on the product page. Tabby asks for its Saudi disclaimer wherever its terms are mentioned, so keep the small print there.
- The Tabby line shows only from 200 to 2,000 SAR, the limits in the live store's cart (`tb` in `build.mjs` and `app.js`).
- The reviewers' photos on the best sellers section are from their public Google reviews; ask them before using the photos on the real store.
- The short words after an action are `WORDS` in `app.js`, one pair for each department, plus one line when a ready set is completed. By request they never mention free delivery or discounts.
- After "add to cart" a small notice slides up with checkout and cart buttons, leaves after five seconds and never blocks the page (`added` in `app.js`). The pieces that go with it are offered inside the cart. The lists come from `SETS` first, then `PAIR` in `build.mjs`. Pieces seen lately and a cart left behind come back on the next visit, from the browser's own storage.
- The other photos are the brands' own, from the store. Zain is under the SIL Open Font License (`maison/fonts/OFL.txt`).

## Preview and real store

On GitHub the checkout is a preview: every step works, no order is sent, nothing is charged, card details are never stored, and pixels do not load. In the preview, card `4000 0000 0000 0002` shows the "payment failed" message and any other valid test number succeeds.

On `lamaisondoree.com` the same files switch to the store through the module in [`backend/opencart`](backend/opencart/README.md).
