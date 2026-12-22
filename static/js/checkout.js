/* One-page checkout and the thank-you page. Card details never leave this page or get stored. */
(() => {
'use strict';
const L = window.LMD, { t, AR, LIVE, C, P, $, $$, sar, num, esc, icon, item, thumb, track, api, store, digits, calm, wait, url } = L;
const D = document, Q = new URLSearchParams(location.search);
const summaryRows = ls => ls.map(l => `<div class="si">${thumb(l)}<span>${esc(l.name)}<small>${t('الكمية', 'Qty')} ${l.q}</small></span>${sar(l.price * l.q)}</div>`).join('');

/* ================= thank-you ================= */
const ty = $('#ty-d');
if (ty) {
  const done = async () => {
    let o = null; try { o = JSON.parse(sessionStorage.getItem('lmd_order')); } catch { /* none */ }
    if (LIVE && Q.get('o')) { try { o = await api(`status&o=${encodeURIComponent(Q.get('o'))}&k=${encodeURIComponent(Q.get('k') || '')}`).then(r => ({ ...o, ...r.order })); } catch { /* keep local copy */ } }
    if (!o) { location.replace(url('')); return; }
    const ls = o.items.map(i => ({ ...item(i.id), q: i.q })).filter(x => x.id);
    ty.innerHTML = `<dl><div><dt>${t('رقم الطلب', 'Order number')}</dt><dd><bdi>${esc(o.no)}</bdi></dd></div><div><dt>${t('موعد التوصيل', 'Delivery')}</dt><dd>${esc(o.eta || t('نؤكده معك على واتساب', 'We’ll confirm it on WhatsApp'))}</dd></div></dl>${summaryRows(ls)}<dl>${o.shipLabel ? `<div><dt>${t('التوصيل', 'Delivery')}</dt><dd>${esc(o.shipLabel)}</dd></div>` : ''}<div><dt>${t('الإجمالي شامل الضريبة', 'Total incl. VAT')}</dt><dd>${sar(o.total)}</dd></div></dl>${LIVE ? '' : `<p class="demo">${t('هذا طلب تجريبي من نسخة المعاينة، ولم يُرسل إلى المتجر.', 'This is a trial order from the preview version. It was not sent to the store.')}</p>`}`;
    const seen = store.get('lmd_bought', []); if (!seen.includes(o.no)) { store.set('lmd_bought', [...seen, o.no].slice(-20)); track('purchase', ls, { transaction_id: o.no, value: o.total, event_id: o.event_id, payment_type: o.pay }); }
    L.clear(); localStorage.removeItem('lmd_gift'); sessionStorage.removeItem('lmd_draft');
    const up = ls.flatMap(l => (P[l.id] ? P[l.id].x : [])).find(i => P[i] && !ls.some(l => l.id === i));
    if (up) $('#ty-up').innerHTML = `<div class="sec-h"><h2>${t('أكملها بـ', 'Complete it with')}</h2><p>${t('أضفها الآن وننسّق توصيلها مع طلبك', 'Add it now and we’ll arrange delivery with your order')}</p></div><div style="max-width:320px">${L.cardH(up)}</div>`;
  }; done();
}

/* ================= checkout ================= */
const f = $('#co'); if (!f) return;
const lines = L.lines(); const E = f.elements;
if (!lines.length) { $('.co').outerHTML = `<div class="empty wrap"><p>${t('سلتك فارغة', 'Your cart is empty')}</p><a class="btn" href="${url('best-sellers/')}">${t('تسوّق الأكثر مبيعًا', 'Shop best sellers')}</a></div>`; $('#steps').hidden = true; return; }
$('#demo').hidden = LIVE;
track('begin_checkout', lines);
let ship = null, coupon = null, busy = false, tot = 0;
const sub = L.total(), big = lines.some(l => l.p && l.p.w);

/* ---- summary ---- */
const cities = () => E.city.selectedOptions[0]?.textContent || '';
const shipFor = city => { if (!city) return null; if (big && city !== 'Riyadh') return { cost: 0, label: t('نتواصل معك بالتكلفة قبل التوصيل', 'We’ll contact you with the cost before delivery'), contact: 1 }; return sub >= C.free ? { cost: 0, label: t('مجاني', 'Free') } : { cost: C.fee, label: `${num(C.fee)} ${t('ر.س', 'SAR')}` }; };
let shown = null;
function sum() {
  tot = Math.max(0, sub - (coupon ? coupon.amount : 0) + (ship ? ship.cost : 0));
  $('#sum-i').innerHTML = $('#sum-i').innerHTML || summaryRows(lines);
  $('#sum-t').innerHTML = `<div><dt>${t('المجموع', 'Subtotal')}</dt><dd>${sar(sub)}</dd></div>${coupon ? `<div><dt>${t('الرمز', 'Code')} <bdi>${esc(coupon.code)}</bdi></dt><dd>− ${sar(coupon.amount)}</dd></div>` : ''}<div><dt>${t('التوصيل', 'Delivery')}</dt><dd>${ship ? esc(ship.label) : t('يظهر بعد اختيار المدينة', 'Shown after you choose a city')}</dd></div><div><dt>${t('الإجمالي شامل الضريبة', 'Total incl. VAT')}</dt><dd data-tot></dd></div>`;
  const i4 = t(`4 دفعات × ${num(tot / 4)} ر.س`, `4 payments × SAR ${num(tot / 4)}`); $$('[data-i4]').forEach(e => { e.textContent = i4; }); $('#sum-inst').textContent = t('أو ', 'or ') + i4;
  const m = [t('اليوم', 'Today'), t('بعد شهر', 'In 1 month'), t('بعد شهرين', 'In 2 months'), t('بعد 3 أشهر', 'In 3 months')]; $$('[data-p4]').forEach(e => { e.innerHTML = m.map(x => `<li>${x}<b>${sar(tot / 4)}</b></li>`).join(''); });
  $('[data-n]').textContent = L.qtyAll();
  const from = shown ?? tot, s = performance.now(); shown = tot; (function a(n) { const k = calm ? 1 : Math.min(Math.max(0, n - s) / 300, 1), v = from + (tot - from) * k; $$('[data-tot]').forEach(e => { e.innerHTML = sar(v); }); if (!busy) $('#go span').innerHTML = `${t('إتمام الطلب', 'Place order')} · ${sar(v)}`; if (k < 1) requestAnimationFrame(a); })(s);
}
const sm = $('#sum-m'); sm.onclick = () => { const on = $('#sum').classList.toggle('on'); sm.setAttribute('aria-expanded', on); };

/* ---- delivery ---- */
const dayF = new Intl.DateTimeFormat(AR ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { weekday: 'long' }), dateF = new Intl.DateTimeFormat(AR ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-GB', { day: 'numeric', month: 'short' });
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function shipping() {
  const c = E.city.value, b = $('#ship'); ship = shipFor(c); b.hidden = !c; if (!c) return sum();
  const pre = lines.some(l => l.p && ['118', '103', '98', '1514', '1519', '1505'].includes(l.id));
  let h;
  if (c === 'Riyadh' && !pre) { const days = []; const d = new Date(); d.setDate(d.getDate() + 2); while (days.length < 6) { d.setDate(d.getDate() + 1); if (d.getDay() !== 5) days.push(new Date(d)); }
    h = `<div class="opt"><span><b>${big ? t('توصيل وتركيب داخل الرياض', 'Delivery and installation in Riyadh') : t('توصيل داخل الرياض', 'Delivery in Riyadh')}</b><small>${t('نؤكد الموعد معك على واتساب', 'We confirm the time with you on WhatsApp')}</small></span>${esc(ship.label)}</div><fieldset><legend>${t('اختر موعد التوصيل', 'Choose a delivery slot')}</legend><div class="days">${days.map((x, i) => `<label><input type="radio" name="day" value="${iso(x)}"${i ? '' : ' checked'}><span>${dayF.format(x)}<b>${dateF.format(x)}</b></span></label>`).join('')}</div><div class="times">${[['am', '10 – 1', t('صباحًا', 'Morning')], ['pm', '2 – 5', t('بعد الظهر', 'Afternoon')], ['eve', '6 – 9', t('مساء', 'Evening')]].map((x, i) => `<label><input type="radio" name="slot" value="${x[0]}"${i ? '' : ' checked'}><span>${x[2]}<bdi>${x[1]}</bdi></span></label>`).join('')}</div></fieldset>`;
  } else h = `<div class="opt"><span><b>${pre ? t('طلب مسبق', 'Pre-order') : t(`التوصيل إلى ${cities()}`, `Delivery to ${cities()}`)}</b><small>${pre ? t('يصلك خلال 4 إلى 7 أشهر، ونتابع معك على واتساب', 'Arrives in 4 to 7 months. We keep you posted on WhatsApp') : t('نؤكد الموعد معك على واتساب', 'We confirm the time with you on WhatsApp')}</small></span>${esc(ship.label)}</div>`;
  $('#ship-b').innerHTML = h; sum(); if (LIVE) quote().catch(() => {});
}
async function quote(code) { const r = await api('quote', { items: lines.map(l => ({ id: l.id, q: l.q })), city: E.city.value, coupon: code ?? coupon?.code ?? '' }); if (r.sub !== sub && !sessionStorage.getItem('lmd_fix')) { sessionStorage.setItem('lmd_fix', '1'); await L.refresh(); location.reload(); return r; } sessionStorage.removeItem('lmd_fix'); if (r.shipping) ship = r.shipping; coupon = r.coupon || null; sum(); return r; }

/* ---- validation ---- */
const R = {
  phone: [v => /^5\d{8}$/.test(digits(v)), t('أدخل رقم جوال من 9 أرقام يبدأ بـ 5', 'Enter a 9-digit mobile number starting with 5')],
  email: [v => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()), t('تأكد من البريد، مثل name@example.com', 'Check the email, e.g. name@example.com')],
  name: [v => v.trim().split(/\s+/).length > 1 && v.trim().length > 4, t('اكتب الاسم الأول واسم العائلة', 'Enter your first and last name')],
  city: [v => !!v, t('اختر المدينة', 'Choose a city')], district: [v => v.trim().length > 1, t('اكتب اسم الحي', 'Enter the district')], street: [v => v.trim().length > 2, t('اكتب الشارع ورقم المبنى', 'Enter the street and building number')],
  natl: [v => !v.trim() || /^[A-Za-z]{4}\d{4}$/.test(v.trim()), t('العنوان المختصر 4 أحرف و4 أرقام، مثل RHMA3184', 'The short address is 4 letters and 4 digits, e.g. RHMA3184')],
  gname: [v => !E.gift.checked || v.trim().length > 1, t('اكتب اسم المُهدى إليه', 'Enter the recipient’s name')], gphone: [v => !E.gift.checked || !v.trim() || /^5\d{8}$/.test(digits(v)), t('أدخل رقم جوال من 9 أرقام يبدأ بـ 5', 'Enter a 9-digit mobile number starting with 5')],
  cc: [v => { const n = v.replace(/\D/g, ''); let s = 0; [...n].reverse().forEach((d, i) => { d = +d; if (i % 2) { d *= 2; if (d > 9) d -= 9; } s += d; }); return n.length === 16 && s % 10 === 0; }, t('رقم البطاقة غير مكتمل أو غير صحيح', 'The card number is incomplete or incorrect')],
  exp: [v => { const m = v.match(/^(\d\d)\/(\d\d)$/); if (!m || +m[1] < 1 || +m[1] > 12) return false; return new Date(2000 + +m[2], +m[1], 1) > new Date(); }, t('تأكد من تاريخ الانتهاء', 'Check the expiry date')], cvv: [v => /^\d{3,4}$/.test(v), t('3 أرقام خلف البطاقة', 'The 3 digits on the back')],
};
const ok = n => !E[n] || R[n][0](E[n].value);
function mark(n, loud) { const el = E[n]; if (!el) return true; const l = el.closest('.f'), v = ok(n), has = el.value.trim() !== ''; l.classList.toggle('good', v && has); if (v) { l.classList.remove('bad'); $('.err', l).textContent = ''; el.removeAttribute('aria-invalid'); } else if (loud) { l.classList.add('bad'); $('.err', l).textContent = R[n][1]; el.setAttribute('aria-invalid', 'true'); } return v; }
const ADDR = ['phone', 'email', 'name', 'city', 'district', 'street', 'natl'], CARD = ['cc', 'exp', 'cvv'];
let sentShip = false, sentLead = false;
function steps() { const s = $$('#steps li'), a = ADDR.every(ok), p = E.pay.value && (!cardOn() || CARD.every(ok)); s[1].classList.toggle('done', a); s[2].classList.toggle('done', !!p); if (a && !sentShip) { sentShip = true; track('add_shipping_info', lines, { shipping_tier: E.city.value }); } }
const cardOn = () => ['mada', 'card'].includes(E.pay.value) && !!E.cc;
const draft = () => { const o = {}; ['phone', 'email', 'name', 'city', 'district', 'street', 'natl', 'gname', 'gphone', 'gmsg'].forEach(n => { o[n] = E[n].value; }); ['consent', 'gift', 'ghide'].forEach(n => { o[n] = E[n].checked; }); try { sessionStorage.setItem('lmd_draft', JSON.stringify(o)); } catch { /* private mode */ } };
f.addEventListener('input', e => { const n = e.target.name; if (n === 'phone' || n === 'gphone') { const d = digits(e.target.value).slice(0, 9); if (d !== e.target.value) e.target.value = d; } if (n === 'cc') { const el = e.target; el.value = el.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '); } if (n === 'exp') { let v = e.target.value.replace(/\D/g, '').slice(0, 4); if (v.length === 1 && +v > 1) v = '0' + v; e.target.value = v.length > 2 ? v.slice(0, 2) + '/' + v.slice(2) : v; } if (n === 'cvv') e.target.value = e.target.value.replace(/\D/g, '');
  if (R[n]) { const l = e.target.closest('.f'); mark(n, l.classList.contains('bad') || (n === 'phone' && e.target.value && !e.target.value.startsWith('5'))); } if (!CARD.includes(n)) draft(); steps(); lead(); });
f.addEventListener('focusout', e => { const n = e.target.name; if (R[n] && e.target.value.trim()) mark(n, true); });
f.addEventListener('change', e => { const n = e.target.name; if (n === 'city') { mark('city', true); shipping(); } if (n === 'gift') { $('#gift-b').classList.toggle('on', e.target.checked); } if (n === 'pay') method(); if (n === 'consent') lead(); draft(); steps(); });
function lead() { if (!LIVE || sentLead || !E.consent.checked || !ok('phone')) return; sentLead = true; api('lead', { phone: digits(E.phone.value), name: E.name.value, items: lines.map(l => ({ id: l.id, q: l.q })), attr: store.get('lmd_attr') }).catch(() => { sentLead = false; }); }

/* ---- map pin ---- */
let pin = null; $('#geo').onclick = () => { const s = $('#geo-s'); if (!navigator.geolocation) { s.textContent = t('المتصفح لا يدعم تحديد الموقع، اكتب العنوان.', 'Your browser can’t find your location. Please type the address.'); return; } s.textContent = t('نحدد موقعك…', 'Finding your location…'); navigator.geolocation.getCurrentPosition(p => { pin = `${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}`; s.innerHTML = `${t('حفظنا موقعك مع الطلب، أكمل الحي والشارع.', 'We saved your pin with the order. Please add the district and street.')} <a class="tl" target="_blank" rel="noopener" href="https://www.google.com/maps?q=${pin}">${t('عرض على الخريطة', 'View on the map')}</a>`; if (LIVE) api('geocode', { pin }).then(r => { if (r.district && !E.district.value) { E.district.value = r.district; mark('district'); } if (r.street && !E.street.value) { E.street.value = r.street; mark('street'); } steps(); }).catch(() => {}); }, () => { s.textContent = t('لم نتمكن من تحديد موقعك، اكتب العنوان بالأسفل.', 'We couldn’t find your location. Please type the address below.'); }, { timeout: 10000, enableHighAccuracy: true }); };

/* ---- payment ---- */
function method() { const v = E.pay.value; $('#fail').hidden = true; $('#pay-e').textContent = ''; $$('.pm .cardf').forEach(x => x.remove()); const pm = $(`.pm input[value="${v}"]`).closest('.pm'); if (['mada', 'card'].includes(v) && !LIVE) pm.append($('#card-t').content.cloneNode(true)); $$('.pm .acc').forEach(a => { const on = pm.contains(a); if (on) requestAnimationFrame(() => a.classList.add('on')); else a.classList.remove('on'); }); track('add_payment_info', lines, { payment_type: v }); steps(); }
if (LIVE && !(window.ApplePaySession && ApplePaySession.canMakePayments())) { $('#xp').hidden = true; $('input[value="apple"]').closest('.pm').hidden = true; }
$('#apple').onclick = () => { $('input[value="apple"]').checked = true; method(); f.requestSubmit(); };
$('#coup-t').onclick = e => { const b = e.target.nextElementSibling; b.hidden = !b.hidden; if (!b.hidden) $('#coup').focus(); };
$('#coup-b').onclick = async () => { const v = $('#coup').value.trim(), er = $('.coup .err'); if (!v) return; er.textContent = ''; const bad = t('الرمز غير صالح لهذا الطلب', 'This code isn’t valid for this order'); if (!LIVE) { er.textContent = bad; return; } try { const r = await quote(v); if (!r.coupon) er.textContent = bad; } catch { er.textContent = bad; } };

/* ---- place order ---- */
f.addEventListener('submit', e => { e.preventDefault(); if (busy) return; const names = [...ADDR, 'gname', 'gphone', ...(cardOn() ? CARD : [])]; const bad = names.filter(n => !mark(n, true)); let first = bad[0] && E[bad[0]]; if (!E.pay.value) { $('#pay-e').textContent = t('اختر طريقة الدفع', 'Choose a payment method'); first = first || $('.pm input:not([disabled])'); }
  if (first) { const box = first.closest('.f') || $('.pms'); box.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); first.focus({ preventScroll: true }); return; } place(); });
async function place(express) {
  busy = true; const b = $('#go'); b.disabled = true; $('span', b).innerHTML = `<svg class="i" style="display:inline-block;vertical-align:middle;fill:none;stroke:currentColor;stroke-width:1.6;animation:sp .8s linear infinite" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9"/></svg> ${t('جارٍ تأكيد طلبك…', 'Confirming your order…')}`; $('#fail').hidden = true;
  const day = E.day && E.day.value, slot = E.slot && E.slot.value, SL = { am: t('صباحًا', 'morning'), pm: t('بعد الظهر', 'afternoon'), eve: t('مساء', 'evening') };
  const o = { items: lines.map(l => ({ id: l.id, q: l.q })), total: tot, pay: E.pay.value, at: Date.now(), shipLabel: ship ? ship.label : '', eta: day ? `${dayF.format(new Date(day + 'T12:00'))} ${dateF.format(new Date(day + 'T12:00'))}، ${SL[slot]}`.replace('،', AR ? '،' : ',') : '', event_id: 'purchase.' + Date.now().toString(36) + '.' + Math.random().toString(36).slice(2, 10) };
  const fail = m => { busy = false; b.disabled = false; sum(); const x = $('#fail'); if (m) x.textContent = m; x.hidden = false; x.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); };
  const addr = { name: E.name.value.trim(), phone: digits(E.phone.value), email: E.email.value.trim(), city: E.city.value, cityLabel: cities(), district: E.district.value.trim(), street: E.street.value.trim(), natl: E.natl.value.trim() };
  const finish = r => { Object.assign(o, r); sessionStorage.setItem('lmd_order', JSON.stringify(o)); if (!express) store.set('lmd_addr', addr); store.set('lmd_orders', [{ no: o.no, at: o.at, total: o.total, items: o.items }, ...store.get('lmd_orders', [])].slice(0, 20)); };
  if (!LIVE) { await wait(1400); if (E.cc && E.cc.value.replace(/\D/g, '') === '4000000000000002') return fail(); finish({ no: 'LMD-' + String(Date.now()).slice(-6) }); location.href = url('thank-you/'); return; }
  try {
    const r = await api('order', { ...o, address: addr, pin, consent: E.consent.checked, day, slot, coupon: coupon && coupon.code, gift: E.gift.checked ? L.giftVals(E) : null, attr: store.get('lmd_attr') });
    finish({ no: r.no, total: r.total ?? o.total });
    if (r.done) { location.href = r.done; return; }
    if (r.inline) { const w = $('.pms'); w.innerHTML = `<iframe id="pay-frame" title="${t('الدفع', 'Payment')}" src="${esc(r.pay)}" allow="payment"></iframe>`; w.scrollIntoView({ block: 'start' }); b.hidden = true; } else location.href = r.pay;
  } catch (e) { fail(e && e.message_ar ? t(e.message_ar, e.message_en) : e && e.error ? undefined : t('تعذّر الاتصال. بياناتك محفوظة، حاول مرة أخرى.', 'We couldn’t connect. Your details are saved, please try again.')); }
}

/* ---- start: fill what we already know ---- */
let dr = null; try { dr = JSON.parse(sessionStorage.getItem('lmd_draft')); } catch { /* none */ }
const known = dr || store.get('lmd_addr') || {}; ['phone', 'email', 'name', 'city', 'district', 'street', 'natl', 'gname', 'gphone', 'gmsg'].forEach(n => { if (known[n]) E[n].value = known[n]; }); ['consent', 'gift', 'ghide'].forEach(n => { if (known[n]) E[n].checked = true; });
const g = store.get('lmd_gift'); if (g && g.on && !dr) { E.gift.checked = true; E.gname.value = g.gname || ''; E.gphone.value = g.gphone || ''; E.gmsg.value = g.gmsg || ''; E.ghide.checked = !!g.ghide; }
const GF = { gname: E.gname, gmsg: E.gmsg, gphone: E.gphone, ghide: E.ghide }; L.giftWire(Object.assign($('#gift-b'), GF))(); $('#gift-b').classList.toggle('on', E.gift.checked);
ADDR.forEach(n => { if (E[n].value) mark(n); });
// one-tap Apple Pay only when the address is already known from an earlier order
if (['phone', 'name', 'city', 'district', 'street'].some(n => !E[n].value)) $('#xp').hidden = true; if (E.city.value) shipping(); else sum(); steps(); if (Q.get('failed')) { $('#fail').hidden = false; $('#fail').scrollIntoView({ block: 'center' }); }
})();
