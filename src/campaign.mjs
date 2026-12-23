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
import { esc, pay } from './lib/ui.mjs';

const STORE = 'https://www.lamaisondoree.com/index.php?route=product/product&product_id=';
const PRICES = path.join(ROOT, 'src/data/campaign-prices.json');

/* what is on the page */
const BUDGET = [['all', 'كل الميزانيات', 0, 1e9], ['a', 'أقل من 500 ر.س', 0, 500], ['b', 'من 500 إلى 1,500 ر.س', 500, 1500], ['c', 'أكثر من 1,500 ر.س', 1500, 1e9]];
const SECOND = { 3736: '1', 6786: 'x', 6632: 'x', 6453: 'x', 6635: 'x', 6784: '1', 6438: '1', 1509: '1' };   // the second picture of a card, of the same single piece in the same colour
const BEST = ['457', '1087', '1851', '1089', '3736', '2214'];
const LEAD = '6786';                                    // the bouquet in the Côte Noire picture
const NOIRE = ['6793', '6632', '6453', '6635', '6451', '6628', '6784', '6609', '6438', '6620', '6789', '6430'];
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
const pics = id => [`p/${id}-0`, ...(SECOND[id] ? [`p/${id}-${SECOND[id]}`] : [])].map(k => [use(`static/img/${k}s.webp`), use(`static/img/${k}.webp`), byId[id].isPhoto(k) ? 1 : 0]);
const photo = ([s, l, full], cls = '') => `<img src="${s}" srcset="${s} 440w, ${l} 900w" sizes="(max-width:760px) 46vw, 380px" alt="" width="440" height="440" loading="lazy" decoding="async" class="${full ? 'full ' : ''}${cls}">`;
const scene = (k, w, h, alt = '', first) => `<img src="${use(`static/img/s/${k}.webp`)}" alt="${esc(alt)}" width="${w}" height="${h}"${first ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;

const num = n => n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const sar = n => `<span class="sar"><bdi>${num(n)}</bdi> ر.س</span>`;
const icon = n => `<svg class="i" viewBox="0 0 256 256" aria-hidden="true">${I[n]}</svg>`;
const name = id => byId[id].name.ar;
const dims = id => byId[id].facts.dims?.filter(x => x && x !== '—').join(' × ');
const size = id => (dims(id) ? `<bdi dir="ltr">${dims(id)}</bdi> سم` : '');
const from = ids => sar(Math.min(...show(ids).map(id => live[id].price)));
const wa = t => `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(t)}`;
const ask = id => wa(`السلام عليكم، أرغب في طلب ${name(id)}، كود ${byId[id].sku}، بسعر ${num(live[id].price)} ر.س. أرجو تأكيد موعد التوصيل والتركيب.`);
const gift = id => !byId[id].wa;                        // paid at the store; the rest is ordered on WhatsApp

const link = (href, attrs, text, i, cls = 'btn') => `<a class="${cls}" href="${esc(href)}" ${attrs}><span>${text}</span>${icon(i)}</a>`;
const out = 'target="_blank" rel="noopener"';
const cta = id => (gift(id) ? link(STORE + id, `data-buy="${id}"`, 'اطلب الآن', 'prev') : link(ask(id), `${out} data-wa="${id}"`, 'اطلب عبر واتساب', 'wa'));

/* ratings: real reviews from the config only. On the GitHub preview the script shows samples, with a notice */
const rating = id => { const r = cfg.reviews.filter(x => x.id === id); return r.length ? [(r.reduce((a, x) => a + x.stars, 0) / r.length).toFixed(1), r.length] : null; };
const stars = id => { const r = rating(id); return `<span class="rt" data-rt="${id}"${r ? '' : ' hidden'}>${r ? `<bdi>${r[0]}</bdi>${icon('star')}<span class="vh">من 5، ${r[1]} تقييم</span>` : ''}</span>`; };
const four = id => (gift(id) && live[id].price >= 400 ? `<p class="four">أو 4 × <bdi>${num(Math.round(live[id].price * 25) / 100)}</bdi> مع تابي</p>` : '');
const card = (id, sub, brand) => { const g = pics(id); return `<li class="card" data-price="${live[id].price}"><button class="ph${g[1] ? ' two' : ''}" data-view="${id}" tabindex="-1" aria-hidden="true">${g.map((x, i) => photo(x, i ? 'b' : 'a')).join('')}</button><div class="cb">${brand ? `<p class="brand" lang="en">${esc(byId[id].brand)}</p>` : ''}<div class="nm"><h3><button data-view="${id}">${esc(name(id))}</button></h3>${stars(id)}</div><p class="sub">${sub}</p><div class="buy"><p class="price">${sar(live[id].price)}</p>${four(id)}${cta(id)}</div></div></li>`; };

/* the detail sheet that opens from every card */
const about = id => { const p = byId[id], box = /علبة/.test(p.facts.includes?.ar || ''); return p.sub === 'cote-noire' ? `زهور بملمس طبيعي وعطر ناعم يدوم، تناسب المدخل والصالة وطاولة الطعام.${box ? ' تصل في علبة جاهزة للإهداء.' : ''}` : copyFor(p).desc[0]; };
const facts = id => { const f = byId[id].facts; return [['المقاس', dims(id) && `${dims(id)} سم`], ['الحجم', f.size?.ar], ['الرائحة', f.scent?.ar], ['الخامة', f.material?.ar], ['اللون', f.colorname?.ar], ['الصنع', f.origin?.ar], ['معها', f.includes?.ar], ['الكود', byId[id].sku]].filter(x => x[1]); };
const cardIds = [...new Set([...BEST, LEAD, ...NOIRE, ...SET.map(([id]) => id), ...PIECES])].filter(inStock);
const data = Object.fromEntries(cardIds.map(id => [id, { n: name(id), b: byId[id].brand, t: about(id), f: facts(id), p: live[id].price, q: four(id), g: pics(id), a: cta(id), s: gift(id) ? 1 : 0 }]));

const setReady = SET.every(([id]) => inStock(id));
const setTotal = SET.reduce((s, [id, q]) => s + live[id].price * q, 0);
const setAsk = wa(`السلام عليكم، أرغب في طلب جلسة Marina الكاملة:\n${SET.map(([id, q]) => `${q} × ${name(id)}، كود ${byId[id].sku}`).join('\n')}\nالإجمالي ${num(setTotal)} ر.س. أرجو تأكيد موعد التوصيل والتركيب.`);
const hello = wa('السلام عليكم، عندي استفسار عن منتجاتكم.');
const visit = wa('السلام عليكم، هل جلسة Marina معروضة في معرضكم؟ أرغب في رؤيتها قبل الطلب.');

const FAQ = [
  ['كيف أطلب الهدايا والعطور والزهور؟', 'اضغط «اطلب الآن» لتفتح القطعة في متجر La Maison Dorée، ثم أضفها إلى السلة وأكمل الدفع هناك.'],
  ['كيف أطلب الجلسات الخارجية؟', 'اضغط «اطلب عبر واتساب» لتفتح محادثة فيها اسم القطعة وكودها وسعرها. نؤكد معك الموعد وطريقة الدفع قبل التوصيل.'],
  ['هل الأسعار شاملة الضريبة؟', 'نعم. سلة المتجر تعرض السعر قبل الضريبة، ولهذا يظهر فيها رقم أقل من السعر هنا.'],
  ['هل توصّلون خارج الرياض؟', 'نعم. للأثاث نتفق معك على تكلفة التوصيل قبل الإرسال. التركيب متاح داخل الرياض.'],
  [`هل يمكنني الاستبدال أو الإرجاع؟`, `الاستبدال خلال ${cfg.exchangeDays} أيام من الاستلام والإرجاع خلال ${cfg.returnDays} أيام، والقطعة بحالتها الأصلية وفي علبتها. العطور والشموع لا تُستبدل بعد فتحها.`],
];
const NAV = [['best', 'الأكثر مبيعًا', 'star'], ['cote-noire', 'Côte Noire', 'gift'], ['outdoor', 'الجلسات الخارجية', 'couch']];
const nav = short => NAV.map(([h, t, i]) => `<a href="#${h}"${h === 'cote-noire' ? ' lang="en"' : ''}>${short ? icon(i) : ''}<span>${short && h === 'outdoor' ? 'الجلسات' : t}</span></a>`).join('');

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
:root{--ink:#000;--text:#1d1a17;--soft:#665d54;--tint:#f5f1ea;--beige:#e6d5b8;--line:#e0d6c7;--gold:#b8955f;--night:#100e0c;--r:6px;--pad:clamp(14px,4vw,56px);--d:Readex,"Segoe UI",sans-serif;--b:Almarai,"Segoe UI",sans-serif;--ease:cubic-bezier(.3,.7,.2,1)}
*,*::before,*::after{box-sizing:border-box;min-width:0}
html{scroll-behavior:smooth;scroll-padding-top:16px;-webkit-text-size-adjust:100%}
body{margin:0;font:400 16px/1.7 var(--b);color:var(--text);background:#fff}
h1,h2,h3,p,ul,ol,dl,dd{margin:0;padding:0}ul,ol{list-style:none}
img,svg{display:block;max-width:100%}img{height:auto}
a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:inherit}
[hidden]{display:none!important}
h1,h2{font-family:var(--d);font-weight:300;color:inherit;text-wrap:balance}
h2{font-size:clamp(28px,3.4vw,44px);line-height:1.3}
:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.wrap{max-width:1360px;margin-inline:auto;padding-inline:var(--pad)}
.i{width:22px;height:22px;fill:currentColor;flex:none}.i .d{opacity:.25}
.sar{white-space:nowrap}
.cn{font-family:Bodoni,Didot,serif!important;font-weight:400}
.demo{background:#efe0c0;color:#3c2c10;font-size:14px;text-align:center;padding:7px 14px}

/* order button: beige fills it from the reading side, the icon steps forward. A tap on a phone does the same */
.btn{position:relative;isolation:isolate;overflow:hidden;display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:8px 14px;border:1px solid var(--ink);border-radius:4px;background:var(--ink);color:#fff;font-weight:700;font-size:15px;line-height:1.3;transition:color .25s,border-color .25s,background 0s,transform .15s}
.btn::before{content:"";position:absolute;inset:-1px;z-index:-1;background:var(--beige);transform:scaleX(0);transform-origin:left;transition:transform .38s var(--ease)}
.btn .i{width:19px;height:19px;transition:transform .38s var(--ease)}
.btn:active{transform:scale(.975)}
.btn:active,.btn:focus-visible{color:#000;border-color:var(--beige)}
.btn:active::before,.btn:focus-visible::before{transform:none;transform-origin:right}
@media(hover:hover){.btn:hover{color:#000;border-color:var(--beige);background:var(--beige);transition-delay:0s,0s,.34s,0s}.btn:hover::before{transform:none;transform-origin:right}.btn:hover .i{transform:translateX(-5px)}}

/* header */
.bar{background:var(--night);color:#efe6d8;font-size:14px}
.bar .wrap{display:flex;justify-content:space-between;gap:16px;min-height:36px;align-items:center}
.hd{background:#fff;border-bottom:1px solid var(--line);z-index:20}
.hd .wrap{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding-block:10px}
.hd nav{display:none}
.hd .logo svg{width:92px;height:auto}.hd .logo{grid-column:2}
.hd .talk{justify-self:end;display:flex;align-items:center;gap:8px;min-height:44px;font-size:15px;grid-column:3}
.hd .talk span{display:none}

/* opening */
.open{padding-top:22px}
.open h1{font-size:clamp(27px,3.9vw,52px);line-height:1.35;max-width:22ch}
.open>div>p{color:var(--soft);max-width:46ch;padding-top:6px}
.doors{display:flex;gap:6px;height:clamp(350px,56svh,600px);margin-top:18px}
.doors a{position:relative;flex:1;overflow:hidden;border-radius:var(--r);color:#fff;background:var(--night);transition:flex-grow .5s var(--ease)}
.doors img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:var(--at,50%) 50%}
.doors a::after{content:"";position:absolute;inset:35% 0 0;background:linear-gradient(transparent,rgba(12,9,6,.9))}
.doors a>span{position:absolute;z-index:1;inset:auto 0 0;padding:clamp(10px,2vw,28px);line-height:1.45}
.doors b{display:block;font:400 clamp(17px,2.4vw,32px)/1.35 var(--d)}
.doors small{display:block;font-size:clamp(13px,1.2vw,16px)}
.doors i{display:flex;align-items:center;justify-content:center;min-height:40px;margin-top:10px;border-radius:4px;background:var(--beige);color:#000;font:700 14px/1 var(--b);max-width:170px}
.facts ul{display:grid;grid-template-columns:1fr 1fr;gap:14px 12px;padding-block:22px 30px}
.facts li{display:flex;align-items:center;gap:10px;font-size:15px;line-height:1.45}
.facts .i{width:28px;height:28px;color:#7f6236}

/* sections and cards */
.sec{padding-block:clamp(44px,6vw,84px)}
.lead{color:var(--soft);max-width:60ch;padding-top:4px}
.tint{background:var(--tint)}
.cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding-top:24px}
.card{display:flex;flex-direction:column;background:#fff;color:var(--text);border-radius:var(--r);overflow:hidden;transition:box-shadow .3s}
.ph{position:relative;display:block;width:100%;aspect-ratio:1;overflow:hidden}
.ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;padding:5%;transition:opacity .4s}
.ph img.full{object-fit:cover;padding:0}
.ph .b{opacity:0}
.cb{display:flex;flex-direction:column;flex:1;padding:4px 12px 12px}
.brand{font-size:13px;color:var(--soft);line-height:1.5;text-align:right}
.nm{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
.nm h3{font:700 16px/1.5 var(--b)}
.rt{display:inline-flex;align-items:center;gap:3px;flex:none;font-size:14px;line-height:24px;color:var(--soft)}
.rt .i{width:15px;height:15px;color:#c08a2c;margin-top:-2px}
.sub{font-size:14px;color:var(--soft);line-height:1.55;padding-top:2px}
.buy{margin-top:auto;padding-top:10px}
.price{font-size:19px;font-weight:700;line-height:1.4}
.four{font-size:13px;color:var(--soft);line-height:1.5}
.buy .btn,.sheet .btn{margin-top:10px}
@media(hover:hover){.card:hover{box-shadow:0 14px 34px -18px rgba(60,42,16,.45)}.two:hover .a,.card:hover .two .a{opacity:0}.card:hover .two .b{opacity:1}.nm h3 button:hover{text-decoration:underline;text-underline-offset:5px;text-decoration-color:var(--gold)}}

/* Côte Noire */
.night{background:var(--night);color:#f4ede1}.night .lead{color:#c9bdab}
.star{display:grid}
.star>img{width:100%;height:100%;object-fit:cover;max-height:78svh}
.star>div{padding:26px var(--pad) 0}
.star h2{text-align:right;font-size:clamp(46px,7.6vw,100px);line-height:1.05}
.star .lead{font-size:17px;padding-bottom:22px}
.star h3{font:400 21px/1.5 var(--d)}.star .nm{justify-content:flex-start;gap:14px}.star .rt{color:#e9dcc6;line-height:32px}.star .rt .i{color:#dcae5a}
.star .four{color:#c9bdab}
.night .star .btn{background:var(--beige);border-color:var(--beige);color:#000;margin-top:16px}
.night .star .btn::before{background:#fff}
.chips{display:flex;gap:8px;overflow-x:auto;margin-inline:calc(var(--pad)*-1);padding:2px var(--pad);scrollbar-width:none}
.chips button{flex:none;min-height:44px;padding-inline:16px;border:1px solid #57493a;border-radius:22px;font-size:15px;transition:background .2s,color .2s}
.chips [aria-pressed=true]{background:var(--beige);border-color:var(--beige);color:#000}

/* outdoor */
.set{display:grid;margin-top:24px;background:#fff;border-radius:var(--r);overflow:hidden}
.set>img{width:100%;height:100%;object-fit:cover}
.set>div{padding:20px clamp(16px,2.4vw,34px) 22px}
.set h3{font:400 24px/1.4 var(--d)}
.pc{display:flex;justify-content:space-between;gap:14px;padding-block:10px;border-bottom:1px solid var(--line);font-size:15px}
.pc small{display:block;color:var(--soft);font-size:14px}
.sum{display:flex;justify-content:space-between;align-items:baseline;padding-block:14px;font-size:19px;font-weight:700}
.see{display:flex;align-items:center;justify-content:center;min-height:44px;margin-top:6px;font-size:15px;text-decoration:underline;text-decoration-color:var(--gold);text-underline-offset:6px}
.alone{font:400 clamp(21px,2.2vw,28px)/1.4 var(--d);padding-top:44px}

/* questions and showroom */
.last{display:grid;gap:44px}
.last details{border-bottom:1px solid var(--line)}
.last summary{display:flex;justify-content:space-between;align-items:center;gap:14px;min-height:58px;font-weight:700;cursor:pointer;list-style:none}
.last summary::-webkit-details-marker{display:none}
.last summary .i{transition:transform .25s}.last [open] summary .i{transform:rotate(180deg)}
.last details p{padding-bottom:18px;max-width:62ch;color:var(--soft)}
.last h2{padding-bottom:12px}
.room{background:var(--tint);border-radius:var(--r);overflow:hidden;align-self:start}
.room>img{width:100%;aspect-ratio:1.7;object-fit:cover}
.room>div{padding:20px clamp(16px,2.4vw,30px) 24px}
.room h2{font-size:26px;padding-bottom:4px}.room p{color:var(--soft);padding-bottom:14px}
.ft{background:var(--night);color:#d9cebd;font-size:15px}
.ft .wrap{display:grid;gap:20px;padding-block:34px}
.ft a{display:inline-flex;align-items:center;min-height:44px;margin-inline-end:22px}
.ft svg.i{margin-inline-end:8px}
.pays{display:inline-flex;gap:6px;flex-wrap:wrap;direction:ltr}
.pl{display:inline-flex;align-items:center;justify-content:center;gap:3px;height:28px;min-width:46px;padding:0 7px;background:#fff;border-radius:4px;font:700 12px/1 Arial,sans-serif;color:#000}
.pl-apple svg{width:11px}.pl-visa svg{width:32px}.pl-mc svg{height:17px}.pl-mada svg{height:14px}.pl-mada span{display:grid;font-size:9px}.pl-mada i{font-style:normal}.pl-tabby{background:#3bffc1}

/* phone bar */
.tabs{position:fixed;inset:auto 0 0;z-index:20;display:grid;grid-template-columns:repeat(4,1fr);background:#fff;border-top:1px solid var(--line);padding-bottom:env(safe-area-inset-bottom)}
.tabs a{display:grid;justify-items:center;align-content:center;gap:2px;min-height:60px;font-size:13px;line-height:1.3;color:var(--soft);border-top:2px solid transparent;margin-top:-1px}
.tabs a[aria-current]{color:#000;border-color:var(--gold)}

/* detail sheet */
.sheet{width:min(980px,100%);max-width:none;max-height:92dvh;margin:auto auto 0;padding:0;border:0;border-radius:12px 12px 0 0;color:var(--text);background:#fff;overflow:auto;overscroll-behavior:contain}
.sheet::backdrop{background:rgba(16,14,12,.6)}
.sheet[open]{animation:up .32s var(--ease)}@keyframes up{from{transform:translateY(40px);opacity:0}}
.sheet .x{position:absolute;z-index:2;inset-block-start:10px;inset-inline-end:10px;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#fff}
.gal{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;background:#fff}
.gal img{flex:0 0 100%;width:100%;aspect-ratio:1.05;object-fit:contain;padding:4%;scroll-snap-align:center}.gal img.full{object-fit:cover;padding:0}
.gal.two img{flex-basis:92%}
.info{padding:16px 18px 0}
.info h2{font-size:24px;font-weight:400}
.info .t{padding-block:8px 10px;color:var(--soft)}
.info dl{border-top:1px solid var(--line)}
.info dl div{display:flex;gap:14px;padding-block:8px;border-bottom:1px solid var(--line);font-size:15px}
.info dt{width:74px;flex:none;color:var(--soft)}
.go{position:sticky;bottom:0;background:#fff;padding-block:12px 16px}
.go small{display:block;font-size:13px;color:var(--soft);padding-top:8px}

@media(max-width:760px){body{padding-bottom:60px}.doors{height:clamp(320px,49svh,460px)}.bar .addr{display:none}.bar .wrap{justify-content:center}.cb{padding-inline:10px}.nm h3{font-size:15px}.nm{gap:5px}.buy .btn{font-size:14px;padding-inline:6px;gap:6px}.doors i{font-size:13px}}
@media(min-width:761px){
html{scroll-padding-top:84px}
.tabs{display:none}
.hd{position:sticky;top:0}.hd .wrap{padding-block:8px}.hd nav{display:flex;gap:clamp(16px,2.4vw,36px);font-weight:700;font-size:15px;grid-column:1;grid-row:1}.hd .talk span{display:inline}
.hd nav a{display:flex;align-items:center;min-height:44px;border-bottom:2px solid transparent}.hd nav a:hover,.hd nav a[aria-current]{border-color:var(--gold)}
.open{padding-top:34px}.open>div:first-child{display:grid;grid-template-columns:1.4fr 1fr;gap:40px;align-items:end}
.doors{gap:12px;margin-top:26px}.doors i{min-height:44px}
.facts ul{grid-template-columns:repeat(4,1fr);padding-block:30px}.facts li{justify-content:center}
.cards{grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;padding-top:32px}.cards.four-up{grid-template-columns:repeat(4,minmax(0,1fr))}
.cb{padding:6px 20px 20px}
.star{grid-template-columns:1fr 1fr;align-items:center}.star>div{padding-block:40px;padding-inline:clamp(32px,6vw,96px)}.star .btn{max-width:300px}
.set{grid-template-columns:1.45fr 1fr}.last{grid-template-columns:1.35fr 1fr;gap:72px}
.ft .wrap{grid-template-columns:1fr auto;align-items:center}
.sheet{margin:auto;border-radius:var(--r)}.sheet>div{display:grid;grid-template-columns:1fr 1fr;align-items:start}.gal{position:sticky;top:0}.gal img{aspect-ratio:.86}.info{padding:30px 32px 0}.info h2{padding-inline-end:36px}
}
@media(min-width:761px) and (max-width:1080px){.cards.four-up{grid-template-columns:repeat(3,minmax(0,1fr))}.hd .talk span{display:none}}
@media(hover:hover) and (min-width:761px){.doors a:hover,.doors a:focus-visible{flex-grow:1.3}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*,*::before{transition:none!important;animation:none!important}}`;

