{
const D = window.LMD, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], R = document.body.dataset.root;
/* The product card. One template, used by build.mjs when it writes the pages and by lp.js for the lists it draws in the browser.
   build.mjs copies this file into lp.js, so keep it free of imports.
   o: { id, pid, n: name, b: brand, p: price in halalas, g: [[picture, type]], t: [x, y, words] for the drawn note, s: small line, sw: colour circles, best, pre, few: choose a colour first, r: [stars, count] from real buyers }
   k: { R: way to the site's root, ic: icon by name, wa: text → WhatsApp link, sar: price, esc, sale: online ordering is on, place: [stars, count] of the showroom on Google } */
/* the drawn note: a curved line leaves the piece and ends in an arrow at the words. It is an inked shape, so its width varies as a pen's does */
const ink = ([x, y, a, b], i = 0, B = 1.9) => {
  const ex = a + (x - a) * .1, ey = b - 5, dx = ex - x, dy = ey - y, d = Math.hypot(dx, dy) || 1; let nx = -dy / d, ny = dx / d;
  if (nx * ((x + ex) / 2 - 50) < 0) { nx = -nx; ny = -ny; }
  const h = Math.min(d * .3, 9), c1 = [x + dx * .2 + nx * h * 1.15, y + dy * .2 + ny * h * 1.15], c2 = [x + dx * .72 + nx * h * .75, y + dy * .72 + ny * h * .75];
  const on = (t, k) => { const u = 1 - t; return u ** 3 * [x, y][k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t ** 3 * [ex, ey][k]; }, at = t => [on(t, 0) + Math.sin(t * 9 + i * 2) * .12, on(t, 1) + Math.cos(t * 7 + i) * .12];
  const L = [], M = [], N = 14;
  for (let q = 0; q <= N; q++) {
    const t = q / N, [px, py] = at(t), [qx, qy] = at(Math.min(1, t + .02)), [ox, oy] = at(Math.max(0, t - .02)), g = Math.hypot(qx - ox, qy - oy) || 1;
    const w = B * (.14 + .2 * Math.sin(Math.PI * Math.min(.97, t * .9 + .05)) ** .8 + .04 * Math.sin(t * 11 + i)), sx = (qy - oy) / g * w, sy = (qx - ox) / g * w;
    L.push([px - sx, py + sy]); M.unshift([px + sx, py - sy]);
  }
  const e = at(1), p = at(.9), an = Math.atan2(e[1] - p[1], e[0] - p[0]), xy = v => v.map(n => +n.toFixed(1)).join(' ');
  const barb = (s, l) => { const z = an + Math.PI + s, k = Math.sign(s) * .4, n = [Math.cos(z + 1.57), Math.sin(z + 1.57)], T = [e[0] + Math.cos(z) * l, e[1] + Math.sin(z) * l], m = [(e[0] + T[0]) / 2 + n[0] * k, (e[1] + T[1]) / 2 + n[1] * k], w = .28 * B; return `M${xy([e[0] + n[0] * w, e[1] + n[1] * w])}Q${xy([m[0] + n[0] * w, m[1] + n[1] * w])} ${xy(T)}Q${xy([m[0] - n[0] * w, m[1] - n[1] * w])} ${xy([e[0] - n[0] * w, e[1] - n[1] * w])}Z`; };
  return `<path d="M${[...L, ...M].map(xy).join('L')}Z${barb(.52, 2.9 * B ** .7)}${barb(-.44, 2.5 * B ** .7)}"/>`;
};
const note = t => { if (!t) return ''; const x = 8 + t[0] * .84, y = 4 + t[1] * .84, a = Math.min(64, Math.max(36, x < 50 ? x + 16 : x - 16)); return `<span class="nt1" aria-hidden="true"><svg viewBox="0 0 100 116">${ink([x, y, a, 104])}</svg><b style="left:${a.toFixed(1)}%">${t[2]}</b></span>`; };
/* until buyers rate a piece, the card shows what visitors gave the showroom on Google, and says so */
const rating = (r, k) => (r ? `<span class="rt">${k.ic('star')}<bdi>${r[0].toFixed(1)}</bdi><small>(${r[1]})</small></span>` : `<span class="rt" title="تقييم المعرض على Google من ${k.place[1]} زائرًا">${k.ic('star')}<bdi>${k.place[0]}</bdi><small>المعرض<s> على <bdi>Google</bdi></s></small></span>`);
const cardOf = (o, k, x = '') => {
  const h = `${k.R}p/${o.pid || o.id}/`, g = o.g.length > 1 ? o.g.slice(0, 4) : [o.g[0], [o.g[0][0], 'z']], alt = g[1], n = k.esc(o.n), im = q => `<img src="${k.R}files/${q}.webp" alt="" width="640" height="640" decoding="async" loading="lazy">`;
  return `<li class="card"${x}><div class="pic"><a class="rl-s" href="${h}" tabindex="-1" aria-hidden="true">${g.map(([q, t], i) => `<span class="f-${t}">${im(q)}${i || t === 'p' ? '' : note(o.t)}</span>`).join('')}</a><span class="alt f-${alt[1]}" aria-hidden="true">${im(alt[0])}</span><button type="button" class="arw nx" data-step="1" tabindex="-1" aria-hidden="true">${k.ic('prev')}</button><button type="button" class="arw pv" data-step="-1" tabindex="-1" aria-hidden="true" disabled>${k.ic('prev')}</button><span class="dots" aria-hidden="true">${g.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span></div>
${o.best ? `<span class="bdg"><svg viewBox="0 0 80 80" aria-hidden="true"><use href="${k.R}files/s.svg#laurel"/></svg><b>الأكثر<br>مبيعًا</b></span>` : o.pre ? '<span class="bdg pre">طلب مسبق</span>' : ''}<a class="wac" data-order="${o.id}" href="${k.wa(`السلام عليكم، أرغب في طلب ${o.n} (رقم ${o.id}).`)}" target="_blank" rel="noopener" aria-label="اطلب ${n} عبر واتساب">${k.ic('wa')}</a>
<div class="cb"><p class="br"><bdi lang="en">${k.esc(o.b)}</bdi>${rating(o.r, k)}</p><div class="ch"><h3><a href="${h}">${n}</a></h3><i class="go" aria-hidden="true">${k.ic('prev')}</i></div><p class="sp"><span>${o.s || ''}</span>${o.sw ? `<span class="sw">${o.sw.map(c => `<i style="background:${c}"></i>`).join('')}</span>` : ''}</p>
<div class="cf"><p class="pr">${k.sar(o.p)}${o.u ? ' للمتر المربع' : ''}</p><p class="tb4">${o.u ? 'يُطبع بالمقاس الذي تطلبه' : o.pre ? 'تصل خلال 4 إلى 7 أشهر' : k.sale ? `أو 4 × <b>${k.num(Math.round(o.p / 4))}</b><s> مع</s> <svg class="tby" viewBox="${k.tabby}" role="img" aria-label="تابي"><use href="${k.R}files/s.svg#tabby"/></svg>` : 'السعر شامل الضريبة'}</p>
<div class="cb-b">${o.pre || o.few ? `<a class="ad" href="${h}">${o.pre ? 'اطلبها مسبقًا' : o.sw && o.sw.length > 1 ? 'اختر اللون' : 'اختر النوع'}</a>` : `<button type="button" class="ad" data-add="${o.id}" aria-label="أضف ${n} إلى السلة">${k.ic('bag')}<span>أضف للسلة</span></button>${k.sale ? `<button type="button" class="qk" data-now="${o.id}" aria-label="اشترِ ${n} الآن">${k.ic('bolt')}<span>شراء سريع</span></button>` : ''}`}</div></div></div></li>`;
};

/* the pieces this page knows: the shop's own (data.js), the one this page is about (IT), and any piece put in the cart on another page, remembered with its name and price */
const V = {}, learn = l => { for (const [id, p] of Object.entries(l)) { D.p[id] ||= p; for (const v of p.v) V[v.id] = { ...v, pid: id, n: p.n, f: p.f }; } };
const kept = () => { try { return JSON.parse(localStorage.getItem('lmd-lp-items')) || {}; } catch { return {}; } };
const own = new Set(Object.keys(D.p)); learn(D.p); learn(Object.fromEntries(Object.entries(kept()).filter(([id]) => !own.has(id)))); if (window.IT) { for (const id in window.IT) delete D.p[id]; learn(window.IT); }
const pic = k => window.IMG?.[k] || `${R}files/${k}.webp`, ic = n => `<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${D.i[n]}</svg>`;
const num = h => (h / 100).toLocaleString('en-US', { minimumFractionDigits: h % 100 ? 2 : 0, maximumFractionDigits: 2 }), sar = h => `<span class="sar"><bdi>${num(h)}</bdi> ر.س</span>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches, online = D.on !== 'off';
/* the preview joins all pages in one file and moves between them itself; a real host just opens the address */
const go = u => (window.lmdGo ? window.lmdGo(u) : location.assign(u));
let main;   // the page's own part, set in start()

/* The page a visitor lands on first gives the code that ends every WhatsApp message, with the ad's name (utm_content or utm_campaign): OUT-sofa1.
   It stays for the visit, because WhatsApp does not say which ad a chat came from */
const mem = {}, keep = (k, v) => { if (v !== undefined) { mem[k] = v; try { sessionStorage.setItem(k, v); } catch {} } try { return sessionStorage.getItem(k) || mem[k] || ''; } catch { return mem[k] || ''; } };
const q = new URLSearchParams(location.search), ad = (q.get('utm_content') || q.get('utm_campaign') || '').replace(/[^\w-]/g, '').slice(0, 24);
const tail = code => { const f = keep('lmd-from') || 'WEB'; return `رمز الصفحة: ${code && f.startsWith('WEB') ? code + f.slice(3) : f}`; };
const waLink = (t, code) => `https://wa.me/${D.wa}?text=${encodeURIComponent(`${t}\n${tail(code)}`)}`;
const bare = a => new URL(a.href).searchParams.get('text').replace(/\nرمز الصفحة: .*$/, '');
const CODE = { outdoor: 'OUT', best: 'BEST', home: 'HOME' }, groupOf = e => CODE[e?.closest('[data-g]')?.dataset.g];

/* Meta events run on the store's own domain only, with the pixel the store already uses. GTM gets the same events when it is on the page */
if (/(^|\.)lamaisondoree\.com$/.test(location.hostname) && D.px && !window.fbq) {
  const n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
  window._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
  const s = document.createElement('script'); s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js'; document.head.append(s);
  fbq('init', D.px); fbq('track', 'PageView');
}
const track = (e, l = []) => { const d = l.length ? { content_type: 'product', content_ids: l.map(x => x[0]), value: l.reduce((s, [id, n]) => s + V[id].p * n, 0) / 100, currency: 'SAR' } : {}; window.fbq?.('track', e, d); (window.dataLayer ||= []).push({ event: e, page_ref: tail('').slice(12), ...d }); };

/* ---------- cart ---------- */
const get = () => { try { return JSON.parse(localStorage.getItem('lmd-lp-cart')) || []; } catch { return []; } };
let cart = get().filter(([id, n]) => V[id] && n > 0);
const save = () => { try { localStorage.setItem('lmd-lp-cart', JSON.stringify(cart)); localStorage.setItem('lmd-lp-items', JSON.stringify(Object.fromEntries(cart.map(([id]) => V[id].pid).filter(id => !own.has(id)).map(id => [id, D.p[id]])))); } catch {} };
const total = l => l.reduce((s, [id, n]) => s + V[id].p * n, 0), label = id => { const v = V[id], more = [D.c[v.c], D.z[v.z]].filter(Boolean).filter(t => !v.n.includes(t) && D.p[v.pid].v.length > 1); return v.n + (more.length ? `، ${more.join('، ')}` : ''); };
const face = id => pic((V[id].g.find(g => g[1] === 'c') || V[id].g[0])[0]);
const list = l => l.map(([id, n]) => `${n > 1 ? `${n} × ` : ''}${label(id)} (رقم ${id})، ${num(V[id].p * n)} ر.س`).join('\n');
const text = (l, extra = '') => `السلام عليكم، أرغب في طلب:\n${list(l)}${l.length > 1 || l[0][1] > 1 ? `\nالإجمالي: ${num(total(l))} ر.س` : ''}${extra}`;
const count = n => (n === 1 ? 'قطعة واحدة' : n === 2 ? 'قطعتان' : n < 11 ? `${n} قطع` : `${n} قطعة`);
const row = ([id, n]) => `<li><img src="${face(id)}" alt="" width="84" height="84"><div><a href="${R}p/${V[id].pid}/#v${id}">${esc(label(id))}</a><div class="r"><span class="qt"><button type="button" data-q="${id}" data-d="-1" aria-label="${n > 1 ? 'أقل' : 'احذف'}">${ic(n > 1 ? 'minus' : 'x')}</button><b>${n}</b><button type="button" data-q="${id}" data-d="1" aria-label="أكثر"${V[id].m && n >= V[id].m ? ' disabled' : ''}>${ic('plus')}</button></span>${sar(V[id].p * n)}</div></div></li>`;
const ca = $('#ca');
const draw = () => {
  const n = cart.reduce((s, x) => s + x[1], 0);
  for (const b of $$('.cn')) { b.textContent = n; b.hidden = !n; }
  for (const b of $$('[data-cart]')) b.setAttribute('aria-label', n ? `السلة، ${count(n)}` : 'السلة');
  ca.innerHTML = `<button type="button" class="x" data-x aria-label="إغلاق">${ic('x')}</button><h2 id="ca-h">سلتك${n ? ` <small>${count(n)}</small>` : ''}</h2>${gone ? `<p class="un"><span>أزلنا ${esc(V[gone].n)}</span><button type="button" data-undo="${gone}">تراجع</button></p>` : ''}${n ? `<ul class="ci">${cart.map(row).join('')}</ul><div class="cf"><p class="tot"><span>الإجمالي</span><b>${sar(total(cart))}</b></p>${online ? '<button type="button" class="btn big full" data-co><span>اطلب أونلاين</span></button>' : ''}<a class="btn big full wab2" data-buy="cart" href="${waLink(text(cart))}" target="_blank" rel="noopener">${ic('wa')}<span>اطلب عبر واتساب</span></a></div>` : '<p class="e0">سلتك فارغة. ابدأ من الأكثر مبيعًا، وستجد ما تختاره هنا.</p><a class="btn full" href="${R}best/"><span>الأكثر مبيعًا</span></a>'}`;
  bill();
};
let gone = null;   // the last piece taken out of the cart, for undo
const put = (id, n = 1) => { const x = cart.find(c => c[0] === id); x ? x[1] += n : cart.push([id, n]); const y = cart.find(c => c[0] === id), most = V[id].m; if (most && y[1] > most) y[1] = most; gone = cart.some(c => c[1] < 1) ? id : null; cart = cart.filter(c => c[1] > 0); save(); draw(); };
const added = l => { for (const [id, n] of l) put(id, n); track('AddToCart', l); for (const b of $$('.cn')) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } if (!ca.open) ca.showModal(); };

