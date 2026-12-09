const {chromium}=require('/opt/npm-tools/node_modules/playwright');
const {execFileSync}=require('child_process');const fs=require('fs');
const OUT='/home/claude/rp-test/video/';
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1920,height:1080}});
  let fail=0;
  await ctx.route(u=>u.hostname!=='localhost',async route=>{
    const url=route.request().url();
    try{const body=execFileSync('curl',['-s','-f','-m','25','-A','Whichway-store-video/0.1 (+https://github.com/newbroman/route-planner)','-e','https://newbroman.github.io/route-planner/',url],{maxBuffer:5e7});
      const ct=/\.png(\?|$)/.test(url)?'image/png':url.endsWith('.css')?'text/css':url.endsWith('.js')?'application/javascript':'application/json';
      await route.fulfill({status:200,contentType:ct,body,headers:{'access-control-allow-origin':'*'}});}catch(e){fail++;await route.abort()}
  });
  await ctx.route('**/sw.js',r=>r.abort());
  const page=await ctx.newPage();
  await page.goto('http://localhost:8767/rp-test/video/wrap.html');
  const svg=fs.readFileSync('/home/claude/route-planner-repo/icons/icon.svg','utf8');
  await page.evaluate(s=>{document.getElementById('ic').innerHTML=s},svg);
  const f=page.frame({url:/route-planner-repo\/index\.html/});
  await f.waitForFunction(()=>window.L);
  const A={lat:53.2277,lng:-4.1269,label:'Bangor, Gwynedd'},B={lat:53.1909,lng:-2.8909,label:'Chester, Cheshire'};
  const O=[{name:'Coast road',color:'#2563eb',vias:[]},{name:'Through Snowdonia',color:'#ea580c',vias:[{lat:53.0930,lng:-3.8010},{lat:53.0700,lng:-3.3100}]},{name:'Via Bala',color:'#7c3aed',vias:[{lat:52.9110,lng:-3.5970}]}];
  const load=async(opts,active,nFig)=>{await f.evaluate(([A,B,opts,active])=>{const p={id:'v',name:'Bangor to Chester',start:A,end:B,options:opts.map((o,i)=>({id:'o'+i,...o})),activeId:'o'+active};localStorage.setItem('routeplanner.current.v1',JSON.stringify(p));
      const saved={};const mk=(id,name,n,d)=>saved[id]={id,name,start:A,end:B,options:p.options.slice(0,n),saved:Date.now()-d};mk('a','Bangor to Chester',3,3600e3);mk('b','Home to Aberystwyth, scenic',2,86400e3*2);mk('c','Llandudno to Shrewsbury',2,86400e3*6);localStorage.setItem('routeplanner.plans.v1',JSON.stringify(saved));location.reload()},[A,B,opts,active]);
    await page.waitForTimeout(1500);const fr=page.frame({url:/route-planner-repo\/index\.html/});await fr.waitForFunction(n=>window.L&&document.querySelectorAll('.opt .fig').length>=n,nFig,{timeout:90000});await page.waitForTimeout(5000);return fr};
  const cap=(step,head,sub)=>page.evaluate(([s,h,u])=>{document.getElementById('step').textContent=s;document.getElementById('head').textContent=h;document.getElementById('sub').textContent=u;document.getElementById('card').style.display='none'},[step,head,sub]);
  const tap=(x,y)=>page.evaluate(([x,y])=>{const t=document.getElementById('tap');if(x==null){t.style.display='none'}else{t.style.display='block';t.style.left=x+'px';t.style.top=y+'px'}},[x,y]);
  const card=(p,s)=>page.evaluate(([p,s])=>{document.getElementById('card').style.display='flex';document.getElementById('cp').textContent=p;document.getElementById('cs').textContent=s},[p,s]);
  const shot=n=>page.screenshot({path:OUT+n+'.jpg',type:'jpeg',quality:92});
  // 0 title
  await card('Compare your routes before you drive','');await shot('s0');
  // 1 start and destination
  let fr=await load([O[0]],0,2);await cap('Step 1','Choose where from and where to','Search for a place, or just tap the map.');await tap(null);await shot('s1');
  // 2 shape
  fr=await load([O[0],O[1]],1,4);await cap('Step 2','Tap the map to go a different way','Add points a route must pass through. Drag them to fine-tune.');
  const m=await fr.evaluate(()=>{const e=[...document.querySelectorAll('.mk.via')][0].getBoundingClientRect();return [e.left+e.width/2,e.top+e.height/2]});
  await tap(190+12+m[0],60+12+m[1]);await shot('s2');await tap(null);
  // 3 compare
  fr=await load(O,1,6);await fr.evaluate(()=>{const p=document.getElementById('panel');p.scrollTo(0,p.querySelector('#options').offsetTop-p.offsetTop-44)});await page.waitForTimeout(700);
  await cap('Step 3','Compare your routes side by side','See the time and miles for each, and how it compares with the fastest.');await shot('s3');
  // 4 save
  await fr.evaluate(()=>document.getElementById('panel').scrollTo(0,0));await fr.click('#btnPlans');await page.waitForTimeout(900);
  await cap('Step 4','Save journeys for later','Name a journey and bring it back whenever you need it.');await shot('s4');
  // 5 google maps
  await fr.click('#dlgClose');await fr.evaluate(()=>{const p=document.getElementById('panel');p.scrollTo(0,p.scrollHeight)});await page.waitForTimeout(700);
  const g=await fr.evaluate(()=>{const e=document.getElementById('gmaps').getBoundingClientRect();return [e.left+e.width/2,e.top+e.height/2]});
  await cap('Step 5','Then hand it to Google Maps','Open the route you chose for turn-by-turn navigation.');await tap(190+12+g[0],60+12+g[1]);await shot('s5');await tap(null);
  // 6 end
  await card('Plan it. Compare it. Drive it.','Free · No account · No adverts');await shot('s6');
  console.log('failed requests',fail);await b.close();
})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
