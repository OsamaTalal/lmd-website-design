PRODUCTS.forEach(function(p){p.imgs=p.imgs.map(function(s){return "../"+s})});window.LUX=1;
window.HI_OVR={"cote-noire":"cC_classique","candles":"cl_candle","outdoor":"cl_outdoor"};
window.CL=1;
PRODUCTS.forEach(function(p,i){if(!p.was&&!p.wa&&i%3===0)p.was=Math.round(p.price/0.85)});
PRODUCTS.forEach(function(p){if(p.cat==='candles'&&!p.brand)p.brand='Baobab Collection';if(p.cat==='outdoor'&&!p.brand)p.brand='Indian Ocean'});
window.RT=1;