const js = `{
const D=${JSON.stringify(data).replace(/</g, '\\u003c')},PIXEL=${JSON.stringify(cfg.pixels.meta)};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
/* Meta events run on the store's own domain only, with the pixel the store already uses */
const real=/(^|\\.)lamaisondoree\\.com$/.test(location.hostname);
if(real&&PIXEL){const n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};window._fbq=n;n.push=n;n.loaded=true;n.version='2.0';n.queue=[];const s=document.createElement('script');s.async=true;s.src='https://connect.facebook.net/en_US/fbevents.js';document.head.append(s);fbq('init',PIXEL);fbq('track','PageView')}
const track=(e,ids,value)=>window.fbq&&fbq('track',e,ids.length?{content_type:'product',content_ids:ids,value,currency:'SAR'}:{});
/* sample ratings, on the GitHub preview only, never on a page customers see */
if(/(^|\\.)github\\.io$/.test(location.hostname)){for(const e of $$('[data-rt]'))if(e.hidden){const h=[...e.dataset.rt].reduce((a,c)=>(a*31+c.charCodeAt(0))%9973,7);e.innerHTML='<bdi>'+(4.3+h%6/10).toFixed(1)+'</bdi>${icon('star')}<span class="vh">من 5، مثال</span>';e.hidden=false}
document.body.insertAdjacentHTML('afterbegin','<p class="demo">معاينة: التقييمات أمثلة للشكل فقط، ولا تظهر في نسخة العملاء.</p>')}
/* the ad's own tags travel with the customer to the store */
const keep=[...new URLSearchParams(location.search)].filter(([k])=>/^(utm_\\w+|fbclid|gclid|gbraid|wbraid|ttclid|sccid)$/i.test(k));
const tag=r=>{for(const a of $$('[data-buy]',r)){const u=new URL(a.href);for(const[k,v]of keep)u.searchParams.set(k,v);a.href=u}};tag(document);
/* detail sheet: from a card, or straight from an ad with #p-457 at the end of the link */
const sheet=$('.sheet'),put=$('div',sheet);
const view=id=>{const p=D[id];if(!p)return;const r=$('[data-rt="'+id+'"]');
put.innerHTML='<div class="gal'+(p.g[1]?' two':'')+'" tabindex="0" aria-label="صور القطعة">'+p.g.map(g=>'<img src="'+g[1]+'" alt=""'+(g[2]?' class="full"':'')+'>').join('')+'</div><div class="info"><p class="brand" lang="en">'+p.b+'</p><h2 id="sheet-t">'+p.n+'</h2>'+(r&&!r.hidden?'<span class="rt">'+r.innerHTML+'</span>':'')+'<p class="t">'+p.t+'</p><dl>'+p.f.map(f=>'<div><dt>'+f[0]+'</dt><dd>'+(/^[\\\\d. ×]+/.test(f[1])&&f[0]==='المقاس'?'<bdi dir="ltr">'+f[1].replace(' سم','')+'</bdi> سم':f[1])+'</dd></div>').join('')+'</dl><div class="go"><p class="price"><span class="sar"><bdi>'+p.p.toLocaleString('en-US',{minimumFractionDigits:p.p%1?2:0})+'</bdi> ر.س</span></p>'+p.q+p.a+'<small>'+(p.s?'السعر شامل الضريبة. تكمل الدفع في متجرنا.':'السعر شامل الضريبة. نؤكد معك الموعد والدفع في المحادثة.')+'</small></div></div>';
tag(put);sheet.showModal();sheet.scrollTop=0;track('ViewContent',[id],p.p)};
document.addEventListener('click',e=>{const v=e.target.closest('[data-view]');if(v)return view(v.dataset.view);
if(e.target===sheet||e.target.closest('.sheet .x'))return sheet.close();
const a=e.target.closest('[data-wa]');if(a){const ids=a.dataset.wa.split(',').filter(Boolean);track('Contact',ids,+a.dataset.value||D[ids[0]]?.p)}
const c=e.target.closest('.chips button');if(c){for(const b of $$('.chips button'))b.setAttribute('aria-pressed',b===c);const[lo,hi]=c.dataset.r.split('-').map(Number);let n=0;for(const k of $$('#noire-list .card')){const on=+k.dataset.price>=lo&&+k.dataset.price<hi;k.hidden=!on;n+=on}$('#noire-n').textContent=n+' قطع'}});
const jump=()=>{const m=location.hash.match(/^#p-(\\w+)$/);if(m)view(m[1])};jump();addEventListener('hashchange',jump);
const tabs=$$('.hd nav a,.tabs a[href^="#"]'),on=new IntersectionObserver(l=>{for(const x of l)for(const t of tabs)if(t.hash==='#'+x.target.id)x.isIntersecting?t.setAttribute('aria-current','true'):t.removeAttribute('aria-current')},{rootMargin:'-30% 0px -69% 0px'});
for(const s of $$('main section[id]'))on.observe(s);
}`;

