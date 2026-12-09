const {chromium}=require('/opt/npm-tools/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
const img='data:image/png;base64,'+fs.readFileSync('/home/claude/rp-test/video/phone.png').toString('base64');
const svg=fs.readFileSync('/home/claude/route-planner-repo/icons/icon.svg','utf8');
await p.setContent(`<body style="margin:0;width:1280px;height:720px;overflow:hidden;position:relative;background:linear-gradient(135deg,#1d3157,#0f1829);font-family:system-ui,'Segoe UI',Roboto,sans-serif;color:#fff">
<svg viewBox="0 0 1280 720" style="position:absolute;inset:0"><path d="M-30 660 C300 620 520 560 760 570 S1100 470 1310 380" fill="none" stroke="#3b82f6" stroke-width="12" stroke-linecap="round" opacity=".45"/><path d="M-30 660 C340 720 620 680 860 630 S1140 600 1310 380" fill="none" stroke="#f97316" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 24" opacity=".7"/></svg>
<img src="${img}" style="position:absolute;left:70px;top:-40px;height:830px;transform:rotate(-5deg);border-radius:40px;box-shadow:0 30px 70px rgba(0,0,0,.6)">
<div style="position:absolute;left:560px;top:70px;width:680px">
 <div style="display:flex;align-items:center;gap:20px"><div style="width:92px;height:92px;border-radius:22px;overflow:hidden;border:2px solid rgba(255,255,255,.15)">${svg}</div><div style="font-size:62px;font-weight:800;letter-spacing:-1px">Whichway</div></div>
 <div style="font-size:112px;line-height:1.0;font-weight:900;letter-spacing:-3px;margin-top:44px">Compare<br>your <span style="color:#f97316">routes</span></div>
 <div style="font-size:44px;color:#c9d6ee;margin-top:28px;font-weight:600">before you drive</div>
</div></body>`);
await p.screenshot({path:'/home/claude/route-planner-repo/store/video-thumbnail-1280x720.jpg',type:'jpeg',quality:90});await b.close()})();
