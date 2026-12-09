const {chromium}=require('/opt/npm-tools/node_modules/playwright');
const {execFileSync}=require('child_process');const fs=require('fs');
const OUT='/home/claude/route-planner-repo/store/';
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:360,height:640},deviceScaleFactor:3,isMobile:true,hasTouch:true});
  let tiles=0,fail=0;
  await ctx.route(u=>!u.protocol.startsWith('file'),async route=>{
    const url=route.request().url();
    try{const body=execFileSync('curl',['-s','-f','-m','25','-A','Whichway-store-screenshots/0.1 (+https://github.com/newbroman/route-planner)','-e','https://newbroman.github.io/route-planner/',url],{maxBuffer:5e7});
      const ct=/\.png(\?|$)/.test(url)?'image/png':url.endsWith('.css')?'text/css':url.endsWith('.js')?'application/javascript':'application/json';
      if(ct==='image/png')tiles++;
      await route.fulfill({status:200,contentType:ct,body,headers:{'access-control-allow-origin':'*'}});}catch(e){fail++;await route.abort()}
  });
  const page=await ctx.newPage();
  await page.goto('file:///home/claude/route-planner-repo/index.html');
  await page.waitForFunction(()=>window.L);
  const plan={name:'Bangor to Chester',start:{lat:53.2277,lng:-4.1269,label:'Bangor, Gwynedd'},end:{lat:53.1909,lng:-2.8909,label:'Chester, Cheshire'},
    options:[{name:'Coast road',color:'#2563eb',vias:[]},{name:'Through Snowdonia',color:'#ea580c',vias:[{lat:53.0930,lng:-3.8010},{lat:53.0700,lng:-3.3100}]},{name:'Via Bala',color:'#7c3aed',vias:[{lat:52.9110,lng:-3.5970}]}]};
  await page.evaluate(p=>{localStorage.setItem('routeplanner.current.v1',JSON.stringify(p));const saved={};const mk=(id,name,n,d)=>saved[id]={id,name,start:p.start,end:p.end,options:p.options.slice(0,n),saved:Date.now()-d};
    mk('a','Bangor to Chester',3,3600e3);mk('b','Home to Aberystwyth, scenic',2,86400e3*2);mk('c','Llandudno to Shrewsbury',2,86400e3*6);localStorage.setItem('routeplanner.plans.v1',JSON.stringify(saved))},plan);
  await page.reload(); await page.waitForFunction(()=>document.querySelectorAll('.opt .fig').length>=6,null,{timeout:90000});
  await page.waitForTimeout(6000);
  await page.screenshot({path:OUT+'phone-1-compare.png'});
  // select second route so its points show
  await page.locator('.opt').nth(1).click(); await page.waitForTimeout(2500);
  await page.evaluate(()=>document.getElementById('panel').scrollTo(0,170)); await page.waitForTimeout(800);
  await page.screenshot({path:OUT+'phone-2-shape.png'});
  await page.evaluate(()=>document.getElementById('panel').scrollTo(0,0));
  await page.click('#btnPlans'); await page.waitForTimeout(1000);
  await page.screenshot({path:OUT+'phone-3-saved.png'});
  console.log('tiles',tiles,'failed',fail);
  // feature graphic + store icon
  const svg=fs.readFileSync('/home/claude/route-planner-repo/icons/icon.svg','utf8');
  const g=await b.newPage({viewport:{width:1024,height:500}});
  await g.setContent(`<body style="margin:0;width:1024px;height:500px;background:#16233a;font-family:system-ui,'Segoe UI',Roboto,sans-serif;color:#fff;overflow:hidden;position:relative">
   <svg viewBox="0 0 1024 500" style="position:absolute;inset:0"><path d="M-20 470 C200 450 300 400 520 400 S820 330 1050 250" fill="none" stroke="#3b82f6" stroke-width="10" stroke-linecap="round" opacity=".55"/><path d="M-20 470 C260 500 480 470 660 440 S900 420 1050 250" fill="none" stroke="#f97316" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 20" opacity=".8"/></svg>
   <div style="position:absolute;left:70px;top:130px;display:flex;align-items:center;gap:36px"><div style="width:200px;height:200px;border-radius:44px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.45);border:3px solid rgba(255,255,255,.12)">${svg}</div>
   <div><div style="font-size:92px;font-weight:800;letter-spacing:-2px;line-height:1">Whichway</div><div style="font-size:31px;margin-top:18px;color:#c9d6ee">Compare your routes before you drive</div></div></div></body>`);
  await g.screenshot({path:OUT+'feature-graphic-1024x500.png'});
  const ic=await b.newPage({viewport:{width:512,height:512}});
  await ic.setContent(`<body style="margin:0">${svg.replace('rx="112"','rx="0"').replace('<svg ','<svg width="512" height="512" ')}</body>`);
  await ic.screenshot({path:OUT+'icon-512.png'});
  await b.close();
})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
