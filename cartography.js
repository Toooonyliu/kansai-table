// Leaflet handles projection and interaction. Paint only the visible, real
// OpenMapTiles geometry; labels use the device's Japanese fonts.
window.PaperStreets = (() => {
  'use strict';

  const size = 512;
  const osm = '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a>';
  const attribution = '<a href="https://openfreemap.org/" target="_blank" rel="noopener noreferrer">OpenFreeMap</a> ' +
    '<a href="https://www.openmaptiles.org/" target="_blank" rel="noopener noreferrer">© OpenMapTiles</a> · ' + osm;
  const palette = {
    ground: '#f8f2df', city: '#f0e8ce', water: '#71c7e2', margin: '#56b1ce',
    building: '#e0d7c6', park: '#92d5ae', forest: '#6fc39b', lawn: '#bde3a3'
  };
  const land = new Map([
    ['residential', palette.city], ['commercial', '#f6e4ce'], ['retail', '#f9dfc6'],
    ['industrial', '#eee4d2'], ['railway', '#e8dcc6'], ['school', '#f6e5cd'],
    ['hospital', '#f5d6c7'], ['cemetery', '#c0d5ae'], ['playground', palette.lawn],
    ['grass', palette.lawn], ['wood', palette.forest], ['garden', palette.park],
    ['park', palette.park], ['village_green', palette.lawn], ['recreation_ground', palette.park],
    ['stadium', '#d0e4b7'], ['pitch', '#a8d4b8'], ['sand', '#f4d59e'], ['wetland', '#bbd9c1']
  ]);
  const lineStyles = [
    {kind: 'foot', from: 15, colour: '#fffaf0', width: 1.1, dash: [2, 3]},
    {kind: 'minor', from: 12, colour: '#fffdf4', width: 1.7},
    {kind: 'avenue', from: 9, colour: '#fffdf4', width: 3.1, edge: '#e1d3bf'},
    {kind: 'major', from: 5, colour: '#fff9eb', width: 4.2, edge: '#d1b794'},
    {kind: 'express', from: 3, colour: '#ffdda1', width: 4.6, edge: '#eab982'},
    {kind: 'train', from: 10, colour: '#b9b0a1', width: 1.6},
    {kind: 'train', from: 12, colour: '#fff9e6', width: .8, dash: [5, 5]}
  ];
  const roadKinds = new Map([
    ['motorway', 'express'], ['trunk', 'major'], ['primary', 'major'],
    ['secondary', 'avenue'], ['tertiary', 'avenue'], ['minor', 'minor'],
    ['service', 'minor'], ['street', 'minor'], ['track', 'foot'], ['path', 'foot'],
    ['pedestrian', 'foot'], ['rail', 'train'], ['transit', 'train']
  ]);
  let resources;

  function provider() {
    // TileJSON resolves the currently published planet; its URL is versioned
    // by the provider and changes when they update the dataset.
    resources ??= fetch('https://tiles.openfreemap.org/planet', {credentials:'omit'})
      .then(response => response.json()).then(meta => {
      if (!window.decodeStreets) throw Error('Vector decoder unavailable');
      const template = meta.tiles[0];
      if (new URL(template).origin !== 'https://tiles.openfreemap.org') throw Error('Unexpected vector source');
      return {template, maxZoom: meta.maxzoom, decode: window.decodeStreets};
    }).catch(error => {
      resources = null;
      throw error;
    });
    return resources;
  }

  function pathFor(context, lines, close) {
    context.beginPath();
    for (const points of lines) {
      if (!points.length) continue;
      context.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) context.lineTo(points[i][0], points[i][1]);
      if (close) context.closePath();
    }
  }

  // Pick a readable, visible part of a named road or canal, avoiding text cut
  // in half at a tile edge. Keep characters upright whichever way the way runs.
  function labelAnchor(lines) {
    let largest = 0;
    let best;
    for (const line of lines) {
      if (line.length === 1) return {x: line[0][0], y: line[0][1], angle: 0};
      for (let i = 1; i < line.length; i++) {
        const [ax, ay] = line[i-1];
        const [bx, by] = line[i];
        const length = Math.hypot(bx - ax, by - ay);
        const x = (ax + bx) / 2;
        const y = (ay + by) / 2;
        if (length <= largest || x < 10 || x > size-10 || y < 10 || y > size-10) continue;
        largest = length;
        best = {x, y, angle: Math.atan2(by - ay, bx - ax)};
        if (best.angle > Math.PI/2) best.angle -= Math.PI;
        if (best.angle < -Math.PI/2) best.angle += Math.PI;
      }
    }
    return best;
  }

  function labels(context, items) {
    const occupied = [];
    const drawn = new Set();
    items.sort((a, b) => a.priority - b.priority);
    context.lineJoin = 'round';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    for (const {text, x, y, angle, scale, colour, priority} of items) {
      if (drawn.has(text)) continue;
      context.font = (priority < 2 ? '650 ' : '500 ') + scale + 'px "Hiragino Sans","PingFang SC",system-ui,sans-serif';
      const width = context.measureText(text).width + 19;
      const height = scale + 15;
      const cos = Math.abs(Math.cos(angle)), sin = Math.abs(Math.sin(angle));
      const w = (width * cos + height * sin) / 2;
      const h = (height * cos + width * sin) / 2;
      if (x < w || y < h || x + w > size || y + h > size) continue;
      if (occupied.some(box => Math.abs(box.x-x) < box.w+w && Math.abs(box.y-y) < box.h+h)) continue;
      occupied.push({x, y, w, h});
      drawn.add(text);
      context.save();
      context.translate(x, y);
      context.rotate(angle);
      context.strokeStyle = '#fffdf2e8';
      context.lineWidth = 3;
      context.strokeText(text, 0, 0);
      context.fillStyle = colour;
      context.fillText(text, 0, 0);
      context.restore();
    }
  }

  function paint(canvas, layers, coords, factor) {
    const zoom = coords.z;
    const context = canvas.getContext('2d');
    context.scale(canvas.width / size, canvas.height / size);
    context.fillStyle = palette.ground;
    context.fillRect(0, 0, size, size);
    context.lineJoin = context.lineCap = 'round';
    const texts = [];
    const roads = new Map();
    const left = (coords.x % factor) * size;
    const top = (coords.y % factor) * size;
    const scale = Math.min(5, Math.pow(1.42, zoom - 14));

    // At walking zooms several screen tiles may show parts of one source tile.
    // Keep line widths and type measured in CSS pixels while overzooming.
    function each(layerKey, visit) {
      const layer = layers[layerKey];
      if (!layer) return;
      const ratio = factor * size / layer.extent;
      for (let i = 0; i < layer.length; i++) {
        const feature = layer.feature(i);
        if (factor > 1) {
          const [x0, y0, x1, y1] = feature.bbox();
          if (x1 * ratio < left-12 || y1 * ratio < top-12 ||
              x0 * ratio > left+size+12 || y0 * ratio > top+size+12) continue;
        }
        const geometry = () => feature.loadGeometry().map(line =>
          line.map(p => [p.x * ratio - left, p.y * ratio - top]));
        visit(feature.properties, geometry, feature.type);
      }
    }

    function polygons(layer, colour) {
      each(layer, (props, geometry, type) => {
        if (type !== 3) return;
        const fill = colour(props);
        if (!fill) return;
        pathFor(context, geometry(), true);
        if (layer === 'water') {
          context.strokeStyle = palette.margin;
          context.lineWidth = 1.8;
          context.stroke();
        }
        context.fillStyle = fill;
        context.fill('evenodd');
        if (layer==='water') {
          // Water glints are clipped to the real river or harbour geometry.
          context.save();
          context.clip('evenodd');
          context.strokeStyle='rgba(255,255,255,.55)';
          context.lineWidth=1.2;
          context.beginPath();
          for(let y=11;y<size;y+=29)for(let x=(y*11)%69;x<size;x+=81) {
            context.moveTo(x,y);context.lineTo(x+6,y);
            context.moveTo(x+12,y+4);context.lineTo(x+15,y+4);
          }
          context.stroke();
          context.restore();
        }
      });
    }
    polygons('landuse', p => land.get(p.class));
    polygons('landcover', p => land.get(p.class));
    polygons('park', () => palette.park);
    if (zoom >= 15) polygons('building', () => palette.building);
    polygons('water', () => palette.water);
    each('waterway', (p, geometry) => {
      if (p.brunnel === 'tunnel') return;
      pathFor(context, geometry(), false);
      context.lineWidth = Math.max(.8, (p.class === 'river' ? 4 : 1.6) * scale);
      context.strokeStyle = palette.water;
      context.stroke();
    });
    each('transportation', (p, geometry, type) => {
      const kind = roadKinds.get(p.class);
      if (!kind || type !== 2 || p.brunnel === 'tunnel' || p.subclass === 'subway') return;
      if (!roads.has(kind)) roads.set(kind, []);
      roads.get(kind).push(...geometry());
    });
    for (const style of lineStyles) {
      if (zoom < style.from || !roads.has(style.kind)) continue;
      const width = Math.max(.65, style.width * (style.kind === 'train' ? Math.min(1.5,scale) : scale));
      pathFor(context, roads.get(style.kind), false);
      if (style.edge) {
        context.lineWidth = width + (zoom > 12 ? 1.6 : .9);
        context.strokeStyle = style.edge;
        context.stroke();
      }
      context.setLineDash(style.dash || []);
      context.lineWidth = width;
      context.strokeStyle = style.colour;
      context.stroke();
      context.setLineDash([]);
    }

    function name(p, geometry, priority, scale, colour) {
      const text = p['name:ja'] || p.name;
      if (!text || text.length > 24) return;
      if (zoom<17 && /(?:丁目|出口|入口|ジャンクション|出入口)$/.test(text))return;
      if (priority===2 && zoom<15 && !/[区市町]$/.test(text))return;
      const anchor = labelAnchor(geometry());
      if (anchor) texts.push({...anchor, text, priority, scale, colour});
    }
    each('place', (p, geometry) => {
      if (['country', 'state', 'city', 'town'].includes(p.class)) name(p, geometry, 0, 13, '#536568');
      else if (zoom >= 11) name(p, geometry, 2, 11, '#71766a');
    });
    each('poi', (p, geometry) => {
      if (zoom>=13 && (p.subclass === 'station' || p.class === 'railway')) name(p, geometry, 1, 11, '#32637e');
      else if (zoom >= 16 && ['park', 'museum', 'place_of_worship'].includes(p.class)) {
        name(p, geometry, 4, 11, '#416d59');
      }
    });
    each('water_name', (p, geometry) => name(p, geometry, 3, 11, '#257680'));
    if (zoom >= 13) each('transportation_name', (p, geometry) => {
      if (zoom >= 16 || ['motorway', 'trunk', 'primary', 'secondary'].includes(p.class)) {
        name(p, geometry, 4, 11, '#796949');
      }
    });
    labels(context, texts);
  }

  function install(map, L, notice) {
    let active = true;
    const controller = new AbortController();
    const tiles = new Map();
    let vector;
    let fallback;

    // If an ESM import, TileJSON, or a vector request fails, switch the layer
    // as a whole. Never leave two mismatched sets of roads under the pins.
    function streets() {
      if (!active || fallback) return;
      controller.abort();
      clearTimeout(deadline);
      vector?.remove();
      map.getContainer().classList.add('trip-raster');
      fallback = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19, referrerPolicy: 'origin', attribution: osm
      }).on('tileload', () => notice(''))
        .on('tileerror', () => notice('部分底图加载失败，可从下方地点卡打开导航。'))
        .addTo(map);
    }

    const deadline = setTimeout(streets, 6800);
    map.once('unload', () => {
      active = false;
      controller.abort();
      clearTimeout(deadline);
      tiles.clear();
    });
    provider().then(source => {
      if (!active || fallback) return;
      const InkLayer = L.GridLayer.extend({
        createTile(coords, done) {
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = size * Math.min(2, window.devicePixelRatio || 1);
          const z = Math.min(source.maxZoom, coords.z - 1);
          const factor = 2 ** (coords.z - 1 - z);
          const url = L.Util.template(source.template, {z, x: Math.floor(coords.x / factor), y: Math.floor(coords.y / factor)});
          if (!tiles.has(url)) {
            const tile = fetch(url, {signal: controller.signal, credentials: 'omit'})
              .then(response => {
                if (!response.ok) throw Error('Map service unavailable');
                return response.arrayBuffer();
              }).then(source.decode);
            if (tiles.size > 15) tiles.delete(tiles.keys().next().value);
            tiles.set(url, tile);
          }
          tiles.get(url).then(layers => {
            if (!active || fallback || !canvas.isConnected) return;
            paint(canvas, layers, coords, factor);
            clearTimeout(deadline);
            done(null, canvas);
          }).catch(streets);
          return canvas;
        }
      });
      vector = new InkLayer({
        tileSize: size, minZoom: 3, maxZoom: 19, attribution, keepBuffer: 1,
        updateWhenIdle: true, updateWhenZooming: false
      }).addTo(map);
    }).catch(streets);
  }
  return {install};
})();
