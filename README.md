# La Maison Dorée — responsive storefront prototype

A clickable, responsive prototype of the new La Maison Dorée store (Arabic, RTL), meant for client review before it is built on the real platform.

Live: https://osamatalal.github.io/lmd-website-design/

## v7 (audit version, 19 Dec)
- `v7/index.html`: one-page mockup built from the website audit sheet: framed product cards, category pages (`#cat/frag`, `#cat/best`…), complete outdoor set with checkboxes, Côte Noire brand block, product page (`#product`) and slide-in cart. Live: https://osamatalal.github.io/lmd-website-design/v7/

## Pages
- `index.html`: home
- `shop.html?c=best|cote-noire|candles|outdoor|gifts`: category pages with filters, sort, and search (`?q=`)
- `product.html?id=…`: product page (gallery, installments, delivery estimate by city, reviews, related products)
- `furniture.html`: indoor furniture, routed to WhatsApp instead of the cart
- `cart.html`, `checkout.html`: working cart (localStorage) and one-page checkout

## Notes
- Product names, prices and product photos come from lamaisondoree.com. Lifestyle photos are AI-generated from those product photos.
- Ratings and reviews are placeholders. Orders aren't sent anywhere.
- No build step: plain HTML/CSS/JS. Product data lives in `assets/data.js`.
