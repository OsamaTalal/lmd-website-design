/* Turning gallery, stories, quick view, bundles and the gift box. Loaded on every shop page. */
(() => {
'use strict';
const { t, AR, C, P, $, $$, sar, num, esc, icon, item, track, url, calm, at, to, btns, badgeH, tonesH, instH, shotH, views, hearts, addBtn, put, openCart, toast, stars } = window.LMD;
const D = document, ROOT = D.documentElement.dataset.root, SIGN = AR ? -1 : 1;
const name = p => (AR ? p.n : p.e), link = p => url(`p/${p.s}/`);

/* ---------- quick view: everything needed to decide, without leaving the list ---------- */
let sheet;
function quick(id) {
  const p = P[id]; if (!p) return;
  if (!sheet) { sheet = D.createElement('dialog'); sheet.className = 'sheet'; D.body.append(sheet); drag(sheet, () => sheet.close()); }
  const v = views(p), kin = [id, ...p.v].filter(i => P[i] && P[i].i);
  sheet.setAttribute('aria-label', name(p));
  sheet.innerHTML = `<button class="ic" data-x aria-label="${t('إغلاق', 'Close')}">${icon('x')}</button><div class="qv-m">${v.length ? `<div class="cs" tabindex="-1">${v.map(shotH).join('')}</div>${v.length > 1 ? `<span class="cd" aria-hidden="true">${v.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span>` : ''}` : `<span class="pend"><strong>${esc(name(p))}</strong></span>`}</div>
<div class="qv-b">${badgeH(p)}<p class="brand">${esc(p.b)}</p><h2>${esc(name(p))}</h2><span class="rate" data-rate="${id}" hidden></span><p class="price">${sar(p.p)}</p><p class="inst">${instH(p)}</p>${p.d[0] ? `<p class="qv-d">${esc(p.d[AR ? 0 : 1])}</p>` : ''}
${kin.length > 1 ? `<ul class="qv-k" aria-label="${t('خيارات أخرى', 'Other options')}">${kin.slice(0, 6).map(i => `<li><button data-quick="${i}"${i === id ? ' aria-current="true"' : ''} aria-label="${esc(name(P[i]))}">${shotH((P[i].f ? '' : '!') + P[i].i)}</button></li>`).join('')}</ul>` : ''}
<div class="qv-a" data-in="${id}">${btns(id)}</div><a class="tl" href="${link(p)}">${t('كل التفاصيل والصور', 'All details and photos')}</a></div>`;
  $('.qv-m', sheet).className = 'qv-m card-m'; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; hearts(); track('view_item', [item(id)], { from: 'quick_view' });
}

/* a sheet follows the finger down and closes */
function drag(el, shut) {
  let y0 = null, dy = 0;
  el.addEventListener('touchstart', e => { y0 = innerWidth < 761 && el.scrollTop <= 0 && !e.target.closest('.panel-b') ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
  el.addEventListener('touchmove', e => { if (y0 === null) return; dy = e.touches[0].clientY - y0; if (dy > 6) { el.style.transition = 'none'; el.style.translate = `0 ${dy}px`; } }, { passive: true });
  el.addEventListener('touchend', () => { if (y0 === null) return; el.style.transition = ''; el.style.translate = ''; if (dy > 110) shut(); y0 = null; });
}
$$('.panel-cart,.panel-filter').forEach(p => drag(p, () => $('[data-close]', p).click()));

/* ---------- turning gallery ---------- */
$$('[data-ring]').forEach(box => {
  const st = $('.ring-s', box), it = $$('a', st), n = it.length, info = $('.ring-i', box); let pos = 0, goal = 0, raf = 0, cur = -1, on = false, own = calm, hold = null, w = 0;
  const wrap = d => { d = ((d % n) + n) % n; return d > n / 2 ? d - n : d; };
  const place = () => {
    const small = w < 761, R = small ? w * .92 : Math.min(w * .5, 760), a = small ? .62 : .46;
    it.forEach((e, i) => { const d = wrap(i - pos), g = Math.max(-1.45, Math.min(1.45, d * a)), c = Math.cos(g), far = Math.abs(d * a) > 1.5; e.style.transform = `translate(-50%,0) translate(${(SIGN * Math.sin(g) * R).toFixed(1)}px,${(-(1 - c) * (small ? 60 : 96)).toFixed(1)}px) scale(${(.36 + .64 * c ** (small ? 3 : 2)).toFixed(3)})`; e.style.opacity = far ? 0 : Math.min(1, c * 1.7).toFixed(2); e.style.zIndex = Math.round(c * 50); e.style.visibility = far ? 'hidden' : ''; });
    const k = ((Math.round(pos) % n) + n) % n; if (k !== cur) { cur = k; tell(); }
  };
  const tell = () => { const id = it[cur].dataset.id, p = P[id]; it.forEach((e, i) => { e.tabIndex = i === cur ? 0 : -1; e.classList.toggle('on', i === cur); }); info.dataset.in = id; info.innerHTML = `<h3><a href="${link(p)}">${esc(name(p))}</a></h3><p class="ring-p">${sar(p.p)}${tonesH(p)}</p><p class="spec">${esc(p.d[AR ? 0 : 1])}</p>${btns(id)}<button class="tl" data-quick="${id}">${t('نظرة سريعة', 'Quick view')}</button>`; };
  const run = () => { const d = goal - pos; if (Math.abs(d) < .002 && !hold) { pos = goal; raf = 0; place(); return; } pos += d * (hold ? .5 : .085); place(); raf = requestAnimationFrame(run); };
  const go = g => { goal = g; if (calm) { pos = goal; place(); } else if (!raf) raf = requestAnimationFrame(run); };
  const size = () => { w = st.clientWidth; place(); }; size(); addEventListener('resize', size);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }, { threshold: .4 }).observe(st);
  /* it turns by itself until someone touches it */
  setInterval(() => { if (on && !own && !D.hidden && !$('dialog[open]') && !$('.panel.on')) go(Math.round(goal) + 1); }, 2600);
  $$('[data-turn]', box).forEach(b => { b.onclick = () => { own = true; go(Math.round(goal) + +b.dataset.turn); }; });
  let moved = false;
  st.addEventListener('pointerdown', e => { if (e.button) return; own = true; moved = false; hold = { x: e.clientX, y: e.clientY, g: goal, t: e.timeStamp }; });
  addEventListener('pointermove', e => { if (!hold) return; const dx = e.clientX - hold.x; if (!moved && Math.abs(dx) < 6) return; if (!moved && e.pointerType === 'mouse') st.classList.add('grab'); moved = true; go(hold.g - SIGN * dx / (w < 761 ? w * .44 : 300)); });
  const drop = e => { if (!hold) return; const h = hold; hold = null; st.classList.remove('grab'); if (moved) { const dx = e.clientX - h.x, v = dx / Math.max(1, e.timeStamp - h.t); go(Math.round(Math.abs(v) > .5 && Math.abs(goal - h.g) < 1 ? h.g - SIGN * Math.sign(dx) : goal)); } };
  addEventListener('pointerup', drop); addEventListener('pointercancel', e => { if (hold) { hold = null; go(Math.round(goal)); } });
  st.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; if (moved) { e.preventDefault(); return; } const i = it.indexOf(a); if (i !== cur) { e.preventDefault(); own = true; go(Math.round(goal) + wrap(i - goal)); } else if (!e.ctrlKey && !e.metaKey) { e.preventDefault(); quick(a.dataset.id); } });
  D.addEventListener('lmd:live', tell);
});

