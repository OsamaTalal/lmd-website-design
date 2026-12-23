{
const { v: V, find: ALL, rel: REL, quick: QUICK, best: BEST, clips: CLIPS, rows: ROWS, cl: COL, sz: SIZ, tabby: TABBY, i: IC, pixel: PIXEL, wa: WA, free: FREE, fee: FEE, area: AREA, pays: PAYS } = window.LMD, R = document.body.dataset.r;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ic = n => `<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${IC[n]}</svg>`;
const num = h => (h / 100).toLocaleString('en-US', { minimumFractionDigits: h % 100 ? 2 : 0, maximumFractionDigits: 2 });
const sar = h => `<span class="sar"><bdi>${num(h)}</bdi> ر.س</span>`;
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set = (k, x) => { try { localStorage.setItem(k, JSON.stringify(x)); } catch {} };
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches, soft = CALM ? 'auto' : 'smooth';
const waLink = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;

/* a page the browser prepared ahead of the press counts only when it is really opened */
const seenNow = f => document.prerendering ? document.addEventListener('prerenderingchange', f, { once: true }) : f();
/* Meta events: on the store's own domain only */
seenNow(() => { if (/(^|\.)lamaisondoree\.com$/.test(location.hostname) && PIXEL) { const n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; window._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = []; const s = document.createElement('script'); s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js'; document.head.append(s); fbq('init', PIXEL); fbq('track', 'PageView'); } });
const track = (e, ids = [], value) => seenNow(() => window.fbq && fbq('track', e, ids.length ? { content_type: 'product', content_ids: ids, value: value / 100, currency: 'SAR' } : {}));

/* DEMO: sample ratings, reviews and customers' homes, on the GitHub preview only. Set to false to hide every one of them.
   Real ones go in REVIEWS: { productId: [{ s: 5, n: 'name, city', t: 'text', img: 'picture (optional)' }] } */
const DEMO = /(^|\.)github\.io$/.test(location.hostname), REVIEWS = {};
const SAY = ['الخامة أجمل من الصور، والمقاس طلع مطابقًا للي مكتوب في الصفحة.', 'وصلت مغلّفة بعناية، وتركيبها ما أخذ وقت. صارت أول شي يسأل عنه الضيوف.', 'سألت الفريق على واتساب قبل الطلب، وساعدوني أختار اللون المناسب لمجلسي.', 'اللون هادي وفخم، وبعد شهر من الاستخدام ما زالت كأنها جديدة.', 'أهديتها لأختي في بيتها الجديد، والتغليف كان هدية لوحده.', 'شفتها في المعرض وطلبتها من الموقع، ووصلت في الموعد.'];
const WHO = ['اسم العميل، الرياض', 'اسم العميلة، جدة', 'اسم العميل، الخبر', 'اسم العميلة، الرياض', 'اسم العميل، الدمام', 'اسم العميلة، المدينة'];
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
const rate = id => { const l = REVIEWS[id]; if (l?.length) return [l.reduce((a, x) => a + x.s, 0) / l.length, l.length]; return DEMO ? [4.4 + hash(id) % 6 / 10, 8 + hash(id) % 40] : null; };
const stars = s => `<span class="str" role="img" aria-label="${s} من 5">${[1, 2, 3, 4, 5].map(i => ic('star').replace('"i"', `"i${i > Math.round(s) ? ' off' : ''}"`)).join('')}</span>`;
for (const e of $$('[data-rt]')) { const r = rate(e.dataset.rt); if (!r) continue; e.innerHTML = `${ic('star')}<bdi>${r[0].toFixed(1)}</bdi><small>(${r[1]}<i> تقييم</i>)</small><span class="vh">من 5${DEMO ? '، مثال' : ''}</span>`; e.hidden = false; }
if (DEMO) document.body.insertAdjacentHTML('afterbegin', `<p class="demo">معاينة: تقييمات القطع بيانات تجريبية للشكل فقط. <a href="${R}checkout/?demo=1">شاهد صفحة الدفع بسلة مثال</a></p>`);

/* videos: sample rows in the preview, one for each section. Real ones: put the file in shop/vid, its first frame in shop/img as v-name.webp, and list them here */
const VIDEOS = {};                                        // { section: [[file, [product ids], 'name', '@handle']] }
const sample = !Object.keys(VIDEOS).length, vrows = !sample ? VIDEOS : DEMO ? Object.fromEntries(Object.entries(ROWS).map(([k, l]) => [k, l.map(c => [c, CLIPS[c]])])) : {};
if ($('#vd')) {
  const d = $('#vd'), v = $('video', d); let at = 0, clips = [];
  const who = c => [c[2] || 'اسم صانع المحتوى', c[3] || '@الحساب'];
  $('.vd-s', d).hidden = !sample;
  for (const s of $$('[data-vids]')) {
    const l = vrows[s.dataset.vids]; if (!l?.length) continue; s.hidden = false;
    $('.vl-w', s).innerHTML = `${sample ? '<p class="smp">فيديوهات تجريبية لتوضيح الشكل فقط</p>' : ''}<ul class="vl">${l.map((c, i) => `<li><button type="button" class="vc" data-v="${i}" aria-label="شاهد الفيديو: ${esc(V[c[1][0]][1])}"><span><img src="${R}img/v-${c[0]}.webp" alt="" width="540" height="960" loading="lazy"><video muted playsinline loop preload="none"></video><em>${who(c)[1]}</em><u>${ic('play')}</u></span><b>${esc(V[c[1][0]][1].split('،')[0])}</b><small>${sar(V[c[1][0]][2])}</small></button>${V[c[1][0]][8] ? '' : `<button type="button" class="pc-a" data-add="${c[1][0]}" aria-label="أضف ${esc(V[c[1][0]][1])} إلى السلة">${ic('bag')}<span>أضف للسلة</span></button>`}</li>`).join('')}</ul>`;
    s.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { clips = l; show(+b.dataset.v); d.showModal(); } });
    if (matchMedia('(hover:hover)').matches && !CALM) for (const b of $$('.vc[data-v]', s)) { const m = $('video', b); b.addEventListener('mouseenter', () => { if (!m.src) m.src = `${R}vid/${l[b.dataset.v][0]}.mp4`; m.play().then(() => m.classList.add('on')).catch(() => {}); }); b.addEventListener('mouseleave', () => { m.pause(); m.classList.remove('on'); }); }
  }
  const row = id => { const x = V[id], r = rate(x[0]); return `<li><span class="th"><img src="${R}img/${x[3]}.webp" alt="" width="78" height="78"></span><a href="${R}p/${x[0]}/?v=${id}"><b>${esc(x[1])}</b>${sar(x[2])}${r ? `<br><span class="rt">${ic('star')}<bdi>${r[0].toFixed(1)}</bdi></span>` : ''}</a><button type="button" class="ib" data-add="${id}" aria-label="أضف ${esc(x[1])} إلى السلة">${ic('bag')}</button></li>`; };
  const show = i => { at = (i + clips.length) % clips.length; const c = clips[at]; v.poster = `${R}img/v-${c[0]}.webp`; v.src = `${R}vid/${c[0]}.mp4`; v.play().catch(() => {}); $('.vd-n', d).textContent = `${at + 1} / ${clips.length}`; $('#vd-in').innerHTML = `<h3>${who(c)[0]}</h3><p>${who(c)[1]}</p><h4>القطعة في هذا الفيديو</h4><ul class="vp">${c[1].slice(0, 1).map(row).join('')}</ul>${c[1].length > 1 ? `<h4>تناسبها أيضًا</h4><ul class="vp">${c[1].slice(1).map(row).join('')}</ul>` : ''}`; };
  d.addEventListener('click', e => { const b = e.target.closest('[data-vgo]'); if (b) show(at + +b.dataset.vgo); if (e.target.closest('.pp') || e.target === v) v.paused ? v.play() : v.pause(); });
  d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(at + 1); if (e.key === 'ArrowRight') show(at - 1); }); d.addEventListener('close', () => v.pause());
  for (const n of ['play', 'pause']) v.addEventListener(n, () => { const p = $('.pp', d); p.innerHTML = ic(v.paused ? 'play' : 'pause'); p.setAttribute('aria-label', v.paused ? 'تشغيل' : 'إيقاف'); });
  v.addEventListener('timeupdate', () => $('.vd-p', d).style.setProperty('--p', v.currentTime / (v.duration || 1)));
}