const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>La Maison Dorée | هدايا وعطور وجلسات خارجية</title>
<meta name="description" content="فوّاحات وهدايا، وزهور Côte Noire المعطّرة، وجلسات خارجية متكاملة مع توصيل وتركيب داخل الرياض.">
<meta name="robots" content="noindex"><meta name="theme-color" content="#100e0c">
<link rel="icon" href="${use('static/img/icon.svg')}" type="image/svg+xml">
<link rel="preload" href="${use('static/fonts/readex-pro-arabic-wght-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<style>
${css}
</style></head>
<body>
<div class="bar"><div class="wrap"><span>توصيل وتركيب داخل الرياض</span><a class="addr" href="${esc(cfg.mapUrl)}" ${out}>معرضنا في حي حطين، الرياض</a></div></div>
<header class="hd"><div class="wrap"><nav aria-label="أقسام الصفحة">${nav()}</nav><span class="logo">${logo}</span><a class="talk" href="${esc(hello)}" ${out} data-wa="" aria-label="تواصل معنا عبر واتساب">${icon('wa')}<span>تواصل معنا</span></a></div></header>
<main>
<section class="wrap open"><div><h1>هدايا وعطور وجلسات خارجية لبيتٍ يستقبل ضيوفه</h1><p>قطع أصلية من Baobab وCôte Noire وIndian Ocean، تختارها هنا وتصل إلى بيتك.</p></div>
<div class="doors">
<a href="#best" style="--at:44%">${scene('k-scent', 880, 1100, '', 1)}<span><b>الأكثر مبيعًا</b><small>من ${from(BEST)}</small><i>تسوّق</i></span></a>
<a href="#cote-noire" style="--at:42%">${scene('h4m', 900, 1125, '', 1)}<span><b class="cn" lang="en">Côte Noire</b><small>من ${from([LEAD, ...NOIRE])}</small><i>تسوّق</i></span></a>
<a href="#outdoor" style="--at:30%">${scene('h3m', 900, 1125, '', 1)}<span><b>الجلسات الخارجية</b><small>من ${from([...SET.map(([id]) => id), ...PIECES])}</small><i>تسوّق</i></span></a>
</div></section>
<section class="wrap facts" aria-label="خدماتنا"><ul><li>${icon('truck')}توصيل وتركيب داخل الرياض</li><li>${icon('split')}4 دفعات مع تابي في المتجر</li><li>${icon('swap')}استبدال خلال ${cfg.exchangeDays} أيام</li><li>${icon('store')}معرض تزوره في الرياض</li></ul></section>

