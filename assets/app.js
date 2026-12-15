(function(){
'use strict';
var P=window.PRODUCTS||[], byId={};P.forEach(function(p){byId[p.id]=p});
var WA='966533301664';
var CATS={
 'best':{t:'الأكثر مبيعًا',d:'القطع التي يعود إليها عملاؤنا دائمًا: زهور Côte Noire المعطرة، والشموع الفاخرة، والأثاث الخارجي.',f:function(p){return p.best}},
 'cote-noire':{t:'Côte Noire — زهور معطرة',d:'زهور فاخرة تدوم لسنوات، مع عطر يتجدد متى شئت. هدية تبقى في المنزل.',f:function(p){return p.cat==='cote-noire'}},
 'candles':{t:'الشموع الفاخرة',d:'شموع بأحجام متعددة تزيّن المجلس، وتليق بأن تُهدى.',f:function(p){return p.cat==='candles'}},
 'outdoor':{t:'الجلسات الخارجية',d:'جلسات وكراسٍ وطاولات للحديقة والسطح والمسبح، بخامات تتحمّل الشمس.',f:function(p){return p.cat==='outdoor'}},
 'gifts':{t:'هدايا',d:'هدايا جاهزة تُغلَّف مجانًا مع بطاقة تحمل إهداءك.',f:function(p){return p.cat!=='furniture'&&p.cat!=='outdoor'&&p.price<=1400}},
 'furniture':{t:'الأثاث الداخلي',d:'كنب وقطع تُفصَّل حسب الطلب. راسلنا عبر واتساب لنساعدك في اختيار المقاس والقماش.',f:function(p){return p.cat==='furniture'}}
};
var COLORS={'أبيض':'#FFFFFF','وردي':'#E9B8C2','أزرق':'#8FA8D2','أصفر':'#E8C55A','أحمر':'#A3263A'};
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function fmt(n){return n.toLocaleString('en-US',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})}
function money(n){return fmt(n)+' <span class="sar">ر.س</span>'}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function isLife(src){return src.indexOf('/l/')>-1}
function img(src,alt,cls){return '<img src="'+src+'" alt="'+esc(alt||'')+'" loading="lazy" class="'+(isLife(src)?'life':'cut')+' '+(cls||'')+'">'}
function stars(r){return '<span class="stars" aria-hidden="true">★★★★★</span>'}
function qs(k){return new URLSearchParams(location.search).get(k)}
var BIG=5000;
function sku(p){return (/[A-Z]/.test(p.sku)&&/\d/.test(p.sku))?p.sku:'LMD-'+p.id.toUpperCase()}
function pUrl(p){return location.origin+location.pathname.replace(/[^/]*$/,'')+'product.html?id='+p.id}
function waOrder(p,q){return waLink('السلام عليكم، أرغب في طلب:\n'+p.name+'\nرمز المنتج: '+sku(p)+'\nالسعر: '+fmt(p.price)+' ر.س'+(q?'\nالكمية: '+q:'')+'\nالرابط: '+pUrl(p))}
function waLink(msg){return 'https://wa.me/'+WA+'?text='+encodeURIComponent(msg)}

/* ---------- storage ---------- */
function load(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var cart=load('lmd_cart',[]), wish=load('lmd_wish',[]);
function cartCount(){return cart.reduce(function(a,i){return a+i.q},0)}
function cartTotal(){return cart.reduce(function(a,i){var p=byId[i.id];return a+(p?p.price*i.q:0)},0)}
function setCart(){cart=cart.filter(function(i){return byId[i.id]&&i.q>0});save('lmd_cart',cart);$$('[data-cart-n]').forEach(function(e){e.textContent=cartCount()||''});renderMini();}
function addToCart(id,q){var it=cart.find(function(i){return i.id===id});if(it)it.q+=q;else cart.push({id:id,q:q});setCart();openDrawer('cart');}

/* ---------- card ---------- */
function card(p){
  var a=p.imgs[0], b=p.imgs[1];
  var brand=p.brand?'<div class="card-brand">'+esc(p.brand)+'</div>':(p.coll?'<div class="card-brand ar">مجموعة '+esc(p.coll)+'</div>':'<div class="card-brand ar">'+(p.cat==='candles'?'شموع فاخرة':'La Maison Dorée')+'</div>');
  var meta=p.wa?'متوفر بمقاسات وأقمشة حسب الطلب':(p.cat==='outdoor'?'توصيل وتركيب داخل الرياض':'تغليف هدية مجاني');
  var low=(p.id.charCodeAt(p.id.length-1)%5===0&&!p.wa)?'<small>متبقٍّ قطعتان فقط</small>':'';
  return '<div class="card">'+
   '<div class="card-img"><a href="product.html?id='+p.id+'" class="card-link" aria-label="'+esc(p.name)+'">'+
   img(a,p.name,'main'+(b?' has-alt':''))+(b?img(b,'','alt'):'')+'</a>'+
   (p.badge?'<span class="tag'+(p.badge!=='الأكثر مبيعًا'?' gold':'')+'">'+esc(p.badge)+'</span>':'')+
   '<button class="wish'+(wish.indexOf(p.id)>-1?' on':'')+'" data-wish="'+p.id+'" aria-label="أضف للمفضلة"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg></button>'+
   '<span class="ribbon">'+(p.wa?'تفصيل حسب الطلب':p.price>=BIG?'توصيل وتركيب مجاني':p.cat==='outdoor'?'شحن مجاني':'تغليف هدية مجاني')+'</span></div>'+
   '<a href="product.html?id='+p.id+'" class="card-b">'+brand+'<div class="card-name">'+esc(p.name)+'</div>'+
   '<div class="rate">'+stars(p.rating)+'<span>'+p.rating.toFixed(1)+' ('+p.reviews+')</span></div>'+
   '<div class="card-meta">'+meta+'</div>'+
   '<div class="card-price">'+(p.wa?'يبدأ من '+money(p.price):money(p.price))+low+'</div></a>'+
   ((p.wa||p.price>=BIG)?'<a class="card-btn wa" target="_blank" rel="noopener" href="'+waOrder(p)+'">اطلب عبر واتساب</a>':'<button class="card-btn" data-add="'+p.id+'">أضف إلى السلة</button>')+'</div>';
}
function rails(){$$('.rail-wrap').forEach(function(w){var r=$('.rail',w);if(!r)return;function st(){var m=r.scrollWidth-r.clientWidth,x=Math.abs(r.scrollLeft);$('.rail-btn.prev',w).disabled=x<4;$('.rail-btn.next',w).disabled=x>m-4}if(!w._b){w._b=1;$('.rail-btn.next',w).addEventListener('click',function(){r.scrollBy({left:-r.clientWidth*0.9,behavior:'smooth'})});$('.rail-btn.prev',w).addEventListener('click',function(){r.scrollBy({left:r.clientWidth*0.9,behavior:'smooth'})});r.addEventListener('scroll',st,{passive:true})}st()})}
function fill(sel,list){var el=$(sel);if(el)el.innerHTML=list.map(card).join('')}

/* ---------- drawers ---------- */
function openDrawer(n){var d=$('#'+n+'-drawer');if(!d)return;d.classList.add('open');$('#scrim').classList.add('open');document.body.style.overflow='hidden'}
function closeAll(){$$('.drawer.open,.filters.open').forEach(function(d){d.classList.remove('open')});$('#scrim').classList.remove('open');document.body.style.overflow=''}
function renderMini(){
  var b=$('#mini-b'),f=$('#mini-f');if(!b)return;
  if(!cart.length){b.innerHTML='<div class="empty" style="padding:40px 0">سلتك فارغة.<br><br><a class="btn" href="shop.html?c=best">تسوّق الأكثر مبيعًا</a></div>';f.style.display='none';return}
  f.style.display='';
  b.innerHTML=fsBar()+cart.map(lineItem).join('');
  $('#mini-t').innerHTML=money(cartTotal());
  var wa=$('#mini-wa');if(wa)wa.href=waLink('السلام عليكم، أرغب في طلب:\n'+cart.map(function(i){var p=byId[i.id];return '- '+p.name+' ('+sku(p)+') × '+i.q+' = '+fmt(p.price*i.q)+' ر.س'}).join('\n')+'\nالإجمالي: '+fmt(cartTotal())+' ر.س');
}
var FREE=1000;
function fsBar(){var t=cartTotal(),left=FREE-t;return '<div class="fs">'+(left>0?'أضف '+money(left)+' لتحصل على شحن مجاني':'رائع، حصلت على شحن مجاني ✓')+'<div class="bar"><i style="width:'+Math.min(100,t/FREE*100)+'%"></i></div></div>'}
function lineItem(i){var p=byId[i.id];return '<div class="ci"><a class="im" href="product.html?id='+p.id+'">'+img(p.imgs[0],p.name)+'</a><div><div class="ci-n">'+esc(p.name)+'</div><div class="muted" style="font-size:13px">'+money(p.price)+'</div><div class="ci-r"><div class="qty"><button data-q="'+p.id+'" data-d="-1" aria-label="أقل">−</button><input value="'+i.q+'" aria-label="الكمية" readonly><button data-q="'+p.id+'" data-d="1" aria-label="زيادة">+</button></div><button class="rm" data-rm="'+p.id+'">إزالة</button></div></div></div>'}

/* ---------- global events ---------- */
document.addEventListener('click',function(e){
  var t=e.target.closest('[data-add],[data-wish],[data-open],[data-close],[data-q],[data-rm],#scrim,[data-search]');
  if(!t)return;
  if(t.dataset.add){e.preventDefault();addToCart(t.dataset.add,1)}
  else if(t.dataset.wish){e.preventDefault();var id=t.dataset.wish,k=wish.indexOf(id);if(k>-1)wish.splice(k,1);else wish.push(id);save('lmd_wish',wish);t.classList.toggle('on')}
  else if(t.dataset.open){openDrawer(t.dataset.open)}
  else if(t.dataset.close!==undefined||t.id==='scrim'){closeAll()}
  else if(t.dataset.q){var it=cart.find(function(x){return x.id===t.dataset.q});if(it){it.q+=+t.dataset.d;setCart();if(window.renderCartPage)renderCartPage()}}
  else if(t.dataset.rm){cart=cart.filter(function(x){return x.id!==t.dataset.rm});setCart();if(window.renderCartPage)renderCartPage()}
  else if(t.dataset.search!==undefined){var s=$('.search-bar');s.classList.toggle('open');if(s.classList.contains('open'))$('input',s).focus()}
});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeAll()});