/* ---------- stories ---------- */
let sto, tick, si = 0, fi = 0, t0 = 0, left = 0, held = false; const LONG = 5000;
const S = C.stories || [];
const seen = () => { try { return JSON.parse(localStorage.getItem('lmd_sto')) || []; } catch { return []; } };
const marks = () => { const l = seen(); $$('[data-story]').forEach(b => b.classList.toggle('seen', l.includes(+b.dataset.story))); };
function play() { clearTimeout(tick); const b = $('.sto-p .now i', sto), v = $('video', sto); if (held || calm || !sto.open) { if (b) b.style.animationPlayState = 'paused'; if (v) v.pause(); return; } t0 = performance.now(); if (b) b.style.animationPlayState = 'running'; if (v) v.play().catch(() => {}); tick = setTimeout(() => step(1), left); }
function pause() { if (held) return; held = true; left -= performance.now() - t0; play(); }
function resume() { if (!held) return; held = false; play(); }
function step(d) { fi += d; if (fi < 0) { if (si > 0) { si--; fi = S[si].f.length - 1; } else fi = 0; } if (fi >= S[si].f.length) { if (si < S.length - 1) { si++; fi = 0; } else { sto.close(); return; } } frame(); }
function frame() {
  const s = S[si], [ref, ...ids] = s.f[fi], [src, keep] = ref.split('@'), vid = /\.(mp4|webm)$/.test(src); held = false; left = LONG;
  const l = seen(); if (!l.includes(si)) { try { localStorage.setItem('lmd_sto', JSON.stringify([...l, si])); } catch { /* private mode */ } marks(); }
  sto.setAttribute('aria-label', AR ? s.ar : s.en);
  $('.sto-c', sto).innerHTML = `<div class="sto-v">${vid ? `<video src="${ROOT}static/${src}" muted playsinline autoplay></video>` : `<img src="${ROOT}static/img/${src}.webp" alt=""${keep ? ` style="object-position:${keep} 50%"` : ''}>`}<div class="sto-p" aria-hidden="true">${s.f.map((_, i) => `<span class="${i < fi ? 'done' : i === fi ? 'now' : ''}"><i></i></span>`).join('')}</div><strong>${esc(AR ? s.ar : s.en)}</strong><button class="sto-n" data-s="-1" aria-label="${t('السابق', 'Previous')}"></button><button class="sto-n next" data-s="1" aria-label="${t('التالي', 'Next')}"></button></div>
<ul class="sto-i">${ids.filter(i => P[i]).slice(0, 3).map(i => { const p = P[i]; return `<li><button data-quick="${i}">${shotH((p.f ? '' : '!') + p.i)}<span>${esc(name(p))}${sar(p.p)}</span></button>${p.o ? '' : `<button class="btn btn-s" data-add="${i}" data-quiet aria-label="${t('أضف إلى السلة', 'Add to cart')}: ${esc(name(p))}"><span>${t('أضف', 'Add')}</span></button>`}</li>`; }).join('')}</ul>`;
  let nx = (S[si].f[fi + 1] || (S[si + 1] || { f: [] }).f[0] || [])[0]; if (nx) nx = nx.split('@')[0]; if (nx && !/\.(mp4|webm)$/.test(nx)) new Image().src = `${ROOT}static/img/${nx}.webp`;
  const im = $('.sto-v img', sto); if (im && !im.complete) { clearTimeout(tick); held = true; const ok = () => { if ($('.sto-v img', sto) === im) resume(); }; im.onload = im.onerror = ok; play(); } else play();
}
function openStory(i) {
  if (!sto) {
    sto = D.createElement('dialog'); sto.className = 'story'; sto.innerHTML = `<button class="ic" data-x aria-label="${t('إغلاق', 'Close')}">${icon('x')}</button><div class="sto-c"></div>`; D.body.append(sto); drag(sto, () => sto.close());
    sto.addEventListener('close', () => { clearTimeout(tick); const v = $('video', sto); if (v) v.pause(); });
    let hd = 0, long = false; sto.addEventListener('pointerdown', e => { if (!e.target.closest('.sto-n')) return; long = false; hd = setTimeout(() => { long = true; pause(); }, 220); });
    ['pointerup', 'pointercancel'].forEach(k => sto.addEventListener(k, () => { clearTimeout(hd); if (long) resume(); }));
    sto.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b && !long) step(+b.dataset.s); if (e.target.closest('.sto-i')) pause(); long = false; });
    sto.addEventListener('keydown', e => { const d = { ArrowLeft: AR ? 1 : -1, ArrowRight: AR ? -1 : 1 }[e.key]; if (d) step(d); });
  }
  si = i; fi = 0; sto.showModal(); frame(); track('story_open', [], { value: 0, story: S[i].en });
}
marks();

