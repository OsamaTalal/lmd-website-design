const {chromium}=require('playwright');
const RS='<span class="rs">⃁</span>';
const T={
 navy:{bg:'#14213B',fg:'#fff',arch:'#1D2C4C',floor:'#101A30',acc:'#C8102E',accfg:'#fff',acc2:'#D9BF8C',btn:'#fff',btnfg:'#14213B'},
 sand:{bg:'#EFE7DA',fg:'#14213B',arch:'#E4D8C4',floor:'#E2D5C0',acc:'#14213B',accfg:'#fff',acc2:'#A9824B',btn:'#14213B',btnfg:'#fff'},
 sage:{bg:'#E3E7E0',fg:'#14213B',arch:'#D3DACF',floor:'#CBD3C7',acc:'#C8102E',accfg:'#fff',acc2:'#5B6F5A',btn:'#14213B',btnfg:'#fff'}
};
const B=[
 {name:'hero-winter',theme:T.navy,pill:'عروض الشتاء',h1:'خصم حتى <em>20%</em><br>على الزهور المعطّرة',sub:'تنسيقات Côte Noire الفرنسية مع تغليف هدية مجاني.',price:'تبدأ من <b>1,345 '+RS+'</b>',cta:'تسوّق العروض',tag:'<span>خصم حتى</span><b>20%</b>',
  items:[{id:'cn16',x:.3,s:.34,z:2},{id:'cn27',x:.62,s:.36,z:3},{id:'cd13',x:.86,s:.2,z:4}]},
 {name:'hero-outdoor',theme:T.sand,pill:'مجموعة 2026',brand:'INDIAN OCEAN',h1:'جلسات خارجية<br>من <em>خشب الساج</em>',sub:'تصميم بريطاني يتحمّل صيف الرياض · توصيل وتركيب مجاني.',price:'تبدأ من <b>11,902 '+RS+'</b>',cta:'اكتشف المجموعة',
  items:[{id:'od37',x:.45,s:.62,z:2},{id:'od36',x:.88,s:.26,z:3},{id:'od16',x:.2,s:.16,z:4,lift:0},{id:'od27',x:.5,s:.3,z:4,lift:-3}]},
 {name:'hero-interior',theme:T.sage,pill:'حسب الطلب',h1:'أثاث داخلي<br><em>بمقاسك أنت</em>',sub:'كنب إيطالي معاصر بأقمشة وألوان تختارها، مع استشارة تصميم مجانية.',price:'يبدأ من <b>9,188 '+RS+'</b>',cta:'احجز استشارتك',tag:'<span>استشارة</span><b style="font-size:1.4em">مجانية</b>',
  items:[{id:'sf3',x:.42,s:.72,z:2},{id:'sf6',x:.62,s:.5,z:3,lift:-2.5}]}
];
(async()=>{const b=await chromium.launch();
for(const c of B){for(const [w,h,suf] of [[1920,720,''],[1080,1350,'-m']]){
 const p=await b.newPage({viewport:{width:w,height:h}});
 const cfg=Object.assign({},c,{w,h});
 await p.goto('http://localhost:8765/_studio/banner.html#'+encodeURIComponent(JSON.stringify(cfg)));
 await p.waitForFunction(()=>document.title==='ready',null,{timeout:20000}).catch(()=>console.log('timeout',c.name));
 await p.screenshot({path:`/home/user/lmd-site/assets/img/bn/${c.name}${suf}.jpg`,type:'jpeg',quality:86});await p.close();}}
await b.close();})();
