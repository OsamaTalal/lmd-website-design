/* Page frame, routing and every interaction. */
const NAV = [['#c-furniture', ['الأثاث', 'Furniture']], ['#c-decor', ['الديكور والإضاءة', 'Decor and lighting']], ['#c-scent', ['العطور والورد', 'Fragrance and flowers']], ['#c-outdoor', ['الخارجية', 'Outdoor']], ['#gifts', ['الهدايا', 'Gifts']]];
let route = { page: 'home', q: {} }, shownCount = CONFIG.pageSize, byLink = false;
const scrolls = {}, shownBy = {};

/* ---------- frame ---------- */
function frame() {
  const co = route.page === 'checkout';
  document.documentElement.lang = S.lang; document.documentElement.dir = L('rtl', 'ltr');
  $('#skip').textContent = L('انتقل إلى المحتوى', 'Skip to content');
  $('#demo').setAttribute('aria-label', L('تنبيه البيانات التجريبية', 'Sample data notice')); $('#cmpbar').setAttribute('aria-label', L('القطع المختارة للمقارنة', 'Pieces picked to compare'));
  put($('#demo'), CONFIG.demo ? `<p><b>${L('بيانات تجريبية', 'Sample data')}</b><span>${L('التقييمات وما يحمل كلمة «تجريبي» للعرض فقط', 'Reviews and “Sample” tags are for display only')}</span></p>` : '');
  const logo = `<a class="logo" href="#home" aria-label="La Maison Dorée${comma()}${L('الرئيسية', 'Home')}">${window.LOGO}</a>`, langBtn = `<button class="ic lang" data-act="lang" lang="${L('en', 'ar')}" aria-label="${L('Switch to English', 'التبديل إلى العربية')}">${L('EN', 'ع')}</button>`;
  put($('#top'), co ? `<div class="wrap top slim"><a class="ic" href="#cart" aria-label="${L('العودة إلى السلة', 'Back to cart')}">${icon('next', 'flip')}</a>${logo}${langBtn}</div>`
    : `<div class="wrap top"><button class="ic only-m" data-act="menu" aria-label="${L('القائمة', 'Menu')}">${icon('menu')}</button>${logo}
    <button class="searchbtn" data-act="search">${icon('search')}<span>${L('ابحث عن كنبة أو عطر أو ماركة', 'Search sofas, fragrance, brands')}</span></button>
    <div class="icons">${langBtn}<a class="ic" href="#account" aria-label="${L('حسابي', 'Account')}">${icon('user')}</a><a class="ic" href="#wishlist" aria-label="${L('المفضلة', 'Wishlist')}${comma()}${S.wish.length}">${icon('heart')}<span class="n" ${S.wish.length ? '' : 'hidden'}>${S.wish.length}</span></a><button class="ic" data-act="minicart" aria-label="${L('السلة', 'Cart')}${comma()}${nItems(cartCount())}">${icon('bag')}<span class="n" ${cartCount() ? '' : 'hidden'}>${cartCount()}</span></button></div></div>
    <nav class="nav" aria-label="${L('الأقسام', 'Sections')}"><div class="wrap">${NAV.map(([h, t]) => `<a href="${h}" ${location.hash.split('?')[0] === h ? 'aria-current="page"' : ''}>${T(t)}</a>`).join('')}</div></nav>`);
  put($('#foot'), co ? '' : `<div class="wrap f-in"><div class="f-logo">${window.LOGO}<p>${L('أثاث وديكور وهدايا مختارة، من الرياض.', 'Selected furniture, decor and gifts, from Riyadh.')}</p></div>
    <nav aria-label="${L('روابط التسوق', 'Shop links')}"><h2>${L('تسوّق', 'Shop')}</h2>${Object.entries(SECTIONS).map(([k, s]) => `<a href="#c-${k}">${T(s)}</a>`).join('')}</nav>
    <nav aria-label="${L('المساعدة', 'Help')}"><h2>${L('المساعدة', 'Help')}</h2><a href="#help">${L('التوصيل والاسترجاع والدفع', 'Delivery, returns and payment')}</a><a href="#compare">${L('مقارنة القطع', 'Compare pieces')}</a><a href="#account">${L('حسابي وطلباتي', 'Account and orders')}</a>${CONFIG.demo ? `<a href="#states">${L('حالات التصميم (للمراجعة)', 'Design states (for review)')}</a>` : ''}</nav>
    <div><h2>${L('تواصل معنا', 'Contact')}</h2><a href="https://wa.me/${CONFIG.contact.whatsapp}" target="_blank" rel="noopener">${L('واتساب', 'WhatsApp')} <bdi dir="ltr">${CONFIG.contact.phone}</bdi></a><a href="mailto:${CONFIG.contact.email}"><bdi>${CONFIG.contact.email}</bdi></a><a href="${CONFIG.contact.map}" target="_blank" rel="noopener">${L('حي حطين، الطريق الدائري الشمالي الفرعي، الرياض', 'Hittin, Northern Ring Branch Road, Riyadh')}</a><p class="small">${L('السجل التجاري والرقم الضريبي', 'CR and VAT numbers')}: ${pending()}</p></div></div>`);
}
function counts() {
  const set = (sel, n) => $$(sel).forEach(e => { e.textContent = n; e.hidden = !n; });
  set('#top [href="#wishlist"] .n', S.wish.length); set('#top [data-act="minicart"] .n', cartCount());
  $('#top [data-act="minicart"]')?.setAttribute('aria-label', `${L('السلة', 'Cart')}${comma()}${nItems(cartCount())}`);
  const bar = $('#cmpbar'), show = S.cmp.length && ['c', 'r', 'search'].includes(route.page);
  bar.hidden = !show;
  if (show) put(bar, `<div><span class="cb">${S.cmp.map(id => `<span class="thumb">${picture(BY[id].variants[0].img[0][0], T(BY[id].name), 640, 640)}</span>`).join('')}</span><a class="btn" href="#compare">${L('قارن', 'Compare')} (${S.cmp.length})</a><button class="ic" data-act="cmpclear" aria-label="${L('إلغاء المقارنة', 'Clear compare')}">${icon('close')}</button></div>`);
}

