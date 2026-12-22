/* Shared by the three design previews: catalogue helpers and the site's own cart. */
(() => {
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const num = n => Number(n).toLocaleString('en-US'), sar = n => `${num(n)} ر.س`;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const src = id => `../img/${id}.webp`, page = id => `../../p/${D[id].s}/`;
const wa = t => `https://wa.me/966533301664?text=${encodeURIComponent(t)}`;
const waFor = id => wa(`السلام عليكم، أرغب في طلب ${D[id].n}`);
const cart = () => { try { return JSON.parse(localStorage.getItem('lmd_cart')) || []; } catch { return []; } };
const count = () => { const n = cart().reduce((s, l) => s + l.q, 0); $$('[data-n]').forEach(e => { e.textContent = n || ''; e.hidden = !n; }); };
let tm;
const toast = t => {
  let e = $('.tst');
  if (!e) { e = document.createElement('div'); e.className = 'tst'; e.setAttribute('role', 'status'); document.body.append(e); }
  e.textContent = t; requestAnimationFrame(() => e.classList.add('on')); clearTimeout(tm); tm = setTimeout(() => e.classList.remove('on'), 2200);
};
const add = ids => {
  const l = cart();
  ids.forEach(id => { const x = l.find(i => i.id === id); if (x) x.q++; else l.push({ id, q: 1 }); });
  try { localStorage.setItem('lmd_cart', JSON.stringify(l)); } catch { /* private mode */ }
  count(); toast(ids.length > 1 ? 'أُضيفت القطع إلى السلة' : 'أُضيفت إلى السلة');
};
document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) add(b.dataset.add.split(',')); });
const pv = +document.documentElement.dataset.d;
document.body.insertAdjacentHTML('afterbegin', `<nav class="pv" aria-label="اتجاهات التصميم">${['المسرح', 'البيت ليلًا', 'ألوان المخمل'].map((n, i) => `<a href="../${i + 1}/"${i + 1 === pv ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`);
fetch('../logo.svg').then(r => r.text()).then(t => $$('[data-logo]').forEach(e => { e.innerHTML = t; }));
count();
/* one scroll loop per page: fn gets the 0..1 progress of a tall element through the screen */
const watch = [];
const tick = () => watch.forEach(([el, fn]) => { const r = el.getBoundingClientRect(); if (r.bottom > -200 && r.top < innerHeight + 200) fn(Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight))), r); });
let q = 0;
const ask = () => { if (!q) q = requestAnimationFrame(() => { q = 0; tick(); }); };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
window.X = { $, $$, num, sar, calm, src, page, wa, waFor, add, toast, pin: (el, fn) => { watch.push([el, fn]); ask(); } };
})();
