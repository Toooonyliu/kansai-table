// Shared by the guide and the listening page. Lengths and offsets are in ms.
// Produce the sound of a physical action from impacts, friction and air.
// PCM is generated once per used gesture. No downloads or microphone access.
window.Foley = (() => {
  const rate=24000, tau=2*Math.PI;
  const entries=new Map(), controls=[], scenes=[];
  function add(list,group,id,title,description,ms,draw,level=1){
    const item={group,id,title,description,ms};
    list.push(item);
    entries.set(id,{ms,draw,level,scene:list===scenes});
  }
  function materials(id,ms){
    const pcm=new Float32Array(Math.ceil(ms*rate/1000));
    const samples=t=>Math.round(t*rate/1000);
    let seed=43;
    for(const char of id)seed=(Math.imul(seed,31)+char.charCodeAt(0))|0;
    function rand(){
      seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
      return (seed>>>0)/(2**32);
    }
    const between=(a,b)=>a+(b-a)*rand();
    // Short band-limited noise bursts. Q describes the material's resonance.
    function rub(at,len,hz,q,amp,peak=.12,tail=2){
      const start=samples(at),count=samples(len),n=Math.min(count,pcm.length-start);
      const w=tau*hz/rate,alpha=Math.sin(w)/(2*q),b=alpha/(1+alpha);
      const c1=2*Math.cos(w)/(1+alpha),c2=2*b-1,scale=amp*Math.sqrt(3*b);
      const rise=Math.max(4,Math.round(peak*count)),fall=Math.max(1,count-rise);
      let x1=0,x2=0,y1=0,y2=0;
      for(let i=0;i<n;i++){
        const x=2*rand()-1,y=(x-x2)*scale+c1*y1+c2*y2;
        x2=x1;x1=x;y2=y1;y1=y;
        const v=i<rise?i/rise:(count-i)/fall;
        const env=i<rise?v*(2-v):tail===2?v*v:tail===1?v:v*v*v;
        pcm[start+i]+=y*env;
      }
    }
    // Inharmonic contact resonance. A quick change in pressure bends the
    // transient, e.g. a bubble gets smaller as it breaks the water surface.
    function ring(at,len,hz,end,amp,peak=.04){
      const start=samples(at),count=samples(len),n=Math.min(count,pcm.length-start);
      const rise=Math.max(5,count*peak),fall=Math.max(1,count-rise);
      let a=0;
      for(let i=0;i<n;i++){
        const t=i/count,v=i<rise?i/rise:(count-i)/fall;
        a+=(hz+(end-hz)*t*(2-t))*tau/rate;
        pcm[start+i]+=amp*Math.sin(a)*(i<rise?v:v*v*v);
      }
    }
    function wood(at,hz,amp,size=1){
      rub(at,11*size,3250,1.1,.32*amp,.08);
      rub(at,35*size,hz,3,.45*amp,.055,3);
      ring(at,54*size,hz,hz*.85,.82*amp);
      ring(at,26*size,hz*2.23,hz*2.08,.34*amp);
      ring(at+1,18*size,hz*3.55,hz*3.2,.16*amp);
    }
    function paper(at,len,amp,reverse=false){
      rub(at,len,1150,.75,amp*.43,reverse ? .66 : .3);
      rub(at,len,3950,1.1,amp*.21,reverse ? .5 : .28);
      for(let j=0;j<15;j++){
        const t=rand();
        rub(at+len*t*.78,between(.04,.2)*len,between(1600,6100),1.6,amp*between(.12,.55)*(reverse?t:1-t),.13);
      }
    }
    function drop(at,hz,amp,len=74){
      rub(at,len*.48,1800,1.4,.25*amp,.07);
      ring(at,len,hz,2.28*hz,amp,.115);
      ring(at+1,len*.63,hz*1.84,hz*3.84,.17*amp,.1);
    }
    function surf(at,len,amp){
      rub(at,len,385,.86,.37*amp,.35,1);
      rub(at,len,1160,.7,.24*amp,.44,1);
      for(let j=0;j<len/23;j++){
        const t=rand();
        rub(at+len*t*.9,between(40,145),between(800,4000),1.7,
          amp*between(.04,.3)*Math.sin(Math.PI*t),.2);
      }
    }
    function finish(scene,level){
      // Limit transients and balance by the loudest 30 ms, so a sudden tap
      // doesn't become louder than a much longer scene on a phone speaker.
      let max=0,energy=0,high=0;
      const span=samples(30);
      for(let i=0;i<pcm.length;i++){
        const v=pcm[i];
        energy+=v*v;
        if(i>=span)energy-=pcm[i-span]*pcm[i-span];
        if(energy>high)high=energy;
        if(Math.abs(v)>max)max=Math.abs(v);
      }
      const scale=level*Math.min((scene ? .36 : .29)/max,(scene ? .076 : .049)/Math.sqrt(high/span));
      const last=pcm.length-1;
      for(let i=0;i<=last;i++)pcm[i]*=scale*Math.min(1,i/6,(last-i)/100);
      return pcm;
    }
    return {rub,ring,wood,paper,drop,surf,rand,between,pcm,samples,finish};
  }

  const ui=(...args)=>add(controls,...args);
  const move='浏览与选择', plan='收藏与决定', doc='预约与工具', people='旅伴对话';
  ui(move,'tap','轻触控件','输入框、搜索框、开关和普通按键，短促的木扣声。',58,
    ({wood})=>wood(0,840,1,.76),.72);
  ui(move,'nav','切换页面','首页、行程、探索、地图和收藏，像按下相机按键。',118,
    ({wood,rub})=>{wood(0,560,1);rub(4,45,1550,1,.2);wood(43,960,.48,.72)});
  ui(move,'day','翻到另一天','日期和午晚行程切换，指腹翻过一张厚纸。',210,
    ({paper,wood})=>{wood(0,510,.51,.74);paper(2,170,.68);wood(121,330,.47,1.4)});
  ui(move,'open','打开详情','地点、比较、排期、全程预约、住宿、航班和天气，卡片滑出。',174,
    ({rub,wood})=>{wood(0,615,.54,.8);rub(1,116,830,.9,.28,.34);rub(33,125,2180,1,.15,.32)});
  ui(move,'close','收起面板','关闭、返回、取消、点遮罩或按 Esc，纸卡滑回。',153,
    ({paper,wood})=>{paper(0,98,.48,true);wood(70,384,.72,1.25)},.9);
  ui(move,'filter','调整筛选','城市、区域、兴趣、收藏分组、同行人、距离和停留时长，拨动一格。',79,
    ({wood,rub})=>{wood(0,1220,.75,.58);rub(4,42,660,2,.28);wood(26,676,.45,.7)},.83);
  ui(move,'fold','展开内容','展开介绍、政策、更多结果、汇率和每日预算，纸折轻响。',128,
    ({paper,wood})=>{paper(0,110,.65);wood(44,1140,.68,.83)},.87);
  ui(move,'shut','折回内容','收起介绍、说明、预算和地图列表，轻轻合页。',111,
    ({paper,wood})=>{paper(0,83,.48,true);wood(53,536,.63,.92)},.84);
  ui(move,'pin','落下图钉','点地图标记、选起点、定位、看附近或地图聚合点，针头轻落。',170,
    ({drop,wood,rub})=>{rub(0,54,1880,1.6,.19);wood(23,431,.72,1.1);drop(30,660,.63,101)});
  ui(move,'zoom','调整地图','缩放、切换拖动、附近或顺路模式，镜头转动的细响。',104,
    ({rub,wood})=>{rub(0,94,810,1,.32,.45);for(const t of [1,19,42])wood(t,931,.48,.46)},.78);
  ui(plan,'like','收藏地点','点亮爱心，像一颗圆润的气泡弹起。',161,
    ({drop,wood})=>{wood(0,620,.36,.64);drop(7,390,1,122);drop(66,1150,.28,65)});
  ui(plan,'unlike','取消收藏','松开爱心，气泡短促回弹。',119,
    ({ring,rub})=>{ring(0,93,710,221,.9,.05);rub(0,46,1370,1,.22)},.82);
  ui(plan,'vote','投票想去','给地点投票或确认同行人的选票，印章压上纸面。',183,
    ({wood,rub,paper})=>{paper(0,55,.34);wood(24,288,1.15,1.75);rub(27,81,614,1,.36);wood(94,728,.36,.7)});
  ui(plan,'save','记下决定','加入某天、决定去、当天备选、跳过、保存备注和编辑，笔帽扣紧。',146,
    ({wood,rub})=>{rub(0,71,2160,1.1,.25,.3);wood(4,917,.42,.69);wood(52,464,1,1.25)});
  ui(plan,'remove','撤回或移除','撤回投票、移出排期、移除标记或清除本机记录，揭下纸签。',198,
    ({paper,rub})=>{paper(0,168,.62,true);rub(116,69,2630,1,.32,.08,3)},.88);
  ui(doc,'book','翻开预约簿','查看预约簿、私人预约和酒店确认单，书脊和纸页轻响。',250,
    ({paper,wood})=>{wood(0,340,.83,1.3);paper(14,136,.56);paper(70,157,.4,true);wood(167,435,.42)});
  ui(doc,'copy','复制内容','预约码、地址或选票链接，两张薄卡相扣。',126,
    ({wood,paper})=>{wood(0,920,.79,.72);paper(6,81,.41);wood(52,885,.69,.7)});
  ui(doc,'file','文件与备份','选取附件、导入、查看或下载确认单、导出备份，票纸滑出。',223,
    ({paper,wood,rub})=>{wood(0,692,.75);rub(3,155,735,1,.22,.41);paper(9,163,.55,true);wood(148,1150,.53,.74)});
  ui(doc,'link','跳转与分享','打开导航、预约平台、资料来源、电话或系统分享，卡片掠过。',182,
    ({wood,rub})=>{wood(0,695,.68,.79);rub(2,140,1300,.8,.27,.37);rub(38,133,3670,.83,.135,.36)},.93);
  ui(doc,'coin','调整预算','切换币种、付款状态，确认汇率或金额，零钱碰到托盘。',207,
    ({wood,ring,rub})=>{wood(0,780,.51);rub(0,37,4250,2,.17);for(const f of [2120,3561,5327])ring(1,136,f,f*.996,.31);wood(82,967,.34,.77);ring(81,93,3561,3552,.19)},.72);
  ui(doc,'notice','需要留意','移除前的确认、表单校验和定位失败，柔和的闷扣。',167,
    ({wood,rub})=>{wood(0,361,.85,1.1);rub(8,98,364,2,.29);wood(72,328,.55,1.3)},.86);
  for(const [id,name,hz,len,texture] of [
    ['A','大海',319,127,'饱满的水泡'],['B','Sylvia',664,90,'细小的水珠'],
    ['C','Tony',477,103,'轻脆的气泡'],['D','军儿',393,81,'短促的软木塞']
  ])ui(people,'talk'+id,name+' · 换一句','点头像切换对话，'+texture+'随气泡弹出。',183,
    ({drop,wood,rub})=>{wood(0,563,.21,.77);drop(3,hz,.9,len);rub(16,98,hz*2,1.5,.12);if(id==='B')drop(47,1100,.2,54)},.91);

  // Offsets follow the easing and launch delays in the four canvas scenes.
  const scene=(...args)=>add(scenes,...args);
  scene('大阪','crab','道顿堀 · 蟹招牌','机关启动，两侧蟹钳错开咔哒几下，最后轻轻归位。',2050,
    ({rub,wood,paper,between})=>{
      wood(0,563,.67);paper(8,230,.24);
      for(const [at,hz] of [[461,520],[943,425],[1448,557]]){
        rub(at-207,250,1250,2.9,.09,.69);
        wood(at-72,980,.28,.56);wood(at,hz,1,1.26);
        wood(at+between(70,84),hz*1.65,.77,.85);
        rub(at+75,187,626,1.9,.14);
      }
      paper(1710,240,.22);wood(1904,385,.56,1.35);
    });
  function boat(m,big){
    const {rub,ring,between,surf,drop}=m;
    surf(0,1390,.55);surf(410,4220,.68);surf(3500,1740,.57);
    const base=big?108:160;
    for(let at=12;at<5160;){
      const envelope=Math.min(1,(at+100)/1020,(5350-at)/1000);
      const f=base*(.8+envelope*.2);
      const amp=between(.14,.32)*(.2+.8*envelope);
      rub(at,112,f*2,3,amp,.12);
      ring(at,96,f*1.31,f,amp);
      at+=between(55,72)/(envelope*.65+.69);
    }
    if(big){
      // Air through the ferry's whistle, with a diffuse reflection off the quay.
      for(const [at,level] of [[255,1],[469,.19]]){
        rub(at,1290,296,12,.21*level,.22,1);rub(at,1640,460,.92,.16*level,.25);
        for(const [f,g] of [[173,.52],[347,.4],[526,.18],[691,.13]]){
          ring(at,1450,f*.975,f,g*level,.21);
        }
      }
    }else{
      for(let j=0;j<39;j++)drop(between(65,5060),between(380,1460),between(.04,.23),between(24,81));
    }
  }
  scene('大阪','cruise','道顿堀 · 黄色游船','船尾起泡，马达加速，水纹从桥下漾开。',5350,m=>boat(m,false),.76);
  scene('大阪','fireworks','跨年烟花','两簇烟花先后打开，最后几颗火星在远处噼啪散落。',2800,
    ({rub,between,ring})=>{
      for(const [at,power] of [[0,1],[728,.91]]){
        rub(at,107,1290,.85,.36*power,.15);
        ring(at,458,207,57,.81*power,.067);
        rub(at+10,905,164,1.96,.91*power,.044,3);
        rub(at+34,1270,440,.89,.4*power,.035,3);
        rub(at+143,1350,237,1,.22*power,.049);
        for(let k=0;k<116;k++){
          const v=between(.06,.98);
          rub(at+1500*v*v,between(9,58),between(2200,6700),1.48,between(.06,.42)*(1-v*.75),.06,3);
        }
      }
      rub(1500,1290,370,1,.086,.1);
    },.93);
  scene('神户','ferry','神户港 · 渡轮','离岸时一声低沉船笛，接着是引擎和拍岸的浪。',5350,m=>boat(m,true),.82);
  function lights({wood,rub,ring,between},port){
    const start=port?28:86, count=port?10:7, end=port?1765:1307;
    wood(0,365,.76,.95);wood(30,810,.57,.5);
    rub(10,port?3570:3360,port?476:725,2.8,.066,.4);
    for(let i=0;i<count;i++){
      const t=i/(count-1),at=start+(end-start)*t;
      rub(at,87,between(2200,3800),2,.115,.075,3);
      wood(at,between(759,1335),between(.18,.38),.49);
      rub(at+27,305,between(1000,1900),1,.052,.16);
    }
    for(const at of (port?[975,1404,1833]:[740,1184,1517])){
      for(const hz of [1973,2983,4163,5908])ring(at,between(410,738),hz,hz*.998,.128,.017);
      rub(at,471,3400,.76,.061);
    }
    if(!port)for(const at of [666,808,1006])wood(at,390,.35,.72);
    rub(end+316,1475,1250,1.4,.058,.21);
  }
  scene('神户','port','神户港塔 · 逐层点灯','十层灯沿塔身亮起，继电器轻响，三处星光带一点玻璃质感。',3900,m=>lights(m,true),.82);
  function flap({rub,paper},at,len,power){
    rub(at,len,387,.93,power*.57,.34);
    rub(at+len*.12,len*.84,1190,.81,power*.21,.25);
    paper(at+len*.24,len*.67,power*.22);
  }
  scene('神户','gulls','海洋博物馆 · 海鸥','三只海鸥迎风飞起，听见近处的叫声和远处的回应。',4250,m=>{
    const {surf,rub,pcm,samples,rand}=m;
    surf(0,4150,.29);
    for(const [at,amp] of [[0,.5],[272,.34],[553,.22]])flap(m,at,540,amp);
    function call(at,ms,base,vol){
      const len=samples(ms),start=samples(at);
      let phase=0,rough=0;
      for(let i=0;i<len;i++){
        const t=i/len;
        rough=.94*rough+.06*(rand()-.5);
        const hz=base*(.83+.34*Math.sin(Math.PI*t**.63)-.29*t+.025*Math.sin(27*t)+rough*.32);
        phase+=tau*hz/rate;
        const beak=Math.sin(phase+.7*Math.sin(phase*2+.31));
        pcm[start+i]+=vol*Math.sin(Math.PI*t)**1.6*(.59*beak+.38*Math.sin(2*phase)+rough);
      }
      rub(at,ms,2130,2.8,vol*.22,.3);
    }
    call(334,523,1130,.39);call(968,338,1240,.27);call(2290,589,927,.16);
  },.72);
  scene('姬路','herons','姬路城 · 白鹭','三只白鹭越过城檐，羽翼划开空气，扑翼声逐渐远去。',3860,m=>{
    m.rub(0,3730,640,.93,.081,.32);
    for(const [lag,power] of [[0,1],[355,.46],[618,.28]]){
      for(let i=0;i<4;i++)flap(m,lag+853*i,611,power*(1-i*.18));
    }
  },.8);
  scene('姬路','koi','红桥 · 锦鲤跃水','水面先冒泡，两条鱼相继落水，涟漪里还有细小的水滴。',3100,
    ({rub,drop,surf,between})=>{
      for(const [at,g] of [[62,.43],[784,.31],[1443,1],[2132,.81]]){
        drop(at,between(297,412),g,136);surf(at,681,g*.88);
        rub(at+9,367,430,1.2,g*.52,.06,3);
        rub(at+17,372,2400,.87,g*.34,.13);
        for(let k=0;k<27;k++) drop(at+between(65,553),between(360,1500),between(.13,.38)*g,between(43,96));
        for(let k=0;k<26;k++){
          const t=between(.04,.96);
          drop(at+t*t*671,between(506,2081),g*(1-t)*between(.14,.57),between(24,100));
        }
      }
      drop(299,459,.74,130);drop(1011,545,.58,113);drop(2780,790,.29,80);
    });
  function leaves({rub,paper,between},city){
    rub(3,3460,city?711:443,1,.28,.39,1);
    rub(74,2750,1780,.81,.128,.58);
    for(let i=0;i<42;i++){
      const t=between(.008,.94);
      paper(t*3260,between(59,258),between(.064,.29)*Math.sin(t*Math.PI));
    }
    if(city)rub(0,3520,208,1.32,.15,.56,1);
    else rub(510,2790,3880,.89,.072,.29);
    paper(46,260,.36);paper(3060,330,.2);
  }
  scene('姬路','petals','护城河 · 飞花','一阵风拂过树梢，轻薄的花瓣擦过水边。',3600,m=>leaves(m,false),.64);
  scene('东京','rail','高架桥 · 黄色电车','车轮压过轨缝，经过桥下时滚动声渐强，再慢慢变远。',3520,
    ({rub,wood,ring,between})=>{
      rub(0,3480,246,.83,.34,.43,1);rub(130,3140,986,1,.23,.55,1);
      rub(524,2360,1630,8,.066,.65);
      for(let t=5;t<3320;){
        const speed=Math.min(1,(t+85)/720,(3540-t)/691);
        for(const [lag,power] of [[0,1],[79,.62]]){
          const a=power*(.32+.68*speed);
          wood(t+lag,between(340,405),a*.72,1.3);
          rub(t+lag,117,2410,.81,.29*a,.04);
          ring(t+lag,148,813,761,.19*a);
        }
        t+=between(281,301)/(.54+.46*speed);
      }
    },.82);
  scene('东京','tower','东京塔 · 城市亮灯','街灯轻轻接通，七层塔灯与窗光依次亮起。',3700,m=>lights(m,false),.8);
  scene('东京','blossom','东京塔 · 花吹雪','风掠过楼间，带起一阵细密的花瓣沙沙声。',3600,m=>leaves(m,true),.63);
  function render(id){
    const entry=entries.get(id);
    if(!entry)return null;
    const mix=materials(id,entry.ms);
    entry.draw(mix);
    return mix.finish(entry.scene,entry.level);
  }
  return {controls,scenes,render,rate};
})();