/* ---------- checkout ---------- */
const ship = l => { const f = l.some(([id]) => V[id].f), sum = total(l), far = f && $('#area').value !== 'الرياض', fee = f || sum >= D.free ? 0 : D.fee; return { sum, far, fee, all: sum + fee, text: far ? 'نؤكده لك قبل الشحن' : fee ? sar(fee) : 'مجاني' }; };
const typed = () => [['الاسم', 'name'], ['الجوال', 'tel'], ['المنطقة', 'area'], ['المدينة', 'city'], ['العنوان', 'addr']].filter(([, k]) => $('#' + k).value.trim() && ($('#name').value || k !== 'area')).map(([t, k]) => `\n${t}: ${$('#' + k).value.trim()}`).join('');
let paid = '';   // what the button says now. It is redrawn only when the total changes: redrawing it during a tap loses the tap
function bill() {
  if (main.dataset.page !== 'checkout' || !$('#ok').hidden) return;
  $('.none', main).hidden = cart.length > 0; $('.co-g', main).hidden = !cart.length; if (!cart.length) return; const s = ship(cart);
  $('#s-l').innerHTML = cart.map(row).join(''); $('#s-s').innerHTML = `<div><dt>القطع</dt><dd>${sar(s.sum)}</dd></div><div><dt>التوصيل</dt><dd>${s.text}</dd></div><div><dt>الإجمالي شامل الضريبة</dt><dd>${sar(s.all)}</dd></div>`;
  $('#shp').textContent = $('#area').value === 'الرياض' ? 'يصلك خلال 1 إلى 3 أيام.' : s.far ? 'يصلك خلال 1 إلى 4 أيام عمل، ونؤكد لك تكلفة توصيل الأثاث قبل الشحن.' : 'يصلك خلال 1 إلى 4 أيام عمل.';
  $('[data-p=tabby] small').innerHTML = `4 × ${sar(Math.round(s.all / 4))}`;
  const words = `أكّد الطلب، ${sar(s.all)}`; if (paid !== words) $('#pay span').innerHTML = paid = words; $('#cowa').href = waLink(text(cart, typed()));
}
const digits = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d+]/g, '').replace(/^(\+?966|00966)0?/, '0');
const MSG = { name: 'اكتب اسمك الكامل.', tel: 'اكتب رقم جوال سعودي من 10 أرقام يبدأ بـ 05.', city: 'اكتب اسم المدينة.', addr: 'اكتب الحي والشارع ورقم المبنى.', 'h-name': 'اكتب اسمك لنعرف من نخاطب.' };
const check = x => { const v = x.value.trim(), good = x.id === 'tel' ? /^05\d{8}$/.test(digits(v)) : v.length > (x.id === 'addr' ? 5 : 1), e = $(`#${x.id}-e`); e.hidden = good; e.textContent = good ? '' : MSG[x.id]; x.setAttribute('aria-invalid', !good); x.setAttribute('aria-describedby', e.id); return good; };
const guard = f => { const F = $$('input', f).filter(x => MSG[x.id]); for (const x of F) { x.addEventListener('blur', () => x.value && check(x)); x.addEventListener('input', () => x.getAttribute('aria-invalid') === 'true' && check(x)); } return () => { const bad = F.filter(x => !check(x)); bad[0]?.focus(); return !bad.length; }; };
/* the one place to connect the payment gateway: create the order, then send the customer to the gateway's page.
   It must answer only after the order is saved. Card details are never typed on this page. Track Purchase from the real success page, not here */