<section class="tint" id="best"><div class="wrap sec"><h2>الأكثر مبيعًا</h2><p class="lead">فوّاحات وهدايا وقطع ضيافة اختارها عملاؤنا.</p>
<ul class="cards">${show(BEST).map(id => card(id, esc(copyFor(byId[id]).line[0]), 1)).join('\n')}</ul></div></section>

<section class="night" id="cote-noire"><div class="star">${scene('noirem', 900, 1100, name(LEAD))}<div><h2 class="cn" lang="en" dir="ltr">Côte Noire</h2><p class="lead">ورود فرنسية معطّرة بملمس طبيعي وجمال لا يذبل.</p>${inStock(LEAD) ? `<div class="nm"><h3><button data-view="${LEAD}">${esc(name(LEAD))}</button></h3>${stars(LEAD)}</div><p class="price">${sar(live[LEAD].price)}</p>${four(LEAD)}${cta(LEAD)}` : ''}</div></div>
<div class="wrap sec"><div class="chips" role="group" aria-label="اختر حسب الميزانية">${BUDGET.map(([, t, a, b], i) => `<button aria-pressed="${!i}" data-r="${a}-${b}">${t}</button>`).join('')}</div><p class="vh" role="status" id="noire-n"></p>
<ul class="cards four-up" id="noire-list">${show(NOIRE).map(id => card(id, byId[id].facts.includes ? `معها ${esc(byId[id].facts.includes.ar)}` : '')).join('\n')}</ul></div></section>

