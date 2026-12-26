{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], { ads, pc, wa, icon } = window.AD, R = window.R;
const num = h => (h / 100).toLocaleString('en-US', { minimumFractionDigits: h % 100 ? 2 : 0, maximumFractionDigits: 2 }), sar = h => `<span class="sar"><bdi>${num(h)}</bdi> ر.س</span>`, lat = t => t.replace(/[A-Z][\w&]*(?: [A-Z][\w&]*)*/g, m => `<bdi lang="en">${m}</bdi>`);
/* every message ends with the page's code and the ad's name (?utm_content=reel2), so the team knows where it came from */
const from = new URLSearchParams(location.search).get('utm_content')?.replace(/[^\w-]/g, '').slice(0, 30), tail = c => `\nرمز الصفحة: ${c}${from ? `-${from}` : ''}`, link = t => `https://wa.me/${wa}?text=${encodeURIComponent(t)}`;

/* a piece seen from above, at its size in cm, back to the top; then turned the way it faces */
const box = (x, y, w, h, r, f, s) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="2"/>`;
const piece = ([id, x, y, turn]) => { const p = pc[id], [a, b] = p.c, { w, d } = p; let g;
  if (p.t === 'round') g = `<circle cx="${w / 2}" cy="${d / 2}" r="${w / 2 - 1}" fill="${a}" stroke="${b}" stroke-width="4"/><circle cx="${w / 2}" cy="${d / 2}" r="${w / 2 - 9}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>`;
  else if (p.t === 'table') g = box(1, 1, w - 2, d - 2, 5, a, b).replace('width="2"', 'width="5"') + `<path d="M${w * .18} ${d * .7}L${w * .42} ${d * .2}M${w * .3} ${d * .78}L${w * .56} ${d * .22}" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>`;
  else { const n = p.n || 1, arm = 9, back = 20, in_ = (w - 2 * arm) / n; g = box(1, 1, w - 2, d - 2, 9, b, b) + Array.from({ length: n }, (_, i) => box(arm + i * in_ + 1, back, in_ - 2, d - back - 4, 7, a, 'rgba(60,45,25,.22)') + box(arm + i * in_ + 4, 5, in_ - 8, back - 1, 7, a, 'rgba(60,45,25,.22)')).join('') + (id === '92' ? [0, 1, 2].map(i => box(arm + i * in_ + in_ / 2 - 21, 13, 42, 17, 6, '#22386a', '#172a52')).join('') : ''); }
  const q = turn % 180 ? [d, w] : [w, d];
  return `<g transform="translate(${x + q[0] / 2} ${y + q[1] / 2}) rotate(${turn}) translate(${-w / 2} ${-d / 2})"><g filter="url(#sd)">${g}</g></g>`; };
