/* La Maison Dorée v4: checkout flow (side pop-up + full page), animated step timeline */
(function(){
var L=window.LMD;if(!L)return;
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var FREE=1000,EXP=35;
function load(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var AR=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],MO=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function day(n){var d=new Date();d.setDate(d.getDate()+n);return AR[d.getDay()]+' '+d.getDate()+' '+MO[d.getMonth()]}
var ICO={
 ok:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 bag:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>',
 user:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
 truck:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
 card:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19"/></svg>',
 x:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 lock:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>',
 pin:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
 wa:'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.6-.1 1.1z"/></svg>'
};
var STEPS=[['السلة','bag'],['بياناتك','user'],['التوصيل','truck'],['الدفع','card']];

var S={items:[],step:1,ship:'exp',pay:'card',gift:false,coupon:0,f:{}};
function items(now){
 if(now){var b=load('lmd_buynow',[]);if(b.length)return b}
 var c=load('lmd_cart',[]).filter(function(i){return L.byId[i.id]&&i.q>0});
 return c.length?c:[{id:'cn42',q:1}];
}
function sub(){return S.items.reduce(function(a,i){return a+L.byId[i.id].price*i.q},0)}
function was(){return S.items.reduce(function(a,i){var p=L.byId[i.id];return a+((p.was||p.price)-p.price)*i.q},0)}
function shipCost(){var t=sub();return S.ship==='exp'?(t>=FREE?0:EXP):0}
function total(){return Math.max(0,sub()+shipCost()-S.coupon)}
function M(n){return L.money(Math.round(n*100)/100)}

function timeline(){
 var pct=(S.step)/(STEPS.length-1)*100;
 return '<ol class="cf-tl" style="--p:'+Math.min(pct,100)+'%">'+STEPS.map(function(s,i){
  var st=i<S.step?'is-done':(i===S.step?'is-cur':'');
  return '<li class="'+st+'"><span class="cf-dot">'+(i<S.step?ICO.ok:ICO[s[1]])+'</span><b>'+s[0]+'</b></li>'}).join('')+'</ol>';
}
function summary(open){
 var n=S.items.reduce(function(a,i){return a+i.q},0),w=was();
 return '<details class="cf-sum"'+(open?' open':'')+'><summary><span>'+ICO.bag+' ملخص الطلب ('+n+')</span><b>'+M(total())+'</b></summary><div class="cf-sum-b">'+
  S.items.map(function(i){var p=L.byId[i.id];return '<div class="cf-li"><span class="cf-im"><img src="'+p.imgs[0]+'" alt=""><i>'+i.q+'</i></span><span class="cf-ln">'+esc(p.name)+'<small>'+esc(p.brand||'')+'</small></span><b>'+M(p.price*i.q)+'</b></div>'}).join('')+
  totals()+'</div></details>';
}
function totals(){
 var w=was(),sh=shipCost();
 return '<div class="cf-tots"><div><span>المجموع الفرعي</span><span>'+M(sub())+'</span></div>'+
  (w>0?'<div class="cf-save"><span>وفّرت من العروض</span><span>− '+M(w)+'</span></div>':'')+
  (S.coupon?'<div class="cf-save"><span>كود الخصم</span><span>− '+M(S.coupon)+'</span></div>':'')+
  '<div><span>التوصيل</span><span>'+(sh?M(sh):'<em class="cf-free">مجاني</em>')+'</span></div>'+
  '<div class="cf-grand"><span>الإجمالي <small>شامل الضريبة</small></span><span>'+M(total())+'</span></div></div>';
}
function freeBar(){
 var t=sub();if(t>=FREE)return '<div class="cf-fb ok">'+ICO.ok+' طلبك مؤهَّل للتوصيل السريع المجاني</div>';
 return '<div class="cf-fb">أضف '+M(FREE-t)+' للتوصيل المجاني<span><i style="width:'+Math.round(t/FREE*100)+'%"></i></span></div>';
}
function fld(id,label,attrs,pre){var v=S.f[id]||'';return '<label class="cf-f'+(v?' has':'')+'"><span>'+label+'</span>'+(pre?'<div class="cf-tel"><em>'+pre+'</em><input id="cf-'+id+'" value="'+esc(v)+'" '+attrs+'></div>':'<input id="cf-'+id+'" value="'+esc(v)+'" '+attrs+'>')+'<small class="cf-err"></small></label>'}
function stepHtml(){
 if(S.step===1)return '<div class="cf-step"><h3>معلومات التواصل والعنوان</h3><p class="cf-sub">بدون تسجيل دخول. نرسل لك التأكيد ورابط التتبع على واتساب.</p>'+
  '<div class="cf-xp"><button type="button" data-xp class="ap">Apple Pay</button><button type="button" data-xp class="tb">tabby</button><button type="button" data-xp class="tm">tamara</button></div><div class="cf-or"><span>أو أكمل بياناتك</span></div>'+
  fld('ph','رقم الجوال','type="tel" inputmode="numeric" maxlength="9" placeholder="5XXXXXXXX" autocomplete="tel-national" required','+966')+
  fld('nm','الاسم الكامل','autocomplete="name" required')+
  '<div class="cf-2"><label class="cf-f has"><span>المدينة</span><select id="cf-ct">'+['الرياض','جدة','الدمام','الخبر','مكة المكرمة','المدينة المنورة'].map(function(c){return '<option'+(S.f.ct===c?' selected':'')+'>'+c+'</option>'}).join('')+'</select></label>'+fld('ds','الحي','required')+'</div>'+
  fld('na','العنوان الوطني المختصر (اختياري)','placeholder="مثال: RRRD2929"')+
  '<button type="button" class="cf-loc">'+ICO.pin+' حدّد موقعك على الخريطة</button></div>';
 if(S.step===2){var r=S.f.ct||'الرياض',inR=r==='الرياض';
  var o=[['exp','توصيل سريع',inR?'يصلك '+day(1):'يصلك '+day(2),sub()>=FREE?0:EXP],['std','توصيل عادي','بين '+day(2)+' و'+day(4),0],['pick','استلام من المعرض','حي حطين · جاهز خلال ساعتين',0]];
  return '<div class="cf-step"><h3>طريقة التوصيل</h3><p class="cf-sub">'+ICO.pin+' '+esc(r)+'، '+esc(S.f.ds||'')+' <a href="#" data-go="1">تعديل</a></p>'+freeBar()+
  o.map(function(x){return '<label class="cf-opt'+(S.ship===x[0]?' on':'')+'"><input type="radio" name="cf-ship" value="'+x[0]+'"'+(S.ship===x[0]?' checked':'')+'><span class="cf-rd"></span><span class="cf-ot"><b>'+x[1]+'</b><small>'+x[2]+'</small></span><em>'+(x[3]?M(x[3]):'مجاني')+'</em></label>'}).join('')+
  '<label class="cf-gift'+(S.gift?' on':'')+'"><input type="checkbox" id="cf-gift"'+(S.gift?' checked':'')+'><span class="cf-ck">'+ICO.ok+'</span><span><b>هذا الطلب هدية</b><small>تغليف فاخر مجاني وبطاقة إهداء، بدون فاتورة داخل الشحنة</small></span></label>'+
  '<div class="cf-gm"'+(S.gift?'':' hidden')+'><textarea id="cf-gm" placeholder="اكتب إهداءك هنا…">'+esc(S.f.gm||'')+'</textarea></div></div>';}
 if(S.step===3){var t=total(),q=Math.round(t/4*100)/100;
  var o=[['card','بطاقة مدى أو فيزا أو ماستركارد','دفع آمن ومشفّر','<i class="cf-lg"><b>mada</b><b>VISA</b><b>MC</b></i>'],['ap','Apple Pay','ادفع بلمسة واحدة','<i class="cf-lg"><b class="k">Apple Pay</b></i>'],['tb','tabby','4 دفعات × '+M(q)+' بلا فوائد','<i class="cf-lg"><b class="tbb">tabby</b></i>'],['tm','tamara','قسّمها على 4 دفعات × '+M(q),'<i class="cf-lg"><b class="tmm">tamara</b></i>']];
  return '<div class="cf-step"><h3>الدفع</h3>'+
  o.map(function(x){return '<label class="cf-opt'+(S.pay===x[0]?' on':'')+'"><input type="radio" name="cf-pay" value="'+x[0]+'"'+(S.pay===x[0]?' checked':'')+'><span class="cf-rd"></span><span class="cf-ot"><b>'+x[1]+'</b><small>'+x[2]+'</small></span>'+x[3]+'</label>'}).join('')+
  '<div class="cf-cp"><input id="cf-cp" placeholder="كود الخصم" aria-label="كود الخصم"><button type="button" id="cf-cpb">تطبيق</button></div><small class="cf-cpm"></small>'+
  totals()+'<div class="cf-trust"><span>'+ICO.lock+' دفع آمن</span><span>'+ICO.ok+' استبدال 7 أيام</span><span>'+ICO.ok+' منتجات أصلية</span></div></div>';}
}
function cta(){
 var t=['','متابعة إلى التوصيل','متابعة إلى الدفع','ادفع '+M(total())][S.step];
 return '<div class="cf-foot">'+(S.step>1?'<button type="button" class="cf-back" data-go="'+(S.step-1)+'" aria-label="رجوع">→</button>':'')+'<button type="button" class="cf-next" data-next>'+t+'</button></div>'+
  '<p class="cf-terms">'+ICO.lock+' بإتمام الطلب فإنك توافق على <a href="#">الشروط والأحكام</a></p>';
}
var root=null,isPop=false;
function updTL(st){
 var w=$('.cf-tlw',root);if(!w)return;var s=st==null?S.step:st;
 var fresh=!w.firstChild;if(fresh){w.innerHTML=timeline()}
 var tl=$('.cf-tl',w),pv=Math.min(s/(STEPS.length-1)*100,100)+'%';
 if(fresh){tl.style.setProperty('--p','0%');setTimeout(function(){tl.style.setProperty('--p',pv)},120)}else tl.style.setProperty('--p',pv);
 $$('li',tl).forEach(function(li,i){li.className=i<s?'is-done':(i===s?'is-cur':'');$('.cf-dot',li).innerHTML=i<s?ICO.ok:ICO[STEPS[i][1]]});
}
function render(dir){
 if(!root)return;
 var body=$('.cf-body',root);
 updTL();body.innerHTML=summary(false)+'<div class="cf-anim '+(dir<0?'from-l':'from-r')+'">'+stepHtml()+'</div>';
 $('.cf-ctas',root).innerHTML=cta();
 requestAnimationFrame(function(){var a=$('.cf-anim',root);if(a)a.classList.add('in')});
 body.scrollTop=0;if(!isPop)window.scrollTo({top:0,behavior:'smooth'});
 var f=$('input:not([type=radio]):not([type=checkbox])',body);if(f&&S.step===1&&isPop&&matchMedia('(min-width:700px)').matches)setTimeout(function(){f.focus()},350);
}
function readF(){['ph','nm','ds','na','gm'].forEach(function(k){var e=$('#cf-'+k,root);if(e)S.f[k]=e.value.trim()});var c=$('#cf-ct',root);if(c)S.f.ct=c.value}
function err(id,m){var e=$('#cf-'+id,root);if(!e)return;var l=e.closest('.cf-f');l.classList.toggle('bad',!!m);$('.cf-err',l).textContent=m||''}
function valid(){
 readF();var ok=true;
 var ph=(S.f.ph||'').replace(/\D/g,'');if(!/^5\d{8}$/.test(ph)){err('ph','أدخل رقم جوال سعودي صحيح يبدأ بـ 5');ok=false}else err('ph');
 if((S.f.nm||'').length<3){err('nm','اكتب اسمك الكامل');ok=false}else err('nm');
 if(!S.f.ds){err('ds','اكتب اسم الحي');ok=false}else err('ds');
 if(!ok){var b=$('.cf-f.bad input',root);if(b)b.focus()}
 return ok;
}
function go(n){var d=n>S.step?1:-1;readF();S.step=n;render(d)}
function pay(){
 var body=$('.cf-body',root);$('.cf-ctas',root).innerHTML='';
 var steps=['التحقق من بياناتك','تأكيد التوفر في المخزون','تأمين عملية الدفع'];
 body.innerHTML='<div class="cf-proc"><div class="cf-spin"></div><h3>جارٍ إتمام طلبك…</h3><ul>'+steps.map(function(s){return '<li>'+s+'</li>'}).join('')+'</ul></div>';
 var li=$$('.cf-proc li',body),k=0;
 var iv=setInterval(function(){if(k<li.length){li[k].classList.add('on');k++}else{clearInterval(iv);done()}},650);
}
function done(){
 updTL(4);
 var n='LMD-'+Math.floor(100000+Math.random()*899999),t=total(),r=S.f.ct||'الرياض';
 var eta=S.ship==='pick'?'جاهز للاستلام خلال ساعتين':(S.ship==='exp'?day(r==='الرياض'?1:2):day(4));
 var tr=[['تم استلام الطلب','الآن · رقم '+n],['جارٍ التجهيز والتغليف',S.gift?'مع تغليف الهدية وبطاقة الإهداء':'نفحص كل قطعة قبل الشحن'],[S.ship==='pick'?'جاهز للاستلام':'خرج للتوصيل',S.ship==='pick'?'معرض حي حطين':'نرسل لك رقم المندوب على واتساب'],[S.ship==='pick'?'تم الاستلام':'تم التوصيل','المتوقع: '+eta]];
 localStorage.setItem('lmd_cart','[]');localStorage.removeItem('lmd_buynow');$$('[data-cart-n]').forEach(function(e){e.textContent=''});
 var wa='https://wa.me/966533301664?text='+encodeURIComponent('السلام عليكم، أود متابعة طلبي رقم '+n);
 $('.cf-body',root).innerHTML='<div class="cf-done"><div class="cf-check"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-15"/></svg></div><h3>شكرًا لك'+(S.f.nm?'، '+esc(S.f.nm.split(' ')[0]):'')+'</h3><p>تم استلام طلبك بنجاح</p><div class="cf-no"><span>رقم الطلب</span><b>'+n+'</b><span>الإجمالي</span><b>'+M(t)+'</b></div>'+
  '<h4>تتبّع طلبك</h4><ol class="cf-track">'+tr.map(function(x,i){return '<li style="--d:'+(i*.45+.3)+'s" class="'+(i===0?'now':'')+'"><span class="cf-tdot">'+(i===0?ICO.ok:'')+'</span><b>'+x[0]+'</b><small>'+x[1]+'</small></li>'}).join('')+'</ol>'+
  '<p class="cf-sub">أرسلنا التأكيد ورابط التتبع إلى واتساب +966 '+esc(S.f.ph||'')+'</p><p class="cf-demo">(نسخة تجريبية: لم يُرسَل أو يُحفظ أي طلب)</p></div>';
 $('.cf-ctas',root).innerHTML='<div class="cf-foot"><a class="cf-wa" href="'+wa+'" target="_blank" rel="noopener">'+ICO.wa+' تابع طلبك على واتساب</a><a class="cf-next" href="index.html">متابعة التسوّق</a></div>';
}
function bind(){
 root.addEventListener('click',function(e){
  var t=e.target.closest('[data-next],[data-go],[data-xp],#cf-cpb,[data-cf-close],.cf-loc');if(!t)return;
  if(t.hasAttribute('data-cf-close')){closePop();return}
  if(t.dataset.go){e.preventDefault();go(+t.dataset.go);return}
  if(t.classList.contains('cf-loc')){t.innerHTML=ICO.ok+' تم تحديد الموقع';t.classList.add('ok');return}
  if(t.id==='cf-cpb'){var v=($('#cf-cp',root).value||'').trim().toUpperCase(),m=$('.cf-cpm',root);if(v==='WELCOME100'){S.coupon=100;render(1);setTimeout(function(){var mm=$('.cf-cpm',root);mm.textContent='✓ تم تطبيق خصم 100';mm.className='cf-cpm ok'},50)}else{m.textContent='الكود غير صحيح';m.className='cf-cpm bad'}return}
  if(t.hasAttribute('data-xp')){if(S.step===1&&!valid())return;S.pay=t.classList.contains('ap')?'ap':t.classList.contains('tb')?'tb':'tm';pay();return}
  if(t.hasAttribute('data-next')){if(S.step===1){if(valid())go(2)}else if(S.step===2){readF();go(3)}else pay()}
 });
 root.addEventListener('change',function(e){
  var t=e.target;
  if(t.name==='cf-ship'){S.ship=t.value;readF();$$('[name=cf-ship]',root).forEach(function(x){x.closest('.cf-opt').classList.toggle('on',x.checked)});$('.cf-sum',root).outerHTML=summary(false);$('.cf-ctas',root).innerHTML=cta()}
  if(t.name==='cf-pay'){S.pay=t.value;$$('[name=cf-pay]',root).forEach(function(x){x.closest('.cf-opt').classList.toggle('on',x.checked)})}
  if(t.id==='cf-gift'){S.gift=t.checked;t.closest('.cf-gift').classList.toggle('on',t.checked);$('.cf-gm',root).hidden=!t.checked}
 });
 root.addEventListener('input',function(e){var l=e.target.closest('.cf-f');if(l){l.classList.toggle('has',!!e.target.value);if(l.classList.contains('bad')){l.classList.remove('bad');$('.cf-err',l).textContent=''}}if(e.target.id==='cf-ph')e.target.value=e.target.value.replace(/\D/g,'').slice(0,9)});
}
function shell(pop){
 return '<div class="cf-head"><div class="cf-brand"><small>LA MAISON</small><b>DORÉE</b></div><span class="cf-safe">'+ICO.lock+' دفع آمن</span>'+(pop?'<button type="button" class="cf-x" data-cf-close aria-label="إغلاق">'+ICO.x+'</button>':'')+'</div><div class="cf-tlw"></div><div class="cf-body"></div><div class="cf-ctas"></div>';
}
var scrim;
function openPop(now){
 S.items=items(now);S.step=1;S.coupon=0;if(root&&isPop){var w=$('.cf-tlw',root);w.innerHTML=''}
 if(!root||!isPop){
  scrim=document.createElement('div');scrim.className='cf-scrim';document.body.appendChild(scrim);scrim.addEventListener('click',closePop);
  root=document.createElement('aside');root.className='cf cf-pop';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','إتمام الطلب');root.innerHTML=shell(true);document.body.appendChild(root);isPop=true;bind();
 }
 $$('.drawer.open').forEach(function(d){d.classList.remove('open')});var sc=$('#scrim');if(sc)sc.classList.remove('open');
 render(1);document.body.style.overflow='hidden';
 requestAnimationFrame(function(){requestAnimationFrame(function(){root.classList.add('open');scrim.classList.add('open')})});
}
function closePop(){if(!root)return;root.classList.remove('open');scrim.classList.remove('open');document.body.style.overflow=''}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&isPop)closePop()});