const pay = order => new Promise(done => setTimeout(() => done(order), 1100));
const checkout = () => {
  const cf = $('#cf'), ok = $('#ok'), right = guard(cf); paid = ''; cf.addEventListener('input', bill); cf.addEventListener('change', bill); bill(); if (cart.length) track('InitiateCheckout', cart);
  cf.addEventListener('submit', async e => {
    e.preventDefault(); if (cf.classList.contains('busy') || !right()) return; cf.classList.add('busy'); $('#pay span').textContent = 'لحظة، نؤكد طلبك';
    const name = $('#name').value.trim().split(' ')[0], l = cart; await pay({ items: l, method: $('[name=pay]:checked').value }); cf.classList.remove('busy');
    $('h1', ok).textContent = `شكرًا ${name}، وصلنا طلبك`; $('.ok-l', ok).innerHTML = l.slice(0, 5).map(([id]) => `<li><img src="${face(id)}" alt="${esc(label(id))}" width="110" height="110"></li>`).join('');
    $('#co').hidden = true; ok.hidden = false; cart = []; save(); draw(); scrollTo({ top: 0, behavior: 'instant' }); $('h1', ok).focus({ preventScroll: true });
  });
};

/* ---------- a piece's page ---------- */
const piece = () => {
  const p = D.p[main.dataset.id], strip = $('.gm', main), th = $('.gt', main);
  const paint = (v, first) => {
    if (!first) strip.innerHTML = v.g.map(([k, t], i) => `<img class="t-${t}" src="${pic(k)}" alt="${i ? '' : esc(label(v.id))}" width="1000" height="1000">`).join('');
    strip.scrollTo({ left: 0, behavior: 'instant' }); th.innerHTML = v.g.length > 1 ? v.g.map(([k], i) => `<button type="button" aria-label="صورة ${i + 1} من ${v.g.length}"${i ? '' : ' aria-current="true"'}><img src="${pic(k)}" alt="" width="84" height="84"></button>`).join('') : '';
    for (const e of $$('.in .pr,.bar p', main)) e.innerHTML = sar(v.p) + (v.u ? ' <small>للمتر المربع</small>' : '');
    const tb = $('.tb', main); if (tb) tb.innerHTML = v.u ? 'أرسل عرض الجدار وارتفاعه، ونرد عليك بالسعر الكامل' : v.o ? 'تدفع 50% عند التأكيد، و50% قبل التوصيل' : `أو 4 دفعات × ${sar(Math.round(v.p / 4))} مع تابي`;
    const av = $('.av', main); av.textContent = v.u ? 'طلب مسبق، يُطبع بالمقاس الذي تطلبه' : v.o ? 'طلب مسبق، تصل خلال 4 إلى 7 أشهر' : 'متوفرة، تصل داخل الرياض خلال 1 إلى 3 أيام'; av.classList.toggle('o', !!v.o);
    for (const e of $$('.pc [data-now],.pc [data-add],.bar [data-now]', main)) { e.hidden = !!v.o; if (e.dataset.now) e.dataset.now = v.id; else e.dataset.add = v.id; }
    for (const e of $$('[data-buy]', main)) { e.dataset.buy = v.id; e.href = waLink(v.o ? `السلام عليكم، أرغب في طلب مسبق:\n${label(v.id)} (رقم ${v.id})، ${num(v.p)} ر.س${v.u ? ' للمتر المربع\nعرض الجدار وارتفاعه: ' : ''}` : text([[v.id, 1]])); }
    const c = $('.cn2', main), w = v.w || []; if (c) c.textContent = D.c[v.c]; $('.no', main).textContent = v.id;
    const dm = $('.dm2', main); if (dm) dm.innerHTML = [['العرض', w[0]], ['العمق', w[1]], ['الارتفاع', w[2]]].filter(x => x[1]).map(([k, x]) => `${k} <bdi>${x}</bdi>`).join('، ') + ' سم';
    const dw = $$('[data-dw]', main); if (dw.some(e => e.dataset.dw === v.id)) for (const e of dw) e.hidden = e.dataset.dw !== v.id;
    for (const [n, x] of [['c', v.c], ['z', v.z]]) for (const i of $$(`[name=${n}]`, main)) i.checked = i.value === x;
  };
  const from = V[location.hash.slice(2)], v0 = from?.pid === main.dataset.id ? p.v.find(x => x.id === from.id) : p.v[0]; let cur = v0; paint(v0, v0 === p.v[0]); track('ViewContent', [[v0.id, 1]]);
  for (const i of $$('.op input', main)) i.addEventListener('change', () => { const k = i.name, c = $('[name=c]:checked', main)?.value ?? cur.c, z = $('[name=z]:checked', main)?.value ?? cur.z; cur = p.v.find(x => x.c === c && x.z === z) || p.v.find(x => (k === 'c' ? x.c === c : x.z === z)); paint(cur); });
  th.addEventListener('click', e => { const b = e.target.closest('button'); if (b) strip.scrollTo({ left: -[...th.children].indexOf(b) * strip.clientWidth, behavior: CALM ? 'instant' : 'smooth' }); });
  strip.addEventListener('scroll', () => { const i = Math.round(Math.abs(strip.scrollLeft) / strip.clientWidth); [...th.children].forEach((b, j) => (i === j ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'))); }, { passive: true });
  /* the bar with the buttons shows once the first ones leave the screen */
  const bar = $('.bar', main), io = new IntersectionObserver(l => bar.classList.toggle('up', !l[0].isIntersecting), { rootMargin: '0px 0px 20000px' }); io.observe($('.by', main));
};

/* ---------- clicks ---------- */
const pairs = s => s.split(',').map(x => x.split(':')).map(([id, n]) => [id, +n]);
document.addEventListener('click', e => {
  const t = e.target, on = s => t.closest(s); let b;
  if (b = on('[data-step]')) { const s = $('.rl-s', b.parentNode); return s.scrollBy({ left: -b.dataset.step * s.clientWidth, behavior: CALM ? 'instant' : 'smooth' }); }
  if (b = on('[data-film]')) return film(b);
  if (b = on('[data-order],[data-order-set],[data-buy],[data-wa]')) {
    if (b.dataset.order) lists.learn?.(b.dataset.order); const l = b.dataset.order ? [[b.dataset.order, 1]] : b.dataset.orderSet ? pairs(b.dataset.orderSet) : b.dataset.buy === 'cart' ? cart : b.dataset.buy ? [[b.dataset.buy, 1]] : [];
    if (b.dataset.order || b.dataset.orderSet) b.href = waLink(text(l), groupOf(b)); return track('Contact', l);
  }
  if (b = on('#cowa')) return track('Contact', cart);
  if (b = on('[data-addset]')) return added(pairs(b.dataset.addset));
  if (b = on('[data-add]')) { lists.learn?.(b.dataset.add); const v = V[b.dataset.add]; if (D.p[v.pid].v.length > 1 && b.closest('.card')) return go(`${R}p/${v.pid}/`); return added([[v.id, 1]]); }
  if (b = on('[data-now]')) { lists.learn?.(b.dataset.now); if (!cart.some(c => c[0] === b.dataset.now)) { put(b.dataset.now); track('AddToCart', [[b.dataset.now, 1]]); } return go(`${R}checkout/`); }
  if (b = on('[data-q]')) { put(b.dataset.q, +b.dataset.d); const s = `[data-q="${b.dataset.q}"][data-d="${b.dataset.d}"]`; return ($(s, ca.open ? ca : main) || $('.x', ca))?.focus(); }
  if (b = on('[data-undo]')) { put(b.dataset.undo); return $('.x', ca).focus(); }
  if (on('[data-co]')) return go(`${R}checkout/`);
  if (on('[data-cart]')) { gone = null; draw(); return ca.showModal(); }
  if (on('[data-x]') || t === ca) return ca.close();
  if (b = on('[data-f]')) { for (const x of $$('[data-f]', main)) x.setAttribute('aria-pressed', x === b); for (const c of $$('[data-occ]', main)) c.hidden = !!b.dataset.f && !c.dataset.occ.split(' ').includes(b.dataset.f); }
});

/* help form: writes the message, keeps nothing */
const help = hf => { const ok = guard(hf); hf.addEventListener('submit', e => { e.preventDefault(); if (!ok()) return; const m = `السلام عليكم، أبحث عن ${$('[name=want]:checked', hf).value}، وأحتاج ترشيحكم.\nالاسم: ${$('#h-name').value.trim()}${$('#h-note').value.trim() ? `\nملاحظة: ${$('#h-note').value.trim()}` : ''}`; track('Contact'); const a = document.createElement('a'); a.href = waLink(m); a.target = '_blank'; a.rel = 'noopener'; a.click(); }); };

/* ---------- cards: swipe or arrows, and the dots follow ---------- */
const kit = { R, ic, wa: t => waLink(t), sar, num, esc, sale: online, place: D.place, tabby: D.tabby };
const cards = box => { for (const s of $$('.rl-s', box)) { if (s.dataset.on) continue; s.dataset.on = 1; const p = s.parentNode, dots = $$('.dots i', p), nx = $('.nx', p), pv = $('.pv', p); s.addEventListener('scroll', () => { const i = Math.round(Math.abs(s.scrollLeft) / s.clientWidth) || 0; dots.forEach((d, j) => d.classList.toggle('on', i === j)); nx.disabled = i === dots.length - 1; pv.disabled = !i; if (i) p.classList.add('mv'); }, { passive: true }); } };

/* ---------- the lists: search, filter, sort. The address keeps the choice, so it can be shared or used in an ad ---------- */
const plainAr = t => String(t).toLowerCase().replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ôöó]/g, 'o').replace(/[éèê]/g, 'e');
const lists = box => {
  const js = document.createElement('script'); js.src = `${R}files/all.js`; js.onload = () => {
    const sec = box.dataset.list, names = $$('.secs a', main).map(a => a.pathname.split('/').at(-2)), F = ['id', 'pid', 'n', 'b', 'p', 'g', 't', 's', 'sec', 'sub', 'fl', 'sw', 'm'];
    const all = window.ALL.map(a => { const o = Object.fromEntries(F.map((k, i) => [k, a[i]])); if (!o.pid) { o.g = o.g.match(/[a-z]\d+/g).map(x => [`c/${o.id}-${x.slice(1)}`, x[0]]); } o.pre = o.fl & 1; o.few = o.fl & 2; o.best = o.fl & 4; o.u = o.fl & 8; o.h = plainAr(`${o.n} ${o.b} ${o.sub} ${o.id} ${names[o.sec] || ''}`); return o; });
    const L = sec ? all.filter(o => names[o.sec] === sec) : all, by = new Map(all.map(o => [o.id, o])), u = new URLSearchParams(location.search), qi = $('#q'), fb = $('#fb'), fs = $('#fs'), ls = $('#ls'), mr = $('#mr'); let sub = u.get('sub') || '', shown = 24, now = L;
    lists.learn = id => { const o = by.get(id); if (o && !V[id]) learn({ [id]: { n: o.n, f: ['furniture', 'outdoor'].includes(names[o.sec]) ? 1 : 0, v: [{ id, p: o.p, o: o.pre, m: o.m, g: o.g }] } }); };
    const bc = {}; for (const o of L) if (o.b) bc[o.b] = (bc[o.b] || 0) + 1; fb.insertAdjacentHTML('beforeend', Object.entries(bc).sort((a, b) => b[1] - a[1]).map(([b, n]) => `<option value="${esc(b)}">${esc(b)} (${n})</option>`).join(''));
    qi.value = u.get('q') || ''; fb.value = u.get('b') || ''; if (!fb.value) fb.value = ''; fs.value = u.get('sort') || ''; if (fs.selectedIndex < 0) fs.value = '';
    const paint = from => { const html = now.slice(from, shown).map(o => cardOf(o, kit)).join(''); if (from) ls.insertAdjacentHTML('beforeend', html); else ls.innerHTML = html; cards(ls); mr.hidden = shown >= now.length; };
    const run = first => { const w = plainAr(qi.value.trim()).split(/\s+/).filter(Boolean);
      now = L.filter(o => (!fb.value || o.b === fb.value) && (!sub || o.sub === sub) && w.every(x => o.h.includes(x) || (x.startsWith('ال') && o.h.includes(x.slice(2))))); if (fs.value) now = [...now].sort((a, b) => (fs.value === 'up' ? a.p - b.p : b.p - a.p)); shown = 24;
      $('.cnt', box).textContent = `${now.length.toLocaleString('en-US')} قطعة`; $('.nil', box).hidden = now.length > 0; for (const b of $$('[data-sub]', box)) b.setAttribute('aria-pressed', b.dataset.sub === sub); paint(0);
      if (!first) { const n = new URLSearchParams(location.search); for (const [k, v] of [['q', qi.value.trim()], ['b', fb.value], ['sort', fs.value], ['sub', sub]]) v ? n.set(k, v) : n.delete(k); history.replaceState(null, '', location.pathname + (n.size ? `?${n}` : '')); } };
    let t; qi.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 180); }); fb.addEventListener('change', () => run()); fs.addEventListener('change', () => run());
    box.addEventListener('click', e => { const b = e.target.closest('[data-sub]'); if (b) { sub = b.dataset.sub; run(); } }); mr.addEventListener('click', () => { const a = shown; shown += 24; paint(a); });
    run(true);
  }; document.body.append(js);
};