/* ---------- routing: #home, #c-sofas?color=blue, #p-6723, #p-6723-reviews ---------- */
function parse() {
  const [path, qs] = decodeURIComponent(location.hash.slice(1) || 'home').split('?'), q = Object.fromEntries(new URLSearchParams(qs || '')), a = path.split('-');
  if (a[0] === 'p' && V[a[1]]) return { page: 'product', v: V[a[1]], reviews: a[2] === 'reviews', q };
  if (a[0] === 'c' && (SECTIONS[a[1]] || ['all', 'furniture'].includes(a[1])) || a[0] === 'r' && ROOMS[a[1]]) return { page: a[0], id: a[1], q };
  if (['home', 'gifts', 'search', 'cart', 'checkout', 'done', 'compare', 'wishlist', 'account', 'help'].includes(path) || path === 'states' && CONFIG.demo) return { page: path, q };
  return { page: 'missing', q };
}
const isList = r => ['c', 'r', 'gifts', 'search'].includes(r.page);
function go() {
  const old = route; closeSheet(); route = parse();
  if (route.page === 'done' && old.page === 'checkout' && !S.orders.length) route = parse();
  shownCount = !byLink && shownBy[location.hash] || CONFIG.pageSize;
  if (route.page === 'product') { G.i = 0; G.q = 1; G.max = 0; Object.assign(RF, { star: 0, photo: false, verified: false, sort: 'helpful', shown: CONFIG.reviewsPerPage }); }
  draw();
  const h = $('#main h1'); if (h) document.title = route.page === 'home' ? 'La Maison Dorée' : `${h.textContent} | La Maison Dorée`;
  if (route.reviews) $('#reviews').scrollIntoView(); else scrollTo(0, byLink ? 0 : scrolls[location.hash] || 0);
  if (byLink) (route.reviews ? $('#rev-h') : h)?.focus({ preventScroll: true });
  byLink = false;
  if (route.page === 'product') { const v = route.v; S.recent = [v.p.id, ...S.recent.filter(x => x !== v.p.id)].slice(0, 9); save(); track('view_item', [item(v)]); }
  if (route.page === 'checkout' && S.cart.length) track('begin_checkout', lines().map(l => item(l.v, l.q)));
  if (isList(route)) track('view_item_list', filterList(pool(route), route.q).slice(0, 12).map(x => item(x.v)), { item_list_name: route.id || route.page });
}
function draw() {
  frame(); const m = $('#main');
  put(m, isList(route) ? P.listing(route) : P[route.page](route));
  document.body.dataset.page = route.page;
  if (isList(route)) results(); if (route.page === 'product') watchBuy();
  counts(); ldjson(); fits();
}
function fits() { $$('.rail-box').forEach(b => { const r = $('.rail', b); b.classList.toggle('fits', r.scrollWidth <= r.clientWidth + 4); }); }
/* Redraws part of the page and puts keyboard focus back where it was. */
function keep(fn) { const a = document.activeElement, fid = a?.dataset?.fid, id = a?.id, act = a?.dataset?.act, d = a?.dataset; const key = fid ? `[data-fid="${CSS.escape(fid)}"]` : id ? '#' + CSS.escape(id) : act ? `[data-act="${act}"]${d.id ? `[data-id="${d.id}"]` : ''}${d.d ? `[data-d="${d.d}"]` : ''}` : ''; const y = scrollY; fn(); scrollTo(0, y); if (key) (sheet.open ? $(key, sheet) : $(key))?.focus({ preventScroll: true }); }
addEventListener('hashchange', go);
addEventListener('scroll', () => { scrolls[location.hash] = scrollY; }, { passive: true });
function setQ(q) { const s = new URLSearchParams(Object.entries(q).filter(([, v]) => v)).toString(), base = location.hash.split('?')[0]; route.q = q; try { history.replaceState(null, '', base + (s ? '?' + s : '')); } catch (e) { /* the frame may forbid it */ } shownCount = CONFIG.pageSize; results(); }
function results() {
  const r = route, res = filterList(pool(r), r.q), chips = chipsOf(r), part = res.slice(0, shownCount);
  $('#n').textContent = nItems(res.length); $('#fcount').textContent = chips.length ? ` (${chips.length})` : '';
  put($('#applied'), chips.map(([k, v, t]) => `<button class="chip on" data-act="unq" data-k="${k}" data-v="${esc(v)}" aria-label="${L('أزل', 'Remove')} ${t.replace(/<[^>]+>/g, '')}">${t}${icon('close')}</button>`).join('') + (chips.length > 1 ? `<button class="link" data-act="clearq">${L('امسح الكل', 'Clear all')}</button>` : ''));
  $('#grid').classList.toggle('none', !res.length);
  put($('#grid'), res.length ? part.map(x => card(x.p, x.v)).join('') : noResults(r));
  put($('#more'), res.length > part.length ? `<p class="small muted">${L(`${part.length} من ${res.length}`, `${part.length} of ${res.length}`)}</p><button class="btn line" data-act="more">${L('عرض المزيد', 'Show more')}</button>` : '');
  const b = $('#showN'); if (b) b.textContent = res.length ? L(`اعرض ${nItems(res.length)}`, `Show ${nItems(res.length)}`) : L('لا توجد نتائج', 'No results');
}

