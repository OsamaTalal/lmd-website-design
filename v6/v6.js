/* v6: sample reviews (clearly labelled as design samples until real reviews are connected) */
(function(){var $=function(s){return document.querySelector(s)};var L=window.LMD||{},I=window.LMD_ICONS||{};
var R=[
 {n:'نورة ع.',c:'الرياض',d:'قبل أسبوعين',t:'الجودة أعلى من توقعي، والقماش ناعم ومريح. فريق التركيب كان مرتب وسريع ورفعوا التغليف كله.'},
 {n:'عبدالله م.',c:'الرياض',d:'قبل شهر',t:'استشرت المستشار على واتساب في المقاس وكان دقيق جدًا. القطعة جت مطابقة للصور تمامًا.'},
 {n:'ريم س.',c:'جدة',d:'قبل شهر',t:'التغليف ممتاز والتوصيل في الموعد. اللون على الطبيعة أجمل من الصور.'},
 {n:'فهد ق.',c:'الخبر',d:'قبل شهرين',t:'جلسة التراس صارت أحلى مكان في البيت. الخامات تتحمل الشمس والغبار بدون ما تتأثر.'},
 {n:'سارة ح.',c:'الرياض',d:'قبل 3 أشهر',t:'تجربة شراء سهلة من الموبايل، والتقسيط مع تابي ساعدني كثير.'}];
function st(n){var s='';for(var i=0;i<5;i++)s+='<i class="'+(i<n?'on':'')+'">'+(I.star||'★')+'</i>';return '<span class="rv"><span class="st">'+s+'</span></span>'}
function rc(r,p){return '<article class="rvc"><header><span class="av">'+r.n.charAt(0)+'</span><div><b>'+r.n+'</b><small>'+r.c+' · '+r.d+'</small></div><span class="vf">'+(I.ok||'')+' مشتري موثّق</span></header>'+st(5)+'<p>'+r.t+'</p>'+(p?'<a href="product.html?id='+p.id+'" class="rvc-p"><img src="'+p.imgs[0]+'" alt="" loading="lazy"><span>'+p.name+'</span></a>':'')+'</article>'}
var P=window.PRODUCTS||[];
var hr=$('#home-revs');if(hr){var pp=['od22','sf6','od11','od37','cn16'].map(function(i){return L.byId&&L.byId[i]});hr.innerHTML=R.map(function(r,i){return rc(r,pp[i])}).join('')}
var pl=$('#p-revlist');if(pl){pl.innerHTML='<div class="sh"><div><span class="ey">نماذج من التقييمات</span><h2>آراء العملاء</h2><p>تقييمات نموذجية لعرض التصميم، تُستبدل بتقييمات العملاء الموثّقة عند الربط بالمتجر.</p></div></div><div class="rvc-w">'+R.slice(0,3).map(function(r){return rc(r)}).join('')+'</div>'}
})();
