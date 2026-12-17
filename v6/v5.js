/* La Maison Dorée v5 — mobile-first storefront logic */
(function(){
var CFG=window.LMD_CFG||{},P=window.PRODUCTS||[];
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fmt(n){return n.toLocaleString('en-US',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})}
function money(n){return fmt(Math.round(n*100)/100)+' <span class="rs" aria-label="ريال">⃁</span>'}
function qs(k){return new URLSearchParams(location.search).get(k)}
function load(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function save(k,v){localStorage.setItem(k,JSON.stringify(v))}

/* ---------- catalogue ---------- */
var BR={candles:'Baobab Collection',outdoor:'Indian Ocean','cote-noire':'Côte Noire'};
P.forEach(function(p){if(!p.brand)p.brand=BR[p.cat]||'';if(p.imgs[0].indexOf('../')!==0)p.imgs=p.imgs.map(function(s){return '../'+s})});
var byId={};P.forEach(function(p){byId[p.id]=p});
var CATS=[
 {k:'living',n:'غرف المعيشة',d:'كنب وأطقم جلوس بتصاميم إيطالية معاصرة، بمقاسات وأقمشة حسب الطلب.',img:'sf3',f:function(p){return p.cat==='furniture'}},
 {k:'outdoor',n:'الجلسات الخارجية',d:'أثاث Indian Ocean البريطاني من خشب الساج والألمنيوم، مصمّم ليعيش في الخارج.',img:'od22',f:function(p){return p.cat==='outdoor'&&['كنب','كراسي','طاولات'].indexOf(p.type)>-1}},
 {k:'chairs',n:'الكراسي',d:'كراسٍ مفردة وكراسي تشميس بخطوط نظيفة وراحة تدوم.',img:'od36',f:function(p){return p.type==='كراسي'}},
 {k:'tables',n:'الطاولات',d:'طاولات قهوة وطعام تجمع الخشب الدافئ والمعدن والزجاج.',img:'od27',f:function(p){return p.type==='طاولات'}},
 {k:'textiles',n:'السجاد والوسائد',d:'لمسات نسيجية تكمل المساحة وتحدد الجلسة.',img:'od6',f:function(p){return p.type==='سجاد'||p.type==='وسائد'}},
 {k:'lighting',n:'الإضاءة والإكسسوارات',d:'فوانيس وقطع مكملة للجلسة.',img:'od25',f:function(p){return p.type==='إكسسوارات'}},
 {k:'decor',n:'الديكور والعطور',d:'زهور Côte Noire المعطّرة وشموع Baobab، اللمسة الأخيرة لكل غرفة.',img:'cd13',f:function(p){return p.cat==='cote-noire'||p.cat==='candles'}},
 {k:'offers',n:'العروض الحصرية',d:'خصومات حقيقية على قطع مختارة، لفترة محدودة.',img:'od12',f:function(p){return !!p.was}}
];
var FURN=function(p){return p.cat==='furniture'||p.cat==='outdoor'};
var catBy={};CATS.forEach(function(c){catBy[c.k]=c});
function catOf(p){for(var i=0;i<CATS.length-1;i++)if(CATS[i].f(p))return CATS[i];return CATS[6]}

/* ---------- order routing ---------- */
function mode(p){var o=(CFG.orderMode||{})[p.id]||(CFG.categoryMode||{})[p.cat];if(o==='whatsapp'||o==='cart')return o;return p.price>=(CFG.waThreshold||5000)?'whatsapp':'cart'}
function sku(p){return 'LMD-'+p.id.toUpperCase()}
function pUrl(p){return location.origin+location.pathname.replace(/[^/]*$/,'')+'product.html?id='+p.id}
function wa(t){return 'https://wa.me/'+(CFG.waNumber||'966533301664')+'?text='+encodeURIComponent(t)}
function waOrder(p,q){q=q||1;return wa('السلام عليكم، أرغب في طلب هذا المنتج:\n\n'+p.name+(p.brand?' — '+p.brand:'')+(p.coll?'\nالمجموعة: '+p.coll:'')+'\nرمز المنتج: '+sku(p)+'\nالسعر: '+fmt(p.price)+' ر.س'+(q>1?'\nالكمية: '+q:'')+'\n\nالرابط: '+pUrl(p)+'\n\nأرجو تأكيد التوفر وموعد التوصيل والتركيب.')}

/* ---------- icons ---------- */
var SV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
var I={
 heart:SV+'<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>',
 bag:SV+'<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>',
 wa:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.6-.1 1.1z"/></svg>',
 star:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
 x:SV+'<path d="M6 6l12 12M18 6L6 18"/></svg>',
 ok:SV+'<path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 truck:SV+'<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
 shield:SV+'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
 ret:SV+'<path d="M4 10h12a4 4 0 010 8h-3M4 10l4-4M4 10l4 4"/></svg>',
 ruler:SV+'<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/></svg>',
 plus:SV+'<path d="M12 5v14M5 12h14"/></svg>',minus:SV+'<path d="M5 12h14"/></svg>',
 zoom:SV+'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M11 8v6M8 11h6"/></svg>',
 chev:SV+'<path d="M15 6l-6 6 6 6"/></svg>'
};
window.LMD_ICONS=I;

/* ---------- pieces ---------- */
function stars(p,big){
 if(!(CFG.reviewsAreReal||CFG.demoRatings)||!p.reviews)return '<span class="rv0">'+I.star+'<em>لا توجد تقييمات بعد</em></span>';
 var full=Math.round(p.rating);var s='';for(var i=1;i<=5;i++)s+='<i class="'+(i<=full?'on':'')+'">'+I.star+'</i>';
 return '<span class="rv'+(big?' big':'')+'"><span class="st">'+s+'</span><b>'+p.rating.toFixed(1)+'</b><em>('+p.reviews+')</em></span>';
}
function disc(p){return p.was?Math.round((1-p.price/p.was)*100):0}
function priceH(p){return '<span class="pr"><b>'+money(p.price)+'</b>'+(p.was?'<s>'+money(p.was)+'</s>':'')+'</span>'}
function avail(p){return mode(p)==='whatsapp'?'<span class="av wa">'+I.wa+' حسب الطلب · نؤكد التوفر عبر واتساب</span>':'<span class="av ok"><i></i>متوفر · يصلك خلال 2–4 أيام</span>'}
function isW(id){return load('lmd_wish',[]).indexOf(id)>-1}
function orderBtn(p,cls){
 if(mode(p)==='whatsapp')return '<a class="btn-now wa '+(cls||'')+'" href="'+waOrder(p)+'" target="_blank" rel="noopener" data-track="wa" data-id="'+p.id+'">'+I.wa+'<span>اطلب الآن</span></a>';
 return '<button type="button" class="btn-now '+(cls||'')+'" data-order="'+p.id+'"><span>اطلب الآن</span></button>';
}
function badges(p){
 var o=(CFG.badges||{})[p.id],L=[];
 if(o)L.push([o,'']);
 else{var t=p.badge||(p.best?'الأكثر مبيعًا':'');if(t)L.push([t.replace('مبيعاً','مبيعًا').replace('حديثاً','حديثًا'),/حديث/.test(t)?'new':/حصري/.test(t)?'ex':'']);}
 if(p.cat==='furniture')L.push(['قابل للتخصيص','soft']);
 else if(mode(p)==='whatsapp'&&FURN(p)&&L.length<1)L.push(['توصيل وتركيب مجاني','soft']);
 return L.slice(0,2).map(function(x){return '<span class="tag '+x[1]+'">'+esc(x[0])+'</span>'}).join('');
}
function card(p){
 var d=disc(p),a=p.imgs[0],b=p.imgs[1],c=catOf(p),w=mode(p)==='whatsapp';
 var rv=stars(p);
 return '<article class="pc">'+
  '<div class="pc-m"><a href="product.html?id='+p.id+'" class="pc-i" aria-label="'+esc(p.name)+'"><img src="'+a+'" alt="'+esc(p.name)+'" loading="lazy" width="600" height="600">'+(b?'<img class="h" src="'+b+'" alt="" loading="lazy">':'')+'</a>'+
  '<div class="pc-b">'+badges(p)+'</div>'+
  '<button type="button" class="pc-w'+(isW(p.id)?' on':'')+'" data-wish="'+p.id+'" aria-label="أضف للمفضلة">'+I.heart+'</button></div>'+
  '<div class="pc-t"><span class="pc-br">'+esc(p.coll?p.brand+' · '+p.coll:(p.brand||c.n))+'</span>'+
  '<a href="product.html?id='+p.id+'" class="pc-n">'+esc(p.name)+'</a>'+rv+
  '<div class="pc-p"><div class="pc-pp">'+(p.was?'<s>'+money(p.was)+'</s>':'')+'<b class="'+(d?'sale':'')+'">'+money(p.price)+'</b></div>'+(d?'<span class="off">−'+d+'%</span>':'')+'</div>'+
  '<span class="pc-av '+(w?'wa':'ok')+'"><i></i>'+(w?'بالطلب · تأكيد عبر واتساب':'متوفر · توصيل 2–4 أيام')+'</span>'+
  (w?'<a class="pc-btn" href="'+waOrder(p)+'" target="_blank" rel="noopener" data-track="wa" data-id="'+p.id+'"><span>اطلب الآن</span>'+I.wa+'</a>'
    :'<button type="button" class="pc-btn" data-order="'+p.id+'"><span>اطلب الآن</span>'+I.plus+'</button>')+
  '</div></article>';
}

/* ---------- cart ---------- */
var cart=load('lmd_cart',[]).filter(function(i){return byId[i.id]});
function setCart(){cart=cart.filter(function(i){return byId[i.id]&&i.q>0});save('lmd_cart',cart);$$('[data-cn]').forEach(function(e){var n=cart.reduce(function(a,i){return a+i.q},0);e.textContent=n||'';e.hidden=!n});renderMini()}
function total(){return cart.reduce(function(a,i){return a+byId[i.id].price*i.q},0)}
function dl(ev,list){try{var its=list.map(function(i){var p=byId[i.id];return {item_id:sku(p),item_name:p.name,item_brand:p.brand,price:p.price,quantity:i.q}});var v=its.reduce(function(a,x){return a+x.price*x.quantity},0);(window.dataLayer=window.dataLayer||[]).push({ecommerce:null});dataLayer.push({event:ev,ecommerce:{currency:'SAR',value:v,items:its}});var FB={add_to_cart:'AddToCart',view_item:'ViewContent'};if(window.fbq&&FB[ev])fbq('track',FB[ev],{currency:'SAR',value:v,content_ids:its.map(function(x){return x.item_id}),content_type:'product'});if(window.LMD_DEBUG_EVENTS)console.log('[track]',ev,its)}catch(e){}}
function add(id,q){dl('add_to_cart',[{id:id,q:q||1}]);var it=cart.filter(function(i){return i.id===id})[0];if(it)it.q+=q||1;else cart.push({id:id,q:q||1});setCart();openCart(id)}
function line(i){var p=byId[i.id];return '<div class="li"><a href="product.html?id='+p.id+'" class="li-i"><img src="'+p.imgs[0]+'" alt=""></a><div class="li-t"><a href="product.html?id='+p.id+'">'+esc(p.name)+'</a><span>'+money(p.price)+'</span><div class="qty"><button data-q="'+p.id+'" data-d="1" aria-label="زيادة">'+I.plus+'</button><b>'+i.q+'</b><button data-q="'+p.id+'" data-d="-1" aria-label="تقليل">'+I.minus+'</button></div></div><button class="li-x" data-rm="'+p.id+'" aria-label="إزالة">'+I.x+'</button></div>'}
function freeBar(){var t=total(),f=CFG.freeShippingFrom||1000;if(!cart.length)return '';return t>=f?'<div class="fb ok">'+I.ok+' طلبك مؤهّل للتوصيل المجاني</div>':'<div class="fb">أضف '+money(f-t)+' للتوصيل المجاني<span><i style="width:'+Math.round(t/f*100)+'%"></i></span></div>'}
function ups(n){var inC={};cart.forEach(function(i){inC[i.id]=1});var last=cart.length?byId[cart[cart.length-1].id]:null;
 var pool=P.filter(function(p){return !inC[p.id]&&mode(p)==='cart'&&p.price<2500});
 function sc(p){var v=0;if(last){if(last.coll&&p.coll===last.coll)v+=5;if(FURN(last)&&(p.type==='وسائد'||p.type==='سجاد'||p.type==='إكسسوارات'))v+=4;if(!FURN(last)&&!FURN(p))v+=3}if(p.best)v+=2;if(p.was)v+=1;return v}
 return pool.sort(function(x,y){return sc(y)-sc(x)}).slice(0,n)}
function upRow(p){return '<div class="up"><a href="product.html?id='+p.id+'"><img src="'+p.imgs[0]+'" alt=""></a><div><a href="product.html?id='+p.id+'">'+esc(p.name)+'</a>'+stars(p)+'<span class="pc-pp">'+(p.was?'<s>'+money(p.was)+'</s>':'')+'<b class="'+(p.was?'sale':'')+'">'+money(p.price)+'</b></span></div><button type="button" class="up-a" data-add="'+p.id+'" aria-label="أضف '+esc(p.name)+'">'+I.plus+'</button></div>'}
function renderMini(){var b=$('#mc-b');if(!b)return;
 b.innerHTML=cart.length?freeBar()+cart.map(line).join('')+'<div class="ups"><h4>تحتاج شيئًا آخر؟ <small>عادة ما يُشترى معها</small></h4>'+ups(3).map(upRow).join('')+'</div>':'<div class="empty">'+I.bag+'<p>سلتك فارغة</p><a href="shop.html" class="btn-o">تسوّق الآن</a></div>';
 $('#mc-f').hidden=!cart.length;$('#mc-t').innerHTML=money(total());
 var cp=$('#cart-page');if(cp)renderCartPage();
}
function openCart(added){var d=$('#mc');if(!d)return;var ad=$('#mc-added');if(added&&ad){var p=byId[added];ad.innerHTML=I.ok+'<span>أُضيفت <b>'+esc(p.name)+'</b> إلى سلتك</span>';ad.hidden=false}else if(ad)ad.hidden=true;d.classList.add('open');$('#scrim').classList.add('open');document.body.classList.add('lock')}
function closeAll(){$$('.sheet.open,.drawer.open').forEach(function(d){d.classList.remove('open')});var s=$('#scrim');if(s)s.classList.remove('open');document.body.classList.remove('lock')}
function toast(t){var e=$('#toast');e.innerHTML=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('on')},2200)}

