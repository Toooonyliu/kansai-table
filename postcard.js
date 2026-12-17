// A spot is drawn and tapped in the same coordinate system as its illustration.
// The rectangles have generous touch areas, with a small gold glint at the point
// of interest. The controls stay in the DOM while other gestures are playing.
window.Postcard = (() => {
  const cities={
    osaka:{alt:'大阪道顿堀的大蟹招牌、游船与烟花',w:1494,h:648,top:0,spots:[
      ['crab','道顿堀的蟹腿动起来',2050,[832,188,502,293],[864,209]],
      ['cruise','黄色游船驶过道顿堀',5350,[8,412,494,236],[224,536]],
      ['fireworks','跨年烟花在大阪上空绽放',2800,[1168,0,326,187],[1359,137]]
    ]},
    kobe:{alt:'神户港塔、海洋博物馆与渡轮',w:1254,h:415,top:0,spots:[
      ['ferry','渡轮驶过神户港',5350,[0,222,394,193],[207,314]],
      ['port','神户港塔从下到上亮灯',3900,[684,2,276,380],[770,71]],
      ['gulls','海鸥从海洋博物馆飞起',4250,[961,112,292,273],[1135,148]]
    ]},
    himeji:{alt:'姬路城、红桥与护城河边的樱树',w:1254,h:415,top:420,spots:[
      ['herons','白鹭飞过姬路城',3860,[534,0,510,302],[774,81]],
      ['koi','锦鲤跃出红桥下的水面',3100,[45,226,407,189],[269,275]],
      ['petals','护城河畔的花瓣随风飘起',3600,[1045,180,209,235],[1137,282]]
    ]},
    tokyo:{alt:'东京塔、高架电车与樱花',w:1254,h:415,top:839,spots:[
      ['rail','黄色列车驶过高架桥',3520,[0,219,440,196],[234,278]],
      ['tower','东京塔和街灯依次亮起',3700,[720,0,307,403],[806,118]],
      ['petals','东京塔下的花瓣随风飘起',3600,[1028,213,226,202],[1119,312]]
    ]}
  };
  const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos;
  const clamp=t=>Math.max(0,Math.min(1,t));
  const images=new Map(), cached=new Map();
  let current=null;
  function ready(url){
    if(!images.has(url)){
      const img=new Image();
      const promise=new Promise((resolve,reject)=>{
        img.onload=()=>resolve(img);
        img.onerror=()=>{images.delete(url);reject(new Error('Missing illustration'));};
      });
      images.set(url,promise);
      img.src=url;
    }
    return images.get(url);
  }
  function show(day){
    const region=activeRegion(day);
    const {alt,w,h,spots}=cities[region];
    const name=day.id===splitDate ? (isEvening(day)?'神户 → 东京':'神户午餐') : day.theme;
    const number=String(days.indexOf(day)+1).padStart(2,'0');
    const pc=(x,n)=>(100*x/n).toFixed(3)+'%';
    const hit=spots.map(([id,action,,[x,y,a,b],[gx,gy]])=>{
      const style='left:'+pc(x,w)+';top:'+pc(y,h)+';width:'+pc(a,w)+';height:'+pc(b,h)+
        ';--gx:'+pc(gx-x,a)+';--gy:'+pc(gy-y,b);
      const label='点一下，让'+action;
      return '<button type="button" class="scene-hit" data-scene="'+region+'" data-motion="'+id+'" '+
        (id==='crab'?'data-crab ':'')+'style="'+style+'" aria-label="'+label+'" title="'+label+'">'+
        '<svg aria-hidden="true" viewBox="0 0 28 28"><path d="M12 2Q13.6 12 22 14Q14 15 12 26Q10 16 2 14Q10.4 12 12 2Z"/>'+
        '<path d="M23 2Q24 6 27 7Q24 8 23 12Q22 8 19 7Q22 6 23 2Z"/></svg></button>';
    }).join('');
    return '<section class="postcard postcard-'+region+'" aria-label="'+alt+'">'+
      '<div class="city-title"><small>DAY '+number+' <span>/</span> '+scenes[region].english.toUpperCase()+'</small>'+
      '<h1 tabindex="-1" class="'+(name.length>5?'long-city':'')+'">'+name+'</h1></div>'+
      '<div class="panorama" style="aspect-ratio:'+w+'/'+h+'"><canvas role="img" aria-label="'+alt+
      '" width="'+w+'" height="'+h+'"></canvas>'+hit+'</div></section>';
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
    const rx=image.width/w,ry=image.height/h;
    // Take cuts from the same native pixel grid as the painted facade.
    // World coordinates remain unchanged, including the eight pivots.
    const bx=Math.floor(855*rx),by=Math.floor(191*ry);
    const board=canvas(Math.ceil(1305*rx)-bx,Math.ceil(439*ry)-by);
    const bg=board.getContext('2d');
    bg.drawImage(image,-bx,-by);
    bg.setTransform(rx,0,0,ry,-bx,-by);
    const parts=joints.map(([x,y,side,n,points])=>{
      const sx=Math.floor((side===1?860:1130)*rx),sy=Math.floor((n===0?196:280)*ry);
      const left=sx/rx,top=sy/ry;
      const sprite=canvas(Math.ceil(185*rx),Math.ceil(156*ry));
      const c=sprite.getContext('2d',{willReadFrequently:true});
      c.drawImage(image,-sx,-sy);
      const data=c.getImageData(0,0,sprite.width,sprite.height);
      c.clearRect(0,0,sprite.width,sprite.height);
      const mask=path(points);
      // Scan a raster mask, instead of asking the browser to perform a
      // path hit test for every pixel while the first scene is loading.
      c.save();c.setTransform(rx,0,0,ry,-sx,-sy);c.fill(mask);c.restore();
      const coverage=c.getImageData(0,0,sprite.width,sprite.height).data;
      for(let i=0;i<data.data.length;i+=4){
        const px=data.data;
        const alpha=clamp((px[i]-px[i+2]-17)/210);
        if(!alpha||coverage[i+3]<128){px[i+3]=0;continue}
        px[i+3]=Math.round(alpha*255);
        if(alpha<1){
          for(let ch=0;ch<3;ch++)px[i+ch]=(px[i+ch]-(1-alpha)*[251,246,239][ch])/alpha;
        }
      }
      c.putImageData(data,0,0);
      bg.save();
      bg.fillStyle='#fbf6ef';bg.fill(mask);
      bg.restore();
      return {x,y,side,n,left,top,sprite};
    });
    // The shell is the foreground occluder. Cover all eight pivot seams.
    const shell=path([993,356,997,342,1001,324,1016,305,1040,288,1062,276,1119,276,1144,294,1156,307,1166,323,1173,350,1171,378,1161,396,1143,411,1091,426,1030,414,1005,399,996,380]);
    return {parts,board,shell,image,rx,ry,bx,by};
  }
  function angle(side,n,t){
    // Adjacent legs share the same stroke; at maximum travel the lowest
    // tip still stays inside the sign. Claws lift away from the upper legs.
    const flank=side===1?0:0.49;
    const envelope=sin(Math.PI*t)**2;
    const phase=1.64*TAU*t+flank-.46;
    return side*envelope*(n===0 ? .022+.084*sin(phase) : .074*sin(phase-.085*n));
  }
  function crab(ctx,t){
    const {board,parts,shell,image,rx,ry,bx,by}=puppet;
    ctx.drawImage(board,bx/rx,by/ry,board.width/rx,board.height/ry);
    for(const part of parts){
      const {x,y,left,top,side,n,sprite}=part;
      ctx.save();ctx.translate(x,y);ctx.rotate(angle(side,n,t));
      ctx.drawImage(sprite,left-x,top-y,sprite.width/rx,sprite.height/ry);ctx.restore();
    }
    ctx.save();ctx.clip(shell);ctx.drawImage(image,0,0,1494,648);ctx.restore();
  }

  // The artwork is a three-row sheet. Use the very same source rectangles
  // as background-position in CSS. Moving vehicles are separate rigid parts.
  const W=1254, H=415;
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
    // Rasterise the cutout once. Translating a small antialiased sprite avoids
    // retracing a subpixel clipping mask around the windows on every frame.
    const [sx,sy,sw,sh]=kobe?[45,318,201,84]:[78,1140,288,59];
    const sprite=canvas(sw,sh), c=sprite.getContext('2d');
    c.translate(-sx,-sy);c.clip(cut);c.drawImage(source,0,0);
    const track=path([0,1122,522,1122,522,1147,474,1186,471,1210,0,1210]);
    const ramp=.18;
    const travel=t=>t<ramp?t*t/(2*ramp):t>1-ramp?1-ramp-(1-t)**2/(2*ramp):t-ramp/2;
    return (ctx,t)=>{
      if(t===1)t=0;
      const distance=advance*travel(t)/(1-ramp);
      ctx.save();ctx.translate(0,-top);
      // Replace only the little patch behind the moving object.
      const rect=kobe?[25,290,238,116]:[62,1135,320,72];
      ctx.drawImage(back,...rect,...rect);
      if(!kobe){
        // The tracks continue behind the blue station roof on the right.
        ctx.clip(track);
      }
      for(const lap of [0,1]){
        const dx=kobe?distance-lap*advance:lap*advance-distance;
        const wave=sin(Math.PI*t);
        const dy=kobe ? wave*2.1*sin(TAU*t*3) : dx*.056;
        ctx.save();ctx.translate(dx,dy);
        if(kobe){
          ctx.translate(144,393);ctx.rotate(.013*wave*sin(TAU*t*2.5));ctx.translate(-144,-393);
          ctx.save();ctx.globalAlpha=.9*wave;ctx.lineCap='round';
          for(let n=0;n<3;n++) {
            const len=55+15*sin(t*TAU*5+n),y=397+n*5;
            ctx.lineWidth=3-n*.48;ctx.strokeStyle=n===1?'#a6e8ff':'#fff';
            ctx.beginPath();ctx.moveTo(78-28*n,y);
            ctx.quadraticCurveTo(48-28*n,y-3,62-28*n-len,y+1);ctx.stroke();
          }
          ctx.restore();
        }
        ctx.drawImage(sprite,sx,sy);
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
      const y=98+shift+196*u-36*sin(Math.PI*u)+5*sin(phase-.7);
      ctx.save();
      ctx.globalAlpha=clamp(u*10)*clamp((1-u)*9);
      ctx.translate(x,y);ctx.rotate(.15-.47*u);ctx.scale(scale,scale);
      egret(ctx,phase);ctx.restore();
    }
  }
  // The lower bank has a brush edge. Draw it in scene space so the light
  // ripples remain anchored even as the ferry sails past them.
  function fringe(w,h){
    const strip=canvas(w,21),c=strip.getContext('2d');
    let seed=195;
    const modulus=2**31-1;
    const rand=()=>((seed=seed*16807%modulus)/modulus);
    c.fillStyle='#fff';c.beginPath();c.moveTo(0,21);
    for(let x=0;x<=w+6;x+=5){
      const wave=13+2.7*sin(x*.018)+2.2*cos(x*.041)+1.1*sin(x*.061);
      c.lineTo(x,wave+rand()*2.5);
    }
    c.lineTo(w,21);c.fill();
    for(let n=0;n<70;n++){
      c.beginPath();
      c.ellipse(rand()*w,7+rand()*11,4+rand()*41,.6+rand()*1.7,(rand()-.5)*.045,0,TAU);
      c.fill();
    }
    return ctx=>ctx.drawImage(strip,0,h-21);
  }

  // Prepare the stationary parts once. A single opaque frame is presented
  // for every tick, including the first and last. The DOM never has to swap
  // between slightly different still and animated versions of the city.
  function compose(region,source,back){
    const {w,h,top}=cities[region];
    const paper=region==='osaka'?canvas(source.width,source.height):canvas(w,h);
    const c=paper.getContext('2d',{alpha:false});
    c.drawImage(source,0,-top);
    // The shared printing plate has a couple of stray pixels from the rows
    // above/below. Keep those out of the white sky and Himeji moat.
    c.fillStyle='white';
    if(region==='himeji'){
      c.fillRect(0,0,w,9);
      c.drawImage(source,901,814,34,21,869,394,34,21);
    }
    if(region==='tokyo'){
      c.fillRect(0,0,880,10);c.fillRect(895,0,w-895,10);
    }
    // Match the paper whites (253 and 254) to the page without a CSS
    // blend layer that would be re-rasterized by WebKit during animation.
    c.save();
    c.globalCompositeOperation='lighter';
    c.fillStyle=region==='osaka'?'#020202':'#010101';
    c.fillRect(0,0,paper.width,paper.height);c.restore();
    const effects={};
    const finish=fringe(w,h);
    if(region==='osaka'){
      if(puppet?.image!==source)puppet=prepareCrab(source);
      effects.cruise=Riverboat.prepare(source);
      effects.crab=crab;
      effects.fireworks=Skylife.fireworks;
    }else if(region==='himeji'){
      effects.herons=flight;
      effects.koi=Moat.jump;
      effects.petals=Skylife.petals;
    }else if(region==='kobe'){
      effects.ferry=vehicle(source,back,true);
      effects.port=Lanterns.kobe;
      effects.gulls=Skylife.gulls;
    }else{
      effects.rail=vehicle(source,back,false);
      effects.tower=Lanterns.tokyo;
      effects.petals=Skylife.petals;
    }
    const painters=Object.entries(effects);
    function paint(ctx,progress){
      ctx.drawImage(paper,0,0,w,h);
      for(const [id,draw] of painters)draw(ctx,progress[id]||0);
      finish(ctx);
    }
    paint.nativeWidth=paper.width;
    paint.nativeHeight=paper.height;
    return paint;
  }
  function stop(){
    if(!current)return;
    const job=current;
    current=null;
    job.observer?.disconnect();
    window.removeEventListener?.('resize',job.resize);
    job.density?.removeEventListener?.('change',job.resize);
    cancelAnimationFrame(job.frame);
    for(const {button,sound} of job.playing.values()){
      sound?.stop();
      button.removeAttribute('aria-busy');
    }
    job.playing.clear();
    job.buffer.width=job.buffer.height=1;
  }
  // The design coordinates never change. Only allocate a larger backing
  // store when the displayed pixels would exceed the source. A 2560px cap
  // bounds the two RGBA surfaces to under 22 MiB together in landscape.
  function fit(job){
    const {box,buffer,screen,context,region}=job;
    const {w,h}=cities[region];
    const bounds=box.getBoundingClientRect?.();
    const ratio=window.devicePixelRatio||1;
    const requested=bounds?Math.round(bounds.width*ratio):0;
    const width=Math.min(2560,Math.max(job.paint.nativeWidth || w,requested));
    const height=width===job.paint.nativeWidth?job.paint.nativeHeight:Math.round(width*h/w);
    // Keep native samples for modest reductions. When shrinking beyond
    // 2:1, first resolve to twice the physical viewport to prevent aliasing
    // on narrow bridge rails without softening the whole illustration.
    const reduce=requested>0 && width>requested*2;
    const outWidth=reduce?2*requested:width;
    const outHeight=reduce?2*Math.round(bounds.height*ratio):height;
    if(job.fitted && buffer.width===width && buffer.height===height &&
        screen.canvas.width===outWidth && screen.canvas.height===outHeight)return false;
    if(buffer.width!==width)buffer.width=width;
    if(buffer.height!==height)buffer.height=height;
    context.setTransform(width/w,0,0,height/h,0,0);
    context.imageSmoothingQuality='high';
    if(screen.canvas.width!==outWidth)screen.canvas.width=outWidth;
    if(screen.canvas.height!==outHeight)screen.canvas.height=outHeight;
    screen.imageSmoothingEnabled=true;
    screen.imageSmoothingQuality=width>outWidth*1.75?'high':'low';
    job.fitted=true;
    return true;
  }
  function display(job){
    job.paint(job.context,job.progress);
    const {width,height}=job.screen.canvas;
    job.screen.drawImage(job.buffer,0,0,width,height);
  }
  function tick(job,now){
    if(current!==job)return;
    job.frame=0;
    if(!job.box.isConnected){stop();return;}
    // Throttling and switching back from the background must not teleport a
    // boat. Limit the simulation step while retaining display-rate animation.
    const dt=job.last==null?0:Math.min(42,Math.max(0,now-job.last));
    job.last=now;
    for(const [id,run] of job.playing){
      run.time+=dt;
      if(run.time>=run.duration || job.motion.matches){
        run.sound?.stop();
        run.button.removeAttribute('aria-busy');
        job.playing.delete(id);
        delete job.progress[id];
      }else{
        job.progress[id]=run.time/run.duration;
        run.sound?.frame(run.time);
      }
    }
    display(job);
    if(job.playing.size)job.frame=requestAnimationFrame(job.next);
    else job.last=null;
  }
  function mount(){
    if(typeof Image!=='function')return;
    const box=document.querySelector('.postcard .panorama');
    if(!box)return;
    const region=box.querySelector('[data-scene]').dataset.scene;
    const {w,h}=cities[region];
    const buffer=canvas(w,h);
    const job=current={box,region,buffer,playing:new Map(),progress:{},frame:0,last:null,
      motion:matchMedia('(prefers-reduced-motion:reduce)'),context:buffer.getContext('2d',{alpha:false}),
      screen:box.querySelector('canvas').getContext('2d',{alpha:false})};
    job.next=now=>tick(job,now);
    function start(paint){
      if(job!==current||!box.isConnected)return;
      job.paint=paint;
      const watchDensity=()=>{
        const ratio=window.devicePixelRatio||1;
        if(job.pixelRatio===ratio)return;
        job.pixelRatio=ratio;
        job.density?.removeEventListener?.('change',job.resize);
        job.density=matchMedia('(resolution: '+ratio+'dppx)');
        job.density.addEventListener?.('change',job.resize);
      };
      job.resize=()=>{
        if(current!==job || !box.isConnected)return;
        watchDensity();
        if(fit(job))display(job);
      };
      if(typeof ResizeObserver==='function'){
        job.observer=new ResizeObserver(job.resize);
        job.observer.observe(box);
      }
      window.addEventListener?.('resize',job.resize);
      watchDensity();
      fit(job);
      display(job);
      box.classList.add('ready');
      if(job.playing.size)job.frame=requestAnimationFrame(job.next);
    }
    if(!job.screen||!job.context){job.unavailable=true;return;}
    if(cached.has(region))return start(cached.get(region));
    const name=region==='osaka'?'osaka':'cities';
    const source=ready(name+'-hd.avif').catch(()=>ready(name+'.webp'));
    const back=region==='kobe'||region==='tokyo'?ready('harbor.webp'):null;
    Promise.all([source,back]).then(([image,patch])=>{
      if(job!==current)return;
      const paint=compose(region,image,patch);
      cached.set(region,paint);
      start(paint);
    }).catch(()=>{
      if(current!==job)return;
      cached.delete(region);
      job.unavailable=true;
      for(const {button,sound} of job.playing.values()){
        sound?.stop();
        button.removeAttribute('aria-busy');
      }
      job.playing.clear();
    });
  }
  function play(button){
    let job=current;
    if(!job||!job.box.contains(button))return;
    if(job.unavailable){stop();mount();job=current;}
    const id=button.dataset.motion;
    const spot=cities[job.region].spots.find(s=>s[0]===id);
    if(!spot||job.playing.has(id))return;
    if(job.motion.matches){window.TripSound?.feedback('tap');showToast(cities[job.region].alt);return;}
    if(job.unavailable){window.TripSound?.feedback('notice');showToast('插画暂时无法播放');return;}
    button.setAttribute('aria-busy','true');
    job.playing.set(id,{duration:spot[2],time:0,button,sound:window.TripSound?.scene(job.region,id)});
    if(job.paint && !job.frame)job.frame=requestAnimationFrame(job.next);
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('button[data-motion]');
    if(button)play(button);
  });
  document.addEventListener('visibilitychange',()=>{
    if(current)current.last=null;
  });
  return {show,stop,mount};
})();
