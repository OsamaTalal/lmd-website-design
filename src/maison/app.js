(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const B = document.body, R = B.dataset.r, WA = '966533301664', HK = ['morning', 'noon', 'asr', 'maghrib', 'night'];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const nf = p => p.toLocaleString('en-US', { minimumFractionDigits: p % 1 ? 2 : 0 });
const price = p => `<span class="pr" aria-label="${nf(p)} ريال"><bdi aria-hidden="true">${nf(p)}</bdi><i aria-hidden="true">\u20C1</i></span>`;
const say = t => $('[data-live]').textContent = t;

/* ---- bag ---- */
const KEY = 'lmd-maison-bag';
let bag = {}; try { bag = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
for (const i in bag) if (!LMD[i] || !(bag[i] > 0)) delete bag[i];
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch {} draw(); };
const ids = () => Object.keys(bag), total = () => ids().reduce((a, i) => a + LMD[i][1] * bag[i], 0);
function draw() {
  const n = ids().reduce((a, i) => a + bag[i], 0); $$('[data-n]').forEach(e => e.textContent = n);
  const over = ids().some(i => bag[i] > LMD[i][3]);
  const msg = 'مرحبًا، أرغب في طلب هذه القطع:\n' + ids().map(i => `- ${LMD[i][0]} (${LMD[i][4]}) × ${bag[i]}: ${nf(LMD[i][1] * bag[i])} ريال`).join('\n') + `\nالمجموع: ${nf(total())} ريال`;
  $('[data-bag]').innerHTML = '<h2>الحقيبة</h2>' + (n ? ids().map(i => { const x = LMD[i]; return `<div class="bi"><a class="th${x[5] == 'p' ? ' ph' : ''}" href="${R}p/${i}/" tabindex="-1" aria-hidden="true"><img src="${R}img/${x[2]}.webp" alt=""></a><div><a href="${R}p/${i}/">${x[0]}</a><p>${price(x[1] * bag[i])}<span class="qt"><button data-q-="${i}" aria-label="أنقص ${x[0]}">−</button><b>${bag[i]}</b><button data-q+="${i}" aria-label="زد ${x[0]}">+</button></span></p></div></div>`; }).join('') + `<div class="be"><p class="tt"><span>المجموع</span>${price(total())}</p><p class="fine">شامل الضريبة. ${over ? 'بعض الكميات أكبر من المعروض الآن، ونؤكدها لك على واتساب.' : 'نؤكد لك التوصيل وطريقة الدفع على واتساب.'}</p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(msg)}">أرسل الطلب على واتساب</a></div>` : `<p>الحقيبة فارغة. ابدأ من <a class="lk" href="${R}morning/">ركن القهوة</a> أو من <a class="lk" href="${R}all/">كل القطع</a>.</p>`);
}
function put(i, n = 1) { bag[i] = (bag[i] || 0) + n; }
function fly(el) {
  if (calm || !el) return; const a = el.getBoundingClientRect(), b = $('.bb').getBoundingClientRect(), d = document.createElement('i'); d.className = 'fly'; B.append(d);
  const x = a.left + a.width / 2 - 9, y = a.top + a.height / 2 - 9, X = b.left + b.width / 2 - 9, Y = b.top + b.height / 2 - 9;
  d.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${(x + X) / 2}px,${Math.min(y, Y) - 40 + (y - Y) * .25}px)`, offset: .5 }, { transform: `translate(${X}px,${Y}px) scale(.5)` }], { duration: 750, easing: 'cubic-bezier(.4,0,.3,1)' }).onfinish = () => d.remove();
}
const open = id => { const d = $('#' + id); d.showModal(); d.scrollTop = 0; };
document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (e.target.tagName == 'DIALOG') return e.target.close(); if (!t) return;
  const d = t.dataset;
  if (d.open) open(d.open);
  else if ('close' in d) t.closest('dialog').close();
  else if (d.add) { put(d.add); save(); fly(t); const o = t.dataset.t ||= t.textContent; t.textContent = 'أُضيفت'; t.classList.add('ok'); clearTimeout(t._t); t._t = setTimeout(() => { t.textContent = o; t.classList.remove('ok'); }, 1600); say(`أُضيفت ${LMD[d.add][0]} إلى الحقيبة`); }
  else if (d.set) { d.set.split(',').forEach(s => { const [i, n] = s.split(':'); put(i, +n); }); save(); open('bag'); }
  else if ('mjadd' in d) { $$('[data-mj]:checked').forEach(c => put(c.dataset.mj)); save(); open('bag'); }
  else if (t.hasAttribute('data-q+') || t.hasAttribute('data-q-')) { const up = t.hasAttribute('data-q+'), a = up ? 'data-q+' : 'data-q-', i = t.getAttribute(a); put(i, up ? 1 : -1); if (bag[i] < 1) delete bag[i]; save(); ($$('[data-bag] button').find(b => b.getAttribute(a) == i) || $('#bag [data-close]')).focus(); }
  else if ('top' in d) { e.preventDefault(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); if (setHour) setHour(0, 1); }
  else if (d.to && t.getAttribute('href')[0] == '#') { e.preventDefault(); $(t.getAttribute('href')).scrollIntoView(); history.replaceState(null, '', t.getAttribute('href')); }
});
addEventListener('storage', e => { if (e.key == KEY) { try { bag = JSON.parse(e.newValue) || {}; } catch {} draw(); } });
addEventListener('pageshow', e => { if (e.persisted) { try { bag = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {} draw(); } });
draw();

/* ---- the day in the header ---- */
const day = $('.day'), lift = [7, 2, 0, 2, 7];
function mark(h) { const k = HK.indexOf(h), a = $$('a', day); a.forEach((x, j) => x.classList.toggle('on', j == k)); if (k >= 0) $('.dot', day).style.transform = `translate(${a[k].offsetLeft + a[k].offsetWidth / 2}px,${lift[k]}px)`; }
const tint = h => { if (B.dataset.h != h) B.dataset.h = h; mark(h); };
if (B.classList.contains('all')) $('.dot', day).hidden = true; else mark(B.dataset.h);
document.fonts?.ready.then(() => { if (!$('.dot', day).hidden) mark(B.dataset.h); });

/* ---- the hero: a sun you can move ---- */
let setHour = null;
const hero = $('.hero');
if (hero) {
  const sun = $('.sun'), arc = $('.arc'), NM = ['الصباح', 'الظهر', 'العصر', 'المغرب', 'الليل']; let W, H, top, base, pos = 0, cur = -1, raf;
  const T = k => .09 + k * .205;                       // place of each hour on the path, right to left
  const at = t => { const x = W * (1 - t), u = 2 * t - 1; return [x, top + (base - top) * u * u]; };
  function size() {
    W = hero.clientWidth; H = hero.clientHeight; const m = innerWidth < 900; top = m ? 92 : H * .13; base = m ? H * .32 : H * .32;
    let d = ''; for (let k = 0; k <= 40; k++) { const [x, y] = at(k / 40); d += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
    $$('path', arc).forEach(p => p.setAttribute('d', d)); const q = $('.hp').getBoundingClientRect(), r = $('rect', arc); r.setAttribute('width', q.width); r.setAttribute('height', q.height); place(pos);
  }
  function place(p) { pos = p; const [x, y] = at(T(p)); sun.style.transform = `translate(${x}px,${y}px)`; show(Math.max(0, Math.min(4, Math.round(p)))); }
  function load(k) { $$(`.hero figure[data-hh=${HK[k]}] img`).forEach(i => { if (i.dataset.src) { i.srcset = i.dataset.srcset; i.src = i.dataset.src; delete i.dataset.src; } }); }
  function show(k) {
    if (k == cur) return; cur = k; load(k); $$('[data-hh]', hero).forEach(e => e.classList.toggle('on', e.dataset.hh == HK[k]));
    sun.setAttribute('aria-valuenow', k); sun.setAttribute('aria-valuetext', NM[k]); if (!B.classList.contains('dn')) tint(HK[k]);
  }
  function glide(to, ms = 700) { cancelAnimationFrame(raf); if (calm) return place(to); const a = pos, t0 = performance.now(); (function f(t) { const u = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - (1 - u) ** 3; place(a + (to - a) * e); if (u < 1) raf = requestAnimationFrame(f); })(t0); }
  setHour = (k, smooth) => smooth ? glide(k) : place(k);
  let on = false;
  const move = e => { const x = e.clientX - hero.getBoundingClientRect().left, t = 1 - x / W; place(Math.max(-.2, Math.min(4.2, (t - .09) / .205))); };
  sun.addEventListener('pointerdown', e => { on = true; cancelAnimationFrame(raf); sun.setPointerCapture(e.pointerId); for (let k = 0; k < 5; k++) load(k); });
  sun.addEventListener('pointermove', e => on && move(e));
  const end = () => { if (on) { on = false; glide(cur, 350); } }; sun.addEventListener('pointerup', end); sun.addEventListener('pointercancel', end);
  sun.addEventListener('keydown', e => { const s = { ArrowLeft: 1, ArrowUp: 1, ArrowRight: -1, ArrowDown: -1 }[e.key], k = e.key == 'Home' ? 0 : e.key == 'End' ? 4 : s ? Math.max(0, Math.min(4, cur + s)) : -1; if (k >= 0) { e.preventDefault(); glide(k, 450); } });
  addEventListener('resize', size);
  const h0 = Math.max(0, HK.indexOf(window.H0)); pos = h0; size();
  if (!calm && !location.hash && scrollY < 10) { const [x, y] = at(T(h0)); sun.animate([{ transform: `translate(${Math.min(W, x + W * .22)}px,${y + 150}px)`, opacity: 0 }, { transform: `translate(${x}px,${y}px)`, opacity: 1 }], { duration: 1300, easing: 'cubic-bezier(.2,.7,.2,1)' }); }
  addEventListener('load', () => setTimeout(() => { for (let k = 0; k < 5; k++) load(k); }, 900));
  // while reading down the page, the light follows the chapter in view
  const secs = $$('[data-sec]'); let tick;
  const scan = () => { tick = 0; const dn = scrollY > H * .55; B.classList.toggle('dn', dn); if (!dn) return tint(HK[cur]); let h = 'morning'; for (const s of secs) if (s.getBoundingClientRect().top < innerHeight * .5) h = s.dataset.sec; tint(h); };
  addEventListener('scroll', () => tick ||= requestAnimationFrame(scan), { passive: true }); scan();

  /* seats */
  const seg = $$('[data-seat]'), pick = k => { seg.forEach((b, j) => { b.setAttribute('aria-checked', j == k); b.tabIndex = j == k ? 0 : -1; }); $$('[data-so]').forEach((s, j) => s.hidden = j != k); };
  seg.forEach((b, k) => { b.onclick = () => pick(k); b.onkeydown = e => { const s = { ArrowLeft: 1, ArrowDown: 1, ArrowRight: -1, ArrowUp: -1 }[e.key]; if (s) { e.preventDefault(); const j = (k + s + 4) % 4; pick(j); seg[j].focus(); } }; });
  /* the majlis total */
  const mj = $$('[data-mj]'), sum = () => { const on = mj.filter(c => c.checked); $('[data-mt]').innerHTML = price(on.reduce((a, c) => a + +c.dataset.p, 0)); const b = $('[data-mjadd]'); b.disabled = !on.length; b.textContent = on.length == 5 ? 'أضف المجلس إلى الحقيبة' : on.length ? 'أضف المختار إلى الحقيبة' : 'اختر قطعة واحدة على الأقل'; };
  mj.forEach(c => c.onchange = sum); sum();
}

/* ---- lists ---- */
const grid = $('[data-grid]');
if (grid) {
  const all = $$('.pc', grid), q = $('[data-q]'), so = $('[data-sort]'); let f = '';
  const norm = s => s.replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
  const run = () => { const t = norm(q?.value.trim() || ''); let n = 0; all.forEach(p => { const ok = (!f || p.dataset.k == f) && (!t || norm($('h3', p).textContent).includes(t)); p.hidden = !ok; n += ok; }); const s = +(so?.value || 0); (s ? [...all].sort((a, b) => s * (a.dataset.p - b.dataset.p)) : all).forEach(p => grid.append(p)); grid.classList.toggle('fl', !!f); if ($('[data-none]')) $('[data-none]').hidden = n > 0; };
  $$('[data-f]').forEach(b => b.onclick = () => { f = b.dataset.f; $$('[data-f]').forEach(x => x.setAttribute('aria-pressed', x == b)); run(); });
  q?.addEventListener('input', run); so?.addEventListener('change', run); if (q?.value || so?.value) run();
}
})();
