// The temporary campaign page: one folder that works on any host, without the rest of the site.
// node src/campaign.mjs            → writes campaign/
// node src/campaign.mjs --prices   → first reads today's prices and stock from the live store, then writes campaign/
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import cfg from './config.mjs';
import { ROOT, byId } from './lib/data.mjs';
import { copyFor } from './copy.mjs';
import { I } from './lib/icons.mjs';
import { esc } from './lib/ui.mjs';

const STORE = 'https://www.lamaisondoree.com/index.php?route=product/product&product_id=';
const PRICES = path.join(ROOT, 'src/data/campaign-prices.json');

/* what is on the page */
const BEST = ['457', '1087', '1851', '1089', '3736', '2214'];
const LEAD = '6786';                                    // the bouquet in the Côte Noire picture
const NOIRE = ['6793', '6632', '6453', '6635', '6451', '6628', '6784', '6609'];
const SET = cfg.set.items;                              // the Marina set, exactly as in its picture
const PIECES = ['1509', '1512', '97', '104', '1499', '113'];
const ALL = [...new Set([...BEST, LEAD, ...NOIRE, ...SET.map(([id]) => id), ...PIECES])];

/* prices and stock come from the live store, because that is what the customer pays */
if (process.argv.includes('--prices')) {
  const items = Object.fromEntries(ALL.map(id => [id, null])), run = promisify(execFile), left = [...ALL];
  const read = async id => {
    const { stdout: html } = await run('curl', ['-sSfL', '-m', '60', STORE + id], { maxBuffer: 2e7 });
    const price = html.match(/class="price-original"[^<]*<label>([\d,.]+)/)?.[1], stock = html.match(/class="outofstock">\s*([^<]+)/)?.[1].trim();
    if (!price || !stock) throw new Error(`No price or stock found for product ${id}`);
    items[id] = { price: +price.replace(/,/g, ''), stock };
  };
  await Promise.all([1, 2, 3, 4].map(async () => { while (left.length) await read(left.shift()); }));
  fs.writeFileSync(PRICES, JSON.stringify({ date: new Date().toISOString().slice(0, 10), items }, null, 1) + '\n');
}
const live = JSON.parse(fs.readFileSync(PRICES, 'utf8')).items;
const missing = ALL.filter(id => !live[id]);
if (missing.length) throw new Error(`No live price for ${missing.join(', ')}. Run with --prices.`);
const inStock = id => live[id].stock === 'متوفر';
const off = ALL.filter(id => !inStock(id));
if (off.length) console.log(`Left out, not in stock at the store: ${off.join(', ')}`);
const show = ids => ids.filter(inStock);

