/* The page after payment (thanks/) and the page that follows an order (track/).
   An order lives in this browser as { no, t, items: [[id, quantity, price]], ship: [cost, words], how, city, area, street, name, tel (last 4 digits), pay, now, gift, note }.
   At launch: the success page sets window.LMD_ORDER = { id }, and window.LMD_TRACK = async (no, tel) => the same shape with step (0 is the first stage) and dates (one for each stage reached), or null.
   Until LMD_TRACK is there both pages are a preview, and they say so. */
(() => {
const { price, pic, esc, load, keep, digits, T, empty } = window.LMDU, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const R = document.body.dataset.r, N = 0, PRE = 9, KEY = 'lmd-my-orders', LIVE = typeof window.LMD_TRACK == 'function', url = new URLSearchParams(location.search), TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.500l4 4L18 8"/></svg>';
const mine = () => { const l = load(KEY, []); return Array.isArray(l) ? l.filter(o => o?.no && Array.isArray(o.items)).map(o => ({ ...o, items: o.items.filter(([i]) => window.LMD[i]) })).filter(o => o.items.length) : []; };

/* ---- dates and stages ---- */
const say = (d, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(d).toLocaleDateString('ar-u-ca-gregory-nu-latn', o);
const day = (t, n) => new Date(+new Date(t) + n * 864e5), work = (t, n) => { let d = new Date(t); while (n) { d = day(d, 1); if (![5, 6].includes(d.getDay())) n--; } return d; }, month = (t, n) => { const d = new Date(t); d.setDate(1); d.setMonth(d.getMonth() + n); return d; };
const MY = { month: 'long', year: 'numeric' }, isPre = ([i]) => window.LMD[i][PRE], pick = o => o.how == 'pick', quote = o => !pick(o) && o.quote;
// the promise the store makes in its delivery page, turned into dates from the day of the order
const eta = o => {
  const pre = `بين ${say(month(o.t, 4), MY)} و${say(month(o.t, 7), MY)}`; if (o.items.every(isPre)) return ['موعد الوصول المتوقع', pre];
  const [a, b] = !pick(o) && o.city == 'الرياض' ? [day(o.t, 1), day(o.t, 3)] : [work(o.t, 1), work(o.t, pick(o) ? 3 : 4)], more = o.items.some(isPre) ? `القطع المطلوبة مسبقًا ${pre}` : '';
  return quote(o) ? ['موعد التوصيل', 'نحدده معك بعد موافقتك على تكلفة التوصيل', more] : [pick(o) ? 'جاهز للاستلام' : 'موعد التوصيل المتوقع', `بين ${say(a)} و${say(b)}`, more];
};
// a third value keeps the line under a stage that has not come yet
const stages = o => {
  const pre = o.items.some(isPre), end = pick(o) ? [['جاهز للاستلام', 'استلمه من معرض حطين خلال 3 أيام.'], ['تم الاستلام', 'أبلغنا خلال 48 ساعة عن أي ضرر.']] : [['في الطريق إليك', o.city == 'الرياض' ? 'خرج طلبك مع فريق التوصيل. أبقِ جوالك قريبًا.' : 'طلبك الآن مع شركة الشحن.'], ['تم التوصيل', 'افحص القطع، وأبلغنا خلال 48 ساعة عن أي ضرر.']];
  return [['استلمنا طلبك', 'نراجع التفاصيل والعنوان.'], ...(quote(o) ? [['تكلفة التوصيل', 'نرسلها لك، ولا نشحن قبل موافقتك.', 1]] : []), ...(pre ? [['طلبنا قطعتك من المصنع', 'يستغرق وصولها من 4 إلى 7 أشهر.', 1], ['وصلت قطعتك إلينا', 'تدفع المبلغ المتبقي ونحدد معك الموعد.', 1]] : [['نجهّز طلبك', 'نجهّز القطع ونغلّفها.']]), ...end];
};
const line = (o, k) => `<ol class="tkt">${stages(o).map(([t, p, soon], j) => `<li class="${j < k ? 'ok' : j == k ? 'on' : ''}"${j == k ? ' aria-current="step"' : ''}><i>${j <= k ? TICK : ''}</i><div><b>${t}</b>${j <= k && (o.dates?.[j] || !j && o.t) ? `<small>${say(o.dates?.[j] || o.t)}</small>` : ''}${j <= k || soon ? `<p>${p}</p>` : ''}</div></li>`).join('')}</ol>`;

/* ---- the parts both pages share ---- */
const sum = o => o.items.reduce((a, [, q, p]) => a + p * q, 0), all = o => sum(o) + o.ship[0], many = n => n == 1 ? 'قطعة واحدة' : n == 2 ? 'قطعتان' : n <= 10 ? n + ' قطع' : n + ' قطعة', qty = o => o.items.reduce((a, c) => a + c[1], 0);
const PAY = { 'بطاقة': 'بطاقة بنكية', 'تابي': 'تابي، على 4 دفعات' };
const things = o => `<section class="tkb"><h2>قطعك <small>${many(qty(o))}</small></h2><ul class="tkl">${o.items.map(([i, q, p]) => `<li>${pic(i)}<div><a href="${R}p/${i}/">${window.LMD[i][N]}</a><small>${isPre([i]) ? 'طلب مسبق، ' : ''}الكمية ${q}</small></div>${price(p * q)}</li>`).join('')}</ul>
<dl class="tkd"><div><dt>المنتجات</dt><dd>${price(sum(o))}</dd></div><div><dt>${pick(o) ? 'الاستلام' : 'التوصيل'}</dt><dd>${o.ship[0] ? price(o.ship[0]) : esc(o.ship[1])}</dd></div><div class="tt"><dt>المجموع</dt><dd>${price(all(o))}</dd></div>${o.now ? `<div><dt>المدفوع الآن</dt><dd>${price(o.now)}</dd></div><div><dt>قبل توصيل الطلب المسبق</dt><dd>${price(all(o) - o.now)}</dd></div>` : ''}</dl><p class="fine">شامل ضريبة القيمة المضافة</p></section>`;
const where = o => `<section class="tkb tkw"><h2>${pick(o) ? 'الاستلام' : 'التوصيل'}</h2><dl><div><dt>${pick(o) ? 'المستلم' : 'إلى'}</dt><dd>${esc(o.name)}</dd></div>${o.tel ? `<div><dt>الجوال</dt><dd><bdi dir="ltr">05•• •• ${esc(o.tel)}</bdi></dd></div>` : ''}<div><dt>${pick(o) ? 'المعرض' : 'العنوان'}</dt><dd>${pick(o) ? `معرض حطين، الرياض<br><a href="${R}showrooms/">الموقع والاتجاهات</a>` : esc([o.street, o.area, o.city].filter(Boolean).join('، '))}</dd></div><div><dt>الدفع</dt><dd>${esc(PAY[o.pay] || o.pay)}</dd></div>${o.gift ? `<div><dt>هدية</dt><dd>${esc(o.gmsg) || 'بدون رسالة'}</dd></div>` : ''}${o.note ? `<div><dt>ملاحظتك</dt><dd>${esc(o.note)}</dd></div>` : ''}</dl></section>`;
const ask = o => `<section class="tkb tkh"><h2>تحتاج مساعدة في طلبك؟</h2><p>لتعديل العنوان أو السؤال عن الموعد، راسلنا ومعك رقم الطلب.</p><a class="btn gh" href="https://wa.me/966533301664?text=${encodeURIComponent(`مرحبًا، لدي سؤال عن الطلب رقم ${o.no}`)}" target="_blank" rel="noopener">راسلنا عن الطلب</a><a class="tka" href="${R}returns/">سياسة الاستبدال والإرجاع</a></section>`;
const when = o => { const [t, d, m] = eta(o); return `<p class="tke"><small>${t}</small><b>${d}</b>${m ? `<span>${m}</span>` : ''}</p>`; };
const copy = r => $$('[data-cp]', r).forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.cp); b.textContent = 'تم النسخ'; } catch { getSelection().selectAllChildren($('[data-no]', r)); b.textContent = 'حدّدنا لك الرقم'; } setTimeout(() => b.textContent = 'انسخ', 2200); });
const num = o => `<span class="tkn"><small>رقم الطلب</small><b data-no><bdi dir="ltr">${esc(o.no)}</bdi></b><button data-cp="${esc(o.no)}" aria-label="انسخ رقم الطلب">انسخ</button></span>`;

