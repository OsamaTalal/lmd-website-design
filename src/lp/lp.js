{
const D = window.LMD, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], R = document.body.dataset.root;
const V = {}; for (const [id, p] of Object.entries(D.p)) for (const v of p.v) V[v.id] = { ...v, pid: id, n: p.n, f: p.f };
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
const save = () => { try { localStorage.setItem('lmd-lp-cart', JSON.stringify(cart)); } catch {} };
const total = l => l.reduce((s, [id, n]) => s + V[id].p * n, 0), label = id => { const v = V[id], more = [D.c[v.c], D.z[v.z]].filter(Boolean).filter(t => !v.n.includes(t) && D.p[v.pid].v.length > 1); return v.n + (more.length ? `، ${more.join('، ')}` : ''); };
const face = id => pic((V[id].g.find(g => g[1] === 'c') || V[id].g[0])[0]);
const list = l => l.map(([id, n]) => `${n > 1 ? `${n} × ` : ''}${label(id)} (رقم ${id})، ${num(V[id].p * n)} ر.س`).join('\n');
const text = (l, extra = '') => `السلام عليكم، أرغب في طلب:\n${list(l)}${l.length > 1 || l[0][1] > 1 ? `\nالإجمالي: ${num(total(l))} ر.س` : ''}${extra}`;
const count = n => (n === 1 ? 'قطعة واحدة' : n === 2 ? 'قطعتان' : n < 11 ? `${n} قطع` : `${n} قطعة`);
const row = ([id, n]) => `<li><img src="${face(id)}" alt="" width="84" height="84"><div><a href="${R}p/${V[id].pid}/#v${id}">${esc(label(id))}</a><div class="r"><span class="qt"><button type="button" data-q="${id}" data-d="-1" aria-label="${n > 1 ? 'أقل' : 'احذف'}">${ic(n > 1 ? 'minus' : 'x')}</button><b>${n}</b><button type="button" data-q="${id}" data-d="1" aria-label="أكثر">${ic('plus')}</button></span>${sar(V[id].p * n)}</div></div></li>`;
const ca = $('#ca');
const draw = () => {
  const n = cart.reduce((s, x) => s + x[1], 0);
  for (const b of $$('.cn')) { b.textContent = n; b.hidden = !n; }
  for (const b of $$('[data-cart]')) b.setAttribute('aria-label', n ? `السلة، ${count(n)}` : 'السلة');
  ca.innerHTML = `<button type="button" class="x" data-x aria-label="إغلاق">${ic('x')}</button><h2 id="ca-h">سلتك${n ? ` <small>${count(n)}</small>` : ''}</h2>${gone ? `<p class="un"><span>أزلنا ${esc(V[gone].n)}</span><button type="button" data-undo="${gone}">تراجع</button></p>` : ''}${n ? `<ul class="ci">${cart.map(row).join('')}</ul><div class="cf"><p class="tot"><span>الإجمالي</span><b>${sar(total(cart))}</b></p>${online ? '<button type="button" class="btn big full" data-co><span>اطلب أونلاين</span></button>' : ''}<a class="btn big full wab2" data-buy="cart" href="${waLink(text(cart))}" target="_blank" rel="noopener">${ic('wa')}<span>اطلب عبر واتساب</span></a></div>` : '<p class="e0">سلتك فارغة. ابدأ من الأكثر مبيعًا، وستجد ما تختاره هنا.</p><a class="btn full" href="${R}best/"><span>الأكثر مبيعًا</span></a>'}`;
  bill();
};
let gone = null;   // the last piece taken out of the cart, for undo
const put = (id, n = 1) => { const x = cart.find(c => c[0] === id); x ? x[1] += n : cart.push([id, n]); gone = cart.some(c => c[1] < 1) ? id : null; cart = cart.filter(c => c[1] > 0); save(); draw(); };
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
    for (const e of $$('.in .pr,.bar p', main)) e.innerHTML = sar(v.p);
    const tb = $('.tb', main); if (tb) tb.innerHTML = v.o ? 'تدفع 50% عند التأكيد، و50% قبل التوصيل' : `أو 4 دفعات × ${sar(Math.round(v.p / 4))} مع تابي`;
    const av = $('.av', main); av.textContent = v.o ? 'طلب مسبق، تصل خلال 4 إلى 7 أشهر' : 'متوفرة، تصل داخل الرياض خلال 1 إلى 3 أيام'; av.classList.toggle('o', !!v.o);
    for (const e of $$('.pc [data-now],.pc [data-add],.bar [data-now]', main)) { e.hidden = !!v.o; if (e.dataset.now) e.dataset.now = v.id; else e.dataset.add = v.id; }
    for (const e of $$('[data-buy]', main)) { e.dataset.buy = v.id; e.href = waLink(v.o ? `السلام عليكم، أرغب في طلب مسبق:\n${label(v.id)} (رقم ${v.id})، ${num(v.p)} ر.س` : text([[v.id, 1]])); }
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
  const bar = $('.bar', main), io = new IntersectionObserver(l => bar.classList.toggle('up', !l[0].isIntersecting && l[0].boundingClientRect.top < 0)); io.observe($('.by', main));
};