/* the ad's own tags stay with the customer until the order is sent */
const KEEP = /^(utm_\w+|fbclid|gclid|gbraid|wbraid|ttclid|sccid)$/i, now = [...new URLSearchParams(location.search)].filter(([k]) => KEEP.test(k));
try { if (now.length) sessionStorage.setItem('lmd-ad', JSON.stringify(now)); } catch {}

/* cart and wishlist */
let cart = get('lmd-cart', []).filter(([id]) => V[id]);
/* checkout/?demo=1 on the preview: an empty cart is filled with an example, so the page can be seen at once */
if (DEMO && !cart.length && new URLSearchParams(location.search).has('demo')) cart = [['3736', 1], ['1851', 1], ['2214', 1]].filter(([id]) => V[id] && !V[id][8]);
let wish = get('lmd-wish', []), fresh = '';
const total = () => cart.reduce((s, [id, q]) => s + V[id][2] * q, 0), furn = () => cart.some(([id]) => V[id][5]);
const line = ([id, q]) => `<li${id === fresh ? ' class="new"' : ''}><span class="th"><img src="${R}img/${V[id][3]}.webp" alt="" width="86" height="86"></span><div><a href="${R}p/${V[id][0]}/?v=${id}">${esc(V[id][1])}</a><div class="r"><b>${sar(V[id][2] * q)}</b><span class="qt"><button type="button" data-q="${id}" data-d="-1" aria-label="${q > 1 ? 'أقل' : 'احذف'}">${ic(q > 1 ? 'minus' : 'x')}</button><span>${q}</span><button type="button" data-q="${id}" data-d="1" aria-label="أكثر">${ic('plus')}</button></span></div></div></li>`;
/* what to offer next to the cart, each with its reason: the piece that completes free delivery, what is shown with a piece already in it, then the same house or a finishing touch.
   Never dearer than the cart itself */
const INFO = Object.fromEntries(ALL.map(p => [p[0], { brand: p[2], kind: p[7] }]));
const TOUCH = { sofa: ['cushion', 'stable', 'light'], chair: ['stable', 'light', 'cushion'], dchair: ['serve', 'decor'], dtable: ['serve', 'decor', 'flowers'], table: ['book', 'candle', 'decor'], stable: ['light', 'candle', 'book'], candle: ['diffuser', 'giftbox'], diffuser: ['candle', 'giftbox'], flowers: ['decor', 'candle', 'diffuser'], giftbox: ['book', 'candle'], book: ['candle', 'keep'], serve: ['flowers', 'candle'], mirror: ['light', 'decor'], light: ['decor', 'candle'], decor: ['flowers', 'light'], cushion: ['candle', 'light'], keep: ['book', 'candle'], console: ['light', 'mirror', 'flowers'] };
const suggest = n => {
  const has = new Set(cart.map(([id]) => V[id][0])), sum = total(), cap = Math.max(sum, 60000), out = [], short = id => V[id][1].split('،')[0].split(' ').slice(0, 3).join(' ');
  const add = (id, why) => { if (V[id] && !V[id][8] && !has.has(V[id][0]) && V[id][2] <= cap) { has.add(V[id][0]); out.push([id, why]); } };
  const one = {}; for (const k in V) if (!V[k][8] && (!one[V[k][0]] || V[k][2] < V[one[V[k][0]]][2])) one[V[k][0]] = k;
  const left = furn() ? 0 : FREE - sum;
  if (left > 0) { const c = Object.values(one).filter(k => !V[k][5] && V[k][2] >= left && !has.has(V[k][0])).sort((a, b) => V[a][2] - V[b][2])[0]; if (c) add(c, 'ومعها يصبح توصيل طلبك مجانيًا'); }
  for (const [id] of cart) for (const x of REL[V[id][0]] || []) if (out.length < n) add(x, `تكمّل ${short(id)}`);
  for (const [id] of cart) for (const k of TOUCH[INFO[V[id][0]].kind] || []) { if (out.length >= n) break; const b = INFO[V[id][0]].brand, l = ALL.filter(p => p[7] === k && one[p[0]] && !has.has(p[0]) && V[one[p[0]]][2] <= cap), p = l.find(x => x[2] === b) || l[0]; if (p) add(one[p[0]], p[2] === b ? `من نفس دار ${short(id)}` : `لمسة أخيرة مع ${short(id)}`); }
  for (const id of QUICK) if (out.length < n) add(id, 'من أكثر القطع طلبًا');
  return out.slice(0, n);
};
const upRow = ([id, why]) => `<li><div class="pk"><span class="th"><img src="${R}img/${V[id][3]}.webp" alt="" width="64" height="64"></span><span class="nm"><b><a href="${R}p/${V[id][0]}/">${esc(V[id][1])}</a></b><span class="rw">${esc(why)}</span><small>${sar(V[id][2])}</small></span><button type="button" class="pl-t" data-up="${id}" aria-label="أضف ${esc(V[id][1])}"><i>أضفها</i></button></div></li>`;
const freeBar = sum => furn() ? '' : `<div class="fs">${sum >= FREE ? 'توصيل طلبك مجاني داخل المملكة' : `باقي ${sar(FREE - sum)} ويصلك الطلب مجانًا`}<i style="--p:${Math.min(100, sum / FREE * 100)}%"></i></div>`;
const orderText = (extra, l = cart) => `السلام عليكم، أرغب في إتمام هذا الطلب:\n${l.map(([id, q]) => `${q} × ${V[id][1]}، كود ${V[id][4]}، ${num(V[id][2] * q)} ر.س`).join('\n')}\nالإجمالي ${num(l.reduce((s, [id, q]) => s + V[id][2] * q, 0))} ر.س.${extra || ' أرجو تأكيد التوصيل وطريقة الدفع.'}`;
const mini = id => { const p = ALL.find(x => x[0] === id); return p ? `<li><a href="${R}p/${p[0]}/"><span class="th"><img src="${R}img/${p[4]}.webp" alt="" width="64" height="64" loading="lazy"></span><span class="nm"><b>${esc(p[1])}</b><small>${sar(p[3])}</small></span></a></li>` : ''; };
const drawCart = () => {
  const n = cart.reduce((s, x) => s + x[1], 0), sum = total(), box = $('#cart-in');
  for (const b of $$('[data-cn]')) { b.textContent = n; b.hidden = !n; }
  for (const b of $$('.hd-co')) b.hidden = !n;
  for (const b of $$('.cob')) { b.hidden = !n; if (n) { $('b', b).textContent = n === 1 ? 'قطعة في سلتك' : n === 2 ? 'قطعتان في سلتك' : n < 11 ? `${n} قطع في سلتك` : `${n} قطعة في سلتك`; $('small', b).innerHTML = sar(sum); } } document.body.classList.toggle('has-c', !!n);
  const has = {}; for (const [id, q] of cart) has[V[id][0]] = (has[V[id][0]] || 0) + q;
  for (const b of $$('.ad[data-add]')) { const q = has[V[b.dataset.add]?.[0]] || 0, c = $('b', b); b.classList.toggle('has', !!q); if (c) { c.hidden = !q; c.textContent = q; } }
  if ($('#cart .dr-h h2')) $('#cart .dr-h h2').innerHTML = `سلتك${n ? ` <span class="dr-t">${n === 1 ? 'قطعة واحدة' : n === 2 ? 'قطعتان' : n < 11 ? `${n} قطع` : `${n} قطعة`}</span>` : ''}`;
  if (box) box.innerHTML = !n ? `<div class="e0 cs"><p>سلتك فارغة الآن. هذه أكثر القطع طلبًا، قد تجد بينها ما تبحث عنه.</p><a class="btn" href="${R}best/"><span>كل الأكثر مبيعًا</span></a>${DEMO ? `<a class="wl" href="${R}checkout/?demo=1">شاهد صفحة الدفع بسلة مثال</a>` : ''}<ul class="mini">${BEST.slice(0, 3).map(mini).join('')}</ul></div>` : `${freeBar(sum)}<div class="cs"><ul class="ci">${cart.map(line).join('')}</ul><div class="up"><h3>يكمل طلبك</h3><ul>${suggest(3).map(upRow).join('')}</ul></div></div>
<div class="dr-f"><p class="tot"><span>الإجمالي شامل الضريبة</span><b>${sar(sum)}</b></p><a class="btn big" href="${R}checkout/" data-co><span>${ic('shield')}إتمام الطلب</span></a><a class="wl" data-wa data-ids="${cart.map(x => x[0])}" data-val="${sum}" href="${waLink(orderText())}" target="_blank" rel="noopener">${ic('wa')}أو أرسل الطلب عبر واتساب</a></div>`;
  fresh = ''; drawCheckout();
};
const put = (id, q = 1) => { const x = cart.find(c => c[0] === id), old = JSON.stringify(cart); if (!x) fresh = id; x ? x[1] += q : cart.unshift([id, q]); const gone = cart.find(c => c[1] < 1); cart = cart.filter(c => c[1] > 0); set('lmd-cart', cart); drawCart(); if (q > 0) for (const b of $$('.ac [data-open=cart], .tabs [data-open=cart]')) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } if (gone) undo(V[gone[0]][1], old); };
/* removing a piece can be undone */
let undoT; const undo = (name, old) => { $('.und')?.remove(); (($('dialog[open]')) || document.body).insertAdjacentHTML('beforeend', `<p class="und" role="status">حُذفت القطعة من السلة<button type="button">تراجع</button></p>`); const u = $('.und'); $('button', u).onclick = () => { cart = JSON.parse(old); set('lmd-cart', cart); u.remove(); drawCart(); }; clearTimeout(undoT); undoT = setTimeout(() => u.remove(), 6000); };
const drawWish = () => { for (const b of $$('[data-wish]')) b.setAttribute('aria-pressed', wish.includes(b.dataset.wish)); for (const b of $$('[data-wn]')) { b.textContent = wish.length; b.hidden = !wish.length; } };
const open = id => { const d = $('#' + id); if (!d || d.open) return; for (const x of $$('dialog[open]')) x.close(); d.showModal(); if (id === 'find') { search(); $('#fq').focus(); } };

