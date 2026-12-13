// Cloud data is separate from the private JSON import. Joining only happens by explicit invitation.
globalThis.sharedBook = (() => {
  const host='https://kansai-table-journey.shl065.chatgpt.site';
  const api=host+'/api/book';
  const storage='shared-book-v1';
  const valid=key=>typeof key==='string'&&/^[a-f0-9]{64}$/.test(key);
  const e=escapeHtml;
  const regions=[...cityOptions.slice(1),['other','其他']];
  const regionLabel=id=>regions.find(([v])=>v===id)?.[1]||'其他';
  let key=readLocal(storage,'');
  if(!valid(key)) key='';
  let orders=[],serial=0,error='',pendingKey='',sending=false,objectUrl='',localSource=null;
  function createRoomKey(){
    return [...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,'0')).join('');
  }
  function setKey(next){
    ++serial;
    key=next; orders=[]; error='';
    if(!writeLocal(storage,key)) showToast('请复制邀请链接，浏览器未能记住预约簿');
  }
  const ensureKey=()=>{if(!key)setKey(createRoomKey());return key;};
  const invite=()=>location.origin+location.pathname+'#join='+key;
  const ref=()=>key?'同行簿 '+key.slice(-4).toUpperCase():'共享预约';
  const button=(label,cmd,id='',style='action',symbol='')=>'<button type="button" class="'+style+'" data-book="'+cmd+'" data-id="'+e(id)+'">'+(symbol?icon(symbol):'')+label+'</button>';
  function release(){
    if(objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl='';
  }
  async function request(action,params={},token=key){
    if(!valid(token)) throw Error('请从同行邀请链接进入');
    const form=new FormData();
    form.append('action',action); form.append('key',token);
    for(const [k,v] of Object.entries(params)) if(v!=null) form.append(k,v);
    const ctrl=new AbortController();
    const timer=setTimeout(()=>ctrl.abort(),45000);
    let res;
    try{
      res=await fetch(api,{method:'POST',body:form,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:ctrl.signal});
      if(res.ok && action==='pdf' && res.headers.get('Content-Type')?.includes('application/pdf')) return await res.blob();
      if(!res.headers.get('Content-Type')?.includes('application/json')) throw Error('响应异常');
      const data=await res.json();
      if(!res.ok) throw Object.assign(Error(data.error||'操作失败'),{reported:true});
      return data;
    }catch(err){
      if(err.reported) throw err;
      throw Error('暂时无法连接预约簿，请检查网络，稍后刷新。');
    }finally{clearTimeout(timer)}
  }
  const ordered=()=>[...orders].sort((a,b)=>(a.date+(a.time||'99')).localeCompare(b.date+(b.time||'99')));
  // Prefer the explicit link. Older manual reservations have no place ID.
  function forPlace(r){
    const linked=orders.find(b=>b.placeId===r.id);
    if(linked)return linked;
    const normalize=value=>value.normalize('NFKC').replace(/\s/g,'').toLowerCase();
    const candidates=orders.filter(b=>!b.placeId && b.date===dayFor(r).id && b.region===r.region && normalize(b.name)===normalize(r.name));
    return candidates.length===1?candidates[0]:undefined;
  }
  const placeFor=item=>restaurants.find(r=>forPlace(r)?.id===item.id);
  function mapFor(item){
    return safeOrderUrl(item.map)||'https://www.google.com/maps/search/?api=1&query='+
      encodeURIComponent([item.name,item.address,regionLabel(item.region),'日本'].filter(Boolean).join(' '));
  }
  function summary(item,r,inDetail=true){
    const {id,date,time,party,code,hasPdf}=item;
    const order=safeOrderUrl(item.order);
    const link=order ? outLink(order,'查看预约单','ticket') : '';
    const pdf=hasPdf ? button('确认单 PDF','pdf',id,'action','ticket') : '';
    const fallback=r && !item.map && !item.address ? placeUrl(r) : mapFor(item);
    return '<div class="booking-data"><span><small>预约时间</small><strong>'+e(shortDate(date)+' '+(time||'待补充'))+
      '</strong></span><span><small>人数</small><strong>'+(party?e(party)+' 人':'待补充')+
      '</strong></span><span><small>预约码</small>'+(code?
        '<button class="booking-copy" data-book="copy" data-id="'+id+'" aria-label="复制预约码 '+e(code)+'"><strong>'+e(code)+'</strong>'+icon('copy')+'</button>':
        '<strong>待补充</strong>')+'</span></div>'+
      '<div class="booking-actions">'+(item.address||item.map||item.name!=='预约确认单'?outLink(fallback,'Google Maps','map','primary'):'')+
      (pdf||link||(inDetail?'':button('编辑预约','edit',id,'action','edit')))+'</div>'+
      (pdf&&link?'<div class="booking-more">'+link+'</div>':'');
  }
  function card(item){
    const {id,name,date,region,time,party,code,address,hasPdf,note}=item;
    const map=mapFor(item);
    const order=safeOrderUrl(item.order);
    const meta=[shortDate(date), time||'时间待补', regionLabel(region),party?party+' 人':''].filter(Boolean).join(' · ');
    return '<article class="stop-card shared-entry" data-deck><div class="shared-top"><span>'+e(meta)+'</span>'+
      button('编辑','edit',id,'minor')+'</div><h3>'+button(e(name)+icon('next'),'details',id,'stop-title')+'</h3>'+
      (address?'<p>'+e(address)+'</p>':'')+(note?'<p>'+e(note)+'</p>':'')+
      (code?'<div class="shared-code">订单号 '+button(e(code),'copy',id,'minor', 'copy')+'</div>':'')+
      '<div class="shared-actions">'+(hasPdf?button('确认单 PDF','pdf',id,'action primary','ticket'):'')+
      (address||item.map||name!=='预约确认单'?outLink(map,'Google Maps','map'):'')+(order?outLink(order,'预约链接','external'):'')+'</div></article>';
  }
  function cards(date,slot='',region='all',places=[]){
    const onMap=new Set(places.filter(p=>p.kind).map(p=>forPlace(p)?.id));
    const filtered=ordered().filter(b=>!onMap.has(b.id)&&(date==='all'||b.date===date)&&(!slot||b.period===slot)&&(region==='all'||b.region===region));
    return filtered.length?'<section class="day-shared"><h2>'+e(ref())+' · '+filtered.length+' 笔</h2>'+filtered.map(card).join('')+'</section>':'';
  }
  function details(item,saved=''){
    const r=placeFor(item);
    if(r)return showDetail(r.id,false,saved);
    const slot=item.period==='evening'?' · 晚上':item.period==='lunch'?' · 午餐':'';
    sheetContent(title(item.name)+'<p>'+e(regionLabel(item.region))+' · '+longDate(item.date)+slot+' · 日本时间</p>'+
      (saved?'<p role="status" class="saved-line">'+icon('check')+e(saved)+'</p>':'')+
      '<section class="reservation-panel"><div class="reservation-heading"><h3>同行簿</h3>'+
      button('编辑预约','edit',item.id,'action edit-booking','edit')+'</div>'+summary(item)+'</section>'+
      '<dl class="venue-info"><div><dt>地址</dt><dd>'+e(item.address||'未填写')+'</dd></div>'+
      '<div><dt>备注</dt><dd>'+e(item.note||'未填写')+'</dd></div>'+
      (item.code?'<div><dt>订单号</dt><dd>'+e(item.code)+'</dd></div>':'')+'</dl>'+
      '<div class="venue-footer">'+plainBack()+button('邀请同行','invite','','book-back')+'</div>');
  }
  const title=t=>'<h2 id="detail-title" class="book-title">'+e(t)+'</h2>';
  const plainBack=()=>button('返回预约簿','open','','book-back');
  const status=()=>'<p class="book-status" role="status">'+e(error)+'</p>';
  function overview(){
    const initial=!key;
    const intro=initial?'上传邮件 PDF，或手动填写预约。保存后复制邀请链接，同行的人就能一起查看和添加。':
      '持邀请链接的人可查看、添加、编辑和移除共享记录。请只发给同行的人。';
    sheetContent(title(initial?'预约簿':ref())+'<p>'+intro+'</p>'+
      '<div class="shared-actions book-actions">'+button('添加预约','add','','action primary','ticket')+
      button('邀请同行','invite','','action','people')+(initial?'':button('刷新','refresh'))+'</div>'+
      '<div class="book-list">'+status()+(orders.length?ordered().map(card).join(''):initial?'':'<p>还没有共享预约。</p>')+'</div>'+
      '<div class="local-tools"><strong>本机预约</strong><p>原有预约只保存在本机。选择「共享此单」并保存后，才会上传到同行簿。</p>'+
      button(bookings?'我的预约 · '+bookings.size+' 笔':'导入预约文件','private','','action','lock')+
      (key?button('退出同行簿','leave','','book-back'):'')+'</div>');
  }
  function redraw(){
    if(page==='map'||page==='itinerary'){
      const old=document.getElementById('calendar')?.scrollLeft||0;
      render();
      const calendar=document.getElementById('calendar');
      if(calendar) calendar.scrollLeft=old;
    }
  }
  async function sync(manual=false){
    if(!key||sending) return;
    const run=++serial;
    if(manual && detailContent.querySelector('.book-status')) detailContent.querySelector('.book-status').textContent='正在同步…';
    try{
      const result=await request('list');
      if(run!==serial)return;
      const changed=JSON.stringify(orders)!==JSON.stringify(result.items);
      orders=result.items;error='';
      if(changed)redraw();
    }catch(err){if(run!==serial)return;error=err.message;}
    const list=detailContent.querySelector('.book-list');
    if(dialog.open && list) list.innerHTML=status()+(orders.length?ordered().map(card).join(''):'<p>还没有共享预约。</p>');
    else if(error && manual) showToast(error);
  }
  function invitePage(){
    ensureKey();
    sheetContent(title('邀请同行')+'<p>把同一个链接发给大海、Sylvia、Tony 和军儿。持链接者都能读写此簿的预约和 PDF，请勿公开转发。</p>'+
      '<label class="share-url">邀请链接 · '+e(ref())+'<input class="field" id="invite-url" readonly value="'+e(invite())+'"></label>'+
      '<div class="shared-actions">'+button('复制邀请链接','inviteCopy','','action primary','copy')+
      (navigator.share?button('分享','native'):'')+'</div>'+plainBack());
  }
  function watchInvitation(){
    const match=/^#join=([a-f0-9]{64})$/.exec(location.hash);
    if(!match) return false;
    pendingKey=match[1];
    history.replaceState(null,'',location.pathname+location.search);
    if(key===pendingKey){pendingKey='';overview();void sync(true);return true;}
    sheetContent(title('加入同行簿 '+pendingKey.slice(-4).toUpperCase())+
      '<p>可共同查看和编辑预约与附件，本机的私人预约不会上传。此浏览器会记住当前同行簿。</p>'+
      (key?'<p>加入后会切换当前预约簿。请先保存原来的邀请链接，方便以后返回。</p>':'')+
      '<div class="shared-actions">'+button('确认加入','join','','action primary','people')+(key?button('复制原邀请','inviteCopy'):'')+'</div>'+status());
    return true;
  }
  function input(label,name,val='',props=''){
    return '<label>'+label+'<input class="field" name="'+name+'" value="'+e(val)+'" '+props+'></label>';
  }
  function privateEditor(id){
    const row=bookings?.get(id),r=placesById.get(id);
    if(!row||!r)return;
    sheetContent(title('编辑本机预约')+'<p>'+e(r.name)+' · '+longDate(row.date)+' · 日本时间</p>'+
      '<form id="local-edit" data-place="'+id+'" class="collection-form book-form">'+
      '<div class="pair">'+input('预约时间','time',row.time,'type="time" required')+
      input('人数','party',row.party,'type="number" min="1" max="99" required inputmode="numeric"')+'</div>'+
      input('订单号 / 预约码','code',row.code,'maxlength="24" pattern="[a-zA-Z0-9\\-]+" autocomplete="off" required')+
      input('预约平台链接','order',row.custom||row.order,'type="url" maxlength="4095" inputmode="url"')+
      '<p>'+(remembered?'仅在此浏览器保存。':'仅本次浏览有效。')+'原始文件和餐厅的实际预约保持不变。</p>'+
      '<p role="alert" class="form-error"></p><button type="submit" class="action primary">保存到本机</button></form>'+
      '<button class="book-back" data-detail="'+id+'" data-private-only>返回详情</button>');
  }
  function savePrivate(form){
    const id=form.dataset.place,old=bookings?.get(id);
    if(!old)return;
    const fields=new FormData(form);
    const url=fields.get('order').trim(),code=fields.get('code').trim();
    const time=fields.get('time'),party=Number(fields.get('party'));
    const msg=form.querySelector('.form-error');
    if(!/^[a-zA-Z0-9-]{1,24}$/.test(code)){msg.textContent='预约码限 24 位字母、数字或连字符。';return;}
    if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)||!Number.isInteger(party)||party<1||party>99){msg.textContent='请检查时间和人数。';return;}
    if(url&&!safeOrderUrl(url)){msg.textContent='请填写有效的 HTTPS 链接。';return;}
    const edited=old.edited||old.time!==time||old.party!==party||old.code!==code;
    bookings.set(id,{...old,time,party,code,edited,custom:url===old.order?'':safeOrderUrl(url)});
    if(remembered&&!saveBookings()){bookings.set(id,old);msg.textContent='未能保存，请检查设备存储空间。';return;}
    redraw();
    showDetail(id,true,remembered?'已保存到本机':'已更新，仅本次浏览有效');
  }
  function fromPlace(id){
    const r=restaurants.find(p=>p.id===id);
    if(!r)return;
    const existing=forPlace(r);
    editor(existing || {placeId:r.id,name:r.name,date:dayFor(r).id,region:r.region,address:r.address,map:placeUrl(r)});
  }
  function editor(item,local){
    localSource=local||null;
    const date=item?.date||selectedDay;
    const day=days.find(d=>d.id===date)||currentDay();
    const slot=item?.period||period;
    const city=item?.region||activeRegion(day);
    const has=item?.hasPdf||!!local?.confirmation;
    const placeId=item?.placeId || (item?.id && placeFor(item)?.id) || '';
    const formTitle=item?.id?'编辑预约':local?'共享本机预约':placeId?'填写预约':'添加预约';
    const back=local ? '<button class="book-back" data-detail="'+placeId+'" data-private-only>返回详情</button>' :
      item?.id ? button('返回详情','details',item.id,'book-back') :
      placeId ? '<button class="book-back" data-detail="'+placeId+'">返回详情</button>' : plainBack();
    const options=days.map(d=>[d.id,shortDate(d.id)+' · '+d.city]);
    const id=item?.id||crypto.randomUUID();
    sheetContent(title(formTitle)+'<p>按日本时间填写。这里只更新行程记录，实际改订请联系餐厅。</p>'+
      '<form id="shared-form" class="collection-form book-form" data-entry="'+id+'" data-place="'+placeId+'" data-version="'+(item?.version||0)+'">'+
      input('餐厅或地点','name',item?.name,'maxlength="100" placeholder="例如  东京站附近的餐厅"')+
      '<div class="pair"><label>日期<select class="field" name="date">'+selectOptions(options,date)+'</select></label>'+
      '<label>城市<select class="field" name="region">'+selectOptions(regions,city)+'</select></label></div>'+
      '<label class="pick-period" '+(date===splitDate?'':'hidden')+'>1 月 4 日时段<select class="field" name="period">'+selectOptions([['lunch','午餐前后 · 四人'],['evening','晚上 · 两人']],slot)+'</select></label>'+
      '<div class="pair">'+input('预约时间','time',item?.time,'type="time"')+
      input('人数','party',item?.party||'','type="number" min="1" max="99" inputmode="numeric" placeholder="'+Object.keys(linesFor(day)).length+'"')+'</div>'+
      input('订单号 / 预约码','code',item?.code,'maxlength="90" autocomplete="off" autocapitalize="off" placeholder="选填"')+
      input('Google Maps 链接','map',item?.map,'type="url" inputmode="url" maxlength="2500" placeholder="https://maps.app.goo.gl/…"')+
      input('文字地址','address',item?.address,'maxlength="250" placeholder="也可以用地址打开 Google Maps"')+
      input('预约平台链接','order',item?.order,'type="url" inputmode="url" maxlength="2500" placeholder="https://…"')+
      input('备注','note',item?.note,'maxlength="300" placeholder="套餐、注意事项等"')+
      '<label class="pdf-box">'+(has?'替换邮件 PDF':'上传邮件 PDF')+'（可选，最大 5 MB）<input name="pdf" type="file" accept="application/pdf,.pdf"></label>'+
      (has?'<label class="pdf-clear"><input name="clearPdf" type="checkbox">'+(local?'不共享原有 PDF':'移除原有 PDF')+'</label>':'')+
      '<p>'+e(key?ref():'保存后将创建同行簿')+' · 上传的信息和附件对持邀请链接的所有人可见。请先检查 PDF 中的个人信息。</p>'+
      '<p role="alert" class="form-error"></p><button class="action primary" type="submit">保存到同行簿</button>'+
      (item?.id?button('移除这笔共享预约','askRemove',id,'book-back danger'):'')+'</form>'+back);
  }
  function localEditor(id){
    const b=bookings?.get(id),r=placesById.get(id);
    if(!b||!r)return;
    editor({placeId:r.id,date:b.date,name:r.name,region:r.region,time:b.time,party:b.party,code:b.code,address:r.address,
      map:placeUrl(r),order:b.custom||b.order,note:b.confirmation?.course},b);
  }
  function defaultRegion(form){
    const d=days.find(x=>x.id===form.elements.date.value);
    form.querySelector('.pick-period').hidden=d.id!==splitDate;
    if(!form.dataset.place)form.elements.region.value=d.id===splitDate&&form.elements.period.value==='evening'?'tokyo':d.region;
    form.elements.party.placeholder=d.id===splitDate?(form.elements.period.value==='evening'?'2':'4'):String(Object.keys(linesFor(d)).length);
  }
  async function submit(form){
    if(sending) return;
    const values=new FormData(form);
    const message=form.querySelector('.form-error');
    const action=form.querySelector('[type="submit"]');
    const file=form.elements.pdf.files[0],drop=values.has('clearPdf');
    const row=Object.fromEntries(['date','region','period','time','name','party','code','address','map','order','note'].map(k=>[k,values.get(k).trim()]));
    const version=Number(form.dataset.version),id=form.dataset.entry;
    const previous=orders.find(b=>b.id===id);
    if(form.dataset.place){
      row.placeId=form.dataset.place;
      const place=placesById.get(row.placeId);
      if(!row.name){message.textContent='请填写餐厅名称。';return;}
      // Rebuild the default search when the destination changes, preserving custom links.
      if(row.map===placeUrl(place)&&(row.address!==place.address||row.name!==place.name))row.map='';
    }
    if(!row.name&&!file&&(drop||(!previous?.hasPdf&&!localSource?.confirmation))){message.textContent='请填写地点名称，或选择一个 PDF。';return;}
    if(file?.size>5*1024*1024){message.textContent='文件超过 5 MB。';return;}
    message.textContent=''; sending=true; action.disabled=true; action.textContent='正在保存…';
    const first=!key;
    const token=ensureKey();
    ++serial;
    try{
      let pdf=file;
      if(!pdf&&!drop&&localSource?.confirmation){
        const raw=atob(localSource.confirmation.pdf);
        pdf=new File([Uint8Array.from(raw,s=>s.charCodeAt(0))],'reservation.pdf',{type:'application/pdf'});
      }
      const {item}=await request('save',{id,version:String(version),item:JSON.stringify(row),pdf,clearPdf:drop?'yes':''},token);
      if(key!==token)return;
      orders=[...orders.filter(b=>b.id!==id),item]; error='';
      if(dialog.open&&form.isConnected){
        if(row.placeId || version>0){
          if(page==='itinerary' && selectedDay!==item.date){
            selectedDay=item.date; speaker='C'; zoomRegion='';
          }
          if(page==='map' && mapDay!=='all'){
            mapDay=selectedDay=item.date;
            zoomRegion=item.region;
          }
          if((page==='itinerary'||page==='map') && item.date===splitDate)period=item.period;
          redraw();
          details(item,'已保存到同行簿');
          return;
        }
        selectedDay=item.date; speaker='C';
        if(item.date===splitDate) period=item.period;
        zoomRegion=activeRegion(currentDay()); mapStyle='guide';
        goTo('itinerary',false);
        if(first) invitePage(); else overview();
      }else redraw();
      showToast('已保存到同行簿');
    }catch(err){message.textContent=err.message;if(!dialog.open) showToast(err.message);}
    finally{sending=false; action.disabled=false;action.textContent='保存到同行簿';}
  }
  async function copy(value){
    try{await navigator.clipboard.writeText(value);showToast('已复制');}
    catch{const field=document.getElementById('invite-url'); if(field){field.select();showToast('请长按复制链接');}else showToast('请长按文字复制');}
  }
  async function act(b){
    const cmd=b.dataset.book,id=b.dataset.id,item=orders.find(d=>d.id===id);
    if(sending){showToast('正在保存，请稍候');return;}
    if(cmd!=='pdf')release();
    try{
      if(cmd==='open'){overview();await sync(true);}
      if(cmd==='refresh')await sync(true);
      if(cmd==='private')showPrivacy();
      if(cmd==='local')localEditor(id);
      if(cmd==='invite')invitePage();
      if(cmd==='inviteCopy')await copy(invite());
      if(cmd==='native')await navigator.share({title:'Kansai Table · 同行预约簿',url:invite()});
      if(cmd==='join'&&valid(pendingKey)){
        const next=pendingKey;
        const result=await request('list',{},next);
        if(pendingKey!==next||!b.isConnected||!dialog.open)return;
        setKey(next);pendingKey='';orders=result.items;redraw();overview();
      }
      if(cmd==='leave')sheetContent(title('退出同行簿？')+'<p>此浏览器将不再显示共享预约。云端记录会保留，需要邀请链接才能重新进入。</p><div class="shared-actions">'+button('复制邀请链接','inviteCopy')+button('退出此簿','exit')+'</div>'+plainBack());
      if(cmd==='exit'){setKey('');redraw();overview();}
      if(cmd==='add')editor();
      if(cmd==='details'&&item)details(item);
      if(cmd==='fromPlace')fromPlace(id);
      if(cmd==='editPrivate')privateEditor(id);
      if(cmd==='edit'&&item)editor(item);
      if(cmd==='copy'&&item)await copy(item.code);
      if(cmd==='askRemove'&&item)sheetContent(title('移除共享记录？')+'<p>'+e(item.name)+' 的记录和附件会从所有同行人的预约簿中移除。餐厅的实际预约保持不变。</p><div class="shared-actions">'+button('返回','edit',id)+button('确认移除','remove',id,'action danger')+'</div>'+status());
      if(cmd==='remove'&&item){
        const token=key; ++serial;
        await request('remove',{id,version:String(item.version)});
        if(token!==key)return;
        orders=orders.filter(d=>d.id!==id);redraw();if(dialog.open && b.isConnected)overview();showToast('已移除共享记录');
      }
      if(cmd==='pdf'&&item){
        const token=key;b.disabled=true;
        const file=await request('pdf',{id});
        if(key!==token||!b.isConnected)return;
        release();objectUrl=URL.createObjectURL(file);
        sheetContent(title(item.name)+'<p>'+e(shortDate(item.date)+' '+item.time)+' · 邮件确认单</p><div class="shared-actions">'+
          outLink(objectUrl,'打开 PDF','ticket','primary')+'<a class="action" download="reservation-'+item.date+'.pdf" href="'+objectUrl+'">下载 PDF</a></div>'+plainBack());
      }
    }catch(err){
      if(err.name==='AbortError')return;
      const p=detailContent.querySelector('.book-status');
      if(p&&dialog.open)p.textContent=err.message;else showToast(err.message);
    }finally{b.disabled=false;}
  }
  document.addEventListener('submit',event=>{
    if(event.target.id==='local-edit'){event.preventDefault();savePrivate(event.target);}
    if(event.target.id==='shared-form'){event.preventDefault();void submit(event.target);}
  });
  document.addEventListener('change',event=>{
    const f=event.target.form;
    if(f?.id==='shared-form'&&['date','period'].includes(event.target.name))defaultRegion(f);
  });
  dialog.addEventListener('close',()=>{release();localSource=null;});
  globalThis.addEventListener('hashchange',watchInvitation);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!dialog.open)void sync()});
  setInterval(()=>{if(!document.hidden&&!dialog.open&&key)void sync()},60000);
  if(!watchInvitation())void sync();
  return {act,cards,forPlace,summary,mapFor};
})();