/* ---------- structured data ---------- */
function ldjson() {
  let g = [{ '@type': 'FurnitureStore', name: 'La Maison Dorée', url: 'https://www.lamaisondoree.com/', telephone: CONFIG.contact.phone, address: { '@type': 'PostalAddress', addressLocality: 'Riyadh', addressCountry: 'SA', streetAddress: 'Hittin, Northern Ring Branch Road' } }];
  if (route.page === 'product') {
    const v = route.v, p = v.p, stock = v.live.stock, live = REAL_REVIEWS[p.id] || [];
    const o = { '@type': 'Product', name: T(p.name), sku: v.sku, productID: v.id, brand: { '@type': 'Brand', name: p.brand }, color: colourName(v) || undefined, material: p.material ? T(p.material) : undefined, offers: { '@type': 'Offer', price: (v.price / 100).toFixed(2), priceCurrency: CONFIG.currency, availability: 'https://schema.org/' + (isPre(v) ? 'PreOrder' : stock > 0 ? 'InStock' : 'OutOfStock'), url: 'https://www.lamaisondoree.com/' } };
    if (v.dims) ['width', 'depth', 'height'].forEach((k, i) => { if (v.dims[i]) o[k] = { '@type': 'QuantitativeValue', value: v.dims[i], unitCode: 'CMT' }; });
    /* Ratings go to search engines only when they are real. Sample ones never do. */
    if (!CONFIG.demo && live.length) o.aggregateRating = { '@type': 'AggregateRating', ratingValue: rating(p.id).avg, reviewCount: live.length };
    g = [o, { '@type': 'BreadcrumbList', itemListElement: [[L('الرئيسية', 'Home')], [T(SECTIONS[p.section])], [T(p.name)]].map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0] })) }];
  }
  $('#ld').textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c');
}

/* ---------- sheet (one native dialog: traps focus, closes with Escape, returns focus) ---------- */
const sheet = $('#sheet');
function openSheet(title, body, cls = '', foot = '') {
  sheet.className = 'sheet ' + cls; sheet.setAttribute('aria-label', title);
  put(sheet, `<div class="sh"><header><h2>${title}</h2><button class="ic" data-act="close" aria-label="${L('إغلاق', 'Close')}">${icon('close')}</button></header><div class="sb">${body}</div>${foot ? `<footer>${foot}</footer>` : ''}</div>`);
  if (!sheet.open) sheet.showModal(); document.documentElement.classList.add('lock');
}
function closeSheet() { if (sheet.open) sheet.close(); }
sheet.addEventListener('close', () => { document.documentElement.classList.remove('lock'); $('video', sheet)?.pause(); });
sheet.addEventListener('mousedown', e => { if (e.target === sheet) closeSheet(); });

let toastT;
function toast(text, act = '', label = '') { const t = $('#toast'); t.innerHTML = `<span>${text}</span>${act ? `<button class="link" data-act="${act}">${label}</button>` : ''}`; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), act ? 8000 : 3500); }