/* ---------- clicks ---------- */
const pairs = s => s.split(',').map(x => x.split(':')).map(([id, n]) => [id, +n]);
document.addEventListener('click', e => {
  const t = e.target, on = s => t.closest(s); let b;
  if (b = on('[data-order],[data-order-set],[data-buy],[data-wa]')) {
    const l = b.dataset.order ? [[b.dataset.order, 1]] : b.dataset.orderSet ? pairs(b.dataset.orderSet) : b.dataset.buy === 'cart' ? cart : b.dataset.buy ? [[b.dataset.buy, 1]] : [];
    if (b.dataset.order || b.dataset.orderSet) b.href = waLink(text(l), groupOf(b)); return track('Contact', l);
  }
  if (b = on('#cowa')) return track('Contact', cart);
  if (b = on('[data-addset]')) return added(pairs(b.dataset.addset));
  if (b = on('[data-add]')) { const v = V[b.dataset.add]; if (D.p[v.pid].v.length > 1 && b.closest('.card')) return go(`${R}p/${v.pid}/`); return added([[v.id, 1]]); }
  if (b = on('[data-now]')) { if (!cart.some(c => c[0] === b.dataset.now)) { put(b.dataset.now); track('AddToCart', [[b.dataset.now, 1]]); } return go(`${R}checkout/`); }
  if (b = on('[data-q]')) { put(b.dataset.q, +b.dataset.d); const s = `[data-q="${b.dataset.q}"][data-d="${b.dataset.d}"]`; return ($(s, ca.open ? ca : main) || $('.x', ca))?.focus(); }
  if (b = on('[data-undo]')) { put(b.dataset.undo); return $('.x', ca).focus(); }
  if (on('[data-co]')) return go(`${R}checkout/`);
  if (on('[data-cart]')) { gone = null; draw(); return ca.showModal(); }
  if (on('[data-x]') || t === ca) return ca.close();
  if (b = on('[data-f]')) { for (const x of $$('[data-f]', main)) x.setAttribute('aria-pressed', x === b); for (const c of $$('[data-occ]', main)) c.hidden = !!b.dataset.f && !c.dataset.occ.split(' ').includes(b.dataset.f); }
});

/* help form: writes the message, keeps nothing */
const help = hf => { const ok = guard(hf); hf.addEventListener('submit', e => { e.preventDefault(); if (!ok()) return; const m = `السلام عليكم، أبحث عن ${$('[name=want]:checked', hf).value}، وأحتاج ترشيحكم.\nالاسم: ${$('#h-name').value.trim()}${$('#h-note').value.trim() ? `\nملاحظة: ${$('#h-note').value.trim()}` : ''}`; track('Contact'); const a = document.createElement('a'); a.href = waLink(m); a.target = '_blank'; a.rel = 'noopener'; a.click(); }); };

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
  for (const r of $$('.rail', main)) { const u = $('ul', r), [n, p] = $$('.ar', r), mv = d => u.scrollBy({ left: d * u.clientWidth * .75, behavior: CALM ? 'instant' : 'smooth' }), at = () => { const x = Math.abs(u.scrollLeft); p.disabled = x < 8; n.disabled = x > u.scrollWidth - u.clientWidth - 8; }; n.onclick = () => mv(-1); p.onclick = () => mv(1); u.addEventListener('scroll', at, { passive: true }); new ResizeObserver(at).observe(u); }
  /* the row under a group's picture shows the section you are in */
  const sub = $$('.sub a', main); if (sub.length) see(l => { for (const x of l) if (x.isIntersecting) for (const a of sub) { const on = a.hash === `#${x.target.id}`; a.classList.toggle('on', on); if (on) a.parentElement.scrollTo({ left: a.offsetLeft - a.parentElement.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' }); } }, { rootMargin: '-35% 0px -60%' }, sub.map(a => $(a.hash)).filter(Boolean));
  if ($('#hf')) help($('#hf')); if (main.dataset.page === 'piece') piece(); if (main.dataset.page === 'checkout') checkout();
  if (!CALM) { const w = $$('.rise', main).filter(x => x.getBoundingClientRect().top > innerHeight); for (const x of w) x.classList.add('wait'); const up = see(l => { for (const x of l) if (x.isIntersecting) { x.target.classList.remove('wait'); up.unobserve(x.target); } }, { threshold: .06 }, w); }
  draw();
};
start(); window.lmdStart = start;
/* the cart can change in another tab, or before the browser's back button */
addEventListener('pageshow', e => { if (e.persisted) { cart = get(); draw(); } }); addEventListener('storage', e => { if (e.key === 'lmd-lp-cart') { cart = get(); draw(); } });
}
