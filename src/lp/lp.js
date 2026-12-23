{
const D = JSON.parse(document.getElementById('data').textContent), $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const V = {}; for (const [id, p] of Object.entries(D.p)) for (const v of p.v) V[v.id] = { ...v, pid: id, n: p.n, b: p.b, f: p.f };
const pic = k => window.IMG?.[k] || `files/${k}.webp`, ic = n => `<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${D.i[n]}</svg>`;
const num = h => (h / 100).toLocaleString('en-US', { minimumFractionDigits: h % 100 ? 2 : 0, maximumFractionDigits: 2 }), sar = h => `<span class="sar"><bdi>${num(h)}</bdi> ر.س</span>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches, main = $('#main'), online = D.on !== 'off';
if (!online) for (const e of $$('[data-online]')) e.remove();

/* which group the visitor came for: lp/outdoor/ or ?g=outdoor. It opens first, and its code ends every WhatsApp message.
   The ad's name (utm_content or utm_campaign) is added to the code, because WhatsApp does not say which ad a chat came from: OUT-sofa1 */
const q = new URLSearchParams(location.search), start = D.g[q.get('g')] ? q.get('g') : '', ad = (q.get('utm_content') || q.get('utm_campaign') || '').replace(/[^\w-]/g, '').slice(0, 24);
const tail = code => `رمز الصفحة: ${start ? D.g[start] : code || 'WEB'}${ad ? `-${ad}` : ''}`;
const waLink = (t, code) => `https://wa.me/${D.wa}?text=${encodeURIComponent(`${t}\n${tail(code)}`)}`;
for (const a of $$('a[data-wa]')) { const t = new URL(a.href).searchParams.get('text'), m = t.match(/\nرمز الصفحة: (\w+)$/); a.href = waLink(t.replace(/\nرمز الصفحة: .*$/, ''), m?.[1]); }
const groupOf = e => D.g[e?.closest('[data-g]')?.dataset.g];
if (start) $('#groups').prepend($('#' + start));

/* Meta events run on the store's own domain only, with the pixel the store already uses. GTM gets the same events when it is on the page */
if (/(^|\.)lamaisondoree\.com$/.test(location.hostname) && D.px && !window.fbq) {
  const n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
  window._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
  const s = document.createElement('script'); s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js'; document.head.append(s);
  fbq('init', D.px); fbq('track', 'PageView');
}
const track = (e, l = []) => { const d = l.length ? { content_type: 'product', content_ids: l.map(x => x[0]), value: l.reduce((s, [id, n]) => s + V[id].p * n, 0) / 100, currency: 'SAR' } : {}; window.fbq?.('track', e, d); (window.dataLayer ||= []).push({ event: e, page_ref: tail('').slice(12), ...d }); };

/* ---------- opening: three pictures that change by themselves until someone touches them ---------- */
const hero = $('.hero'), sl = $$('.sl', hero), sw = $$('[data-sl]', hero), ps = $('.ps', hero); let timer, still = CALM;
const slide = k => { for (const s of sl) { const on = s.dataset.k === k; s.classList.toggle('on', on); s.inert = !on; } for (const b of sw) b.setAttribute('aria-pressed', b.dataset.sl === k); };
const beat = () => { clearInterval(timer); hero.classList.toggle('still', still); ps.innerHTML = ic(still ? 'play' : 'pause'); ps.setAttribute('aria-label', still ? 'تشغيل الحركة' : 'إيقاف الحركة'); if (!still) timer = setInterval(() => { if (document.hidden || !main.checkVisibility() || $('dialog[open]')) return; const i = sl.findIndex(s => s.classList.contains('on')); slide(sl[(i + 1) % sl.length].dataset.k); }, 6500); };
for (const b of sw) b.addEventListener('click', () => { slide(b.dataset.sl); still = true; beat(); });
ps.addEventListener('click', () => { still = !still; beat(); });
let x0 = null; hero.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true }); hero.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) { const i = sl.findIndex(s => s.classList.contains('on')); slide(sl[(i + (d > 0 ? 1 : 2)) % 3].dataset.k); still = true; beat(); } }, { passive: true });
if (start) { slide(start); still = true; } beat();

