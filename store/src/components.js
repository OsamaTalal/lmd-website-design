/* Reusable pieces of markup. */
const ICONS = {
  menu: '<path d="M3 7h18M3 12h18M3 17h18"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21c.6-4 3.700-6 7.500-6s6.900 2 7.500 6"/>',
  heart: '<path d="M12 20.500S3.500 15.700 3.500 9.300A4.600 4.600 0 0 1 12 6.800a4.600 4.600 0 0 1 8.500 2.500c0 6.400-8.500 11.200-8.500 11.200Z"/>', bag: '<path d="M5 8.500h14l1 12H4l1-12Z"/><path d="M8.500 8.500V7a3.500 3.500 0 0 1 7 0v1.500"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', next: '<path d="m9 5 7 7-7 7"/>', down: '<path d="m5 9 7 7 7-7"/>', check: '<path d="m4.500 12.500 5 5 10-11"/>',
  compare: '<path d="M12 4v16M5 7h14M5 7l-2.500 6.500h5L5 7Zm14 0-2.500 6.500h5L19 7ZM8 20h8"/>', filter: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  zoom: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 5 5M11 8.500v5M8.500 11h5"/>', trash: '<path d="M4 7h16M9 7V4.500h6V7M6.500 7l1 13h9l1-13"/>', truck: '<path d="M2.500 6.500h11v10h-11zM13.500 10h4l3.500 3.500v3h-7.500"/><circle cx="7" cy="17.500" r="1.900"/><circle cx="17" cy="17.500" r="1.900"/>',
  tools: '<path d="m14 7 3-3 3 3-3 3-3-3Zm.500 2.500L5 19"/>', back: '<path d="M8 5 4 9l4 4"/><path d="M4 9h10a5.500 5.500 0 0 1 0 11H8"/>', shield: '<path d="M12 3.500 5 6v5.500c0 4.500 3 7.500 7 9 4-1.500 7-4.500 7-9V6l-7-2.500Z"/>',
  chat: '<path d="M4 20l1.300-4A8 8 0 1 1 8.500 19L4 20Z"/>', pin: '<path d="M12 21s7-6.500 7-11.500a7 7 0 0 0-14 0C5 14.500 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>', door: '<path d="M6 21V3.500h12V21M3.500 21h17M14.500 12v1.500"/>', play: '<path d="M8 5.500v13l10.500-6.500z"/>', image: '<path d="M4 5h16v14H4z"/><path d="m4 16 5-5 4 4 2.500-2.500L20 17"/>', gift: '<path d="M4 10h16v10H4zM3 6.500h18V10H3zM12 6.500V20M12 6.500S11 3 8.500 3.500 8 6.500 12 6.500Zm0 0S13 3 15.500 3.500 16 6.500 12 6.500Z"/>', lock: '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>'
};
const icon = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
const STAR = 'M10 1.600l2.600 5.300 5.800.800-4.200 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800L1.600 7.700l5.800-.800z';
const star = '<svg class="star" viewBox="0 0 20 20" aria-hidden="true"><path d="' + STAR + '"/></svg>';

/* ---------- images: they register themselves as the file downloads ---------- */
const IMG = window.IMG;
function picture(k, alt, w, h, extra = '') { return `<img data-k="${k}" alt="${esc(alt)}" width="${w}" height="${h}" decoding="async" ${extra}>`; }
function hydrate(root = document) {
  $$('img[data-k]:not([src])', root).forEach(im => {
    const src = IMG[im.dataset.k];
    if (src) { im.onload = () => im.classList.add('on'); im.onerror = () => missing(im); im.src = src; }
    else if (window.IMAGES_READY) missing(im);
  });
}
function missing(im) { im.classList.add('gone'); im.closest('.media, .pic, .thumb')?.classList.add('noimg'); }
window.onImage = k => $$(`img[data-k="${k}"]:not([src])`).forEach(im => hydrate(im.parentNode));
const put = (el, html) => { if (el) { el.innerHTML = html; hydrate(el); } };

