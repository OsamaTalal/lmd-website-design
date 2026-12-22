// Trust and decision helpers for high-ticket pieces: ratings, quick facts, service block, fit checker, reviews.
import { ctx, img, icon, waIcon, waHref, head, grid, num, esc, cfg, products, byId, cats } from './lib/ui.mjs';
import { sorted } from './lib/data.mjs';

const cmOf = p => (p.facts.dims || []).map(x => parseFloat(x) || 0);
export const canFit = p => { const [w, d] = cmOf(p); return p.wa && w >= 90 && d > 0; };

/* the rating row: filled by app.js from real reviews only */
export const rateLine = (c, p) => `<div class="rate-l"><a class="rate" data-rate="${p.id}" href="#reviews" hidden></a><button class="tl" data-open="rv">${c.L('اكتب تقييمك', 'Write a review')}</button></div>`;

/* what people check first, without opening a tab */
export const quickFacts = (c, rows) => rows ? `<dl class="quick" aria-label="${c.L('أهم المواصفات', 'Key specs')}">${rows}</dl>` : '';

const services = c => [
  ['truck', c.L('توصيل وتركيب', 'Delivery and installation'), c.L('نوصلها ونركّبها داخل الرياض. خارجها نتفق معك على التكلفة قبل التوصيل.', 'We deliver and install in Riyadh. Elsewhere we agree the cost with you before delivery.')],
  ['swap', c.L(`استبدال خلال ${cfg.exchangeDays} أيام`, `Exchange within ${cfg.exchangeDays} days`), c.L(`وإرجاع خلال ${cfg.returnDays} أيام من الاستلام، بحالتها وتغليفها الأصلي.`, `And return within ${cfg.returnDays} days of delivery, unused and in the original packaging.`)],
  ['shield', c.L('إن وصلت متضررة', 'If it arrives damaged'), c.L('أبلغنا خلال 48 ساعة مع صورة، ونتولى الأمر معك.', 'Tell us within 48 hours with a photo, and we take care of it.')],
  ['lock', c.L('دفع آمن وسعر نهائي', 'Secure payment, final price'), c.L('السعر شامل الضريبة، ولا نحتفظ ببيانات بطاقتك.', 'The price includes VAT, and we never keep your card details.')],
];
const svc = c => `<ul class="svc">${services(c).map(([i, h, t]) => `<li>${icon(i)}<div><strong>${h}</strong><p>${t}</p></div></li>`).join('')}</ul>`;

export const promise = (c, p) => `<section class="prom"><h2>${c.L('مع كل قطعة كبيرة', 'With every large piece')}</h2>${svc(c)}<a class="tl" href="${c.u('policies/')}">${c.L('اقرأ السياسة كاملة', 'Read the full policy')}</a></section>${canFit(p) ? '' : sure(c, p)}`;
const sure = (c, p) => `<section class="sure"><h2>${c.L('تريد أن تتأكد أولًا؟', 'Want to be sure first?')}</h2><ul>
<li><a href="${esc(waHref(`السلام عليكم، هل ${p.name.ar} (كود ${p.sku}) معروضة في معرضكم في الرياض؟ أرغب في رؤيتها قبل الطلب.`))}" target="_blank" rel="noopener" data-wa-help>${icon('store')}<span>${c.L('شاهدها في المعرض', 'See it in the showroom')}<small>${c.L('حي حطين، الرياض. نؤكد لك أنها معروضة قبل زيارتك', 'Hittin, Riyadh. We confirm it is on display before you visit')}</small></span></a></li>
<li><a href="${esc(waHref(`السلام عليكم، أرغب في صور إضافية وتفاصيل الخامة لـ ${p.name.ar} (كود ${p.sku}).`))}" target="_blank" rel="noopener" data-wa-help>${waIcon}<span>${c.L('اطلب صورًا إضافية أو تفاصيل الخامة', 'Ask for more photos or material details')}<small>${c.L('يرد عليك مستشار على واتساب', 'An adviser answers on WhatsApp')}</small></span></a></li>
<li><button data-share="${p.id}">${icon('share')}<span>${c.L('أرسلها لمن يشاركك القرار', 'Send it to whoever decides with you')}<small>${c.L('الصورة والسعر والمقاسات في رابط واحد', 'Photo, price and dimensions in one link')}</small></span></button></li></ul></section>`;