/* ---------- cart ---------- */
const get = () => { try { return JSON.parse(localStorage.getItem('lmd-lp-cart')) || []; } catch { return []; } };
let cart = get().filter(([id, n]) => V[id] && n > 0);
const save = () => { try { localStorage.setItem('lmd-lp-cart', JSON.stringify(cart)); } catch {} };
const total = l => l.reduce((s, [id, n]) => s + V[id].p * n, 0), label = id => { const v = V[id], more = [D.c[v.c]?.[0], D.z[v.z]].filter(Boolean).filter(t => !v.n.includes(t) && D.p[v.pid].v.length > 1); return v.n + (more.length ? `، ${more.join('، ')}` : ''); };
const face = id => pic((V[id].g.find(g => g[1] === 'c') || V[id].g[0])[0]);
const list = l => l.map(([id, n]) => `${n > 1 ? `${n} × ` : ''}${label(id)} (رقم ${id})، ${num(V[id].p * n)} ر.س`).join('\n');
const text = (l, extra = '') => `السلام عليكم، أرغب في طلب:\n${list(l)}${l.length > 1 || l[0][1] > 1 ? `\nالإجمالي: ${num(total(l))} ر.س` : ''}${extra}`;
const count = n => (n === 1 ? 'قطعة واحدة' : n === 2 ? 'قطعتان' : n < 11 ? `${n} قطع` : `${n} قطعة`);
const row = ([id, n]) => `<li><img src="${face(id)}" alt="" width="84" height="84"><div><a href="#p-${V[id].pid}">${esc(label(id))}</a><div class="r"><span class="qt"><button type="button" data-q="${id}" data-d="-1" aria-label="${n > 1 ? 'أقل' : 'احذف'}">${ic(n > 1 ? 'minus' : 'x')}</button><b>${n}</b><button type="button" data-q="${id}" data-d="1" aria-label="أكثر">${ic('plus')}</button></span>${sar(V[id].p * n)}</div></div></li>`;
const ca = $('#ca'), pd = $('#pd');
const draw = () => {
  const n = cart.reduce((s, x) => s + x[1], 0);
  for (const b of $$('.cn')) { b.textContent = n; b.hidden = !n; }
  for (const b of $$('[data-cart]')) b.setAttribute('aria-label', n ? `السلة، ${count(n)}` : 'السلة');
  ca.innerHTML = `<button type="button" class="x" data-x aria-label="إغلاق">${ic('x')}</button><h2 id="ca-h">سلتك${n ? ` <small>${count(n)}</small>` : ''}</h2>${gone ? `<p class="un"><span>أزلنا ${esc(V[gone].n)}</span><button type="button" data-undo="${gone}">تراجع</button></p>` : ''}${n ? `<ul class="ci">${cart.map(row).join('')}</ul><div class="cf"><p class="tot"><span>الإجمالي</span><b>${sar(total(cart))}</b></p>${online ? '<button type="button" class="btn big full" data-co><span>اطلب أونلاين</span></button>' : ''}<a class="btn big full wab2" data-buy="cart" href="${waLink(text(cart))}" target="_blank" rel="noopener">${ic('wa')}<span>اطلب عبر واتساب</span></a></div>` : '<p class="e0">سلتك فارغة. ابدأ من الأكثر مبيعًا، وستجد ما تختاره هنا.</p><button type="button" class="btn full" data-go="best"><span>الأكثر مبيعًا</span></button>'}`;
  bill();
};
let gone = null;   // the last piece taken out of the cart, for undo
const put = (id, n = 1) => { const x = cart.find(c => c[0] === id); x ? x[1] += n : cart.push([id, n]); gone = cart.some(c => c[1] < 1) ? id : null; cart = cart.filter(c => c[1] > 0); save(); draw(); };
const added = l => { for (const [id, n] of l) put(id, n); track('AddToCart', l); for (const b of $$('.cn')) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } if (pd.open) shut(); if (!ca.open) ca.showModal(); };

