/* La Maison Dorée v4: concierge checkout (side pop-up + full page) */
(function(){
var L=window.LMD;if(!L)return;
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var FREE=1000,EXP=35,WA='966533301664';
function load(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var AR=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],MO=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function dAt(n){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return d}
function dLabel(d){return AR[d.getDay()]+' '+d.getDate()+' '+MO[d.getMonth()]}
var SV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">';
var ICO={
 ok:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 x:SV+'<path d="M6 6l12 12M18 6L6 18"/></svg>',
 lock:SV+'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>',
 glove:SV+'<path d="M7 21V11l-2-3a1.5 1.5 0 012.5-1.6L9 8V4.5a1.5 1.5 0 013 0V9 3.5a1.5 1.5 0 013 0V9 5a1.5 1.5 0 013 0v9a7 7 0 01-7 7H7z"/></svg>',
 truck:SV+'<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
 store:SV+'<path d="M3 9l2-5h14l2 5M4 9v11h16V9M9 20v-6h6v6"/></svg>',
 gift:SV+'<rect x="3" y="8" width="18" height="13"/><path d="M3 12h18M12 8v13M12 8S10.5 3 8 4s1 4 4 4zM12 8s1.5-5 4-4-1 4-4 4z"/></svg>',
 shield:SV+'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
 box:SV+'<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/></svg>',
 ret:SV+'<path d="M4 10h12a4 4 0 010 8h-3M4 10l4-4M4 10l4 4"/></svg>',
 pin:SV+'<path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
 chat:SV+'<path d="M4 5h16v11H8l-4 4z"/><path d="M8 10h8M8 13h5"/></svg>',
 wa:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.6-.1 1.1z"/></svg>'
};
var STEPS=['الطلب','بياناتك','التسليم','الدفع'],RN=['I','II','III','IV'];
var S={items:[],step:1,ship:null,pay:'card',plan:'full',gift:false,coupon:0,day:null,slot:1,store:'حطين',f:{}};

function items(now){
 if(now){var b=load('lmd_buynow',[]);if(b.length)return b}
 var c=load('lmd_cart',[]).filter(function(i){return L.byId[i.id]&&i.q>0});
 return c.length?c:[{id:'cn42',q:1}];
}
function P(i){return L.byId[i.id]}
function bulky(){return S.items.some(function(i){var p=P(i);return p.cat==='outdoor'||p.cat==='furniture'})}
function sub(){return S.items.reduce(function(a,i){return a+P(i).price*i.q},0)}
function was(){return S.items.reduce(function(a,i){var p=P(i);return a+Math.max(0,(p.was||p.price)-p.price)*i.q},0)}
function shipCost(){return S.ship==='exp'&&sub()<FREE?EXP:0}
function total(){return Math.max(0,sub()+shipCost()-S.coupon)}
function M(n){return L.money(Math.round(n*100)/100)}
function q4(){return Math.round(total()/4*100)/100}
function lead(){return S.ship==='wg'?3:S.ship==='exp'?1:0}
function days(){var o=[],k=lead();while(o.length<8){var d=dAt(k);if(d.getDay()!==5)o.push(k);k++}return o}
var SLOTS=['9 ص – 1 م','1 م – 5 م','5 م – 9 م'];

function timeline(){
 return '<ol class="cf-tl">'+STEPS.map(function(s,i){return '<li><span class="cf-dot"><em>'+RN[i]+'</em><i>'+ICO.ok+'</i></span><b>'+s+'</b></li>'}).join('')+'</ol>';
}
function piece(){
 var a=S.items[0],p=P(a),n=S.items.reduce(function(x,i){return x+i.q},0);
 return '<details class="cf-piece"><summary><span class="cf-pi"><img src="'+p.imgs[0]+'" alt=""></span><span class="cf-pt"><small>'+esc(p.brand||'La Maison Dorée')+'</small><b>'+esc(p.name)+'</b><em>'+(n>1?n+' قطع في طلبك · ':'')+'عرض التفاصيل</em></span><span class="cf-pp">'+M(total())+'</span></summary><div class="cf-pd">'+
  S.items.map(function(i){var q=P(i);return '<div class="cf-li"><span class="cf-im"><img src="'+q.imgs[0]+'" alt=""><i>'+i.q+'</i></span><span class="cf-ln">'+esc(q.name)+'<small>'+esc(q.brand||'')+'</small></span><b>'+M(q.price*i.q)+'</b></div>'}).join('')+totals()+'</div></details>';
}
function totals(){
 var w=was(),sh=shipCost();
 return '<div class="cf-tots"><div><span>قيمة القطع</span><span>'+M(sub()+w)+'</span></div>'+
  (w>0?'<div class="cf-save"><span>الخصم على القطع</span><span>− '+M(w)+'</span></div>':'')+
  (S.coupon?'<div class="cf-save"><span>كود الخصم</span><span>− '+M(S.coupon)+'</span></div>':'')+
  '<div><span>'+(S.ship==='wg'?'التوصيل والتركيب':'التوصيل')+'</span><span>'+(sh?M(sh):'<em class="cf-free">مجاني</em>')+'</span></div>'+
  '<div class="cf-grand"><span>الإجمالي<small>شامل ضريبة القيمة المضافة</small></span><span>'+M(total())+'</span></div></div>';
}
function eyebrow(n){return '<p class="cf-eb">الخطوة '+['','الأولى','الثانية','الثالثة'][n]+' من ثلاث</p>'}
function fld(id,label,attrs,pre){var v=S.f[id]||'';return '<label class="cf-f'+(v?' has':'')+'"><span>'+label+'</span>'+(pre?'<div class="cf-tel"><em>'+pre+'</em><input id="cf-'+id+'" value="'+esc(v)+'" '+attrs+'></div>':'<input id="cf-'+id+'" value="'+esc(v)+'" '+attrs+'>')+'<small class="cf-err"></small></label>'}
function concierge(){return '<div class="cf-cg"><span class="cf-cgi">'+ICO.chat+'</span><span><b>مستشار المعرض معك حتى التسليم</b><small>سؤال عن المقاس أو الخامة أو الموعد؟ نرد عليك خلال دقائق.</small></span><a target="_blank" rel="noopener" href="https://wa.me/'+WA+'?text='+encodeURIComponent('السلام عليكم، عندي سؤال قبل إتمام طلبي')+'">'+ICO.wa+'<span>تحدّث معنا</span></a></div>'}

function stepHtml(){
 if(S.step===1)return '<div class="cf-step">'+eyebrow(1)+'<h3>بياناتك</h3><p class="cf-sub">بدون تسجيل حساب. نرسل لك التأكيد وتفاصيل التسليم على واتساب.</p>'+
  '<div class="cf-xp"><button type="button" data-xp="ap" class="ap">Apple Pay</button><button type="button" data-xp="tb" class="tb">tabby</button><button type="button" data-xp="tm" class="tm">tamara</button></div><div class="cf-or"><span>أو أكمل بياناتك</span></div>'+
  fld('ph','رقم الجوال','type="tel" inputmode="numeric" maxlength="9" placeholder="5XXXXXXXX" autocomplete="tel-national"','+966')+
  fld('nm','الاسم الكامل','autocomplete="name"')+
  '<div class="cf-2"><label class="cf-f has"><span>المدينة</span><select id="cf-ct">'+['الرياض','جدة','الدمام','الخبر','مكة المكرمة','المدينة المنورة'].map(function(c){return '<option'+(S.f.ct===c?' selected':'')+'>'+c+'</option>'}).join('')+'</select></label>'+fld('ds','الحي','autocomplete="address-level3"')+'</div>'+
  fld('na','العنوان الوطني المختصر (اختياري)','placeholder="مثال: RRRD2929"')+
  '<button type="button" class="cf-loc">'+ICO.pin+'<span>حدّد موقعك على الخريطة</span></button>'+concierge()+'</div>';
 if(S.step===2){var r=S.f.ct||'الرياض',bk=bulky();
  var o=[];
  if(bk)o.push(['wg',ICO.glove,'التوصيل والتركيب بالقفازات البيضاء','فريقنا يوصل القطعة، يركّبها في مكانها، ويأخذ التغليف معه.','مجاني',true]);
  else o.push(['exp',ICO.truck,'توصيل فاخر','في صندوق La Maison Dorée مع بطاقة إهداء.',sub()>=FREE?'مجاني':M(EXP),true]);
  o.push(['pick',ICO.store,'استلام من المعرض','حطين أو الصحراء، جاهز خلال ساعتين، مع تجربة القطعة قبل الاستلام.','مجاني',false]);
  if(!S.ship)S.ship=o[0][0];
  var ds=days();if(S.day==null||ds.indexOf(S.day)<0)S.day=ds[0];
  var h='<div class="cf-step">'+eyebrow(2)+'<h3>التسليم</h3><p class="cf-sub">'+ICO.pin+' '+esc(r)+'، '+esc(S.f.ds||'')+' <a href="#" data-go="1">تعديل</a></p>'+
   o.map(function(x){return '<label class="cf-opt cf-big'+(S.ship===x[0]?' on':'')+'"><input type="radio" name="cf-ship" value="'+x[0]+'"'+(S.ship===x[0]?' checked':'')+'><span class="cf-oi">'+x[1]+'</span><span class="cf-ot"><b>'+x[2]+(x[5]?' <i class="cf-rec">موصى به</i>':'')+'</b><small>'+x[3]+'</small></span><em>'+x[4]+'</em></label>'}).join('');
  if(S.ship==='pick'){h+='<p class="cf-lbl">اختر المعرض</p><div class="cf-chips">'+['حطين','الصحراء'].map(function(s){return '<button type="button" data-store="'+s+'" class="'+(S.store===s?'on':'')+'">معرض '+s+'</button>'}).join('')+'</div>'}
  h+='<p class="cf-lbl">'+(S.ship==='pick'?'موعد الاستلام':'اختر يوم التسليم')+'</p><div class="cf-days">'+ds.map(function(k){var d=dAt(k);return '<button type="button" data-day="'+k+'" class="'+(S.day===k?'on':'')+'"><small>'+(k===0?'اليوم':k===1?'غدًا':AR[d.getDay()])+'</small><b>'+d.getDate()+'</b><small>'+MO[d.getMonth()]+'</small></button>'}).join('')+'</div>'+
   '<p class="cf-lbl">الوقت المفضّل</p><div class="cf-chips">'+SLOTS.map(function(s,i){return '<button type="button" data-slot="'+i+'" class="'+(S.slot===i?'on':'')+'">'+s+'</button>'}).join('')+'</div>'+
   '<label class="cf-gift'+(S.gift?' on':'')+'"><input type="checkbox" id="cf-gift"'+(S.gift?' checked':'')+'><span class="cf-oi">'+ICO.gift+'</span><span class="cf-ot"><b>هذا الطلب هدية</b><small>تغليف فاخر وبطاقة بخط اليد، بدون فاتورة داخل الشحنة.</small></span><span class="cf-ck">'+ICO.ok+'</span></label>'+
   '<div class="cf-gm"'+(S.gift?'':' hidden')+'><textarea id="cf-gm" placeholder="اكتب إهداءك هنا، ونكتبه لك على بطاقة La Maison Dorée">'+esc(S.f.gm||'')+'</textarea></div></div>';
  return h;}
 if(S.step===3){var q=q4();
  var o=[['card','مدى أو فيزا أو ماستركارد','<i class="cf-lg"><b>mada</b><b>VISA</b><b>MC</b></i>'],['ap','Apple Pay','<i class="cf-lg"><b class="k">Apple Pay</b></i>']];
  var b=[['tb','tabby','<i class="cf-lg"><b class="tbb">tabby</b></i>'],['tm','tamara','<i class="cf-lg"><b class="tmm">tamara</b></i>']];
  var list=S.plan==='split'?b:o;if(list.map(function(x){return x[0]}).indexOf(S.pay)<0)S.pay=list[0][0];
  return '<div class="cf-step">'+eyebrow(3)+'<h3>الدفع</h3>'+
  '<div class="cf-plan"><button type="button" data-plan="full" class="'+(S.plan==='full'?'on':'')+'"><small>ادفع كاملًا</small><b>'+M(total())+'</b></button><button type="button" data-plan="split" class="'+(S.plan==='split'?'on':'')+'"><i class="cf-tag">بلا فوائد</i><small>قسّطها على 4 دفعات</small><b>'+M(q)+' <span>/ شهريًا</span></b></button></div>'+
  list.map(function(x){return '<label class="cf-opt'+(S.pay===x[0]?' on':'')+'"><input type="radio" name="cf-pay" value="'+x[0]+'"'+(S.pay===x[0]?' checked':'')+'><span class="cf-rd"></span><span class="cf-ot"><b>'+x[1]+'</b></span>'+x[2]+'</label>'}).join('')+
  (S.plan==='split'?'<p class="cf-note">الدفعة الأولى '+M(q)+' اليوم، والباقي على 3 أشهر. موافقة فورية بدون أوراق.</p>':'')+
  '<details class="cf-cpd"><summary>عندك كود خصم؟</summary><div class="cf-cp"><input id="cf-cp" placeholder="أدخل الكود" aria-label="كود الخصم"><button type="button" id="cf-cpb">تطبيق</button></div><small class="cf-cpm"></small></details>'+
  '<div class="cf-recap"><span class="cf-oi">'+ICO.pin+'</span><p><b>'+(S.ship==='pick'?'استلام من معرض '+S.store:S.ship==='wg'?'توصيل وتركيب بالقفازات البيضاء':'توصيل فاخر')+'</b><small>'+dLabel(dAt(S.day))+' · '+SLOTS[S.slot]+'</small></p><a href="#" data-go="2">تعديل</a></div>'+
  totals()+
  '<ul class="cf-assure"><li>'+ICO.shield+'<span>ضمان الأصالة<small>وكيل معتمد</small></span></li><li>'+ICO.box+'<span>شحنة مؤمّنة<small>بالكامل حتى التسليم</small></span></li><li>'+ICO.ret+'<span>استبدال 7 أيام<small>بدون تعقيد</small></span></li></ul></div>';}
}
function cta(){
 var t=['','متابعة إلى التسليم','متابعة إلى الدفع',(S.plan==='split'?'ادفع '+M(q4())+' اليوم':'تأكيد الطلب · '+M(total()))][S.step];
 return '<div class="cf-foot">'+(S.step>1?'<button type="button" class="cf-back" data-go="'+(S.step-1)+'" aria-label="رجوع"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 6l6 6-6 6"/></svg></button>':'')+'<button type="button" class="cf-next" data-next>'+(S.step===3?'<span class="cf-lk">'+ICO.lock+'</span>':'')+t+'</button></div>'+
  '<p class="cf-terms">بإتمام الطلب فإنك توافق على <a href="#">الشروط والأحكام</a> و<a href="#">سياسة الاستبدال</a></p>';
}

var root=null,isPop=false;
function updTL(st){
 var w=$('.cf-tlw',root);if(!w)return;var s=st==null?S.step:st;
 var fresh=!w.firstChild;if(fresh)w.innerHTML=timeline();
 var tl=$('.cf-tl',w),pv=Math.min(s/(STEPS.length-1),1);
 if(fresh){tl.style.setProperty('--p','0');setTimeout(function(){tl.style.setProperty('--p',pv)},150)}else tl.style.setProperty('--p',pv);
 $$('li',tl).forEach(function(li,i){li.className=i<s?'is-done':(i===s?'is-cur':'')});
}
function render(dir){
 if(!root)return;
 var body=$('.cf-body',root);updTL();
 body.innerHTML=piece()+'<div class="cf-anim '+(dir<0?'from-l':'from-r')+'">'+stepHtml()+'</div>';
 $('.cf-ctas',root).innerHTML=cta();
 requestAnimationFrame(function(){var a=$('.cf-anim',root);if(a)a.classList.add('in')});
 body.scrollTop=0;if(!isPop)window.scrollTo({top:0,behavior:'smooth'});
 if(!isPop&&window.__cfSide)window.__cfSide();
}
function soft(){var b=$('.cf-body',root),y=b.scrollTop;$('.cf-anim',root).innerHTML=stepHtml();var pc=$('.cf-piece',root),op=pc&&pc.open;pc.outerHTML=piece();if(op)$('.cf-piece',root).open=true;$('.cf-ctas',root).innerHTML=cta();b.scrollTop=y;if(!isPop&&window.__cfSide)window.__cfSide()}
function readF(){['ph','nm','ds','na','gm'].forEach(function(k){var e=$('#cf-'+k,root);if(e)S.f[k]=e.value.trim()});var c=$('#cf-ct',root);if(c)S.f.ct=c.value}
function err(id,m){var e=$('#cf-'+id,root);if(!e)return;var l=e.closest('.cf-f');l.classList.toggle('bad',!!m);$('.cf-err',l).textContent=m||''}
function valid(){
 readF();var ok=true,ph=(S.f.ph||'').replace(/\D/g,'');
 if(!/^5\d{8}$/.test(ph)){err('ph','أدخل رقم جوال سعودي صحيح يبدأ بـ 5');ok=false}else err('ph');
 if((S.f.nm||'').length<3){err('nm','اكتب اسمك الكامل');ok=false}else err('nm');
 if(!S.f.ds){err('ds','اكتب اسم الحي');ok=false}else err('ds');
 if(!ok){var b=$('.cf-f.bad input',root);if(b)b.focus()}
 return ok;
}
function go(n){var d=n>S.step?1:-1;readF();S.step=n;render(d);if(d>0)track(n===2?'add_contact_info':'add_shipping_info')}
function pay(){
 var body=$('.cf-body',root);$('.cf-ctas',root).innerHTML='';
 var steps=['التحقق من بياناتك','حجز القطعة باسمك','تأكيد موعد التسليم','تأمين عملية الدفع'];
 body.innerHTML='<div class="cf-proc"><div class="cf-ring"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26"/></svg><span>LMD</span></div><h3>نجهّز طلبك…</h3><ul>'+steps.map(function(s){return '<li><i>'+ICO.ok+'</i>'+s+'</li>'}).join('')+'</ul></div>';
 var li=$$('.cf-proc li',body),k=0;
 var iv=setInterval(function(){if(k<li.length){li[k].classList.add('on');k++}else{clearInterval(iv);done()}},600);
}
function done(){track('purchase',{transaction_id:'LMD-'+Date.now().toString().slice(-6)});
 updTL(4);
 if(S.day==null)S.day=days()[0];
 var n='LMD-'+Math.floor(100000+Math.random()*899999),t=total(),when=dLabel(dAt(S.day))+' · '+SLOTS[S.slot];
 var how=S.ship==='pick'?'استلام من معرض '+S.store:S.ship==='wg'?'توصيل وتركيب':'توصيل فاخر';
 var tr=[['تم تأكيد الطلب','الآن'],['تجهيز وفحص القطعة',S.gift?'مع تغليف الهدية وبطاقة الإهداء':'نفحص كل قطعة يدويًا قبل خروجها'],[S.ship==='pick'?'جاهز في المعرض':'في الطريق إليك',S.ship==='pick'?'نرسل لك رسالة عند الجاهزية':'نرسل لك اسم المندوب ورقمه على واتساب'],[S.ship==='pick'?'الاستلام':S.ship==='wg'?'التسليم والتركيب':'التسليم',when]];
 localStorage.setItem('lmd_cart','[]');localStorage.removeItem('lmd_buynow');$$('[data-cart-n]').forEach(function(e){e.textContent=''});
 var wa='https://wa.me/'+WA+'?text='+encodeURIComponent('السلام عليكم، أود متابعة طلبي رقم '+n);
 $('.cf-body',root).innerHTML='<div class="cf-done"><p class="cf-merci">Merci</p><div class="cf-check"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-15"/></svg></div><h3>شكرًا لك'+(S.f.nm?'، '+esc(S.f.nm.split(' ')[0]):'')+'</h3><p>تم تأكيد طلبك، وقطعتك محجوزة باسمك.</p>'+
  '<div class="cf-no"><span>رقم الطلب</span><b>'+n+'</b><span>'+how+'</span><b>'+when+'</b><span>الإجمالي</span><b>'+M(t)+'</b></div>'+
  '<h4>رحلة طلبك</h4><ol class="cf-track">'+tr.map(function(x,i){return '<li style="--d:'+(i*.4+.5)+'s" class="'+(i===0?'now':'')+'"><span class="cf-tdot">'+(i===0?ICO.ok:'')+'</span><b>'+x[0]+'</b><small>'+x[1]+'</small></li>'}).join('')+'</ol>'+
  '<p class="cf-sub" style="justify-content:center">أرسلنا التأكيد إلى واتساب +966 '+esc(S.f.ph||'')+'</p><p class="cf-demo">(نسخة تجريبية: لم يُرسَل أو يُحفظ أي طلب)</p></div>';
 $('.cf-ctas',root).innerHTML='<div class="cf-foot"><a class="cf-wa" href="'+wa+'" target="_blank" rel="noopener">'+ICO.wa+' تابع طلبك</a><a class="cf-next" href="index.html">متابعة التسوّق</a></div>';
 var sd=$('.cf-side');if(!isPop&&sd)sd.style.display='none';
}
function bind(){
 root.addEventListener('click',function(e){
  var t=e.target.closest('[data-next],[data-go],[data-xp],#cf-cpb,[data-cf-close],.cf-loc,[data-day],[data-slot],[data-plan],[data-store]');if(!t)return;
  if(t.hasAttribute('data-cf-close')){closePop();return}
  if(t.dataset.go){e.preventDefault();go(+t.dataset.go);return}
  if(t.dataset.day){S.day=+t.dataset.day;$$('[data-day]',root).forEach(function(b){b.classList.toggle('on',b===t)});return}
  if(t.dataset.slot){S.slot=+t.dataset.slot;$$('[data-slot]',root).forEach(function(b){b.classList.toggle('on',b===t)});return}
  if(t.dataset.store){S.store=t.dataset.store;$$('[data-store]',root).forEach(function(b){b.classList.toggle('on',b===t)});return}
  if(t.dataset.plan){S.plan=t.dataset.plan;soft();return}
  if(t.classList.contains('cf-loc')){t.innerHTML=ICO.ok+'<span>تم تحديد الموقع</span>';t.classList.add('ok');return}
  if(t.id==='cf-cpb'){var v=($('#cf-cp',root).value||'').trim().toUpperCase();if(v==='WELCOME100'){S.coupon=100;soft();$('.cf-cpd',root).open=true;var mm=$('.cf-cpm',root);mm.textContent='✓ تم تطبيق خصم 100 ريال';mm.className='cf-cpm ok'}else{var m=$('.cf-cpm',root);m.textContent='الكود غير صحيح';m.className='cf-cpm bad'}return}
  if(t.dataset.xp){if(!valid())return;S.pay=t.dataset.xp;S.plan=t.dataset.xp==='ap'?'full':'split';if(!S.ship)S.ship=bulky()?'wg':'exp';pay();return}
  if(t.hasAttribute('data-next')){if(S.step===1){if(valid())go(2)}else if(S.step===2){readF();go(3)}else{track('add_payment_info',{payment_type:S.pay});pay()}}
 });
 root.addEventListener('change',function(e){
  var t=e.target;
  if(t.name==='cf-ship'){S.ship=t.value;readF();soft()}
  if(t.name==='cf-pay'){S.pay=t.value;$$('[name=cf-pay]',root).forEach(function(x){x.closest('.cf-opt').classList.toggle('on',x.checked)})}
  if(t.id==='cf-gift'){S.gift=t.checked;t.closest('.cf-gift').classList.toggle('on',t.checked);$('.cf-gm',root).hidden=!t.checked}
 });
 root.addEventListener('input',function(e){var l=e.target.closest('.cf-f');if(e.target.id==='cf-ph')e.target.value=e.target.value.replace(/\D/g,'').slice(0,9);if(l){l.classList.toggle('has',!!e.target.value);if(l.classList.contains('bad')){l.classList.remove('bad');$('.cf-err',l).textContent=''}}});
}
function shell(pop){
 return '<div class="cf-head"><div class="cf-brand"><small>LA MAISON</small><b>DORÉE</b></div><span class="cf-safe">'+ICO.lock+'<span>دفع آمن ومشفّر</span></span>'+(pop?'<button type="button" class="cf-x" data-cf-close aria-label="إغلاق">'+ICO.x+'</button>':'')+'</div><div class="cf-tlw"></div><div class="cf-body"></div><div class="cf-ctas"></div>';
}
var scrim;
function track(ev,extra){try{var its=S.items.map(function(i){var p=P(i);return {item_id:p.sku||p.id,item_name:p.name,price:p.price,quantity:i.q}});var d={event:ev,ecommerce:Object.assign({currency:'SAR',value:Math.round(total()*100)/100,items:its},extra||{})};(window.dataLayer=window.dataLayer||[]).push({ecommerce:null});window.dataLayer.push(d);var FB={begin_checkout:'InitiateCheckout',add_payment_info:'AddPaymentInfo',purchase:'Purchase'};if(window.fbq&&FB[ev])fbq('track',FB[ev],{currency:'SAR',value:d.ecommerce.value,num_items:its.length});if(window.LMD_DEBUG_EVENTS)console.log('[track]',ev,d)}catch(e){}}
window.LMDTrack=track;
function reset(now){S.items=items(now);S.step=1;S.coupon=0;S.ship=null;S.day=null;S.plan='full';S.pay='card'}
function openPop(now){
 reset(now);
 if(!root||!isPop){
  scrim=document.createElement('div');scrim.className='cf-scrim';document.body.appendChild(scrim);scrim.addEventListener('click',closePop);
  root=document.createElement('aside');root.className='cf cf-pop';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','إتمام الطلب');root.innerHTML=shell(true);document.body.appendChild(root);isPop=true;bind();
 }else{$('.cf-tlw',root).innerHTML=''}
 $$('.drawer.open').forEach(function(d){d.classList.remove('open')});var sc=$('#scrim');if(sc)sc.classList.remove('open');
 render(1);document.body.style.overflow='hidden';
 requestAnimationFrame(function(){requestAnimationFrame(function(){root.classList.add('open');scrim.classList.add('open')})});
}
function closePop(){if(!root)return;root.classList.remove('open');scrim.classList.remove('open');document.body.style.overflow=''}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&isPop)closePop()});