/* ---------- rating ---------- */
const demoTag = () => CONFIG.demo ? `<span class="demo-tag">${L('تجريبي', 'Sample')}</span>` : '';
const starsRow = n => `<span class="stars" role="img" aria-label="${L(`${num(n, n % 1 ? 1 : 0)} من 5`, `${num(n, n % 1 ? 1 : 0)} out of 5`)}"><span aria-hidden="true">${star.repeat(5)}</span><span class="fill" style="width:${n * 20}%" aria-hidden="true">${star.repeat(5)}</span></span>`;
function ratingLine(p, tag = 'a') {
  const r = rating(p.id); if (!r.n) return '';
  const label = L(`التقييم ${num(r.avg, 1)} من 5، ${nReviews(r.n)}`, `Rated ${num(r.avg, 1)} out of 5, ${nReviews(r.n)}`);
  const inner = `<span aria-hidden="true">${star}<b>${num(r.avg, 1)}</b> <span class="muted">(${num(r.n)})</span></span>${demoTag()}`;
  return tag === 'a' ? `<a class="rate" href="#p-${p.id}-reviews" aria-label="${label}">${inner}</a>` : `<span class="rate"><span class="sr">${label}</span>${inner}</span>`;
}
const badgeHtml = b => `<span class="badge ${b[1]}">${b[0]}${b[2] && CONFIG.demo ? `<small>${L('تجريبي', 'Sample')}</small>` : ''}</span>`;
const priceHtml = v => { const w = wasPrice(v); return `<span class="price${w ? ' cut' : ''}">${money(v.price)}</span>${w ? ` <s><span class="sr">${L('السعر السابق', 'Was')}</span>${money(w)}</s>` : ''}`; };
const instalmentHtml = (h, long) => { const x = instalment(h); return x ? (long ? L(`أو قسّمها على ${CONFIG.instalments.parts} دفعات شهرية، كل دفعة ${money(x)} مع ${T(CONFIG.instalments.provider)}`, `Or ${CONFIG.instalments.parts} monthly payments of ${money(x)} with ${T(CONFIG.instalments.provider)}`) : L(`${CONFIG.instalments.parts} دفعات شهرية × ${money(x)}`, `${CONFIG.instalments.parts} monthly × ${money(x)}`)) : ''; };
const swatch = (c, cls = '') => `<span class="sw ${cls}" style="background:${DATA.colors[c][2]}"></span>`;
const coloursOf = p => [...new Set(p.variants.map(v => v.color).filter(Boolean))];
const sizesOf = p => [...new Set(p.variants.map(v => v.size).filter(Boolean))];

/* ---------- product card ---------- */
function card(p, v = p.variants[0]) {
  const name = T(p.name), second = v.img[1], cols = coloursOf(p), b = badges(p, null, CONFIG.badges.maxOnCard)[0], out = soldOut(p), many = p.variants.length > 1;
  const low = many ? p.variants.reduce((a, x) => x.price < a.price ? x : a, v) : v, inst = instalmentHtml(low.price), wished = S.wish.includes(p.id), cmp = S.cmp.includes(p.id);
  return `<article class="card${out ? ' out' : ''}">
  <div class="media">
    <a class="pics" href="#p-${v.id}" tabindex="-1" aria-hidden="true">${picture(v.img[0][0], '', 640, 640)}${second ? picture(second[0], '', 640, 640, 'class="alt" loading="lazy"') : ''}</a>
    ${b ? badgeHtml(b) : ''}
    <button class="round wish" data-act="wish" data-id="${p.id}" aria-pressed="${wished}" aria-label="${L('المفضلة', 'Wishlist')}: ${esc(name)}">${icon('heart')}</button>
    ${isFurniture(p) ? `<button class="round cmp" data-act="cmp" data-id="${p.id}" aria-pressed="${cmp}" aria-label="${L('قارن', 'Compare')}: ${esc(name)}">${icon('compare')}</button>` : ''}
  </div>
  <div class="card-body">
    <p class="brand" dir="ltr">${esc(p.brand)}</p>
    <h3><a href="#p-${v.id}">${esc(name)}</a></h3>
    ${ratingLine(p)}
    <p class="prices">${many && new Set(p.variants.map(x => x.price)).size > 1 ? `<span class="muted from">${L('من', 'From')}</span> ` : ''}${priceHtml(low)}</p>
    ${inst ? `<p class="inst">${inst}</p>` : ''}
    <p class="meta">${cols.length ? `<span class="sws" role="img" aria-label="${L('الألوان', 'Colours')}: ${cols.map(c => T(DATA.colors[c])).join(L('، ', ', '))}">${cols.slice(0, 4).map(c => swatch(c)).join('')}</span>` : ''}<span>${out ? L('غير متاح حاليًا', 'Unavailable now') : isPre(v) ? L('طلب مسبق', 'Pre-order') : L('الرياض: 1–3 أيام', 'Riyadh: 1–3 days')}</span></p>
    ${out ? `<a class="btn line add" href="#p-${v.id}">${L('شاهد البدائل', 'See alternatives')}</a>`
      : `<button class="btn line add" data-act="quick" data-id="${v.id}" aria-label="${many ? L('اختر وأضف', 'Choose and add') : L('أضف إلى السلة', 'Add to cart')}: ${esc(name)}">${many ? (cols.length > 1 && sizesOf(p).length > 1 ? L('اختر اللون والمقاس', 'Choose colour and size') : cols.length > 1 ? L('اختر اللون', 'Choose colour') : L('اختر الحجم', 'Choose size')) : L('أضف إلى السلة', 'Add to cart')}</button>`}
  </div></article>`;
}
const skeletonCard = () => `<div class="card sk" aria-hidden="true"><div class="media"></div><div class="card-body"><i></i><i></i><i></i><i class="b"></i></div></div>`;
function row(title, list, href, note = '') {
  if (!list.length) return '';
  const id = 'r' + Math.random().toString(36).slice(2, 7);
  return `<section class="wrap sec" aria-labelledby="${id}"><header class="head"><div><h2 id="${id}">${title}</h2>${note ? `<p class="muted">${note}</p>` : ''}</div>${href ? `<a class="more" href="${href}">${L('عرض الكل', 'See all')}</a>` : ''}</header>
  <div class="rail-box"><div class="rail" tabindex="0" role="group" aria-labelledby="${id}">${list.map(p => card(p)).join('')}</div><button class="round arrow prev" data-act="rail" data-dir="-1" aria-label="${L('السابق', 'Previous')}">${icon('next', 'flip')}</button><button class="round arrow nxt" data-act="rail" data-dir="1" aria-label="${L('التالي', 'Next')}">${icon('next')}</button></div></section>`;
}

