/* v6 images: WebP everywhere + a room-scene shot (composited in code from the real product photo) as the 2nd image */
(function(){var SC='cn11 cn16 cn27 od0 od1 od11 od12 od14 od16 od18 od2 od20 od21 od22 od25 od27 od36 od37 od38 od39 od4 od5 od6 od7 od9 sf0 sf1 sf11 sf12 sf13 sf2 sf3 sf4 sf5 sf6 sf7 sf8 sf9 '.trim().split(' '),has={};SC.forEach(function(i){has[i]=1});
function w(s){return s.replace(/(assets\/img\/(?:ps|sc|look|l|bn)\/[^.]+)\.jpg/,'$1.webp')}
(window.PRODUCTS||[]).forEach(function(p){p.imgs=p.imgs.map(w);if(has[p.id]){var s=(p.imgs[0].indexOf('../')===0?'../':'')+'assets/img/sc/'+p.id+'.webp';p.imgs.splice(1,0,s)}});
window.LMD_WEBP=w;})();