/* a piece with colours or sizes asks for them in a small window before it goes in the cart */
const kin = id => Object.keys(V).filter(k => V[k][0] === V[id][0]), added = id => { put(id); track('AddToCart', [id], V[id][2]); };
const ask = id => {
  const all = kin(id), cs = [...new Set(all.map(k => V[k][6]))].filter(c => COL[c]), zs = [...new Set(all.map(k => V[k][7]))].filter(z => SIZ[z]), name = ALL.find(p => p[0] === V[id][0])[1]; let cur = id;
  let d = $('#ask'); if (!d) { document.body.insertAdjacentHTML('beforeend', '<dialog class="ask" id="ask" aria-labelledby="ask-h"></dialog>'); d = $('#ask'); }
  d.innerHTML = `<button type="button" class="ib" data-close aria-label="إغلاق">${ic('x')}</button><div class="ask-p"><img alt="" width="480" height="480"></div><form class="ask-b"><h2 id="ask-h">${esc(name)}</h2><p class="pr"></p>${cs.length > 1 ? `<fieldset class="op"><legend>اللون: <b></b></legend>${cs.map(c => `<label class="cl" title="${COL[c][0]}"><input type="radio" name="ask-c" value="${c}"><i style="background:${COL[c][1]}"></i><span class="vh">${COL[c][0]}</span></label>`).join('')}</fieldset>` : ''}${zs.length > 1 ? `<fieldset class="op"><legend>المقاس</legend>${zs.map(z => `<label class="sz"><input type="radio" name="ask-z" value="${z}"><span>${SIZ[z]}</span></label>`).join('')}</fieldset>` : ''}<p class="av"></p><button type="submit" class="btn big full"><span></span></button><a class="wl">كل تفاصيل القطعة</a></form>`;
  const show = () => {
    const v = V[cur]; $('img', d).src = `${R}img/${v[3]}.webp`; $('.pr', d).innerHTML = sar(v[2]); $('.wl', d).href = `${R}p/${v[0]}/?v=${cur}`;
    if ($('legend b', d)) $('legend b', d).textContent = COL[v[6]][0];
    $('.av', d).textContent = v[9]; $('.btn', d).disabled = !!v[8]; $('.btn span', d).textContent = v[8] ? 'غير متوفرة' : 'أضف إلى السلة';
    for (const x of $$('input', d)) { x.checked = x.value === (x.name === 'ask-c' ? v[6] : v[7]); if (x.name === 'ask-z') x.disabled = !all.some(k => V[k][7] === x.value && (cs.length < 2 || V[k][6] === v[6])); }
  };
  d.onchange = e => { const c = $('input[name=ask-c]:checked', d)?.value ?? V[cur][6], z = $('input[name=ask-z]:checked', d)?.value ?? V[cur][7]; cur = all.find(k => V[k][6] === c && V[k][7] === z) || all.find(k => (e.target.name === 'ask-c' ? V[k][6] === c : V[k][7] === z)); show(); };
  $('form', d).onsubmit = e => { e.preventDefault(); d.close(); added(cur); open('cart'); };
  show(); for (const x of $$('dialog[open]')) x.close(); d.showModal();
};