/* ---- after payment ---- */
const th = $('[data-th]');
if (th) {
  let o, raw; try { raw = JSON.parse(sessionStorage.getItem('lmd-new-order')); sessionStorage.removeItem('lmd-new-order'); } catch {}
  if (raw) {
    // the order system gives the number once the payment is confirmed. In the preview there is none, so the event is marked as a preview
    const { full, ...rest } = raw, L = window.LMD_ORDER, id = L?.id || 'preview', sent = load('lmd-orders', []); o = { ...rest, no: String(L?.id || rest.no) };
    keep(KEY, [o, ...mine().filter(x => x.no != o.no)].slice(0, 20)); empty(); history.replaceState(null, '', '?o=' + encodeURIComponent(o.no));
    if (!L?.id || !sent.includes(L.id)) { if (L?.id) keep('lmd-orders', [...sent, L.id].slice(-20)); const [n, ...m] = o.name.trim().split(/\s+/);
      T(L?.id ? 'purchase' : 'purchase_preview', o.items, { transaction_id: String(id), tax: Math.round(sum(o) / 1.15 * .15 * 100) / 100, shipping: o.ship[0], coupon: L?.coupon || '', payment_type: o.pay }, { event_id: 'order_' + id, ...(L?.id ? { user: { phone: full, first_name: n, last_name: m.join(' '), city: o.city, country: 'SA' }, new_customer: L.new_customer } : {}) }); }
  } else o = mine().find(x => x.no == url.get('o'));
  if (o) {
    $('[data-hi]').textContent = `شكرًا لك، ${o.name.trim().split(/\s+/)[0]}`; $('[data-tb1]').innerHTML = `<div class="tkc">${num(o)}<span><small>تاريخ الطلب</small><b>${say(o.t, { day: 'numeric', month: 'long', year: 'numeric' })}</b></span><span><small>${o.now ? 'المدفوع الآن' : 'المجموع'}</small><b>${price(o.now || all(o))}</b></span></div>
<div class="tkg"><div><section class="tkb"><h2>ماذا يحدث الآن؟</h2>${when(o)}${line(o, 0)}</section>${things(o)}</div><aside>${where(o)}${ask(o)}</aside></div>`;
    $('[data-go]').href = `../track/?o=${encodeURIComponent(o.no)}`; copy(th); th.hidden = false; $('[data-hi]').focus({ preventScroll: true });
  } else $('[data-no1]').hidden = false;
  $('[data-pr]').onclick = () => print();
}