/* ---------- pages ---------- */
var page=document.body.dataset.page;

if(page==='home'){
  function bestTab(k){fill('#best-grid',P.filter(function(p){return k==='all'?p.best:p.cat===k}).sort(function(a,b){return (b.best-a.best)||(b.reviews-a.reviews)}).slice(0,10));$$('#best-tabs button').forEach(function(b){b.classList.toggle('on',b.dataset.bt===k)});rails()}
  $$('#best-tabs button').forEach(function(b){b.addEventListener('click',function(){bestTab(b.dataset.bt)})});
  // hero carousel
  var sl=$('#slides'),n=$$('.slide',sl).length,cur=0,timer;
  $('#dots').innerHTML=Array.apply(null,Array(n)).map(function(_,i){return '<button aria-label="الشريحة '+(i+1)+'"></button>'}).join('');
  function go(i){cur=(i+n)%n;sl.style.transform='translateX(-'+(cur*100)+'%)';$$('.slide',sl).forEach(function(x,j){x.classList.toggle('on',j===cur)});$$('#dots button').forEach(function(b,j){b.classList.toggle('on',j===cur)});clearInterval(timer);timer=setInterval(function(){go(cur+1)},6000)}
  $$('#dots button').forEach(function(b,i){b.addEventListener('click',function(){go(i)})});
  $('.car-btn.next').addEventListener('click',function(){go(cur+1)});$('.car-btn.prev').addEventListener('click',function(){go(cur-1)});
  var sx=null;sl.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});sl.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40)go(cur+(dx>0?1:-1));sx=null});
  go(0);
  fill('#noir-grid',['cn16','cn22','cn19'].map(function(i){return byId[i]}));
  fill('#candle-grid',P.filter(function(p){return p.cat==='candles'}).slice(0,10));
  function giftTab(k){var L={'her':['cn44','cn22','cn10','cd13'],'him':['cd18','cd37','cn38','cd28'],'home':['cn16','cd34','od0','cn27']}[k].map(function(i){return byId[i]}).filter(Boolean);fill('#gift-grid',L);$$('.tabs button').forEach(function(b){b.classList.toggle('on',b.dataset.tab===k);b.setAttribute('aria-selected',b.dataset.tab===k)})}
  $$('.tabs button').forEach(function(b){b.addEventListener('click',function(){giftTab(b.dataset.tab)})});giftTab('her');
  fill('#out-grid',P.filter(function(p){return p.cat==='outdoor'}).sort(function(a,b){return b.best-a.best}).slice(0,10));
  bestTab('all');
}

