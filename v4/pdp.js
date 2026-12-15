/* v4 CRO layer: product page + recently viewed */
(function(){
var L=window.LMD;if(!L)return;
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var pg=document.body.dataset.page,id=new URLSearchParams(location.search).get('id');
var WA='966533301664';function wa(t){return 'https://wa.me/'+WA+'?text='+encodeURIComponent(t)}
function rv(){try{return JSON.parse(localStorage.getItem('lmd_rv'))||[]}catch(e){return []}}
var I={
 truck:'<svg viewBox="0 0 24 24"><path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
 shield:'<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
 ret:'<svg viewBox="0 0 24 24"><path d="M4 10h12a4 4 0 010 8h-3M4 10l4-4M4 10l4 4"/></svg>',
 lock:'<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>',
 clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 ruler:'<svg viewBox="0 0 24 24"><path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/></svg>',
 chat:'<svg viewBox="0 0 24 24"><path d="M4 5h16v11H8l-4 4z"/><path d="M8 10h8M8 13h5"/></svg>'
};
if(pg==='product'&&id&&L.byId[id]){
 var p=L.byId[id],big=p.wa||p.price>=5000,furn=p.cat==='outdoor'||p.cat==='furniture';
 /* recently viewed */
 var r=rv().filter(function(x){return x!==id});r.unshift(id);localStorage.setItem('lmd_rv',JSON.stringify(r.slice(0,12)));
 /* single image gallery */
 if(p.imgs.length<2){var g=$('.gal');if(g)g.classList.add('one')}
 /* same-day cutoff countdown (Riyadh 4 PM) */
 var info=$('.info'),inst=$('#inst');
 if(inst&&!p.wa){
  var cd=document.createElement('div');cd.className='px-cut';inst.insertAdjacentElement('afterend',cd);
  var tick=function(){var n=new Date(),ru=new Date(n.getTime()+(n.getTimezoneOffset()+180)*60000),c=new Date(ru);c.setHours(16,0,0,0);var tom=ru<c;if(!tom)c.setDate(c.getDate()+1);var ms=c-ru,h=Math.floor(ms/36e5),m=Math.floor(ms%36e5/6e4);
   cd.innerHTML=I.clock+'<span>اطلب خلال <b>'+h+' س '+m+' د</b> ليصلك '+(tom?'<b>غدًا</b>':'<b>بعد غد</b>')+' داخل الرياض</span>'};
  tick();setInterval(tick,30000);
 }
 var b1=$('#buy'),b2=$('#buy2');if(b1&&b2&&!p.wa&&b2.children.length){b1.parentNode.insertBefore(b2,b1);b2.style.marginTop='0';b1.style.marginTop='10px'}
 /* trust strip under CTAs */
 var anchor=$('#bignote')||$('#buy2');
 if(anchor){anchor.insertAdjacentHTML('afterend','<ul class="px-trust"><li>'+I.truck+'<span>توصيل'+(furn?' وتركيب':'')+' مجاني<small>داخل الرياض</small></span></li><li>'+I.ret+'<span>استبدال 7 أيام<small>بدون تعقيد</small></span></li><li>'+I.shield+'<span>منتج أصلي<small>من الوكيل المعتمد</small></span></li><li>'+I.lock+'<span>دفع آمن<small>مدى · Apple Pay</small></span></li></ul>')}
 /* fit / consultation card for furniture */
 if(furn){var dl=$('.deliv');if(dl)dl.insertAdjacentHTML('beforebegin','<div class="px-fit"><div class="px-fit-i">'+I.ruler+'</div><div><b>هل تناسب مساحتك؟</b><p>أرسل لنا صورة المكان ومقاساته، ويقترح عليك مستشار التصميم القطعة والمقاس المناسبين مجانًا.</p><a target="_blank" rel="noopener" href="'+wa('السلام عليكم، أريد استشارة تصميم مجانية بخصوص: '+p.name+' ('+location.href+')')+'">'+I.chat+' استشارة تصميم مجانية عبر واتساب</a></div></div>')}
 /* FAQ */
 var acc=$('.acc');
 if(acc){var Q=[
  ['هل السعر شامل التوصيل'+(furn?' والتركيب':'')+'؟','نعم داخل الرياض، والسعر شامل ضريبة القيمة المضافة. للمدن الأخرى تظهر لك رسوم التوصيل قبل الدفع.'],
  ['هل أقدر أقسّط المبلغ؟','نعم، قسّط على 4 دفعات بلا فوائد مع tabby أو tamara: '+L.money(Math.round(p.price/4*100)/100)+' شهريًا تقريبًا.'],
  ['متى يوصل طلبي؟',big?'نتواصل معك خلال ساعات لتأكيد موعد التوصيل والتركيب، وعادة من 7 إلى 14 يومًا.':'يصلك غدًا داخل الرياض إذا طلبت قبل الساعة 4 عصرًا، ومن 2 إلى 4 أيام لباقي المدن.'],
  ['هل المنتج أصلي؟','نعم، La Maison Dorée الوكيل المعتمد لـ '+(p.brand||'علاماتنا')+' في المملكة، وكل قطعة تُفحص قبل الشحن.'],
  ['هل أقدر أشوف القطعة قبل الشراء؟','أكيد، تفضّل بزيارة معرضنا في حي حطين أو حي الصحراء، أو اطلب فيديو مباشر للقطعة عبر واتساب.']];
  acc.insertAdjacentHTML('beforeend','<details class="px-faq"><summary>أسئلة شائعة</summary>'+Q.map(function(q){return '<div class="px-q"><b>'+q[0]+'</b><p>'+q[1]+'</p></div>'}).join('')+'</details>')}
}
/* recently viewed rail on product + home */
var rel=pg==='product'?$('#rel'):($('#out-grid')||null);
var list=rv().filter(function(x){return x!==id&&L.byId[x]}).slice(0,4);
if(rel&&list.length>=2){
 var sec=rel.closest('section')||rel.parentElement;
 sec.insertAdjacentHTML('afterend','<section class="wrap sec px-rv"><div class="sec-h"><h2 class="h2">شاهدتها مؤخرًا</h2></div><div class="grid" id="rv-grid"></div></section>');
 $('#rv-grid').innerHTML=list.map(function(x){return L.card(L.byId[x])}).join('');
}
})();
