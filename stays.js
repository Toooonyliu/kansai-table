// Public hotel facts are independent of the optional, device-only home booking.
window.Stays=(()=>{
  const key='lodging-v1',e=escapeHtml;
  const route=[
    {id:'stay-osaka',region:'osaka',from:0,to:3,name:'大阪 Airbnb',art:'p6'},
    {id:'stay-kobe',region:'kobe',from:3,to:5,name:'THE ORIENT 神户',short:'THE ORIENT',art:'h0',
      area:'旧居留地',local:'ジ オリエント 神戸',address:'神戸市中央区京町25',postal:'〒650-0034 兵庫県',
      coords:[34.68784291,135.1929593],arrival:'15:00 起',departure:'12:00',
      intro:'酒店在神户旧居留地的京町，背靠六甲山，向南就是神户港。可以趁黄昏沿街拍石砌楼面，再回酒店的 J.W. Hart 喝一杯。白天这里也供应咖啡和甜点。',
      access:'从三宫站步行约 7 分钟，或从海岸线旧居留地・大丸前站步行约 4 分钟。',
      note:'1 月 3 日往返姬路，当晚继续住神户。',
      links:[['酒店介绍','https://theorient.jp/concept'],['J.W. Hart','https://theorient.jp/restaurant/jwhart'],['交通','https://theorient.jp/access']]},
    {id:'stay-tokyo',region:'tokyo',from:5,to:7,name:'东京大仓酒店',short:'东京大仓',art:'h1',
      area:'虎之门',local:'The Okura Tokyo',address:'東京都港区虎ノ門2-10-4',postal:'〒105-0001',
      coords:[35.66683388,139.744174],arrival:'15:00 起',departure:'12:00 前',
      intro:'大仓的两座楼藏在虎之门的坡道间。想看经典的日式现代设计，可以去 Prestige Tower 大堂，那里重现了 1962 年的旧馆。抬头看金色的多面灯笼，再看茶几旁的五把椅子，正好围成一朵梅花。',
      access:'日比谷线虎ノ門ヒルズ站 A2a 出口到宴会入口步行约 5 分钟。办理入住前请核对预订楼栋。',
      note:'1 月 4 日晚起，大海和 Tony 两人同行。',
      links:[['大堂设计','https://theokuratokyo.jp/en/the-okura-way-of-living/japanese-aesthetics/'],['交通与入口','https://theokuratokyo.jp/en/hotel-location/']]}
  ].map(r=>({...r,city:scenes[r.region].name,checkIn:days[r.from].id,checkOut:days[r.to].id}));
  const range=r=>shortDate(r.checkIn)+' – '+shortDate(r.checkOut)+' · '+(r.to-r.from)+' 晚';
  let details=[],saved=false;
  function parse(items) {
    if(!Array.isArray(items)||items.length!==route.length)throw Error('stays');
    const field=(s,max=160)=>{
      if(s==null)return '';
      if(typeof s!=='string'||s.length>max)throw Error('field');
      return s.trim();
    };
    return route.map(r=>{
      const item=items.find(row=>row?.id===r.id);
      if(!item||item.checkIn!==r.checkIn||item.checkOut!==r.checkOut)throw Error('dates');
      const name=field(item.name,78),coords=item.coords||null;
      if(!name||coords && (!Array.isArray(coords)||coords.length!==2||!coords.every(Number.isFinite)
        ||coords[0]<20||coords[0]>46||coords[1]<122||coords[1]>154))throw Error('location');
      const booking=field(item.booking,1200),site=field(item.site,550);
      if(booking){
        const url=new URL(booking);
        if(!safeOrderUrl(booking)||!['zh.airbnb.com','www.airbnb.com','airbnb.com'].includes(url.hostname)
          ||!url.pathname.startsWith('/trips/')||r.region!=='osaka')throw Error('trip link');
      }
      if(site&&!safeOrderUrl(site))throw Error('site');
      return {id:r.id,checkIn:r.checkIn,checkOut:r.checkOut,name,area:field(item.area,60),
        address:field(item.address),access:field(item.access,280),coords,booking,site};
    });
  }
  function install(items,remember){
    if(!remember && saved && !writeLocal(key,null))throw Error('storage');
    details=items;
    saved=remember && writeLocal(key,items);
    return saved;
  }
  try{
    const rows=readLocal(key,null);
    if(rows){details=parse(rows);saved=true;}
  }catch{details=[];}
  // Old JSON files contain all three stays. Only merge home details into the
  // view. Never use an import as the source of a public hotel pin or URL.
  const rows=()=>route.map(r=>r.region==='osaka'?{...r,...details.find(x=>x.id===r.id)}:r);
  const forDay=day=>rows().filter(r=>day.id>=r.checkIn && day.id<=r.checkOut);
  const status=(row,day)=>day.id===row.checkIn?'入住':day.id===row.checkOut?'退房':'续住';
  function art(id){
    const row=route.find(r=>r.id===id);
    return row?'<span class="stay-art" aria-hidden="true">'+PaperArt.stamp(row.art)+'</span>':'';
  }
  function actions(row){
    const title='在 Google Maps 查看'+row.name+'，'+row.address;
    return '<div class="stay-tools"><a class="stay-address" aria-label="'+e(title)+'" href="'+e(placeUrl({name:row.local,address:row.postal+' '+row.address}))+
      '" target="_blank" rel="noopener noreferrer">'+icon('map')+'<span>'+e(row.address)+'</span>'+icon('external')+'</a>'+
      '<button type="button" data-stay-map="'+row.id+'" aria-label="看附近，'+e(row.name)+'">'+icon('compass')+'看附近</button></div>';
  }
  function story(row,inline=false){
    const time=(label,date,hour)=>'<div><span>'+label+'</span><strong>'+longDate(date)+'</strong> '+hour+'</div>';
    const source=([label,url])=>'<a href="'+e(url)+'" rel="noopener noreferrer" target="_blank">'+label+icon('external')+'</a>';
    return '<div class="stay-story"><div class="stay-dates">'+time('入住',row.checkIn,row.arrival)+
      time('退房',row.checkOut,row.departure)+'</div>'+(inline?'<h3>'+e(row.local)+'</h3>':'')+'<p>'+e(row.intro)+'</p>'+
      '<p class="stay-access">'+e(row.access)+'</p>'+
      '<div class="stay-links">'+row.links.map(source).join('')+'</div></div>';
  }
  function card(row,day){
    const label=day?status(row,day):(row.to-row.from)+' 晚';
    const home=row.region==='osaka';
    const info=day?.region==='himeji'?'姬路一日游 · 晚上回神户':
      day?.id===splitDate&&row.region==='tokyo'?'大海和 Tony · 东京':'';
    const caption=info || (home?'':row.area+' · ')+(day?range(row):shortDate(row.checkIn)+' – '+shortDate(row.checkOut));
    const title=art(row.id)+'<span class="stay-words"><strong>'+e(row.name)+'</strong><small>'+e(caption)+'</small></span>'+
      '<span class="stay-tag">'+label+'</span>'+icon('next');
    if(home)return '<button type="button" class="stay-card stay-top" data-stay="'+row.id+'">'+title+'</button>';
    const fold=(day?'day-':'book-')+row.id;
    return '<article class="stay-card">'+
      '<button type="button" class="stay-top" aria-expanded="false" aria-controls="'+fold+'" data-stay-intro="'+fold+'">'+title+'</button>'+
      actions(row)+'<div id="'+fold+'" hidden>'+story(row,true)+'</div></article>';
  }
  function summary(day){
    return '<section class="overnight" aria-label="当天住宿"><header><h2>住宿</h2>'+
      '<button class="minor" data-lodging>全部住宿'+icon('next')+'</button></header>'+
      '<div class="stay-list">'+forDay(day).map(row=>card(row,day)).join('')+hotelAttachment(day)+'</div></section>';
  }
  const manage=()=>'<button class="action" data-load-stays>'+icon('lock')+(details.length?'更新民宿文件':'导入民宿订单')+'</button>';
  function overview(){
    sheetContent('<h2 class="book-title" id="detail-title">全程住宿</h2>'+
      '<p>12 月 30 日至 1 月 6 日 · 共 7 晚</p><div class="stay-list stay-overview">'+
      rows().map(row=>card(row)).join('')+hotelAttachment()+'</div><p>1 月 3 日往返姬路，晚上回神户住。1 月 4 日午餐后，大海和 Tony 前往东京。</p>'+
      '<div class="sheet-actions">'+manage()+(details.length?'<button class="action" data-forget-stays>清除私人住宿</button>':'')+'</div>'+
      '<p class="stay-help">'+(details.length?saved?'民宿订单入口已保存在本机。':'民宿订单入口仅在本次浏览中显示。':'仅查看大阪民宿订单时需要导入文件。')+'</p>');
  }
  function open(id){
    const row=rows().find(r=>r.id===id);
    if(!row)return;
    const home=row.region==='osaka';
    const header='<div class="stay-head">'+art(row.id)+'<div><small>'+row.city+' · '+(row.to-row.from)+' 晚</small>'+
      '<h2 id="detail-title">'+e(row.name)+'</h2>'+(home?'':'<small>'+e(row.local)+'</small>')+'</div></div>';
    const lines=[['入住',longDate(row.checkIn)],['退房',longDate(row.checkOut)],['区域',row.area],['地址',row.address],['交通',row.access]];
    const content=home?'<dl class="venue-info">'+lines.filter(([,value])=>value).map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+e(v)+'</dd></div>').join('')+'</dl>'+
      '<p>民宿的详细地址及入住时间请查看私人订单。</p><div class="sheet-actions">'+
      (row.booking?'<button class="action primary" data-stay-order="'+row.id+'">'+icon('lock')+'打开 Airbnb 订单</button>':manage())+'</div>':
      actions(row)+story(row)+'<p>'+e(row.note)+'</p><div class="sheet-actions">'+outLink(googleMaps(row),'Google Maps 导航','map','primary')+'</div>';
    sheetContent('<section class="stay-details">'+header+content+'<button class="book-back" data-lodging>全部住宿</button></section>');
  }
  function pins(day,region) {
    // Map markers are sourced solely from the two public properties.
    return route.filter(r=>r.coords && (day ? day.id>=r.checkIn && day.id<=r.checkOut &&
      (day.id!==splitDate || activeRegion(day)===r.region) :
      region==='all' || r.region===region || region==='himeji'&&r.region==='kobe'))
      .map(({id,name,short,city,area,address,coords})=>({id,name,short,city,area,address,coords,cat:'住宿',stay:true}));
  }
  function forget(){
    if(saved&&!writeLocal(key,null))return false;
    details=[];saved=false;
    return true;
  }
  document.addEventListener('click',event=>{
    const b=event.target.closest('button');
    if(!b)return;
    const a=b.dataset;
    if('lodging' in a)overview();
    if(a.stay)open(a.stay);
    if(a.stayIntro){
      const body=document.getElementById(a.stayIntro);
      if(body){
        body.hidden=!body.hidden;
        b.setAttribute('aria-expanded',String(!body.hidden));
      }
    }
    if('loadStays' in a)showPrivacy(true,true);
    if('forgetStays' in a){
      if(!b.dataset.confirm){b.textContent='确认清除本机住宿信息';b.dataset.confirm='1';return;}
      if(forget()){render();overview();}
    }
    if(a.stayOrder){
      const row=details.find(r=>r.id===a.stayOrder);
      if(row?.booking)window.open(row.booking,'_blank','noopener,noreferrer');
    }
    if(a.stayMap){
      const row=route.find(r=>r.id===a.stayMap);
      if(!row?.coords)return;
      dialog.close();
      mapDay='all';mapRegion=row.region;
      goTo('map');Nearby.around(row.id);
    }
  });
  return {art,parse,install,summary,overview,open,pins,card,forget,
    backup:()=>details.length?{stays:details}:{},has:()=>!!details.length,remembered:()=>saved};
})();
