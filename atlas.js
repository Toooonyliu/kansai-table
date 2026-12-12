// Anchors describe areas of the illustrated panels, not street coordinates.
// The real street map and Google Maps use the original coordinates and addresses.
const districts = {
  miyakojima: {name:'都岛区', point:[70,37]},
  kita: {name:'北区', point:[33,49]},
  chuo: {name:'中央区', point:[50,79]},
  sannomiya: {name:'中央区 · 三宫', point:[54,56]},
  honmachi: {name:'姬路城一带', point:[60,71]},
  shosha: {name:'书写山', point:[39,36]}
};
const areaOf = {
  shibaken:'miyakojima', tables:'chuo', tenmangu:'kita',
  setsugetsuka:'sannomiya', ishida:'sannomiya', castle:'honmachi', engyoji:'shosha'
};
const cityPoints = {osaka:[80,52],kobe:[49,61],himeji:[19,39]};
const mapPanels = {osaka:0, kobe:1, himeji:2, kansai:3};
function atlas(places, requestedRegion) {
  const regions = [...new Set(places.map(p=>p.region))];
  const region = regions.length === 1 ? regions[0] : regions.includes(requestedRegion) ? requestedRegion : 'kansai';
  const overview = region === 'kansai';
  const panel = mapPanels[region];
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
  const city = overview ? '关西' : places.find(p=>p.region===region).city;
  const label = overview ? '关西 · 点城市展开' : city + ' · 区域示意';
  const back = regions.length > 1 && !overview ? '<button class="map-back" data-zoom-region="">' +
    icon('next')+'全部城市</button>' : '';
  return '<div class="atlas '+region+'" role="region" aria-label="'+city+'插画地图">' +
    '<div aria-hidden="true" class="painted-map" style="background-position:'+(panel%2*100)+'% '+Math.floor(panel/2)*100+'%"></div>' +
    pins + '</div><div class="map-caption">' + (back || label) + '</div>';
}
