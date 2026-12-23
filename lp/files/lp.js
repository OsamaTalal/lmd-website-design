{
const $$ = (s, r = document) => [...r.querySelectorAll(s)], code = document.body.dataset.code, PIXEL = '476834850964780';

/* the ad's name travels in the WhatsApp message, because WhatsApp itself does not say which ad a chat came from.
   Put it in the ad's link as utm_content (or utm_campaign): ?utm_content=sofa1 → «رمز الصفحة: OUT-sofa1» */
const q = new URLSearchParams(location.search), ad = (q.get('utm_content') || q.get('utm_campaign') || '').replace(/[^\w-]/g, '').slice(0, 24);
const ref = ad ? `${code}-${ad}` : code;
if (ad) for (const a of $$('a[data-wa]')) { const u = new URL(a.href); u.searchParams.set('text', u.searchParams.get('text').replace(/رمز الصفحة: .*$/, `رمز الصفحة: ${ref}`)); a.href = u.href.replace(/\+/g, '%20'); }

/* Meta events run on the store's own domain only, with the pixel the store already uses. GTM gets the same event when it is on the page */
if (/(^|\.)lamaisondoree\.com$/.test(location.hostname) && PIXEL && !window.fbq) {
  const n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
  window._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
  const s = document.createElement('script'); s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js'; document.head.append(s);
  fbq('init', PIXEL); fbq('track', 'PageView');
}
const track = (at, ids, value) => {
  const d = ids ? { content_type: 'product', content_ids: ids.split(','), value: +value, currency: 'SAR' } : {};
  window.fbq?.('track', 'Contact', { ...d, content_name: ref, content_category: at });
  (window.dataLayer ||= []).push({ event: 'whatsapp_click', page_ref: ref, place: at, ...d });
};
const said = a => new URL(a.href).searchParams.get('text').replace(/\n?رمز الصفحة: .*$/, '');

/* the order buttons open a short form first, and the form opens WhatsApp with the message filled in. Without script, or with a new-tab click, they go straight to WhatsApp */
const ask = document.getElementById('ask'), sf = ask.querySelector('form'), title = sf.querySelector('h2'), first = title.textContent, it = ask.querySelector('.it'), pv = ask.querySelector('.pv p');
let from = null;
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-wa]'); if (!a) return;
  if (!a.matches('[data-ask]') || !ask.showModal || e.ctrlKey || e.metaKey || e.shiftKey) return track(a.dataset.wa, a.dataset.ids, a.dataset.value);
  e.preventDefault(); from = a;
  const d = a.dataset, one = !!d.ids, pic = one && (a.closest('.card, .lkp').querySelector('img'));
  title.textContent = one ? 'أكمل طلبك' : first;
  it.hidden = !d.what; if (d.what) { it.querySelector('b').textContent = d.what; it.querySelector('span').textContent = one ? (a.closest('.card, .lkp').querySelector('.pr, figcaption b')?.textContent || '') : ''; const m = it.querySelector('img'); m.hidden = !pic; if (pic) m.src = pic.currentSrc || pic.src; }
  /* a chosen piece needs only the name and the city; a chosen room does not ask for the room again */
  for (const x of $$('[data-l]', sf)) { const b = x.closest('.fd') || x; b.hidden = (one && !/^s-(name|city)$/.test(x.id)) || (!!d.what && x.matches('fieldset') && document.body.dataset.code !== 'BEST'); }
  show(); ask.showModal(); (window.dataLayer ||= []).push({ event: 'form_open', page_ref: ref, place: d.wa });
});
ask.querySelector('.x').addEventListener('click', () => ask.close());
ask.addEventListener('click', e => { if (e.target === ask) ask.close(); });

/* the form writes the message; nothing is sent or kept here */
const wa = document.querySelector('a[data-wa]').href.split('?')[0];
const check = i => { const e = document.getElementById(i.id + '-e'), bad = !i.value.trim(); e.textContent = bad ? i.dataset.need : ''; e.hidden = !bad; i.setAttribute('aria-invalid', bad); return !bad; };
const write = f => { const lines = $$('[data-l]', f).filter(x => !(x.closest('.fd') || x).hidden).map(x => { const v = x.matches('fieldset') ? x.querySelector(':checked')?.value : x.value.trim(); return v && `${x.dataset.l.replace(/؟$/, '')}: ${v}`; }).filter(Boolean);
  return [f === sf ? said(from) : f.dataset.say, ...lines, `رمز الصفحة: ${ref}`].join('\n'); };
function show() { pv.textContent = write(sf); }
sf.addEventListener('input', show);
for (const f of $$('form')) {
  for (const i of $$('[data-need]', f)) { i.addEventListener('blur', () => i.value && check(i)); i.addEventListener('input', () => i.getAttribute('aria-invalid') === 'true' && check(i)); }
  f.addEventListener('submit', e => {
    e.preventDefault();
    const bad = $$('[data-need]', f).filter(i => !check(i)); if (bad.length) return bad[0].focus();
    const a = document.createElement('a'), b = f === sf ? from : null;
    track(b ? b.dataset.wa : 'form-' + f.dataset.form, b?.dataset.ids, b?.dataset.value);
    a.href = `${wa}?text=${encodeURIComponent(write(f))}`; f.append(a); a.click(); a.remove();
  });
}

/* the bar at the bottom of the phone shows once the opening button is out of sight, and hides beside the last form */
const bar = document.getElementById('bar'), seen = new Map(), hide = [document.querySelector('.hero .btn.big'), ...$$('main form')];
const vis = new IntersectionObserver(l => { for (const x of l) seen.set(x.target, x.isIntersecting); bar.classList.toggle('on', scrollY > 200 && ![...seen.values()].some(Boolean)); });
hide.forEach(x => vis.observe(x));

/* a short rise while scrolling, the rating counts up once, and the line of the steps fills */
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const up = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) { x.target.classList.remove('wait'); up.unobserve(x.target); } }, { rootMargin: '0px 0px -6% 0px' });
  for (const x of $$('.rise')) if (x.getBoundingClientRect().top > innerHeight) { x.classList.add('wait'); up.observe(x); }
  const n = document.querySelector('[data-n]'), to = +n.dataset.n;
  const count = new IntersectionObserver(l => { if (!l[0].isIntersecting) return; count.disconnect(); const t0 = performance.now(), go = t => { const p = Math.min(1, (t - t0) / 1100); n.textContent = (to * (1 - (1 - p) ** 3)).toFixed(1); p < 1 && requestAnimationFrame(go); }; requestAnimationFrame(go); });
  count.observe(n);
}
const ol = document.querySelector('.steps ol'), li = $$('li', ol); let wait;
const fill = () => { wait = 0; const r = ol.getBoundingClientRect(), y = innerHeight * .62 - r.top; ol.style.setProperty('--p', Math.max(0, Math.min(1, y / r.height))); for (const x of li) x.classList.toggle('on', x.offsetTop + 30 < y); };
addEventListener('scroll', () => { wait ||= requestAnimationFrame(fill); }, { passive: true }); fill();
}