/* ---------- global clicks ---------- */
document.addEventListener('click',function(e){
 var t=e.target.closest('[data-order],[data-add],[data-wish],[data-q],[data-rm],[data-open],[data-close],#scrim');if(!t)return;
 if(t.dataset.order){e.preventDefault();add(t.dataset.order,+(t.dataset.qty||1))}
 else if(t.dataset.add){e.preventDefault();add(t.dataset.add,1)}
 else if(t.dataset.wish){e.preventDefault();var w=load('lmd_wish',[]),id=t.dataset.wish,i=w.indexOf(id);if(i>-1)w.splice(i,1);else w.push(id);save('lmd_wish',w);$$('[data-wish="'+id+'"]').forEach(function(b){b.classList.toggle('on',i<0)});updW();toast(i<0?I.heart+' أُضيفت إلى المفضلة':'أُزيلت من المفضلة');if($('#wish-grid'))renderWish()}
 else if(t.dataset.q){var it=cart.filter(function(x){return x.id===t.dataset.q})[0];it.q+=+t.dataset.d;setCart()}
 else if(t.dataset.rm){cart=cart.filter(function(x){return x.id!==t.dataset.rm});setCart()}
 else if(t.dataset.open){e.preventDefault();if(t.dataset.open==='cart')openCart();else{$('#'+t.dataset.open).classList.add('open');$('#scrim').classList.add('open');document.body.classList.add('lock')}}
 else closeAll();
});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeAll()});
function updW(){var n=load('lmd_wish',[]).length;$$('[data-wn]').forEach(function(e){e.textContent=n||'';e.hidden=!n})}