/* fast order: one piece, its choices, the address and the payment in one window. The cart stays as it is */
const shipping = (l, area) => { const f = l.some(([id]) => V[id][5]), sum = l.reduce((s, [id, q]) => s + V[id][2] * q, 0), far = f && area !== 'الرياض', ship = f || sum >= FREE ? 0 : FEE; return { sum, far, ship, all: sum + ship, text: far ? 'نؤكده لك قبل الشحن' : ship ? sar(ship) : 'مجاني' }; };
const MSG = { name: 'اكتب اسمك الكامل.', tel: 'اكتب رقم جوال سعودي من 10 أرقام يبدأ بـ 05.', mail: 'تأكد من البريد، مثل name@mail.com.', city: 'اكتب اسم المدينة.', addr: 'اكتب الحي والشارع ورقم المبنى.' };
const digits = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d+]/g, '').replace(/^(\+?966|00966)0?/, '0');
const good = x => { const v = x.value.trim(), n = x.name; return n === 'tel' ? /^05\d{8}$/.test(digits(v)) : n === 'mail' ? !v || /^\S+@\S+\.\S{2,}$/.test(v) : v.length > (n === 'name' || n === 'city' ? 1 : 5); };
const check = x => { const ok = good(x), e = $(`#${x.id}-e`); e.hidden = ok; e.textContent = ok ? '' : MSG[x.name]; x.setAttribute('aria-invalid', !ok); x.setAttribute('aria-describedby', e.id); return ok; };
/* checks a form's fields as they are left; returns the function that checks them all and goes to the first that needs a fix */
const guard = f => { const F = $$('input', f).filter(x => MSG[x.name]); for (const x of F) { x.addEventListener('blur', () => { if (x.value) check(x); }); x.addEventListener('input', () => { if (x.getAttribute('aria-invalid') === 'true') check(x); }); } return () => { const bad = F.filter(x => !check(x)); bad[0]?.focus(); return !bad.length; }; };
const thanks = (l, name, city, pay) => `<p class="smp">معاينة: لم يُخصم أي مبلغ</p><i class="ok-i">${ic('check')}</i><h2>شكرًا${name ? ` ${esc(name)}` : ''}، وصلنا طلبك</h2><p>هكذا تظهر صفحة التأكيد لعميلك بعد الدفع، ومعها رقم الطلب.</p><ul class="ok-p">${l.slice(0, 4).map(([id]) => `<li class="th"><img src="${R}img/${V[id][3]}.webp" alt="${esc(V[id][1])}" width="86" height="86"></li>`).join('')}</ul><ol><li><b>تأكيد</b>رسالة على جوالك برقم الطلب</li><li><b>تجهيز</b>${l.some(([id]) => V[id][5]) ? 'نتفق معك على موعد التوصيل والتركيب' : 'نغلّف قطعك بعناية'}</li><li><b>توصيل</b>${city ? `إلى ${esc(city)}` : 'إلى عنوانك'}</li></ol><div class="bs"><a class="btn" href="${R}"><span>العودة إلى المتجر</span></a><a class="btn ghost" href="${waLink(orderText(`\nطريقة الدفع: ${pay}.`, l))}" target="_blank" rel="noopener"><span>${ic('wa')}أرسل الطلب للفريق</span></a></div>`;
const fast = id => {
  const all = kin(id), cs = [...new Set(all.map(k => V[k][6]))].filter(c => COL[c]), zs = [...new Set(all.map(k => V[k][7]))].filter(z => SIZ[z]), name = ALL.find(p => p[0] === V[id][0])[1]; let cur = id, q = 1;
  let d = $('#fast'); if (!d) { document.body.insertAdjacentHTML('beforeend', '<dialog class="fast" id="fast" aria-labelledby="fast-h"></dialog>'); d = $('#fast'); }
  const fd = (k, label, attr) => `<p class="fd"><label for="f-${k}">${label}</label><input id="f-${k}" name="${k}" required ${attr}><span class="er" id="f-${k}-e" hidden></span></p>`;
  d.innerHTML = `<button type="button" class="ib" data-close aria-label="إغلاق">${ic('x')}</button><div class="fs-p"><h2 id="fast-h">${ic('bolt')}شراء سريع</h2><div class="fs-i"><img alt="" width="480" height="480"><div><h3>${esc(name)}</h3><p class="av"></p></div></div>
${cs.length > 1 ? `<fieldset class="op"><legend>اللون: <b></b></legend>${cs.map(c => `<label class="cl" title="${COL[c][0]}"><input type="radio" name="fast-c" value="${c}"><i style="background:${COL[c][1]}"></i><span class="vh">${COL[c][0]}</span></label>`).join('')}</fieldset>` : ''}${zs.length > 1 ? `<fieldset class="op"><legend>المقاس</legend>${zs.map(z => `<label class="sz"><input type="radio" name="fast-z" value="${z}"><span>${SIZ[z]}</span></label>`).join('')}</fieldset>` : ''}
<div class="fs-q"><span>الكمية</span><span class="qt"><button type="button" data-fq="-1" aria-label="أقل">${ic('minus')}</button><span></span><button type="button" data-fq="1" aria-label="أكثر">${ic('plus')}</button></span></div><dl></dl></div>
<form class="fs-f" novalidate><button type="button" class="ap" data-ap aria-label="ادفع الآن بواسطة Apple Pay"><span>ادفع بـ</span>${PAYS[1][3]}</button><p class="or"><span>أو أكمل بياناتك</span></p><div class="fg">${fd('name', 'الاسم الكامل', 'autocomplete="name"')}${fd('tel', 'رقم الجوال', 'type="tel" inputmode="tel" dir="ltr" autocomplete="tel" placeholder="05xxxxxxxx"')}<p class="fd"><label for="f-area">المنطقة</label><select id="f-area" name="area" autocomplete="address-level1">${AREA.map(a => `<option>${a}</option>`).join('')}</select></p>${fd('addr', 'المدينة والحي والشارع', 'autocomplete="street-address"')}</div>
<fieldset class="fp"><legend>طريقة الدفع</legend>${PAYS.filter(p => p[1]).map((p, i) => `<label data-p="${p[0]}"><input type="radio" name="f-pay" value="${p[0]}"${i ? '' : ' checked'}><span>${p[3] ? `<em>${p[0] === 'card' ? p[3].split('</svg>').slice(0, 2).join('</svg>') + '</svg>' : p[3]}</em>` : `<em>${ic('truck')}</em>`}${p[1]}</span></label>`).join('')}</fieldset>
<button type="submit" class="btn big full"><span></span></button><p class="hn c">${cart.length ? 'الطلب لهذه القطعة وحدها، وسلتك تبقى كما هي. ' : ''}معاينة للتصميم: لا يُخصم أي مبلغ.</p></form>`;
  const f = $('form', d), ok = guard(f), show = () => {
    const v = V[cur], s = shipping([[cur, q]], $('#f-area').value); $('.fs-i img', d).src = `${R}img/${v[3]}.webp`; $('.av', d).textContent = v[8] ? 'غير متوفرة حاليًا' : v[9]; $('.fs-q .qt>span', d).textContent = q; $('[data-fq="-1"]', d).disabled = q < 2;
    if ($('.op legend b', d)) $('.op legend b', d).textContent = COL[v[6]][0];
    for (const x of $$('.op input', d)) { x.checked = x.value === (x.name === 'fast-c' ? v[6] : v[7]); if (x.name === 'fast-z') x.disabled = !all.some(k => V[k][7] === x.value && (cs.length < 2 || V[k][6] === v[6])); }
    $('dl', d).innerHTML = `<div><dt>${q < 2 ? 'القطعة' : q === 2 ? 'قطعتان' : q < 11 ? `${q} قطع` : `${q} قطعة`}</dt><dd>${sar(s.sum)}</dd></div><div><dt>التوصيل</dt><dd>${s.text}</dd></div><div><dt>الإجمالي شامل الضريبة</dt><dd>${sar(s.all)}</dd></div>`;
    for (const [k, no] of [['tabby', s.all > 500000], ['cod', $('#f-area').value !== 'الرياض' || /طلب مسبق/.test(v[9])]]) { const l = $(`[data-p=${k}]`, d), i = $('input', l); l.hidden = no; if (no && i.checked) $('[value=card]', d).checked = true; }
    for (const b of $$('.btn,.ap', f)) b.disabled = !!v[8]; if (!f.classList.contains('busy')) $('.btn.full span', f).innerHTML = `أكّد الطلب، ${sar(s.all)}`;
  };
  const send = pay => { if (f.classList.contains('busy')) return; f.classList.add('busy'); const l = [[cur, q]], who = $('#f-name').value.trim().split(' ')[0], city = $('#f-area').value; $('.btn.full', f).classList.add('busy'); $('.btn.full span', f).textContent = 'لحظة، نؤكد طلبك';
    setTimeout(() => { d.innerHTML = `<button type="button" class="ib" data-close aria-label="إغلاق">${ic('x')}</button><div class="ok" tabindex="-1">${thanks(l, who, who ? city : '', pay)}</div>`; $('.ok', d).focus(); }, 1000); };
  d.onchange = e => { const n = e.target.name; if (n === 'fast-c' || n === 'fast-z') { const c = $('input[name=fast-c]:checked', d)?.value ?? V[cur][6], z = $('input[name=fast-z]:checked', d)?.value ?? V[cur][7]; cur = all.find(k => V[k][6] === c && V[k][7] === z) || all.find(k => (n === 'fast-c' ? V[k][6] === c : V[k][7] === z)); } if (/^(radio|select-one)$/.test(e.target.type)) show(); };
  d.onclick = e => { const b = e.target.closest('[data-fq]'); if (b) { q = Math.max(1, q + +b.dataset.fq); show(); } if (e.target.closest('[data-ap]')) send('Apple Pay'); };
  f.onsubmit = e => { e.preventDefault(); if (ok()) send($('input[name=f-pay]:checked', d).closest('label').innerText.trim()); };
  show(); for (const x of $$('dialog[open]')) x.close(); d.showModal(); d.scrollTop = 0; track('InitiateCheckout', [cur], V[cur][2]);
};