window.addEventListener('click',function(e){
 var t=e.target.closest('[data-now],#buynow,a[href="checkout.html"]');if(!t||(root&&root.contains(t)))return;
 if(document.body.dataset.page==='co2')return;
 if(t.tagName==='A'&&window.LMD_CFG&&LMD_CFG.checkoutPage)return; /* v5: go to the full checkout page */
 e.preventDefault();e.stopPropagation();
 if(t.dataset.now){localStorage.setItem('lmd_buynow',JSON.stringify([{id:t.dataset.now,q:1}]));openPop(true);return}
 if(t.id==='buynow'){var id=new URLSearchParams(location.search).get('id'),qi=$('#qty input')||$('#pq');localStorage.setItem('lmd_buynow',JSON.stringify([{id:id,q:Math.max(1,+(qi&&(qi.value||qi.textContent))||1)}]));openPop(true);return}
 openPop(false);
},true);

var pg=$('#co-flow');
if(pg){root=pg;root.className='cf cf-page';root.innerHTML=shell(false);reset(new URLSearchParams(location.search).get('now'));bind();
 var w=document.createElement('aside');w.className='cf-side';pg.parentNode.appendChild(w);
 window.__cfSide=function(){var p=P(S.items[0]);w.innerHTML='<div class="cf-sh"><img src="'+p.imgs[0]+'" alt=""></div><div class="cf-sb"><p class="cf-eb">ملخص الطلب</p>'+S.items.map(function(i){var q=P(i);return '<div class="cf-li"><span class="cf-im"><img src="'+q.imgs[0]+'" alt=""><i>'+i.q+'</i></span><span class="cf-ln">'+esc(q.name)+'<small>'+esc(q.brand||'')+'</small></span><b>'+M(q.price*i.q)+'</b></div>'}).join('')+totals()+'<ul class="cf-assure"><li>'+ICO.shield+'<span>ضمان الأصالة</span></li><li>'+ICO.box+'<span>شحنة مؤمّنة</span></li><li>'+ICO.ret+'<span>استبدال 7 أيام</span></li></ul>'+concierge()+'</div>'};
 render(1);track('begin_checkout');
}
window.LMDCheckout={open:openPop};
})();