/* ---------- cart ---------- */
function addToCart(v, q = 1) {
  const l = S.cart.find(x => x.id === v.id), had = l ? l.q : 0, now = Math.min(v.stock, had + q), added = now - had;
  if (!added) { toast(L('هذه أقصى كمية متاحة للطلب الآن، وهي في سلتك.', 'You already have the most we can sell right now in your cart.'), 'minicart', L('السلة', 'Cart')); return false; }
  if (l) l.q = now; else S.cart.push({ id: v.id, q: now });
  save(); counts(); track('add_to_cart', [item(v, added)]); return true;
}
function setQty(id, q) { const l = S.cart.find(x => x.id === id); if (l) l.q = Math.max(1, Math.min(V[id].stock, q)); save(); }
let undo = null;
function removeLine(id) { const i = S.cart.findIndex(x => x.id === id); if (i < 0) return; undo = [i, S.cart[i]]; track('remove_from_cart', [item(V[id], S.cart[i].q)]); S.cart.splice(i, 1); save(); counts(); toast(L(`حُذفت: ${esc(T(V[id].p.name))}`, `Removed: ${esc(T(V[id].p.name))}`), 'undo', L('تراجع', 'Undo')); }
function miniCart(added) {
  const t = totals();
  if (!t.ls.length) return openSheet(L('السلة', 'Cart'), empty('bag', L('سلتك فارغة', 'Your cart is empty'), L('أضف قطعة وستجدها هنا.', 'Add a piece and you will find it here.'), L('تصفّح الأثاث', 'Browse furniture'), '#c-furniture'), 'side');
  openSheet(added ? L('أضيفت إلى سلتك', 'Added to your cart') : L('السلة', 'Cart'), `<ul class="mini">${t.ls.map(l => `<li${added === l.id ? ' class="new"' : ''}><a class="thumb" href="#p-${l.id}" aria-label="${esc(T(l.v.p.name))}">${picture(l.v.img[0][0], '', 640, 640)}</a><span>${esc(T(l.v.p.name))}${variantName(l.v) ? `<small class="muted">${variantName(l.v)}</small>` : ''}${stepper(l.q, l.v.stock, 'mq', l.id)}</span><b>${money(l.v.price * l.q)}</b></li>`).join('')}</ul>`, 'side',
    `${t.toFree ? `<p class="free">${L(`أضف ${money(t.toFree)} ليصبح التوصيل مجانيًا`, `Add ${money(t.toFree)} for free delivery`)}</p>` : ''}<p class="mt"><span>${L('المجموع قبل التوصيل', 'Total before delivery')}</span><b>${money(t.sub)}</b></p><a class="btn wide" href="#checkout">${L('إتمام الطلب', 'Check out')}</a><a class="btn line wide" href="#cart">${L('عرض السلة والتوصيل', 'View cart and delivery')}</a>`);
}
let quickV = null;
function quick(v) {
  quickV = v; const many = v.p.variants.length > 1;
  if (!many) { if (addToCart(v)) miniCart(v.id); return; }
  openSheet(T(v.p.name), `<div class="qk"><div class="pic">${picture(v.img[0][0], T(v.p.name), 640, 640)}</div><div><p class="big">${priceHtml(v)}</p>${options(v, 'qv')}<p class="small">${v.stock < 1 ? L('نفد من المخزون', 'Sold out') : deliveryText(v.p, v, S.city)}</p><a class="link" href="#p-${v.id}">${L('كل تفاصيل القطعة', 'Full details')}</a></div></div>`, 'quick', `<button class="btn wide" data-act="qadd" data-fid="qadd" ${v.stock < 1 ? 'disabled' : ''}>${L('أضف إلى السلة', 'Add to cart')}${comma()}${money(v.price)}</button>`);
}
const refresh = () => keep(() => { if (route.page === 'cart' || route.page === 'checkout' && !S.cart.length) put($('#main'), P.cart()); else if (route.page === 'checkout') put($('#main'), P.checkout()); counts(); });

/* ---------- product page ---------- */
let barWatch;
function watchBuy() {
  barWatch?.disconnect(); const b = $('#main-add') || $('#buybox .acts'); if (!b) return;
  barWatch = new IntersectionObserver(([e]) => $('#sticky')?.classList.toggle('show', !e.isIntersecting && (innerWidth < 768 || e.boundingClientRect.top < innerHeight))); barWatch.observe(b);
  const s = $('#slides'); s.addEventListener('scroll', () => { const i = Math.round(Math.abs(s.scrollLeft) / s.clientWidth); if (i !== G.i) { G.i = i; $$('.thumbs button').forEach((x, n) => x.setAttribute('aria-current', n === i)); } }, { passive: true });
}
function setVariant(v) {
  route.v = v; G.q = 1; G.i = 0; try { history.replaceState(null, '', '#p-' + v.id); } catch (e) { /* ignore */ }
  keep(() => { put($('#gallery'), gallery(v)); put($('#buybox'), buybox(v)); put($('#specs'), specs(v)); put($('#sticky'), stickyBar(v)); watchBuy(); ldjson(); });
}
const redrawBuy = () => keep(() => { put($('#buybox'), buybox(route.v)); watchBuy(); });
const redrawReviews = () => keep(() => put($('#reviews'), reviewsSection(route.v.p)));
function writeReview(p) {
  openSheet(L('اكتب تقييمك', 'Write a review'), `<form data-sub="review" novalidate><p><b>${esc(T(p.name))}</b></p>
  <fieldset class="fld"><legend>${L('تقييمك', 'Your rating')}</legend><div class="pickstars">${[5, 4, 3, 2, 1].map(s => `<input type="radio" name="stars" id="s${s}" value="${s}" aria-describedby="r-stars"><label for="s${s}"><span class="sr">${count(s, 'نجمة واحدة', 'نجمتان', 'نجوم', 'نجمة', 'star', 'stars')}</span>${star}</label>`).join('')}</div><p class="err" id="r-stars"></p></fieldset>
  <div class="fld"><label for="r-title">${L('العنوان', 'Title')}</label><input id="r-title" name="title" maxlength="60" placeholder="${L('مثال: مريحة ومقاسها مناسب', 'e.g. Comfortable and the right size')}" aria-describedby="r-title-e"><p class="err" id="r-title-e"></p></div>
  <div class="fld"><label for="r-text">${L('رأيك بالتفصيل', 'Your review')}</label><textarea id="r-text" name="text" rows="4" maxlength="800" aria-describedby="r-text-e"></textarea><p class="err" id="r-text-e"></p></div>
  <div class="fld"><p class="small"><b>${L('صور القطعة في بيتك', 'Photos of it in your home')}</b> <span class="muted">${L('(اختياري، حتى 4)', '(optional, up to 4)')}</span></p><input id="r-ph" class="sr" type="file" accept="image/*" multiple data-chg="rfiles" aria-describedby="r-ph-e"><label for="r-ph" class="btn line">${icon('image')}${L('أضف صورًا', 'Add photos')}</label><div class="ph-row" id="r-prev"></div><p class="err" id="r-ph-e"></p></div>
  <button class="btn wide">${L('أرسل التقييم', 'Send review')}</button></form>`, 'write');
}

