// Each frame is an overlay. The original artwork remains the zero-motion fallback.
window.Postcard = (() => {
  const scenesByCity={
    osaka:['大阪道顿堀的大蟹招牌与游船','点一下，让道顿堀的蟹腿动起来','道顿堀的大蟹招牌',1450],
    kobe:['神户港塔和海洋博物馆','点一下，让渡轮驶过神户港','神户港的白色渡轮',4580],
    himeji:['姬路城和护城河','点一下，让白鹭飞过姬路城','姬路城又名白鹭城',3200],
    tokyo:['东京塔与列车','点一下，让黄色列车驶过高架桥','东京塔下的黄色列车',2760]
  };
  const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos;
  const clamp=t=>Math.max(0,Math.min(1,t));
  const glide=t=>t-sin(TAU*t)/TAU;
  let current=null;
  const images=new Map();
  function ready(url){
    if(images.has(url))return images.get(url);
    const p=new Promise((resolve,reject)=>{
      const img=new Image();
      img.onload=()=>resolve(img);
      img.onerror=()=>{images.delete(url); reject(new Error('Missing illustration'));};
      img.src=url;
    });
    images.set(url,p);
    return p;
  }
  function stop(){
    if(!current)return;
    cancelAnimationFrame(current.frame);
    current.layer.remove();
    current.button.removeAttribute('aria-busy');
    current=null;
  }
  function show(day){
    const region=activeRegion(day);
    const [alt,label]=scenesByCity[region];
    const name=day.id===splitDate ? (isEvening(day)?'神户 → 东京':'神户午餐') : day.theme;
    const number=String(days.indexOf(day)+1).padStart(2,'0');
    if(typeof Image==='function' && (region==='kobe'||region==='tokyo')){
      // Warm the matching still; a network error can be retried on tap.
      ready('harbor.webp').catch(()=>{});
    }
    return '<section class="postcard postcard-'+region+'" aria-label="'+alt+'">'+
      (region==='osaka'?'<img class="skyline" src="osaka.webp" alt="'+alt+'" fetchpriority="high">':
       '<div role="img" class="skyline" aria-label="'+alt+'"></div>')+
      '<div class="city-title"><small>DAY '+number+' <span>/</span> '+scenes[region].english.toUpperCase()+'</small>'+
      '<h1 tabindex="-1" class="'+(name.length>5?'long-city':'')+'">'+name+'</h1></div>'+
      '<button type="button" class="scene-hit" data-scene="'+region+'" '+(region==='osaka'?'data-crab ':'')+
      'aria-label="'+label+'" title="'+label+'"></button></section>';
  }

  function canvas(w,h){
    const layer=document.createElement('canvas');
    layer.width=w;layer.height=h;
    return layer;
  }
  // Osaka. Sample the sign once per page, separating the red paper from the
  // ivory backing. A leg's bounding polygon can never drag white paper across
  // its neighbours. The root of every joint sits underneath the fixed shell.
  let puppet;
  const joints=[
    [1014,315, 1,0,[905,197,1040,197,1040,250,965,261,1019,306,1014,328,993,328,916,279,905,266]],
    [1154,315,-1,0,[1132,197,1256,197,1256,270,1172,328,1151,326,1149,302,1200,263,1132,249]],
    [1000,343, 1,1,[862,311,901,281,917,282,1005,330,1001,355,962,345,911,327,868,347,862,338]],
    [1167,343,-1,1,[1163,329,1246,281,1261,284,1296,313,1296,338,1286,342,1250,326,1163,355]],
    [998,368, 1,2,[869,362,910,327,962,345,1001,355,1003,382,914,372,883,394,869,387]],
    [1167,368,-1,2,[1163,355,1250,326,1290,360,1290,391,1270,389,1245,370,1163,382]],
    [1008,397, 1,3,[885,409,914,372,1003,382,1016,387,1015,409,904,434,885,433]],
    [1159,397,-1,3,[1154,387,1163,382,1245,370,1273,408,1273,432,1154,411]]
  ];
  function path(points){
    const p=new Path2D();
    p.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)p.lineTo(points[i],points[i+1]);
    p.closePath();return p;
  }
  function prepareCrab(image){
    const w=1494,h=648;
    const src=canvas(w,h).getContext('2d',{willReadFrequently:true});
    src.drawImage(image,0,0,w,h);
    const board=canvas(450,248),bg=board.getContext('2d');
    bg.drawImage(image,-855,-191,w,h);
    const parts=joints.map(([x,y,side,n,points])=>{
      const left=side===1?860:1130,top=n===0?196:280;
      const sprite=canvas(185,156);
      const c=sprite.getContext('2d');
      const data=src.getImageData(left,top,sprite.width,sprite.height);
      const mask=path(points);
      for(let i=0;i<data.data.length;i+=4){
        const u=left+(i/4)%sprite.width,v=top+Math.floor(i/4/sprite.width);
        const px=data.data;
        const alpha=clamp((px[i]-px[i+2]-17)/210);
        if(!alpha||!src.isPointInPath(mask,u+.5,v+.5)){px[i+3]=0;continue}
        px[i+3]=Math.round(alpha*255);
        if(alpha<1){
          for(let ch=0;ch<3;ch++)px[i+ch]=(px[i+ch]-(1-alpha)*[251,246,239][ch])/alpha;
        }
      }
      c.putImageData(data,0,0);
      bg.save();bg.translate(-855,-191);
      bg.fillStyle='#fbf6ef';bg.fill(mask);
      bg.restore();
      return {x,y,side,n,left,top,sprite};
    });
    // The shell is the foreground occluder. Cover all eight pivot seams.
    const shell=path([993,356,997,342,1001,324,1016,305,1040,288,1062,276,1119,276,1144,294,1156,307,1166,323,1173,350,1171,378,1161,396,1143,411,1091,426,1030,414,1005,399,996,380]);
    return {parts,board,shell,image};
  }
  function angle(side,n,t){
    // Adjacent legs share the same stroke; at maximum travel the lowest
    // tip still stays inside the sign. Claws lift away from the upper legs.
    const flank=side===1?0:0.49;
    const envelope=sin(Math.PI*t)**2;
    const phase=2*TAU*t+flank;
    return side*envelope*(n===0 ? .022+.084*sin(phase) : .074*sin(phase-.085*n));
  }
  function crab(ctx,t){
    const {board,parts,shell,image}=puppet;
    ctx.drawImage(board,855,191);
    for(const part of parts){
      const {x,y,left,top,side,n,sprite}=part;
      ctx.save();ctx.translate(x,y);ctx.rotate(angle(side,n,t));
      ctx.drawImage(sprite,left-x,top-y);ctx.restore();
    }
    ctx.save();ctx.clip(shell);ctx.drawImage(image,0,0,1494,648);ctx.restore();
  }

  // The artwork is a three-row sheet. Use the very same source rectangles
  // as background-position in CSS. Moving vehicles are separate rigid parts.
  const W=1254, H=W/3.025;
  const ferry=[48,374,57,370,68,370,73,360,78,359,80,344,97,342,103,322,124,322,133,335,138,335,143,331,166,331,171,341,181,342,199,371,242,370,229,394,214,396,64,398,56,393];
  const train=[81,1179,83,1154,92,1147,107,1146,109,1143,142,1144,148,1147,177,1148,186,1154,187,1185,
               190,1185,193,1157,200,1151,219,1152,225,1149,249,1150,253,1154,269,1154,276,1161,273,1190,
               276,1190,279,1167,286,1161,296,1161,301,1155,324,1156,331,1162,351,1163,361,1170,359,1195];
  const boatPath=()=>path(ferry);
  const railPath=()=>path(train);
  function vehicle(source,back,kobe){
    const top=kobe?0:W-H;
    const cut=kobe?boatPath():railPath();
    const advance=kobe?1472:478;
    return (ctx,t)=>{
      const distance=glide(t)*advance;
      ctx.save();ctx.translate(0,-top);
      // Replace only the little patch behind the moving object.
      const rect=kobe?[25,290,238,116]:[62,1135,320,72];
      ctx.drawImage(back,...rect,...rect);
      if(!kobe){
        // The tracks continue behind the blue station roof on the right.
        ctx.clip(path([0,1122,522,1122,522,1147,474,1186,471,1210,0,1210]));
      }
      for(const lap of [0,1]){
        const dx=kobe?distance-lap*advance:lap*advance-distance;
        const wave=sin(Math.PI*t);
        const dy=kobe ? wave*2.5*sin(TAU*t*4) : dx*.056;
        ctx.save();ctx.translate(dx,dy);
        if(kobe){
          ctx.translate(144,393);ctx.rotate(.017*wave*sin(TAU*t*3));ctx.translate(-144,-393);
          ctx.save();ctx.globalAlpha=.9*wave;ctx.lineCap='round';
          for(let n=0;n<3;n++) {
            const len=55+15*sin(t*TAU*5+n),y=397+n*5;
            ctx.lineWidth=3-n*.48;ctx.strokeStyle=n===1?'#a6e8ff':'#fff';
            ctx.beginPath();ctx.moveTo(78-28*n,y);
            ctx.quadraticCurveTo(48-28*n,y-3,62-28*n-len,y+1);ctx.stroke();
          }
          ctx.restore();
        }
        ctx.clip(cut);ctx.drawImage(source,0,0,W,W);
        ctx.restore();
      }
      ctx.restore();
    };
  }

  // Himeji / White Heron Castle. Articulated shoulder, elbow and wrist.
  // On the recovery stroke the primary feathers follow the elbow with a lag.
  function egret(c,phase){
    const stroke=sin(phase), lag=sin(phase-.75);
    function wing(far){
      const d=far ? .79 : 1, span=10+6*cos(phase);
      const a=stroke*32*d,b=a+lag*28*d;
      const dx=far?-6:4;
      c.beginPath();c.moveTo(-8,0);
      c.quadraticCurveTo(-14+dx,a*.57,-5+dx,a);
      c.quadraticCurveTo(3+dx,b,span+dx,b+lag*6);
      for(let i=0;i<4;i++){
        const x=span+dx+6*i;
        c.lineTo(x+8,b+lag*(4-i*3.5));c.lineTo(x+3,b+lag*(1-i*3.5));
      }
      c.quadraticCurveTo(18,a*.76,12,1);
      c.closePath();c.fillStyle=far?'#91b4c5':'#fffefa';c.fill();c.stroke();
    }
    c.lineWidth=2.6;c.strokeStyle='#4f768a';c.lineJoin='round';c.lineCap='round';
    wing(true);
    c.beginPath();c.moveTo(17,2);c.lineTo(45,7);c.moveTo(19,0);c.lineTo(43,3);c.stroke();
    c.beginPath();c.moveTo(-24,-7);c.bezierCurveTo(-30,-2,-18,9,-7,6);
    c.quadraticCurveTo(5,8,25,2);c.quadraticCurveTo(11,-7,-10,-4);
    c.quadraticCurveTo(-18,-1,-18,-6);c.bezierCurveTo(-13,-16,-25,-21,-32,-13);
    c.lineTo(-30,-9);c.closePath();c.fillStyle='#fffefa';c.fill();c.stroke();
    c.beginPath();c.moveTo(-30,-14);c.lineTo(-51,-11);c.lineTo(-29,-9);
    c.fillStyle='#e99b32';c.fill();c.beginPath();c.arc(-27,-13,2,0,TAU);c.fillStyle='#24373e';c.fill();
    wing(false);
  }
  function flight(ctx,t) {
    // The first part of the arc emerges at the roof and then crosses the sky.
    for(const [lag,scale,shift] of [[0,1,0],[.092,.76,38],[.16,.57,7]]){
      const u=(t-lag)/.84;
      if(u<0||u>1)continue;
      const x=845-920*u, phase=TAU*(u*3.8+lag);
      const y=93+shift+150*u-73*sin(Math.PI*u)+5*sin(phase-.7);
      ctx.save();
      ctx.globalAlpha=clamp(u*10)*clamp((1-u)*9);
      ctx.translate(x,y);ctx.rotate(.15-.47*u);ctx.scale(scale,scale);
      egret(ctx,phase);ctx.restore();
    }
  }
  async function play(button){
    const region=button.dataset.scene;
    if(current?.button===button)return;
    const box=button.closest('.postcard');
    if(!box)return;
    const [, ,note,ms]=scenesByCity[region];
    const motion=matchMedia('(prefers-reduced-motion:reduce)');
    if(motion.matches){showToast(note);return;}
    stop();
    const osaka=region==='osaka';
    const layer=canvas(osaka?1494:W,osaka?648:Math.round(H));
    const ctx=layer.getContext('2d');
    if(!ctx)return;
    const job=current={button,layer,frame:0};
    layer.setAttribute('aria-hidden','true');
    button.setAttribute('aria-busy','true');
    try {
      let paint;
      if(osaka){
        puppet??=prepareCrab(await ready('osaka.webp'));
        paint=crab;
      } else if(region==='himeji'){
        paint=flight;
      } else {
        const parts=await Promise.all([ready('cities.webp'),ready('harbor.webp')]);
        paint=vehicle(...parts,region==='kobe');
      }
      if(job!==current || !button.isConnected)return;
      box.appendChild(layer);
      const start=performance.now();
      const draw=now=>{
        if(current!==job)return;
        const t=clamp((now-start)/ms);
        if(t>=1||!button.isConnected||motion.matches){stop();return;}
        ctx.clearRect(0,0,layer.width,layer.height);
        ctx.save();
        ctx.globalAlpha=Math.min(1,t*30,(1-t)*30);
        paint(ctx,t);ctx.restore();
        job.frame=requestAnimationFrame(draw);
      };
      job.frame=requestAnimationFrame(draw);
    } catch {
      if(job===current){stop();showToast('插画加载中，请稍后再点一次');}
    }
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('button[data-scene]');
    if(button)void play(button);
  });
  return {show,stop};
})();