if(page==='shop'){
  var c=qs('c')||'best', q=(qs('q')||'').trim(), C=CATS[c]||CATS.best;
  var base=q?P.filter(function(p){return p.name.indexOf(q)>-1||(p.brand||'').toLowerCase().indexOf(q.toLowerCase())>-1||(p.type||'').indexOf(q)>-1}):P.filter(C.f);
  var title=q?'نتائج البحث عن "'+q+'"':C.t;
  document.title=title+' | La Maison Dorée';
  $('#cat-t').textContent=title;$('#cat-d').textContent=q?base.length+' منتج':C.d;$('#crumb-t').textContent=title;
  $$('.nav a').forEach(function(a){if(a.getAttribute('href')==='shop.html?c='+c)a.classList.add('on')});
  var st={type:qs('t')||null,colors:[],price:null,sort:'rec',shown:12};
  var types={};base.forEach(function(p){types[p.type]=(types[p.type]||[]).concat(p)});
  $('#chips').innerHTML='<button class="chip on" data-type=""><i>'+img(base[0]?base[0].imgs[0]:'','')+'</i>الكل<small>'+base.length+'</small></button>'+
    Object.keys(types).map(function(k){var s=types[k][0];return '<button class="chip" data-type="'+esc(k)+'"><i>'+img(s.imgs[s.imgs.length-1],'')+'</i>'+esc(k)+'<small>'+types[k].length+'</small></button>'}).join('');
  if(Object.keys(types).length<2)$('#chips').style.display='none';
  var cols={};base.forEach(function(p){if(p.color)cols[p.color]=1});
  $('#f-color').innerHTML=Object.keys(cols).length?'<h4>اللون</h4><div class="sw">'+Object.keys(cols).map(function(k){return '<button data-color="'+k+'" title="'+k+'" aria-label="'+k+'" style="background:'+COLORS[k]+'"></button>'}).join('')+'</div>':'';
  if(!Object.keys(cols).length)$('#f-color').style.display='none';
  var mx=Math.max.apply(null,base.map(function(p){return p.price}).concat([0]));
  var buckets=[[0,500,'أقل من 500 ر.س'],[500,1500,'500 – 1,500 ر.س'],[1500,5000,'1,500 – 5,000 ر.س'],[5000,1e9,'أكثر من 5,000 ر.س']].filter(function(b){return base.some(function(p){return p.price>=b[0]&&p.price<b[1]})});
  $('#f-price').innerHTML='<h4>السعر</h4>'+buckets.map(function(b,i){var n=base.filter(function(p){return p.price>=b[0]&&p.price<b[1]}).length;return '<label><span><input type="radio" name="pr" value="'+i+'">'+b[2]+'</span><small class="muted">'+n+'</small></label>'}).join('');
  $('#f-type').innerHTML='<h4>النوع</h4>'+Object.keys(types).map(function(k){return '<label><span><input type="radio" name="ty" value="'+esc(k)+'">'+esc(k)+'</span><small class="muted">'+types[k].length+'</small></label>'}).join('');
  function apply(){
    var L=base.filter(function(p){return (!st.type||p.type===st.type)&&(!st.colors.length||st.colors.indexOf(p.color)>-1)&&(!st.price||(p.price>=st.price[0]&&p.price<st.price[1]))});
    if(st.sort==='low')L.sort(function(a,b){return a.price-b.price});
    if(st.sort==='high')L.sort(function(a,b){return b.price-a.price});
    if(st.sort==='rate')L.sort(function(a,b){return b.rating-a.rating||b.reviews-a.reviews});
    if(st.sort==='best')L.sort(function(a,b){return b.reviews-a.reviews});
    var sh=L.slice(0,st.shown),html=sh.map(card);
    if(!c.match(/furniture/)&&html.length>3)html.splice(Math.min(6,html.length),0,'<div class="promo"><div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap"><div class="lg"><span class="tb">tabby</span><span class="tm">tamara</span></div><div><b style="color:var(--navy)">قسّط على 4 دفعات بلا فوائد</b><div class="muted" style="font-size:13px">مثال: قطعة بـ 1,345.50 ر.س = 4 دفعات × 336.38 ر.س</div></div></div></div>');
    if(html.length>14)html.splice(15,0,$('#giftblk-tpl').innerHTML);
    $('#grid').innerHTML=html.join('')||'<div class="empty">لا توجد منتجات مطابقة. <button class="link-u" style="border:0;background:none" id="clr2">إزالة الفلاتر</button></div>';
    $('#count').textContent=L.length+' منتج';
    $('#more').style.display=L.length>st.shown?'':'none';
    $('#seen').textContent='عرض '+Math.min(st.shown,L.length)+' من '+L.length;
    $('#bar').style.width=Math.min(100,st.shown/Math.max(1,L.length)*100)+'%';
    var af=[];if(st.type)af.push(['type',st.type]);st.colors.forEach(function(x){af.push(['color',x])});if(st.price)af.push(['price',st.price[2]]);
    $('#active').innerHTML=af.map(function(a){return '<button data-un="'+a[0]+'" data-v="'+esc(a[1])+'">'+esc(a[1])+' ✕</button>'}).join('')+(af.length?'<button style="background:none;color:var(--gold);text-decoration:underline" data-un="all">مسح الكل</button>':'');
    $$('.chip').forEach(function(ch){ch.classList.toggle('on',(ch.dataset.type||null)===st.type)});
    $$('#f-type input').forEach(function(i){i.checked=i.value===st.type});
    $$('.sw button').forEach(function(b){b.classList.toggle('on',st.colors.indexOf(b.dataset.color)>-1)});
    $('#fapply').textContent='عرض '+L.length+' منتج';
  }
  document.addEventListener('click',function(e){
    var t=e.target;
    var ch=t.closest('.chip');if(ch){st.type=ch.dataset.type||null;st.shown=12;apply();return}
    var sw=t.closest('[data-color]');if(sw){var k=st.colors.indexOf(sw.dataset.color);if(k>-1)st.colors.splice(k,1);else st.colors.push(sw.dataset.color);apply();return}
    var un=t.closest('[data-un]');if(un){var u=un.dataset.un;if(u==='type'||u==='all')st.type=null;if(u==='color')st.colors=st.colors.filter(function(x){return x!==un.dataset.v});if(u==='all')st.colors=[];if(u==='price'||u==='all'){st.price=null;$$('#f-price input').forEach(function(i){i.checked=false})}apply();return}
    if(t.id==='clr2'){st={type:null,colors:[],price:null,sort:st.sort,shown:12};apply();return}
    if(t.closest('#more')){st.shown+=12;apply();return}
    if(t.closest('#fbtn')){$('.filters').classList.add('open');$('#scrim').classList.add('open');return}
    if(t.closest('#fapply')){closeAll();return}
  });
  document.addEventListener('change',function(e){
    var t=e.target;
    if(t.name==='pr'){var b=buckets[+t.value];st.price=b;apply()}
    if(t.name==='ty'){st.type=t.value;apply()}
    if(t.id==='sort'){st.sort=t.value;apply()}
  });
  apply();
}