/* ---------- films ---------- */
let reel;
const film = b => {
  const l = $$('[data-film]', b.closest('.vcs')); let at = l.indexOf(b);
  if (!reel) { reel = document.createElement('dialog'); reel.className = 'reel'; reel.setAttribute('aria-label', 'فيديو القطعة'); document.body.append(reel); reel.addEventListener('close', () => { $('video', reel)?.pause(); }); }
  const show = i => { at = (i + l.length) % l.length; const c = l[at], li = c.closest('li'); reel.innerHTML = `<video src="${R}files/${c.dataset.film}.mp4" poster="${$('img', c).src}" autoplay loop muted playsinline controls></video><button type="button" class="x" data-x2 aria-label="إغلاق">${ic('x')}</button><button type="button" class="arw pv" data-mv="-1" aria-label="السابق">${ic('prev')}</button><button type="button" class="arw nx" data-mv="1" aria-label="التالي">${ic('prev')}</button><div class="vp">${$('.vp', li).innerHTML}</div>`; };
  reel.onclick = e => { const m = e.target.closest('[data-mv]'); if (m) return show(at + +m.dataset.mv); if (e.target === reel || e.target.closest('[data-x2],[data-add]')) reel.close(); };
  show(at); reel.showModal();
};
const filmRow = box => { if (CALM) return; see(l => { for (const x of l) { const v = $('video', x.target); if (x.isIntersecting) { if (!v.src) v.src = `${R}files/${x.target.dataset.film}.mp4`; v.play().then(() => v.classList.add('on')).catch(() => {}); } else v.pause(); } }, { threshold: .6 }, $$('.vf', box)); };

