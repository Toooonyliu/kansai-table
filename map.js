// Leaflet is loaded asynchronously by the page. Only the most recently
// mounted map may respond to its load event or change the fallback message.
window.TripMap = (() => {
  'use strict';

  const maxZoom = 19;
  const osaka = [34.693, 135.502];
  const tokyo = [35.681, 139.767];
  let current = null;

  const style = document.createElement('style');
  style.textContent = `
    #street-map.leaflet-container {
      --ink-map: #19384c;
      --paper-map: #fffaf0;
      color: var(--ink-map);
      font: inherit;
      background: #f8f2df;
      isolation: isolate;
    }
    #street-map.trip-raster .leaflet-tile-pane {filter: saturate(.8) sepia(.13) contrast(.94)}
    #street-map .trip-stamp {
      --ring: #3a3934;
      display: block;
      background: transparent;
      border: none;
      box-sizing: border-box;
      overflow: visible;
    }
    #street-map .is-booked {--ring: #ba3926}
    #street-map .is-saved {--ring: #245d86}
    #street-map .is-chosen {--ring: #15714d}
    #street-map .is-stay {--ring: #795182}
    #nearby-panel .near-key .near-stay::before {background: #795182; border-color: #795182}
    #street-map .is-stay .trip-tick {border-radius: 6px; height: 19px; min-width: 19px}
    #street-map .is-stay .trip-caption {background: #fff8ff; border: 1px solid #79518266; max-width: 98px}
    #street-map .stay-art {display:block; width:100%; height:100%; max-width:none; object-fit:contain}
    #street-map .stay-leader {
      position:absolute; height:2px; background:var(--ring); box-shadow:0 0 0 1px #fff;
      transform-origin:0 50%; pointer-events:none;
    }
    #street-map .stay-leader::before {
      content:""; position:absolute; top:-2px; left:-3px; border-radius:50%;
      width:6px; height:6px; background:var(--ring); box-shadow:0 0 0 1px #fff;
    }
    #street-map .trip-choices .is-stay small {color: var(--ring)}
    #street-map .trip-stamp-art {width: 100%; height: 100%}
    #street-map .trip-stamp::before {
      content: "";
      position: absolute;
      inset: auto 22% 1px;
      height: 16%;
      background: #53412c46;
      border-radius: 50%;
      filter: blur(1.3px);
    }
    #street-map .trip-art {
      position: relative;
      display: grid;
      width: 100%;
      height: 100%;
      place-items: center;
      filter: drop-shadow(0 .5px 1px #fffdf9) drop-shadow(0 2px 1.5px #49351340);
    }
    #street-map .paper-icon {
      width: 100%;
      height: 100%;
      display: block;
      max-width: none;
      object-fit: contain;
      background-repeat: no-repeat;
    }
    #street-map .paper-icon.bare-pin {display: grid; place-items: center; color: var(--ring)}
    #street-map .paper-icon.bare-pin .icon {width: 75%; height: 75%; fill: #fffaf0}
    #street-map .trip-stamp:is(:focus-visible,:hover) .trip-art {
      transform: translateY(-3px) scale(1.1);
      transform-origin: 50% 100%;
    }
    #street-map .trip-stamp:focus-visible {outline: 2px dotted var(--ring); border-radius: 8px}
    #street-map .trip-caption {
      position: absolute;
      top: calc(100% + 1px);
      left: 50%;
      transform: translateX(-50%);
      font: 700 11px/1.25 "Hiragino Sans","PingFang SC",system-ui,sans-serif;
      padding: 2px 5px;
      border-radius: 5px;
      max-width: 86px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      color: var(--ring);
      background: #fffdf3ee;
      box-shadow: 0 1px 2px #76694c36;
    }
    #street-map .trip-plain-pin {
      display: block;
      width: 18px;
      height: 18px;
      background: #fff;
      border: 2.5px solid var(--ring);
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
    }
    #street-map .trip-count, #street-map .trip-tick {
      display: grid;
      place-items: center;
      position: absolute;
      top: -3px;
      right: -5px;
      box-sizing: border-box;
      min-width: 17px;
      height: 17px;
      padding: 0 3px;
      font: 750 11px/1 system-ui,sans-serif;
      border: 1.5px solid #fffdf5;
      border-radius: 99px;
      color: white;
      background: var(--ring);
      box-shadow: 0 1px 2px #4033234a;
    }
    #street-map .trip-count {
      color: var(--ring);
      background: #fffdf2;
      border: 1px solid var(--ring);
      right: -6px;
      top: -4px;
      min-width: 19px;
      height: 19px;
    }
    #street-map .trip-count + .trip-tick {left: -3px; right: auto; top: -2px}
    #street-map .trip-start {
      box-sizing: border-box;
      background: #147abd;
      border-radius: 50%;
      border: 2px solid #fff;
      box-shadow: 0 0 0 7px #147abd33, 0 0 0 1px #185580;
    }
    #street-map .leaflet-popup-content-wrapper,
    #street-map .leaflet-popup-tip {background: var(--paper-map); color: var(--ink-map)}
    #street-map .leaflet-popup-content-wrapper {border-radius: 14px}
    #street-map .leaflet-popup-content {
      margin: 10px 27px 10px 12px;
      line-height: 1.35;
      font-size: 13px;
      font-weight: 650;
      overflow-wrap: anywhere;
    }
    #street-map .trip-choices {
      max-height: min(145px, 24dvh);
      overflow-y: auto;
      overscroll-behavior: contain;
      touch-action: pan-y;
    }
    #street-map .trip-choices button {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      min-height: 36px;
      color: inherit;
      background: transparent;
      border: 0;
      padding: 5px 0;
      font: inherit;
      text-align: left;
    }
    #street-map .trip-choices button + button {border-top: 1px solid #e5ddd0}
    #street-map .trip-choices .trip-art {width: 39px; height: 39px; flex: none}
    #street-map .trip-choices .trip-name {min-width: 0; flex: 1}
    #street-map .trip-choices small {display: block; font-size: 11px; color: #6a6860; margin-top: 4px; font-weight: 500}
    #street-map .trip-choices .trip-link {
      margin-left: auto;
      color: #a33327;
      white-space: nowrap;
      font-size: 12px;
    }
    #street-map .leaflet-control-zoom,
    #street-map .trip-control {
      border-radius: 10px;
      border: 1px solid #10344c21;
      overflow: hidden;
      box-shadow: 0 1px 4px #10344c25;
    }
    #street-map .leaflet-control-zoom a,
    #street-map .trip-control {
      color: var(--ink-map);
      background: var(--paper-map);
    }
    #street-map .trip-control {font: 650 12px/1.3 system-ui,sans-serif; padding: 5px 8px}
    #street-map button.trip-control {min-height: 38px; min-width: 48px; cursor: pointer}
    #street-map .trip-control[aria-pressed=true] {background: var(--ink-map); color: white}
    #street-map .leaflet-control-attribution {
      font: 10px/1.45 system-ui,sans-serif;
      color: #464842;
      background: #fffdf2ec;
      max-width: calc(100vw - 142px);
      padding: 2px 5px;
      border-radius: 6px 0 0;
    }
    #street-map .leaflet-control-attribution a {color: #214859}
    #street-map.trip-picking {cursor: crosshair}
  `;
  document.head.append(style);

  function validPoint(place) {
    const coords = place?.coords;
    return Array.isArray(coords) && Number.isFinite(coords[0]) && Number.isFinite(coords[1]) &&
      Math.abs(coords[0]) <= 85 && Math.abs(coords[1]) <= 180;
  }

  function fallback(state, message) {
    if (current !== state || !state.notice) return;
    state.notice.textContent = message;
    state.notice.hidden = !message;
  }

  function destroy() {
    if (!current) return;
    const state = current;
    current = null;
    state.detach?.();
    state.observer?.disconnect();
    state.map?.remove();
    state.host.classList.remove('trip-picking', 'trip-raster');
  }

  function mount(options) {
    destroy();
    const host = document.getElementById('street-map');
    if (!host) return;
    const state = {
      host, options, notice: document.getElementById('map-fallback'),
      focusId: options.focusId, booked: new Set(options.booked), chosen: new Set(options.chosen)
    };
    current = state;
    const script = document.getElementById('leaflet');
    function failed() {
      fallback(state, '地图暂时无法加载，可从地点卡打开导航。');
    }
    function ready() {
      if (current !== state || !host.isConnected) return;
      state.detach?.();
      if (!window.L?.map) return failed();
      fallback(state, '');
      draw(state, window.L);
    }
    if (window.L?.map) return ready();
    if (!script) return failed();
    fallback(state, '地图加载中…');
    script.addEventListener('load', ready);
    script.addEventListener('error', failed);
    // Keep the load listener active if a slow connection eventually recovers.
    const timer = setTimeout(failed, 6500);
    state.detach = () => {
      clearTimeout(timer);
      script.removeEventListener('load', ready);
      script.removeEventListener('error', failed);
    };
  }

  function draw(state, L) {
    const {options, host} = state;
    const {target, origin, onOrigin} = options;
    const touch = window.matchMedia('(pointer: coarse)').matches;
    const map = state.map = L.map(host, {
      attributionControl: false, scrollWheelZoom: false, dragging: !touch, maxZoom, minZoom: 3
    });
    L.control.attribution({prefix: false}).addTo(map);
    if (window.PaperStreets) {
      window.PaperStreets.install(map, L, message => fallback(state, message));
    } else {
      // Older cached HTML may load the map code before the custom layer.
      host.classList.add('trip-raster');
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom, referrerPolicy: 'origin',
        attribution: '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a>'
      }).on('tileload', () => fallback(state, ''))
        .on('tileerror', () => fallback(state, '底图加载失败，可从地点卡打开导航。')).addTo(map);
    }

    const places = new Map();
    for (const place of options.places) {
      if (validPoint(place)) places.set(place.id, place);
    }
    if (options.route && validPoint(target)) places.set(target.id, target);
    state.places = places;
    state.layer = L.layerGroup().addTo(map);
    const points = [...places.values()].map(place => place.coords);
    // A phone far from the selected area should not stretch the map over an ocean.
    const showOrigin = validPoint(origin) && (points.length ? points : [osaka, tokyo]).some(
      point => map.distance(origin.coords, point) <= 150000
    );
    const showRoute = options.route && showOrigin && validPoint(target);
    if (showOrigin) {
      L.marker(origin.coords, {
        icon: L.divIcon({className: 'trip-start', iconSize: [15,15]}),
        title: origin.name, keyboard: false, interactive: false, zIndexOffset: -1000
      }).addTo(map);
      points.push(origin.coords);
    }
    if (showRoute) {
      L.polyline([origin.coords, target.coords], {
        color: '#244960', opacity: .86, weight: 3, dashArray: '2 7', interactive: false
      }).addTo(map);
      addControl(map, L, 'bottomright', '方位示意');
    }
    if (touch) {
      // A swipe on the embedded map should initially scroll the page.
      const toggle = addControl(map, L, 'bottomleft', '拖动地图', 'button');
      toggle.type = 'button';
      toggle.setAttribute('aria-pressed', 'false');
      toggle.onclick = () => {
        if (map.dragging.enabled()) map.dragging.disable();
        else map.dragging.enable();
        toggle.textContent = map.dragging.enabled() ? '完成拖动' : '拖动地图';
        toggle.setAttribute('aria-pressed', String(map.dragging.enabled()));
      };
    }
    host.classList.toggle('trip-picking', !!onOrigin);
    if (onOrigin) map.on('click', event => {
      window.TripSound?.feedback('pin');
      onOrigin([event.latlng.lat, event.latlng.lng]);
    });
    const group = (options.group || []).map(item => places.get(item) || item).filter(validPoint);
    const bounds = showRoute ? [origin.coords, target.coords] :
      group.length ? group.map(place => place.coords) : points;
    if (bounds.length) map.fitBounds(bounds, {paddingTopLeft: [39,56], paddingBottomRight: [39,43], maxZoom: 16, animate: false});
    else map.setView(options.city === '东京' || options.region === 'tokyo' ? tokyo : osaka, 12);
    renderStamps(state, L);
    map.on('zoomend', () => renderStamps(state, L));
    if (state.focusId) focus(state.focusId);
    if (window.ResizeObserver) {
      state.observer = new ResizeObserver(() => {
        if (state === current) map.invalidateSize({animate: false});
      });
      state.observer.observe(host);
    }
  }

  function addControl(map, L, position, text, tag = 'div') {
    const control = L.control({position});
    const element = document.createElement(tag);
    element.textContent = text;
    element.className = 'trip-control';
    L.DomEvent.disableClickPropagation(element);
    control.onAdd = () => element;
    control.addTo(map);
    return element;
  }

  function isSaved(state, place) {
    return place.cat === '名单' || (state.saved ? state.saved.has(place.id) : !!place.saved);
  }

  function updateSaved(ids) {
    if (!current) return;
    current.saved = new Set(ids);
    if (current.map) renderStamps(current, window.L);
  }

  function markFor(state, place) {
    if (place.stay) return {theme: 'is-stay', text: '住宿', badge: '宿'};
    if (state.booked.has(place.id)) return {theme: 'is-booked', text: '已预约', badge: '✓'};
    if (state.chosen.has(place.id)) return {theme: 'is-chosen', text: '已选', badge: '★'};
    if (isSaved(state, place)) return {theme: 'is-saved', text: '已收藏', badge: '♥'};
    return {theme: '', text: '可选', badge: ''};
  }

  function artFor(place) {
    const art = document.createElement('span');
    art.className = 'trip-art';
    art.setAttribute('aria-hidden', 'true');
    const sprite = place.stay ? window.Stays?.art?.(place.id) : window.PaperArt?.place(place);
    art.innerHTML = sprite || '<span class="trip-plain-pin"></span>';
    return art;
  }

  function popup(state, places, anchor) {
    const list = document.createElement('div');
    list.className = 'trip-choices';
    for (const place of places) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = markFor(state, place).theme;
      const name = document.createElement('span');
      name.className = 'trip-name';
      name.textContent = place.name;
      const status = document.createElement('small');
      status.textContent = (place.stay && place.address) || [place.area, markFor(state, place).text].filter(Boolean).join(' · ');
      name.append(status);
      const link = document.createElement('span');
      link.className = 'trip-link';
      link.textContent = '详情 ›';
      button.append(artFor(place), name, link);
      button.onclick = () => state.options.onPick(place.id);
      list.append(button);
    }
    state.map.openPopup(list, anchor, {
      offset: [0, -31], autoPanPadding: [14, 15],
      maxWidth: Math.max(120, Math.min(265, state.host.clientWidth - 90))
    });
  }

  function focus(id) {
    const state = current;
    if (!state) return false;
    state.focusId = id;
    if (!state.map) return false;
    const place = state.places.get(id);
    if (!place) return false;
    state.map.setView(place.coords, Math.max(16, state.map.getZoom()), {animate: false});
    popup(state, [place], place.coords);
    return true;
  }

  function canLabel(cluster, clusters, labels, size) {
    const shifts = cluster.members[0].stay && !cluster.labelShift ? [0, 24, -24] : [cluster.labelShift || 0];
    for (const shift of shifts) {
      const point = {x: cluster.point.x + shift, y: cluster.point.y};
      const blocked = clusters.some(other => {
        if (other === cluster) return false;
        const dy = other.point.y - point.y;
        return dy >= 0 && dy < size + 20 && Math.abs(other.point.x - point.x) < 41 + size / 2;
      });
      if (blocked || labels.some(p => Math.abs(p.x - point.x) < 90 && Math.abs(p.y - point.y) < 21)) continue;
      cluster.labelShift = shift;
      labels.push(point);
      return true;
    }
    return false;
  }

  // A hotel must stay tappable even at a citywide zoom. Move only the drawn
  // icon when necessary. A leader marks the real position used for directions.
  function separateHotels(map, clusters, size) {
    const {x: width, y: height} = map.getSize();
    for (const hotel of clusters.filter(c => c.members[0].stay)) {
      const {x, y} = map.latLngToContainerPoint(hotel.members[0].coords);
      // On a day trip the overnight city can be far outside the initial bounds.
      if (x < 0 || x > width || y < 0 || y > height) continue;
      const step = size + 14;
      const right = Math.min(step, width - x - size/2 - 6);
      const left = Math.max(-step, size/2 + 6 - x);
      const up = Math.max(-step, size - y);
      for (const [dx, dy] of [[0,0], [right,0], [left,0], [0,step], [0,up], [right,up], [left,up], [right,step], [left,step]]) {
        if ((dx || dy) && (x+dx < 0 || x+dx > width || y+dy < size || y+dy > height-24)) continue;
        const point = {x:hotel.point.x + dx, y:hotel.point.y + dy};
        if (clusters.some(c => c !== hotel && Math.abs(c.point.x - point.x) < size &&
          Math.abs(c.point.y - point.y) < size)) continue;
        const labelShift = Math.max(48 - x - dx, Math.min(0, width - x - dx - 48));
        Object.assign(hotel, {point, dx, dy, labelShift});
        break;
      }
    }
  }

  function renderStamps(state, L) {
    const {map, layer, booked, chosen, options} = state;
    layer.clearLayers();
    const priority = place => {
      if (options.route && options.target?.id === place.id) return 0;
      if (place.stay) return .5;
      if (booked.has(place.id)) return 1;
      if (chosen.has(place.id)) return 2;
      if (isSaved(state, place)) return 3;
      return 4;
    };
    const stampSize = map.getZoom() >= 15 ? 50 : map.getZoom() >= 13 ? 44 : 38;
    const ordered = [...state.places.values()].sort((a,b) => priority(a) - priority(b));
    const clusters = [];
    // Keep the stamp anchored to a real place, even when it represents a group.
    for (const place of ordered) {
      const point = map.project(place.coords);
      const nearby = !place.stay && clusters.find(cluster =>
        !cluster.members[0].stay && point.distanceTo(cluster.point) < stampSize * .86);
      if (nearby) nearby.members.push(place);
      else clusters.push({point, members: [place]});
    }
    separateHotels(map, clusters, stampSize);
    const labels = [];
    for (const cluster of clusters) {
      const {members, dx = 0, dy = 0} = cluster;
      const first = members[0];
      const {theme, badge, text} = markFor(state, first);
      const stamp = document.createElement('div');
      stamp.className = 'trip-stamp-art';
      const anchor = [stampSize/2 - dx, stampSize - 3 - dy];
      if (dx || dy) {
        const line = document.createElement('span');
        line.className = 'stay-leader';
        const rise = dy + 3 - stampSize/2;
        line.style.cssText = `left:${anchor[0]}px;top:${anchor[1]-1}px;width:${Math.hypot(dx, rise)}px;transform:rotate(${Math.atan2(rise, dx)}rad)`;
        stamp.append(line);
      }
      const illustration = artFor(first);
      stamp.append(illustration);
      if (members.length > 1) {
        const count = document.createElement('span');
        count.className = 'trip-count';
        count.textContent = members.length;
        stamp.append(count);
      }
      if (badge) {
        const flag = document.createElement('span');
        flag.className = 'trip-tick';
        flag.textContent = badge;
        stamp.append(flag);
      }
      if (canLabel(cluster, clusters, labels, stampSize)) {
        const caption = document.createElement('span');
        caption.className = 'trip-caption';
        if (cluster.labelShift) caption.style.marginLeft = cluster.labelShift + 'px';
        caption.textContent = first.short || first.name.split(' · ')[0].replace('Shibaken シバケン','Shibaken').replace('とっとっと 难波千日前店','とっとっと');
        stamp.append(caption);
      }
      const title = members.length === 1 ? first.name : first.name + ' 等 ' + members.length + ' 个地点';
      const marker = L.marker(first.coords, {
        title, riseOnHover: true, zIndexOffset: (4 - priority(first)) * 50,
        icon: L.divIcon({
          className: 'trip-stamp ' + theme, iconSize: [stampSize, stampSize],
          iconAnchor: anchor, html: stamp
        })
      }).addTo(layer);
      marker.getElement().setAttribute('aria-label', title + ' · ' + text);
      marker.on('click', () => {
        window.TripSound?.feedback('pin');
        if (options.onOrigin) return options.onOrigin([...first.coords], first);
        if (first.stay) return options.onPick(first.id);
        if (members.length === 1) return popup(state, members, first.coords);
        // Different activities can have identical coordinates, e.g. a sunrise
        // event and its observatory. Further zoom cannot separate those.
        const bounds = L.latLngBounds(members.map(place => place.coords));
        if (map.getZoom() >= maxZoom || map.distance(bounds.getNorthEast(), bounds.getSouthWest()) < 20) {
          popup(state, members, first.coords);
        } else {
          const zoom = map.getBoundsZoom(bounds, false, [80,92]);
          map.setView(bounds.getCenter(), Math.max(zoom, map.getZoom() + 1), {animate: false});
        }
      });
    }
  }

  return {mount, destroy, focus, updateSaved};
})();