/* ---- follow an order ---- */
const f = $('[data-tf]');
if (f) {
  const out = $('[data-to]'), list = $('[data-tm]'), miss = $('[data-tx]'), DEMO = { no: '102548', tel: '0500000000' };
  const demo = () => { const t = day(Date.now(), -2); return { no: DEMO.no, t: t.toISOString(), items: [['457', 1, window.LMD[457][1]], ['6504', 2, window.LMD[6504][1]]], ship: [0, 'مجانًا'], how: 'ship', city: 'الرياض', area: 'حطين', street: 'شارع المثال، مبنى 12', name: 'نورة العبدالله', tel: '0000', pay: 'Apple Pay', step: 2, dates: [t, day(t, 1), day(t, 2)].map(d => d.toISOString()) }; };
  const open = (o, quiet) => {
    const s = stages(o); let k = Math.min(o.step || 0, s.length - 1); miss.hidden = true;
    const paint = () => { const done = k == s.length - 1; out.innerHTML = `<div class="tkc">${num(o)}<span><small>تاريخ الطلب</small><b>${say(o.t, { day: 'numeric', month: 'long', year: 'numeric' })}</b></span><span><small>المجموع</small><b>${price(all(o))}</b></span></div>
${LIVE ? '' : `<div class="tkv"><p><b>للمعاينة فقط.</b> اختر مرحلة لترى الصفحة كما يراها عميلك.</p><div>${s.map(([t], j) => `<button data-st="${j}" aria-pressed="${j == k}">${t}</button>`).join('')}</div></div>`}
<div class="tkg"><div><section class="tkb"><header class="tks"><small>حالة طلبك الآن</small><h2 tabindex="-1" data-now>${s[k][0]}</h2><p class="tkp" aria-hidden="true">${s.map((_, j) => `<i class="${j <= k ? 'ok' : ''}"></i>`).join('')}</p></header>${done ? '' : when(o)}${line(LIVE || k == (o.step || 0) ? o : { ...o, dates: s.map((_, j) => day(o.t, j)) }, done ? s.length : k)}</section>${things(o)}</div><aside>${where(o)}${ask(o)}</aside></div>`;
      copy(out); $$('[data-st]', out).forEach(b => b.onclick = () => { k = +b.dataset.st; paint(); $(`[data-st="${k}"]`, out).focus({ preventScroll: true }); }); };
    paint(); out.hidden = false; if (!quiet) { $('[data-now]').focus({ preventScroll: true }); out.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  };
  const bad = { no: v => !digits(v).trim() && 'اكتب رقم الطلب', tel: v => !/^(\+?966|0)?5\d{8}$/.test(digits(v)) && 'اكتب رقم الجوال المستخدم في الطلب، ويبدأ بـ 05' };
  const check = n => { const i = f.elements[n], m = bad[n](i.value), e = $('#' + n + 'e'); e.textContent = m || ''; e.hidden = !m; i.setAttribute('aria-invalid', !!m); m ? i.setAttribute('aria-describedby', n + 'e') : i.removeAttribute('aria-describedby'); return !m; };
  Object.keys(bad).forEach(n => f.elements[n].addEventListener('input', () => f.elements[n].getAttribute('aria-invalid') == 'true' && check(n)));
  f.addEventListener('submit', async e => {
    e.preventDefault(); const no = Object.keys(bad).filter(n => !check(n)); if (no.length) return f.elements[no[0]].focus();
    const id = digits(f.elements.no.value).replace(/^#/, '').trim(), tel = digits(f.elements.tel.value).replace(/^(\+?966|0)?/, '0'), b = $('button', f), t = b.textContent; let o, err;
    b.disabled = true; b.textContent = 'نبحث عن طلبك';
    try { o = LIVE ? await window.LMD_TRACK(id, tel) : id == DEMO.no && tel == DEMO.tel ? demo() : mine().find(x => x.no == id && x.tel == tel.slice(-4)); } catch { err = 1; }
    b.disabled = false; b.textContent = t; if (o) return open(o);
    out.hidden = true; $('b', miss).textContent = err ? 'تعذّر الاتصال الآن' : 'لم نجد طلبًا بهذه البيانات'; $('span', miss).textContent = err ? 'حاول مرة أخرى بعد قليل، أو راسلنا.' : 'تأكد من رقم الطلب، ومن أن الجوال هو المستخدم عند الطلب.'; miss.hidden = false;
  });
  const draw = () => { const l = mine(); list.hidden = !l.length; $('ul', list).innerHTML = l.map(o => `<li><button data-o="${esc(o.no)}"><span class="tki">${o.items.slice(0, 3).map(([i]) => pic(i, 'span')).join('')}</span><span><b>طلب <bdi dir="ltr">${esc(o.no)}</bdi></b><small>${say(o.t, { day: 'numeric', month: 'long' })}، ${many(qty(o))}</small></span>${price(all(o))}</button></li>`).join(''); };
  const mineOpen = (no, quiet) => { const o = mine().find(x => x.no == no); f.elements.no.value = no; if (LIVE || !o) return f.elements.tel.focus(); open(o, quiet); };
  list.addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b) mineOpen(b.dataset.o); if (e.target.closest('[data-rm]')) { keep(KEY, []); out.hidden = true; draw(); f.elements.no.focus(); } });
  const d = $('[data-dm]'); if (LIVE) d.hidden = true; $('button', d).onclick = () => { f.elements.no.value = DEMO.no; f.elements.tel.value = DEMO.tel; f.requestSubmit(); };
  draw(); if (url.get('o')) mineOpen(url.get('o'));
}
})();