const span = l => { let w = 0, h = 0; for (const [id, x, y, t] of l) { const p = pc[id], q = t % 180 ? [p.d, p.w] : [p.w, p.d]; w = Math.max(w, x + q[0]); h = Math.max(h, y + q[1]); } return [w, h]; };
const plant = (x, y, r) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#e9dcc6" stroke="#cdb995" stroke-width="2"/>${Array.from({ length: 9 }, (_, i) => `<ellipse cx="${r * .75}" rx="${r * .72}" ry="${r * .2}" fill="${i % 2 ? '#6f8055' : '#8a9a6b'}" transform="rotate(${i * 40})"/>`).join('')}</g>`;
const plan = (svg, P, L, S, set) => {
  const W = L * 100, H = S * 100, u = Math.max(W / 560, H / 400), m = 46 * u, V = [-m, -m, W + 2 * m, H + 1.95 * m], id = P.floor;
  let g = ''; if (set) { const l = fits(set, W, H), [w, h] = span(l), x = (W - w) / 2, y = Math.min(Math.max(22, (H - h) * .3), 70);
    g = `<g transform="translate(${x} ${y})"><rect x="-24" y="${h > 130 ? 42 : -16}" width="${w + 48}" height="${h > 130 ? h - 42 + 24 : h + 32}" rx="4" fill="${id === 'wood' ? '#efe4d2' : '#f7f1e6'}" stroke="${id === 'wood' ? '#b99a6d' : '#41557f'}" stroke-width="3"/>${l.map(piece).join('')}</g>`;
    const r = Math.min(30, 12 + W / 40); if ((W - w) / 2 > r * 2.6) g += plant(r * 1.5, r * 1.5, r) + (W > 550 ? plant(W - r * 1.5, r * 1.5, r) : ''); if (H - h - y > 150 && W > 500) g += plant(W - r * 1.5, H - r * 1.5, r); }
  svg.setAttribute('viewBox', V.map(n => n.toFixed(1)).join(' '));
  const t = (x, y, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="${-34 * u}" y="${-13 * u}" width="${68 * u}" height="${26 * u}" rx="${13 * u}" fill="#12284c"/><text text-anchor="middle" dominant-baseline="central" font-size="${14 * u}" fill="#fff" font-weight="600">${s} م</text></g>`;
  svg.innerHTML = `<defs><filter id="sd" x="-20%" y="-20%" width="150%" height="150%"><feDropShadow dx="3" dy="5" stdDeviation="4" flood-color="#4a3414" flood-opacity=".28"/></filter><pattern id="stone" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="#e8dcc6"/><path d="M0 0H120M0 60H120M40 0V60M100 60V120" stroke="#d8c8ac" stroke-width="2" fill="none"/></pattern><pattern id="wood" width="160" height="40" patternUnits="userSpaceOnUse"><rect width="160" height="40" fill="#d9bd95"/><path d="M0 0H160M0 20H160M50 0V20M120 20V40" stroke="#c8a87b" stroke-width="1.500" fill="none"/></pattern></defs>
<rect x="${-9 * u}" y="${-9 * u}" width="${W + 18 * u}" height="${H + 18 * u}" rx="${3 * u}" fill="#fffdf9"/><rect width="${W}" height="${H}" fill="url(#${id})"/>${g}${t(W / 2, H + 9 * u + 14 * u, L)}${t(-9 * u - 14 * u, H / 2, S, -90)}`; };
const fits = (s, W, H) => W >= s.need[0] && H >= s.need[1] ? s.draw[0] : s.alt && W >= s.alt[0] && H >= s.alt[1] ? s.draw[1] : null;

const bubble = t => `<div class="msg"><small>رسالتك إلى الفريق</small><p>${t.replace(/[&<>]/g, c => `&#${c.charCodeAt(0)};`).split('\n').map(x => `<span dir="auto">${x}</span>`).join('')}</p></div>`;
const send = (box, t) => { const h = link(t); for (const a of $$('[data-send]', box)) a.href = h; };
const waBtn = l => `<a class="btn wa big" data-send target="_blank" rel="noopener"><svg class="i" viewBox="0 0 256 256" aria-hidden="true">${icon}</svg><span>${l}</span></a>`;
const val = (box, n) => +$(`input[name$="-${n}"]:checked`, box).value;

for (const main of $$('.ad')) { const A = ads[main.dataset.ad];
  /* the ad's name joins the plain WhatsApp links too */
  if (from) for (const a of $$('[data-wa]', main)) a.href += `-${from}`;
  if (A.plan) { const P = A.plan, svg = $('.draw svg', main), l = $('[data-r=l]', main), s = $('[data-r=s]', main), res = $('.res', main);
    const run = () => { const a = +l.value, b = +s.value, L = Math.max(a, b), S = Math.min(a, b), who = P.who[val(main, 'who')], cash = P.money[val(main, 'money')];
      $('output', l.parentNode).innerHTML = `<bdi>${a}</bdi> م`; $('output', s.parentNode).innerHTML = `<bdi>${b}</bdi> م`;
      for (const q of $$('[data-q]', main)) q.setAttribute('aria-pressed', q.dataset.q === `${a},${b}`);
      for (const r of [l, s]) r.style.setProperty('--p', `${(r.value - r.min) / (r.max - r.min) * 100}%`);
      const room = P.sets.filter(x => fits(x, L * 100, S * 100)), can = room.filter(x => !cash[1] || x.total <= cash[1]), set = can.find(x => x.seats >= who[1]) || can.at(-1);
      plan(svg, P, L, S, set);
      const why = !set ? '' : set.seats >= who[1] ? 'تناسب المساحة وعدد الأشخاص' : can.length < room.length ? 'الأقرب ضمن ميزانيتك' : 'أكبر جلسة تتسع لها المساحة';
      const t = [P.say, `${P.place}: ${a} × ${b} م`, `عدد الأشخاص: ${who[0]}`, `الميزانية: ${cash[0]}${cash[1] ? ' ريال' : ''}`, set && `الاقتراح الذي شاهدته: ${set.n}، ${num(set.total)} ر.س`].filter(Boolean).join('\n') + tail(A.code);
      res.innerHTML = set ? `<figure${set.im ? '' : ' class="cN"'}>${set.im ? `<img src="${R}${set.im}" alt="">` : set.cuts.map(c => `<img src="${R}${c}" alt="">`).join('')}</figure><div class="what"><span class="why">${why}</span><h3>${lat(set.n)}</h3><p>${lat(set.list.join('، '))}</p><p class="tot">${sar(set.total)}</p>${set.note ? `<small>${lat(set.note)}</small>` : ''}</div><div class="out">${bubble(t)}${waBtn('أرسلها على واتساب')}</div>`
        : `<div class="what"><h3>${room.length ? 'الجلسات الجاهزة أعلى من هذه الميزانية' : 'المساحة أصغر من الجلسات الجاهزة'}</h3><p>أرسلها كما هي، ونقترح لك قطعة أو قطعتين تناسبها.</p></div><div class="out">${bubble(t)}${waBtn('أرسلها على واتساب')}</div>`;
      send(main, t); };
    main.addEventListener('input', run); main.addEventListener('click', e => { const q = e.target.closest('[data-q]'); if (q) { [l.value, s.value] = q.dataset.q.split(','); run(); } }); run(); }
  if (A.nose) { const N = A.nose, draw = $('.draw', main), res = $('.res', main);
    const run = () => { const w = N.where[val(main, 'where')], k = N.kind[val(main, 'kind')], [id, im, n, notes, size, p] = N.pick[w[1] + k[1]], t = [N.say, `المكان: ${w[0]}`, `الطابع: ${k[0]}`, `الاقتراح الذي شاهدته: ${n}${size ? `، ${size}` : ''} (رقم ${id})، ${num(p)} ر.س`].join('\n') + tail(A.code);
      draw.style.background = k[2]; draw.innerHTML = `<img src="${R}${im}" alt="${n}">${notes.map((x, i) => `<b class="hand h${i}">${x}</b>`).join('')}`;
      res.innerHTML = `<div class="what"><h3>${n}</h3><p>${[size, notes.join('، ')].filter(Boolean).join('، ') || 'شمعة بغطاء زجاجي في علبتها'}</p><p class="tot">${sar(p)}</p></div>${bubble(t)}${waBtn('أرسلها على واتساب')}`; send(main, t); };
    main.addEventListener('input', run); run(); }
}
/* films play when seen; the phone's bar shows after the opening */
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const io = new IntersectionObserver(l => { for (const x of l) x.isIntersecting && !calm ? x.target.play().catch(() => {}) : x.target.pause(); }, { threshold: .4 }); for (const v of $$('video')) { if (calm) v.controls = true; io.observe(v); }
const up = new IntersectionObserver(l => { for (const x of l) $('.dock', x.target.closest('.ad')).classList.toggle('on', !x.isIntersecting); }, { rootMargin: '0px 0px 20000px' }); for (const h of $$('.hero .bt')) up.observe(h);
/* the preview shows one page at a time */
const tabs = $$('.pv a'); if (tabs.length) { const show = () => { const h = location.hash.slice(1), k = ads[h] ? h : ads[h.split('-')[0]] ? h.split('-')[0] : 'outdoor'; for (const m of $$('.ad')) m.hidden = m.id !== k; for (const t of tabs) t.hash === `#${k}` ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current'); if (h === k || !h) scrollTo({ top: 0, behavior: 'instant' }); else document.getElementById(h)?.scrollIntoView(); }; addEventListener('hashchange', show); show(); }
}