export const servicesBand = c => `<section class="wrap svc-b">${head(c.L('اطلب القطعة الكبيرة وأنت مطمئن', 'Order the large piece with confidence'), c.L('كل ما تحتاج معرفته قبل أن تقرر', 'Everything to know before you decide'))}${svc(c)}</section>`;

/* does it fit: a top view drawn to scale from the customer's own numbers */
export const fit = (c, p) => {
  if (!canFit(p)) return '';
  const [w, d, h] = cmOf(p), up = x => Math.ceil(x / 50) * 50, least = Math.min(...[w, d, h].filter(Boolean));
  return `<div class="side"><section class="fit" id="fit" data-w="${w}" data-d="${d}" data-id="${p.id}"><h2>${c.L('هل تناسب مساحتك؟', 'Will it fit your space?')}</h2><p>${c.L('اكتب مقاس المكان، ونرسم لك القطعة داخله بمقاسها الحقيقي.', 'Enter the size of the space and see the piece in it, drawn to scale.')}</p>
<div class="fit-g"><div class="fit-i"><label class="f"><span>${c.L('عرض المكان (سم)', 'Width of the space (cm)')}</span><input inputmode="numeric" maxlength="4" name="fw" value="${up(w + 120)}"></label><label class="f"><span>${c.L('عمق المكان (سم)', 'Depth of the space (cm)')}</span><input inputmode="numeric" maxlength="4" name="fd" value="${up(d + 180)}"></label><p class="fit-v" role="status"></p></div><div class="fit-d" aria-hidden="true"></div></div>
${h ? `<p class="fit-n">${c.L(`قبل التوصيل قِس الباب والممر والمصعد. أصغر أبعاد القطعة ${least} سم.`, `Before delivery, measure your door, corridor and lift. The smallest side of the piece is ${least} cm.`)}</p>` : ''}<a class="tl" data-fit-wa href="${esc(waHref(`السلام عليكم، أرغب في التأكد من مقاس ${p.name.ar} في مساحتي.`))}" target="_blank" rel="noopener">${c.L('أرسل مقاساتي لمستشار على واتساب', 'Send my measurements to an adviser on WhatsApp')}</a></section>${sure(c, p)}</div>`;
};

/* after the order + the questions people ask about large pieces */
export const after = (c, p) => {
  const S = [
    [c.L('نؤكد طلبك', 'We confirm your order'), p.pre ? c.L('نتواصل معك على واتساب. الطلب المسبق يصل خلال 4 إلى 7 أشهر، ويُدفع نصف قيمته مقدمًا.', 'We contact you on WhatsApp. Pre-orders arrive in 4 to 7 months, with a 50% deposit.') : c.L('نتواصل معك على واتساب ونتفق على موعد يناسبك.', 'We contact you on WhatsApp and agree a time that suits you.')],
    [c.L('نوصلها ونركّبها', 'We deliver and install'), c.L('فريقنا يضعها في مكانها داخل الرياض. خارجها تعرف التكلفة قبل التوصيل.', 'Our team puts it in place in Riyadh. Elsewhere you know the cost before delivery.')],
    [c.L('تتأكد في بيتك', 'You decide at home'), c.L(`أمامك ${cfg.exchangeDays} أيام للاستبدال و${cfg.returnDays} أيام للإرجاع من يوم الاستلام.`, `You have ${cfg.exchangeDays} days to exchange and ${cfg.returnDays} days to return from the day it arrives.`)]];
  const [w, d, h] = cmOf(p);
  const A = [
    [c.L('كيف أدفع مبلغًا كبيرًا؟', 'How do I pay for a large order?'), p.price >= cfg.tamaraFrom ? c.L(`قسّمه على 4 دفعات مع تابي، أو حتى ${cfg.tamaraMonths} شهرًا مع تمارا، أو ادفع كاملًا بمدى أو Apple Pay أو فيزا أو ماستركارد. الموافقة على التقسيط تعود لتابي وتمارا.`, `Split it into 4 payments with Tabby, or over up to ${cfg.tamaraMonths} months with Tamara, or pay in full by mada, Apple Pay, Visa or Mastercard. Instalments are subject to approval by Tabby and Tamara.`) : c.L('قسّمه مع تابي أو تمارا، أو ادفع كاملًا بمدى أو Apple Pay أو فيزا أو ماستركارد.', 'Split it with Tabby or Tamara, or pay in full by mada, Apple Pay, Visa or Mastercard.')],
    ...(w && h ? [[c.L('ما مقاسها بالضبط؟', 'What are the exact dimensions?'), c.L(`العرض ${w} سم${d ? `، والعمق ${d} سم` : ''}، والارتفاع ${h} سم. صورة المقاس في معرض الصور تقارنها بشخص طوله 170 سم.`, `${w} cm wide${d ? `, ${d} cm deep` : ''} and ${h} cm high. The size picture in the gallery compares it with a person 170 cm tall.`)]] : []),
    [c.L('هل يختلف اللون عن الصورة؟', 'Will the colour match the photo?'), c.L('قد يختلف قليلًا حسب الإضاءة والشاشة. اطلب صورًا إضافية على واتساب، أو زرنا في المعرض.', 'It can vary slightly with light and screens. Ask for more photos on WhatsApp, or visit the showroom.')],
    [c.L('أسكن خارج الرياض، هل توصلون؟', 'I live outside Riyadh. Do you deliver?'), c.L('نعم، إلى جميع مناطق المملكة. نتواصل معك بتكلفة توصيل الأثاث قبل إرساله.', 'Yes, across Saudi Arabia. For furniture, we contact you with the delivery cost before it ships.')]];
  return `<section class="wrap aft" id="aft"><div><h2>${c.L('ماذا يحدث بعد طلبك؟', 'What happens after you order')}</h2><ol>${S.map(([a, b]) => `<li><strong>${a}</strong><p>${b}</p></li>`).join('')}</ol></div><div><h2>${c.L('أسئلة قبل الشراء', 'Before you buy')}</h2>${A.map(([q, a]) => `<details><summary>${q}${icon('down')}</summary><p>${a}</p></details>`).join('')}</div></section>`;
};

