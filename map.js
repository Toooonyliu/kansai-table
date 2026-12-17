// Leaflet is loaded asynchronously by the page. Only the most recently
// mounted map may respond to its load event or change the fallback message.
window.TripMap = (() => {
  'use strict';

  const stampSize = 42;
  const maxZoom = 19;
  const osaka = [34.693, 135.502];
  const categoryArt = {寺社: 0, 高空: 1, 逛店: 2, 茶咖: 3, 餐饮: 4, 公园: 5, 限定: 6};
  let current = null;

  const style = document.createElement('style');
  style.textContent = `
    #street-map.leaflet-container {
      --ink-map: #19384c;
      --paper-map: #fffaf0;
      color: var(--ink-map);
      font: inherit;
      background: #eceae0;
      isolation: isolate;
    }
    #street-map .leaflet-tile-pane {filter: saturate(.72) contrast(.94)}
    #street-map .trip-stamp {
      --ring: var(--ink-map);
      display: grid;
      place-items: center;
      padding: 2px;
      border: 2.5px solid var(--ring);
      box-sizing: border-box;
      background: var(--paper-map);
      border-radius: 50%;
      box-shadow: 0 2px 5px #192d4140, 0 0 0 1.5px #fffefa;
    }
    #street-map .trip-stamp.is-booked {--ring: #b93224}
    #street-map .trip-stamp.is-chosen {--ring: #216143}
    #street-map .trip-art {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      background-image: url("stickers.jpg");
      background-size: 400% 400%;
      background-repeat: no-repeat;
    }
    #street-map .trip-count, #street-map .trip-tick {
      display: grid;
      place-items: center;
      position: absolute;
      top: -7px;
      right: -7px;
      box-sizing: border-box;
      min-width: 20px;
      height: 20px;
      padding: 0 3px;
      font: 750 11px/1 system-ui,sans-serif;
      border: 1.5px solid var(--paper-map);
      border-radius: 99px;
      color: white;
      background: var(--ring);
    }
    #street-map .trip-count + .trip-tick {left: -6px; right: auto; top: auto; bottom: -6px}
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
    #street-map .trip-choices button span {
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
    #street-map .leaflet-control-attribution {font-size: 10px}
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
    state.host.classList.remove('trip-picking');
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
    let hasTile = false;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom, referrerPolicy: 'origin',
      attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>'
    }).on('tileload', () => {
      if (!hasTile) fallback(state, '');
      hasTile = true;
    }).on('tileerror', () => {
      if (!hasTile) fallback(state, '底图加载失败，仍可查看地点卡。');
    }).addTo(map);

    const places = new Map();
    for (const place of options.places) {
      if (validPoint(place)) places.set(place.id, place);
    }
    if (options.route && validPoint(target)) places.set(target.id, target);
    state.places = places;
    state.layer = L.layerGroup().addTo(map);
    const points = [...places.values()].map(place => place.coords);
    // A phone outside Kansai should not stretch a city view over an ocean.
    const showOrigin = validPoint(origin) && (points.length ? points : [osaka]).some(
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
    if (onOrigin) map.on('click', event => onOrigin([event.latlng.lat, event.latlng.lng]));
    const group = (options.group || []).map(item => places.get(item) || item).filter(validPoint);
    const bounds = showRoute ? [origin.coords, target.coords] :
      group.length ? group.map(place => place.coords) : points;
    if (bounds.length) map.fitBounds(bounds, {padding: [38,44], maxZoom: 16, animate: false});
    else map.setView(osaka, 12);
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

  function popup(state, places, anchor) {
    const list = document.createElement('div');
    list.className = 'trip-choices';
    for (const place of places) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = place.name;
      const link = document.createElement('span');
      link.textContent = '详情 ›';
      button.append(link);
      button.onclick = () => state.options.onPick(place.id);
      list.append(button);
    }
    state.map.openPopup(list, anchor, {
      offset: [0, -18], autoPanPadding: [14, 15],
      maxWidth: Math.max(120, Math.min(255, state.host.clientWidth - 90))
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

  function renderStamps(state, L) {
    const {map, layer, booked, chosen, options} = state;
    layer.clearLayers();
    const priority = place => {
      if (options.route && options.target?.id === place.id) return 0;
      if (booked.has(place.id)) return 1;
      if (chosen.has(place.id)) return 2;
      return 3;
    };
    const ordered = [...state.places.values()].sort((a,b) => priority(a) - priority(b));
    const clusters = [];
    // Keep the stamp anchored to a real place, even when it represents a group.
    for (const place of ordered) {
      const point = map.project(place.coords);
      const nearby = clusters.find(cluster => point.distanceTo(cluster.point) < stampSize + 5);
      if (nearby) nearby.members.push(place);
      else clusters.push({point, members: [place]});
    }
    for (const {members} of clusters) {
      const first = members[0];
      const reserved = members.some(place => booked.has(place.id));
      const picked = members.some(place => chosen.has(place.id));
      const theme = reserved ? 'is-booked' : picked ? 'is-chosen' : '';
      const art = Number.isInteger(first.art) && first.art >= 0 && first.art < 12 ?
        first.art : categoryArt[first.cat] ?? 0;
      const position = (art % 4 * 100 / 3) + '% ' + (Math.floor(art / 4) * 100 / 3) + '%';
      const number = members.length > 1 ? '<span class="trip-count">' + members.length + '</span>' : '';
      const tick = reserved ? '<span class="trip-tick">✓</span>' : '';
      const title = members.length === 1 ? first.name : first.name + ' 等 ' + members.length + ' 个地点';
      const marker = L.marker(first.coords, {
        title, riseOnHover: true,
        icon: L.divIcon({
          className: 'trip-stamp ' + theme, iconSize: [stampSize, stampSize],
          html: '<span class="trip-art" style="background-position:' + position + '"></span>' + number + tick
        })
      }).addTo(layer);
      marker.getElement().setAttribute('aria-label', title);
      marker.on('click', () => {
        if (options.onOrigin) return options.onOrigin([...first.coords]);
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

  return {mount, destroy, focus};
})();