/* ---------- clickable room ---------- */
const spotTip = v => `<div class="tip-pic pic">${picture(v.img[0][0], '', 640, 640)}</div><div class="tip-t"><p class="brand" dir="ltr">${esc(v.p.brand)}</p><b>${esc(T(v.p.name))}</b><p>${priceHtml(v)}</p>${v.dims ? `<p class="muted small">${dimsShort(v)}</p>` : ''}<a class="link" href="#p-${v.id}">${L('شاهد القطعة', 'View the piece')}</a></div>`;
const dimsShort = v => { const [w, , h] = v.dims; return [w && L(`العرض ${num(w, w % 1 ? 1 : 0)}`, `W ${num(w, w % 1 ? 1 : 0)}`), h && L(`الارتفاع ${num(h, h % 1 ? 1 : 0)}`, `H ${num(h, h % 1 ? 1 : 0)}`)].filter(Boolean).join(' × ') + L(' سم', ' cm'); };
function scene(img, w, h, spots, alt, eager) {
  const first = V[spots[0][0]];
  return `<div class="scene" data-scene><div class="media">${picture(img, alt, w, h, eager ? 'fetchpriority="high"' : 'loading="lazy"')}
  ${spots.map(([id, x, y], n) => `<button class="spot" style="left:${x}%;top:${y}%" data-act="spot" data-id="${id}" data-x="${x}" data-y="${y}" aria-pressed="${!n}" aria-label="${esc(T(V[id].p.name))}${comma()}${moneyText(V[id].price)}"><span>${icon('plus')}</span></button>`).join('')}</div>
  <div class="tip" aria-live="polite" data-tip>${spotTip(first)}</div></div>`;
}

