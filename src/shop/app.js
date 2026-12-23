{
const { v: V, i: IC, pixel: PIXEL, wa: WA, store: STORE, free: FREE, own: OWN } = window.LMD, R = document.body.dataset.r;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ic = n => `<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${IC[n]}</svg>`;
const num = h => (h / 100).toLocaleString('en-US', { minimumFractionDigits: h % 100 ? 2 : 0, maximumFractionDigits: 2 });
const sar = h => `<span class="sar"><bdi>${num(h)}</bdi> ر.س</span>`;
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set = (k, x) => { try { localStorage.setItem(k, JSON.stringify(x)); } catch {} };

/* Meta events: on the store's own domain only */
if (/(^|\.)lamaisondoree\.com$/.test(location.hostname) && PIXEL) { const n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; window._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = []; const s = document.createElement('script'); s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js'; document.head.append(s); fbq('init', PIXEL); fbq('track', 'PageView'); }
const track = (e, ids = [], value) => window.fbq && fbq('track', e, ids.length ? { content_type: 'product', content_ids: ids, value: value / 100, currency: 'SAR' } : {});

/* DEMO: sample ratings, on the GitHub preview only. Set to false to hide every one of them. Real ones go in REVIEWS: { productId: [{ s: 5, n: 'name', t: 'text' }] } */
const DEMO = /(^|\.)github\.io$/.test(location.hostname), REVIEWS = {};
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
const rate = id => { const l = REVIEWS[id]; if (l?.length) return [l.reduce((a, x) => a + x.s, 0) / l.length, l.length]; return DEMO ? [4.4 + hash(id) % 6 / 10, 8 + hash(id) % 40] : null; };
for (const e of $$('[data-rt]')) { const r = rate(e.dataset.rt); if (!r) continue; e.innerHTML = `${ic('star')}<bdi>${r[0].toFixed(1)}</bdi><small>(${r[1]})</small><span class="vh">من 5${DEMO ? '، مثال' : ''}</span>`; e.hidden = false; }
if (DEMO) document.body.insertAdjacentHTML('afterbegin', '<p class="demo">معاينة: التقييمات بيانات تجريبية للشكل فقط، ولا تظهر في نسخة العملاء.</p>');

/* the ad's own tags travel with the customer, inside the pages and to the store */
const KEEP = /^(utm_\w+|fbclid|gclid|gbraid|wbraid|ttclid|sccid)$/i, now = [...new URLSearchParams(location.search)].filter(([k]) => KEEP.test(k));
try { if (now.length) sessionStorage.setItem('lmd-ad', JSON.stringify(now)); } catch {}
const ad = now.length ? now : (() => { try { return JSON.parse(sessionStorage.getItem('lmd-ad')) || []; } catch { return []; } })();
const buyUrl = id => { const u = new URL(STORE + id); for (const [k, x] of ad) u.searchParams.set(k, x); return u.href; };
for (const a of $$('[data-buy]')) { const u = new URL(a.href); a.href = buyUrl(u.searchParams.get('product_id')); }

/* cart and wishlist */
let cart = get('lmd-cart', []).filter(([id]) => V[id]), wish = get('lmd-wish', []);
const open = d => { if (!d.open) d.showModal(); };
const drawCart = () => {
  const n = cart.reduce((s, x) => s + x[1], 0), sum = cart.reduce((s, [id, q]) => s + V[id][2] * q, 0), small = !cart.some(([id]) => V[id][5]);
  for (const b of $$('[data-cn]')) { b.textContent = n; b.hidden = !n; }
  if (!n) { $('#cart-in').innerHTML = `<div class="e0"><p>سلتك فارغة. ابدأ بالأكثر مبيعًا أو تصفّح الأقسام.</p><a class="btn" href="${R}all/"><span>تصفّح القطع</span></a></div>`; return; }
  const text = `السلام عليكم، أرغب في إتمام هذا الطلب:\n${cart.map(([id, q]) => `${q} × ${V[id][1]}، كود ${V[id][4]}، ${num(V[id][2] * q)} ر.س`).join('\n')}\nالإجمالي ${num(sum)} ر.س. أرجو تأكيد التوصيل وطريقة الدفع.`;
  $('#cart-in').innerHTML = `${small ? `<div class="fs">${sum >= FREE ? 'توصيل طلبك مجاني داخل المملكة' : `باقي ${sar(FREE - sum)} ويصلك التوصيل مجانًا`}<i style="--p:${Math.min(100, sum / FREE * 100)}%"></i></div>` : ''}
<ul class="ci">${cart.map(([id, q]) => `<li><span class="th"><img src="${R}img/${V[id][3]}.webp" alt="" width="84" height="84"></span><div><a href="${R}p/${V[id][0]}/?v=${id}">${V[id][1]}</a><div class="r"><b>${sar(V[id][2] * q)}</b><span class="qt"><button type="button" data-q="${id}" data-d="-1" aria-label="${q > 1 ? 'أقل' : 'احذف'}">${ic(q > 1 ? 'minus' : 'x')}</button><span>${q}</span><button type="button" data-q="${id}" data-d="1" aria-label="أكثر">${ic('plus')}</button></span></div></div></li>`).join('')}</ul>
<div class="dr-f"><p class="tot"><span>الإجمالي شامل الضريبة</span><b>${sar(sum)}</b></p><a class="btn" data-wa data-ids="${cart.map(x => x[0])}" data-val="${sum}" href="https://wa.me/${WA}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener"><span>${ic('wa')}أرسل الطلب عبر واتساب</span></a><small>تصل سلتك كاملة لفريقنا، ونؤكد معك التوصيل والدفع.${cart.some(([id]) => V[id][5]) ? ' الأثاث خارج الرياض نرسل تكلفة توصيله أولًا.' : ''}</small></div>`;
};
const put = (id, q = 1) => { const x = cart.find(c => c[0] === id); x ? x[1] += q : cart.push([id, q]); cart = cart.filter(c => c[1] > 0); set('lmd-cart', cart); drawCart(); };
const drawWish = () => { for (const b of $$('[data-wish]')) b.setAttribute('aria-pressed', wish.includes(b.dataset.wish)); for (const b of $$('[data-wn]')) { b.textContent = wish.length; b.hidden = !wish.length; } };
drawCart(); drawWish();
const sumLook = f => { const l = $$('input[data-id]:checked', f), t = $('[data-tot]', f), s = l.reduce((a, x) => a + x.dataset.p * x.dataset.q, +(t.dataset.base || 0)); t.innerHTML = sar(s); const b = $('[data-addlook]', f); b.disabled = !l.length; const m = $('[data-mt]', f); if (m) m.hidden = !l.length; };

document.addEventListener('click', e => {
  const t = e.target, on = s => t.closest(s); let b;
  if (b = on('[data-open]')) return open($('#' + b.dataset.open));
  if (on('[data-close]') || (t.tagName === 'DIALOG')) return on('dialog').close();
  if (b = on('[data-add]')) { put(b.dataset.add); track('AddToCart', [b.dataset.add], V[b.dataset.add][2]); return open($('#cart')); }
  if (b = on('[data-addlook]')) { const l = $$('input[data-id]:checked', b.closest('form')).map(x => [x.dataset.id, +x.dataset.q]); if (b.dataset.with) l.unshift([b.dataset.with, 1]); l.forEach(x => put(...x)); track('AddToCart', l.map(x => x[0]), l.reduce((s, [id, q]) => s + V[id][2] * q, 0)); return open($('#cart')); }
  if (b = on('[data-q]') && on('button[data-d]')) { put(b.dataset.q, +b.dataset.d); return; }
  if (b = on('[data-wish]')) { const id = b.dataset.wish; wish = wish.includes(id) ? wish.filter(x => x !== id) : [...wish, id]; set('lmd-wish', wish); return drawWish(); }
  if (b = on('[data-tab]')) { for (const x of $$('[role=tab]', b.parentNode)) { const y = x === b; x.setAttribute('aria-selected', y); x.tabIndex = y ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !y; } b.scrollIntoView({ block: 'nearest', inline: 'center' }); return; }
  if (b = on('[data-hs]')) { const p = b.closest('.lk'); for (const x of $$('.on', p)) x.classList.remove('on'); b.classList.add('on'); const r = $(`[data-row="${b.dataset.hs}"]`, p); r.classList.add('on'); r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
  if (b = on('[data-wa]')) track('Contact', (b.dataset.ids || '').split(',').filter(Boolean), +b.dataset.val || 0);
  if (b = on('[data-buy]')) { const id = new URL(b.href).searchParams.get('product_id'); track('InitiateCheckout', [id], V[id][2]); }
});
document.addEventListener('keydown', e => { const t = e.target.closest?.('[role=tab]'); if (!t || !/^Arrow(Left|Right)$/.test(e.key)) return; const l = $$('[role=tab]', t.parentNode), n = l[(l.indexOf(t) + (e.key === 'ArrowLeft' ? 1 : l.length - 1)) % l.length]; n.click(); n.focus(); });
for (const f of $$('[data-look]')) { f.addEventListener('submit', e => e.preventDefault()); f.addEventListener('change', () => sumLook(f)); sumLook(f); }
for (const t of $$('[role=tab][aria-selected=false]')) t.tabIndex = -1;
/* on a phone the hero opens on its middle card, like the desktop */
{ const h = $('.hcs'), m = $('.hc.mid'); if (h && h.scrollWidth > h.clientWidth) h.scrollLeft += m.getBoundingClientRect().left - (innerWidth - m.offsetWidth) / 2; }

/* lists: kind, order, search and wishlist */
const list = $('.grid.full');
if (list) {
  const cards = [...list.children], q = $('#q'), u = new URLSearchParams(location.search), onlyWish = u.has('wish'); let kind = '';
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u064b-\u065f\u0300-\u036f\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/كنبه|كنبات/g, 'كنب').replace(/\bال/g, '');
  const text = new Map(cards.map(c => [c, norm(c.dataset.name)]));
  const run = () => { const w = norm(q?.value || '').split(/\s+/).filter(Boolean).map(x => x.replace(/^ال(?=..)/, '')); let n = 0;
    for (const c of cards) { const ok = (!kind || c.dataset.kind === kind) && w.every(x => text.get(c).includes(x)) && (!onlyWish || wish.includes($('[data-wish]', c).dataset.wish)); c.hidden = !ok; n += ok; }
    $('#cnt').textContent = `${n} قطعة`; $('#em').hidden = !!n; };
  if (q) { q.value = u.get('q') || ''; q.addEventListener('input', run); if (!onlyWish && matchMedia('(hover:hover)').matches) q.focus({ preventScroll: true }); }
  if (onlyWish) { $('.ph h1').textContent = 'المفضلة'; $('.ph p').textContent = 'القطع التي حفظتها على هذا الجهاز.'; $('#em h2').textContent = 'لم تحفظ أي قطعة بعد'; $('#em p').textContent = 'اضغط على القلب في أي قطعة لتجدها هنا.'; }
  for (const b of $$('.ch button')) b.addEventListener('click', () => { kind = b.dataset.k; for (const x of $$('.ch button')) x.setAttribute('aria-pressed', x === b); run(); });
  $('#sort').addEventListener('change', e => { const s = e.target.value; list.append(...(s ? [...cards].sort((a, b) => (a.dataset.price - b.dataset.price) * (s === 'up' ? 1 : -1)) : cards)); });
  $('#clr').addEventListener('click', () => { if (onlyWish) return void (location.href = R + 'all/'); if (q) q.value = ''; $('.ch button').click(); });
  run();
}

/* product page */
const pd = $('.pd');
if (pd) {
  const vs = JSON.parse($('#vs').textContent), pid = pd.dataset.pid, gm = $('#gm'), title = $('h1').textContent; let cur = vs[0];
  const thumbs = () => { const f = $$('figure', gm); $('#gt').innerHTML = f.length > 1 ? f.map((x, i) => `<button type="button" aria-label="الصورة ${i + 1}" aria-current="${!i}"><img src="${$('img', x).src}" alt=""></button>`).join('') : ''; $$('#gt button').forEach((b, i) => b.onclick = () => gm.scrollTo({ left: -i * gm.clientWidth, behavior: 'smooth' })); };
  gm.addEventListener('scroll', () => { const i = Math.round(Math.abs(gm.scrollLeft) / gm.clientWidth); $$('#gt button').forEach((b, j) => b.setAttribute('aria-current', i === j)); }, { passive: true });
  gm.addEventListener('click', e => { const f = e.target.closest('figure'); if (!f || !matchMedia('(hover:hover)').matches) return; f.classList.toggle('z'); aim(e, f); });
  const aim = (e, f) => { const r = f.getBoundingClientRect(); f.style.setProperty('--x', (e.clientX - r.left) / r.width * 100 + '%'); f.style.setProperty('--y', (e.clientY - r.top) / r.height * 100 + '%'); };
  gm.addEventListener('mousemove', e => { const f = e.target.closest('figure.z'); if (f) aim(e, f); }); gm.addEventListener('mouseleave', () => $$('.z', gm).forEach(f => f.classList.remove('z')));
  const links = () => { const a = $('#alt'); if (a.hasAttribute('data-buy')) a.href = buyUrl(cur.id); else { a.href = `https://wa.me/${WA}?text=${encodeURIComponent(`السلام عليكم، أرغب في طلب ${V[cur.id][1]}، كود ${cur.k}، بسعر ${num(cur.p)} ر.س. أرجو تأكيد مدة التوصيل.\n${location.origin + location.pathname}?v=${cur.id}`)}`; a.dataset.ids = cur.id; a.dataset.val = cur.p; } };
  const pick = v => { cur = v;
    $('#pr').innerHTML = $('#pr2').innerHTML = sar(v.p); $('#q4').textContent = v.p <= 500000 ? `أو 4 دفعات × ${num(Math.round(v.p / 4))} ر.س مع تابي` : 'اسألنا عن خيارات التقسيط لهذه القطعة';
    $('#av').textContent = v.o ? 'غير متوفرة حاليًا' : v.e; $('#av').classList.toggle('no', !!v.o);
    for (const b of [$('#add'), $('#add2')]) { b.dataset.add = v.id; b.disabled = !!v.o; }
    $('#sku').textContent = v.k; const w = $('[data-with]'); if (w) { w.dataset.with = v.id; $('.mt [data-tot]').dataset.base = v.p; sumLook($('.mt')); }
    for (const [k, x] of v.d) for (const d of $$('#dl dt')) if (d.textContent === k) d.nextSibling.innerHTML = `<bdi>${x}</bdi> سم`;
    if (v.dw) $('#dw').innerHTML = v.dw;
    gm.innerHTML = v.g.map(([k, t], i) => `<figure class="${/[ca]/.test(t) ? 'cut' : 'full'}"><img src="${R}img/${k}.webp" alt="${title}${i ? '، صورة إضافية' : ''}" width="760" height="760"${OWN.includes(k) ? ' data-own' : ''}>${t === 'r' ? '<figcaption>صورة تصوّرية</figcaption>' : t === 'p' ? '<figcaption>في المكان</figcaption>' : ''}</figure>`).join(''); gm.scrollLeft = 0; thumbs(); links();
    history.replaceState(null, '', `?v=${v.id}`); };
  const names = Object.fromEntries($$('input[name=color]').map(x => [x.value, x.closest('label').title]));
  const opts = () => { for (const z of $$('input[name=size]')) z.disabled = !vs.some(v => v.z === z.value && (!names[cur.c] || v.c === cur.c)); };
  const sync = () => { for (const x of $$('input[name=color]')) x.checked = x.value === cur.c; for (const x of $$('input[name=size]')) x.checked = x.value === cur.z; if ($('#cn')) $('#cn').textContent = names[cur.c]; opts(); };
  for (const x of $$('.op input')) x.addEventListener('change', () => { const c = $('input[name=color]:checked')?.value ?? cur.c, z = $('input[name=size]:checked')?.value ?? cur.z; pick(vs.find(v => v.c === c && v.z === z) || vs.find(v => (x.name === 'color' ? v.c === c : v.z === z))); sync(); });
  const want = vs.find(v => v.id === new URLSearchParams(location.search).get('v')); if (want && want !== vs[0]) pick(want); else { thumbs(); links(); } sync();
  $('#av').classList.toggle('no', !!cur.o); track('ViewContent', [cur.id], cur.p);
  new IntersectionObserver(([e]) => $('#sk').classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < innerHeight)).observe($('#by'));
  const r = rate(pid); if (r) { const l = REVIEWS[pid] || [{ s: 5, n: 'اسم العميل، الرياض', t: 'هنا يظهر رأي العميل في الخامة والمقاس كما كتبه.' }, { s: 5, n: 'اسم العميل، جدة', t: 'هنا يظهر رأي العميل في التغليف والتوصيل.' }, { s: 4, n: 'اسم العميل، الدمام', t: 'هنا يظهر رأي العميل بعد شهر من الاستخدام.' }];
    const st = s => `<span class="str" role="img" aria-label="${s} من 5">${[1, 2, 3, 4, 5].map(i => ic('star').replace('"i"', `"i${i > Math.round(s) ? ' off' : ''}"`)).join('')}</span>`;
    const five = Math.round((r[0] - 4) * 100), dist = REVIEWS[pid] ? [5, 4, 3, 2, 1].map(s => l.filter(x => x.s === s).length / l.length * 100) : [five, 100 - five, 0, 0, 0];
    $('[data-rl]').hidden = $('#reviews').hidden = false;
    $('#rv').innerHTML = `${REVIEWS[pid] ? '' : '<p class="smp">بيانات تجريبية لتوضيح الشكل فقط</p>'}<div class="rs"><div><strong>${r[0].toFixed(1)}</strong>${st(r[0])}<br><small>${r[1]} تقييم</small></div><ul>${dist.map((p, i) => `<li><bdi>${5 - i}</bdi><i style="--p:${p}%"></i></li>`).join('')}</ul></div><ul class="rv">${l.slice(0, 6).map(x => `<li>${st(x.s)}<b>${x.n}</b><p>${x.t}</p></li>`).join('')}</ul>`; }
}
}