/* intercept checkout entry points (capture phase, before app.js handlers) */
window.addEventListener('click',function(e){
 var t=e.target.closest('[data-now],#buynow,a[href="checkout.html"]');if(!t||(root&&root.contains(t)))return;
 if(document.body.dataset.page==='co2')return;
 e.preventDefault();e.stopPropagation();
 if(t.dataset.now){localStorage.setItem('lmd_buynow',JSON.stringify([{id:t.dataset.now,q:1}]));openPop(true);return}
 if(t.id==='buynow'){var id=new URLSearchParams(location.search).get('id'),qi=$('#qty input');localStorage.setItem('lmd_buynow',JSON.stringify([{id:id,q:Math.max(1,+(qi&&qi.value)||1)}]));openPop(true);return}
 openPop(false);
},true);

/* full checkout page */
var pg=$('#co-flow');
if(pg){root=pg;root.className='cf cf-page';root.innerHTML=shell(false);S.items=items(new URLSearchParams(location.search).get('now'));bind();
 var w=document.createElement('aside');w.className='cf-side';pg.parentNode.appendChild(w);
 var o=render;render=function(d){o(d);w.innerHTML='<h3>طلبك</h3>'+summary(true).replace('<details class="cf-sum" open>','<div class="cf-sum2">').replace(/<summary>[\s\S]*?<\/summary>/,'').replace('</details>','</div>')};
 render(1);
}
window.LMDCheckout={open:openPop};
})();
