// Large documents are stored only after opt-in. Keep the older small JSON
// records readable; one IndexedDB transaction replaces the entire snapshot.
const OrderStore=(()=>{
  const marker={trip:'kansai-2026',indexed:true};
  function transaction(mode,action){
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open('kansai-guide-documents',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('orders');
      request.onerror=()=>reject(request.error);
      request.onsuccess=()=>{
        const db=request.result;
        try{
          const tx=db.transaction('orders',mode);
          const query=action(tx.objectStore('orders'));
          tx.oncomplete=()=>{db.close();resolve(query.result)};
          tx.onabort=()=>{db.close();reject(tx.error)};
        }catch(err){db.close();reject(err)}
      };
    });
  }
  const remove=()=>transaction('readwrite',store=>store.delete(bookingKey));
  async function write(snapshot){
    const old=readLocal(bookingKey,null);
    const heavy=snapshot.hotelDocument || snapshot.bookings.some(row=>row.confirmation?.pdf);
    if(old?.indexed || (heavy && typeof indexedDB!=='undefined')){
      try{
        await transaction('readwrite',store=>store.put(snapshot,bookingKey));
        if(old?.indexed || writeLocal(bookingKey,marker))return true;
        await remove();
      }catch{
        if(old?.indexed)return false;
      }
    }
    return writeLocal(bookingKey,snapshot);
  }
  async function clear(){
    if(readLocal(bookingKey,null)?.indexed){
      try{await remove()}catch{return false}
    }
    return writeLocal(bookingKey,null);
  }
  return {write,clear,read:()=>transaction('readonly',store=>store.get(bookingKey))};
})();

// A hotel confirmation is an attachment, not permission to replace any stay.
let hotelDocument=null;
function parseHotelDocument(value){
  if(value==null)return null;
  const order=safeOrderUrl(value.order);
  if(!order || !['click.eg.expedia.com','www.expedia.com'].includes(new URL(order).hostname) ||
     value.provider!=='Expedia' || typeof value.name!=='string' || !value.name.trim() ||
     value.name.length>140 || !days.some(d=>d.id===value.checkIn) ||
     !days.some(d=>d.id===value.checkOut) || value.checkIn>=value.checkOut || !value.pdf)throw Error('hotel');
  const {pdf}=parseConfirmation({pdf:value.pdf});
  return {provider:'Expedia',name:value.name,checkIn:value.checkIn,checkOut:value.checkOut,order,pdf};
}
function orderSnapshot(list=bookings,hotel=hotelDocument){
  return {trip:'kansai-2026',bookings:[...list.values()],...(hotel?{hotelDocument:hotel}:{})};
}
function hotelAttachment(day){
  const doc=hotelDocument;
  if(!doc || (day && doc.checkIn!==day.id))return '';
  return '<button type="button" class="stay-card stay-top hotel-file" data-hotel-document>'+
    icon('ticket')+'<span class="stay-words"><strong>Expedia 酒店确认单</strong><small>'+
    escapeHtml(doc.name)+'</small><small>'+shortDate(doc.checkIn)+' – '+shortDate(doc.checkOut)+
    ' · 独立订单，未替换住宿</small></span>'+icon('next')+'</button>';
}
function downloadReceipt(doc,date){
  return '<a class="action" download="confirmation-'+date+'.pdf" href="'+receiptUrl(doc)+'">'+icon('ticket')+'下载 PDF</a>';
}
function showHotelDocument(){
  const doc=hotelDocument;
  if(!doc)return;
  sheetContent('<h2 id="detail-title" class="book-title">Expedia 酒店确认单</h2><h3>'+escapeHtml(doc.name)+'</h3>'+
    '<dl class="venue-info"><div><dt>入住</dt><dd>'+longDate(doc.checkIn)+'</dd></div><div><dt>退房</dt><dd>'+
    longDate(doc.checkOut)+'</dd></div></dl><p>这份确认单与现有住宿日期重叠。请在 Expedia 核对订单当前状态。</p>'+
    '<div class="sheet-actions">'+outLink(receiptUrl(doc),'确认单 PDF','ticket','primary')+
    outLink(doc.order,'Expedia 订单详情','external')+'</div><div class="booking-more">'+downloadReceipt(doc,doc.checkIn)+'</div>'+
    '<button type="button" class="book-back" data-privacy>我的预约</button>');
}
function receiptActions(b,inDetail){
  const pdf=b.confirmation?.pdf;
  const app=b.order && new URL(b.order).hostname==='tabelog-tourists.onelink.me';
  const label=app?'Tabelog App 详情':'预约平台详情';
  const original=b.order?outLink(b.order,label,'external'):'';
  const custom=b.custom?outLink(b.custom,'个人订单链接','external'):'';
  const pdfLink=pdf?outLink(receiptUrl(b.confirmation),'确认单 PDF','ticket'):'';
  const more=(pdf || custom?original:'')+(pdf?custom:'')+
    (inDetail && pdf?downloadReceipt(b.confirmation,b.date+'-'+b.time.replace(':','')):'')+
    (b.email?outLink(b.email,'确认邮件','mail'):'')+
    '<button class="minor" data-change-link="'+b.id+'">编辑链接</button>';
  return {main:pdfLink||custom||original,more:'<div class="booking-more">'+more+'</div>'};
}
document.addEventListener('click',event=>{
  if(event.target.closest('button[data-hotel-document]'))showHotelDocument();
});