if(page==='product'){
  var p=byId[qs('id')]||P[0];
  document.title=p.name+' | La Maison Dorée';
  var catKey=p.cat==='cote-noire'?'cote-noire':p.cat;
  $('#crumb').innerHTML='<a href="index.html">الرئيسية</a> / <a href="'+(p.wa?'furniture.html':'shop.html?c='+catKey)+'">'+CATS[catKey].t+'</a> / <span style="color:var(--navy)">'+esc(p.name)+'</span>';
  $('#thumbs').innerHTML=p.imgs.map(function(s,i){return '<button class="'+(i?'':'on')+'" data-i="'+i+'" aria-label="صورة '+(i+1)+'">'+img(s,'')+'</button>'}).join('');
  $('#gmain').innerHTML=img(p.imgs[0],p.name);
  $('#thumbs').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;$$('#thumbs button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');$('#gmain').innerHTML=img(p.imgs[+b.dataset.i],p.name)});
  if(p.imgs.length<2)$('#thumbs').style.display='none';
  $('#brand').innerHTML=p.brand?esc(p.brand):(p.coll?'مجموعة '+esc(p.coll):(p.cat==='candles'?'شموع فاخرة':'La Maison Dorée'));
  if(!p.brand)$('#brand').classList.add('ar');
  $('#name').textContent=p.name;
  $('#rate').innerHTML=stars(p.rating)+'<a href="#reviews" style="text-decoration:underline">'+p.rating.toFixed(1)+' · '+p.reviews+' تقييم</a>';
  if(p.best)$('#pbadge').textContent='من الأكثر مبيعًا هذا الشهر';else $('#pbadge').remove();
  $('#price').innerHTML=(p.wa?'يبدأ من ':'')+money(p.price);
  $('#inst').innerHTML='<div class="lg" style="display:flex;gap:6px;direction:ltr"><span class="tb">tabby</span><span class="tm">tamara</span></div>أو 4 دفعات × <b>'+money(Math.round(p.price/4*100)/100)+'</b> بلا فوائد';
  var desc={'cote-noire':'زهور فاخرة منسّقة يدويًا في مزهرية من الكريستال، ترافقها قارورتا عطر توضعان في المزهرية لتعطير المكان. تدوم الزهور لسنوات دون سقاية أو ذبول، ويمكنك تجديد العطر متى شئت.','candles':'شمعة فاخرة متعددة الفتائل، مصبوبة في كأس زجاجي مصنوع يدويًا. وبعد انتهائها يبقى الكأس قطعة ديكور أو مزهرية أنيقة.','outdoor':'قطعة أثاث خارجي بخامات مقاومة للشمس والرطوبة، تناسب الحديقة والسطح وجوار المسبح. وسائدها من قماش خارجي سهل التنظيف.','furniture':'كنبة من تشكيلة المعرض، متوفرة بمقاسات وأقمشة وألوان حسب الطلب. أرسل لنا صورة المكان ومقاسه عبر واتساب، ونرشّح لك الأنسب.'}[p.cat];
  $('#desc').textContent=desc;
  $('#care').innerHTML={'cote-noire':'<li>نظّف الزهور بفرشاة ناعمة أو بهواء بارد.</li><li>جدّد العطر كل شهرين تقريبًا بقارورة التعبئة.</li><li>ضعها بعيدًا عن أشعة الشمس المباشرة للحفاظ على لونها.</li>','candles':'<li>في أول استخدام، اتركها مشتعلة حتى يذوب سطحها بالكامل (نحو ساعتين).</li><li>قصّ الفتيل إلى 5 مم قبل كل استخدام.</li><li>لا تتركها مشتعلة أكثر من 3 ساعات متواصلة.</li>','outdoor':'<li>غطِّ القطع في موسم الغبار.</li><li>نظّف الخشب بقطعة قماش رطبة وصابون خفيف.</li><li>أغطية الوسائد قابلة للفك والغسل.</li>','furniture':'<li>ننصح بتنظيف القماش بمكنسة يدوية أسبوعيًا.</li><li>يُحفظ بعيدًا عن أشعة الشمس المباشرة.</li>'}[p.cat];
  if(p.wa){
    $('#buy').innerHTML='<a class="btn btn-wa" style="flex:1" target="_blank" rel="noopener" href="'+waLink('السلام عليكم، أودّ الاستفسار عن '+p.name+' ('+location.href+')')+'">استفسر عن المقاسات والأقمشة عبر واتساب</a>';
    $('#buy2').innerHTML='<a class="btn" style="flex:1" href="'+waLink('أودّ حجز زيارة للمعرض')+'" target="_blank" rel="noopener">احجز زيارة للمعرض</a>';
    $('#gift-opt').remove();$('#giftbox').remove();$('#pairbox').remove();
    $('#sticky').innerHTML='<a class="btn btn-wa" target="_blank" rel="noopener" href="'+waLink('السلام عليكم، أودّ الاستفسار عن '+p.name)+'">استفسر عبر واتساب</a>';
  }else{
    var qv=1;
    $('#qty').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;qv=Math.max(1,qv+(+b.dataset.d));$('#qty input').value=qv});
    $$('.add-main').forEach(function(b){b.addEventListener('click',function(){addToCart(p.id,qv)})});
    var big=p.price>=BIG;
    $('#buy2').innerHTML='<button class="btn btn-gold" id="buynow" style="flex:1">اطلب الآن</button><a class="btn'+(big?' btn-wa':'')+'" id="wa-btn" style="flex:1;gap:8px" target="_blank" rel="noopener" href="'+waOrder(p,1)+'">'+(big?'':'<svg width="18" height="18" viewBox="0 0 24 24" fill="#1F7A4D"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2z"/></svg>')+'اطلب عبر واتساب</a>';
    if(big)$('#bignote').style.display='';
    $('#buynow').addEventListener('click',function(){save('lmd_buynow',[{id:p.id,q:qv}]);location.href='checkout.html?now=1'});
    $('#qty').addEventListener('click',function(){$('#wa-btn').href=waOrder(p,qv)});
    $('#sticky-p').innerHTML=money(p.price);
    if(big)$('#sticky').insertAdjacentHTML('beforeend','<a class="btn btn-wa" style="flex:none;padding:0 14px" target="_blank" rel="noopener" href="'+waOrder(p,1)+'" aria-label="اطلب عبر واتساب">واتساب</a>');
    // gift to someone
    $('#gift-to').addEventListener('change',function(){$('#gift-f').style.display=this.checked?'':'none'});
    // pairs
    var pairs=p.cat==='outdoor'?P.filter(function(x){return x.id!==p.id&&x.type==='وسائد'}).slice(0,3):P.filter(function(x){return x.id!==p.id&&!x.wa&&x.price<900&&(x.cat==='cote-noire'||x.cat==='candles')}).sort(function(a,b){return (a.id>b.id)?1:-1}).slice(p.cat==='candles'?0:3,p.cat==='candles'?3:6);
    $('#pairs').innerHTML=pairs.map(function(x){return '<label class="pair"><input type="checkbox" value="'+x.id+'" checked><span class="pi">'+img(x.imgs[0],x.name)+'</span><span><span style="display:block;font-size:13.5px">'+esc(x.name)+'</span><b>'+money(x.price)+'</b></span></label>'}).join('');
    function pairSum(){var t=p.price;$$('#pairs input:checked').forEach(function(i){t+=byId[i.value].price});$('#pair-t').innerHTML=money(t)}
    $('#pairs').addEventListener('change',pairSum);pairSum();
    $('#pair-add').addEventListener('click',function(){var ids=[p.id].concat($$('#pairs input:checked').map(function(i){return i.value}));ids.forEach(function(id){var it=cart.find(function(c){return c.id===id});if(it)it.q++;else cart.push({id:id,q:1})});setCart();openDrawer('cart')});
  }
  function eta(city){var d=new Date();var add={'الرياض':1,'جدة':2,'الدمام':2,'مدن أخرى':4}[city];d.setDate(d.getDate()+add);return d.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})}
  function setEta(){var c=$('#city').value;$('#eta').textContent=(c==='الرياض'?'يصلك غدًا، ':'يصلك ')+eta(c)}
  $('#city').addEventListener('change',setEta);setEta();
  // reviews
  $('#sku').textContent=sku(p);
  $('#r-rec').textContent=(p.rating>=4.8?98:95)+'% من العملاء يوصون بهذا المنتج';
  $('#r-score').textContent=p.rating.toFixed(1);$('#r-n').textContent='من '+p.reviews+' تقييم';
  var dist=[78,15,5,1,1];$('#dist').innerHTML=dist.map(function(v,i){return '<div><span>'+(5-i)+'★</span><i><b style="width:'+v+'%"></b></i><span>'+v+'%</span></div>'}).join('');
  var R={'cote-noire':[['نورة','أجمل من الصور','وضعتها في المدخل وكل من يزورنا يسأل عنها. رائحتها هادئة وغير مزعجة.'],['ريم','هدية ممتازة','أهديتها لوالدتي ووصلت مغلّفة ومعها البطاقة التي كتبتها.'],['عبدالله','جودة عالية','المزهرية فاخرة والزهور تبدو طبيعية جدًا.']],
   'candles':[['سارة','عطرها يملأ المجلس','من أجمل الشموع التي جرّبتها، والكأس بحد ذاته تحفة.'],['فهد','تغليف فاخر','وصلت في اليوم التالي كما وعدوا، وبتغليف ممتاز.'],['لمى','تستحق','تدوم طويلًا ورائحتها ثابتة.']],
   'outdoor':[['خالد','مريحة جدًا','وضعناها في الحديقة ولم يتأثر القماش بالشمس.'],['منيرة','تركيب سريع','ركّبها الفريق في يوم التوصيل نفسه.'],['تركي','خامة ممتازة','الخشب متين والتشطيب متقن.']],
   'furniture':[['هيا','خدمة ممتازة','ساعدني المستشار عبر واتساب في اختيار القماش المناسب.'],['ماجد','مطابقة تمامًا لما في المعرض','وصلت بالجودة نفسها التي رأيتها في المعرض.'],['دانة','مريحة','المقاس دقيق والتسليم في موعده.']]}[p.cat];
  $('#revs').innerHTML=R.map(function(r,i){return '<div class="rev">'+stars(5)+'<h5>'+r[1]+'</h5><p>'+r[2]+'</p><small>'+r[0]+' · <span class="ok">✓ مشترٍ موثَّق</span> · قبل '+(i*2+1)+' أسابيع</small></div>'}).join('');
  var rel=P.filter(function(x){return x.cat===p.cat&&x.id!==p.id}).slice(0,4);
  fill('#rel',rel);
  if(!p.wa)document.body.classList.add('has-sticky');else document.body.classList.add('has-sticky');
}