/* recently seen: under the menu, on the lists and on product pages */
const here = $('.pd')?.dataset.pid, seen = get('lmd-seen', []).filter(i => ALL.some(p => p[0] === i) && i !== here);
if (here) seenNow(() => set('lmd-seen', [here, ...get('lmd-seen', []).filter(i => i !== here)].slice(0, 9)));
if (seen.length > 1) { for (const u of $$('[data-seen]')) u.innerHTML = seen.slice(0, 4).map(mini).join(''); if ($('[data-seen-t]')) $('[data-seen-t]').textContent = 'أكمل من حيث توقفت'; for (const s of $$('[data-seen-s]')) s.hidden = false; }

/* search */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u064b-\u065f\u0300-\u036f\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/كنبه|كنبات|اريكه/g, 'كنب').replace(/فواحات/g, 'فواحه').replace(/شمعه/g, 'شموع').replace(/طاوله/g, 'طاولات');
const words = s => norm(s).split(/\s+/).filter(Boolean).map(x => x.replace(/^ال(?=..)/, '')), INDEX = ALL.map(p => norm([p[1], p[2], p[5]].join(' ')));
const search = () => { const q = $('#fq').value.trim(), w = words(q), hit = w.length ? ALL.filter((_, i) => w.every(x => INDEX[i].includes(x))) : [], list = hit.length ? hit.slice(0, 8).map(p => p[0]) : BEST;
  $('#fw').hidden = !!w.length; $('#ft-h').textContent = hit.length ? `${hit.length} قطعة` : 'الأكثر مبيعًا'; $('#fr').innerHTML = list.map(mini).join('');
  $('#fn').hidden = !w.length || !!hit.length; $('#fn').textContent = `لم نجد «${q}». جرّب كلمة أبسط، أو ابدأ من هذه القطع.`;
  $('#fa').href = `${R}all/${hit.length ? '?q=' + encodeURIComponent(q) : ''}`; $('#fa').firstChild.textContent = hit.length ? 'كل النتائج' : 'كل القطع'; };
$('#fq')?.addEventListener('input', search);
$('#fq')?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); location.href = $('#fa').href; } });

/* bundles: this piece with others, or a full room */
const sumLook = f => { const l = $$('input[data-id]:checked', f), t = $('[data-tot]', f), s = l.reduce((a, x) => a + x.dataset.p * x.dataset.q, +(t.dataset.base || 0)); t.innerHTML = sar(s); $('[data-addlook]', f).disabled = !l.length; const n = $('[data-n]', f); if (n) n.textContent = l.length === 1 ? 'قطعة واحدة مختارة' : l.length === 2 ? 'قطعتان مختارتان' : l.length ? `${l.length} قطع مختارة` : 'اختر قطعة'; $('[data-mt]', f)?.classList.toggle('on', !!l.length); for (const x of $$('[data-st]', f)) x.classList.toggle('on', l.some(y => y.dataset.id === x.dataset.st)); };