<section class="tint" id="outdoor"><div class="wrap sec"><h2>الجلسات الخارجية</h2><p class="lead">للحوش والسطح والشرفة، من Indian Ocean. نوصلها ونركّبها داخل الرياض.</p>
${setReady ? `<div class="set">${scene('setm', 1200, 814, 'جلسة Marina الكاملة على شرفة: أريكة وكرسيان وطاولة قهوة وصندوق وسائد')}<div><h3>جلسة Marina الكاملة</h3><ul>${SET.map(([id, q]) => `<li class="pc"><span>${esc(name(id))}${q > 1 ? ` <bdi dir="ltr">× ${q}</bdi>` : ''}<small>${size(id)}</small></span>${sar(live[id].price * q)}</li>`).join('')}</ul><p class="sum"><span>إجمالي الجلسة</span>${sar(setTotal)}</p>${link(setAsk, `${out} data-wa="${SET.map(([id]) => id).join()}" data-value="${setTotal}"`, 'اطلب الجلسة عبر واتساب', 'wa')}<a class="see" href="${esc(visit)}" ${out} data-wa="">اسأل إن كانت معروضة في المعرض</a></div></div>` : ''}
<h3 class="alone">أو اختر قطعتك</h3>
<ul class="cards">${show(PIECES).map(id => card(id, size(id))).join('\n')}</ul></div></section>