/* ---------- opening: three pictures that change by themselves until someone touches them ---------- */
let timer;
const opening = hero => {
  const sl = $$('.sl', hero), sw = $$('[data-sl]', hero), ps = $('.ps', hero); let still = CALM, x0 = 0;
  const at = () => sl.findIndex(s => s.classList.contains('on')), slide = k => { for (const s of sl) { const on = s.dataset.k === k; s.classList.toggle('on', on); s.inert = !on; } for (const b of sw) b.setAttribute('aria-pressed', b.dataset.sl === k); };
  const beat = () => { clearInterval(timer); hero.classList.toggle('still', still); ps.innerHTML = ic(still ? 'play' : 'pause'); ps.setAttribute('aria-label', still ? 'تشغيل الحركة' : 'إيقاف الحركة'); if (!still) timer = setInterval(() => { if (!document.hidden && !ca.open) slide(sl[(at() + 1) % sl.length].dataset.k); }, 6500); };
  for (const b of sw) b.addEventListener('click', () => { slide(b.dataset.sl); still = true; beat(); });
  ps.addEventListener('click', () => { still = !still; beat(); });
  hero.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) { slide(sl[(at() + (d > 0 ? 1 : sl.length - 1)) % sl.length].dataset.k); still = true; beat(); } }, { passive: true });
  beat();
};

