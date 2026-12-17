// One illustrated object per venue. List rows, map markers, tickets and the
// interest chooser all use the same cell. Nothing here is a booking or a fee.
window.PaperArt = (() => {
  const sheets = {h:['hotels.webp',2],s:['clear.webp',3],p:['generic.webp',3],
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