export const reviews = (c, p) => `<section class="wrap rvs" id="reviews" data-reviews="${p.id}">${head(c.L('تقييمات من اشتروها', 'Reviews from buyers'))}<div class="rv-b"><div class="rv-0"><p>${c.L('لا توجد تقييمات لهذه القطعة بعد', 'No reviews for this piece yet')}</p><small>${c.L('اشتريتها؟ رأيك يساعد من يفكر فيها الآن.', 'Bought it? Your opinion helps someone deciding now.')}</small><button class="btn btn-line" data-open="rv">${c.L('اكتب تقييمك', 'Write a review')}</button></div></div></section>
<dialog id="rv" class="dlg"><form id="rv-f" novalidate><button type="button" class="ic" data-x aria-label="${c.L('إغلاق', 'Close')}">${icon('x')}</button><h2>${c.L('قيّم القطعة', 'Rate this piece')}</h2><fieldset class="rv-s"><legend class="vh">${c.L('التقييم من 5', 'Rating out of 5')}</legend>${[5, 4, 3, 2, 1].map(n => `<input type="radio" name="stars" value="${n}" id="rv-${n}"><label for="rv-${n}" aria-label="${n} ${c.L('من 5', 'of 5')}">${icon('star')}</label>`).join('')}</fieldset><small class="err" data-se role="alert"></small>
<label class="f"><span>${c.L('اسمك كما يظهر للناس', 'Your name, as people will see it')}</span><input name="name" autocomplete="name" maxlength="40"><small class="err" role="alert"></small></label><label class="f"><span>${c.L('رأيك في القطعة', 'What you think of it')}</span><textarea name="text" rows="4" maxlength="800" placeholder="${c.L('الراحة، الخامة، المقاس، والتوصيل', 'Comfort, material, size and delivery')}"></textarea><small class="err" role="alert"></small></label>
<div class="f2"><label class="f"><span>${c.L('رقم الطلب (اختياري)', 'Order number (optional)')}</span><input name="order" inputmode="numeric" maxlength="10"></label><label class="f"><span>${c.L('جوال الطلب (اختياري)', 'Order mobile (optional)')}</span><input name="phone" type="tel" inputmode="numeric" maxlength="14"></label></div><small class="rv-n">${c.L('رقم الطلب مع الجوال يضيفان علامة «مشترٍ موثّق». ننشر كل تقييم بعد مراجعته، ولا يظهر رقمك لأحد.', 'The order number and mobile add a “Verified buyer” mark. Every review is checked before it is published, and your number is never shown.')}</small><button class="btn">${c.L('أرسل التقييم', 'Send review')}</button></form></dialog>`;

