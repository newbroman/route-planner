// Films the real Whichway web app (in a phone-sized frame) into one still per scene.
const {chromium}=require('/opt/npm-tools/node_modules/playwright');
const {execFileSync}=require('child_process');const fs=require('fs');
const OUT='/home/claude/rp-test/video2/';
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:1920,height:1080},locale:'en-GB',timezoneId:'Europe/London',geolocation:{latitude:53.2277,longitude:-4.1269},permissions:['geolocation']});
  let fail=0;
  await ctx.route(u=>u.hostname!=='localhost',async route=>{
    const url=route.request().url();
    for(let attempt=0;attempt<3;attempt++){
      try{const body=execFileSync('curl',['-s','-f','-m','25','-A','Whichway-store-video/0.5 (+https://github.com/newbroman/route-planner)','-e','https://newbroman.github.io/route-planner/',url],{maxBuffer:5e7});
        const ct=/\.png(\?|$)/.test(url)?'image/png':url.endsWith('.css')?'text/css':url.endsWith('.js')?'application/javascript':'application/json';
        return await route.fulfill({status:200,contentType:ct,body,headers:{'access-control-allow-origin':'*'}});}catch(e){await new Promise(r=>setTimeout(r,1500))}
    }
    fail++;await route.abort();
  });
  await ctx.route('**/sw.js',r=>r.abort());
  const page=await ctx.newPage();
  await page.goto('http://localhost:8767/rp-test/video/wrap.html');
  const svg=fs.readFileSync('/home/claude/route-planner-repo/icons/icon.svg','utf8');
  await page.evaluate(s=>{document.getElementById('ic').innerHTML=s},svg);
  let f=page.frame({url:/route-planner-repo\/index\.html/});
  await f.waitForFunction(()=>window.L);
  const A={lat:53.2277,lng:-4.1269,label:'Bangor, Gwynedd'},B={lat:53.1909,lng:-2.8909,label:'Chester, Cheshire'};
  const O=[{name:'Coast road',color:'#2563eb',vias:[]},{name:'Through Snowdonia',color:'#ea580c',vias:[{lat:53.0930,lng:-3.8010},{lat:53.0700,lng:-3.3100}]},{name:'Via Bala',color:'#7c3aed',vias:[{lat:52.9110,lng:-3.5970}]}];
  const load=async(opts,active,nFig,set={})=>{
    f=page.frame({url:/route-planner-repo\/index\.html/});
    await f.evaluate(([A,B,opts,active,set])=>{
      const p={id:'v',name:'Bangor to Chester',start:A,end:B,options:opts.map((o,i)=>({id:'o'+i,...o})),activeId:'o'+active};
      localStorage.setItem('routeplanner.current.v1',JSON.stringify(p));
      const saved={};const mk=(id,name,n,d)=>saved[id]={id,name,start:A,end:B,options:p.options.slice(0,n),saved:Date.now()-d};
      mk('a','Bangor to Chester',3,3600e3);mk('b','Home to Aberystwyth, scenic',2,86400e3*2);mk('c','Llandudno to Shrewsbury',2,86400e3*6);
      localStorage.setItem('routeplanner.plans.v1',JSON.stringify(saved));
      localStorage.setItem('routeplanner.settings.v1',JSON.stringify(Object.assign({seenHelp:true,unit:'mi',layout:'split',lang:'en',view:null},set)));
      location.reload()},[A,B,opts,active,set]);
    await page.waitForTimeout(1500);
    const fr=page.frame({url:/route-planner-repo\/index\.html/});
    await fr.waitForFunction(n=>window.L&&document.querySelectorAll('.opt .fig').length>=n,nFig,{timeout:120000});
    await page.waitForTimeout(5000);return fr};
  const cap=(kick,head,sub)=>page.evaluate(([s,h,u])=>{document.getElementById('step').textContent=s;document.getElementById('head').textContent=h;document.getElementById('sub').textContent=u;document.getElementById('card').style.display='none'},[kick,head,sub]);
  const tap=(x,y)=>page.evaluate(([x,y])=>{const t=document.getElementById('tap');if(x==null){t.style.display='none'}else{t.style.display='block';t.style.left=x+'px';t.style.top=y+'px'}},[x,y]);
  const tapOn=async(fr,sel)=>{const m=await fr.evaluate(s=>{const e=document.querySelector(s).getBoundingClientRect();return [e.left+e.width/2,e.top+e.height/2]},sel);await tap(190+12+m[0],60+12+m[1])};
  const card=(p,s)=>page.evaluate(([p,s])=>{document.getElementById('card').style.display='flex';document.getElementById('cp').textContent=p;document.getElementById('cs').textContent=s},[p,s]);
  const shot=async n=>{await page.screenshot({path:OUT+n+'.jpg',type:'jpeg',quality:92});console.log('shot',n)};
  const top=fr=>fr.evaluate(()=>document.getElementById('panel').scrollTo(0,0));

  await card('Compare your routes before you drive','');await shot('s00');

  let fr=await load([O[0]],0,2);await top(fr);
  await cap('Start','Choose where from and where to','Search for a place, tap the map, or press the location button to start from where you are.');
  await tapOn(fr,'#locStart');await shot('s01');await tap(null);

  fr=await load([O[0],O[1]],1,4);
  await cap('Shape','Tap the map to go a different way','Add points a route must pass through. Drag them to fine-tune.');
  await tapOn(fr,'.mk.via');await shot('s02');await tap(null);

  fr=await load(O,1,6);await fr.evaluate(()=>{const p=document.getElementById('panel');p.scrollTo(0,p.querySelector('#options').offsetTop-p.offsetTop-44)});await page.waitForTimeout(700);
  await cap('Compare','See your routes side by side','The time and distance for each, and how much longer it is than the fastest.');await shot('s03');

  await fr.click('#btnUnit');await page.waitForTimeout(600);
  await cap('Units','Miles or kilometres','Switch with one tap. Whichway plans journeys anywhere in the world.');
  await tapOn(fr,'#btnUnit');await shot('s04');await tap(null);

  fr=await load(O,1,6,{layout:'map'});await page.waitForTimeout(2500);
  await cap('Full screen','Give the map the whole screen','Drag the bar down for the map, up for the list, or tap it to switch.');
  await tapOn(fr,'#grip');await shot('s05');await tap(null);

  fr=await load(O,1,6);await top(fr);await fr.click('#btnPlans');await page.waitForTimeout(900);
  await cap('Save','Keep journeys for later','Name a journey and bring it back whenever you need it.');await shot('s06');
  await fr.click('#dlgClose');

  await fr.evaluate(()=>{const p=document.getElementById('panel');p.scrollTo(0,p.scrollHeight)});await page.waitForTimeout(500);
  await fr.click('#btnSend');await page.waitForTimeout(900);
  await cap('Drive','Send it to your navigation app','Google Maps, HERE WeGo or a GPX file take the whole route. For Waze and Apple Maps, copy the points as a list.');await shot('s07');
  await fr.click('#sendClose');

  fr=await load(O,1,6,{lang:'fr'});await fr.evaluate(()=>{const p=document.getElementById('panel');p.scrollTo(0,p.scrollHeight)});await fr.click('#btnHelp');await page.waitForTimeout(900);
  await cap('Help','Instructions, in eight languages','English, French, German, Spanish, Italian, Dutch, Polish and Portuguese.');await shot('s08');

  await card('Plan it. Compare it. Drive it.','Free · No account · No adverts');await shot('s09');
  console.log('failed requests',fail);await b.close();
})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