/* ---------- pickers ---------- */
const stepper = (q, max, act, id) => `<div class="step" role="group" aria-label="${L('الكمية', 'Quantity')}"><button type="button" data-act="${act}" data-id="${id}" data-d="-1" aria-label="${L('أنقص واحدة', 'One less')}" ${q <= 1 ? 'disabled' : ''}>${icon('minus')}</button><output aria-live="polite">${q}</output><button type="button" data-act="${act}" data-id="${id}" data-d="1" aria-label="${L('زد واحدة', 'One more')}" ${q >= max ? 'disabled' : ''}>${icon('plus')}</button></div>`;
function options(v, act) {
  const p = v.p, cols = coloursOf(p), sizes = sizesOf(p); let h = '';
  if (cols.length) h += `<fieldset class="opt"><legend>${L('اللون', 'Colour')}: <b>${colourName(v)}</b></legend>${cols.length > 1 ? cols.map(c => { const t = p.variants.find(x => x.color === c && x.size === v.size); return `<button type="button" class="pick-c" data-act="${act}" data-id="${t ? t.id : ''}" data-fid="c-${c}" aria-pressed="${c === v.color}" ${t ? '' : 'disabled'} aria-label="${T(DATA.colors[c])}${t ? '' : L('، غير متوفر بهذا المقاس', ', not available in this size')}">${swatch(c, 'big')}<span>${T(DATA.colors[c])}</span></button>`; }).join('') : ''}</fieldset>`;
  if (sizes.length) h += `<fieldset class="opt"><legend>${L('المقاس', 'Size')}: <b>${sizeName(v)}</b></legend>${sizes.length > 1 ? sizes.map(s => { const t = p.variants.find(x => x.size === s && x.color === v.color) || p.variants.find(x => x.size === s); return `<button type="button" class="pick-s" data-act="${act}" data-id="${t.id}" data-fid="s-${s}" aria-pressed="${s === v.size}">${T(DATA.sizes[s])}<small>${moneyText(t.price)}</small></button>`; }).join('') : ''}</fieldset>`;
  return h;
}
const citySelect = (id, val = S.city) => `<select id="${id}" name="city" data-chg="city">${Object.entries(CITIES).map(([k, n]) => `<option value="${k}" ${k === val ? 'selected' : ''}>${T(n)}</option>`).join('')}</select>`;
const crumbs = list => `<nav class="crumbs" aria-label="${L('مسار التنقل', 'Breadcrumb')}"><a href="#home">${L('الرئيسية', 'Home')}</a>${list.map(([t, h]) => h ? `<a href="${h}">${t}</a>` : `<span aria-current="page">${t}</span>`).join('')}</nav>`;
const empty = (ic, title, text, btn, href) => `<div class="empty">${icon(ic, 'xl')}<h2>${title}</h2><p>${text}</p>${btn ? `<a class="btn" href="${href}">${btn}</a>` : ''}</div>`;
const waLink = (text, label, cls = 'btn line') => `<a class="${cls}" href="https://wa.me/${CONFIG.contact.whatsapp}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${icon('chat')}${label}</a>`;

/* ---------- size drawing, to scale, beside a 90 × 200 cm door ---------- */
function drawing(v) {
  const [w, d, h] = v.dims, n = x => num(x, x % 1 ? 1 : 0), door = isFurniture(v.p), dep = (d || 0) * .34, H0 = Math.max(h || 0, door ? 200 : 0) + dep;
  const W0 = w + dep + (door ? 90 + Math.max(20, w * .12) : 0), k = Math.min(500 / W0, 230 / H0), base = 262, s = x => x * k, x0 = door ? 76 : 330 - s(w + dep) / 2, y = base - s(h);
  const dx = s(dep), dy = s(dep) * .6, doorX = x0 + s(w) + dx + s(Math.max(20, w * .12)) + 30;
  return `<svg class="draw" viewBox="0 0 660 310" role="img" aria-label="${L(`رسم توضيحي: العرض ${n(w)} سم${d ? `، العمق ${n(d)} سم` : ''}، الارتفاع ${n(h)} سم`, `Drawing: width ${n(w)} cm${d ? `, depth ${n(d)} cm` : ''}, height ${n(h)} cm`)}">
  <path class="floor" d="M10 ${base}H650"/>
  <path class="side" d="M${x0} ${y}l${dx} ${-dy}h${s(w)}l${-dx} ${dy}zM${x0 + s(w)} ${y}l${dx} ${-dy}v${s(h)}l${-dx} ${dy}z"/><rect class="box" x="${x0}" y="${y}" width="${s(w)}" height="${s(h)}"/>
  <path class="ln" d="M${x0} ${base + 16}H${x0 + s(w)}M${x0} ${base + 10}v12M${x0 + s(w)} ${base + 10}v12M${x0 - 14} ${y}V${base}M${x0 - 20} ${y}h12M${x0 - 20} ${base}h12"/>
  <text x="${x0 + s(w) / 2}" y="${base + 38}" text-anchor="middle">${n(w)}</text><text x="${x0 - 20}" y="${y + s(h) / 2 + 6}" text-anchor="end">${n(h)}</text>
  ${d ? `<text x="${x0 + s(w) + dx / 2 + 8}" y="${base - dy / 2 + 20}" text-anchor="start">${n(d)}</text>` : ''}
  ${door ? `<path class="door" d="M${doorX} ${base}V${base - s(200)}h${s(90)}V${base}"/><text class="sm" x="${doorX + s(45)}" y="${base + 38}" text-anchor="middle">${L('باب 90 × 200', 'Door 90 × 200')}</text>` : ''}</svg>`;
}