/* the folder carries its own copy of every file it uses */
const files = new Map();
const use = src => { const to = 'files/' + path.basename(src); files.set(to, src); return to; };
const photo = (id, alt = '') => { const k = `static/img/p/${id}-0`; return `<img src="${use(k + 's.webp')}" srcset="${use(k + 's.webp')} 440w, ${use(k + '.webp')} 900w" sizes="(max-width:760px) 45vw, 300px" alt="${esc(alt)}" width="440" height="440" loading="lazy" decoding="async">`; };
const scene = (k, w, h, alt = '', first) => `<img src="${use(`static/img/s/${k}.webp`)}" alt="${esc(alt)}" width="${w}" height="${h}"${first ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;

const num = n => n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const sar = n => `<span class="sar"><bdi>${num(n)}</bdi> ر.س</span>`;
const icon = n => `<svg viewBox="0 0 256 256" aria-hidden="true">${I[n]}</svg>`;
const name = id => byId[id].name.ar;
const size = id => { const d = byId[id].facts.dims?.filter(x => x && x !== '—'); return d ? `<bdi dir="ltr">${d.join(' × ')}</bdi> سم` : ''; };
const from = ids => sar(Math.min(...show(ids).map(id => live[id].price)));
const wa = t => `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(t)}`;
const ask = id => wa(`السلام عليكم، أرغب في طلب ${name(id)}، كود ${byId[id].sku}، بسعر ${num(live[id].price)} ر.س. أرجو تأكيد موعد التوصيل والتركيب.`);

const buy = (id, cls = 'btn') => `<a class="${cls}" href="${STORE}${id}" data-buy="${id}">اشترِها من المتجر</a>`;
const order = id => `<a class="btn line" href="${esc(ask(id))}" target="_blank" rel="noopener" data-wa="${id}">${icon('wa')}اطلبها عبر واتساب</a>`;
const card = (id, sub, action, brand) => `<li class="card"><span class="ph">${photo(id)}</span>${brand ? `<p class="brand" lang="en" dir="ltr">${esc(byId[id].brand)}</p>` : ''}<h3>${esc(name(id))}</h3><p class="sub">${sub}</p><p class="price">${sar(live[id].price)}</p>${action}</li>`;

const setReady = SET.every(([id]) => inStock(id));
const setTotal = SET.reduce((s, [id, q]) => s + live[id].price * q, 0);
const setAsk = wa(`السلام عليكم، أرغب في طلب جلسة Marina الكاملة:\n${SET.map(([id, q]) => `${q} × ${name(id)}، كود ${byId[id].sku}`).join('\n')}\nالإجمالي ${num(setTotal)} ر.س. أرجو تأكيد موعد التوصيل والتركيب.`);

const logo = fs.readFileSync(path.join(ROOT, 'src/logo.svg'), 'utf8').replace('<svg ', '<svg role="img" aria-label="La Maison Dorée" ');
const font = (fam, file, weight, range) => `@font-face{font-family:${fam};src:url(${use(`static/fonts/${file}.woff2`)}) format("woff2");font-weight:${weight};font-display:swap${range ? `;unicode-range:${range}` : ''}}`;
const AR = 'U+0600-06FF,U+0750-077F,U+200C-200E,U+2010-2011,U+FB50-FDFF,U+FE70-FEFC', LA = 'U+0000-00FF,U+0131,U+0152-0153,U+2000-200B,U+2012-206F,U+2122,U+2212';

const css = `${font('Readex', 'readex-pro-arabic-wght-normal', '160 700', AR)}
${font('Readex', 'readex-pro-latin-wght-normal', '160 700', LA)}
${font('Almarai', 'almarai-arabic-400-normal', 400, AR)}
${font('Almarai', 'almarai-latin-400-normal', 400, LA)}
${font('Almarai', 'almarai-arabic-700-normal', 700, AR)}
${font('Almarai', 'almarai-latin-700-normal', 700, LA)}
${font('Bodoni', 'bodoni-moda-latin-wght-normal', '400 900')}
:root{--ink:#000;--text:#1d1a17;--soft:#6b6259;--sand:#efe8dd;--line:#e0d6c7;--gold:#b8955f;--night:#0f0d0b;--pad:clamp(16px,4vw,56px);--d:Readex,"Segoe UI",sans-serif;--b:Almarai,"Segoe UI",sans-serif}
*,*::before,*::after{box-sizing:border-box;min-width:0}
html{scroll-behavior:smooth;scroll-padding-top:56px;-webkit-text-size-adjust:100%}
body{margin:0;font:400 16px/1.7 var(--b);color:var(--text);background:#fff}
h1,h2,h3,p,ul,ol{margin:0;padding:0}ul,ol{list-style:none}
img,svg{display:block;max-width:100%}img{height:auto}
a{color:inherit;text-decoration:none}
h1,h2{font-family:var(--d);font-weight:300;color:inherit;text-wrap:balance}
h2{font-size:clamp(28px,3.6vw,46px);line-height:1.3}
:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
.wrap{max-width:1320px;margin-inline:auto;padding-inline:var(--pad)}
.sar{white-space:nowrap}
.top{display:flex;align-items:center;justify-content:space-between;padding-block:14px}
.top svg{width:92px;height:auto}
.top a{display:flex;align-items:center;gap:8px;min-height:44px;font-size:15px}
.top a svg,.btn svg{width:22px;height:22px;fill:currentColor;flex:none}
.open{padding-bottom:20px}
.open h1{font-size:clamp(27px,4vw,54px);line-height:1.35;max-width:21ch;padding-top:4px}
.open p{color:var(--soft);padding-block:8px 20px;max-width:62ch}
.doors{display:flex;gap:6px;height:clamp(330px,56svh,580px)}
.doors a{position:relative;flex:1;overflow:hidden;color:#fff;background:var(--night);transition:flex-grow .5s cubic-bezier(.3,.7,.2,1)}
.doors img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:var(--at,50%) 50%}
.doors a::after{content:"";position:absolute;inset:40% 0 0;background:linear-gradient(transparent,rgba(12,9,6,.88))}
.doors a>span{position:absolute;z-index:1;inset:auto 0 0;padding:clamp(10px,2vw,26px);line-height:1.45}
.doors b{display:block;font:400 clamp(17px,2.3vw,31px)/1.35 var(--d)}
.doors small{font-size:clamp(13px,1.2vw,16px)}
.cn{font-family:Bodoni,Didot,serif!important;font-weight:400}
.tabs{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid var(--line)}
.tabs ul{display:flex;justify-content:space-between;max-width:620px}
.tabs a{display:flex;align-items:center;min-height:48px;font-size:15px;white-space:nowrap;border-bottom:2px solid transparent}
.tabs a[aria-current]{border-color:var(--ink);font-weight:700}
.sec{padding-block:clamp(48px,7vw,96px)}
.sec>.lead,.lead{color:var(--soft);max-width:60ch;padding-top:6px}
.cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:32px 14px;padding-top:28px}
.card{display:flex;flex-direction:column}
.ph{display:block;background:#fff;border:1px solid var(--line);overflow:hidden;margin-bottom:12px}
.ph img{width:100%;aspect-ratio:1;object-fit:contain}
.brand{font-size:13px;color:var(--soft);text-align:right}
.card h3,.pc h3{font:700 16px/1.5 var(--b);color:inherit}
.sub{font-size:14px;color:var(--soft);line-height:1.6;padding-block:2px 8px}
.price{font-size:17px;margin-top:auto;padding-bottom:10px}
.btn{display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:8px 12px;border:1px solid var(--ink);background:var(--ink);color:#fff;font-weight:700;font-size:15px;line-height:1.3;text-align:center;transition:background .2s,color .2s}
.btn:hover{background:#3a2f22}.btn.line{background:none;color:var(--ink)}.btn.line:hover{background:var(--sand)}
.night{background:var(--night);color:#f4ede1}
.night .lead,.night .sub,.night .brand{color:#c4b8a6}
.night .ph{border:0}
.night .btn{background:none;border-color:var(--gold);color:#fff}.night .btn:hover{background:var(--gold);color:#000}
.star{display:grid}
.star img{width:100%;height:100%;object-fit:cover;max-height:78svh}
.star div{padding:28px var(--pad) 0}
.star h2{text-align:right;font-size:clamp(46px,8vw,104px);line-height:1.05}
.star .lead{font-size:17px;padding-bottom:26px}
.star h3{font:400 21px/1.5 var(--d)}
.star .price{padding-block:4px 16px}

.note{font-size:14px;color:var(--soft);padding-top:28px;max-width:70ch}.night .note{color:#c4b8a6}
.out{background:var(--sand)}
.out .lead,.out .sub,.out .brand{color:#5c5349}
.set{display:grid;margin-top:28px;background:#fff}
.set>img{width:100%;height:100%;object-fit:cover}
.set>div{padding:22px clamp(16px,2.4vw,34px) 26px}
.set h3{font:400 24px/1.4 var(--d)}
.pc{display:flex;justify-content:space-between;gap:14px;padding-block:11px;border-bottom:1px solid var(--line);font-size:15px}
.pc small{display:block;color:var(--soft);font-size:14px}
.sum{display:flex;justify-content:space-between;align-items:baseline;padding-block:16px;font-size:18px;font-weight:700}
.alone{font:400 clamp(21px,2.2vw,28px)/1.4 var(--d);padding-top:52px}
.how{display:grid;gap:34px}
.how h3{font:400 21px/1.5 var(--d);padding-bottom:4px}
.how p{max-width:48ch}
.how a{text-decoration:underline;text-decoration-color:var(--gold);text-underline-offset:5px}
.foot{border-top:1px solid var(--line);padding-block:22px 32px;font-size:14px;color:var(--soft)}
@media(max-width:760px){.card .btn{font-size:14px;padding-inline:4px;gap:5px}.card .btn svg{width:18px;height:18px}}
@media(max-width:380px){.tabs a{font-size:14px}}
@media(min-width:761px){
.cards{grid-template-columns:repeat(3,minmax(0,1fr));gap:48px 24px}.cards.four{grid-template-columns:repeat(4,minmax(0,1fr))}
.doors{gap:10px}.tabs ul{max-width:1320px;justify-content:flex-start;gap:44px}
.star{grid-template-columns:1fr 1fr;align-items:center}.star .btn{max-width:320px}.star div{padding-block:40px;padding-inline:clamp(32px,6vw,96px)}
.set{grid-template-columns:1.5fr 1fr}.how{grid-template-columns:repeat(3,1fr)}
}
@media(hover:hover) and (min-width:761px){.doors a:hover,.doors a:focus-visible{flex-grow:1.35}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important}}`;

/* Meta events run on the store's own domain only, with the pixel the store already uses */
const js = `{
const P=${JSON.stringify(Object.fromEntries(ALL.map(id => [id, live[id].price])))},PIXEL=${JSON.stringify(cfg.pixels.meta)};
const real=/(^|\\.)lamaisondoree\\.com$/.test(location.hostname);
if(real&&PIXEL){const n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};window._fbq=n;n.push=n;n.loaded=true;n.version='2.0';n.queue=[];const s=document.createElement('script');s.async=true;s.src='https://connect.facebook.net/en_US/fbevents.js';document.head.append(s);fbq('init',PIXEL);fbq('track','PageView')}
/* the ad's own tags travel with the customer to the store */
const keep=[...new URLSearchParams(location.search)].filter(([k])=>/^(utm_\\w+|fbclid|gclid|gbraid|wbraid|ttclid|sccid)$/i.test(k));
for(const a of document.querySelectorAll('[data-buy]')){const u=new URL(a.href);for(const[k,v]of keep)u.searchParams.set(k,v);a.href=u}
document.addEventListener('click',e=>{const a=e.target.closest('[data-wa]');if(!a||!window.fbq)return;const ids=a.dataset.wa.split(',').filter(Boolean);fbq('track','Contact',ids.length?{content_type:'product',content_ids:ids,value:+a.dataset.value||P[ids[0]],currency:'SAR'}:{})});
const tabs=[...document.querySelectorAll('.tabs a')],on=new IntersectionObserver(l=>{for(const x of l)for(const t of tabs)if(t.hash==='#'+x.target.id)x.isIntersecting?t.setAttribute('aria-current','true'):t.removeAttribute('aria-current')},{rootMargin:'-30% 0px -69% 0px'});
for(const t of tabs)on.observe(document.querySelector(t.hash));
}`;

const hello = wa('السلام عليكم، عندي استفسار عن منتجاتكم.');
const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>La Maison Dorée | هدايا وعطور وجلسات خارجية</title>
<meta name="description" content="فوّاحات وهدايا، وزهور Côte Noire المعطّرة، وجلسات خارجية متكاملة مع توصيل وتركيب داخل الرياض.">
<meta name="robots" content="noindex"><meta name="theme-color" content="#ffffff">
<link rel="icon" href="${use('static/img/icon.svg')}" type="image/svg+xml">
<style>
${css}
</style></head>
<body>
<header class="wrap top">${logo}<a href="${esc(hello)}" target="_blank" rel="noopener" data-wa="">${icon('wa')}تواصل معنا</a></header>
<main>
<section class="wrap open"><h1>هدايا وعطور وجلسات خارجية لبيتٍ يستقبل ضيوفه</h1>
<p>الهدايا والزهور تشتريها من متجرنا مباشرة، والجلسات الخارجية تطلبها عبر واتساب.</p>
<div class="doors">
<a href="#best" style="--at:44%">${scene('k-scent', 880, 1100, '', 1)}<span><b>الأكثر مبيعًا</b><small>من ${from(BEST)}</small></span></a>
<a href="#cote-noire" style="--at:42%">${scene('h4m', 900, 1125, '', 1)}<span><b class="cn" lang="en">Côte Noire</b><small>من ${from([LEAD, ...NOIRE])}</small></span></a>
<a href="#outdoor" style="--at:30%">${scene('h3m', 900, 1125, '', 1)}<span><b>الجلسات الخارجية</b><small>من ${from([...SET.map(([id]) => id), ...PIECES])}</small></span></a>
</div></section>
<nav class="tabs" aria-label="أقسام الصفحة"><ul class="wrap"><li><a href="#best">الأكثر مبيعًا</a></li><li><a href="#cote-noire" lang="en">Côte Noire</a></li><li><a href="#outdoor">الجلسات الخارجية</a></li></ul></nav>

<section class="wrap sec" id="best"><h2>الأكثر مبيعًا</h2><p class="lead">فوّاحات وهدايا وقطع ضيافة اختارها عملاؤنا.</p>
<ul class="cards">${show(BEST).map(id => card(id, esc(copyFor(byId[id]).line[0]), buy(id), 1)).join('\n')}</ul>
<p class="note">الأسعار شاملة ضريبة القيمة المضافة. تعرض سلة المتجر السعر قبل الضريبة.</p></section>

<section class="night" id="cote-noire"><div class="star">${scene('noirem', 900, 1100, name(LEAD))}<div><h2 class="cn" lang="en" dir="ltr">Côte Noire</h2><p class="lead">ورود فرنسية معطّرة بملمس طبيعي وجمال لا يذبل.</p>${inStock(LEAD) ? `<h3>${esc(name(LEAD))}</h3><p class="price">${sar(live[LEAD].price)}</p>${buy(LEAD)}` : ''}</div></div>
<div class="wrap sec"><ul class="cards four">${show(NOIRE).map(id => card(id, byId[id].facts.includes ? `معها ${esc(byId[id].facts.includes.ar)}` : '', buy(id))).join('\n')}</ul>
<p class="note">الأسعار شاملة ضريبة القيمة المضافة. تعرض سلة المتجر السعر قبل الضريبة.</p></div></section>

<section class="out" id="outdoor"><div class="wrap sec"><h2>الجلسات الخارجية</h2><p class="lead">للحوش والسطح والشرفة، من Indian Ocean، مع توصيل وتركيب داخل الرياض.</p>
${setReady ? `<div class="set">${scene('setm', 1200, 814, 'جلسة Marina الكاملة على شرفة: أريكة وكرسيان وطاولة قهوة وصندوق وسائد')}<div><h3>جلسة Marina الكاملة</h3><ul>${SET.map(([id, q]) => `<li class="pc"><span>${esc(name(id))}${q > 1 ? ` <bdi dir="ltr">× ${q}</bdi>` : ''}<small>${size(id)}</small></span>${sar(live[id].price * q)}</li>`).join('')}</ul><p class="sum"><span>إجمالي الجلسة</span>${sar(setTotal)}</p><a class="btn" href="${esc(setAsk)}" target="_blank" rel="noopener" data-wa="${SET.map(([id]) => id).join()}" data-value="${setTotal}">${icon('wa')}اطلب الجلسة عبر واتساب</a></div></div>` : ''}
<h3 class="alone">أو اختر قطعتك</h3>
<ul class="cards">${show(PIECES).map(id => card(id, size(id), order(id))).join('\n')}</ul></div></section>

<section class="wrap sec how" aria-label="الطلب والتواصل">
<div><h3>الهدايا والعطور والزهور</h3><p>زر الشراء يفتح القطعة في متجر La Maison Dorée. أضفها إلى السلة وأكمل الدفع هناك.</p></div>
<div><h3>الجلسات الخارجية</h3><p>زر واتساب يفتح محادثة فيها اسم القطعة وكودها وسعرها. نؤكد معك الموعد والدفع قبل التوصيل.</p></div>
<div><h3>زوروا المعرض</h3><p><a href="${esc(cfg.mapUrl)}" target="_blank" rel="noopener">${cfg.address.ar}</a><br><a href="tel:+${cfg.whatsapp}"><bdi dir="ltr">${cfg.phone}</bdi></a></p></div>
</section></main>
<footer class="wrap foot">© ${new Date().getFullYear()} La Maison Dorée</footer>
<script>
${js}
</script>
</body></html>
`;

const dir = path.join(ROOT, 'campaign');
fs.mkdirSync(path.join(dir, 'files'), { recursive: true });
for (const [to, src] of files) fs.copyFileSync(path.join(ROOT, src), path.join(dir, to));
fs.writeFileSync(path.join(dir, 'index.html'), html);
const stale = fs.readdirSync(path.join(dir, 'files')).filter(f => !files.has('files/' + f));
if (stale.length) console.log(`Left over from an earlier build: ${stale.join(', ')}`);
console.log(`campaign/index.html, ${files.size} files`);
