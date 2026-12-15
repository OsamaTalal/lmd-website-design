const {chromium}=require('playwright');const fs=require('fs');
const S=JSON.parse(fs.readFileSync(process.argv[2]));
(async()=>{const b=await chromium.launch();const out={};
for(const [name,C] of Object.entries(S)){const pg=await b.newPage({viewport:{width:C.w,height:C.h}});
await pg.goto('http://localhost:8765/_studio/room.html#'+encodeURIComponent(JSON.stringify(C)));
await pg.waitForFunction('window.READY');await pg.screenshot({path:'/home/user/lmd-site/assets/img/look/'+name+'.jpg',type:'jpeg',quality:86});
out[name]=await pg.evaluate('BOX');await pg.close()}
console.log(JSON.stringify(out));await b.close()})();
