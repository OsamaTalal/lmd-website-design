/* Product page: "will it fit" drawing and the reviews block. */
(() => {
'use strict';
const { t, AR, LIVE, DEMO, C, P, $, $$, num, esc, track, api, digits, RATE, stars, rates, toast, open, waUrl } = window.LMD;
const id = document.body.dataset.product;

/* ---------- does it fit ---------- */
const box = $('#fit');
if (box) {
  const w = +box.dataset.w, d = +box.dataset.d, fw = $('[name=fw]', box), fd = $('[name=fd]', box), out = $('.fit-d', box), say = $('.fit-v', box), wa = $('[data-fit-wa]', box);
  const cm = n => `${Math.round(n)} ${t('سم', 'cm')}`;
  const draw = () => {
    const W = +digits(fw.value).slice(0, 4), H = +digits(fd.value).slice(0, 4);
    if (W < 50 || H < 50) { say.className = 'fit-v'; say.textContent = t('اكتب المقاس بالسنتيمتر، مثل 400.', 'Enter the size in centimetres, such as 400.'); return; }
    const side = (W - w) / 2, front = H - d, bad = side < 0 || front < 0, tight = !bad && front < 75;
    const vw = Math.max(W, w), vh = Math.max(H, d), k = Math.min(340 / vw, 250 / vh), x = (400 - vw * k) / 2, y = 24, px = x + (vw - w) / 2 * k, rw = W * k, rx = x + (vw - W) / 2 * k;
    out.innerHTML = `<svg viewBox="0 0 400 ${(vh * k + 58).toFixed(0)}"><rect x="${rx}" y="${y}" width="${rw}" height="${H * k}" fill="#fff" stroke="#b9ad9c"/><path d="M${rx} ${y}h${rw}" stroke="#5d4a2f" stroke-width="4"/><rect class="${bad ? 'no' : ''}" x="${px}" y="${y + 3}" width="${w * k}" height="${d * k}" rx="4"/>`
      + `<g font-size="13" text-anchor="middle" fill="#5d4a2f" direction="${AR ? 'rtl' : 'ltr'}"><text x="200" y="${y + d * k / 2 + 8}">${cm(w)} × ${cm(d)}</text>${!bad && side * k > 44 ? `<text x="${rx + side * k / 2}" y="${y + d * k / 2 + 8}">${cm(side)}</text><text x="${rx + rw - side * k / 2}" y="${y + d * k / 2 + 8}">${cm(side)}</text>` : ''}${!bad && front * k > 22 ? `<text x="200" y="${y + d * k + front * k / 2 + 8}">${t('المسافة أمامها', 'Space in front')} ${cm(front)}</text>` : ''}<text x="200" y="${y + vh * k + 22}">${t('عرض المكان', 'Width')} ${cm(W)}</text></g></svg>`;
    say.className = `fit-v ${bad ? 'bad' : tight ? 'mid' : 'good'}`;
    say.textContent = side < 0 ? t(`القطعة أعرض من المكان بـ ${cm(-side * 2)}. اسألنا عن مقاس أصغر.`, `The piece is ${cm(-side * 2)} wider than the space. Ask us about a smaller size.`)
      : front < 0 ? t(`القطعة أعمق من المكان بـ ${cm(-front)}. اسألنا عن مقاس أصغر.`, `The piece is ${cm(-front)} deeper than the space. Ask us about a smaller size.`)
        : tight ? t(`تدخل في المكان، لكن الممر أمامها ${cm(front)} فقط. نقترح 75 سم أو أكثر للحركة.`, `It fits, but leaves only ${cm(front)} in front. We suggest 75 cm or more to move around.`)
          : t(`مناسبة. يبقى ${cm(side)} على كل جانب، و${cm(front)} أمامها للحركة.`, `It fits. You keep ${cm(side)} on each side and ${cm(front)} in front.`);
    wa.href = waUrl(`السلام عليكم، أرغب في التأكد من مقاس ${P[id].n} (كود ${P[id].k}) في مساحتي: العرض ${W} سم، والعمق ${H} سم.`);
  };
  let used; [fw, fd].forEach(i => i.addEventListener('input', () => { draw(); if (!used) { used = 1; track('fit_check', [], { value: 0, item_id: id }); } })); draw();
}

/* ---------- reviews ---------- */
const sec = $('#reviews'), f = $('#rv-f'); let shown = 4;
const date = s => { const x = new Date(String(s).replace(' ', 'T')); return isNaN(x) ? '' : new Intl.DateTimeFormat(AR ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { month: 'long', year: 'numeric' }).format(x); };
function paint(list) {
  if (!list.length) return;
  const n = list.length, avg = list.reduce((s, r) => s + r.stars, 0) / n;
  $('.rv-b', sec).innerHTML = `<div class="rv-l"><div class="rv-t"><strong>${avg.toFixed(1)}</strong>${stars(avg)}<span>${t(`عدد المقيّمين: ${num(n)}`, `${num(n)} ${n === 1 ? 'review' : 'reviews'}`)}</span></div><ul>${[5, 4, 3, 2, 1].map(k => { const m = list.filter(r => r.stars === k).length; return `<li><span>${k} ★</span><i style="--w:${m / n * 100}%"></i><b>${m}</b></li>`; }).join('')}</ul><button class="btn btn-line" data-open="rv">${t('اكتب تقييمك', 'Write a review')}</button></div>
<div class="rv-g">${list.slice(0, shown).map(r => `<article>${stars(r.stars)}<p>${esc(r.text)}</p><footer><b>${esc(r.name)}</b>${r.verified ? `<span class="ver">${t('مشترٍ موثّق', 'Verified buyer')}</span>` : ''}<time>${date(r.date)}</time></footer></article>`).join('')}${n > shown ? `<button class="tl" id="rv-m">${t('عرض المزيد', 'Show more')}</button>` : ''}</div>`;
  const m = $('#rv-m'); if (m) m.onclick = () => { shown += 6; paint(list); };
}
const fromCfg = C.reviews.filter(r => r.id === id).map(r => ({ stars: r.stars, name: r.name, text: AR ? r.ar : r.en, verified: r.verified, date: r.date }));
if (LIVE) api(`reviews&id=${encodeURIComponent(id)}`).then(r => {
  paint(r.reviews);
  if (r.reviews.length) { const a = r.reviews.reduce((s, x) => s + x.stars, 0) / r.reviews.length, s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: AR ? P[id].n : P[id].e, sku: P[id].k || id, aggregateRating: { '@type': 'AggregateRating', ratingValue: a.toFixed(1), reviewCount: r.reviews.length } }); document.head.append(s); }
}).catch(() => {});
else if (DEMO) {                              /* placeholder words on purpose: nobody can mistake them for a customer */
  const [a, n] = RATE[id], full = Math.round((a - 4) * n);
  paint([...Array(n)].map((_, i) => ({ stars: i % 2 === 0 && i / 2 < n - full ? 4 : 5, name: t(`مثال ${i + 1}`, `Example ${i + 1}`), text: t('هنا يظهر رأي العميل كما كتبه، عن الراحة والخامة والمقاس والتوصيل.', 'The customer’s own words appear here: comfort, material, size and delivery.'), verified: i % 3 !== 2, date: '2026-12-01' })));
  const real = $$('.rv-t strong', sec)[0]; if (real) RATE[id][0] = +real.textContent; rates();
} else paint(fromCfg);