const step = (box, d) => box.scrollBy({ left: -d * box.clientWidth, behavior: soft });
document.addEventListener('click', e => {
  const t = e.target, on = s => t.closest(s); let b;
  if (b = on('[data-open]')) return open(b.dataset.open);
  if (on('[data-close]') || t.tagName === 'DIALOG') return on('dialog').close();
  if (b = on('[data-term]')) { $('#fq').value = b.dataset.term; search(); return $('#fq').focus(); }
  if (b = on('[data-sl]')) return step($('.rl-s', b.parentNode), +b.dataset.sl);
  if (b = on('[data-rail]')) { const h = $('.row', b.closest('.rail')); return h.scrollBy({ left: -b.dataset.rail * (h.firstElementChild.offsetWidth + 18) * (innerWidth > 700 ? 2 : 1), behavior: soft }); }
  if (b = on('button[data-up],[data-add]')) { const id = b.dataset.up || b.dataset.add; if (!/^add/.test(b.id) && kin(id).length > 1) return ask(id); added(id); return b.dataset.up ? undefined : open('cart'); }
  if (b = on('[data-now]')) return fast(b.dataset.now);
  if (b = on('[data-addlook]')) { const l = $$('input[data-id]:checked', b.closest('form')).map(x => [x.dataset.id, +x.dataset.q]); if (b.dataset.with) l.unshift([b.dataset.with, 1]); l.forEach(x => put(...x)); track('AddToCart', l.map(x => x[0]), l.reduce((s, [id, q]) => s + V[id][2] * q, 0)); return open('cart'); }
  if (b = on('button[data-d]')) return put(b.dataset.q, +b.dataset.d);
  if (b = on('[data-wish]')) { const id = b.dataset.wish; wish = wish.includes(id) ? wish.filter(x => x !== id) : [...wish, id]; set('lmd-wish', wish); return drawWish(); }
  if (b = on('[data-tab]')) { for (const x of $$('[role=tab]', b.parentNode)) { const y = x === b; x.setAttribute('aria-selected', y); x.tabIndex = y ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !y; } const p = b.parentNode; p.scrollTo({ left: b.offsetLeft - (p.clientWidth - b.offsetWidth) / 2, behavior: soft }); return; }
  if (b = on('[data-hs]')) { const p = b.closest('.lk'); for (const x of $$('.on', p)) x.classList.remove('on'); b.classList.add('on'); const r = $(`[data-row="${b.dataset.hs}"]`, p); r.classList.add('on'); return r.scrollIntoView({ block: 'nearest', behavior: soft }); }
  if (on('[data-co]')) track('InitiateCheckout', cart.map(x => x[0]), total());
  if (b = on('[data-wa]')) track('Contact', (b.dataset.ids || '').split(',').filter(Boolean), +b.dataset.val || 0);
});
document.addEventListener('keydown', e => { const t = e.target.closest?.('[role=tab]'); if (!t || !/^Arrow(Left|Right)$/.test(e.key)) return; const l = $$('[role=tab]', t.parentNode), n = l[(l.indexOf(t) + (e.key === 'ArrowLeft' ? 1 : l.length - 1)) % l.length]; n.click(); n.focus(); });
for (const f of $$('[data-look]')) { f.addEventListener('submit', e => e.preventDefault()); f.addEventListener('change', () => sumLook(f)); sumLook(f); }
for (const t of $$('[role=tab][aria-selected=false]')) t.tabIndex = -1;

/* pictures on the card: swipe or arrows, the dots follow */
for (const s of $$('.rl-s')) if (s.children.length > 1) { const box = s.parentNode, dots = $$('.dots i', box), nx = $('.nx', box), pv = $('.pv', box); const at = () => { const i = Math.round(Math.abs(s.scrollLeft) / s.clientWidth) || 0; dots.forEach((d, j) => d.classList.toggle('on', i === j)); nx.disabled = i === dots.length - 1; pv.disabled = !i; if (i) box.classList.add('mv'); }; s.addEventListener('scroll', at, { passive: true }); at(); }

for (const w of $$('.rail')) { const h = $('.row', w), i = $('.rl-c>i', w), at = () => { i.style.setProperty('--w', h.clientWidth / h.scrollWidth * 100 + '%'); i.style.setProperty('--at', Math.abs(h.scrollLeft) / h.scrollWidth * 100 + '%'); }; h.addEventListener('scroll', at, { passive: true }); addEventListener('resize', at); at(); }
if ($('.home')) { const h = $('#hd'), f = () => h.classList.toggle('dn', h.getBoundingClientRect().top <= 0 && scrollY > 60); addEventListener('scroll', f, { passive: true }); f(); }

/* light movement on scroll: blocks rise once, numbers count up once */
if (!CALM && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(l => { let n = 0; for (const e of l) if (e.isIntersecting) { io.unobserve(e.target); e.target.style.setProperty('--dl', `${Math.min(n++, 5) * .07}s`); e.target.classList.add('go-in'); void e.target.offsetWidth; e.target.classList.remove('wait'); setTimeout(() => { e.target.style.removeProperty('--dl'); e.target.classList.remove('go-in'); }, 1300); } }, { rootMargin: '0px 0px -7% 0px' });
  for (const x of $$('.rise, .grid > .card')) if (x.getBoundingClientRect().top > innerHeight * .9) { x.classList.add('wait'); io.observe(x); }
  const up = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { up.unobserve(e.target); const n = +e.target.dataset.up, d = 1000 + Math.min(n, 60) * 12, t0 = performance.now(); (function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / d)); e.target.textContent = Math.round(n * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); })(t0); } }, { threshold: .6 });
  for (const x of $$('[data-up]:not(button)')) up.observe(x);
}

/* hero: moves by itself every 5 seconds; stops when asked, on keyboard focus and when out of sight. With reduced motion the pictures only fade */
const hero = $('#hero');
if (hero) {
  const S = $$('.hs-l', hero), D = $$('.hs-d button', hero), hp = $('#hp'); let at = 0, t = 0, off = false, hold = false, out = false;
  const run = () => { clearTimeout(t); const go = !off && !hold && !out && !document.hidden; hero.classList.toggle('run', go); if (go) t = setTimeout(() => show(at + 1), 5000); };
  const show = i => { at = (i + S.length) % S.length; for (const s of [S[at], S[(at + 1) % S.length]]) for (const m of $$('img', s)) m.loading = 'eager'; S.forEach((s, j) => { s.classList.toggle('on', j === at); s.inert = j !== at; }); D.forEach((d, j) => j === at ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')); hero.classList.remove('run'); void hero.offsetWidth; run(); };
  const label = () => { hp.innerHTML = ic(off ? 'play' : 'pause'); hp.setAttribute('aria-label', off ? 'تشغيل الحركة' : 'إيقاف الحركة'); };
  hero.addEventListener('click', e => { const b = e.target.closest('[data-hero]'); if (b) { const d = b.dataset.hero; show(d === 'next' ? at + 1 : d === 'prev' ? at - 1 : +d); } if (e.target.closest('#hp')) { off = !off; label(); run(); } });
  hero.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { hold = true; run(); } }); hero.addEventListener('focusout', () => { hold = false; run(); });
  let x0 = null; hero.addEventListener('pointerdown', e => { x0 = e.pointerType === 'mouse' ? null : e.clientX; }); hero.addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 45) show(at + (d > 0 ? 1 : -1)); });
  document.addEventListener('visibilitychange', run); new IntersectionObserver(([e]) => { out = !e.isIntersecting; run(); }).observe(hero); label(); addEventListener('load', () => { for (const m of $$('img', S[1])) m.loading = 'eager'; });
}

/* lists: kind, order, search and wishlist */
const list = $('.grid.full');
if (list) {
  const cards = [...list.children], q = $('#q'), u = new URLSearchParams(location.search), onlyWish = u.has('wish'); let kind = u.get('k') || '';
  const text = new Map(cards.map(c => [c, norm(c.dataset.name)]));
  const url = () => { const p = new URLSearchParams(location.search); for (const [k, x] of [['k', kind], ['s', $('#sort').value], ['q', q?.value.trim() || '']]) x ? p.set(k, x) : p.delete(k); history.replaceState(null, '', location.pathname + (p.size ? '?' + p : '')); };
  const run = () => { const w = words(q?.value || ''); let n = 0;
    for (const c of cards) { const ok = (!kind || c.dataset.kind === kind) && w.every(x => text.get(c).includes(x)) && (!onlyWish || wish.includes($('[data-wish]', c).dataset.wish)); c.hidden = !ok; if (ok) c.classList.remove('wait'); n += ok; }
    $('#cnt').textContent = `${n} قطعة`; $('#em').hidden = !!n; for (const x of $$('.kd button')) x.setAttribute('aria-pressed', x.dataset.k === kind); };
  const sort = () => { const s = $('#sort').value; list.append(...(s ? [...cards].sort((a, b) => (a.dataset.price - b.dataset.price) * (s === 'up' ? 1 : -1)) : cards)); };
  if (q) { q.value = u.get('q') || ''; q.addEventListener('input', () => { run(); url(); }); }
  if (onlyWish) { $('.pt h1').textContent = 'المفضلة'; $('.pt p').textContent = 'القطع التي حفظتها على هذا الجهاز.'; $('#em h2').textContent = 'لم تحفظ أي قطعة بعد'; $('#em p').textContent = 'اضغط على القلب في أي قطعة لتجدها هنا.'; }
  for (const b of $$('.kd button')) b.addEventListener('click', () => { kind = b.dataset.k; run(); url(); });
  $('#sort').value = u.get('s') || ''; $('#sort').addEventListener('change', () => { sort(); url(); });
  $('#clr').addEventListener('click', () => { if (onlyWish) return void (location.href = R + 'all/'); if (q) q.value = ''; kind = ''; run(); url(); });
  sort(); run();
}

