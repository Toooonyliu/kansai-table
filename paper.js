// One illustrated object per venue. List rows, map markers, tickets and the
// interest chooser all use the same cell. Nothing here is a booking or a fee.
window.PaperArt = (() => {
  const sheets = {s:['clear.webp',3],p:['generic.webp',3],
    d:['dishes.webp',4],o:['objects.webp',4],l:['sights.webp',4]};
  const lookup=PlaceKind.artById;
  const groups={寺社:'s7',高空:'o14',逛店:'l15',茶咖:'s4',餐饮:'s3',公园:'p8',限定:'o11',观光:'o10'};
  const ref=p=>lookup[p.id] || (p.cat==='名单'||!p.cat?PlaceKind.guess(p).art:groups[p.cat]) || 'pin';
  function stamp(code) {
    if(code==='pin'||!sheets[code[0]])return '<span class="paper-icon bare-pin" aria-hidden="true">'+icon('map')+'</span>';
    const [url,n]=sheets[code[0]],index=Number(code.slice(1));
    const x=index%n*100/(n-1),y=Math.floor(index/n)*100/(n-1);
    return '<span class="paper-icon" aria-hidden="true" style="background-image:url('+url+');background-size:'+n*100+'% '+n*100+'%;background-position:'+x+'% '+y+'%"></span>';
  }
  return {stamp,ref,place:p=>stamp(ref(p)),group:key=>stamp(groups[key])};
})();

window.Postcard = (() => {
  const alt = {osaka:'大阪道顿堀的大蟹招牌与游船',kobe:'神户港塔和海洋博物馆',himeji:'姬路城和护城河',tokyo:'东京塔与列车'};
  function show(day) {
    const region=activeRegion(day);
    const osaka=region==='osaka';
    const name=day.id===splitDate ? (isEvening(day)?'神户 → 东京':'神户午餐') : day.theme;
    const number=String(days.indexOf(day)+1).padStart(2,'0');
    return '<section class="postcard postcard-'+region+'" aria-label="'+alt[region]+'">'+
      (osaka?'<img class="skyline" src="osaka.webp" fetchpriority="high" alt="'+alt[region]+'">'+
        '<button type="button" class="crab-hit" aria-label="点一下，让道顿堀的蟹腿动起来" data-crab></button>':
        '<div role="img" class="skyline" aria-label="'+alt[region]+'"></div>')+
      '<div class="city-title"><small>DAY '+number+' <span>/</span> '+scenes[region].english.toUpperCase()+'</small>'+
      '<h1 tabindex="-1" class="'+(name.length>5?'long-city':'')+'">'+name+'</h1></div></section>';
  }
  // The leg joints are given in artboard coordinates (1903 x 826). Each limb
  // is rigid, pivots at its attachment to the carapace and settles on its rest pose.
  const joints = [
    [1290,398, 1,0, [1152,252,1323,252,1323,312,1226,336,1298,391,1287,415,1152,338]],
    [1470,397,-1,.18,[1442,251,1600,252,1600,338,1472,416,1464,395,1532,335,1442,311]],
    [1279,436, 1,.09,[1100,399,1157,357,1282,421,1277,452,1160,414,1114,436,1100,430]],
    [1484,436,-1,.17,[1478,424,1595,358,1650,400,1647,437,1592,414,1483,451]],
    [1270,470,-1,.20,[1108,466,1156,421,1276,453,1280,487,1169,469,1124,501,1108,493]],
    [1484,470, 1,.04,[1478,455,1599,421,1645,466,1638,494,1617,496,1588,465,1478,488]],
    [1284,507, 1,.12,[1128,528,1168,476,1290,490,1290,523,1186,523,1154,552,1128,549]],
    [1476,506,-1,.23,[1468,490,1585,475,1619,514,1619,548,1596,549,1569,521,1465,525]]
  ];
  let animation;
  function wave(button) {
    const box=button.closest('.postcard');
    const picture=box.querySelector('img');
    if(!picture.naturalWidth||animation?.parentElement===box)return;
    if(matchMedia('(prefers-reduced-motion:reduce)').matches) {
      showToast('道顿堀 · 会动的大蟹招牌');return;
    }
    const canvas=document.createElement('canvas');
    canvas.width=1903;canvas.height=826;
    canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    animation=canvas;
    box.appendChild(canvas);
    const parts=joints.map(([x,y,sign,lag,poly],i)=>{
      const clip=new Path2D();
      clip.moveTo(poly[0],poly[1]);
      for(let n=2;n<poly.length;n+=2)clip.lineTo(poly[n],poly[n+1]);
      clip.closePath();
      return {clip,x,y,lag,amplitude:sign*(i<2 ? .135 : .10)};
    });
    const start=performance.now();
    function draw(now) {
      const t=(now-start)/1070;
      if(t>=1||!canvas.isConnected){canvas.remove(); if(animation===canvas)animation=null;return;}
      ctx.clearRect(0,0,1903,826);
      ctx.fillStyle='#fbf6ef';
      for(const part of parts)ctx.fill(part.clip);
      for(const {clip,x,y,amplitude,lag} of parts){
        const progress=Math.min(1,Math.max(0,(t-lag)/.77));
        const angle=amplitude*Math.sin(Math.PI*progress)*Math.sin(Math.PI*4*progress);
        ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.translate(-x,-y);
        ctx.clip(clip);ctx.drawImage(picture,0,0,1903,826);ctx.restore();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-crab]');
    if(button)wave(button);
  });
  return {show};
})();
