// Reused by the day sheet and the map page. Search points, including GPS,
// live only in this tab and are never stored in the shared trip.
window.Nearby = (() => {
  'use strict';

  const cities = {osaka: '大阪', kobe: '神户', himeji: '姬路', tokyo: '东京'};
  const areaLandmarks = {osaka: 'ebisubashi', kobe: 'meriken', himeji: 'castle'};
  const types = ['限定', '寺社', '高空', '逛店', '茶咖', '餐饮', '公园', '观光', '名单'];
  const labels = {限定: '跨年限定', 寺社: '神社寺院', 高空: '高空观景', 逛店: '特色店铺',
    茶咖: '咖啡茶点', 餐饮: '餐厅小吃', 公园: '公园散步', 观光: '观光地标', 名单: '导入名单'};
  let state;

  function escape(value) {
    return String(value ?? '').replace(/[&<>"']/g, character =>
      ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[character]));
  }

  function kilometres(a, b) {
    const rad = Math.PI / 180;
    const lat = (a[0] - b[0]) * rad;
    const lng = (a[1] - b[1]) * rad;
    const h = Math.sin(lat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(lng / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(Math.min(1, h)));
  }

  function showDistance(km) {
    if (km < .05) return '不足 50 米';
    if (km < 1) return Math.round(km * 100) * 10 + ' 米';
    return km.toFixed(1) + ' 公里';
  }

  function context(day) {
    const selectedRegion = typeof mapRegion === 'string' ? mapRegion :
      document.getElementById('map-region')?.value || 'all';
    const region = day ? (typeof activeRegion === 'function' ? activeRegion(day) : day.region) : selectedRegion;
    const date = day ? day.id.split('-').slice(1).map(Number).join('/') : '';
    const booked = new Set(Field.booked(day));
    const chosen = new Set(Field.chosen(day));
    const hasCoords = p => Array.isArray(p.coords) && p.coords.length === 2 && p.coords.every(Number.isFinite);
    // Hotels are map anchors, separate from the guide’s recommendations,
    // saved places and ticket counts.
    const stays = (window.Stays?.pins(day, region) || []).filter(hasCoords);
    const records = [...Field.places(), ...Field.localPins()].filter(p => !p.stay && hasCoords(p));
    for(const p of records)p.saved=p.cat==='名单'||favorites.has(p.id);
    const byId = new Map([...records, ...stays].map(place => [place.id, place]));
    const defaultCity = cities[region];
    const allowedCities = new Set(defaultCity ? [defaultCity] : records.map(p => p.city));
    // A day trip can end with dinner in another city.
    if (day) {
      if(day.id==='2027-01-02')allowedCities.add('大阪');
      for (const id of [...booked, ...chosen]) {
        if (byId.has(id)) allowedCities.add(byId.get(id).city);
      }
    }
    const scope = records.filter(p => allowedCities.has(p.city) && (booked.has(p.id) || p.saved || !date ||
      (!p.closed?.includes(date) && (!p.days?.length || p.days.includes(date)))));
    const priority = p => booked.has(p.id) ? 0 : chosen.has(p.id) ? 1 : p.saved ? 2 : p.cat === '限定' ? 3 : 4;
    scope.sort((a,b) => priority(a) - priority(b));
    return {region, date, booked, chosen, stays, byId, defaultCity, scope, endpoints: [...stays, ...scope]};
  }

  function newState(key) {
    return {
      key, mode: 'all', category: '', minutes: 0, radius: 2, extra: 1,
      origin: null, destination: '', picking: false, locating: false,
      feedback: '', focusId: '', expanded: false, request: 0
    };
  }

  function defaults(model) {
    const {scope, defaultCity, booked, chosen, region, endpoints, stays} = model;
    const inCity = scope.filter(p => !defaultCity || p.city === defaultCity);
    const primary = inCity.find(p => booked.has(p.id) || chosen.has(p.id));
    const hotel = stays.find(p => p.city === defaultCity);
    if (state.origin && !state.origin.id.startsWith('@')) {
      state.origin = endpoints.find(p => p.id === state.origin.id);
    }
    state.origin ??= primary || hotel || inCity.find(p => p.id === areaLandmarks[region]) || inCity[0] || endpoints[0];
    if (!endpoints.some(p => p.id === state.destination)) state.destination = '';
    if (!state.destination || state.destination === state.origin?.id) {
      state.destination = scope.find(p => p.id !== state.origin?.id && booked.has(p.id))?.id ||
        scope.find(p => p.id !== state.origin?.id && chosen.has(p.id))?.id || '';
    }
  }

  function matching(model) {
    const {byId, scope, booked, chosen} = model;
    const origin = state.mode === 'all' ? null : state.origin;
    const destination = state.mode === 'route' ? byId.get(state.destination) : null;
    const direct = origin && destination ? kilometres(origin.coords, destination.coords) : 0;
    const results = [];
    for (const place of scope) {
      if (origin?.id === place.id || destination?.id === place.id) continue;
      if ([origin,destination].some(p=>p && kilometres(p.coords,place.coords)<0.01)) continue;
      place.saved=place.cat==='名单'||favorites.has(place.id);
      if (state.category==='saved' ? !place.saved : state.category === 'chosen' ? !chosen.has(place.id) :
        state.category === 'booked' ? !booked.has(place.id) :
          state.category && place.cat !== state.category) continue;
      if (state.minutes && !(place.minutes > 0 && place.minutes <= state.minutes)) continue;
      let score = 0;
      const hints = [];
      if (origin) {
        const distance = kilometres(origin.coords, place.coords);
        if (destination) {
          score = Math.max(0, distance + kilometres(place.coords, destination.coords) - direct);
          if (score > state.extra) continue;
          hints.push('直线多绕' + showDistance(score));
        } else {
          score = distance;
          if (distance > state.radius) continue;
          hints.push('直线' + showDistance(score));
        }
      }
      if (booked.has(place.id)) hints.push('有预约');
      else if (chosen.has(place.id)) hints.push('已选');
      if (place.minutes && !booked.has(place.id)) hints.push('约 ' + place.minutes + ' 分钟');
      results.push({place, score, hint: hints.join(' · ')});
    }
    if (origin) results.sort((a,b) => a.score - b.score);
    return {origin, destination, results};
  }

  function selectControl(key, label, options, current) {
    return '<select class="near-select" aria-label="' + label + '" data-near-filter="' + key + '">' +
      options.map(([id, name]) => '<option value="' + escape(id) + '"' +
        (id === current ? ' selected' : '') + '>' + escape(name) + '</option>').join('') + '</select>';
  }

  function points(model, origin) {
    const list = model.endpoints.map(p => {
      const prefix = p.stay ? '住宿 · ' : model.booked.has(p.id) ? '预约 · ' : model.chosen.has(p.id) ? '已选 · ' : '';
      return [p.id, prefix + (p.short || p.name)];
    });
    const starts = [...list];
    if (origin && !starts.some(([id]) => id === origin.id)) starts.unshift([origin.id, origin.name]);
    const ends = [['', '选择下一站'], ...list.filter(([id]) => id !== origin?.id)];
    return '<div class="near-points"><label><span>从</span>' +
      selectControl('origin', '出发地点', starts, origin?.id) + '</label>' +
      '<button type="button" data-near="pick" aria-pressed="' + state.picking + '">' +
      (state.picking ? '取消选点' : '地图选点') + '</button>' +
      (state.mode === 'route' ? '<label class="near-to"><span>去</span>' +
        selectControl('destination', '下一站', ends, state.destination) + '</label>' : '') +
      '</div>';
  }

  function filters(model, destination) {
    const categoryOptions = [['', '全部类别'], ['saved', '已收藏'], ['booked', '已预约'], ['chosen', '已选地点'],
      ...types.filter(cat => model.scope.some(p => p.cat === cat)).map(cat => [cat, labels[cat]])];
    const durationOptions = [[0, '不限时长'], [30, '停留 ≤ 30 分'], [60, '停留 ≤ 60 分'], [90, '停留 ≤ 90 分']];
    const radius = destination ? 'extra' : 'radius';
    const distances = [.5, 1, 2, 5, 20, 100].map(value => [value,
      (destination ? '绕行' : '半径') + ' ≤ ' + (value < 1 ? '500 m' : value + ' km')]);
    return '<div class="near-filters">' +
      selectControl('category', '地点类别', categoryOptions, state.category) +
      selectControl('minutes', '地点停留时长', durationOptions, state.minutes) +
      (state.mode !== 'all' ? selectControl(radius, destination ? '直线绕行距离' : '起点半径', distances, state[radius]) : '') +
      '</div>';
  }

  function routeNotes(origin, destination) {
    if (!origin) return '';
    if (state.mode === 'route' && !destination) return '<p class="near-note">选下一站后可比较沿途地点。现在显示起点附近。</p>';
    if (!destination) return '<p class="near-note">按直线距离排序。停留时间另计，不含交通和排队。</p>';
    const destinationParam = encodeURIComponent(destination.coords.join(','));
    // Keep the phone's location out of the URL; Maps can use its own location permission.
    const start = origin.id === '@gps' ? '' : '&amp;origin=' + encodeURIComponent(origin.coords.join(','));
    return '<p class="near-note">绕行按两段直线与直达的差值估算，实际交通请查 ' +
      '<a href="https://www.google.com/maps/dir/?api=1&amp;destination=' + destinationParam + start +
      '" target="_blank" rel="noopener noreferrer">Google Maps ↗</a></p>';
  }

  function cards(results) {
    if(state.compact && state.mode==='all' && !state.category && !state.minutes)return '';
    const limit = state.compact ? 3 : 6;
    const shown = state.expanded ? results : results.slice(0, limit);
    if (!state.model.scope.length && state.model.stays.length) {
      return '<p class="near-empty">本区暂无推荐地点。点酒店图标可查看地址和导航。</p>';
    }
    if (!state.model.scope.length)return '<p class="near-empty">本区暂无推荐地点，可在收藏页导入带坐标的清单。</p>';
    if (!results.length) return '<p class="near-empty">暂无相符地点。<button type="button" data-near="reset">查看全区</button></p>';
    const toggle = results.length > limit ? '<button type="button" class="near-more" data-near="more" aria-expanded="' +
      state.expanded + '">' + (state.expanded ? '收起' : '查看全部 ' + results.length + ' 个地点') + '</button>' : '';
    return '<div class="nearby-cards">' + shown.map(({place, hint}) => Field.card(place, hint)).join('') + '</div>' + toggle;
  }

  function body() {
    const model = state.model;
    const {origin, destination, results} = state.view = matching(model);
    const modes = [['all', '看全区'], ['near', '附近'], ['route', '顺路']];
    const modeButtons = modes.map(([id, label]) => '<button type="button" data-near="' + id +
      '" aria-pressed="' + (state.mode === id) + '">' + label + '</button>').join('');
    return '<div class="near-top"><h2>'+(state.compact?'附近与沿途':'探索地图')+'</h2><div class="near-tools">' +
      '<button type="button" data-near="gps"' + (state.locating ? ' disabled' : '') + '>' +
      icon('compass') + (state.locating ? '定位中…' : '我的位置') + '</button>' +
      '<button type="button" data-near="reset">还原</button></div></div>' +
      '<div class="near-modes" role="group" aria-label="地图浏览方式">' + modeButtons + '</div>' +
      (state.mode === 'all' ? '' : points(model, origin)) +
      (state.picking ? '<p class="near-notice" role="status">轻点地图，设为出发点。</p>' : '') +
      (state.feedback ? '<p class="near-notice" role="status">' + escape(state.feedback) + '</p>' : '') +
      '<div class="near-map"><div id="street-map" role="region" aria-label="互动街道地图"></div>' +
      '<p id="map-fallback" role="status" hidden></p></div>' +
      '<div class="near-key"><span class="near-reserved">已预约</span><span class="near-saved">已收藏</span><span class="near-picked">已选</span>' +
      (model.stays.length ? '<span class="near-stay">住宿</span>' : '') +
      '<span>可选</span>' + (origin ? '<span class="near-start">起点</span>' : '') +
      '<small aria-live="polite">' + results.length + ' 个地点</small></div>' +
      filters(model, destination) + routeNotes(origin, destination) +
      '<div class="near-results">' + cards(results) + '</div>';
  }

  function html(day, compact = false) {
    const model = context(day);
    const key = [model.date, model.region].join('-');
    if (state?.key !== key) state = newState(key);
    Object.assign(state, {model, compact, picking: false, locating: false, focusId: '', feedback: ''});
    state.request++;
    defaults(model);

    return '<section id="nearby-panel" class="' + (compact ? 'near-compact' : 'near-full') +
      '" aria-label="附近与沿途">' + body() + '</section>';
  }

  function refresh() {
    const panel = document.getElementById('nearby-panel');
    if (!panel) return;
    TripMap.destroy();
    panel.innerHTML = body();
    mount();
  }

  function setOrigin(place) {
    state.origin = place;
    if (state.mode === 'all') state.mode = 'near';
    state.picking = false;
    state.focusId = '';
    state.feedback = '';
    state.expanded = false;
    defaults(state.model);
    refresh();
  }

  function locate(panel) {
    if (!navigator.geolocation || !window.isSecureContext) {
      state.feedback = '此浏览器无法定位，可在地图上选点。';
      if (state.mode === 'all') state.mode = 'near';
      return refresh();
    }
    const before = state;
    const ticket = ++state.request;
    const active = () => panel.isConnected && state === before && ticket === state.request;
    const button = panel.querySelector('[data-near="gps"]');
    state.locating = true;
    button.disabled = true;
    button.textContent = '定位中…';
    const unavailable = message => {
      if (!active()) return;
      state.locating = false;
      state.feedback = message;
      window.TripSound?.feedback('notice');
      if (state.mode === 'all') state.mode = 'near';
      refresh();
    };
    navigator.geolocation.getCurrentPosition(position => {
      if (!active()) return;
      const coords = [position.coords.latitude, position.coords.longitude];
      if (!state.model.endpoints.some(place => kilometres(coords, place.coords) < 100)) {
        unavailable('当前位置离本区较远，请在地图上选点。');
        return;
      }
      state.locating = false;
      window.TripSound?.feedback('pin');
      setOrigin({id: '@gps', name: '我的位置', coords});
    }, () => unavailable('暂时无法取得位置，请在地图上选点。'),
    {maximumAge: 60000, timeout: 9000, enableHighAccuracy: false});
  }

  function clearTransient() {
    state.request++;
    state.locating = false;
    state.feedback = '';
    state.focusId = '';
    state.expanded = false;
  }

  function handleClick(event) {
    const button = event.target.closest('[data-near]');
    if (!button) return;
    const action = button.dataset.near;
    const panel = event.currentTarget;
    if (action === 'more') {
      state.expanded = !state.expanded;
      panel.querySelector('.near-results').innerHTML = cards(state.view.results);
      if (!state.expanded) panel.querySelector('.near-key').scrollIntoView({block: 'start'});
      return;
    }
    clearTransient();
    if (action === 'gps') return locate(panel);
    if (action === 'pick') {
      state.picking = !state.picking;
    } else {
      state.picking = false;
      if (action === 'reset') {
        const {key, model, compact} = state;
        state = {...newState(key), model, compact};
        defaults(model);
      } else {
        state.mode = action;
      }
    }
    refresh();
  }

  function handleChange(event) {
    const control = event.target;
    const key = control.dataset.nearFilter;
    if (!key) return;
    clearTransient();
    state.picking = false;
    if (key === 'origin') return setOrigin(state.model.byId.get(control.value));
    state[key] = ['minutes', 'radius', 'extra'].includes(key) ? Number(control.value) : control.value;
    refresh();
  }

  function mount() {
    const panel = document.getElementById('nearby-panel');
    if (!panel || !state?.view) return;
    panel.onclick = handleClick;
    panel.onchange = handleChange;
    const {origin, destination, results} = state.view;
    const {booked, chosen, byId, stays, endpoints} = state.model;
    const shown = new Map(results.map(({place}) => [place.id, place]));
    // A filtered list can omit its landmarks. Retain the route endpoints
    // and any explicitly focused point without counting them as new ideas.
    for (const id of [destination?.id, state.focusId]) {
      if (byId.has(id)) shown.set(id, byId.get(id));
    }
    const display = [...shown.values()];
    for (const hotel of stays) shown.set(hotel.id, hotel);
    const places = state.picking ? endpoints : [...shown.values()];
    // On a transfer day start close to the day's city. Both cities' pins remain
    // on the map, reachable via zoom or directly from the other city's cards.
    let group;
    if (!state.picking) {
      if (origin) group = [origin, ...display];
      else if (state.category || state.minutes) {
        // Keep the local hotel in view without zooming out to the whole trip.
        const cities = new Set(display.map(p => p.city));
        group = display.length ? [...display, ...stays.filter(p => cities.has(p.city))] : endpoints;
      }
      else if (state.model.defaultCity) group = places.filter(p=>p.city===state.model.defaultCity);
    }
    TripMap.mount({
      places, region:state.model.region, booked: [...booked], chosen: [...chosen],
      origin: state.picking ? null : origin, target: destination,
      route: !!destination && !state.picking, focusId: state.focusId, group,
      onPick: id => byId.get(id)?.stay ? window.Stays.open(id) : Field.open(id),
      onOrigin: state.picking ? (coords, place) => setOrigin(place || {id: '@pin', name: '地图选点', coords}) : null
    });
  }

  function focus(id) {
    if (!state?.model.byId.has(id) || !document.getElementById('nearby-panel')) return false;
    clearTransient();
    state.picking = false;
    state.focusId = id;
    if(!TripMap.focus(id))refresh();
    document.getElementById('street-map').scrollIntoView({block: 'center'});
    return true;
  }

  // Opening a hotel from a different day must also change the search origin.
  function around(id) {
    const place = state?.model.byId.get(id);
    if (!place) return;
    clearTransient();
    Object.assign(state, {mode: 'near', category: '', minutes: 0, radius: 2});
    setOrigin(place);
  }

  function syncSaved(){
    if(!state)return;
    if (state.category==='saved')refresh();
  }
  return {html,mount,focus,around,syncSaved};
})();
