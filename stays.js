// Dates and cities are part of the existing public day strip. Lodging names,
// booking URLs, directions and addresses come only from a local private file.
window.Stays=(()=>{
  const key='lodging-v1',e=escapeHtml;
  const route=[
    {id:'stay-osaka',region:'osaka',from:0,to:3,type:'民宿',art:'p6'},
    {id:'stay-kobe',region:'kobe',from:3,to:5,type:'酒店',art:'p7'},
    {id:'stay-tokyo',region:'tokyo',from:5,to:7,type:'酒店',art:'p7'}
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
  const rows=()=>route.map(r=>({...r,...details.find(row=>row.id===r.id)}));
  const forDay=day=>rows().filter(r=>day.id>=r.checkIn && day.id<=r.checkOut);
  const status=(row,day)=>day.id===row.checkIn?'入住':day.id===row.checkOut?'退房':'续住';
  function card(row,day){
    const label=day?status(row,day):row.city;
    const title=row.name||row.city+row.type;
    const info=day?.region==='himeji'?'姬路一日游 · 晚上回神户':
      day?.id===splitDate&&row.region==='tokyo'?'大海和 Tony · 东京':'';
    return '<button type="button" class="stay-card" data-stay="'+row.id+'">'+PaperArt.stamp(row.art)+
      '<span class="stay-words"><strong>'+e(title)+'</strong><small>'+e(info||range(row))+'</small></span>'+
      '<span class="stay-tag">'+label+'</span>'+icon('next')+'</button>';
  }
  function summary(day){
    return '<section class="overnight" aria-label="当天住宿"><header><h2>住宿</h2>'+
      '<button class="minor" data-lodging>全部住宿'+icon('next')+'</button></header>'+
      '<div class="stay-list">'+forDay(day).map(row=>card(row,day)).join('')+'</div></section>';
  }
  const manage=()=>'<button class="action" data-load-stays>'+icon('lock')+(details.length?'更新住宿文件':'导入私人住宿')+'</button>';
  function overview(){
    sheetContent('<h2 class="book-title" id="detail-title">全程住宿</h2>'+
      '<p>大阪 3 晚 · 神户 2 晚 · 东京 2 晚</p><div class="stay-list stay-overview">'+
      rows().map(row=>card(row)).join('')+'</div><p>1 月 3 日往返姬路，晚上回神户住。1 月 4 日午餐后，大海和 Tony 前往东京。</p>'+
      '<div class="sheet-actions">'+manage()+(details.length?'<button class="action" data-forget-stays>隐藏并清除住宿</button>':'')+'</div>'+
      '<p class="stay-help">'+(details.length?saved?'私人住宿已保存在本机。':'私人住宿仅在本次浏览中显示。':'导入后可在这台设备查看住宿名称、地址和订单入口。')+'</p>');
  }
  function open(id){
    const row=rows().find(r=>r.id===id);
    if(!row)return;
    const title=e(row.name||row.city+row.type);
    const lines=[
      ['入住',longDate(row.checkIn)],['退房',longDate(row.checkOut)],
      ['区域',row.area],['地址',row.address],['交通',row.access],
      ['提示',row.region==='kobe'?'1 月 3 日往返姬路，晚上仍住这里。':row.region==='tokyo'?'1 月 4 日晚起，大海和 Tony 两人同行。':'']
    ];
    sheetContent('<section class="stay-details"><div class="stay-head">'+PaperArt.stamp(row.art)+
      '<div><small>'+row.city+' · '+(row.to-row.from)+' 晚</small><h2 id="detail-title">'+title+'</h2></div></div>'+
      '<dl class="venue-info">'+lines.filter(([,value])=>value).map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+e(v)+'</dd></div>').join('')+'</dl>'+
      '<p>'+(row.name?'具体入住、退房时间请以住宿订单为准。':'房源、酒店名称和住宿订单仅在导入私人文件后显示。')+'</p>'+
      '<div class="sheet-actions">'+(row.name?'':manage())+
      (row.booking?'<button class="action primary" data-stay-order="'+row.id+'">'+icon('lock')+'打开 Airbnb 订单</button>':'')+
      (row.coords?outLink(googleMaps(row),'Google Maps','map','primary')+
      '<button class="action" data-stay-map="'+row.id+'">'+icon('compass')+'看附近</button>':'')+
      (row.site?outLink(row.site,'酒店交通','external'):'')+'</div>'+
      '<button class="book-back" data-lodging>全部住宿</button></section>');
  }
  function pins(day,region) {
    // Keep private URLs and other fields out of marker payloads. On the long
    // Kobe -> Tokyo transfer only show the hotel for the current period.
    const list=day ? forDay(day) : rows();
    return list.filter(r=>r.coords && (day ? day.id!==splitDate || activeRegion(day)===r.region :
      region==='all'||r.region===region||region==='himeji'&&r.region==='kobe'))
      .map(({id,name,city,area,coords})=>({id,name,city,area,coords,cat:'住宿',stay:true}));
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
      const row=rows().find(r=>r.id===a.stayMap);
      if(!row?.coords)return;
      dialog.close();
      mapDay='all';mapRegion=row.region;
      goTo('map');Nearby.around(row.id);
    }
  });
  return {parse,install,summary,overview,open,pins,card,forget,
    backup:()=>details.length?{stays:details}:{},has:()=>!!details.length,remembered:()=>saved};
})();
