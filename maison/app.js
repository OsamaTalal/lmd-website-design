(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const B = document.body, R = B.dataset.r, WA = '966533301664', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const [N, P, G, MX, SKU, BR, DP, KN, OLD, PRE, PHO, DS, MORE, SZ, MT, CL] = Array(16).keys();
const nf = p => p.toLocaleString('en-US', { minimumFractionDigits: p % 1 ? 2 : 0, maximumFractionDigits: 2 });
const price = p => `<span class="pr" aria-label="${nf(p)} ريال"><bdi aria-hidden="true">${nf(p)}</bdi><i aria-hidden="true">\u20C1</i></span>`;
const HEART = $('.ics a svg').outerHTML;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const say = t => { $('[data-live]').textContent = ''; setTimeout(() => $('[data-live]').textContent = t, 50); };
const count = n => n == 0 ? 'لا منتجات' : n == 1 ? 'منتج واحد' : n == 2 ? 'منتجان' : n <= 10 ? n + ' منتجات' : n + ' منتجًا';
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9L12 2.6Z"/></svg>', TBY = '<svg class="tl4" role="img" aria-label="تابي"><use href="#tby"/></svg>';
const rate = i => { const v = LMDX[1][i]; return `<p class="rg">${STAR}${v ? `<b>${v[0].toFixed(1)}</b><span>(${v[1]})</span>` : `<b>${LMDX[0]}</b><span>(${LMDX[2]})</span><span>تقييم المتجر</span>`}</p>`; };
const tb = p => p >= 200 && p <= 2000, four = p => tb(p) ? `<p class="in4 t4">4 دفعات بقيمة <b>${Math.ceil(p / 4).toLocaleString('en-US')}</b> <i class="ry" role="img" aria-label="ريال">\u20C1</i> مع ${TBY}</p>` : '';
const goods = i => ['hospitality', 'scents'].includes(LMD[i][DP]);

const co = $('[data-co]'); let cart;
// decor and scents: free from 1,500, 35 below. Furniture: free in Riyadh, a quote elsewhere
const ship = () => { const f = co.elements; if (f.how.value == 'pick') return [0, 'مجانًا']; const furn = cart.some(([i]) => !goods(i)); if (furn && f.city.value != 'الرياض') return [0, 'نرسل لك التكلفة لتوافق عليها']; if (furn || total() >= 1500) return [0, 'مجانًا']; return [35, price(35)]; };

/* ---- cart: a list, so the pieces stay in the order they were added ---- */
const KEY = 'lmd-store-cart';
const pull = () => { cart = load(KEY, []); if (!Array.isArray(cart)) cart = []; cart = cart.filter(c => LMD[c[0]] && c[1] > 0).map(([i, q]) => [String(i), Math.floor(q)]); last = cart.map(c => [...c]); };
// what changed in the cart since last time, for tracking: one place for every button that adds or removes
let last = []; const T = (...a) => { try { window.LMDT?.(...a); } catch {} }, diff = () => { const m = new Map(last); cart.forEach(([i, q]) => { m.set(i, q - (m.get(i) || 0)); }); const up = [], down = []; m.forEach((d, i) => { if (!cart.some(c => c[0] == i)) down.push([i, d]); else if (d > 0) up.push([i, d]); else if (d < 0) down.push([i, -d]); }); last = cart.map(c => [...c]); if (up.length) T('add_to_cart', up); if (down.length) T('remove_from_cart', down); };
const total = () => cart.reduce((a, [i, q]) => a + LMD[i][P] * q, 0);
// a pre-order is paid in two halves: one when it is confirmed, one before delivery
const PRET = 'طلب مسبق، خلال 4 إلى 7 أشهر', later = () => cart.reduce((a, [i, q]) => a + (LMD[i][PRE] ? LMD[i][P] * q / 2 : 0), 0), halves = s => later() ? `<div class="now"><dt>تدفع الآن</dt><dd>${price(s - later())}</dd></div><div><dt>قبل توصيل الطلب المسبق</dt><dd>${price(later())}</dd></div>` : '';
const save = () => { keep(KEY, cart); diff(); draw(); };
const put = (i, q = 1) => { const c = cart.find(c => c[0] == i); c ? c[1] += q : cart.push([String(i), q]); };
const facts = x => [[x[CL], 'اللون'], [x[MT], 'الخامة'], [x[SZ], 'المقاس']].filter(f => f[0]).map(([v, t]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('');
const pic = (i, tag = 'a') => { const x = LMD[i], t = `<img src="${R}img/${x[G]}.webp" alt="">`; return tag == 'a' ? `<a class="th${x[PHO] ? ' ph' : ''}" href="${R}p/${i}/" tabindex="-1" aria-hidden="true">${t}</a>` : `<span class="th${x[PHO] ? ' ph' : ''}">${t}</span>`; };
const OKS = '<svg class="oks" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.500l4 4L18 8"/></svg>', BIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg>';
let fresh1 = '';
const row = ([i, q], edit) => { const x = LMD[i], f = facts(x); return `<div class="ci${fresh1 == i ? ' nw' : ''}" data-ci="${i}">${pic(i)}<div>${x[BR] ? `<p class="cb"><bdi>${esc(x[BR])}</bdi></p>` : ''}<a class="cn" href="${R}p/${i}/">${x[N]}</a>${x[DS] ? `<p class="cd">${x[DS]}</p>` : ''}${f ? `<dl class="cf1">${f}</dl>` : ''}<p class="stk"><i></i>${x[PRE] ? PRET : 'متوفر الآن'}</p>${edit ? `<div class="cq"><span class="qt"><button data-q="-1" data-i="${i}" aria-label="${q > 1 ? 'أنقص' : 'احذف'} ${x[N]}">${q > 1 ? '−' : BIN}</button><b>${q}</b><button data-q="1" data-i="${i}" aria-label="زد ${x[N]}">+</button></span><button class="lt" data-later="${i}" aria-label="انقل ${x[N]} إلى المفضلة">${HEART}</button>${price(x[P] * q)}</div>` : `<div class="cq"><span>${q > 1 ? `الكمية ${q}` : 'قطعة واحدة'}</span>${price(x[P] * q)}</div>`}</div></div>`; };
// a square that adds its piece with one tap: the plus turns into a green tick
const sq1 = (i, at) => `<li class="sq">${pic(i)}<button class="plus" data-${at}="${i}" aria-label="أضف ${LMD[i][N]} إلى السلة"><i></i>${OKS}</button><a class="nm" href="${R}p/${i}/">${LMD[i][N]}</a>${price(LMD[i][P])}</li>`;
// what goes with a piece and is not in the cart yet; once its own list is used up, the lists of the other pieces in the cart
const mates = i => [...new Set([i, ...cart.map(c => c[0])].flatMap(j => LMDP[j] || []).map(String))].filter(j => !cart.some(c => LMD[c[0]][KN] == LMD[j][KN]));
const digits = v => v.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s-]/g, '');
function draw() {
  const n = cart.reduce((a, c) => a + c[1], 0); $$('[data-n]').forEach(e => { e.textContent = n; e.hidden = !n; });
  const over = cart.some(([i, q]) => !LMD[i][PRE] && q > LMD[i][MX]), sm = total(), g = n && cart.every(([i]) => goods(i)), off = cart.reduce((a, [i, q]) => a + Math.max(0, (LMD[i][OLD] || 0) - LMD[i][P]) * q, 0), c = $('[data-cart]'), y = c.scrollTop, had = new Map($$('img', c).map(m => [m.src, m])), x0 = $('.sqs', c)?.scrollLeft || 0;
  if (!n) { c.innerHTML = `<div class="em">${BAG}<p>سلتك تنتظر أول قطعة.</p><a class="btn" href="${R}best/">ابدأ بالأكثر مبيعًا</a></div>`; }
  else {
    const l = mates(cart.at(-1)[0]).slice(0, 8);
    c.innerHTML = `<div class="cl">${cart.map(c => row(c, 1)).join('')}</div>${l.length ? `<section class="up"><h3>قطع <mark>تكمّل اختيارك</mark></h3><ul class="sqs" tabindex="0" aria-label="قطع تكمّل طلبك">${l.map(i => sq1(i, 'up')).join('')}</ul></section>` : ''}<dl class="sum"><div><dt>المنتجات</dt><dd>${price(sm)}</dd></div>${off ? `<div class="off"><dt>وفّرت</dt><dd>${price(off)}</dd></div>` : ''}<div><dt>التوصيل</dt><dd>${!g || sm >= 1500 ? (g ? 'مجاني' : 'مجاني داخل الرياض') : price(35)}</dd></div>${halves(sm + (g && sm < 1500 ? 35 : 0))}</dl>${later() ? '' : four(sm)}<p class="fine">شامل الضريبة.${over ? ' بعض الكميات أكبر من المتوفر الآن، ونؤكدها لك قبل الدفع.' : ''}</p><div class="ce"><a class="btn" href="${R}checkout/"><span>إتمام الطلب</span>${price(sm)}</a></div>`;
    // the pictures already drawn are kept, so nothing blinks or decodes again
    $$('img', c).forEach(m => { const k = had.get(m.src); if (k) { had.set(m.src, 0); m.replaceWith(k); } }); c.scrollTop = y; const s = $('.sqs', c); if (s) s.scrollLeft = x0;
  }
  fresh1 = '';
  if ($('[data-co]')) sheet();
}
const BAG = $('.ics [data-open=cart] svg').outerHTML;
const show = id => { const d = $('#' + id); if (d.open) return; hush(); d.classList.add('hi'); setTimeout(() => d.classList.remove('hi'), 1000); d.showModal(); if (id == 'cart' && cart.length) T('view_cart', cart); };

/* ---- wishlist ---- */
const WK = 'lmd-store-wish'; let wish = load(WK, []); if (!Array.isArray(wish)) wish = [];
// a card turns through the other pictures of its piece: the ones in view take turns, the one under the pointer goes faster
const inview = new Set(), eye = new IntersectionObserver(l => l.forEach(e => e.isIntersecting ? inview.add(e.target) : inview.delete(e.target)), { threshold: .75 });
const watch = (r = document) => { if (!calm) $$('[data-im]', r).forEach(e => eye.observe(e)); };
const turn = im => {
  const a = $('a', im), id = a.getAttribute('href').match(/p\/(\d+)\//)[1], l = im.dataset.im.split(' '), b = $$('.sgm b', im), k = ((+im.dataset.k || 0) + 1) % (l.length + 1), set = () => { im.dataset.k = k; $$('.alt', im).forEach(e => e.classList.toggle('on', e.dataset.a == k)); b.forEach((e, j) => e.classList.toggle('on', j == k)); };
  if (!k) return set(); let e = $(`.alt[data-a="${k}"]`, im); if (e) return e.complete && set();
  e = new Image(); e.alt = ''; e.className = `alt ${l[k - 1].at(-1) == 'p' ? 'ph' : 'cu'}`; e.dataset.a = k; e.onload = () => requestAnimationFrame(() => requestAnimationFrame(set)); e.src = `${R}img/${id}-${l[k - 1].slice(0, -1)}s.webp`; a.append(e);
};
// nothing turns while the page is being scrolled or something has just been pressed
let busy = 0; ['scroll', 'click'].forEach(n => addEventListener(n, () => { busy = performance.now(); }, { passive: true, capture: true }));
if (!calm) { let n = 0, over; setInterval(() => { if (document.hidden || performance.now() - busy < 700 || $('dialog[open]')) return; const l = [...inview].filter(e => e != over); if (l.length) turn(l[n++ % l.length]); }, 1100); setInterval(() => over && turn(over), 1300); document.addEventListener('mouseover', e => { const c = e.target.closest?.('.pc'), im = c && $('[data-im]', c); if (im != over) { over = im; if (im) turn(im); } }); }
const wdraw = () => { wish = wish.filter(i => LMD[i]); $$('[data-w]').forEach(b => { const on = wish.includes(b.dataset.w); b.setAttribute('aria-pressed', on); }); $$('[data-wn]').forEach(e => { e.textContent = wish.length; e.hidden = !wish.length; }); if ($('[data-wl]')) wl(); };
const card = (i, H) => { const x = LMD[i], on = wish.includes(String(i)); return `<article class="pc"><div class="im"${x[MORE] ? ` data-im="${x[MORE]}"` : ''}><a href="${R}p/${i}/" class="${x[PHO] ? 'ph' : 'cu'}" tabindex="-1" aria-hidden="true"><img src="${R}img/${x[G]}.webp" alt=""></a>${x[MORE] ? `<i class="sgm">${'<b></b>'.repeat(x[MORE].split(' ').length + 1)}</i>` : ''}<button class="hrt" data-w="${i}" aria-pressed="${on}" aria-label="${on ? 'احذف' : 'أضف'} ${x[N]} ${on ? 'من' : 'إلى'} المفضلة">${HEART}</button></div><p class="br"><bdi>${esc(x[BR]) || '&nbsp;'}</bdi></p><${H}><a href="${R}p/${i}/">${x[N]}</a></${H}>${rate(i)}<p class="pp">${price(x[P])}</p>${four(x[P])}<button class="add" data-add="${i}">${x[PRE] ? 'اطلب مسبقًا' : 'أضف إلى السلة'}</button></article>`; };
const wl = () => { $('[data-we]').hidden = wish.length > 0; $('[data-wl]').innerHTML = wish.map(i => card(i, 'h2')).join(''); watch($('[data-wl]')); };
// a saved piece should feel saved: the heart fills and bursts, a small one flies to the header, and a note with the picture says so
const spark = b => { const s = document.createElement('span'); s.className = 'brst'; s.innerHTML = '<i></i>'.repeat(10); b.append(s); setTimeout(() => s.remove(), 900); };
let tt; const toast = (i, on, undo) => { const e = $('[data-tst]'), x = LMD[i]; e.innerHTML = `${pic(i, 'span')}${on ? TICK : ''}<p><b>${on ? 'محفوظة لك' : 'خرجت من المفضلة'}</b>${x[N]}</p>${on ? `<a href="${R}wishlist/">شاهد المفضلة</a>` : '<button>تراجع</button>'}`; const u = $('button', e); if (u) u.onclick = () => { undo(); e.classList.remove('on'); }; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 4200); };
const like = (i, b) => {
  const was = [...wish], on = !wish.includes(i), end = () => { wish = on ? [...wish.filter(j => j != i), i] : wish.filter(j => j != i); keep(WK, wish); wdraw(); };
  say(on ? 'أُضيفت إلى المفضلة' : 'حُذفت من المفضلة'); toast(i, on, () => { wish = was; keep(WK, wish); wdraw(); });
  const c = !on && !calm && b?.closest('[data-wl] .pc'); if (c) return c.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.94)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = end;
  end(); if (!b || calm) return; b.classList.remove('yes', 'no'); void b.offsetWidth; b.classList.add(on ? 'yes' : 'no'); if (!on) return;
  navigator.vibrate?.(12); spark(b);
  const h = $('.ics a'), s = $('svg', b).cloneNode(true), a = b.getBoundingClientRect(), z = $('svg', h).getBoundingClientRect(); s.setAttribute('class', 'fh'); s.style.cssText = `left:${a.left + a.width / 2 - 12}px;top:${a.top + a.height / 2 - 12}px`; B.append(s);
  const dx = z.left - a.left - a.width / 2 + 12, dy = z.top - a.top - a.height / 2 + 12, fin = () => { if (!s.isConnected) return; s.remove(); $('svg', h).animate([{ scale: 1 }, { scale: 1.45 }, { scale: 1 }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' }); };
  s.animate([{ transform: 'scale(1)', opacity: 0 }, { transform: `translate(${dx * .25}px,${dy * .25 - 34}px) scale(1.25)`, opacity: 1, offset: .35 }, { transform: `translate(${dx}px,${dy}px) scale(.8)`, opacity: .9 }], { duration: 780, delay: 180, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = fin; setTimeout(fin, 1300);
};

document.addEventListener('click', e => {
  if (e.target.tagName == 'DIALOG') return e.target.close();
  const t = e.target.closest('button,a'); if (!t) return; const d = t.dataset;
  if (d.open) show(d.open);
  else if ('close' in d) t.closest('dialog').close();
  else if (d.add) { const q = 'qty' in d ? +$('[data-qv]').textContent : 1, was = full(); put(d.add, q); save(); added(d.add, q, t, 0, win(was, d.add)); }
  else if ('tocart' in d) { hush(); show('cart'); }
  else if ('nx' in d) hush();
  else if (d.now) { put(d.now, +$('[data-qv]').textContent); save(); location.href = R + 'checkout/'; }
  else if (d.up) { if (t.classList.contains('ok')) return; const was = full(); put(d.up); keep(KEY, cart); diff(); t.classList.add('ok'); bump(); cheer(win(was, d.up)); setTimeout(() => { fresh1 = d.up; save(); $('#cart [data-close]').focus(); }, calm ? 0 : 1150); }
  else if (d.q) { const c = cart.find(c => c[0] == d.i); c[1] = +d.q ? c[1] + +d.q : 0; cart = cart.filter(c => c[1] > 0); if (!+d.q || !cart.some(c => c[0] == d.i)) return gone(d.i, () => { save(); $('#cart [data-close]').focus(); }); { save(); const n = $(`[data-cart] [data-ci="${d.i}"] .qt b`); if (n && !calm) n.animate([{ transform: `translateY(${d.q > 0 ? 12 : -12}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240 }); } ($(`[data-cart] [data-q="${d.q}"][data-i="${d.i}"]`) || $('#cart [data-close]')).focus(); }
  else if (d.w) like(d.w, t);
  else if (d.later) { const i = d.later; cart = cart.filter(c => c[0] != i); if (!wish.includes(i)) wish = [...wish, i]; keep(WK, wish); wdraw(); gone(i, () => { save(); $('#cart [data-close]').focus(); }); cheer(['محفوظة لك', 'تجدها في المفضلة متى أردت']); }
  else if ('bf' in d) { const s = t.closest('[data-best]'); $$('[data-bf]', s).forEach(b => b.setAttribute('aria-pressed', b == t)); $$('.pc', s).forEach(c => { c.hidden = !!d.bf && c.dataset.g != d.bf; if (!c.hidden && !calm) c.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' }); }); const r = $('.rail', $('.rw', s) || s); if (r && !r.matches('[data-strip]')) r.scrollLeft = 0; }
  else if ('addset' in d) { const c = $$('[data-si]:checked', t.closest('[data-set]')), was = full(); c.forEach(c => put(c.dataset.si, +c.dataset.q)); save(); added(c[0].dataset.si, 1, t, c.length, win(was, c[0].dataset.si)); }
  else if (t.closest('.mnu') && t.href) t.closest('dialog').close();
});

// a word that suits the room a piece is going to; a set that has all its pieces says so. No delivery or discount talk here
const full = () => LMDS.filter(s => s[1].every(j => cart.some(c => c[0] == j))).map(s => s[0]);
const WORDS = { living: ['إضافة تليق بمجلسك', 'قطعة يلتفت إليها ضيوفك'], dining: ['لمسة تجمّل سفرتك', 'قطعة تجتمع حولها العائلة'], bedroom: ['هدوء يليق بغرفتك', 'لمسة أنيقة لغرفة نومك'], outdoor: ['جلستك الخارجية تكتمل', 'قطعة تليق بأمسياتك'], lighting: ['ضوء يغيّر المكان', 'لمسة دافئة لبيتك'], rugs: ['أساس جميل للمكان', 'نسيج يجمع الغرفة'], hospitality: ['ضيافة تليق بضيوفك', 'تفصيلة تُلاحَظ'], scents: ['عطر يبقى في الذاكرة', 'أجمل ترحيب ببيتك'] };
let nth = 0; const win = (was, i) => { const s = full().find(n => !was.includes(n)); return s ? [`اكتملت مجموعة «${s}»`, 'قطع اختيرت لتجتمع في مكان واحد', 1] : [WORDS[LMD[i][DP]][nth++ % 2], `${LMD[i][N]} في سلتك`]; };
// the green tick with a short word, inside whichever window is open
const TICK = '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M7 12.4l3.4 3.4L17 9"/></svg>';
const burst = e => { if (calm) return; const s = document.createElement('span'); s.className = 'cft'; s.innerHTML = '<i></i>'.repeat(14); e.append(s); setTimeout(() => s.remove(), 1300); };
let ct; const cheer = ([t, s, big]) => { const e = $('[data-chr]'); ($('dialog[open]') || B).append(e); e.innerHTML = `${TICK}<p><b>${t}</b>${s}</p>`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); if (big) burst(e); navigator.vibrate?.(10); say(`${t}. ${s}`); clearTimeout(ct); ct = setTimeout(() => e.classList.remove('on'), 3600); };
// a line leaves the cart: it slides out, and what is under it glides up. Only transforms move, so the phone does not lay the cart out again on every frame
const gone = (i, end) => {
  const e = $(`[data-cart] [data-ci="${i}"]`); if (!e || calm) return end(); if (e.dataset.off) return; e.dataset.off = 1;
  const y0 = e.getBoundingClientRect(), next = e.nextElementSibling, h = next ? next.getBoundingClientRect().top - y0.top : y0.height, rest = []; for (let n = e; n && n != $('[data-cart]'); n = n.parentElement) for (let m = n.nextElementSibling; m; m = m.nextElementSibling) if (!m.matches('.ce')) rest.push(m);
  const o = { duration: 340, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' }; rest.slice(0, 8).forEach(m => m.animate([{ transform: 'none' }, { transform: `translateY(${-h}px)` }], { ...o, delay: 90 }));
  e.style.pointerEvents = 'none'; e.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-56px)' }], { ...o, duration: 220 }); setTimeout(end, 440);
};
/* ---- after "add": the picture flies to the cart, then a window offers what goes with the piece ---- */
const bump = () => $$('.ics [data-n]').forEach(e => e.animate?.([{ scale: 1 }, { scale: 1.6 }, { scale: 1 }], { duration: calm ? 0 : 380, easing: 'cubic-bezier(.3,1.6,.5,1)' }));
const many1 = n => n == 1 ? 'قطعة واحدة' : n == 2 ? 'قطعتان' : n <= 10 ? n + ' قطع' : n + ' قطعة';
// a small notice from the bottom: the tick, then checkout or the cart. It leaves on its own, never blocks the page, and a second piece refreshes it
const nb = $('[data-nb]'); let nt; const hush = () => { clearTimeout(nt); nb.classList.remove('on'); nb.inert = true; }, linger = () => { clearTimeout(nt); nt = setTimeout(hush, 5000); };
['pointerenter', 'focusin'].forEach(n => nb.addEventListener(n, () => clearTimeout(nt))); ['pointerleave', 'focusout'].forEach(n => nb.addEventListener(n, () => nb.classList.contains('on') && linger()));
const added = (i, q, btn, many, w) => {
  const x = LMD[i], n = cart.reduce((a, c) => a + c[1], 0);
  nb.innerHTML = `<div class="nh">${TICK}${pic(i, 'span')}<p><b>${w[0]}</b>${w[2] ? w[1] : many > 1 ? 'المجموعة كلها في سلتك الآن' : x[N]}</p><button class="ib" data-nx aria-label="إغلاق"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div><div class="na"><a class="btn" href="${R}checkout/">إتمام الطلب</a><button class="btn gh" data-tocart>عرض السلة (${n})</button></div>`;
  say(`أُضيفت إلى السلة: ${x[N]}. في سلتك ${many1(n)}`); nb.inert = false; nb.classList.add('on'); linger(); if (w[2]) burst($('.nh', nb));
  btn.dataset.t ??= btn.textContent; btn.classList.add('ok'); btn.innerHTML = OKS + 'في سلتك'; clearTimeout(btn.bt); btn.bt = setTimeout(() => { btn.classList.remove('ok'); btn.textContent = btn.dataset.t; }, 2200);
  const src = $('.im img,.gm figure img', btn.closest('.pc') || $('.pd') || document), to = $('.ics [data-open=cart]').getBoundingClientRect();
  if (calm || !src || !src.animate) return bump();
  const a = src.getBoundingClientRect(), z = Math.min(150, a.width), f = src.cloneNode(); f.removeAttribute('sizes'); f.className = 'fly'; f.style.cssText = `left:${a.left + a.width / 2 - z / 2}px;top:${Math.max(70, a.top + a.height / 2 - z / 2)}px;width:${z}px;height:${z}px`; B.append(f);
  const dx = to.left + to.width / 2 - (a.left + a.width / 2), dy = to.top + to.height / 2 - (parseFloat(f.style.top) + z / 2);
  const m = f.animate([{ transform: 'none', opacity: 0 }, { transform: 'scale(1.04)', opacity: 1, offset: .16 }, { transform: `translate(${dx * .55}px,${dy * .75}px) scale(.55)`, opacity: 1, offset: .62 }, { transform: `translate(${dx}px,${dy}px) scale(.1)`, opacity: .5 }], { duration: 820, easing: 'cubic-bezier(.4,.05,.2,1)' });
  let end = 0; const fin = () => { if (end++) return; f.remove(); bump(); }; m.onfinish = m.oncancel = fin; setTimeout(fin, 1100);
};

/* ---- coming back: pieces seen lately, and the cart that was left ---- */
const SK = 'lmd-store-seen'; let seen = load(SK, []); if (!Array.isArray(seen)) seen = []; seen = seen.map(String).filter(i => LMD[i]);
const here = location.pathname.match(/\/p\/(\d+)\//)?.[1], sr = $('[data-sr]');
if (sr) { const l = seen.filter(i => i != here).slice(0, 8); if (l.length > 1) { sr.innerHTML = l.map(i => card(i, 'h3')).join(''); watch(sr); $('[data-seen]').hidden = false; } }
if (here) keep(SK, [here, ...seen.filter(i => i != here)].slice(0, 12));
const back = () => { const e = $('[data-bk]'); if (!e) return; const n = cart.reduce((a, c) => a + c[1], 0); e.hidden = !n; if (n) e.innerHTML = `<span class="th"><img src="${R}img/${LMD[cart[0][0]][G]}.webp" alt=""></span><span><b>سلتك محفوظة</b>${n == 1 ? 'قطعة واحدة' : n == 2 ? 'قطعتان' : n <= 10 ? n + ' قطع' : n + ' قطعة'} بقيمة ${nf(total())} ريال</span><u>أكمل طلبك</u>`; };
addEventListener('storage', e => { if (e.key == KEY) { pull(); draw(); } if (e.key == WK) { wish = load(WK, []); wdraw(); } });
addEventListener('pageshow', e => { if (e.persisted) { pull(); draw(); back(); wish = load(WK, []); wdraw(); } });

/* ---- search as you type ---- */
const norm = s => s.replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase().trim();
const hay = Object.fromEntries(Object.entries(LMD).map(([i, x]) => [i, norm([x[N], x[BR], x[SKU], LMDD[x[DP]][0], LMDD[x[DP]][1][x[KN]]].join(' '))]));
// every word has to be there; a plain "ال" at the start of a word does not matter
const find = q => { const w = norm(q).split(/\s+/).filter(Boolean).map(w => w.length > 4 ? w.replace(/^ال/, '') : w); return i => w.every(x => hay[i].includes(x)); };
const DO = Object.keys(LMDD), sq = $('[data-sq]'), sg = $('[data-sg]'); let cur = -1;
const hint = () => {
  const q = sq.value.trim(); cur = -1; if (q.length < 2) return sg.hidden = true;
  const ok = find(q), nq = norm(q), hit = Object.keys(LMD).filter(ok).sort((a, b) => norm(LMD[b][N]).startsWith(nq) - norm(LMD[a][N]).startsWith(nq) || DO.indexOf(LMD[a][DP]) - DO.indexOf(LMD[b][DP])), ks = Object.entries(LMDD).flatMap(([d, [n, k]]) => [[n, d + '/'], ...Object.entries(k).map(([a, b]) => [b, `${d}/#${a}`])]).filter(([n], j, a) => norm(n).includes(nq) && a.findIndex(z => z[0] == n) == j).slice(0, 2);
  sg.innerHTML = ks.map(([n, u]) => `<a class="dl" href="${R}${u}">قسم ${n}</a>`).join('') + hit.slice(0, 5).map(i => `<a href="${R}p/${i}/"><span class="ci" style="display:contents"><img src="${R}img/${LMD[i][G]}.webp" alt="" style="max-height:52px;width:auto;max-width:58px;margin:auto"></span><span>${LMD[i][N]}</span>${price(LMD[i][P])}</a>`).join('') + (hit.length ? `<a class="dl" href="${R}all/?q=${encodeURIComponent(q)}">اعرض كل النتائج، ${count(hit.length)}</a>` : `<p>لا نتائج لكلمة «${esc(q)}». جرّب كلمة أقصر مثل كرسي أو شمعة.</p>`);
  sg.hidden = false;
};
sq.addEventListener('input', hint); sq.addEventListener('focus', hint);
sq.addEventListener('keydown', e => { const a = $$('a', sg); if (e.key == 'Escape') sg.hidden = true; else if (!sg.hidden && a.length && (e.key == 'ArrowDown' || e.key == 'ArrowUp')) { e.preventDefault(); cur = (cur + (e.key == 'ArrowDown' ? 1 : -1) + a.length) % a.length; a.forEach((x, j) => x.classList.toggle('on', j == cur)); } else if (e.key == 'Enter' && cur >= 0) { e.preventDefault(); a[cur].click(); } });
$('.se').addEventListener('submit', e => { if (!sq.value.trim()) { e.preventDefault(); sq.focus(); } });
document.addEventListener('pointerdown', e => { if (!e.target.closest('.se')) sg.hidden = true; });
$('.se').addEventListener('focusout', e => { if (e.relatedTarget && !e.relatedTarget.closest('.se')) sg.hidden = true; });

/* ---- sideways lists. In a right-to-left page scrollLeft runs from 0 down ---- */
const go = (el, x) => el.scrollTo({ left: x, behavior: calm ? 'auto' : 'smooth' });
$$('.rw').forEach(w => { const r = $('.rail', w), [p, n] = $$('.ar', w), step = () => { const c = r.children; return Math.abs(c[1]?.offsetLeft - c[0].offsetLeft) || r.clientWidth; }, st = () => { const x = Math.abs(r.scrollLeft); p.disabled = x < 4; n.disabled = x > r.scrollWidth - r.clientWidth - 4; }; [p, n].forEach((b, j) => b.onclick = () => go(r, r.scrollLeft + (j ? -1 : 1) * step() * Math.max(1, Math.floor(r.clientWidth / step()) - 1))); r.addEventListener('scroll', st, { passive: true }); new ResizeObserver(st).observe(r); });
/* ---- the opening: pictures melt into each other, each one stays about two seconds ---- */
const hero = $('[data-hero]');
if (hero) {
  const s = $$('.s', hero), b = $$('[data-s]', hero), n = s.length, STAY = 2000, MELT = 800; const off = calm; let k = 0, over = false, t, sx;
  const run = () => { clearTimeout(t); hero.classList.toggle('run', !off && !over); if (!off && !over) t = setTimeout(step, STAY + MELT); };
  // the other pictures arrive once the page itself is ready
  const fill = () => $$('[data-src],[data-srcset]', hero).forEach(e => { for (const n of ['srcset', 'src']) if (e.dataset[n]) { e[n] = e.dataset[n]; e.removeAttribute('data-' + n); } }); if (document.readyState == 'complete') fill(); else addEventListener('load', () => setTimeout(fill, 300));
  const step = () => { const p = $('img', s[(k + 1) % n]); if (document.hidden || scrollY > innerHeight * .9 || !p.complete || !p.naturalWidth) return t = setTimeout(step, 400); to(k + 1); };
  const to = j => { j = (j + n) % n; if (j != k) { s.forEach((e, i) => { e.classList.toggle('was', i == k); e.classList.toggle('on', i == j); e.inert = i != j; }); k = j; } b.forEach((x, i) => { x.removeAttribute('aria-current'); if (i == k) { void x.offsetWidth; x.setAttribute('aria-current', 'true'); } }); run(); };
  b.forEach((x, j) => x.onclick = () => to(j)); $$('[data-hs]', hero).forEach(x => x.onclick = () => to(k + +x.dataset.hs));
  const hold = v => { if (over != v) { over = v; run(); } };
  hero.addEventListener('mouseover', e => hold(!!e.target.closest('.ht>*'))); hero.addEventListener('mouseleave', () => hold(false)); hero.addEventListener('focusin', e => e.target.matches(':focus-visible') && hold(true)); hero.addEventListener('focusout', () => hold(false));
  hero.addEventListener('touchstart', e => { sx = e.touches[0].clientX; hold(true); }, { passive: true }); hero.addEventListener('touchcancel', () => hold(false)); hero.addEventListener('touchend', e => { hold(false); const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 44) to(k + (d > 0 ? 1 : -1)); }, { passive: true });
  run();
}
/* ---- the reviews drift on their own, round and round. A pointer, a finger or the keyboard holds them, a finger can also drag them ---- */
$$('[data-strip]').forEach(s => {
  const t = $('.trk', s), l = [...t.children]; if (calm) return; s.classList.add('go');
  l.forEach(f => { const c = f.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.inert = true; t.append(c); });
  let a, w = 0, hold = 0, seen = false, x0 = null, t0; const go2 = () => a && (seen && !hold ? a.play() : a.pause());
  const lay = () => { const n = Math.abs(t.children[l.length].offsetLeft - l[0].offsetLeft); if (!n || n == w) return; const at = a ? a.currentTime / (w / .036) : 0; w = n; a?.cancel(); a = t.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${w}px)` }], { duration: w / .036, iterations: Infinity }); a.currentTime = at * w / .036; go2(); };
  new ResizeObserver(lay).observe(t); new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; go2(); }).observe(s);
  s.addEventListener('pointerenter', e => { if (e.pointerType == 'mouse') { hold = 1; go2(); } }); s.addEventListener('pointerleave', e => { hold = 0; x0 = null; go2(); });
  s.addEventListener('focusin', () => { if (s.querySelector(':focus-visible') || s.matches(':focus-visible')) { hold = 1; go2(); } }); s.addEventListener('focusout', () => { hold = 0; go2(); });
  s.addEventListener('pointerdown', e => { if (e.pointerType == 'mouse' || !a) return; hold = 1; x0 = e.clientX; t0 = a.currentTime; go2(); });
  s.addEventListener('pointermove', e => { if (x0 == null) return; const d = w / .036; a.currentTime = (((t0 + (e.clientX - x0) / .036) % d) + d) % d; });
  ['pointerup', 'pointercancel'].forEach(n => s.addEventListener(n, e => { if (e.pointerType == 'mouse') return; hold = 0; x0 = null; go2(); }));
});
/* ---- small motions: underlines draw themselves, icons draw, questions and details unfold ---- */
B.classList.add('js');
$$('.sv svg path').forEach(p => p.setAttribute('pathLength', 1));
const seenIn = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seenIn.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('h2 mark,[data-in],.dp a,.bn,.bdl li').forEach(e => seenIn.observe(e));
// a question opens in one layout step; what comes after it then slides over by transform, so long pages stay smooth on phones
const trail = d => { const l = []; for (let n = d; n && n != B && n.id != 'm'; n = n.parentElement) { if (n != d && /auto|scroll/.test(getComputedStyle(n).overflowY)) break; for (let s = n.nextElementSibling; s; s = s.nextElementSibling) if (s.offsetParent && s.getBoundingClientRect().top < innerHeight + 900) l.push(s); } return l; };
document.addEventListener('click', e => {
  const m = e.target.closest('summary'), d = m?.parentElement; if (!d || calm || d.closest('.ft')) return; e.preventDefault(); d.stop?.();
  const open = !d.open, rest = trail(d), was = d.offsetHeight; d.open = !d.open; const dy = Math.abs(d.offsetHeight - was); if (!open) d.open = true; d.classList.toggle('shut', !open); d.classList.toggle('opn', open);
  const o = { duration: open ? 420 : 300, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'both' }, a = rest.map(x => x.animate([{ transform: `translateY(${-dy}px)` }, { transform: 'translateY(0)' }][open ? 'slice' : 'reverse'](), o));
  a.unshift(d.animate([{ clipPath: `inset(0 0 ${dy}px 0)` }, { clipPath: 'inset(0 0 0 0)' }][open ? 'slice' : 'reverse'](), o));
  d.stop = () => { d.stop = null; if (!open) d.open = false; d.classList.remove('shut'); a.forEach(x => x.cancel()); }; const mine = d.stop; a[0].onfinish = () => d.stop == mine && mine();
});
/* ---- tabs, sets ---- */
$$('[data-tabs]').forEach(s => { const t = $$('[role=tab]', s), on = k => t.forEach((b, j) => { b.setAttribute('aria-selected', j == k); b.tabIndex = j == k ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = j != k; }); t.forEach((b, k) => { b.onclick = () => on(k); b.onkeydown = e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d) { e.preventDefault(); const j = (k + d + t.length) % t.length; on(j); t[j].focus(); } }; }); });
$$('[data-set]').forEach(s => { const c = $$('[data-si]', s), f = () => { const on = c.filter(x => x.checked), b = $('[data-addset]', s); $('[data-st]', s).innerHTML = price(on.reduce((a, x) => a + LMD[x.dataset.si][P] * x.dataset.q, 0)); b.disabled = !on.length; b.textContent = on.length == c.length ? 'أضف المجموعة إلى السلة' : on.length ? 'أضف المختار إلى السلة' : 'اختر قطعة على الأقل'; }; const tot = $('[data-st]', s); let v = 0; const sum = () => c.reduce((a, x) => a + (x.checked ? LMD[x.dataset.si][P] * x.dataset.q : 0), 0); v = sum();
  c.forEach(x => x.onchange = () => { f(); if (calm) return; const l = x.closest('label'); l.classList.remove('tp'); void l.offsetWidth; l.classList.add('tp'); navigator.vibrate?.(8); const a = v, z = sum(), t0 = performance.now(); v = z; const go1 = t => { if (v != z) return; const k = Math.min(1, (t - t0) / 380), e = 1 - (1 - k) ** 3; tot.innerHTML = price(k < 1 ? Math.round(a + (z - a) * e) : z); if (k < 1) requestAnimationFrame(go1); }; requestAnimationFrame(go1); }); f(); });

/* ---- shelves: filter, sort, show more ---- */
const grid = $('[data-grid]');
if (grid) {
  const all = $$('.pc', grid), fi = $('[data-fi]'), so = $('[data-sort]'), url = new URLSearchParams(location.search), q = url.get('q')?.trim() || '', ok = q && find(q), STEP = 24; let k = '', lim = STEP;
  if (q) { $('[data-qt]').textContent = `نتائج «${q}»`; sq.value = q; document.title = `نتائج «${q}» | La Maison Dorée`; }
  const pick = n => $$(`input[name=${n}]:checked`, fi).map(i => i.value);
  // what is picked fades over to the new pieces, quickly; the first draw is instant
  let soon; const soft = () => { if (calm) return run(); clearTimeout(soon); grid.classList.add('out'); soon = setTimeout(() => { run(); grid.classList.remove('out'); $$('.pc:not([hidden])', grid).slice(0, 12).forEach((e, j) => e.animate([{ opacity: 0, transform: 'translateY(16px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: j * 28, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'backwards' })); }, 150); };
  const run = () => {
    const d = pick('d'), p = pick('p').map(v => v.split('-').map(Number)), b = pick('b'), a = pick('a');
    let l = all.filter(({ dataset: c }) => (!k || c.k == k) && (!ok || ok(c.i)) && (!d.length || d.includes(c.d)) && (!p.length || p.some(([x, y]) => c.p >= x && +c.p < y)) && (!b.length || b.includes(c.b)) && (!a.includes('in') || !('pre' in c)) && (!a.includes('sale') || 'o' in c));
    const s = so.value; if (s == 'n') l = l.sort((x, y) => y.dataset.i - x.dataset.i); else if (s) l = l.sort((x, y) => s * (x.dataset.p - y.dataset.p));
    all.forEach(x => x.hidden = true); l.forEach((x, j) => { x.hidden = j >= lim; if (j < lim) grid.append(x); });
    $$('[data-ct]').forEach(e => e.textContent = count(l.length)); $('[data-em]').hidden = l.length > 0; $('[data-more]').hidden = l.length <= lim;
    const c = $$('input:checked', fi); $('[data-ch]').hidden = !c.length; $('[data-ch]').innerHTML = c.map((i, j) => `<button data-x="${j}" aria-label="أزل ${esc(i.nextSibling.textContent)}">${esc(i.nextSibling.textContent)}</button>`).join(''); $$('[data-x]').forEach(x => x.onclick = () => { c[x.dataset.x].checked = false; fresh(); });
  };
  const fresh = () => { lim = STEP; soft(); };
  const kind = (v, push) => { k = v; $$('[data-k]').forEach(b => b.tagName == 'BUTTON' && b.setAttribute('aria-pressed', b.dataset.k == v)); if (push) history.replaceState(null, '', v ? '#' + v : location.pathname + location.search); fresh(); };
  const btns = $$('button[data-k]'); btns.forEach(b => b.onclick = () => kind(b.dataset.k, 1));
  const hash = () => { const v = location.hash.slice(1); if (btns.some(b => b.dataset.k == v)) { kind(v); scrollTo(0, 0); } }; addEventListener('hashchange', hash);
  const bb = url.get('b'); if (bb) $$('input[name=b]', fi).forEach(i => i.checked = i.value == bb);
  fi.addEventListener('change', fresh); so.addEventListener('change', fresh); $('[data-more]').onclick = () => { const n = lim; lim += STEP; run(); if (!calm) $$('.pc:not([hidden])', grid).slice(n, n + 8).forEach((e, j) => e.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: j * 28, easing: 'ease-out', fill: 'backwards' })); $$('.pc:not([hidden]) :is(h2,h3) a', grid)[n]?.focus({ preventScroll: true }); };
  $('[data-cl]').onclick = () => { $$('input:checked', fi).forEach(i => i.checked = false); if (q) return location.href = R + 'all/'; kind('', 1); };
  const pop = o => { fi.classList.toggle('open', o); B.style.overflow = o ? 'hidden' : ''; if (o) $('[data-fx]', fi).focus(); else $('[data-fo]').focus(); }; $('[data-fo]').onclick = () => pop(true); $$('[data-fx]').forEach(b => b.onclick = () => pop(false)); addEventListener('keydown', e => e.key == 'Escape' && fi.classList.contains('open') && pop(false));
  // the sort list, drawn by the page so that it can open softly; the select stays underneath and keeps the value
  { const w = so.parentElement, m = document.createElement('div'); m.className = 'srt'; m.innerHTML = `<button type="button" aria-haspopup="menu" aria-expanded="false"><b></b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div role="menu" aria-label="الترتيب">${[...so.options].map(o => `<button type="button" role="menuitemradio" data-v="${o.value}">${o.text}${OKS}</button>`).join('')}</div>`; w.after(m); w.classList.add('sr0'); so.tabIndex = -1; so.setAttribute('aria-hidden', 'true');
    const b = $('button', m), it = $$('[role=menuitemradio]', m), sync = () => { $('b', b).textContent = so.selectedOptions[0].text; it.forEach(x => x.setAttribute('aria-checked', x.dataset.v == so.value)); }, open = (o, f) => { m.classList.toggle('on', o); b.setAttribute('aria-expanded', o); if (f) (o ? it[so.selectedIndex] : b).focus({ preventScroll: true }); };
    b.onclick = () => open(!m.classList.contains('on'), 1); it.forEach((x, j) => { x.onclick = () => { so.value = x.dataset.v; so.dispatchEvent(new Event('change')); open(false, 1); }; x.onkeydown = e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); it[(j + d + it.length) % it.length].focus(); } if (e.key == 'Escape') open(false, 1); }; });
    document.addEventListener('pointerdown', e => { if (!m.contains(e.target)) open(false); }); m.addEventListener('focusout', e => { if (e.relatedTarget && !m.contains(e.relatedTarget)) open(false); }); so.addEventListener('change', sync); sync(); }
  run(); hash();
}

/* ---- product ---- */
const gm = $('[data-gm]');
if (gm) {
  const t = $$('[data-g]'); t.forEach((b, k) => b.onclick = () => go(gm, -k * gm.clientWidth));
  gm.addEventListener('scroll', () => { const k = Math.round(Math.abs(gm.scrollLeft) / gm.clientWidth); t.forEach((b, j) => j == k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); }, { passive: true });
  const v = $('[data-qv]');
  if (v) { const m = $('[data-qm]'), p = $('[data-qp]'), set = n => { if (!calm && v.textContent != n) v.animate([{ transform: `translateY(${n > v.textContent ? 10 : -10}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220 }); v.textContent = n; m.disabled = n < 2; p.disabled = n >= 20; }; m.onclick = () => set(+v.textContent - 1); p.onclick = () => set(+v.textContent + 1); set(1); }
  const s = $('[data-sb]'); if (s) new IntersectionObserver(([e]) => s.classList.toggle('on', !e.isIntersecting)).observe($('.by'));
}

const eta = $('[data-eta]'); if (eta) { const day = n => new Date(Date.now() + n * 864e5).toLocaleDateString('ar-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }); eta.textContent = `متوقع وصولها إلى الرياض بين ${day(1)} و${day(3)}`; }

/* ---- checkout ---- */
function sheet() {
  const has = cart.length > 0; co.hidden = !has; $('[data-ce]').hidden = has; if (!has) return;
  const [s, t] = ship(), sum = total() + s; $('[data-cl2]').innerHTML = cart.map(c => row(c)).join('');
  $('[data-ct2]').innerHTML = `<div><dt>المنتجات</dt><dd>${price(total())}</dd></div><div><dt>${co.elements.how.value == 'pick' ? 'الاستلام' : 'التوصيل'}</dt><dd>${t}</dd></div><div class="tt"><dt>المجموع</dt><dd>${price(sum)}</dd></div>${halves(sum)}<div><dt class="fine">شامل ضريبة القيمة المضافة</dt></div>`;
  $$('[data-ctt]').forEach(e => e.innerHTML = price(sum)); $('[data-ce2]').textContent = co.elements.how.value == 'pick' ? 'جاهز للاستلام خلال 1 إلى 3 أيام عمل.' : co.elements.city.value == 'الرياض' ? 'يصلك خلال 1 إلى 3 أيام.' : 'يصلك خلال 1 إلى 4 أيام عمل.'; if (later()) $('[data-ce2]').textContent = cart.every(([i]) => LMD[i][PRE]) ? 'الطلب المسبق يصل خلال 4 إلى 7 أشهر.' : `${$('[data-ce2]').textContent.replace('يصلك', 'القطع المتوفرة تصلك')} والطلب المسبق خلال 4 إلى 7 أشهر.`;
  const tr = $('[data-tb]').closest('label').querySelector('input'); const ok4 = tb(sum) && !later(); tr.disabled = !ok4; if (tr.disabled && tr.checked) co.elements.pay[0].checked = true; $('[data-tb]').innerHTML = ok4 ? `كل دفعة ${nf(Math.ceil(sum / 4 * 100) / 100)} ريال، والموافقة من تابي` : later() ? 'غير متاح للطلب المسبق' : 'متاح للطلبات من 200 إلى 2,000 ريال'; $('[data-ad]').hidden = co.elements.how.value == 'pick';
  $('[data-ok]').innerHTML = `أكّد الطلب، ${price(sum - later())}`; $('[data-gfm]').classList.toggle('on', co.elements.gift.checked);
}
if (co) {
  const f = co.elements, dig = digits;
  const bad = { name: v => !v.trim() && 'اكتب اسمك', tel: v => !/^(\+?966|0)?5\d{8}$/.test(dig(v)) && 'اكتب رقم جوال سعودي يبدأ بـ 05 ومكوّن من 10 أرقام', area: v => f.how.value == 'ship' && !v.trim() && 'اكتب اسم الحي', street: v => f.how.value == 'ship' && !v.trim() && 'اكتب الشارع ورقم المبنى' };
  const check = n => { const m = bad[n](f[n].value), e = $('#' + n + 'e'); e.textContent = m || ''; e.hidden = !m; f[n].setAttribute('aria-invalid', !!m); m ? f[n].setAttribute('aria-describedby', n + 'e') : f[n].removeAttribute('aria-describedby'); return !m; };
  Object.keys(bad).forEach(n => { f[n].addEventListener('blur', () => f[n].value && check(n)); f[n].addEventListener('input', () => f[n].getAttribute('aria-invalid') == 'true' && check(n)); });
  new IntersectionObserver(([e]) => $('[data-cbar]').classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top > 0)).observe($('[data-ok]')); co.addEventListener('change', sheet); pull(); if (cart.length) T('begin_checkout', cart); co.addEventListener('change', e => { if (e.target.name == 'how') T('add_shipping_info', cart, { shipping_tier: f.how.value == 'pick' ? 'pickup' : 'delivery' }); if (e.target.name == 'pay') T('add_payment_info', cart, { payment_type: f.pay.value }); }); const li = $$('[data-stp] li'), at = k => li.forEach((e, j) => { e.classList.toggle('ok', j < k); e.classList.toggle('on', j == k); }); $$('fieldset', co).forEach((e, k) => e.addEventListener('focusin', () => at(k < 2 ? 1 : 2)));
  co.addEventListener('submit', e => {
    e.preventDefault(); const no = Object.keys(bad).filter(n => !check(n)); if (no.length) return f[no[0]].focus();
    // the order goes to the page after payment, which gives it its number, keeps it in this browser and empties the cart
    const [c, w] = ship(), pick = f.how.value == 'pick', tel = dig(f.tel.value).replace(/^(\+?966|0)?/, '966');
    const o = { no: String(1e5 + Math.floor(Date.now() / 1e3) % 9e5), t: new Date().toISOString(), items: cart.map(([i, q]) => [i, q, LMD[i][P]]), ship: [c, c ? '' : w], quote: !pick && !c && w != 'مجانًا', how: f.how.value, name: f.name.value.trim(), tel: tel.slice(-4), full: tel, pay: f.pay.value, now: later() ? total() + c - later() : 0, gift: f.gift.checked, gmsg: f.gift.checked ? f.gmsg.value.trim() : '', note: f.note.value.trim(), ...(pick ? {} : { city: f.city.value, area: f.area.value.trim(), street: f.street.value.trim() }) };
    try { sessionStorage.setItem('lmd-new-order', JSON.stringify(o)); } catch {} location.replace(R + 'thanks/');
  });
}
{ const e = $('.pn [aria-current]'), n = e?.parentElement; if (e && n.scrollWidth > n.clientWidth) n.scrollLeft += e.getBoundingClientRect().left + e.offsetWidth / 2 - innerWidth / 2; }
// on a phone the footer lists start closed, so the page ends sooner
if (matchMedia('(max-width:999px)').matches) $$('.ft details').forEach(d => d.open = false);
pull(); draw(); wdraw(); back(); watch();
// for order.js, on the two order pages
window.LMDU = { price, pic, esc, load, keep, digits, T, empty: () => { cart = []; last = []; keep(KEY, cart); draw(); } };
})();
