(function(){
var L=window.LMD;if(!L)return;var P=L.P,by=L.byId;
function pick(k){
 if(k==='gift')return P.filter(function(p){return p.price<1000&&p.cat!=='outdoor'}).sort(function(a,b){return b.reviews-a.reviews});
 if(k==='best')return P.filter(function(p){return p.best}).sort(function(a,b){return b.reviews-a.reviews});
 return P.filter(function(p){return p.cat===k}).sort(function(a,b){return (b.best-a.best)||(b.reviews-a.reviews)});
}
var chips=document.querySelectorAll('#rt-chips button'),all=document.getElementById('rt-all');
function rc(k){L.fill('#best-grid',pick(k).slice(0,8));chips.forEach(function(b){b.classList.toggle('on',b.dataset.rc===k)});if(all)all.href=k==='furniture'?'furniture.html':'shop.html?c='+(k==='gift'?'gifts':k)}
if(chips.length){chips.forEach(function(b){b.addEventListener('click',function(){rc(b.dataset.rc)})});rc('best')}
if(document.getElementById('offer-grid')){var W=P.filter(function(p){return p.was}),g={},out=[];W.forEach(function(p){(g[p.cat]=g[p.cat]||[]).push(p)});var ks=Object.keys(g);for(var i=0;out.length<8&&i<20;i++)ks.forEach(function(x){if(g[x][i]&&out.length<8)out.push(g[x][i])});L.fill('#offer-grid',out)}
if(document.getElementById('out-grid')&&document.querySelector('.rt-look'))L.fill('#out-grid',P.filter(function(p){return p.cat==='furniture'}).slice(1,9));
var lk=document.getElementById('look');
if(lk){var items=['od22','od5','od0'].map(function(i){return by[i]}).filter(Boolean);var q={};items.forEach(function(p){q[p.id]=1});
 function tot(){return items.reduce(function(a,p){return a+p.price*q[p.id]},0)}
 function draw(){lk.innerHTML=items.map(function(p,i){return '<div class="rt-li"><span class="rt-n">'+(i+1)+'</span><a href="product.html?id='+p.id+'" class="rt-li-i"><img src="'+p.imgs[p.imgs.length-1]+'" alt=""></a><div class="rt-li-t"><a href="product.html?id='+p.id+'">'+p.name+'</a><div class="rt-li-p">'+L.money(p.price)+(p.was?' <s>'+L.fmt(p.was)+'</s>':'')+'</div></div><div class="rt-step"><button data-lq="'+p.id+'" data-d="-1" aria-label="أقل">−</button><span>'+q[p.id]+'</span><button data-lq="'+p.id+'" data-d="1" aria-label="أكثر">+</button></div></div>'}).join('')+
  '<div class="rt-li-tot"><span>المجموع</span><b>'+L.money(tot())+'</b></div><button class="rt-add big" id="look-add">أضف الإطلالة كاملة إلى السلة</button><div class="rt-li-note">أو 4 دفعات بقيمة '+L.fmt(Math.round(tot()/4))+' بلا فوائد</div>'}
 draw();
 lk.addEventListener('click',function(e){var b=e.target.closest('[data-lq]');if(b){q[b.dataset.lq]=Math.max(0,q[b.dataset.lq]+(+b.dataset.d));draw();return}
  if(e.target.closest('#look-add')){items.forEach(function(p){if(q[p.id])L.add(p.id,q[p.id],true)});var o=document.querySelector('[data-open="cart"]');if(o)o.click()}})}
})();