/* ---------- every page ---------- */
let eyes = [];
const see = (f, o, l) => { const x = new IntersectionObserver(f, o); eyes.push(x); for (const e of l) x.observe(e); return x; };
const start = () => {
  for (const x of eyes) x.disconnect(); eyes = []; clearInterval(timer); main = $('#main');
  if (ad || !keep('lmd-from') || (keep('lmd-from') === 'WEB' && main.dataset.code !== 'WEB')) keep('lmd-from', main.dataset.code + (ad ? `-${ad}` : ''));
  if (!online) for (const e of $$('[data-online]')) e.remove();
  for (const a of $$('a[data-wa]')) a.href = waLink(bare(a));
  const hero = $('.hero', main); if (hero && $('.sws', hero)) opening(hero);
  const hd = $('#hd'); if (hero) see(l => hd.classList.toggle('sol', !l[0].isIntersecting), { rootMargin: '-90px 0px 0px' }, [hero]);
  for (const r of $$('.rail', main)) { const u = $('ul', r), n = $(':scope>.nx', r), p = $(':scope>.pv', r), mv = d => u.scrollBy({ left: d * u.clientWidth * .75, behavior: CALM ? 'instant' : 'smooth' }), at = () => { const x = Math.abs(u.scrollLeft); p.disabled = x < 8; n.disabled = x > u.scrollWidth - u.clientWidth - 8; }; n.onclick = () => mv(-1); p.onclick = () => mv(1); u.addEventListener('scroll', at, { passive: true }); new ResizeObserver(at).observe(u); }
  /* the row under a group's picture shows the section you are in */
  const sub = $$('.sub a', main); if (sub.length) see(l => { for (const x of l) if (x.isIntersecting) for (const a of sub) { const on = a.hash === `#${x.target.id}`; a.classList.toggle('on', on); if (on) a.parentElement.scrollTo({ left: a.offsetLeft - a.parentElement.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' }); } }, { rootMargin: '-35% 0px -60%' }, sub.map(a => $(a.hash)).filter(Boolean));
  cards(main); for (const f of $$('[data-films]', main)) filmRow(f); if ($('[data-list]', main)) lists($('[data-list]', main)); if ($('#hf')) help($('#hf')); if (main.dataset.page === 'piece') piece(); if (main.dataset.page === 'checkout') checkout();
  if (!CALM) { const w = $$('.rise', main).filter(x => x.getBoundingClientRect().top > innerHeight); for (const x of w) x.classList.add('wait'); const up = see(l => { for (const x of l) if (x.isIntersecting) { x.target.classList.remove('wait'); up.unobserve(x.target); } }, { threshold: .06 }, w); }
  draw();
};
start(); window.lmdStart = start;
/* the cart can change in another tab, or before the browser's back button */
const again = () => { learn(Object.fromEntries(Object.entries(kept()).filter(([id]) => !own.has(id) && !window.IT?.[id]))); cart = get().filter(([id]) => V[id]); draw(); };
addEventListener('pageshow', e => { if (e.persisted) again(); }); addEventListener('storage', e => { if (e.key === 'lmd-lp-items' || e.key === 'lmd-lp-cart') again(); });
}
