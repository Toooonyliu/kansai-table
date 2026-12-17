// Anchors describe areas of the illustrated panels, not street coordinates.
// The real street map and Google Maps use the original coordinates and addresses.
const districts = {
  miyakojima: {name:'都岛区', point:[79,44]},
  kita: {name:'北区', point:[33,38]},
  chuo: {name:'中央区', point:[53,80]},
  sannomiya: {name:'中央区 · 三宫', point:[61,66]},
  honmachi: {name:'姬路城一带', point:[72,41]},
  shosha: {name:'书写山', point:[24,37]}
};
const areaOf = {
  shibaken:'miyakojima', tables:'chuo', 'tottotto-namba':'chuo', tenmangu:'kita',
  setsugetsuka:'sannomiya', ishida:'sannomiya', castle:'honmachi', engyoji:'shosha'
};
const cityPoints = {osaka:[81,55],kobe:[49,23],himeji:[18,46]};

// These close-ups are details in the artwork, separate from itinerary stops.
const illustrations = {
  tokyo: {name:'东京', sights:[['新宿',19,21],['浅草',73,22],['东京站',49,50],['涩谷',17,78],['东京塔',82,74]]},
  osaka: {name:'大阪', sights:[['梅田',21,17],['中之岛',57,25],['道顿堀',22,79],['大阪城',80,76]]},
  kobe: {name:'神户', sights:[['山间缆车',26,19],['北野异人馆',55,26],['南京町',17,55],['神户港',34,78]]},
  himeji: {name:'姬路', sights:[['书写山圆教寺',16,20],['姬路城',76,20],['城下町',36,69],['日式庭园',81,70]]},
  kansai: {name:'关西', sights:[['姬路',16,33],['神户',48,42],['大阪',81,39],['濑户内海',51,78]]}
};
function artView(region) {
  const {name,sights} = illustrations[region];
  const tabs = ['全图', ...sights.map(s=>s[0])].map((title,i) =>
    '<button data-look-at="'+i+'" aria-pressed="'+(i===0)+'">'+title+'</button>').join('');
  return '<div class="art-view" data-region="'+region+'"><h2 id="detail-title">'+name+'插画地图</h2>' +
    '<div class="art-window"><img src="assets/'+region+'-map.webp" width="768" height="512" alt="'+
      sights.map(s=>s[0]).join('、')+'"></div>' +
    '<div class="art-sights" role="group" aria-label="放大插画中的地标">'+tabs+'</div></div>';
}
function focusArtwork(button) {
  const view = button.closest('.art-view');
  const index = Number(button.dataset.lookAt);
  const sight = illustrations[view.dataset.region].sights[index-1];
  const img = view.querySelector('img');
  // At 2× magnification keep the selected area in view without exposing an edge.
  const shift = value => Math.min(25,Math.max(-25,50-value)) + '%';
  img.style.transform = sight ? 'scale(2) translate('+shift(sight[1])+','+shift(sight[2])+')' : '';
  img.alt = sight ? sight[0] : illustrations[view.dataset.region].sights.map(s=>s[0]).join('、');
  for (const tab of view.querySelectorAll('[data-look-at]')) {
    tab.setAttribute('aria-pressed',String(tab === button));
  }
}
function atlas(places, requestedRegion) {
  const regions = [...new Set(places.map(p=>p.region))];
  const region = !places.length && illustrations[requestedRegion] ? requestedRegion :
    regions.length === 1 ? regions[0] : regions.includes(requestedRegion) ? requestedRegion : 'kansai';
  const overview = region === 'kansai';
  const groups = new Map();
  for (const place of places) {
    if (!overview && place.region !== region) continue;
    const key = overview ? place.region : areaOf[place.id];
    if (!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(place);
  }
  const pins = [...groups].map(([key,group])=>{
    const label = overview ? group[0].city : districts[key].name;
    const [x,y] = overview ? cityPoints[key] : districts[key].point;
    const data = overview ? 'data-zoom-region="'+key+'"' : 'data-area="'+ key +'" data-pin="'+group[0].id+'"';
    const description = overview ? '展开'+label+'地图' : '查看'+label+'的'+group.map(p=>p.name).join('、');
    return '<button class="guide-pin" '+data+' aria-label="'+description+'" style="left:'+x+'%;top:'+y+'%">' +
      icon('map') + '<span class="pin-title">' + label + (group.length > 1 ? '<b>'+group.length+'</b>' : '') +
      (overview ? icon('next') : '') + '</span></button>';
  }).join('');
  const city = illustrations[region].name;
  const label = !places.length ? '点插画看地标' : overview ? '关西 · 点城市展开' : '';
  const back = regions.length > 1 && !overview ? '<button class="map-back" data-zoom-region="">' +
    icon('next')+'全部城市</button>' : '';
  return '<div class="atlas '+region+'" role="region" aria-label="'+city+'插画地图">' +
    '<button class="painted-map" data-art-region="'+region+'" aria-label="放大'+city+'插画地图" aria-haspopup="dialog">' +
      '<img src="assets/'+region+'-map.webp" width="768" height="512" alt="">' + icon('enlarge') + '</button>' +
    pins + '</div>' + (back || label ? '<div class="map-caption">' + (back || label) + '</div>' : '');
}
