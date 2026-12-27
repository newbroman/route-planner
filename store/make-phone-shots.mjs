// Retakes the three phone screenshots for the store listing (1080 x 2160).
// Run from anywhere: node store/make-phone-shots.mjs
// Needs Node 22+ and Chrome or Chromium (set CHROME to its path if it is not google-chrome). Nothing to install.
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname,normalize,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
const STORE=dirname(fileURLToPath(import.meta.url)), ROOT=dirname(STORE);
const TYPES={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const server=createServer((q,s)=>{
  const f=normalize(join(ROOT,new URL(q.url,'http://x').pathname));
  try{if(!f.startsWith(ROOT)) throw 0;const b=readFileSync(f);s.writeHead(200,{'content-type':TYPES[extname(f)]||'application/octet-stream'});s.end(b)}
  catch{s.writeHead(404);s.end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const profile=mkdtempSync(join(tmpdir(),'whichway-shots-'));
const chrome=spawn(process.env.CHROME||'google-chrome',['--headless=new','--remote-debugging-port=0','--no-first-run','--hide-scrollbars','--lang=en-GB','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','pipe']});
const kill=setTimeout(()=>{console.error('Timed out');chrome.kill();process.exit(1)},100000);
let ok=false;
try{
  const port=await new Promise((res,rej)=>{let t='';chrome.on('error',rej);chrome.on('exit',()=>rej(new Error('Chrome closed: '+t)));
    chrome.stderr.on('data',d=>{t+=d;const m=t.match(/ws:\/\/[^:]+:(\d+)\//);if(m)res(m[1])})});
  const tab=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page');
  const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let n=0;const wait=new Map();
  ws.onmessage=m=>{const d=JSON.parse(m.data),w=wait.get(d.id);if(w){wait.delete(d.id);d.error?w[1](new Error(d.error.message)):w[0](d.result)}};
  const send=(method,params={})=>new Promise((a,b)=>{wait.set(++n,[a,b]);ws.send(JSON.stringify({id:n,method,params}))});
  const run=async e=>{const r=await send('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description||'page error');return r.result.value};
  const until=async(e,what)=>{for(let i=0;i<300;i++){if(await run(e)) return;await sleep(200)}throw new Error('Gave up waiting for '+what)};
  const shot=async name=>{
    await until(`[...document.querySelectorAll('.leaflet-tile')].length>0&&[...document.querySelectorAll('.leaflet-tile')].every(t=>t.complete&&t.naturalWidth)`,'map tiles');
    await sleep(700);
    writeFileSync(join(STORE,name),Buffer.from((await send('Page.captureScreenshot',{format:'png'})).data,'base64'));console.log('wrote',name);
  };
  await send('Emulation.setDeviceMetricsOverride',{width:360,height:720,deviceScaleFactor:3,mobile:true});
  await send('Emulation.setTouchEmulationEnabled',{enabled:true});
  await send('Emulation.setUserAgentOverride',{userAgent:await run('navigator.userAgent'),acceptLanguage:'en-GB'}); // British dates
  const url=`http://127.0.0.1:${server.address().port}/index.html`;
  await send('Page.navigate',{url});
  await until(`location.href.includes('index.html')&&document.readyState==='complete'&&!!window.L`,'the page');
  const start={lat:53.2277,lng:-4.1269,label:'Bangor, Gwynedd'}, end={lat:53.1909,lng:-2.8909,label:'Chester, Cheshire'};
  const plan={name:'Bangor to Chester',start,end,options:[
    {name:'Coast road',color:'#2563eb',vias:[]},
    {name:'Through Snowdonia',color:'#ea580c',vias:[{lat:53.0930,lng:-3.8010},{lat:53.0700,lng:-3.3100}]},
    {name:'Via Bala',color:'#7c3aed',vias:[{lat:52.9110,lng:-3.5970}]}]};
  const saved={};
  [['a','Bangor to Chester',3,1/24],['b','Home to Aberystwyth, scenic',2,2],['c','Llandudno to Shrewsbury',2,6]]
    .forEach(([id,name,k,days])=>saved[id]={id,name,start,end,options:plan.options.slice(0,k),saved:Date.now()-days*86400e3});
  await run(`localStorage.setItem('routeplanner.current.v1',${JSON.stringify(JSON.stringify(plan))});localStorage.setItem('routeplanner.plans.v1',${JSON.stringify(JSON.stringify(saved))});
    localStorage.setItem('routeplanner.settings.v1',JSON.stringify({unit:'mi',lang:'en',layout:'split',panelH:415}));window.old=1;location.reload();1`);
  await sleep(500);
  await until(`!window.old&&document.readyState==='complete'&&typeof plan!=='undefined'&&plan.options.length===3&&plan.options.every(o=>o.dur!=null&&o._geom)`,'three routes');
  await run(`document.querySelectorAll('dialog[open]').forEach(d=>d.close());fit();1`);
  await shot('phone-1-compare.png');
  await run(`setActive(plan.options[1].id);const p=$('panel');p.scrollTop=p.scrollHeight;p.scrollTop=$('options').offsetTop-p.offsetTop-50;1`);
  await shot('phone-2-shape.png');
  await run(`$('panel').scrollTop=0;$('btnPlans').click();document.activeElement.blur();1`);
  await shot('phone-3-saved.png');
  ok=true;
}catch(e){console.error('FAIL',e.message)}
clearTimeout(kill);server.close();server.closeAllConnections();
await new Promise(r=>{if(chrome.exitCode!==null) return r();chrome.once('exit',r);chrome.kill()});
await sleep(500); // Chrome's helpers finish writing just after it exits
try{rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:300})}catch{console.warn('Left a temporary folder behind:',profile)}
process.exit(ok?0:1);