/* checkout: everything on one page. The preview takes no payment and saves nothing the customer types */
const cf = $('#cf');
function drawCheckout() {
  if (!$('#cf') || !$('#ok').hidden) return;
  const n = cart.length, city = $('#area').value, { sum, far, ship, all, text } = shipping(cart, city);
  $('#co').hidden = !n; $('#ce').hidden = !!n; if (!n) return;
  $('#s-l').innerHTML = cart.map(line).join(''); $('#s-t').innerHTML = sar(all);
  const s = suggest(2); $('#s-u').hidden = !s.length; $('#s-u ul').innerHTML = s.map(upRow).join('');
  $('#s-s').innerHTML = `<div><dt>المنتجات</dt><dd>${sar(sum)}</dd></div><div><dt>التوصيل</dt><dd>${text}</dd></div><div><dt>الإجمالي شامل الضريبة</dt><dd>${sar(all)}</dd></div>`;
  $('#shp span').innerHTML = furn() ? (far ? 'توصيل الأثاث خارج الرياض: نرسل لك التكلفة لتوافق عليها قبل الشحن.' : 'توصيل الأثاث مجاني داخل الرياض.') : ship ? `أضف قطعًا بقيمة ${sar(FREE - sum)} ويصبح التوصيل مجانيًا.` : 'توصيل طلبك مجاني داخل المملكة.';
  $('#tq').innerHTML = all <= 500000 ? `4 دفعات × ${sar(Math.round(all / 4))}` : 'للطلبات حتى 5,000 ر.س'; $('#t4').innerHTML = ['اليوم', 'بعد شهر', 'بعد شهرين', 'بعد 3 أشهر'].map(t => `<li><small>${t}</small>${sar(Math.round(all / 4))}</li>`).join(''); const tb = $('input[value=tabby]'); tb.disabled = all > 500000; tb.closest('.po').style.opacity = tb.disabled ? .5 : ''; if (tb.disabled && tb.checked) $('input[value=card]').checked = true;
  const cod = $('input[value=cod]'); cod.closest('.po-w').hidden = city !== 'الرياض'; if (city !== 'الرياض' && cod.checked) $('input[value=card]').checked = true;
  $('#pay span').innerHTML = `أكّد الطلب، ${sar(all)}`;
}
if (cf) {
  const ok = guard(cf), F = n => good($('#' + n)), steps = () => { const s = [F('name') && F('tel'), F('city') && F('addr'), false], at = s.indexOf(false); for (const e of $$('[data-st],[data-s]')) { const i = (e.dataset.st || e.dataset.s) - 1; e.classList.toggle('done', s[i]); e.classList.toggle('now', i === at); } };
  cf.addEventListener('input', steps); cf.addEventListener('change', steps); setTimeout(steps);
  $('#area').addEventListener('change', e => { if ($('#city').value === 'الرياض' || !$('#city').value) $('#city').value = e.target.value === 'الرياض' ? 'الرياض' : ''; drawCheckout(); });
  $('#gift').addEventListener('change', e => { $('#gf').hidden = !e.target.checked; });
  const send = pay => { const b = $('#pay'); if (b.classList.contains('busy')) return; b.classList.add('busy'); $('span', b).textContent = 'لحظة، نؤكد طلبك';
    setTimeout(() => { const who = $('#name').value.trim().split(' ')[0]; $('#ok').innerHTML = thanks(cart, who, who ? $('#city').value.trim() : '', pay);
      $('#co').hidden = $('.co-h').hidden = true; $('#ok').hidden = false; $('#ok').focus(); scrollTo({ top: 0, behavior: soft }); cart = []; set('lmd-cart', cart); cf.reset(); drawCart(); }, 1000); };
  cf.addEventListener('submit', e => { e.preventDefault(); if (ok()) send($('input[name=pay]:checked').closest('.po').querySelector('b').textContent); });
  $('[data-ap]', cf).addEventListener('click', () => send('Apple Pay'));
  if (DEMO) $('#ce .bs').insertAdjacentHTML('beforeend', `<a class="btn ghost" href="?demo=1"><span>شاهد الصفحة بسلة مثال</span></a>`);
}
/* a page prepared ahead, kept by the browser or open in another tab reads the cart again when it is shown */
const again = () => { cart = get('lmd-cart', []).filter(([id]) => V[id]); wish = get('lmd-wish', []); drawCart(); drawWish(); };
if (document.prerendering) document.addEventListener('prerenderingchange', () => { if (!DEMO || !new URLSearchParams(location.search).has('demo')) again(); }, { once: true });
addEventListener('pageshow', e => e.persisted && again()); addEventListener('storage', e => /^lmd-(cart|wish)$/.test(e.key) && again());
drawCart(); drawWish();
/* back with something in the cart: a quiet line that says it is still there, once a visit */
seenNow(() => { try {
  if (cart.length && !cf && !sessionStorage.getItem('lmd-visit')) setTimeout(() => {
    if ($('dialog[open]') || !cart.length) return;
    document.body.insertAdjacentHTML('beforeend', `<div class="keep" role="status"><span class="th"><img src="${R}img/${V[cart[0][0]][3]}.webp" alt="" width="64" height="64"></span><span><b>سلتك كما تركتها</b><small>${esc(V[cart[0][0]][1].split('،')[0])}${cart.length > 1 ? ` و${cart.length === 2 ? 'قطعة أخرى' : 'قطع أخرى'}` : ''}</small></span><a class="btn" href="${R}checkout/"><span>أكمل طلبك</span></a><button type="button" class="ib" aria-label="إغلاق">${ic('x')}</button></div>`);
    const k = $('.keep'), hide = () => k.remove(); $('.ib', k).onclick = hide; setTimeout(hide, 12000);
  }, 1800);
  sessionStorage.setItem('lmd-visit', 1);
} catch {} });
/* the map is heavy to start, so it waits until it is on screen and the page has stopped moving; the showroom's photo is there meanwhile */
const map = $('iframe[data-src]');
if (map) { let near = false, t; const go = () => { clearTimeout(t); if (near) t = setTimeout(() => { map.src = map.dataset.src; removeEventListener('scroll', go); w.disconnect(); }, 500); }, w = new IntersectionObserver(([e]) => { near = e.isIntersecting; go(); }, { threshold: .25 }); w.observe(map); addEventListener('scroll', go, { passive: true }); }
/* the picture of the piece that was pressed travels to its page */
document.addEventListener('click', e => { const a = e.target.closest('.card a[href*="p/"], a.pc'); if (!a || e.ctrlKey || e.metaKey) return; const m = $('img', a.closest('.card') || a); if (m) { m.style.viewTransitionName = 'piece'; setTimeout(() => { m.style.viewTransitionName = ''; }, 1500); } });
if (cf && matchMedia('(max-width:1000px)').matches) $('#sm').open = false;

