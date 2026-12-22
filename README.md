# La Maison Dorée, the website

Live preview: https://osamatalal.github.io/lmd-website-design/ (Arabic) and [/en/](https://osamatalal.github.io/lmd-website-design/en/) (English).

Built from the audit sheet: sections, copy, product names, cart, checkout and references. The site is plain HTML, CSS and JavaScript with no dependencies. `node build.mjs` writes every page.

| Where | What |
|---|---|
| `src/config.mjs` | Phone, address, opening hours, CR and VAT numbers, delivery fee, instalment terms, reviews, client photos, pixel ids. Lines marked `TODO` wait for the client. A `null` value hides its line on the site. |
| `src/data/catalog.txt` | 221 products: names in Arabic and English, category, colour, dimensions, scent, badges |
| `src/data/store.json` | SKU, price and stock taken from the store |
| `src/copy.mjs` | Product copy, FAQ, policies |
| `src/trust.mjs` | Ratings, key facts, service block, “will it fit”, what happens after the order, reviews, home picks |
| `src/pages.mjs`, `src/lib/ui.mjs` | Page templates and shared parts |
| `static/` | Styles, scripts, fonts, images |
| `backend/opencart/` | The OpenCart module: live prices, orders, payment, reminders, catalogue feed |
| `v2` to `v7`, `concepts`, `assets` | Earlier design rounds, kept for reference |

## Change something

1. Edit `src/config.mjs`, `src/data/catalog.txt` or `src/copy.mjs`.
2. Run `node build.mjs` (Node 18 or later).
3. Commit. GitHub Pages updates in about a minute.

To add a review or a photo from a client's home, fill `reviews` or `homes` in the config. Stars stay hidden until there is a real review. To see how ratings will look, open any page with `?demo=reviews`: every page then carries a notice that the ratings are examples, and this never runs on the real store.

## Preview and real store

On GitHub the checkout is a preview: every step works, no order is sent, nothing is charged, card details are never stored, and pixels do not load. In the preview, card `4000 0000 0000 0002` shows the "payment failed" message and any other valid test number succeeds.

On `lamaisondoree.com` the same files switch to the store through the module in [`backend/opencart`](backend/opencart/README.md).
