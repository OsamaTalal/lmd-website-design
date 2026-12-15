# La Maison Dorée — responsive storefront prototype

A clickable, responsive prototype of the new La Maison Dorée store (Arabic, RTL), meant for client review before it is built on the real platform.

Live: https://osamatalal.github.io/lmd-website-design/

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
