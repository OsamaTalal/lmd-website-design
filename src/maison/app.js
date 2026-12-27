(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const B = document.body, R = B.dataset.r, WA = '966533301664', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const [N, P, G, MX, SKU, BR, DP, KN, OLD, PRE, PHO] = Array(11).keys();
const nf = p => p.toLocaleString('en-US', { minimumFractionDigits: p % 1 ? 2 : 0, maximumFractionDigits: 2 });
const price = p => `<span class="pr" aria-label="${nf(p)} ريال"><bdi aria-hidden="true">${nf(p)}</bdi><i aria-hidden="true">\u20C1</i></span>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const say = t => { $('[data-live]').textContent = ''; setTimeout(() => $('[data-live]').textContent = t, 50); };
const count = n => n == 0 ? 'لا منتجات' : n == 1 ? 'منتج واحد' : n == 2 ? 'منتجان' : n <= 10 ? n + ' منتجات' : n + ' منتجًا';
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const goods = i => ['hospitality', 'scents'].includes(LMD[i][DP]);

/* ---- cart: a list, so the pieces stay in the order they were added ---- */
const KEY = 'lmd-store-cart'; let cart;
const pull = () => { cart = load(KEY, []); if (!Array.isArray(cart)) cart = []; cart = cart.filter(c => LMD[c[0]] && !LMD[c[0]][PRE] && c[1] > 0).map(([i, q]) => [String(i), Math.floor(q)]); };
const total = () => cart.reduce((a, [i, q]) => a + LMD[i][P] * q, 0);
const save = () => { keep(KEY, cart); draw(); };
const put = (i, q = 1) => { const c = cart.find(c => c[0] == i); c ? c[1] += q : cart.push([String(i), q]); };
const row = ([i, q], edit) => { const x = LMD[i]; return `<div class="ci"><a class="th${x[PHO] ? ' ph' : ''}" href="${R}p/${i}/" tabindex="-1" aria-hidden="true"><img src="${R}img/${x[G]}.webp" alt=""></a><div><a href="${R}p/${i}/">${x[N]}</a>${edit ? '' : `<p>${q > 1 ? `الكمية ${q}` : '<span></span>'}${price(x[P] * q)}</p>`}${edit ? `<p><span class="qt"><button data-q="-1" data-i="${i}" aria-label="أنقص ${x[N]}">−</button><b>${q}</b><button data-q="1" data-i="${i}" aria-label="زد ${x[N]}">+</button></span>${price(x[P] * q)}</p><button class="rm" data-q="0" data-i="${i}" aria-label="احذف ${x[N]}">احذف</button>` : ''}</div></div>`; };
const NEXT = { sofa: 'coffee', chair: 'side', coffee: 'rug', dtable: 'dchair', dchair: 'dtable', bed: 'night', osofa: 'otable', ochair: 'otable', lounger: 'shade', flask: 'tray', tray: 'cup', scent: 'candle', candle: 'scent', lamp: 'scent', rug: 'side', side: 'lamp', console: 'lamp', gift: 'candle', cup: 'tray', vase: 'flower', flower: 'candle' };
function draw() {
  const n = cart.reduce((a, c) => a + c[1], 0); $$('[data-n]').forEach(e => { e.textContent = n; e.hidden = !n; });
  const over = cart.some(([i, q]) => q > LMD[i][MX]), sm = total(), small = cart.length && cart.every(([i]) => goods(i)) && sm < 1500;
  let up = ''; if (cart.length) { const has = a => cart.some(c => LMD[c[0]][KN] == a), k0 = NEXT[LMD[cart.at(-1)[0]][KN]], k = has(k0) ? ['rug', 'lamp', 'scent'].find(a => !has(a)) : k0, c = Object.keys(LMD).filter(i => LMD[i][KN] == k && !LMD[i][PRE] && !cart.some(c => c[0] == i)).slice(-2); if (c.length) up = `<div class="up"><h3>يكمّل طلبك</h3><ul>${c.map(i => `<li><img src="${R}img/${LMD[i][G]}.webp" alt=""><a href="${R}p/${i}/">${LMD[i][N]}<br>${price(LMD[i][P])}</a><button data-up="${i}" aria-label="أضف ${LMD[i][N]}">أضف</button></li>`).join('')}</ul></div>`; }
  $('[data-cart]').innerHTML = n ? cart.map(c => row(c, 1)).join('') + up + `<div class="ce"><p class="tt"><span>المجموع</span>${price(sm)}</p><p class="fine">شامل الضريبة. ${over ? 'بعض الكميات أكبر من المتوفر الآن، ونؤكدها لك قبل الدفع.' : small ? `أضف بقيمة ${nf(1500 - sm)} ريال ليصبح التوصيل مجانيًا.` : 'يُحسب التوصيل في الخطوة التالية.'}</p><a class="btn" href="${R}checkout/">إتمام الطلب</a></div>` : `<div class="em"><p>سلتك فارغة.</p><a class="btn" href="${R}all/">تصفّح المنتجات</a></div>`;
  if ($('[data-co]')) sheet();
}
const show = id => { const d = $('#' + id); if (!d.open) d.showModal(); };

/* ---- wishlist ---- */
const WK = 'lmd-store-wish'; let wish = load(WK, []); if (!Array.isArray(wish)) wish = [];
const wdraw = () => { wish = wish.filter(i => LMD[i]); $$('[data-w]').forEach(b => { const on = wish.includes(b.dataset.w); b.setAttribute('aria-pressed', on); }); $$('[data-wn]').forEach(e => { e.textContent = wish.length; e.hidden = !wish.length; }); if ($('[data-wl]')) wl(); };
const wl = () => { $('[data-we]').hidden = wish.length > 0; $('[data-wl]').innerHTML = wish.map(i => { const x = LMD[i]; return `<article class="pc"><div class="im"><a href="${R}p/${i}/" class="${x[PHO] ? 'ph' : 'cu'}" tabindex="-1" aria-hidden="true"><img src="${R}img/${x[G]}.webp" alt=""></a><button class="hrt" data-w="${i}" aria-pressed="true" aria-label="احذف ${x[N]} من المفضلة">${HEART}</button></div><p class="br"><bdi>${esc(x[BR]) || '&nbsp;'}</bdi></p><h2><a href="${R}p/${i}/">${x[N]}</a></h2><p class="pp">${price(x[P])}</p>${x[PRE] ? `<a class="add" href="${R}p/${i}/">اطلب مسبقًا</a>` : `<button class="add" data-add="${i}">أضف إلى السلة</button>`}</article>`; }).join(''); };
const HEART = $('.ics a svg').outerHTML;

document.addEventListener('click', e => {
  if (e.target.tagName == 'DIALOG') return e.target.close();
  const t = e.target.closest('button,a'); if (!t) return; const d = t.dataset;
  if (d.open) show(d.open);
  else if ('close' in d) t.closest('dialog').close();
  else if (d.add) { put(d.add, 'qty' in d ? +$('[data-qv]').textContent : 1); save(); say(`أُضيف إلى السلة: ${LMD[d.add][N]}`); show('cart'); $('[data-cart]').scrollTop = 0; }
  else if (d.now) { put(d.now, +$('[data-qv]').textContent); save(); location.href = R + 'checkout/'; }
  else if (d.up) { put(d.up); save(); }
  else if (d.q) { const c = cart.find(c => c[0] == d.i); c[1] = +d.q ? c[1] + +d.q : 0; cart = cart.filter(c => c[1] > 0); save(); ($(`[data-cart] [data-q="${d.q}"][data-i="${d.i}"]`) || $('#cart [data-close]')).focus(); }
  else if (d.w) { wish = wish.includes(d.w) ? wish.filter(i => i != d.w) : [...wish, d.w]; keep(WK, wish); wdraw(); say(wish.includes(d.w) ? 'أُضيفت إلى المفضلة' : 'حُذفت من المفضلة'); }
  else if ('addset' in d) { $$('[data-si]:checked', t.closest('.st')).forEach(c => put(c.dataset.si, +c.dataset.q)); save(); show('cart'); }
  else if (t.closest('.mnu') && t.href) t.closest('dialog').close();
});
addEventListener('storage', e => { if (e.key == KEY) { pull(); draw(); } if (e.key == WK) { wish = load(WK, []); wdraw(); } });
addEventListener('pageshow', e => { if (e.persisted) { pull(); draw(); wish = load(WK, []); wdraw(); } });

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
const sl = $('[data-sl]');
if (sl) {
  const b = $$('.dots button'), n = b.length; let k = 0, held = calm, t;
  const at = () => { k = Math.round(Math.abs(sl.scrollLeft) / sl.clientWidth); b.forEach((x, j) => j == k ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current')); };
  sl.addEventListener('scroll', at, { passive: true }); b.forEach((x, j) => x.onclick = () => { held = true; go(sl, -j * sl.clientWidth); });
  const h = $('.hero'); ['pointerdown', 'focusin'].forEach(v => h.addEventListener(v, () => held = true)); let over = false; h.addEventListener('mouseenter', () => over = true); h.addEventListener('mouseleave', () => over = false);
  t = setInterval(() => { if (!held && !over && !document.hidden && scrollY < 500) go(sl, -((k + 1) % n) * sl.clientWidth); }, 6000);
}
/* ---- tabs, sets ---- */
$$('[data-tabs]').forEach(s => { const t = $$('[role=tab]', s), on = k => t.forEach((b, j) => { b.setAttribute('aria-selected', j == k); b.tabIndex = j == k ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = j != k; }); t.forEach((b, k) => { b.onclick = () => on(k); b.onkeydown = e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d) { e.preventDefault(); const j = (k + d + t.length) % t.length; on(j); t[j].focus(); } }; }); });
$$('.st').forEach(s => { const c = $$('[data-si]', s), f = () => { const on = c.filter(x => x.checked), b = $('[data-addset]', s); $('[data-st]', s).innerHTML = price(on.reduce((a, x) => a + LMD[x.dataset.si][P] * x.dataset.q, 0)); b.disabled = !on.length; b.textContent = on.length == c.length ? 'أضف المجموعة إلى السلة' : on.length ? 'أضف المختار إلى السلة' : 'اختر قطعة على الأقل'; }; c.forEach(x => x.onchange = f); f(); });

/* ---- shelves: filter, sort, show more ---- */
const grid = $('[data-grid]');
if (grid) {
  const all = $$('.pc', grid), fi = $('[data-fi]'), so = $('[data-sort]'), url = new URLSearchParams(location.search), q = url.get('q')?.trim() || '', ok = q && find(q), STEP = 24; let k = '', lim = STEP;
  if (q) { $('[data-qt]').textContent = `نتائج «${q}»`; sq.value = q; document.title = `نتائج «${q}» | La Maison Dorée`; }
  const pick = n => $$(`input[name=${n}]:checked`, fi).map(i => i.value);
  const run = () => {
    const d = pick('d'), p = pick('p').map(v => v.split('-').map(Number)), b = pick('b'), a = pick('a');
    let l = all.filter(({ dataset: c }) => (!k || c.k == k) && (!ok || ok(c.i)) && (!d.length || d.includes(c.d)) && (!p.length || p.some(([x, y]) => c.p >= x && +c.p < y)) && (!b.length || b.includes(c.b)) && (!a.includes('in') || !('pre' in c)) && (!a.includes('sale') || 'o' in c));
    const s = so.value; if (s == 'n') l = l.sort((x, y) => y.dataset.i - x.dataset.i); else if (s) l = l.sort((x, y) => s * (x.dataset.p - y.dataset.p));
    all.forEach(x => x.hidden = true); l.forEach((x, j) => { x.hidden = j >= lim; if (j < lim) grid.append(x); });
    $$('[data-ct]').forEach(e => e.textContent = count(l.length)); $('[data-em]').hidden = l.length > 0; $('[data-more]').hidden = l.length <= lim;
    const c = $$('input:checked', fi); $('[data-ch]').hidden = !c.length; $('[data-ch]').innerHTML = c.map((i, j) => `<button data-x="${j}" aria-label="أزل ${esc(i.nextSibling.textContent)}">${esc(i.nextSibling.textContent)}</button>`).join(''); $$('[data-x]').forEach(x => x.onclick = () => { c[x.dataset.x].checked = false; fresh(); });
  };
  const fresh = () => { lim = STEP; run(); };
  const kind = (v, push) => { k = v; $$('[data-k]').forEach(b => b.tagName == 'BUTTON' && b.setAttribute('aria-pressed', b.dataset.k == v)); if (push) history.replaceState(null, '', v ? '#' + v : location.pathname + location.search); fresh(); };
  const btns = $$('button[data-k]'); btns.forEach(b => b.onclick = () => kind(b.dataset.k, 1));
  const hash = () => { const v = location.hash.slice(1); if (btns.some(b => b.dataset.k == v)) { kind(v); scrollTo(0, 0); } }; addEventListener('hashchange', hash);
  const bb = url.get('b'); if (bb) $$('input[name=b]', fi).forEach(i => i.checked = i.value == bb);
  fi.addEventListener('change', fresh); so.onchange = fresh; $('[data-more]').onclick = () => { const n = lim; lim += STEP; run(); $$('.pc:not([hidden]) :is(h2,h3) a', grid)[n]?.focus({ preventScroll: true }); };
  $('[data-cl]').onclick = () => { $$('input:checked', fi).forEach(i => i.checked = false); if (q) return location.href = R + 'all/'; kind('', 1); };
  const pop = o => { fi.classList.toggle('open', o); B.style.overflow = o ? 'hidden' : ''; if (o) $('[data-fx]', fi).focus(); else $('[data-fo]').focus(); }; $('[data-fo]').onclick = () => pop(true); $$('[data-fx]').forEach(b => b.onclick = () => pop(false)); addEventListener('keydown', e => e.key == 'Escape' && fi.classList.contains('open') && pop(false));
  run(); hash();
}

/* ---- product ---- */
const gm = $('[data-gm]');
if (gm) {
  const t = $$('[data-g]'); t.forEach((b, k) => b.onclick = () => go(gm, -k * gm.clientWidth));
  gm.addEventListener('scroll', () => { const k = Math.round(Math.abs(gm.scrollLeft) / gm.clientWidth); t.forEach((b, j) => j == k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); }, { passive: true });
  const v = $('[data-qv]');
  if (v) { const m = $('[data-qm]'), p = $('[data-qp]'), set = n => { v.textContent = n; m.disabled = n < 2; p.disabled = n >= 20; }; m.onclick = () => set(+v.textContent - 1); p.onclick = () => set(+v.textContent + 1); set(1); }
  const s = $('[data-sb]'); if (s) new IntersectionObserver(([e]) => s.classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0)).observe($('.by'));
}

/* ---- checkout ---- */
const co = $('[data-co]');
// decor and scents: free from 1,500, 35 below. Furniture: free in Riyadh, a quote elsewhere
const ship = () => { const f = co.elements; if (f.how.value == 'pick') return [0, 'مجانًا']; const furn = cart.some(([i]) => !goods(i)); if (furn && f.city.value != 'الرياض') return [0, 'نرسل لك التكلفة لتوافق عليها']; if (furn || total() >= 1500) return [0, 'مجانًا']; return [35, price(35)]; };
function sheet() {
  const has = cart.length > 0; if (!$('[data-dn]').hidden) return; co.hidden = !has; $('[data-ce]').hidden = has; if (!has) return;
  const [s, t] = ship(), sum = total() + s; $('[data-cl2]').innerHTML = cart.map(c => row(c)).join('');
  $('[data-ct2]').innerHTML = `<div><dt>المنتجات</dt><dd>${price(total())}</dd></div><div><dt>${co.elements.how.value == 'pick' ? 'الاستلام' : 'التوصيل'}</dt><dd>${t}</dd></div><div class="tt"><dt>المجموع</dt><dd>${price(sum)}</dd></div><div><dt class="fine">شامل ضريبة القيمة المضافة</dt></div>`;
  $('[data-tb]').innerHTML = `أول دفعة ${nf(Math.ceil(sum / 4 * 100) / 100)} ريال، والموافقة من تابي`; $('[data-ad]').hidden = co.elements.how.value == 'pick';
}
if (co) {
  const f = co.elements, dig = v => v.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s-]/g, '');
  const bad = { name: v => !v.trim() && 'اكتب اسمك', tel: v => !/^(\+?966|0)?5\d{8}$/.test(dig(v)) && 'اكتب رقم جوال سعودي يبدأ بـ 05 ومكوّن من 10 أرقام', area: v => f.how.value == 'ship' && !v.trim() && 'اكتب اسم الحي', street: v => f.how.value == 'ship' && !v.trim() && 'اكتب الشارع ورقم المبنى' };
  const check = n => { const m = bad[n](f[n].value), e = $('#' + n + 'e'); e.textContent = m || ''; e.hidden = !m; f[n].setAttribute('aria-invalid', !!m); m ? f[n].setAttribute('aria-describedby', n + 'e') : f[n].removeAttribute('aria-describedby'); return !m; };
  Object.keys(bad).forEach(n => { f[n].addEventListener('blur', () => f[n].value && check(n)); f[n].addEventListener('input', () => f[n].getAttribute('aria-invalid') == 'true' && check(n)); });
  co.addEventListener('change', sheet);
  co.addEventListener('submit', e => {
    e.preventDefault(); const no = Object.keys(bad).filter(n => !check(n)); if (no.length) return f[no[0]].focus();
    const [s, t] = ship(), pick = f.how.value == 'pick';
    const msg = ['مرحبًا، أرغب في إتمام هذا الطلب:', ...cart.map(([i, q]) => `- ${LMD[i][N]} (${LMD[i][SKU]}) × ${q}: ${nf(LMD[i][P] * q)} ريال`), `التوصيل: ${pick ? 'استلام من معرض حطين' : s ? s + ' ريال' : t}`, `المجموع: ${nf(total() + s)} ريال`, '', `الاسم: ${f.name.value.trim()}`, `الجوال: ${dig(f.tel.value)}`, ...(pick ? [] : [`العنوان: ${f.city.value}، ${f.area.value.trim()}، ${f.street.value.trim()}`]), `الدفع: ${f.pay.value}`, ...(f.note.value.trim() ? [`ملاحظة: ${f.note.value.trim()}`] : [])].join('\n');
    $('[data-dw]').href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`; co.hidden = true; const d = $('[data-dn]'); d.hidden = false; $('.chk .ph1').hidden = true; scrollTo(0, 0); d.focus();
  });
}
pull(); draw(); wdraw();
})();
