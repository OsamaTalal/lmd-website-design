(function(){
var L=window.LMD;if(!L)return;
var tg=document.getElementById('best-grid'),off=document.getElementById('ed-offer'),all=document.getElementById('ed-all');
function edTab(k){var P=L.P,list;
 if(k==='offers'){var W=P.filter(function(p){return p.was}),by={};list=[];W.forEach(function(p){(by[p.cat]=by[p.cat]||[]).push(p)});var ks=Object.keys(by);for(var i=0;list.length<8&&i<20;i++)ks.forEach(function(x){if(by[x][i]&&list.length<8)list.push(by[x][i])})}
 else if(k==='new'){list=P.filter(function(p){return p.badge==='وصل حديثاً'||p.badge==='حصري أونلاين'});if(list.length<8)list=list.concat(P.slice().reverse().filter(function(p){return list.indexOf(p)<0}).slice(0,8-list.length))}
 else if(k==='gift'){list=P.filter(function(p){return p.price<1000&&p.cat!=='outdoor'}).sort(function(a,b){return b.reviews-a.reviews})}
 else list=P.filter(function(p){return p.best}).sort(function(a,b){return b.reviews-a.reviews});
 L.fill('#best-grid',list.slice(0,8));
 if(off)off.hidden=k!=='offers';
 if(all)all.href='shop.html?c='+({best:'best',offers:'best',new:'best',gift:'gifts'}[k]);
 document.querySelectorAll('.ed-tabs button').forEach(function(b){b.classList.toggle('on',b.dataset.et===k)})}
if(tg&&document.querySelector('.ed-tabs')){document.querySelectorAll('.ed-tabs button').forEach(function(b){b.addEventListener('click',function(){edTab(b.dataset.et)})});edTab('best')}
var cd=document.getElementById('cd');
if(cd){var end=new Date('2026-12-31T23:59:59+03:00').getTime();
 function z(n){return (n<10?'0':'')+n}
 function t(){var d=Math.max(0,end-Date.now())/1000;var v={d:Math.floor(d/86400),h:Math.floor(d%86400/3600),m:Math.floor(d%3600/60),s:Math.floor(d%60)};for(var k in v){var e=cd.querySelector('[data-cd="'+k+'"]');if(e)e.textContent=z(v[k])}}
 t();setInterval(t,1000)}

var BR={
 'Côte Noire':{o:'البرتغال · بإلهام فرنسي · أكثر من 20 عامًا',t:'زهورٌ لا تذبل، وعطرٌ يتجدّد بلمسة يد',f:['مصنوعة يدويًا في كل مرحلة: يُصبّ الجل وتُقصّ كل ساق وتُنسّق باليد','تُعطَّر وتُفحص وتُغلَّف يدويًا في علب هدايا مميّزة','عطور مستوحاة من ريف شارانت الفرنسي، بعضها من تأليف عطّارين باريسيين']},
 'Baobab Collection':{o:'بلجيكا · منذ 2002 · وُلدت في تنزانيا',t:'من حديقة في تنزانيا إلى أرقى البيوت',f:['شموع فاخرة متعددة الفتائل، تُعرض في هارودز وكبرى المتاجر العالمية','لكل إناء حرفته: زجاج مزخرف، رافيا منسوجة، وتطريز يدوي','عطور طُوّرت في غراس، وصُنعت في أوروبا بأيدي حرفيين']},
 'Indian Ocean':{o:'لندن · منذ 1990',t:'35 عامًا من الحياة الخارجية البريطانية',f:['خشب ساج من الدرجة الأولى، مصمَّم لكل الأجواء','أقمشة خارجية تقنية تتحمّل الشمس والمطر','من أوائل الموردين في بريطانيا لخشب الساج المعتمد FSC®، ويُباع في هارودز']},
 'Colección Alexandra':{o:'إسبانيا · منذ 1994',t:'حرفية إسبانية، مفصّلة على مقاسك',f:['كل قطعة مصمَّمة من منظور مصمم داخلي','حسب الطلب: التشطيبات والأقمشة والمقاسات','تُعرض في صالون ميلانو للأثاث ومعرض Maison&Objet باريس']}
};
window.LMD_BR=BR;
if(document.body.dataset.page==='product'){
 var id=new URLSearchParams(location.search).get('id');var p=L.byId[id];var b=p&&BR[p.brand];
 if(b){var d=document.querySelector('.deliv');if(d){var el=document.createElement('div');el.className='cl-brandbox';
  el.innerHTML='<div class="cl-bb-h"><span class="latin">'+p.brand+'</span><small>'+b.o+'</small></div><b>'+b.t+'</b><ul>'+b.f.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul>';
  d.parentNode.insertBefore(el,d)}}
}
})();
