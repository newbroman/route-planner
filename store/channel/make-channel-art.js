const {chromium}=require('/opt/npm-tools/node_modules/playwright');
const OUT='/home/claude/route-planner-repo/store/channel/';
(async()=>{const b=await chromium.launch();
 const font=`font-family:system-ui,'Segoe UI',Roboto,sans-serif`;
 // profile picture 800x800 (shown as a circle)
 const ic=await b.newPage({viewport:{width:800,height:800}});
 await ic.setContent(`<body style="margin:0;width:800px;height:800px;background:#16233a;overflow:hidden">
 <svg viewBox="0 0 800 800" width="800" height="800">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d3157"/><stop offset="1" stop-color="#111b2e"/></linearGradient></defs>
  <rect width="800" height="800" fill="url(#g)"/>
  <g fill="none" stroke-linecap="round">
   <path d="M285 250 V550" stroke="#fff" stroke-width="74"/>
   <path d="M515 250 V550" stroke="#fff" stroke-width="74"/>
   <path d="M285 400 C340 340 460 460 515 400" stroke="#3b82f6" stroke-width="50"/>
  </g>
  <circle cx="610" cy="548" r="40" fill="#f97316"/>
 </svg></body>`);
 await ic.screenshot({path:OUT+'channel-icon-800.png'});
 // banner 2560x1440, key content inside the central 1546x423 safe area
 const bn=await b.newPage({viewport:{width:2560,height:1440}});
 await bn.setContent(`<body style="margin:0;width:2560px;height:1440px;background:#16233a;overflow:hidden;position:relative;${font};color:#fff">
 <svg viewBox="0 0 2560 1440" style="position:absolute;inset:0">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d3157"/><stop offset="1" stop-color="#0f1829"/></linearGradient></defs>
  <rect width="2560" height="1440" fill="url(#g)"/>
  <g fill="none" stroke-linecap="round">
   <path d="M-60 1180 C500 1100 900 1000 1300 1010 S2100 900 2620 700" stroke="#3b82f6" stroke-width="14" opacity=".40"/>
   <path d="M-60 1180 C600 1280 1100 1200 1500 1130 S2200 1060 2620 700" stroke="#f97316" stroke-width="9" stroke-dasharray="1 30" opacity=".60"/>
   <path d="M-60 300 C500 420 900 240 1400 330 S2200 240 2620 360" stroke="#3b82f6" stroke-width="10" opacity=".18"/>
  </g>
 </svg>
 <div style="position:absolute;left:507px;top:508px;width:1546px;height:423px;display:flex;align-items:center;justify-content:center;gap:56px">
  <svg viewBox="0 0 800 800" width="250" height="250" style="border-radius:56px;box-shadow:0 16px 50px rgba(0,0,0,.45);flex:none">
   <rect width="800" height="800" fill="#101a2c"/>
   <g fill="none" stroke-linecap="round"><path d="M285 250 V550" stroke="#fff" stroke-width="74"/><path d="M515 250 V550" stroke="#fff" stroke-width="74"/><path d="M285 400 C340 340 460 460 515 400" stroke="#3b82f6" stroke-width="50"/></g>
   <circle cx="610" cy="548" r="40" fill="#f97316"/>
  </svg>
  <div><div style="font-size:150px;font-weight:800;letter-spacing:-3px;line-height:1">Hollingham Apps</div>
  <div style="font-size:54px;color:#c9d6ee;margin-top:26px">Small, useful apps, made in Wales</div></div>
 </div></body>`);
 await bn.screenshot({path:OUT+'channel-banner-2560x1440.png'});
 // preview of how the safe area crops on desktop
 await bn.screenshot({path:'/home/claude/rp-test/banner-safe.png',clip:{x:0,y:508,width:2560,height:423}});
 await b.close()})();