/* ---------- announcement rotator ---------- */
var ann=$$('.ann span');if(ann.length>1){var ai=0;setInterval(function(){ann[ai].classList.remove('on');ai=(ai+1)%ann.length;ann[ai].classList.add('on')},3800)}
/* header shadow */
var hd=$('.hd');if(hd)addEventListener('scroll',function(){hd.classList.toggle('sc',scrollY>8)},{passive:true});
/* reveal */
if('IntersectionObserver' in window){var io=window.io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{rootMargin:'0px 0px -8% 0px'});$$('.rv-up').forEach(function(e){io.observe(e)})}else $$('.rv-up').forEach(function(e){e.classList.add('in')});

var page=document.body.dataset.page;
function sortBy(a,k){a=a.slice();if(k==='low')a.sort(function(x,y){return x.price-y.price});else if(k==='high')a.sort(function(x,y){return y.price-x.price});else if(k==='disc')a.sort(function(x,y){return disc(y)-disc(x)});else a.sort(function(x,y){return (y.best?1:0)-(x.best?1:0)});return a}

/* ---------- HOME ---------- */
if(page==='home'){
 /* generic sliders (hero + collection banners): crossfade, ken-burns, progress dots, swipe */
 $$('.sl').forEach(function(root){var S=$$('.sl-s',root),D=$$('.sl-d button',root),i=0,ms=+root.dataset.auto||6000,t;
  root.style.setProperty('--ms',ms+'ms');
  function go(n){S[i].classList.remove('on');D[i]&&D[i].classList.remove('on');i=(n+S.length)%S.length;S[i].classList.add('on');D[i]&&D[i].classList.add('on');var im=$('img',S[i]);if(im&&im.loading==='lazy')im.loading='eager'}
  function play(){clearInterval(t);t=setInterval(function(){go(i+1)},ms)}play();
  D.forEach(function(d,k){d.addEventListener('click',function(e){e.preventDefault();go(k);play()})});
  var x0=0;root.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});root.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40){go(i+(dx>0?1:-1));play()}});
  root.addEventListener('mouseenter',function(){clearInterval(t)});root.addEventListener('mouseleave',play);
 });
 /* categories: lifestyle tiles */
 var TILE={living:'look/living.webp',outdoor:'l/lux_terrace.webp',chairs:'l/mk_od_chair.webp',tables:'look/pimlico.webp',textiles:'l/mk_outdoor.webp',lighting:'look/terrace.webp',decor:'l/cC_classique.webp',offers:'l/cB_sand.webp'};
 $('#cats').innerHTML=CATS.map(function(c,k){return '<a href="shop.html?c='+c.k+'" class="tl rv-up'+(c.k==='offers'?' hot':'')+'" style="transition-delay:'+(k%4*60)+'ms"><img src="../assets/img/'+TILE[c.k]+'" alt="" loading="lazy" class="tl-'+c.k+'"><span><b>'+c.n+'</b><em>'+P.filter(c.f).length+' قطعة</em></span></a>'}).join('');
 $$('#cats .rv-up').forEach(function(e){if(window.io)io.observe(e);else e.classList.add('in')});
 /* product rails */
 var RAIL={outdoor:function(){return sortBy(P.filter(catBy.outdoor.f),'best')},living:function(){return P.filter(catBy.living.f)}};
 $$('[data-rail]').forEach(function(r){r.innerHTML=RAIL[r.dataset.rail]().slice(0,10).map(card).join('')});
 /* best sellers tabs */
 var TABS={best:function(){return P.filter(function(p){return p.best||p.badge}).sort(function(a,b){return (b.reviews||0)-(a.reviews||0)}).slice(0,8)},living:function(){return P.filter(catBy.living.f).slice(0,8)},outdoor:function(){return P.filter(catBy.outdoor.f).slice(0,8)},decor:function(){return sortBy(P.filter(catBy.decor.f),'best').slice(0,8)}};
 function tab(k){$('#best').innerHTML=TABS[k]().map(card).join('');$('#best').scrollLeft=0;$$('#tabs button').forEach(function(b){b.classList.toggle('on',b.dataset.t===k)})}
 $('#tabs').addEventListener('click',function(e){var b=e.target.closest('button');if(b)tab(b.dataset.t)});tab('best');
 /* offers — real discounts only, biggest first */
 var off=sortBy(P.filter(function(p){return p.was}),'disc');
 $('#offers').innerHTML=off.slice(0,8).map(card).join('');$('#off-n').textContent=off.length;
 $('#off-max').textContent=Math.max.apply(null,off.map(disc))+'%';
 /* shop the look */
 var LOOKS=window.LMD_LOOKS||[];
 function look(i){var L=LOOKS[i];$('#look-img').src=L.img;$('#look-pins').innerHTML=L.pins.map(function(pn,k){return '<button class="pin" style="right:'+pn.x+'%;top:'+pn.y+'%" data-pin="'+k+'" aria-label="'+esc(byId[pn.id].name)+'"><span>'+(k+1)+'</span></button>'}).join('');
  var tot=0;$('#look-list').innerHTML=L.pins.map(function(pn,k){var p=byId[pn.id];tot+=p.price;return '<a href="product.html?id='+p.id+'" class="lk" data-lk="'+k+'"><span class="lk-n">'+(k+1)+'</span><img src="'+p.imgs[0]+'" alt=""><span class="lk-t"><b>'+esc(p.name)+'</b>'+priceH(p)+'</span>'+I.chev+'</a>'}).join('');
  $('#look-t').innerHTML=money(tot);$('#look-cta').href=wa('السلام عليكم، أرغب في طلب إطلالة «'+L.name+'» كاملة:\n'+L.pins.map(function(pn){var p=byId[pn.id];return '• '+p.name+' ('+sku(p)+') — '+fmt(p.price)+' ر.س'}).join('\n')+'\n\nالإجمالي: '+fmt(tot)+' ر.س');
  $$('#look-tabs button').forEach(function(b,j){b.classList.toggle('on',j===i)});$('#look-name').textContent=L.name}
 if(LOOKS.length){$('#look-tabs').innerHTML=LOOKS.map(function(L,i){return '<button type="button">'+L.name+'</button>'}).join('');$('#look-tabs').addEventListener('click',function(e){var b=e.target.closest('button');if(b)look($$('#look-tabs button').indexOf(b))});
  $('#look-pins').addEventListener('click',function(e){var b=e.target.closest('[data-pin]');if(!b)return;var k=b.dataset.pin;$$('.lk').forEach(function(l){l.classList.toggle('hl',l.dataset.lk===k)});var l=$('.lk[data-lk="'+k+'"]');l.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'})});look(0)}
}

/* ---------- SHOP ---------- */
if(page==='shop'){
 var c=catBy[qs('c')]||null,q=(qs('q')||'').trim(),sub=qs('t');
 var base=c?P.filter(c.f):(q?P.filter(function(p){return (p.name+' '+p.brand+' '+(p.coll||'')+' '+p.type).indexOf(q)>-1}):P.filter(FURN));
 $('#sh-t').textContent=c?c.n:(q?'نتائج البحث عن «'+q+'»':'كل الأثاث');
 $('#sh-d').textContent=c?c.d:(q?'':'كل قطع الأثاث الداخلي والخارجي في مكان واحد.');
 $('#crumb-c').textContent=c?c.n:(q?'بحث':'كل المنتجات');
 $('#sh-cats').innerHTML='<a href="shop.html" class="'+(!c&&!q?'on':'')+'">الكل</a>'+CATS.map(function(x){return '<a href="shop.html?c='+x.k+'" class="'+(c&&c.k===x.k?'on':'')+'">'+x.n+'</a>'}).join('');
 var types=[];base.forEach(function(p){if(types.indexOf(p.type)<0)types.push(p.type)});
 var brands=[];base.forEach(function(p){var b=p.coll?'مجموعة '+p.coll:p.brand;if(b&&brands.indexOf(b)<0)brands.push(b)});
 var mx=Math.ceil(Math.max.apply(null,base.map(function(p){return p.price}).concat([0]))/1000)*1000;
 var F={types:sub?[sub]:[],brands:[],max:mx,mode:'',sort:qs('s')||'best'};
 $('#f-types').innerHTML=types.map(function(t){return '<label class="ck"><input type="checkbox" value="'+esc(t)+'"'+(F.types.indexOf(t)>-1?' checked':'')+'><i>'+I.ok+'</i>'+esc(t)+'</label>'}).join('');
 $('#f-brands').innerHTML=brands.map(function(t){return '<label class="ck"><input type="checkbox" value="'+esc(t)+'"><i>'+I.ok+'</i>'+esc(t)+'</label>'}).join('');
 var rg=$('#f-max');rg.max=mx;rg.value=mx;rg.step=Math.max(100,Math.round(mx/50/100)*100);
 function run(){
  var a=base.filter(function(p){var b=p.coll?'مجموعة '+p.coll:p.brand;return (!F.types.length||F.types.indexOf(p.type)>-1)&&(!F.brands.length||F.brands.indexOf(b)>-1)&&p.price<=F.max&&(!F.mode||mode(p)===F.mode)});
  a=sortBy(a,F.sort);$('#grid').innerHTML=a.length?a.map(card).join(''):'<div class="empty wide"><p>لا توجد منتجات تطابق اختيارك</p><button class="btn-o" id="f-clear2">مسح الفلاتر</button></div>';
  $('#sh-n').textContent=a.length+' قطعة';$('#f-maxv').innerHTML=money(F.max);
  var n=F.types.length+F.brands.length+(F.max<mx?1:0)+(F.mode?1:0);$('#f-cnt').textContent=n||'';$('#f-cnt').hidden=!n;$('#f-apply').textContent='عرض '+a.length+' قطعة';
 }
 $('#filters').addEventListener('change',function(e){var t=e.target;if(t.closest('#f-types'))F.types=$$('#f-types input:checked').map(function(i){return i.value});if(t.closest('#f-brands'))F.brands=$$('#f-brands input:checked').map(function(i){return i.value});if(t.name==='fm')F.mode=t.value;run()});
 rg.addEventListener('input',function(){F.max=+rg.value;run()});
 $('#sort').addEventListener('change',function(){F.sort=this.value;run()});$('#sort').value=F.sort;
 function clr(){F.types=[];F.brands=[];F.max=mx;F.mode='';rg.value=mx;$$('#filters input[type=checkbox]').forEach(function(i){i.checked=false});$('#filters input[name=fm][value=""]').checked=true;run()}
 $('#f-clear').addEventListener('click',clr);document.addEventListener('click',function(e){if(e.target.id==='f-clear2')clr()});
 $('#f-apply').addEventListener('click',closeAll);
 run();
}

/* ---------- PRODUCT ---------- */
var COLL={'مارينا':{s:'بريطاني معاصر',d:'من مجموعة مارينا، حيث تلتقي خطوط التصميم البريطاني المعاصر بروح الساحل. إطار نحيف بزوايا منحوتة بعناية، ووسائد وثيرة بقماش خارجي ناعم الملمس.',fr:'ألمنيوم مطلي بطبقة بودرة مقاومة للصدأ',fa:'قماش أكريليك خارجي مصبوغ بالمحلول، مقاوم للبهتان وسريع الجفاف'},
 'كاليفورنيا':{s:'معاصر بلمسة ساحلية',d:'مجموعة كاليفورنيا مستوحاة من أمسيات الساحل: خطوط مرنة، ونسيج منسوج يدويًا يمنح القطعة خفة بصرية.',fr:'إطار معدني مطلي مع نسيج حبال منسوج يدويًا',fa:'وسائد بقماش خارجي مقاوم للأشعة فوق البنفسجية'},
 'بيمليكو':{s:'بريطاني كلاسيكي معاصر',d:'تستلهم بيمليكو أناقة أحياء لندن العريقة؛ نسب متوازنة وخشب دافئ الطابع وتفاصيل حِرفية دقيقة.',fr:'خشب الساج المعالج للاستخدام الخارجي',fa:'وسائد بقماش خارجي عالي الكثافة سهل التنظيف'},
 'كوڤ':{s:'معاصر',d:'تصميم معياري مرن من مجموعة كوڤ، يتيح لك تشكيل جلسة زاوية تناسب مساحتك.',fr:'إطار مقاوم للعوامل الجوية',fa:'قماش خارجي مقاوم للبهتان'},
 'ريجينا':{s:'معاصر',d:'سجادة خارجية بنقشة هندسية هادئة تضفي دفئًا على الأرضيات الحجرية وتحدد مساحة الجلسة.',fa:'ألياف خارجية مقاومة للرطوبة والبهتان'},
 'سيفيا':{s:'معاصر',d:'سجادة خارجية بملمس منسوج ولون محايد يندمج مع الخشب والحجر بسلاسة.',fa:'ألياف خارجية مقاومة للرطوبة والبهتان'}};
var DESC={'cote-noire':'زهور فاخرة منسّقة يدويًا في مزهرية من الكريستال، ترافقها قارورتا عطر توضعان في المزهرية لتعطير المكان. تدوم لسنوات دون سقاية أو ذبول.','candles':'شمعة فاخرة متعددة الفتائل، مصبوبة في كأس زجاجي مصنوع يدويًا، يبقى بعد انتهائها قطعة ديكور أنيقة.','outdoor':'قطعة أثاث خارجي بخامات مقاومة للشمس والرطوبة، تناسب الحديقة والسطح وجوار المسبح.','furniture':'كنبة بتصميم إيطالي معاصر يوازن بين الفخامة والراحة اليومية: خطوط انسيابية ومقعد وثير بإسفنج عالي الكثافة. متوفرة بمقاسات وأقمشة وألوان حسب الطلب.'};
var CARE={'cote-noire':['نظّف الزهور بفرشاة ناعمة أو بهواء بارد.','جدّد العطر كل شهرين تقريبًا.','ضعها بعيدًا عن الشمس المباشرة.'],'candles':['في أول استخدام اتركها حتى يذوب سطحها بالكامل.','قصّ الفتيل إلى 5 مم قبل كل استخدام.','لا تتركها مشتعلة أكثر من 3 ساعات.'],'outdoor':['غطِّ القطع في موسم الغبار.','نظّف بقطعة قماش رطبة وصابون خفيف.','أغطية الوسائد قابلة للفك والغسل.'],'furniture':['نظّف القماش بمكنسة يدوية أسبوعيًا.','احفظه بعيدًا عن أشعة الشمس المباشرة.']};
if(page==='product'){
 var p=byId[qs('id')]||P.filter(FURN)[0],c=catOf(p),cl=COLL[p.coll],m=mode(p),qv=1;
 document.title=p.name+' | La Maison Dorée';
 $('#crumb-c').innerHTML='<a href="shop.html?c='+c.k+'">'+c.n+'</a>';$('#crumb-p').textContent=p.name;
 /* gallery */
 var imgs=p.imgs.slice();
 $('#g-track').innerHTML=imgs.map(function(s,i){return '<figure class="g-s"><img src="'+s+'" alt="'+esc(p.name)+' — صورة '+(i+1)+'"'+(i?' loading="lazy"':' fetchpriority="high"')+'></figure>'}).join('');
 $('#g-dots').innerHTML=imgs.length>1?imgs.map(function(s,i){return '<button class="'+(i?'':'on')+'" data-gi="'+i+'" aria-label="صورة '+(i+1)+'"></button>'}).join(''):'';
 $('#g-thumbs').innerHTML=imgs.length>1?imgs.map(function(s,i){return '<button class="'+(i?'':'on')+'" data-gi="'+i+'"><img src="'+s+'" alt=""></button>'}).join(''):'';
 var tr=$('#g-track');
 function gi(){return Math.round(Math.abs(tr.scrollLeft)/tr.clientWidth)}
 tr.addEventListener('scroll',function(){var i=gi();$$('#g-dots button,#g-thumbs button').forEach(function(b){b.classList.toggle('on',+b.dataset.gi===i)})},{passive:true});
 document.addEventListener('click',function(e){var b=e.target.closest('[data-gi]');if(b){var i=+b.dataset.gi;tr.scrollTo({left:-i*tr.clientWidth*(getComputedStyle(tr).direction==='rtl'?1:-1),behavior:'smooth'})}});
 /* zoom */
 var zm=$('#zoom');
 tr.addEventListener('click',function(e){var im=e.target.closest('img');if(!im)return;$('#zoom-img').src=im.src;zm.classList.add('open');document.body.classList.add('lock')});
 $('#zoom-img').addEventListener('click',function(e){this.classList.toggle('z');if(this.classList.contains('z')){var r=this.getBoundingClientRect();this.style.transformOrigin=((e.clientX-r.left)/r.width*100)+'% '+((e.clientY-r.top)/r.height*100)+'%'}});
 $('#zoom-x').addEventListener('click',function(){zm.classList.remove('open');$('#zoom-img').classList.remove('z');document.body.classList.remove('lock')});
 /* info */
 $('#p-br').textContent=p.coll?p.brand+' · مجموعة '+p.coll:(p.brand||c.n);
 $('#p-n').textContent=p.name;$('#p-rv').innerHTML=stars(p,true);
 $('#p-pr').innerHTML='<b>'+money(p.price)+'</b>'+(p.was?'<s>'+money(p.was)+'</s><span class="bd sale">وفّر '+money(p.was-p.price)+' · '+disc(p)+'%</span>':'');
 $('#p-av').innerHTML=avail(p);
 $('#p-inst').innerHTML='<span class="tb">tabby</span><span class="tm">tamara</span> قسّطها على 4 دفعات × <b>'+money(p.price/4)+'</b> بلا فوائد';
 if(p.color)$('#p-col').innerHTML='<span class="lbl">اللون</span><span class="sw"><i style="background:'+({'أبيض':'#F2EFE9','أزرق':'#3A5A9B','وردي':'#E8B7C0','أصفر':'#EBCB5A','أحمر':'#A3262E','أسود':'#1d1d1d','بنفسجي':'#7B5B8C','أخضر':'#5B6F5A','بيج':'#D8C6A8','رمادي':'#9A9A9A'}[p.color]||'#ccc')+'"></i>'+esc(p.color)+'</span>';
 if(p.cat==='furniture')$('#p-cust').innerHTML='<div class="cust"><span class="lbl">التخصيص</span><p>متوفرة بمقاسات وأقمشة وألوان حسب الطلب. يرسل لك المستشار عيّنات الأقمشة على واتساب.</p></div>';
 var B=$('#p-buy');
 if(m==='whatsapp'){B.innerHTML='<a class="btn-now wa xl" href="'+waOrder(p)+'" target="_blank" rel="noopener" id="p-wa">'+I.wa+'<span>اطلب الآن عبر واتساب</span></a><p class="buy-note">قطعة مرتفعة القيمة: يؤكد مستشار المعرض التوفر والمقاس وموعد التوصيل والتركيب. الرسالة جاهزة باسم المنتج ورمزه ورابطه.</p>'}
 else{B.innerHTML='<div class="buy-row"><div class="qty lg"><button data-pq="1" aria-label="زيادة">'+I.plus+'</button><b id="pq">1</b><button data-pq="-1" aria-label="تقليل">'+I.minus+'</button></div><button class="btn-o xl" id="p-add">'+I.bag+'<span>أضف إلى السلة</span></button></div><button class="btn-now xl" id="p-now"><span>اطلب الآن</span></button>'}
 B.addEventListener('click',function(e){var b=e.target.closest('[data-pq]');if(b){qv=Math.max(1,qv+(+b.dataset.pq));$('#pq').textContent=qv}if(e.target.closest('#p-add,#p-now'))add(p.id,qv)});
 $('#p-wish').dataset.wish=p.id;$('#p-wish').classList.toggle('on',isW(p.id));
 $('#p-ask').href=wa('السلام عليكم، عندي سؤال عن: '+p.name+' ('+sku(p)+')\n'+pUrl(p));
 /* sticky */
 $('#sb').innerHTML='<div class="sb-p"><b>'+money(p.price)+'</b>'+(p.was?'<s>'+money(p.was)+'</s>':'')+'</div>'+(m==='whatsapp'?'<a class="btn-now wa" href="'+waOrder(p)+'" target="_blank" rel="noopener">'+I.wa+'<span>اطلب الآن</span></a>':'<button class="btn-now" id="sb-now"><span>اطلب الآن</span></button>');$('#sb').addEventListener('click',function(e){if(e.target.closest('#sb-now'))add(p.id,qv)});
 var mainBuy=$('#p-buy');if('IntersectionObserver' in window)new IntersectionObserver(function(es){document.body.classList.toggle('sb-on',!es[0].isIntersecting&&es[0].boundingClientRect.top<0)}).observe(mainBuy);
 /* details */
 $('#p-desc').textContent=(cl?cl.d+' ':'')+(DESC[p.cat]||'');
 var SP=[['رمز المنتج',sku(p)],['العلامة',p.brand||'La Maison Dorée']];
 if(p.coll)SP.push(['المجموعة',p.coll]);if(cl&&cl.s)SP.push(['الطراز',cl.s]);if(cl&&cl.fr)SP.push(['الهيكل',cl.fr]);if(cl&&cl.fa)SP.push(['الخامات',cl.fa]);
 if(p.cat==='furniture')SP.push(['الهيكل','خشب صلب مجفف بالفرن'],['الحشوة','إسفنج عالي الكثافة'],['الأقمشة','حسب الاختيار (مخمل، كتان، بوكليه)']);
 if(p.type)SP.push(['النوع',p.type]);if(p.color)SP.push(['اللون',p.color]);
 $('#p-specs').innerHTML=SP.map(function(r){return '<li><span>'+r[0]+'</span><b>'+esc(r[1])+'</b></li>'}).join('');
 $('#p-dim').innerHTML='<div class="dim">'+I.ruler+'<div><b>المقاسات الدقيقة</b><p>نرسل لك مخطط المقاسات (العرض × العمق × الارتفاع) مع صور إضافية للقطعة فور طلبك.</p><a href="'+wa('السلام عليكم، أرجو إرسال مقاسات: '+p.name+' ('+sku(p)+')')+'" target="_blank" rel="noopener">'+I.wa+' اطلب المقاسات عبر واتساب</a></div></div>';
 $('#p-care').innerHTML=(CARE[p.cat]||[]).map(function(x){return '<li>'+x+'</li>'}).join('');
 $('#p-ship').innerHTML='<li>'+I.truck+'<span><b>'+(FURN(p)?'توصيل وتركيب مجاني داخل الرياض':'توصيل خلال 2–4 أيام')+'</b>'+(m==='whatsapp'?'يُحدَّد الموعد مع المستشار بعد تأكيد الطلب.':'مجاني للطلبات فوق '+money(CFG.freeShippingFrom||1000)+'.')+'</span></li><li>'+I.ret+'<span><b>استبدال أو إرجاع خلال 7 أيام</b>للقطع غير المخصّصة وبحالتها الأصلية.</span></li><li>'+I.shield+'<span><b>منتج أصلي من الوكيل المعتمد</b>مع ضمان ضد عيوب التصنيع.</span></li>';
 /* reviews */
 (function(){var R=$('#p-reviews');if(!(CFG.reviewsAreReal||CFG.demoRatings)||!p.reviews){R.innerHTML='<div class="rv-empty"><div class="rv-big">'+I.star+'</div><h3>لا توجد تقييمات بعد</h3><p>كن أول من يشارك تجربته مع هذه القطعة.</p></div>';return}
  var dist=[.78,.15,.05,.01,.01].map(function(x){return Math.round(x*p.reviews)});
  R.innerHTML='<div class="rvs"><div class="rvs-a"><b>'+p.rating.toFixed(1)+'</b>'+stars(p,true)+'<small>بناءً على '+p.reviews+' تقييم</small>'+(CFG.reviewsAreReal?'':'<em class="demo">تقييمات توضيحية للتصميم، تُستبدل بتقييمات العملاء الحقيقية عند الربط</em>')+'</div><ul class="rvs-d">'+dist.map(function(n,i){return '<li><span>'+(5-i)+' '+I.star+'</span><i><s style="width:'+Math.round(n/p.reviews*100)+'%"></s></i><em>'+n+'</em></li>'}).join('')+'</ul><a href="'+wa('السلام عليكم، أودّ تقييم: '+p.name+' ('+sku(p)+')')+'" target="_blank" rel="noopener" class="btn-o">اكتب تقييمك</a></div>'})();
 /* related + same collection */
 var rel=P.filter(function(x){return x.id!==p.id&&(p.coll&&x.coll===p.coll)}).concat(P.filter(function(x){return x.id!==p.id&&catOf(x)===c&&x.coll!==p.coll||x.id!==p.id&&!p.coll&&catOf(x)===c})).filter(function(x,i,a){return a.indexOf(x)===i}).slice(0,8);
 $('#rel').innerHTML=rel.map(card).join('');
 dl('view_item',[{id:p.id,q:1}]);if(m==='whatsapp')$$('a[href*="wa.me"]').forEach(function(a){a.addEventListener('click',function(){(window.dataLayer=window.dataLayer||[]).push({event:'whatsapp_order',item_id:sku(p),value:p.price});if(window.fbq)fbq('track','Contact')})});
 var rv=load('lmd_rv',[]).filter(function(x){return x!==p.id});rv.unshift(p.id);save('lmd_rv',rv.slice(0,12));
}

/* ---------- CART PAGE ---------- */
function renderCartPage(){var el=$('#cart-page');if(!el)return;if(!renderCartPage.v&&cart.length){renderCartPage.v=1;dl('view_cart',cart)}
 if(!cart.length){el.innerHTML='<div class="empty wide">'+I.bag+'<p>سلتك فارغة</p><a href="shop.html" class="btn-now">تسوّق الأثاث</a></div>';var r0=$('#cart-ups');if(r0)r0.closest('section').hidden=true;return}
 var t=total(),cp=load('lmd_coupon',''),C=CFG.coupon||{},dsc=cp&&C.code&&cp===C.code?Math.min(C.amount||0,t):0,ship=t>=(CFG.freeShippingFrom||1000)?0:35,g=load('lmd_gift',{on:false,msg:''}),gt=t-dsc+ship,vat=gt-gt/1.15;
 el.innerHTML='<div class="cp-l"><div class="cp-h"><b>'+cart.reduce(function(a,i){return a+i.q},0)+' قطع في سلتك</b><a href="shop.html">متابعة التسوق</a></div>'+freeBar()+cart.map(line).join('')+
 '<label class="gift"><input type="checkbox" id="gift-on"'+(g.on?' checked':'')+'><i>'+I.ok+'</i><span><b>أرسل الطلب كهدية</b><small>نغلّفها بعلبة لا ميزون دوريه مع بطاقة باسمك، ونخفي الأسعار من الفاتورة.</small></span></label>'+
 '<textarea id="gift-msg" class="gift-msg" placeholder="اكتب رسالة البطاقة (اختياري)"'+(g.on?'':' hidden')+'>'+esc(g.msg)+'</textarea></div>'+
 '<aside class="cp-s"><div class="cpn"><label for="cpn">لديك كوبون خصم؟</label><div><input id="cpn" placeholder="أدخل رمز الكوبون" value="'+esc(cp)+'"><button id="cpn-a">تطبيق</button></div>'+(cp?(dsc?'<small class="ok">'+I.ok+' تم تطبيق '+esc(cp)+'</small>':'<small class="bad">الكوبون غير صالح</small>'):'')+'</div>'+
 '<h3>ملخص الطلب</h3><div class="row"><span>مجموع المنتجات</span><b>'+money(t)+'</b></div>'+(dsc?'<div class="row disc"><span>الخصم ('+esc(cp)+')</span><b>−'+money(dsc)+'</b></div>':'')+'<div class="row"><span>التوصيل والتركيب</span><b>'+(ship?money(ship):'مجاني')+'</b></div><div class="row mut2"><span>منها ضريبة القيمة المضافة 15%</span><span>'+money(vat)+'</span></div><div class="row big"><span>الإجمالي</span><b>'+money(gt)+'</b></div><p class="mut">الأسعار شاملة الضريبة · أو 4 دفعات × '+money(gt/4)+' مع tabby و tamara</p><a href="checkout.html" class="btn-now xl"><span>إتمام الطلب</span></a><div class="cp-pay"><span>mada</span><span>VISA</span><span>Apple Pay</span><span>tabby</span><span>tamara</span></div><a class="btn-o wa-o" target="_blank" rel="noopener" href="'+wa('السلام عليكم، أرغب في إتمام هذا الطلب:\n'+cart.map(function(i){var p=byId[i.id];return '• '+p.name+' ('+sku(p)+') × '+i.q+' — '+fmt(p.price*i.q)+' ر.س'}).join('\n')+'\nالإجمالي: '+fmt(gt)+' ر.س')+'">'+I.wa+' أو أكمل الطلب عبر واتساب</a></aside>';
 var r=$('#cart-ups');if(r){r.innerHTML=ups(8).map(card).join('');r.closest('section').hidden=false}
}
document.addEventListener('click',function(e){if(e.target.id==='cpn-a'){save('lmd_coupon',$('#cpn').value.trim().toUpperCase());renderCartPage()}});
document.addEventListener('change',function(e){if(e.target.id==='gift-on'){var g=load('lmd_gift',{msg:''});g.on=e.target.checked;save('lmd_gift',g);$('#gift-msg').hidden=!g.on}});
document.addEventListener('input',function(e){if(e.target.id==='gift-msg'){var g=load('lmd_gift',{on:true});g.msg=e.target.value;save('lmd_gift',g)}});
/* ---------- WISHLIST ---------- */
function renderWish(){var g=$('#wish-grid');if(!g)return;var w=load('lmd_wish',[]).filter(function(id){return byId[id]});g.innerHTML=w.length?w.map(function(id){return card(byId[id])}).join(''):'<div class="empty wide">'+I.heart+'<p>لا توجد قطع في المفضلة بعد</p><a href="shop.html" class="btn-now">اكتشف المجموعة</a></div>'}
renderWish();

/* recently viewed (home + product) */
var rvg=$('#rv-grid');if(rvg){var ids=load('lmd_rv',[]).filter(function(x){return byId[x]&&x!==qs('id')}).slice(0,4);if(ids.length>=2){rvg.innerHTML=ids.map(function(x){return card(byId[x])}).join('');rvg.closest('section').hidden=false}}

/* search */
$$('form.srch').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();var v=$('input',f).value.trim();location.href='shop.html'+(v?'?q='+encodeURIComponent(v):'')})});

/* rail arrows (desktop) */
$$('.rail-w').forEach(function(w){var r=$('.rail',w);w.insertAdjacentHTML('beforeend','<button class="ra ra-n" aria-label="التالي">'+I.chev+'</button><button class="ra ra-p" aria-label="السابق">'+I.chev+'</button>');
 $('.ra-n',w).addEventListener('click',function(){r.scrollBy({left:-r.clientWidth*.8,behavior:'smooth'})});$('.ra-p',w).addEventListener('click',function(){r.scrollBy({left:r.clientWidth*.8,behavior:'smooth'})})});
/* parallax images */
var PX=$$('.px img,.cb-s img,.pr2 img');if(PX.length&&!matchMedia('(prefers-reduced-motion:reduce)').matches){var tk=0;function pxl(){tk=0;var vh=innerHeight;PX.forEach(function(im){var r=im.parentNode.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;var p=(r.top+r.height/2-vh/2)/vh;im.style.setProperty('--py',(p*-9).toFixed(2)+'%')})}addEventListener('scroll',function(){if(!tk){tk=1;requestAnimationFrame(pxl)}},{passive:true});pxl()}
window.LMD={byId:byId,money:money,fmt:fmt,card:card,add:add,mode:mode};
setCart();updW();
})();