/* home: a pick for every corner, one tab per department */
export const picks = c => {
  const T = cats.map(k => [k, sorted(products.filter(p => p.cat === k.key && p.imgs.length && !p.out && !(k.key === 'fragrance' && p.brand === 'Côte Noire'))).sort((a, b) => b.imgs.some(b.isPhoto) - a.imgs.some(a.isPhoto)).filter((p, i, a) => a.findIndex(q => q.name.en.split(/ — |, | in /)[0] === p.name.en.split(/ — |, | in /)[0]) === i).slice(0, 4)]);
  return `<section class="wrap picks" data-tabs data-list="home-picks">${head(c.L('مختارات لكل ركن', 'Picks for every corner'), c.L('اختر القسم وشاهد أبرز قطعه', 'Choose a department and see its highlights'))}<div role="tablist">${T.map(([k], i) => `<button role="tab" id="t-h${i}" aria-controls="p-h${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${c.N(k)}</button>`).join('')}</div>${T.map(([k, ps], i) => `<div role="tabpanel" id="p-h${i}" aria-labelledby="t-h${i}"${i ? ' hidden' : ''}>${grid(c, ps, { cls: 'g4' })}<p class="more"><a class="btn btn-line" href="${c.u(k.key + '/')}">${c.L('عرض كل ', 'View all ')}${c.ar ? c.N(k) : c.N(k).toLowerCase()}</a></p></div>`).join('')}</section>`;
};

/* front view next to a person 170 cm tall, everything at one scale */
export const scaleShot = (c, p) => {
  const [w, d, h] = cmOf(p); if (!p.wa || !w || !h) return '';
  const H = Math.max(h, 170), W = w + 95, s = Math.min(300 / W, 230 / H), x0 = 200 - W * s / 2 + 8, y0 = 300, cm = c.L('سم', 'cm'), px = x0 + (w + 62) * s, k = 170 * s / 170, X = n => (n * k).toFixed(1);
  const man = `<g transform="translate(${px.toFixed(1)} ${(y0 - 170 * k).toFixed(1)}) scale(${k.toFixed(4)})"><path fill="#cdbb9d" d="M0 0a11.500 12.500 0 0 1 0 25a11.500 12.500 0 0 1 0-25ZM-9 28H9C18 28 23 33 24 42L28 86C28 91 21 92 20 87L15 52L14 92L12 165C12 170 2 170 2 165L0 104L-2 165C-2 170-12 170-12 165L-14 92L-15 52L-20 87C-21 92-28 91-28 86L-24 42C-23 33-18 28-9 28Z"/></g>`;
  return `<span class="shot dim"><svg viewBox="0 0 400 400" role="img" aria-label="${c.L(`المقاس مقارنةً بشخص طوله 170 سم`, 'Size compared with a person 170 cm tall')}"><path fill="none" stroke="#d8c9b0" d="M20 ${y0}H380"/>${man}<rect x="${x0.toFixed(1)}" y="${(y0 - h * s).toFixed(1)}" width="${(w * s).toFixed(1)}" height="${(h * s).toFixed(1)}" rx="3" fill="#fff" fill-opacity=".75" stroke="currentColor"/><path class="g" fill="none" d="M${x0.toFixed(1)} ${y0 + 16}h${(w * s).toFixed(1)}m0-5v10M${x0.toFixed(1)} ${y0 + 11}v10M${(x0 - 14).toFixed(1)} ${y0}v${(-h * s).toFixed(1)}m-5 0h10M${(x0 - 19).toFixed(1)} ${y0}h10"/><g fill="currentColor" font-size="15" text-anchor="middle" direction="${c.dir}"><text x="${(x0 + w * s / 2).toFixed(1)}" y="${y0 + 38}">${w} ${cm}</text><text transform="translate(${(x0 - 24).toFixed(1)} ${(y0 - h * s / 2).toFixed(1)}) rotate(-90)">${h} ${cm}</text><text x="${px.toFixed(1)}" y="${y0 + 38}" font-size="13" fill="#7f6236">170 ${cm}</text>${d ? `<text x="200" y="${y0 + 66}" font-size="14">${c.L('العمق', 'Depth')} ${d} ${cm}</text>` : ''}</g></svg></span>`;
};