f.addEventListener('submit', e => {
  e.preventDefault(); const v = f.elements, st = f.querySelector('[name=stars]:checked'), se = $('[data-se]', f), ph = digits(v.phone.value); let ok = true;
  se.textContent = st ? '' : t('اختر عدد النجوم', 'Choose a number of stars'); if (!st) ok = false;
  [[v.name, v.name.value.trim().length > 1, t('اكتب اسمك', 'Enter your name')], [v.text, v.text.value.trim().length > 9, t('اكتب جملة عن تجربتك', 'Write a sentence about your experience')]].forEach(([el, good, m]) => { const l = el.closest('.f'); l.classList.toggle('bad', !good); $('.err', l).textContent = good ? '' : m; if (!good && ok) { ok = false; el.focus(); } });
  if (!ok) return;
  const done = m => { $('#rv').close(); f.reset(); toast(m); };
  if (!LIVE) return done(t('نسخة معاينة: لم يُرسل التقييم. على المتجر يصل للمراجعة ثم يُنشر.', 'Preview version: nothing was sent. On the store it goes to review, then appears.'));
  const b = $('.btn', f); b.disabled = true;
  api('review', { id, stars: +st.value, name: v.name.value.trim(), text: v.text.value.trim(), order: v.order.value, phone: ph }).then(() => { track('review', [], { value: 0, rating: +st.value }); done(t('شكرًا لك. ننشر تقييمك بعد مراجعته.', 'Thank you. Your review will appear once it is checked.')); }).catch(x => { se.textContent = (x && (AR ? x.message_ar : x.message_en)) || t('لم يصل التقييم. حاول مرة أخرى.', 'The review did not go through. Please try again.'); }).finally(() => { b.disabled = false; });
});
if (location.hash === '#write') open('rv');
})();