if(page==='furniture'){fill('#grid',P.filter(function(p){return p.cat==='furniture'}))}

if(page==='cart'){
  window.renderCartPage=function(){
    if(!cart.length){$('#cart-wrap').innerHTML='<div class="empty"><p>سلتك فارغة.</p><a class="btn btn-dark" href="shop.html?c=best">تسوّق الأكثر مبيعًا</a></div>';return}
    $('#items').innerHTML=fsBar()+cart.map(lineItem).join('');
    var t=cartTotal(),sh=t>=FREE?0:35;
    $('#totals').innerHTML='<div class="tot"><span>المجموع</span><span>'+money(t)+'</span></div><div class="tot"><span>التوصيل</span><span>'+(sh?money(sh):'مجاني')+'</span></div><div class="tot big"><span>الإجمالي</span><span>'+money(t+sh)+'</span></div><div class="muted" style="font-size:12.5px">شامل ضريبة القيمة المضافة 15% ('+money(Math.round((t+sh)*15/115*100)/100)+')</div>';
  };
  renderCartPage();
  fill('#rel',P.filter(function(p){return p.cat==='cote-noire'&&p.price<700&&!cart.some(function(c){return c.id===p.id})}).slice(0,4));
}

if(page==='checkout'){
  function sumRender(){
    if(qs('now')){var bn=load('lmd_buynow',[]);if(bn.length)cart=bn}
    if(!cart.length){cart=[{id:'cn42',q:1}];}
    var t=cartTotal(),sh=+($('input[name=ship]:checked')||{value:0}).value;if(t>=FREE&&sh===35)sh=0;
    $('#sum-items').innerHTML=cart.map(function(i){var p=byId[i.id];return '<div class="ci" style="grid-template-columns:64px 1fr"><div class="im">'+img(p.imgs[0],p.name)+'</div><div><div class="ci-n">'+esc(p.name)+'</div><div class="muted" style="font-size:13px">الكمية '+i.q+' · '+money(p.price*i.q)+'</div></div></div>'}).join('');
    var gift=$('#gift').checked?0:0;
    $('#sum-t').innerHTML='<div class="tot"><span>المجموع</span><span>'+money(t)+'</span></div><div class="tot"><span>التوصيل</span><span>'+(sh?money(sh):'مجاني')+'</span></div><div class="tot big"><span>الإجمالي</span><span>'+money(t+sh)+'</span></div><div class="muted" style="font-size:12.5px">شامل ضريبة القيمة المضافة 15%</div>';
    $('#pay-btn').innerHTML='ادفع '+money(t+sh);
  }
  document.addEventListener('change',function(e){if(e.target.name==='ship')sumRender();if(e.target.id==='gift')$('#gift-msg').style.display=e.target.checked?'':'none'});
  $('#co-form').addEventListener('submit',function(e){e.preventDefault();var n='LMD-'+Math.floor(100000+Math.random()*899999);cart=[];setCart();$('#co-main').innerHTML='<div class="done"><div style="font-size:52px;color:var(--wa)">✓</div><h1 class="h1">شكرًا لك، تم استلام طلبك</h1><p class="muted">رقم الطلب '+n+'. سيصلك تأكيد الطلب ورابط التتبع عبر واتساب.</p><p class="note">(نسخة تجريبية: لم تُرسَل أو تُحفظ أي بيانات)</p><a class="btn btn-dark" href="index.html">العودة للرئيسية</a></div>';window.scrollTo(0,0)});
  $$('.express button').forEach(function(b){b.addEventListener('click',function(){$('#co-form').requestSubmit()})});
  sumRender();
}

setCart();
})();