<div class="wrap sec last"><section><h2>أسئلة قبل الطلب</h2>${FAQ.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}${icon('down')}</summary><p>${a}</p></details>`).join('')}</section>
<section class="room">${scene('r-majlis', 1500, 848)}<div><h2>شاهدها قبل أن تطلب</h2><p>${cfg.address.ar}</p>${link(cfg.mapUrl, out, 'افتح موقع المعرض', 'pin')}</div></section></div>
</main>
<footer class="ft"><div class="wrap"><div><a href="${esc(hello)}" ${out} data-wa="">${icon('wa')}واتساب</a><a href="tel:+${cfg.whatsapp}">${icon('phone')}<bdi dir="ltr">${cfg.phone}</bdi></a><a href="mailto:${cfg.email}">${icon('mail')}${cfg.email}</a><p>© ${new Date().getFullYear()} La Maison Dorée</p></div>${pay('mada', 'visa', 'mc', 'apple', 'tabby')}</div></footer>
<nav class="tabs" aria-label="تنقّل سريع">${nav(1)}<a href="${esc(hello)}" ${out} data-wa="">${icon('wa')}<span>واتساب</span></a></nav>
<dialog class="sheet" aria-labelledby="sheet-t"><button class="x" aria-label="إغلاق">${icon('x')}</button><div></div></dialog>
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