/* ---------- search ---------- */
function openSearch(q = '') {
  openSheet(L('البحث', 'Search'), `<form data-sub="search" role="search" class="sf"><label class="sr" for="q">${L('ابحث في المتجر', 'Search the store')}</label><input id="q" type="text" inputmode="search" autocomplete="off" enterkeyhint="search" value="${esc(q)}" data-inp="q" placeholder="${L('كنبة، فوّاحة، ماركة', 'Sofa, diffuser, brand')}"><button class="btn sq" aria-label="${L('ابحث', 'Search')}">${icon('search')}</button></form><div id="sug" aria-live="polite">${suggest(q)}</div>`, 'drop');
  $('#q').focus();
}
function suggest(q) {
  const t = q.trim();
  if (t.length < 2) { const rec = S.recent.map(id => BY[id]).filter(Boolean).slice(0, 3); return `<h3>${L('جرّب', 'Try')}</h3><div class="chips">${[['كنبة بيج', 'beige sofa'], ['شمعة', 'candle'], ['هدية زواج', 'wedding gift'], ['مرآة', 'mirror']].map(x => `<a class="chip" href="#search?q=${encodeURIComponent(T(x))}">${T(x)}</a>`).join('')}</div>${rec.length ? `<h3>${L('شاهدتها مؤخرًا', 'Recently viewed')}</h3>${sugList(rec)}` : ''}`; }
  const r = search(t); return r.length ? sugList(r.slice(0, 5)) + `<a class="btn line wide" href="#search?q=${encodeURIComponent(t)}">${L('كل النتائج', 'All results')} (${r.length})</a>` : `<p>${L(`لا توجد نتائج لـ «${esc(t)}». جرّب «كنبة» أو «شمعة».`, `Nothing for “${esc(t)}”. Try “sofa” or “candle”.`)}</p>`;
}
const sugList = l => `<ul class="sugs">${l.map(p => `<li><a href="#p-${p.id}"><span class="thumb">${picture(p.variants[0].img[0][0], '', 640, 640)}</span><span><b>${esc(T(p.name))}</b><small class="muted" dir="ltr">${esc(p.brand)}</small>${ratingLine(p, 'span')}</span><span>${priceHtml(p.variants[0])}</span></a></li>`).join('')}</ul>`;

/* ---------- checkout ---------- */
const digits = s => String(s || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d]/g, '').replace(/^(00)?966/, '0').replace(/^0?5/, '05');
const RULES = {
  phone: v => /^05\d{8}$/.test(digits(v)) ? '' : phoneError(), rphone: v => /^05\d{8}$/.test(digits(v)) ? '' : phoneError(),
  name: v => v?.trim().length > 1 ? '' : L('اكتب اسمك ليعرفك فريق التوصيل.', 'Enter your name so the delivery team can find you.'), rname: v => v?.trim().length > 1 ? '' : L('اكتب اسم المستلم.', 'Enter the recipient’s name.'),
  district: v => v?.trim().length > 1 ? '' : L('اكتب اسم الحي.', 'Enter the district.'), address: v => v?.trim().length > 3 ? '' : L('اكتب الشارع ورقم المبنى.', 'Enter the street and building number.')
};
function validate() {
  const need = ['phone', 'name', ...(CO.ship === 'home' ? ['district', 'address', ...(S.form.gift ? ['rname', 'rphone'] : [])] : [])]; CO.err = {};
  for (const k of need) { const e = RULES[k](S.form[k]); if (e) CO.err[k] = e; }
  if (totals(CO.ship === 'pickup').later && !CO.agree) CO.err.agree = L('وافق على شرط الطلب المسبق لتكمل.', 'Accept the pre-order condition to continue.');
  return Object.keys(CO.err)[0];
}
function pay() {
  if (CO.busy) return; CO.fail = ''; const bad = validate();
  if (bad) { put($('#main'), P.checkout()); $('#f-' + bad)?.focus(); return; }
  const t = totals(CO.ship === 'pickup'), its = t.ls.map(l => item(l.v, l.q));
  track('add_payment_info', its, { payment_type: CO.pay }); CO.busy = true; put($('#main'), P.checkout());
  setTimeout(() => {
    CO.busy = false; if (route.page !== 'checkout') return;
    if (CO.outcome === 'bad') { CO.fail = failText(); window.dataLayer.push({ event: 'payment_failed', payment_type: CO.pay }); put($('#main'), P.checkout()); const a = $('#payfail'); a.scrollIntoView({ block: 'center' }); a.focus({ preventScroll: true }); return; }
    const id = 'LMD-DEMO-' + String(Date.now()).slice(-6);
    S.orders.unshift({ id, date: new Date().toISOString().slice(0, 10), items: t.ls.map(l => [l.id, l.q]), total: t.total, now: t.now, phone: digits(S.form.phone), pickup: CO.ship === 'pickup', quote: t.quote });
    track('purchase', its, { transaction_id: id, value: t.total / 100, shipping: t.fee / 100, tax: t.vat / 100 });
    S.cart = []; S.wrap = false; S.card = ''; CO.agree = false; save(); byLink = true; location.hash = '#done';
  }, 1300);
}