/* product page */
const pd = $('.pd');
if (pd) {
  const vs = JSON.parse($('#vs').textContent), gm = $('#gm'); let cur = vs[0], at = 0;
  const go = i => gm.scrollTo({ left: -i * gm.clientWidth, behavior: soft });
  const mark = () => { const n = gm.children.length; at = Math.round(Math.abs(gm.scrollLeft) / gm.clientWidth) || 0; $$('#gt button').forEach((b, j) => b.setAttribute('aria-current', at === j)); $('#gc').textContent = n > 1 ? `${at + 1} / ${n}` : ''; $('#gn').disabled = at >= n - 1; $('#gp').disabled = !at; };
  const thumbs = () => { const f = $$('figure', gm); $('#gt').innerHTML = f.length > 1 ? f.map((x, i) => `<button type="button" aria-label="الصورة ${i + 1}"><img src="${$('img', x).getAttribute('src').replace('.webp', 's.webp')}" alt="" width="78" height="78"></button>`).join('') : ''; $$('#gt button').forEach((b, i) => b.onclick = () => go(i)); mark(); };
  gm.addEventListener('scroll', mark, { passive: true }); $('#gn').onclick = () => go(at + 1); $('#gp').onclick = () => go(at - 1);
  gm.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); go(at + 1); } if (e.key === 'ArrowRight') { e.preventDefault(); go(at - 1); } });
  const aim = (e, f) => { const r = f.getBoundingClientRect(); f.style.setProperty('--x', (e.clientX - r.left) / r.width * 100 + '%'); f.style.setProperty('--y', (e.clientY - r.top) / r.height * 100 + '%'); };
  gm.addEventListener('click', e => { const f = e.target.closest('figure'); if (!f || !matchMedia('(hover:hover)').matches) return; f.classList.toggle('z'); aim(e, f); });
  gm.addEventListener('mousemove', e => { const f = e.target.closest('figure.z'); if (f) aim(e, f); }); gm.addEventListener('mouseleave', () => $$('.z', gm).forEach(f => f.classList.remove('z')));
  const links = () => { const a = $('#alt'); a.href = waLink(`السلام عليكم، لدي سؤال عن ${V[cur.id][1]}، كود ${cur.k}، بسعر ${num(cur.p)} ر.س.\n${location.origin + location.pathname}?v=${cur.id}`); a.dataset.ids = cur.id; a.dataset.val = cur.p; };
  const pick = v => { cur = v;
    $('#pr').innerHTML = $('#pr2').innerHTML = sar(v.p); $('#q4').innerHTML = v.p <= 500000 ? `أو 4 × <b>${num(Math.round(v.p / 4))}</b> مع <span class="lg-t" title="تابي">${TABBY}</span>` : 'اسألنا عن خيارات التقسيط لهذه القطعة';
    $('#av').textContent = v.o ? 'غير متوفرة حاليًا' : v.e; $('#av').classList.toggle('no', !!v.o);
    for (const b of [$('#add'), $('#add2')]) { b.dataset.add = v.id; b.disabled = !!v.o; } $('#now').dataset.now = v.id; $('#now').disabled = !!v.o;
    $('#sku').textContent = v.k; if (v.s && $('#vol')) $('#vol').textContent = v.s; const w = $('[data-with]'); if (w) { w.dataset.with = v.id; $('.mt [data-tot]').dataset.base = v.p; sumLook($('.mt')); $('.stk img').src = `${R}img/${V[v.id][3]}.webp`; }
    for (const [k, x] of v.d) for (const d of $$('#dl dt')) if (d.textContent === k) d.nextSibling.innerHTML = `<bdi>${x}</bdi> سم`;
    if (v.dw) $('#dw').innerHTML = v.dw;
    gm.innerHTML = v.g; gm.scrollLeft = 0; $('.sk img').src = `${R}img/${V[v.id][3]}.webp`; thumbs(); links();
    const p = new URLSearchParams(location.search); p.set('v', v.id); history.replaceState(null, '', '?' + p); };
  const names = Object.fromEntries($$('input[name=color]').map(x => [x.value, x.closest('label').title]));
  const opts = () => { for (const z of $$('input[name=size]')) z.disabled = !vs.some(v => v.z === z.value && (!names[cur.c] || v.c === cur.c)); };
  const sync = () => { for (const x of $$('input[name=color]')) x.checked = x.value === cur.c; for (const x of $$('input[name=size]')) x.checked = x.value === cur.z; if ($('#cn')) $('#cn').textContent = names[cur.c]; opts(); };
  for (const x of $$('.op input')) x.addEventListener('change', () => { const c = $('input[name=color]:checked')?.value ?? cur.c, z = $('input[name=size]:checked')?.value ?? cur.z; pick(vs.find(v => v.c === c && v.z === z) || vs.find(v => (x.name === 'color' ? v.c === c : v.z === z))); sync(); });
  const want = vs.find(v => v.id === new URLSearchParams(location.search).get('v')); if (want && want !== vs[0]) pick(want); else { thumbs(); links(); } sync();
  $('#av').classList.toggle('no', !!cur.o); track('ViewContent', [cur.id], cur.p);
  new IntersectionObserver(([e]) => $('#sk').classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < innerHeight)).observe($('#by'));
  const r = rate(here); if (r) { const real = REVIEWS[here], h = hash(here), pic = $$('figure.f-p img', gm)[0]?.getAttribute('src').replace('.webp', 's.webp'), l = real || [0, 1, 2].map(i => ({ s: i === 2 ? 4 : 5, n: WHO[(h + i) % 6], t: SAY[(h + i) % 4], img: i ? '' : pic }));
    const five = Math.round((r[0] - 4) * 100), dist = real ? [5, 4, 3, 2, 1].map(s => l.filter(x => x.s === s).length / l.length * 100) : [five, 100 - five, 0, 0, 0];
    $('[data-rl]').hidden = $('#reviews').hidden = false;
    $('#rv').innerHTML = `${real ? '' : '<p class="smp">بيانات تجريبية لتوضيح الشكل فقط</p>'}<div class="rs"><div class="rs-s"><strong>${r[0].toFixed(1)}</strong>${stars(r[0])}<br><small>من ${r[1]} تقييم</small><ul>${dist.map((p, i) => `<li><bdi>${5 - i}</bdi><i style="--p:${p}%"></i></li>`).join('')}</ul></div><ul class="rv">${l.slice(0, 6).map(x => `<li><div>${stars(x.s)}<p>${x.t}</p><small>${x.n}</small></div>${x.img ? `<img src="${x.img}" alt="" width="104" height="104" loading="lazy">` : ''}</li>`).join('')}</ul></div>`; }
}
}
