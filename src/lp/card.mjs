/* The product card. One template, used by build.mjs when it writes the pages and by lp.js for the lists it draws in the browser.
   build.mjs copies this file into lp.js, so keep it free of imports.
   o: { id, pid, n: name, b: brand, p: price in halalas, g: [[picture, type]], t: [x, y, words] for the drawn note, s: small line, sw: colour circles, best, pre, few: choose a colour first, r: [stars, count] from real buyers }
   k: { R: way to the site's root, ic: icon by name, wa: text → WhatsApp link, sar: price, esc, sale: online ordering is on, place: [stars, count] of the showroom on Google } */
/* the drawn note: a curved line leaves the piece and ends in an arrow at the words. It is an inked shape, so its width varies as a pen's does */
export const ink = ([x, y, a, b], i = 0, B = 1.9) => {
  const ex = a + (x - a) * .1, ey = b - 5, dx = ex - x, dy = ey - y, d = Math.hypot(dx, dy) || 1; let nx = -dy / d, ny = dx / d;
  if (nx * ((x + ex) / 2 - 50) < 0) { nx = -nx; ny = -ny; }
  const h = Math.min(d * .3, 9), c1 = [x + dx * .2 + nx * h * 1.15, y + dy * .2 + ny * h * 1.15], c2 = [x + dx * .72 + nx * h * .75, y + dy * .72 + ny * h * .75];
  const on = (t, k) => { const u = 1 - t; return u ** 3 * [x, y][k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t ** 3 * [ex, ey][k]; }, at = t => [on(t, 0) + Math.sin(t * 9 + i * 2) * .12, on(t, 1) + Math.cos(t * 7 + i) * .12];
  const L = [], M = [], N = 14;
  for (let q = 0; q <= N; q++) {
    const t = q / N, [px, py] = at(t), [qx, qy] = at(Math.min(1, t + .02)), [ox, oy] = at(Math.max(0, t - .02)), g = Math.hypot(qx - ox, qy - oy) || 1;
    const w = B * (.14 + .2 * Math.sin(Math.PI * Math.min(.97, t * .9 + .05)) ** .8 + .04 * Math.sin(t * 11 + i)), sx = (qy - oy) / g * w, sy = (qx - ox) / g * w;
    L.push([px - sx, py + sy]); M.unshift([px + sx, py - sy]);
  }
  const e = at(1), p = at(.9), an = Math.atan2(e[1] - p[1], e[0] - p[0]), xy = v => v.map(n => +n.toFixed(1)).join(' ');
  const barb = (s, l) => { const z = an + Math.PI + s, k = Math.sign(s) * .4, n = [Math.cos(z + 1.57), Math.sin(z + 1.57)], T = [e[0] + Math.cos(z) * l, e[1] + Math.sin(z) * l], m = [(e[0] + T[0]) / 2 + n[0] * k, (e[1] + T[1]) / 2 + n[1] * k], w = .28 * B; return `M${xy([e[0] + n[0] * w, e[1] + n[1] * w])}Q${xy([m[0] + n[0] * w, m[1] + n[1] * w])} ${xy(T)}Q${xy([m[0] - n[0] * w, m[1] - n[1] * w])} ${xy([e[0] - n[0] * w, e[1] - n[1] * w])}Z`; };
  return `<path d="M${[...L, ...M].map(xy).join('L')}Z${barb(.52, 2.9 * B ** .7)}${barb(-.44, 2.5 * B ** .7)}"/>`;
};
export const note = t => { if (!t) return ''; const x = 8 + t[0] * .84, y = 4 + t[1] * .84, a = Math.min(64, Math.max(36, x < 50 ? x + 16 : x - 16)); return `<span class="nt1" aria-hidden="true"><svg viewBox="0 0 100 116">${ink([x, y, a, 104])}</svg><b style="left:${a.toFixed(1)}%">${t[2]}</b></span>`; };
/* until buyers rate a piece, the card shows what visitors gave the showroom on Google, and says so */
export const rating = (r, k) => (r ? `<span class="rt">${k.ic('star')}<bdi>${r[0].toFixed(1)}</bdi><small>(${r[1]})</small></span>` : `<span class="rt" title="تقييم المعرض على Google من ${k.place[1]} زائرًا">${k.ic('star')}<bdi>${k.place[0]}</bdi><small>المعرض<s> على <bdi>Google</bdi></s></small></span>`);
export const cardOf = (o, k, x = '') => {
  const h = `${k.R}p/${o.pid || o.id}/`, g = o.g.length > 1 ? o.g.slice(0, 4) : [o.g[0], [o.g[0][0], 'z']], alt = g[1], n = k.esc(o.n), im = q => `<img src="${k.R}files/${q}.webp" alt="" width="640" height="640" decoding="async" loading="lazy">`;
  return `<li class="card"${x}><div class="pic"><a class="rl-s" href="${h}" tabindex="-1" aria-hidden="true">${g.map(([q, t], i) => `<span class="f-${t}">${im(q)}${i || t === 'p' ? '' : note(o.t)}</span>`).join('')}</a><span class="alt f-${alt[1]}" aria-hidden="true">${im(alt[0])}</span><button type="button" class="arw nx" data-step="1" tabindex="-1" aria-hidden="true">${k.ic('prev')}</button><button type="button" class="arw pv" data-step="-1" tabindex="-1" aria-hidden="true" disabled>${k.ic('prev')}</button><span class="dots" aria-hidden="true">${g.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span></div>
${o.best ? `<span class="bdg"><svg viewBox="0 0 80 80" aria-hidden="true"><use href="${k.R}files/s.svg#laurel"/></svg><b>الأكثر<br>مبيعًا</b></span>` : o.pre ? '<span class="bdg pre">طلب مسبق</span>' : ''}<a class="wac" data-order="${o.id}" href="${k.wa(`السلام عليكم، أرغب في طلب ${o.n} (رقم ${o.id}).`)}" target="_blank" rel="noopener" aria-label="اطلب ${n} عبر واتساب">${k.ic('wa')}</a>
<div class="cb"><p class="br"><bdi lang="en">${k.esc(o.b)}</bdi>${rating(o.r, k)}</p><div class="ch"><h3><a href="${h}">${n}</a></h3><i class="go" aria-hidden="true">${k.ic('prev')}</i></div><p class="sp"><span>${o.s || ''}</span>${o.sw ? `<span class="sw">${o.sw.map(c => `<i style="background:${c}"></i>`).join('')}</span>` : ''}</p>
<div class="cf"><p class="pr">${k.sar(o.p)}${o.u ? ' للمتر المربع' : ''}</p><p class="tb4">${o.u ? 'يُطبع بالمقاس الذي تطلبه' : o.pre ? 'تصل خلال 4 إلى 7 أشهر' : k.sale ? `أو 4 × <b>${k.num(Math.round(o.p / 4))}</b><s> مع</s> <svg class="tby" viewBox="${k.tabby}" role="img" aria-label="تابي"><use href="${k.R}files/s.svg#tabby"/></svg>` : 'السعر شامل الضريبة'}</p>
<div class="cb-b">${o.pre || o.few ? `<a class="ad" href="${h}">${o.pre ? 'اطلبها مسبقًا' : o.sw && o.sw.length > 1 ? 'اختر اللون' : 'اختر النوع'}</a>` : `<button type="button" class="ad" data-add="${o.id}" aria-label="أضف ${n} إلى السلة">${k.ic('bag')}<span>أضف للسلة</span></button>${k.sale ? `<button type="button" class="qk" data-now="${o.id}" aria-label="اشترِ ${n} الآن">${k.ic('bolt')}<span>شراء سريع</span></button>` : ''}`}</div></div></div></li>`;
};
