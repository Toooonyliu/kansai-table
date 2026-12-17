/* Independent from private confirmation PDFs and the shared book. */
window.Field = (() => {
  'use strict';
  const e = escapeHtml;
  const interests = {
    寺社:['神社寺院',0], 高空:['高空观景',1], 逛店:['特色店铺',2], 茶咖:['咖啡下午茶',3],
    餐饮:['餐厅酒吧',4], 公园:['公园散步',5], 限定:['跨年限定',6], 观光:['街拍观光',7]
  };
  const locations = [window.culture,window.scenery,window.lifestyle,window.dining,window.food,window.tokyoGuide]
    .flatMap(group=>group || []).map(p=>({...p,art:PaperArt.ref(p)}));
  const byId = new Map(locations.map(p=>[p.id,p]));
  const places = () => locations;
  // Imported map-list records stay off ballots, even on the same device.
  const localPins = () => placeRows().filter(p=>p.coords).map(p=>({...p,id:'saved-'+p.key,cat:'名单',art:PlaceKind.guess(p).art}));
  const prefs = readLocal('outings-v1', {});
  const dateSlot = d => d.id + (d.id===splitDate ? '_'+period : '');
  const choices = slot => prefs[slot] || {};
  const decision = (id,d) => d && choices(dateSlot(d))[id]?.status;
  const chosen = day => locations.filter(p=>day ? decision(p.id,day)==='go' :
    Object.values(prefs).some(group=>group[p.id]?.status==='go')).map(p=>p.id);
  const booked = day => (day ? stopsFor(day) : restaurants).filter(p=>p.kind).map(p=>p.id);
  const menu = [['all','全部日期'], ...slots];
  const imported = () => !!bookings?.size;
  const partyInfo = p => placesById.get(p.id)?.kind ? linkedBooking(placesById.get(p.id)) || bookings?.get(p.id) : null;
  const statusText = {go:'决定去',skip:'这天跳过',maybe:'当天备选'};
  function cities(d) {
    if (!d) return [];
    if (activeRegion(d)==='tokyo') return ['东京'];
    if (d.region==='himeji') return ['姬路','神户'];
    if (d.id==='2027-01-02') return ['神户','大阪'];
    return [scenes[d.region].name];
  }
  function reason(p,d) {
    if(!d) return '';
    const key=shortDate(d.id);
    if(p.closed?.includes(key)) return key+' 休息';
    if(p.days&&!p.days.includes(key)) return '其他日期 · '+p.days.join('、');
    return '';
  }
  const priorities = {
    '12/30':['midosuji','lv','nakanoshima-park','kitahama'],
    '12/31':['midosuji','shitennoji','lv-namba','hozenji'],
    '1/1':['sunrise','tenmangu','hozenji','shitennoji'],
    '1/2':['minatogawa','meriken','port-tower','sone'],
    '1/3':['castle','engyoji','kokoen','maneki-ekisoba-piole'],
    '1/4':['nishimura','kitano','meriken','sala-motomachi'],
    '1/5':['atago-tokyo','azabudai-hills','tokyo-tower'],
    '1/6':['toranomon-cafe','tokyo-garden','atago-tokyo']
  };
  let filterDay=selectedDay, area='', category='';
  const browseDay = () => days.find(d=>d.id===filterDay);
  const contextDay = () => page==='explore' ? browseDay() : page==='map' ? days.find(d=>d.id===mapDay) : currentDay();
  const image = p => window.photos?.[p.id];
  function visual(p){return '<span class="field-art">'+PaperArt.place(p)+'</span>';}
  document.addEventListener('error',ev=>{
    if(ev.target.matches?.('.guide-photo img'))ev.target.closest('figure').hidden=true;
  },true);
  const link = (url,label) => '<a href="'+e(url)+'" target="_blank" rel="noreferrer noopener">'+e(label)+' ↗</a>';
  function vote(id) {
    const count=Ballot.count(id);
    return '<span data-votes="'+id+'">'+(count?count+' 票':'')+'</span>';
  }
  function fav(p) {
    return '<button type="button" class="heart" data-field-like="'+p.id+'" aria-label="收藏 '+e(p.name)+'" aria-pressed="'+favorites.has(p.id)+'">'+icon('heart')+'</button>';
  }
  function card(p,hint='') {
    if(p.cat==='名单')return placeTile(p,false,hint);
    const d=contextDay();
    const mark=reason(p,d) || (placesById.get(p.id)?.kind && (!d || booked(d).includes(p.id))?'已预约':'') ||
      statusText[decision(p.id,d)] || p.badge || '';
    const tags=TagNotes[p.id]||[];
    const meta=[p.city,interests[p.cat][0],hint.replace(/^有预约 · |^已选 · /,'')].filter(Boolean);
    return '<article class="field-card" data-guide-id="guide-'+p.id+'">'+
      '<button type="button" class="field-open" data-field-open="'+p.id+'">'+visual(p)+
      '<span class="field-copy"><strong>'+e(p.name)+'</strong><small>'+e(meta.join(' · '))+'</small>'+
      '<span class="place-tags">'+tags.map(t=>'<span>'+e(t)+'</span>').join('')+vote(p.id)+'</span></span></button>'+
      fav(p)+'<div class="place-actions"><a target="_blank" rel="noopener noreferrer" href="'+e(googleMaps(p))+'">'+
      icon('map')+e(p.area+' · 导航')+icon('external')+'</a>'+
      (mark?'<span class="location-note">'+e(mark)+'</span>':'')+
      '<button data-field-map="'+p.id+'" aria-label="定位 '+e(p.name)+'">定位</button></div></article>';
  }
  const grid = list => '<div class="field-grid">'+list.map(p=>card(p)).join('')+'</div>';
  const section = (name,action='')=>'<div class="section-head field-title"><h2>'+e(name)+'</h2>'+action+'</div>';
  function useDay(d) {
    filterDay=d?.id || 'all';
    area='';category='';
    explore={query:'',region:'all',savedOnly:false};
  }
  function useMap(date,region){
    useDay(days.find(day=>day.id===date));
    if(date==='all')explore.region=region;
  }
  function setMapContext(){
    mapDay=filterDay;
    mapRegion=explore.region;
    if(mapDay!=='all') selectedDay=mapDay;
  }
  function directory() {
    const base = browseDay();
    return locations.filter(p=>(explore.region==='all'||scenes[explore.region].name===p.city) &&
      (!base||cities(base).includes(p.city)));
  }
  function areaOptions(){
    return selectOptions([['','全部街区'],...[...new Set(directory().map(p=>p.area))].map(a=>[a,a])],area);
  }
  function explorePage(){
    return heading('探索关西与东京','')+
      '<div class="field-interests">'+Object.entries(interests).map(([k,[name,id]])=>
      '<button data-cat="'+k+'" aria-pressed="'+(k===category)+'">'+PaperArt.group(k)+name+'</button>').join('')+'</div>'+
      '<label class="searchbox">'+icon('search')+'<input type="search" class="field search" id="search" value="'+e(explore.query)+'" placeholder="找地点、料理、街区或活动" aria-label="搜索地点"></label>'+
      '<div class="field-filters"><select class="field" id="field-day" aria-label="探索日期">'+selectOptions(menu,filterDay===splitDate?dateSlot(browseDay()):filterDay)+'</select>'+
      '<select class="field" id="field-city" aria-label="探索城市">'+selectOptions(cityOptions,explore.region)+'</select>'+
      '<select class="field" id="field-area" aria-label="探索街区">'+areaOptions()+'</select></div>'+
      '<div class="field-row"><button class="pill" data-saved aria-pressed="'+explore.savedOnly+'">'+icon('heart')+'只看收藏</button>'+
      '<button class="minor" data-compare>初诣去哪儿？</button><button class="minor" data-field-all>显示全部</button></div>'+
      '<div id="field-results" aria-live="polite"></div>';
  }
  const holiday = p=>p.cat==='限定'||['tenmangu','sumiyoshi','minatogawa','shitennoji'].includes(p.id);
  function paint() {
    const root=document.getElementById('field-results');
    if(!root)return;
    const d=browseDay(), q=explore.query.trim().toLowerCase().normalize('NFKC');
    const rank=priorities[d&&shortDate(d.id)]||[];
    const score=p=>reason(p,d)?100:decision(p.id,d)==='skip'?90:decision(p.id,d)==='go'?-5:
      rank.includes(p.id)?rank.indexOf(p.id):p.id==='usj'?80:cities(d).indexOf(p.city)*5+10;
    const items=directory().filter(p=>(!area||area===p.area)&&(!explore.savedOnly||favorites.has(p.id))&&
      (!category||category===p.cat||(category==='限定'&&holiday(p))||(category==='高空'&&p.id==='sunrise'))&&
      (!q||[p.name,p.ja,p.area,p.city,p.why,p.more,...(TagNotes[p.id]||[]),interests[p.cat][0],p.id].join(' ').toLowerCase().normalize('NFKC').includes(q)))
      .sort((a,b)=>score(a)-score(b));
    const available=items.filter(p=>!reason(p,d)&&decision(p.id,d)!=='skip');
    const later=items.filter(p=>!available.includes(p));
    const title=(category?interests[category][0]:'地点灵感');
    root.innerHTML=section(title,'<span>'+available.length+' 个选择</span>')+
      (available.length?grid(available):'<p class="empty">没有匹配的地点。可以换个日期或清除筛选。</p>')+
      (later.length?'<details class="field-later" '+(q||!available.length?'open':'')+'><summary>其他日期、休息或已跳过 · '+later.length+'</summary>'+grid(later)+'</details>':'');
  }
  function compare() {
    const list=[
      ['tenmangu','想在市中心初诣','元旦看初神乐，之后可以逛天神桥筋。'],
      ['shitennoji','想听除夜钟，拍五重塔','12/31 夜里听钟，拍中轴线和回廊则选白天。'],
      ['hozenji','只剩晚餐前的一点空档','难波小巷里看水挂不动尊，黄昏适合拍灯笼。'],
      ['sumiyoshi','愿意专程去看太鼓桥','新年仪式感强，预留排队和往返时间。'],
      ['minatogawa','想在神户参加新年祭典','1/2 初日供祭 09:00，想参列需提早到社务所。']
    ];
    sheetContent('<h2 id="detail-title">初诣去哪儿？</h2><p>按兴趣选一处，点开查看交通、费用和新年公告。</p>'+
      list.map(([id,goal,tip])=>'<button class="field-compare" data-field-open="'+id+'">'+visual(byId.get(id))+
      '<span><small>'+goal+'</small><strong>'+byId.get(id).name+'</strong>'+tip+'</span>'+icon('next')+'</button>').join(''));
  }
  function schedule(p,start) {
    const entry=choices(start)[p.id]||{};
    const d=days.find(d=>d.id===start.slice(0,10));
    const message=reason(p,d);
    return '<div class="field-schedule"><label>放到哪天？<select class="field" id="field-slot">'+selectOptions(slots,start)+'</select></label>'+
      (message?'<small>'+e(message)+'</small>':'')+
      '<div class="field-choice">'+Object.entries(statusText).map(([key,label])=>'<button data-outing="'+key+'" data-id="'+p.id+'" aria-pressed="'+(entry.status===key)+'" '+
        (key==='go'&&(message||!imported())?'disabled':'')+'>'+label+'</button>').join('')+'</div>'+
      '<label><input type="text" maxlength="200" class="field" id="field-note" placeholder="本机备注，例如想点的甜点" aria-label="当天备注" value="'+e(entry.note)+'"></label>'+
      '<div class="field-row"><button class="minor" data-note-save="'+p.id+'">保存备注</button>'+
      (entry.status||entry.note?'<button class="minor" data-outing="remove" data-id="'+p.id+'">移除当天标记</button>':'')+'</div>'+
      '<small>'+(imported()?'只更新这台设备，不改变餐厅预约。':'可先存为备选。导入私人预约文件后，可在本机确认行程。')+'</small></div>';
  }
  function open(id) {
    if(/^saved-\d+-\d+$/.test(id))return showMapPlace(id.slice(6));
    const p=byId.get(id);
    if(!p)return;
    const d=contextDay()||currentDay();
    const pic=image(p);
    const venue=placesById.get(id)?.kind;
    const date=reason(p,d)||p.badge;
    sheetContent('<div class="field-detail" data-place="'+id+'"><div class="field-hero">'+visual(p)+
      '<div><small>'+e([p.city,p.area,interests[p.cat][0]].join(' · '))+'</small><h2 id="detail-title">'+e(p.name)+'</h2><small>'+e(p.ja)+'</small></div>'+fav(p)+'</div>'+
      '<p class="field-why">'+e(p.why)+'</p>'+(date?'<b class="field-status">'+e(date)+'</b>':'')+
      '<div class="sheet-actions">'+outLink(googleMaps(p),'Google Maps','map','primary')+
      '<button class="action" data-field-map="'+id+'">'+icon('compass')+'看附近</button>'+
      (venue?'<button class="action" data-detail="'+id+'">'+icon('ticket')+'预约卡</button>':'')+Ballot.button(id)+'</div>'+
      '<dl class="venue-info">'+[['时间',p.hours],['费用',p.price],['交通',p.access]].filter(([,v])=>v)
        .map(([label,v])=>'<div><dt>'+label+'</dt><dd>'+e(v)+'</dd></div>').join('')+'</dl>'+
      '<details class="field-more"><summary>当地攻略 · Show more</summary><p>'+e(p.more)+'</p>'+
      (pic?'<figure class="guide-photo"><img loading="lazy" alt="'+e(p.name)+'实景" src="'+e(pic.src)+'"><figcaption>'+link(pic.url,pic.author)+' · '+link(pic.terms,pic.license)+' · 页面裁切</figcaption></figure>':'')+
      '<div class="field-sources">'+p.sources.map(([name,url])=>link(url,name)).join('')+link('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.ja+' '+p.city),'Google 地图评价')+'</div>'+
      '</details>'+
      '<div id="field-plan">'+schedule(p,dateSlot(d))+'</div></div>');
  }
  function locate(id) {
    const p=byId.get(id)||localPins().find(item=>item.id===id);
    if(!p)return;
    if(page==='map' && !dialog.open && Nearby.focus(id))return;
    const d=contextDay();
    const city=Object.keys(scenes).find(key=>scenes[key].name===p.city);
    mapRegion=d&&cities(d).includes(p.city)&&!reason(p,d)?'all':(city||'all');
    mapDay=mapRegion==='all'&&d&&city?d.id:'all';
    if (mapDay!=='all') selectedDay=mapDay;
    if(dialog.open)dialog.close();
    goTo('map');
    Nearby.focus(id);
  }
  function refresh() {
    const calendar=document.querySelector('#calendar');
    const pos=calendar?.scrollLeft;
    if(page==='explore')paint();
    else render();
    if(calendar)document.querySelector('#calendar').scrollLeft=pos;
  }
  function storeChoice(id,status) {
    const slot=document.querySelector('#field-slot').value;
    const note=document.querySelector('#field-note').value.trim();
    const group=choices(slot);
    if(status==='go'&&!imported())return;
    if(status==='remove') delete group[id];
    else group[id]={status:status||group[id]?.status||'maybe',note};
    prefs[slot]=group;
    if(writeLocal('outings-v1',prefs)) {
      document.querySelector('#field-plan').innerHTML=schedule(byId.get(id),slot);
      refresh();
      showToast(status==='remove'?'已移除当天标记':'已保存到 '+slots.find(s=>s[0]===slot)[1]);
    }
  }
  function tickets(list,extra) {
    const meals=list.filter(p=>p.kind);
    return meals.length||extra ? ticketDeck(meals,extra):'';
  }
  function shelf() {
    const list=locations.filter(p=>favorites.has(p.id));
    const notes=slots.map(([key,title])=>{
      const lines=Object.entries(choices(key)).filter(([id])=>byId.has(id));
      return lines.length ? '<details class="field-later"><summary>'+title+' · '+lines.length+' 处</summary>'+
        lines.map(([id,item])=>'<button class="field-entry" data-field-slot="'+key+'" data-field-open="'+id+'"><span>'+e(byId.get(id).name)+
        '<small>'+e(item.note)+'</small></span>'+statusText[item.status]+icon('next')+'</button>').join('')+'</details>':'';
    }).join('');
    return (notes?section('按天看选择')+notes:'')+(list.length?section('探索收藏')+grid(list):'');
  }
  function home(day,list,extra) {
    const region=activeRegion(day);
    const meals=list.filter(p=>p.kind);
    const actions='<button class="minor" data-all-tickets>全部预约 '+icon('next')+'</button>';
    const head=section('当天预约',actions);
    const own = locations.filter(p=>decision(p.id,day)==='go');
    const options = locations.filter(p=>decision(p.id,day)==='maybe');
    const ideas=isEvening(day)?['tokyo-tower','azabudai-hills']:priorities[shortDate(day.id)]||[];
    const picked=ideas.map(id=>byId.get(id)).filter(p=>p&&!decision(p.id,day)&&!reason(p,day));
    const suggestions=[...options,...picked].slice(0,Math.max(3,options.length));
    const highlight=own.length?section('已决定去')+grid(own):'';
    const note=day.id===splitDate && region==='kobe'?'<p class="transfer-note">四人一起吃午餐，之后大海和 Tony 前往东京。</p>':'';
    const flights=Flights.summary(day);
    const reserved=meals.length||extra ? head+tickets(list,extra) :
      '<div class="open-day"><span>'+icon('ticket')+'当天暂无餐厅预约</span>'+actions+'</div>';
    return '<div class="journal">'+
      '<section class="journal-tickets">'+
      (meals.length||extra ? reserved+flights : flights+reserved)+note+Stays.summary(day)+highlight+'</section>'+
      Nearby.html(day,true)+
      '<section class="journal-options">'+
      (suggestions.length?section('当天灵感','<button class="minor" data-page="explore">更多选择 '+icon('next')+'</button>')+grid(suggestions):'')+
      (['osaka','kobe'].includes(region)?'<button class="action field-venue" data-compare>'+icon('compass')+'比较五处寺院和神社</button>':'')+'</section></div>';
  }
  function allTickets() {
    sheetContent('<h2 id="detail-title">全程预约</h2><p>按日期查看。可在本机导入私人预约码和时间。</p>'+
      '<button class="action field-venue" data-lodging>'+icon('calendar')+'全程住宿 · 3 段</button>'+
      days.map(d=>{
        const items=restaurants.filter(p=>(linkedBooking(p)?.date||dayFor(p).id)===d.id);
        const extra=window.sharedBook?.cards(d.id,'','all',items)||'';
        if(!items.length&&!extra)return '';
        return section(longDate(d.id))+extra+items.map(p=>{
          const info=partyInfo(p);
          return '<button class="field-entry" data-detail="'+p.id+'"><strong>'+e(p.name)+'</strong><span>'+e(info?.time||'已确认')+'</span>'+icon('next')+'</button>';
        }).join('');
      }).join('')+'<button class="action field-venue" data-privacy>'+icon('lock')+(bookings?'我的预约':'导入私人预约')+'</button>');
  }
  document.addEventListener('click',event=>{
    const b=event.target.closest('button'); if(!b)return;
    const a=b.dataset;
    if(a.fieldOpen){
      open(a.fieldOpen);
      if(a.fieldSlot)document.getElementById('field-plan').innerHTML=schedule(byId.get(a.fieldOpen),a.fieldSlot);
    }
    if(a.fieldMap)locate(a.fieldMap);
    if('allTickets' in a)allTickets();
    if('compare' in a)compare();
    if(a.fieldLike) {
      const id=a.fieldLike;
      setFavorite(id,b);
      document.querySelectorAll('[data-field-like="'+id+'"],[data-favorite="'+id+'"]').forEach(btn=>btn.setAttribute('aria-pressed',favorites.has(id)));
      if(page==='collection'&&dialog.open)render();
    }
    if(a.cat) {
      category=category===a.cat?'':a.cat;
      main.querySelectorAll('[data-cat]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.cat===category));
      paint();
    }
    if('fieldAll' in a){useDay(null);render();}
    if(a.outing)storeChoice(a.id,a.outing);
    if(a.noteSave)storeChoice(a.noteSave);

  });
  document.addEventListener('change',event=>{
    const f=event.target;
    if(f.id==='field-slot') {
      const id=f.closest('.field-detail').dataset.place;
      document.getElementById('field-plan').innerHTML=schedule(byId.get(id),f.value);
    }
    if(f.id==='field-area'){area=f.value;paint();}
    if(f.id==='field-day'||f.id==='field-city') {
      if(f.id==='field-day'){
        const [date,part]=f.value.split('_');
        filterDay=date;
        if(part)period=part;
        explore.region='all';
      }
      else {explore.region=f.value;filterDay='all';}
      area='';render();
    }
  });
  return {places,localPins,booked,chosen,open,card,home,explorePage,paint,shelf,useDay,useMap,setMapContext,locate,tickets};
})();