/* ---------- one piece, in a window ---------- */
let shown = '';   // the address of the open piece, so closing it never clears a newer one
const show = (pid, vid) => {
  const p = D.p[pid]; if (!p) return; let v = p.v.find(x => x.id === vid) || p.v[0], n = 1;
  const cs = [...new Set(p.v.map(x => x.c))].filter(c => D.c[c]), zs = [...new Set(p.v.map(x => x.z))].filter(z => D.z[z]);
  const paint = () => {
    const w = v.w || [], facts = [['العرض', w[0]], ['العمق', w[1]], ['الارتفاع', w[2]]].filter(x => x[1]).map(([k, x]) => [k, `<bdi>${x}</bdi> سم`]).concat([['الخامة', p.m], ['الرائحة', p.s], ['يشمل', p.i]].filter(x => x[1]).map(([k, x]) => [k, esc(x)]));
    pd.innerHTML = `<button type="button" class="x" data-x aria-label="إغلاق">${ic('x')}</button><div class="gl" tabindex="0" aria-label="صور القطعة">${v.g.map(([k, t], i) => `<img class="t-${t}" src="${pic(k)}" alt="${i ? '' : esc(p.n)}" width="1000" height="1000">`).join('')}</div>
<div class="in"><p class="br" lang="en" dir="ltr">${esc(p.b)}</p><h2 id="pd-h">${esc(p.n)}</h2><p class="pr">${sar(v.p)}</p>${online && v.p <= D.tabby ? `<p class="tb">أو 4 دفعات × ${sar(Math.round(v.p / 4))} مع تابي</p>` : ''}<p class="de">${esc(p.d || p.l)}</p>
${cs.length > 1 ? `<fieldset class="op"><legend>اللون: <b>${D.c[v.c][0]}</b></legend>${cs.map(c => `<label title="${D.c[c][0]}"><input type="radio" name="c" value="${c}"${c === v.c ? ' checked' : ''}><i style="background:${D.c[c][1]}"></i><span class="vh">${D.c[c][0]}</span></label>`).join('')}</fieldset>` : ''}${zs.length > 1 ? `<fieldset class="op sz"><legend>المقاس</legend>${zs.map(z => `<label><input type="radio" name="z" value="${z}"${z === v.z ? ' checked' : ''}><span>${D.z[z]}</span></label>`).join('')}</fieldset>` : ''}
<p class="av${v.o ? ' o' : ''}">${v.o ? 'طلب مسبق، تصل خلال 4 إلى 7 أشهر' : 'متوفرة، تصل داخل الرياض خلال 1 إلى 3 أيام'}</p>
<div class="by">${online ? `<button type="button" class="btn big" data-now="${v.id}"><span>اطلبها أونلاين</span></button>` : ''}<a class="btn big grn" data-buy="${v.id}" href="${waLink(text([[v.id, 1]]), code)}" target="_blank" rel="noopener">${ic('wa')}<span>اطلبها عبر واتساب</span></a><button type="button" class="btn big ln" data-add="${v.id}">${ic('bag')}<span>أضفها للسلة</span></button></div>
<dl>${facts.map(([k, x]) => `<div><dt>${k}</dt><dd>${x}</dd></div>`).join('')}<div><dt>التوصيل</dt><dd>${p.f ? 'مجاني داخل الرياض، وخارجها نرسل لك التكلفة قبل الشحن' : `مجاني من ${num(D.free)} ر.س، وأقل من ذلك ${num(D.fee)} ر.س`}</dd></div><div><dt>الاستبدال</dt><dd>${p.r ? 'خلال 7 أيام بحالتها الأصلية وتغليفها' : 'لا تُسترجع بعد استلامها، ونستبدلها إن وصلت متضررة'}</dd></div></dl></div>`;
  };
  const code = groupOf($(`.card a[href="#p-${pid}"]`)); paint();
  pd.onchange = e => { const k = e.target.name, c = $('[name=c]:checked', pd)?.value ?? v.c, z = $('[name=z]:checked', pd)?.value ?? v.z; v = p.v.find(x => x.c === c && x.z === z) || p.v.find(x => (k === 'c' ? x.c === c : x.z === z)); paint(); $(`[name=${k}]:checked`, pd)?.focus(); };
  shown = location.hash; if (ca.open) ca.close(); if (!pd.open) pd.showModal(); pd.scrollTop = 0; track('ViewContent', [[v.id, 1]]);
};
let back = 0;   // the page's place before a window or the checkout opened
const shut = () => { if (pd.open) pd.close(); };
pd.addEventListener('close', () => { if (/^#p-/.test(location.hash) && location.hash === shown) history.replaceState(null, '', location.pathname + location.search); });

/* ---------- checkout ---------- */
const co = $('#co'), ok = $('#ok'), cf = $('#cf');
const ship = l => { const f = l.some(([id]) => V[id].f), sum = total(l), far = f && $('#area').value !== 'الرياض', fee = f || sum >= D.free ? 0 : D.fee; return { sum, far, fee, all: sum + fee, text: far ? 'نؤكده لك قبل الشحن' : fee ? sar(fee) : 'مجاني' }; };
const typed = () => [['الاسم', 'name'], ['الجوال', 'tel'], ['المنطقة', 'area'], ['المدينة', 'city'], ['العنوان', 'addr']].filter(([, k]) => $('#' + k).value.trim() && ($('#name').value || k !== 'area')).map(([t, k]) => `\n${t}: ${$('#' + k).value.trim()}`).join('');
function bill() {
  if (!cart.length) { if (!co.hidden) view('shop'); return; } const s = ship(cart);
  $('#s-l').innerHTML = cart.map(row).join(''); $('#s-s').innerHTML = `<div><dt>القطع</dt><dd>${sar(s.sum)}</dd></div><div><dt>التوصيل</dt><dd>${s.text}</dd></div><div><dt>الإجمالي شامل الضريبة</dt><dd>${sar(s.all)}</dd></div>`;
  $('#shp').textContent = cart.some(([id]) => V[id].o) ? 'في سلتك قطعة بطلب مسبق، تصل خلال 4 إلى 7 أشهر.' : $('#area').value === 'الرياض' ? 'يصلك خلال 1 إلى 3 أيام.' : s.far ? 'يصلك خلال 1 إلى 4 أيام عمل، ونؤكد لك تكلفة توصيل الأثاث قبل الشحن.' : 'يصلك خلال 1 إلى 4 أيام عمل.';
  $('[data-p=tabby] small').innerHTML = `4 × ${sar(Math.round(s.all / 4))}`;
  for (const [k, no] of [['tabby', s.all > D.tabby], ['cod', $('#area').value !== 'الرياض' || cart.some(([id]) => V[id].o)]]) { const l = $(`[data-p=${k}]`); l.hidden = no; if (no && $('input', l).checked) $('[value=card]').checked = true; }
  $('#pay span').innerHTML = `أكّد الطلب، ${sar(s.all)}`; $('#cowa').href = waLink(text(cart, typed()));
}
const view = to => { for (const d of $$('dialog[open]')) d.close(); const shop = to === 'shop'; if (!shop && !main.hidden) back = scrollY; main.hidden = !shop; co.hidden = to !== 'co'; ok.hidden = to !== 'ok'; document.body.classList.toggle('busy', !shop); scrollTo({ top: shop ? back : 0, behavior: 'instant' }); if (!shop) $('h1', to === 'co' ? co : ok).focus({ preventScroll: true }); if (shop && location.hash === '#checkout') history.replaceState(null, '', location.pathname + location.search); };
const toPay = () => { if (!cart.length || !online) return; track('InitiateCheckout', cart); if (location.hash !== '#checkout') history.pushState(null, '', '#checkout'); view('co'); bill(); };
const digits = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d+]/g, '').replace(/^(\+?966|00966)0?/, '0');
const MSG = { name: 'اكتب اسمك الكامل.', tel: 'اكتب رقم جوال سعودي من 10 أرقام يبدأ بـ 05.', city: 'اكتب اسم المدينة.', addr: 'اكتب الحي والشارع ورقم المبنى.', 'h-name': 'اكتب اسمك لنعرف من نخاطب.' };
const check = x => { const v = x.value.trim(), good = x.id === 'tel' ? /^05\d{8}$/.test(digits(v)) : v.length > (x.id === 'addr' ? 5 : 1), e = $(`#${x.id}-e`); e.hidden = good; e.textContent = good ? '' : MSG[x.id]; x.setAttribute('aria-invalid', !good); x.setAttribute('aria-describedby', e.id); return good; };
const guard = f => { const F = $$('input', f).filter(x => MSG[x.id]); for (const x of F) { x.addEventListener('blur', () => x.value && check(x)); x.addEventListener('input', () => x.getAttribute('aria-invalid') === 'true' && check(x)); } return () => { const bad = F.filter(x => !check(x)); bad[0]?.focus(); return !bad.length; }; };
const right = guard(cf); cf.addEventListener('input', bill); cf.addEventListener('change', bill);
/* the one place to connect the payment gateway: create the order, then send the customer to the gateway's page.
   It must answer only after the order is saved. Card details are never typed on this page. Track Purchase from the real success page, not here */
const pay = order => new Promise(done => setTimeout(() => done(order), 1100));
cf.addEventListener('submit', async e => {
  e.preventDefault(); if (cf.classList.contains('busy') || !right()) return; cf.classList.add('busy'); $('#pay span').textContent = 'لحظة، نؤكد طلبك';
  const name = $('#name').value.trim().split(' ')[0], l = cart; await pay({ items: l, method: $('[name=pay]:checked').value }); cf.classList.remove('busy');
  $('h1', ok).textContent = `شكرًا ${name}، وصلنا طلبك`; $('p', ok).textContent = 'هكذا تظهر صفحة التأكيد للعميل بعد الدفع، ومعها رقم الطلب وموعد التوصيل.'; $('.ok-l', ok).innerHTML = l.slice(0, 5).map(([id]) => `<li><img src="${face(id)}" alt="${esc(label(id))}" width="110" height="110"></li>`).join('');
  cart = []; save(); history.replaceState(null, '', location.pathname + location.search); view('ok'); draw();
});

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
  if (b = on('[data-add]')) { const p = D.p[V[b.dataset.add].pid]; if (p.v.length > 1 && !pd.open) { location.hash = `p-${V[b.dataset.add].pid}`; return; } return added([[b.dataset.add, 1]]); }
  if (b = on('[data-now]')) { if (!cart.some(c => c[0] === b.dataset.now)) { put(b.dataset.now); track('AddToCart', [[b.dataset.now, 1]]); } return toPay(); }
  if (b = on('[data-q]')) { put(b.dataset.q, +b.dataset.d); const s = `[data-q="${b.dataset.q}"][data-d="${b.dataset.d}"]`; return ($(s, co.hidden ? ca : co) || $('.x', ca))?.focus(); }
  if (b = on('[data-undo]')) { put(b.dataset.undo); return $('.x', ca).focus(); }
  if (on('[data-co]')) return toPay();
  if (on('[data-cart]')) { gone = null; draw(); return ca.showModal(); }
  if (on('[data-back]')) return view('shop');
  if (on('[data-x]') || t === ca || t === pd) return (on('dialog') || t).close();
  if (b = on('[data-go]')) { e.preventDefault(); const k = b.dataset.go; if (main.hidden) view('shop'); if (ca.open) ca.close(); (k === 'top' ? document.body : $('#' + k)).scrollIntoView({ behavior: CALM ? 'instant' : 'smooth' }); }
});
const route = () => { const h = location.hash, m = h.match(/^#p-(\d+)$/); if (m) { if (main.hidden) view('shop'); const v = V[m[1]]; show(v ? v.pid : m[1], m[1]); } else if (h === '#checkout') cart.length ? toPay() : view('shop'); else { shut(); if (main.hidden && ok.hidden) view('shop'); } };
addEventListener('hashchange', route); addEventListener('popstate', () => { if (location.hash !== '#checkout' && !co.hidden) view('shop'); });

/* help form: writes the message, keeps nothing */
const hf = $('#hf'), hok = guard(hf); hf.addEventListener('submit', e => { e.preventDefault(); if (!hok()) return; const m = `السلام عليكم، أبحث عن ${$('[name=want]:checked', hf).value}، وأحتاج ترشيحكم.\nالاسم: ${$('#h-name').value.trim()}${$('#h-note').value.trim() ? `\nملاحظة: ${$('#h-note').value.trim()}` : ''}`; track('Contact'); const a = document.createElement('a'); a.href = waLink(m); a.target = '_blank'; a.rel = 'noopener'; a.click(); });

/* room tabs */
const tabs = $$('[role=tab]'); const pick = i => tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; $('#rp' + j).hidden = i !== j; });
tabs.forEach((t, i) => { t.addEventListener('click', () => pick(i)); t.addEventListener('keydown', e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d) { const n = (i + d + tabs.length) % tabs.length; pick(n); tabs[n].focus(); } }); });
/* arrows of the rows */
for (const r of $$('.rail')) { const u = $('ul', r), [n, p] = $$('.ar', r), go = d => u.scrollBy({ left: d * u.clientWidth * .75, behavior: CALM ? 'instant' : 'smooth' }), at = () => { const x = Math.abs(u.scrollLeft); p.disabled = x < 8; n.disabled = x > u.scrollWidth - u.clientWidth - 8; }; n.onclick = () => go(-1); p.onclick = () => go(1); u.addEventListener('scroll', at, { passive: true }); addEventListener('resize', at); at(); }
/* header over the picture, then solid */
const hd = $('#hd'), top = new IntersectionObserver(l => hd.classList.toggle('sol', !l[0].isIntersecting), { rootMargin: '-90px 0px 0px' }); top.observe(hero);
/* the dock shows where you are */
const links = $$('.dock [data-go],.hd nav a'), spy = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) for (const a of links) a.classList.toggle('on', a.dataset.go === x.target.id); }, { rootMargin: '-45% 0px -50%' }); for (const g of [...$$('.gp[data-g]'), $('#ways'), hero]) spy.observe(g);
if (!CALM) { const up = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) { x.target.classList.remove('wait'); up.unobserve(x.target); } }, { threshold: .06 }); for (const x of $$('.rise')) if (x.getBoundingClientRect().top > innerHeight) { x.classList.add('wait'); up.observe(x); } }
draw(); if (location.hash) route();
}