/* ---------- complete the room ---------- */
$$('[data-bundle]').forEach(b => { const box = $$('input', b), sum = $('.up-f strong', b), go = $('[data-bundle-add]', b), sp = $('span', go);
  const ids = () => box.filter(x => x.checked).map(x => x.value);
  const upd = () => { const l = ids(); sum.innerHTML = sar(l.reduce((s, i) => s + P[i].p, 0)); go.disabled = !l.length; sp.textContent = l.length < 2 ? t('أضف إلى السلة', 'Add to cart') : l.length === 2 ? t('أضف القطعتين معًا', 'Add both pieces') : t(`أضف القطع الـ${l.length} معًا`, `Add all ${l.length} pieces`); };
  box.forEach(x => x.addEventListener('change', upd)); upd(); D.addEventListener('lmd:live', upd); go.onclick = () => { const l = ids(); if (l.length) addBtn(go, l.map(i => [i, 1]), b); }; });

/* ---------- gift box ---------- */
$$('[data-box]').forEach(bx => { const MAX = 5, ul = $('.bx-b ul', bx), lid = $('.bx-b', bx), say = $('.bx-n', bx), wr = $('[data-wrap]', bx), tot = $('.tot strong', bx), add = $('[data-box-add]', bx); let l = [];
  const wrapA = () => C.addons.find(a => a.id === 'gift-wrap');
  const draw = () => { const a = wrapA(); lid.dataset.n = l.length; lid.classList.toggle('full', l.length === MAX);
    ul.innerHTML = [...Array(MAX)].map((_, i) => { const id = l[i]; return id ? `<li><button data-out="${id}" aria-label="${t('أزل', 'Remove')} ${esc(name(P[id]))}">${shotH((P[id].f ? '' : '!') + P[id].i)}<b>${icon('x')}</b></button></li>` : '<li></li>'; }).join('');
    say.textContent = !l.length ? t('الصندوق فارغ. ابدأ بأول قطعة.', 'The box is empty. Start with the first piece.') : l.length === MAX ? t('اكتمل الصندوق', 'The box is full') : l.length === 1 ? t('قطعة واحدة، ويتسع لـ 4 أخرى', '1 piece, room for 4 more') : t(`${l.length} قطع، ويتسع لـ ${MAX - l.length}`, `${l.length} pieces, room for ${MAX - l.length}`);
    const lb = wr.closest('label'); lb.hidden = !a; if (a) $('span', lb).innerHTML = `${esc(AR ? a.ar : a.en)} ${sar(a.price)}`;
    tot.innerHTML = sar(l.reduce((s, i) => s + P[i].p, 0) + (l.length && a && wr.checked ? a.price : 0)); add.disabled = !l.length;
    $$('[data-put]', bx).forEach(b => { const on = l.includes(b.dataset.put); b.setAttribute('aria-pressed', on); b.disabled = !on && l.length === MAX; }); };
  bx.addEventListener('click', e => { const b = e.target.closest('[data-put]'), o = e.target.closest('[data-out]'); if (o) { l = l.filter(i => i !== o.dataset.out); draw(); } if (b) { const id = b.dataset.put; l = l.includes(id) ? l.filter(i => i !== id) : [...l, id]; draw(); if (l.includes(id) && !calm) { const li = ul.children[l.indexOf(id)]; li.animate([{ transform: 'translateY(-46px) scale(1.12)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.3,.7,.2,1)' }); } } });
  wr.addEventListener('change', draw); D.addEventListener('lmd:live', draw);
  add.onclick = () => { if (!l.length) return; addBtn(add, [...l.map(i => [i, 1]), ...(wrapA() && wr.checked ? [['gift-wrap', 1]] : [])], lid).then(() => { l = []; draw(); }); const g = JSON.parse(localStorage.getItem('lmd_gift') || '{}'); localStorage.setItem('lmd_gift', JSON.stringify({ ...g, on: true })); track('gift_box', l.map(i => item(i))); };
  draw(); });

D.addEventListener('click', e => { const q = e.target.closest('[data-quick]'), s = e.target.closest('[data-story]'); if (q) { if (sto && sto.open) sto.close(); quick(q.dataset.quick); } if (s) openStory(+s.dataset.story); });

/* ---------- rows that slide: arrows on a desktop, a swipe on a phone ---------- */
$$('[data-row]').forEach(r => { const s = $('.rw-s', r), b = $$('.ra', r);
  const mark = () => { const x = Math.abs(s.scrollLeft), max = s.scrollWidth - s.clientWidth; b[0].disabled = x < 8; b[1].disabled = x > max - 8; };
  b.forEach(k => { k.onclick = () => s.scrollBy({ left: SIGN * +k.dataset.go * s.clientWidth * .9, behavior: calm ? 'auto' : 'smooth' }); });
  s.addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark); mark(); });

