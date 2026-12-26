# La Maison Dorée store

`index.html` is the whole store in one file. It is built from `src/`:

    python3 store/build.py               # store/index.html
    python3 store/build.py --files DIR   # same page with images beside it

- `src/config.js`: badges, delivery, instalments, contact details. `demo: false` hides every sample review, badge and discount.
- `src/products.json`: products and variants. Prices are in halalas and include VAT. `dims` is width, depth, height in cm.
- `src/demo.js`: sample data, and `REAL_REVIEWS`, where real reviews go.
- "Only X left" appears only on variants with `stockConfirmed: true`, because the current stock figures come from the old site's purchase limit.
- Payment is simulated. Tracking events are pushed to `dataLayer` in GA4 format.