/* ---------- click actions ---------- */
const ACT = {
  lang() { S.lang = L('en', 'ar'); save(); closeSheet(); keep(draw); document.title = 'La Maison Dorée'; $('[data-act="lang"]')?.focus({ preventScroll: true }); },
  menu() { openSheet(L('القائمة', 'Menu'), `<nav class="menu">${NAV.map(([h, t]) => `<a href="${h}">${T(t)}</a>`).join('')}<hr>${Object.entries(ROOMS).map(([k, r]) => `<a class="sub" href="#r-${k}">${T(r)}</a>`).join('')}<hr><a class="sub" href="#compare">${L('المقارنة', 'Compare')}</a><a class="sub" href="#help">${L('التوصيل والاسترجاع', 'Delivery and returns')}</a></nav>`, 'side start'); },
  search() { openSearch(); }, close: closeSheet, minicart() { $('#toast').classList.remove('on'); if (route.page === 'cart') { closeSheet(); scrollTo(0, 0); } else miniCart(); },
  wish(b) {
    const id = b.dataset.id, on = !S.wish.includes(id); S.wish = on ? [id, ...S.wish] : S.wish.filter(x => x !== id); save(); $$(`[data-act="wish"][data-id="${id}"]`).forEach(x => x.setAttribute('aria-pressed', on));
    if (on) track('add_to_wishlist', [item(BY[id].variants[0])]); toast(on ? L('حُفظت في المفضلة', 'Saved to your wishlist') : L('أزيلت من المفضلة', 'Removed from your wishlist')); counts(); if (route.page === 'wishlist') { put($('#main'), P.wishlist()); $('#main h1').focus(); } if (route.page === 'product' && id === route.v.p.id) redrawBuy();
  },
  cmp(b) {
    const id = b.dataset.id, on = !S.cmp.includes(id);
    if (on && S.cmp.length >= CONFIG.maxCompare) return toast(L(`يمكنك مقارنة ${CONFIG.maxCompare} قطع كحد أقصى. أزل واحدة أولًا.`, `You can compare up to ${CONFIG.maxCompare} pieces. Remove one first.`));
    S.cmp = on ? [...S.cmp, id] : S.cmp.filter(x => x !== id); save(); $$(`[data-act="cmp"][data-id="${id}"]`).forEach(x => x.setAttribute('aria-pressed', on)); counts(); if (route.page === 'compare') { put($('#main'), P.compare()); $('#main h1').focus(); }
  },
  cmpclear() { S.cmp = []; save(); $$('[data-act="cmp"]').forEach(x => x.setAttribute('aria-pressed', false)); counts(); },
  rail(b) { const r = $('.rail', b.parentNode); r.scrollBy({ left: b.dataset.dir * r.clientWidth * .8 * L(-1, 1), behavior: 'smooth' }); },
  spot(b) {
    const s = b.closest('[data-scene]'), tip = $('[data-tip]', s), x = +b.dataset.x, y = +b.dataset.y;
    $$('.spot', s).forEach(o => o.setAttribute('aria-pressed', o === b)); put(tip, spotTip(V[b.dataset.id]));
    tip.style.setProperty('--x', x + '%'); tip.style.setProperty('--y', y + '%'); tip.className = `tip open ${x > 55 ? 'l' : 'r'} ${y > 50 ? 'u' : 'd'}`;
  },
  look(b) { keep(() => { $$('[data-act="look"]').forEach(x => x.setAttribute('aria-pressed', x === b)); put($('#look'), lookHtml(+b.dataset.i)); }); },
  quick(b) { quick(V[b.dataset.id]); }, qv(b) { keep(() => quick(V[b.dataset.id])); }, qadd() { if (addToCart(quickV)) miniCart(quickV.id); },
  variant(b) { setVariant(V[b.dataset.id]); },
  pq(b) { G.q = Math.max(1, Math.min(route.v.stock, G.q + +b.dataset.d)); G.max = 1; redrawBuy(); },
  add(b) { const v = V[b.dataset.id]; if (addToCart(v, G.q)) miniCart(v.id); },
  buynow(b) { const v = V[b.dataset.id]; if (S.cart.some(l => l.id === v.id) || addToCart(v, G.q)) { byLink = true; location.hash = '#checkout'; } },
  slide(b) { const s = $('#slides'); s.children[+b.dataset.i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' }); },
  zoom(b) { openSheet(L('الصورة', 'Photo'), `<div class="zoom" id="zoom">${picture(b.dataset.k, $('img', b)?.alt || '', 640, 640)}</div>`, 'full', `<button class="btn line" data-act="zin" data-fid="zin" aria-pressed="false">${icon('zoom')}<span>${L('تكبير', 'Zoom in')}</span></button>`); },
  zin(b) { const z = $('#zoom'), on = z.classList.toggle('in'); b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? L('تصغير', 'Zoom out') : L('تكبير', 'Zoom in'); if (on) { z.scrollLeft = (z.scrollWidth - z.clientWidth) / 2 * L(-1, 1); z.scrollTop = (z.scrollHeight - z.clientHeight) / 2; } },
  toreviews(b, e) { e.preventDefault(); $('#reviews').scrollIntoView({ behavior: 'smooth' }); $('#rev-h').focus({ preventScroll: true }); },
  cq(b) { setQty(b.dataset.id, S.cart.find(l => l.id === b.dataset.id).q + +b.dataset.d); refresh(); }, mq(b) { setQty(b.dataset.id, S.cart.find(l => l.id === b.dataset.id).q + +b.dataset.d); counts(); keep(() => miniCart()); if (route.page === 'checkout') refresh(); },
  remove(b) { removeLine(b.dataset.id); refresh(); $('#main h1').focus({ preventScroll: true }); }, undo() { if (undo) S.cart.splice(undo[0], 0, undo[1]); undo = null; save(); $('#toast').classList.remove('on'); refresh(); },
  later(b) { const p = V[b.dataset.id].p; if (!S.wish.includes(p.id)) S.wish.unshift(p.id); S.cart = S.cart.filter(l => l.id !== b.dataset.id); save(); refresh(); toast(L('نُقلت إلى المفضلة', 'Moved to your wishlist')); },
  outcome(b) { CO.outcome = b.dataset.v; refresh(); },
  more() { const n = shownCount; shownCount += CONFIG.pageSize; shownBy[location.hash] = shownCount; results(); $$('#grid h3 a')[n]?.focus({ preventScroll: true }); },
  filters() { openSheet(L('تصفية النتائج', 'Filter results'), filterForm(route, 'sheet'), 'filter', `<button class="btn wide" data-act="close" id="showN"></button>`); results(); },
  unq(b) { const q = { ...route.q }, k = b.dataset.k, v = b.dataset.v; q[k] = v ? list(q[k]).filter(x => x !== v).join(',') : ''; setQ(q); syncFilters(); $('#n').parentNode.querySelector('select').focus({ preventScroll: true }); },
  clearq() { setQ(route.q.q ? { q: route.q.q } : {}); keep(draw); }, pickq(b) { const { k, v } = b.dataset; setQ({ ...route.q, [k]: route.q[k] === v ? '' : v }); $$(`[data-act="pickq"][data-k="${k}"]`).forEach(x => x.setAttribute('aria-pressed', route.q[k] === x.dataset.v)); },
  rstar(b) { const s = +b.dataset.s; RF.star = RF.star === s ? 0 : s; RF.shown = CONFIG.reviewsPerPage; redrawReviews(); }, rphoto() { RF.photo = !RF.photo; redrawReviews(); }, rver() { RF.verified = !RF.verified; redrawReviews(); },
  rmore() { const n = RF.shown; RF.shown += CONFIG.reviewsPerPage; put($('#rev-list'), reviewList(route.v.p)); const li = $$('.rev-ul > li')[n]; if (li) { li.tabIndex = -1; li.focus({ preventScroll: true }); } }, rclear() { Object.assign(RF, { star: 0, photo: false, verified: false }); redrawReviews(); $('#rev-h').focus({ preventScroll: true }); },
  helpful(b) { const id = b.dataset.id; S.voted = S.voted.includes(id) ? S.voted.filter(x => x !== id) : [...S.voted, id]; save(); keep(() => put($('#rev-list'), reviewList(route.v.p))); }, write(b) { writeReview(BY[b.dataset.id]); }
};
function syncFilters() { const a = $('.plp aside'); if (a) put(a, filterForm(route, 'side')); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (b && !b.disabled) return ACT[b.dataset.act]?.(b, e);
  const a = e.target.closest('a[href^="#"]'); if (a && a.id !== 'skip') { byLink = true; if (a.getAttribute('href') === location.hash) { e.preventDefault(); go(); } }
  if (!e.target.closest('[data-scene]')) $$('.tip.open').forEach(t => t.classList.remove('open'));
});
const CHG = {
  city(s) { S.city = s.value; save(); if (route.page === 'product') redrawBuy(); else refresh(); },
  sort(s) { setQ({ ...route.q, sort: s.value }); },
  filter(i) { const f = i.form, q = { ...route.q }; const names = new Set($$('input', f).map(x => x.name)); names.forEach(n => { const els = $$(`input[name="${n}"]`, f); q[n] = els[0].type === 'checkbox' ? (n === 'del' && i.name === 'del' && i.checked ? i.value : els.filter(x => x.checked).map(x => x.value).join(',')) : els[0].value > 0 ? els[0].value : ''; }); if (i.name === 'del') $$('input[name="del"]', f).forEach(x => { x.checked = x.value === q.del; }); setQ(q); if (sheet.open) syncFilters(); },
  wrap(i) { S.wrap = i.checked; save(); refresh(); }, gift(i) { S.form.gift = i.checked; save(); refresh(); }, ship(i) { CO.ship = i.value; refresh(); }, pay(i) { CO.pay = i.value; refresh(); }, agree(i) { CO.agree = i.checked; if (i.checked) { delete CO.err.agree; $('#e-agree').textContent = ''; } },
  rstar(s) { RF.star = +s.value; RF.shown = CONFIG.reviewsPerPage; redrawReviews(); }, rsort(s) { RF.sort = s.value; redrawReviews(); },
  rfiles(i) { const fs = [...i.files], ok = fs.filter(f => f.type.startsWith('image/')).slice(0, 4); $('#r-ph-e').textContent = fs.length > 4 ? L('اخترنا أول 4 صور فقط.', 'Only the first 4 photos were kept.') : ok.length < fs.length ? L('اختر ملفات صور فقط.', 'Choose image files only.') : ''; const box = $('#r-prev'); box.textContent = ''; ok.forEach(f => { const im = new Image(); im.src = URL.createObjectURL(f); im.alt = f.name; im.width = im.height = 72; im.className = 'on'; box.append(im); }); }
};
document.addEventListener('change', e => { const c = e.target.dataset?.chg; if (c) CHG[c](e.target); });
let sT;
document.addEventListener('input', e => {
  const t = e.target, k = t.dataset?.inp;
  if (k === 'form') { S.form[t.name] = t.value; save(); if (CO.err[t.name] && !RULES[t.name]?.(t.value)) mark(t, ''); }
  if (k === 'card') { S.card = t.value; save(); $('#card-n').textContent = `${200 - t.value.length} ${L('حرفًا متبقيًا', 'characters left')}`; }
  if (k === 'q') { clearTimeout(sT); sT = setTimeout(() => { if ($('#sug')) put($('#sug'), suggest(t.value)); }, 120); }
});
function mark(t, msg) { const f = t.closest('.fld'), id = t.name; if (msg) CO.err[id] = msg; else delete CO.err[id]; f.classList.toggle('bad', !!msg); t.toggleAttribute('aria-invalid', false); if (msg) t.setAttribute('aria-invalid', 'true'); $('.err', f).textContent = msg; }
document.addEventListener('focusout', e => { const k = e.target.dataset?.blur; if (k && e.target.value && RULES[k]) mark(e.target, RULES[k](e.target.value)); });
const SUB = {
  none() {}, pay, search() { const q = $('#q').value.trim(); if (!q) return $('#q').focus(); window.dataLayer.push({ event: 'search', search_term: q }); byLink = true; const h = '#search?q=' + encodeURIComponent(q); if (h === location.hash) go(); else location.hash = h; },
  door(f) { const v = V[f.dataset.id], w = +f.door.value, need = Math.min(v.dims[1], v.dims[2]), o = $('#door-r'); if (!w) { o.className = 'no'; o.textContent = L('اكتب العرض بالسنتيمتر.', 'Enter the width in centimetres.'); return; } const ok = w >= need + 5, tight = !ok && w >= need;
    o.className = ok ? 'ok' : 'no'; o.textContent = ok ? L(`غالبًا تمر: أضيق جهة في القطعة ${num(need)} سم. تأكد أيضًا من لفّات الممر وارتفاع المصعد.`, `Likely to fit: the narrowest side is ${num(need)} cm. Also check corridor turns and lift height.`) : tight ? L(`ضيق جدًا: أضيق جهة ${num(need)} سم. اسألنا قبل الطلب.`, `Very tight: the narrowest side is ${num(need)} cm. Ask us before ordering.`) : L(`لا تمر: أضيق جهة ${num(need)} سم. تواصل معنا لنقترح بديلًا.`, `It will not fit: the narrowest side is ${num(need)} cm. Contact us for an alternative.`); },
  review(f) {
    const stars = $('input[name="stars"]:checked', f), e = { 'r-stars': stars ? '' : L('اختر عدد النجوم.', 'Choose a star rating.'), 'r-title-e': f.title.value.trim().length > 2 ? '' : L('اكتب عنوانًا قصيرًا من 3 أحرف على الأقل.', 'Write a short title of at least 3 characters.'), 'r-text-e': f.text.value.trim().length > 9 ? '' : L('اكتب جملة واحدة على الأقل عن تجربتك.', 'Write at least one sentence about your experience.') };
    for (const k in e) { $('#' + k).textContent = e[k]; $('#' + k).closest('.fld').classList.toggle('bad', !!e[k]); }
    f.title.toggleAttribute('aria-invalid', !!e['r-title-e']); f.text.toggleAttribute('aria-invalid', !!e['r-text-e']);
    if (e['r-stars']) return $('#s5').focus(); if (e['r-title-e']) return f.title.focus(); if (e['r-text-e']) return f.text.focus();
    window.dataLayer.push({ event: 'review_submitted', item_id: route.v.p.id, rating: +stars.value });
    openSheet(L('وصلنا تقييمك', 'We have your review'), `<div class="empty">${icon('check', 'xl')}<p role="status">${L('شكرًا لك، سيظهر تقييمك بعد المراجعة', 'Thank you. Your review will appear once it is checked.')}</p><button class="btn" data-act="close">${L('إغلاق', 'Close')}</button></div>`, 'write');
  }
};
document.addEventListener('submit', e => { const f = e.target.closest('[data-sub]'); if (f) { e.preventDefault(); SUB[f.dataset.sub](f); } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') $$('.tip.open').forEach(t => t.classList.remove('open'));
  if (e.target.id === 'slides' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); e.target.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * e.target.clientWidth, behavior: 'smooth' }); }
});
let wide = innerWidth > 767; addEventListener('resize', () => { fits(); const w = innerWidth > 767; if (w !== wide) { wide = w; if (route.page === 'home') draw(); } });
S.cart = S.cart.filter(l => V[l.id] && V[l.id].stock > 0); S.cmp = S.cmp.filter(id => BY[id]); byLink = !!location.hash.slice(1);
go();