/* ---------- shop the look: the arrows beside the room turn to the next one ---------- */
$$('[data-looks]').forEach(k => { const tb = $$('[role=tab]', k); $$('[data-turn-look]', k).forEach(b => { b.onclick = () => { const i = tb.findIndex(x => x.getAttribute('aria-selected') === 'true'); tb[(i + +b.dataset.turnLook + tb.length) % tb.length].click(); }; }); });

/* ---------- shop the look: a point shows its piece, one button adds the whole look ---------- */
$$('[data-look]').forEach(k => { const set = k.dataset.look.split(',').map(x => x.split(':')).map(([id, q]) => [id, +q]), li = $$('[data-pc]', k), pt = $$('[data-pt]', k);
  const ready = () => set.filter(([id]) => !P[id].o), sum = () => ready().reduce((a, [id, q]) => a + P[id].p * q, 0);
  const show = id => { li.forEach(x => x.classList.toggle('on', x.dataset.pc === id)); pt.forEach(x => x.classList.toggle('on', x.dataset.pt === id)); };
  pt.forEach(b => { b.onclick = () => { const x = li.find(e => e.dataset.pc === b.dataset.pt), u = x.parentNode; show(b.dataset.pt); if (u.scrollWidth > u.clientWidth + 4) u.scrollBy({ left: x.getBoundingClientRect().left + x.offsetWidth / 2 - u.getBoundingClientRect().left - u.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' }); }; b.onpointerenter = e => { if (e.pointerType === 'mouse') show(b.dataset.pt); }; });
  li.forEach(x => { x.onpointerenter = e => { if (e.pointerType === 'mouse') show(x.dataset.pc); }; });
  $('[data-look-add]', k).onclick = e => { if (ready().length) addBtn(e.currentTarget, ready(), $('.lk-p', k)); };
  $('[data-look-wa]', k).onclick = e => { const l = ready(); e.currentTarget.href = window.LMD.waUrl(`السلام عليكم، أرغب في طلب «${k.dataset.name}»:\n${l.map(([id, q]) => `${P[id].n}${q > 1 ? ` × ${q}` : ''} – كود ${P[id].k}`).join('\n')}\nالإجمالي ${num(sum())} ر.س. أرجو تأكيد مدة التوصيل والتركيب.`); track('contact', l.map(([id, q]) => ({ ...item(id), q })), { method: 'whatsapp' }); };
  /* the store may have changed a price since the page was built */
  D.addEventListener('lmd:live', () => { $('.lk-f strong', k).innerHTML = sar(sum()); li.forEach(x => { $('small .sar', x).outerHTML = sar(P[x.dataset.pc].p); x.hidden = !!P[x.dataset.pc].o; }); }); });
})();
