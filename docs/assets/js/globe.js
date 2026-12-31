/* ==========================================================================
   Hao Li — Academic CV
   Travel globe: a dotted orthographic globe on <canvas>, no library.
   Pins come from the lists next to it, which stay the no-JS, screen-reader
   and print fallback: one pin per place (li.trip-place data-key / data-lat /
   data-lon, holding one visit link or several in .trip-list__visits; each
   visit is an a[data-start] with data-when / data-teaser / data-cover) and
   one house pin per home (a.home-card, in section 02 Homes, anywhere on the
   page; data-hometown marks the hometown). Trips whose place is a home key are
   attached to the home. Hovering a pin or a list item sends 'travel:hover'
   ({key}) on document; 'travel:focus' ({key}) turns the globe to that pin
   (used by the timeline, assets/js/timeline.js).
   Land dots (tools/build_globe.py): assets/data/globe-land.json is loaded at
   once; globe-land-mid.json and globe-land-fine.json only when zoomed in;
   globe-land-local.json and globe-land-street.json (detail around the pins
   only) when zoomed in further, and drawn only where they cover the view.
   Pins closer than CLUSTER_PX on screen merge into a numbered cluster;
   clicking it zooms in until they separate. Pins still together at full
   zoom (the same city) fan out on a small ring, with lines to their points.
   ========================================================================== */
(function () {
  'use strict';

  var globe = document.querySelector('.globe');
  var canvas = globe && globe.querySelector('canvas');
  if (!canvas || !canvas.getContext) return;

  var travel = globe.closest('.travel') || globe.parentNode;
  var stage = globe.querySelector('.globe__stage');
  var ctx = canvas.getContext('2d');
  var root = document.documentElement;
  var zh = (root.lang || '').toLowerCase().indexOf('zh') === 0;
  var TEXT = zh
    ? { read: '阅读故事', more: '了解更多', close: '关闭', zoomIn: '放大', zoomOut: '缩小', reset: '查看全球',
        home: '生活', hometown: '故乡', homeKey: '生活过的地方', tripKey: '旅行', tripsHere: '去这里的旅行',
        places: function (n) { return n + ' 个地方'; },
        visits: function (n) { return '去过 ' + n + ' 次'; } }
    : { read: 'Read the story', more: 'Read more', close: 'Close', zoomIn: 'Zoom in', zoomOut: 'Zoom out', reset: 'Whole globe',
        home: 'Home', hometown: 'Hometown', homeKey: 'Home', tripKey: 'Trip', tripsHere: 'Visits',
        places: function (n) { return n + ' places'; },
        visits: function (n) { return n + ' visits'; } };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RAD = Math.PI / 180;
  var MAX_ZOOM = 100;                       // about 100–150 km across: nearby towns split
  var CLUSTER_PX = 28;                      // pins nearer than this on screen merge

  /* ------------------------------------------------------------- state */
  var view = { lon: 0, lat: 22, zoom: 1 };  // the point at the centre of the disc
  var size = 0, dpr = 1;
  var colors = {};
  var drag = null, velocity = 0, pinch = null, lastTap = null;
  var pointers = {};
  var inView = false, pageVisible = !document.hidden;
  var tween = null, openTarget = null, hoverPin = null;
  var clusters = [];
  var frame = 0, lastTime = 0;

  /* Land layers, coarse to fine: 1.5°, 0.5°, 0.2° (whole Earth), then 0.04°
     and 0.015° (boxes around the pins only). Each takes over before the
     previous one's dots spread too far apart, and is fetched a little before
     it is needed; a detail layer is used only where its boxes cover the view. */
  var tiers = [
    { file: 'globe-land.json', from: 1, preload: 0 },
    { file: 'globe-land-mid.json', from: 2, preload: 1.4 },
    { file: 'globe-land-fine.json', from: 5, preload: 3.5 },
    { file: 'globe-land-local.json', from: 14, preload: 9 },
    { file: 'globe-land-street.json', from: 40, preload: 26 }
  ];

  function all(selector, scope) { return Array.prototype.slice.call((scope || travel).querySelectorAll(selector)); }
  function text(el, selector) { var n = el.querySelector(selector); return n ? n.textContent : ''; }
  /* "Home · 2023 – now"; a hometown shows its own label ("Hometown", "My wife's hometown"),
     which the card carries in data-years. */
  function homeLabel(pin) { return pin.home.hometown ? (pin.home.years || TEXT.hometown) : TEXT.home + ' · ' + pin.home.years; }
  function makePin(el, key) {
    var lat = parseFloat(el.getAttribute('data-lat'));
    var lon = parseFloat(el.getAttribute('data-lon'));
    return { key: key, lat: lat, lon: lon, v: unit(lat, lon), links: [], visits: [], count: 1,
             x: 0, y: 0, z: -1, shown: false };
  }
  function visitOf(a) {
    return { link: a, href: a.getAttribute('href'), when: a.getAttribute('data-when') || '',
             start: a.getAttribute('data-start'), cover: a.getAttribute('data-cover'),
             teaser: a.getAttribute('data-teaser') || '' };
  }

  var pins = [], byKey = {};
  all('a.home-card[data-lat]', document).forEach(function (card) {
    var pin = makePin(card, card.getAttribute('data-key'));
    pin.home = { years: card.getAttribute('data-years') || '', hometown: card.hasAttribute('data-hometown') };
    pin.place = text(card, '.home-card__place');
    pin.when = pin.home.years;
    pin.href = card.getAttribute('href');
    pin.cover = card.getAttribute('data-cover');
    pin.teaser = card.getAttribute('data-teaser') || '';
    pin.links.push(card);
    pins.push(pin);
    byKey[pin.key] = pin;
  });
  all('li.trip-place[data-lat]').forEach(function (li) {
    var main = li.querySelector('.trip-list__item');
    if (!main) return;
    var links = all('.trip-list__visits a[data-start]', li);
    var visits = (links.length ? links : [main]).map(visitOf);
    var key = li.getAttribute('data-key');
    var home = byKey[key];
    if (home) {                         // trips from a home city belong to its house pin
      home.visits = visits;
      home.links.push(main);
      return;
    }
    var pin = makePin(li, key);
    pin.place = text(main, '.trip-list__place');
    pin.when = text(main, '.trip-list__when');
    pin.href = main.getAttribute('href');
    pin.visits = visits;
    pin.count = visits.length;
    pin.cover = visits[0].cover;
    pin.teaser = visits[0].teaser;
    pin.links.push(main);
    pins.push(pin);
    byKey[key] = pin;
  });
  pins = pins.filter(function (pin) { return !isNaN(pin.lat) && !isNaN(pin.lon); });
  var hasHomes = pins.some(function (pin) { return pin.home; });

  if (pins.length) {
    view.lon = pins[0].lon - 18;
    view.lat = clamp(pins[0].lat * 0.55, -35, 35);
  }

  travel.classList.add('has-globe');

  /* ------------------------------------------------------------ helpers */
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function wrap(deg) { return ((deg + 540) % 360) - 180; }
  function unit(lat, lon) {
    var cl = Math.cos(lat * RAD);
    return [cl * Math.sin(lon * RAD), Math.sin(lat * RAD), cl * Math.cos(lon * RAD)];
  }
  function latLimit() { return view.zoom > 1.05 ? 80 : 60; }
  function baseRadius() { return size / 2 - 14; }

  function readColors() {
    var css = getComputedStyle(root);
    function v(name, fallback) { return (css.getPropertyValue(name) || '').trim() || fallback; }
    var dark = root.getAttribute('data-theme') === 'dark';
    colors = {
      dark: dark,
      accent: v('--accent', '#0f766e'),
      ink: v('--ink', '#1a1f1e'),
      muted: v('--muted', '#6b7270'),
      surface: v('--surface', '#ffffff'),
      surface2: v('--surface-2', '#f1efe9'),
      gold: v('--gold', '#a97b2f'),
      line: v('--line', '#e2dfd7')
    };
  }

  function resize() {
    var w = Math.round(stage.clientWidth);
    if (!w) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    size = w;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(w * dpr);
    draw();
  }

  /* Rotation of the current view, computed once per frame. A unit vector
     (X, Y, Z) maps to the disc as x right, y up, z towards the viewer. */
  var rot = { cv: 1, sv: 0, cp: 1, sp: 0 };
  function setRotation() {
    rot.cv = Math.cos(view.lon * RAD); rot.sv = Math.sin(view.lon * RAD);
    rot.cp = Math.cos(view.lat * RAD); rot.sp = Math.sin(view.lat * RAD);
  }
  function project(X, Y, Z, out) {
    var z0 = Z * rot.cv + X * rot.sv;
    out.x = X * rot.cv - Z * rot.sv;
    out.y = Y * rot.cp - z0 * rot.sp;
    out.z = Y * rot.sp + z0 * rot.cp;
    return out;
  }
  function projectLL(lat, lon, out) {
    var cl = Math.cos(lat * RAD);
    return project(cl * Math.sin(lon * RAD), Math.sin(lat * RAD), cl * Math.cos(lon * RAD), out);
  }

  /* Screen point -> [lat, lon], or null off the globe. */
  function unproject(px, py) {
    var r = baseRadius() * view.zoom;
    var x = (px - size / 2) / r, y = -(py - size / 2) / r;
    var d = x * x + y * y;
    if (d > 1) return null;
    var z = Math.sqrt(1 - d);
    setRotation();
    var y0 = y * rot.cp + z * rot.sp;
    var z0 = -y * rot.sp + z * rot.cp;
    return [Math.asin(clamp(y0, -1, 1)) / RAD, wrap(view.lon + Math.atan2(x, z0) / RAD)];
  }

  /* ------------------------------------------------------------ drawing */
  var tmp = { x: 0, y: 0, z: 0 };

  function draw(time) {
    if (!size) return;
    var t = time || 0;
    var r0 = baseRadius();
    var r = r0 * view.zoom;
    var cx = size / 2, cy = size / 2;
    setRotation();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    /* Soft halo and rim, only while the whole globe is in view. */
    var rim = clamp((1.6 - view.zoom) / 0.6, 0, 1);
    if (rim > 0) {
      var halo = ctx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r + 14);
      halo.addColorStop(0, colorAlpha(colors.accent, (colors.dark ? 0.22 : 0.14) * rim));
      halo.addColorStop(1, colorAlpha(colors.accent, 0));
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(cx, cy, r + 14, 0, Math.PI * 2); ctx.fill();
    }

    var body = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
    body.addColorStop(0, colors.surface);
    body.addColorStop(1, colors.surface2);
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    if (rim > 0) {
      ctx.strokeStyle = colorAlpha(colors.accent, (colors.dark ? 0.45 : 0.3) * rim);
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    /* Graticule every 30 degrees. */
    ctx.strokeStyle = colorAlpha(colors.muted, colors.dark ? 0.16 : 0.13);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    var lat, lon, pen;
    var gs = view.zoom > 4 ? 1 : 4;
    for (lat = -60; lat <= 60; lat += 30) {
      pen = false;
      for (lon = -180; lon <= 180; lon += gs) pen = line(lat, lon, pen, cx, cy, r);
    }
    for (lon = -180; lon < 180; lon += 30) {
      pen = false;
      for (lat = -88; lat <= 88; lat += gs) pen = line(lat, lon, pen, cx, cy, r);
    }
    ctx.stroke();

    drawLand(cx, cy, r);

    /* Pins: project, then merge the ones that overlap on screen. */
    clusters = [];
    pins.forEach(function (pin) {
      project(pin.v[0], pin.v[1], pin.v[2], tmp);
      pin.x = cx + tmp.x * r;
      pin.y = cy - tmp.y * r;
      pin.z = tmp.z;
      pin.shown = pin.z > 0.05 && pin.x > -30 && pin.x < size + 30 && pin.y > -30 && pin.y < size + 50;
      if (!pin.shown) return;
      for (var i = 0; i < clusters.length; i++) {
        var c = clusters[i];
        if (Math.hypot(pin.x - c.ax, pin.y - c.ay) < CLUSTER_PX) { c.members.push(pin); return; }
      }
      clusters.push({ ax: pin.x, ay: pin.y, members: [pin] });
    });
    var full = view.zoom >= MAX_ZOOM - 0.01, drawn = [];
    clusters.forEach(function (c) {
      var sx = 0, sy = 0, sz = 0;
      c.members.forEach(function (p) { sx += p.x; sy += p.y; sz += p.z; });
      c.x = sx / c.members.length; c.y = sy / c.members.length; c.z = sz / c.members.length;
      if (full && c.members.length > 1) {
        fanOut(c);
        c.members.forEach(function (p) { drawn.push({ x: p.x, y: p.y, z: p.z, members: [p] }); });
      } else {
        drawn.push(c);
      }
    });
    clusters = drawn;
    clusters.forEach(function (c, i) {
      c.index = i;
      if (c.members.length === 1) drawPin(c.members[0], t); else drawCluster(c, t);
    });

    stage.classList.toggle('is-zoomed', view.zoom > 1.05);
    updateButtons();
    positionCard();
  }

  function pickTier() {
    var best = tiers[0];
    tiers.forEach(function (tier) {
      if (tier.data && view.zoom >= tier.from && covers(tier.data.boxes)) best = tier;
    });
    return best.data;
  }

  /* Does a detail layer cover the view? Tests the centre, corners and edge
     midpoints of the visible square; layers without boxes cover everything. */
  function covers(boxes) {
    if (!boxes) return true;
    var hw = Math.min(1, (size / 2) / (baseRadius() * view.zoom)) / RAD;
    var dl = hw / Math.cos(Math.min(89, Math.abs(view.lat) + hw) * RAD);
    for (var i = -1; i <= 1; i++) {
      for (var j = -1; j <= 1; j++) {
        if (!inBoxes(boxes, view.lat + i * hw, view.lon + j * dl)) return false;
      }
    }
    return true;
  }
  function inBoxes(boxes, lat, lon) {
    return boxes.some(function (b) {
      return lat >= b[0] && lat <= b[1] && Math.abs(wrap(lon - (b[2] + b[3]) / 2)) <= (b[3] - b[2]) / 2;
    });
  }

  /* Land dots, nearer dots larger and stronger; four depth buckets keep it fast.
     Only rows within the visible cap are visited, so the fine layer stays cheap. */
  function drawLand(cx, cy, r) {
    var layer = pickTier();
    if (!layer) return;
    var half = Math.min(1, (size * 0.7072) / r);
    var cap = (half >= 1 ? 90 : Math.asin(half) / RAD) + layer.step;
    /* Zoomed in, runs of dots far east or west of the view are skipped too. */
    var lonCap = cap < 45 ? cap / Math.cos(Math.min(89, Math.abs(view.lat) + cap) * RAD) : 360;
    var spacing = layer.step * RAD * r;
    var dot = clamp(spacing * 0.21, 0.9, 3.2);
    var buckets = [[], [], [], []];
    var xyz = layer.xyz;
    for (var row = 0; row < layer.rows.length; row++) {
      var info = layer.rows[row];
      if (Math.abs(info.lat - view.lat) > cap) continue;
      if (lonCap < 180 && Math.abs(wrap(info.mid - view.lon)) > info.half + lonCap) continue;
      for (var i = info.start; i < info.end; i += 3) {
        project(xyz[i], xyz[i + 1], xyz[i + 2], tmp);
        if (tmp.z <= 0.02) continue;
        var x = cx + tmp.x * r, y = cy - tmp.y * r;
        if (x < -4 || y < -4 || x > size + 4 || y > size + 4) continue;
        buckets[Math.min(3, Math.floor(tmp.z * 4))].push(x, y);
      }
    }
    for (var b = 0; b < 4; b++) {
      var list = buckets[b];
      if (!list.length) continue;
      var depth = (b + 0.5) / 4;
      ctx.fillStyle = colorAlpha(colors.accent, (colors.dark ? 0.3 : 0.22) + depth * (colors.dark ? 0.6 : 0.55));
      var rad = dot * (0.55 + depth * 0.5);
      ctx.beginPath();
      for (var k = 0; k < list.length; k += 2) {
        ctx.moveTo(list[k] + rad, list[k + 1]);
        ctx.arc(list[k], list[k + 1], rad, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }

  function line(lat, lon, pen, cx, cy, r) {
    projectLL(lat, lon, tmp);
    if (tmp.z <= 0) return false;
    var x = cx + tmp.x * r, y = cy - tmp.y * r;
    if (pen) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    return true;
  }

  function isActive(members) {
    return members.some(function (p) { return p === hoverPin; }) ||
      (openTarget && openTarget.members.length === members.length && openTarget.members[0] === members[0]);
  }

  function pulse(x, y, t, seed, base) {
    if (reduceMotion) return;
    var phase = ((t / 1800) + seed * 0.37) % 1;
    ctx.strokeStyle = colorAlpha(colors.accent, 0.55 * (1 - phase));
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, y, base + phase * 16, 0, Math.PI * 2); ctx.stroke();
  }

  function drawPin(pin, t) {
    if (pin.home) { drawHome(pin, t); return; }
    var fade = clamp((pin.z - 0.05) / 0.25, 0, 1);
    var s = isActive([pin]) ? 1.18 : 1;
    var x = pin.x, y = pin.y;
    ctx.globalAlpha = fade;
    pulse(x, y, t, pins.indexOf(pin), 4);

    /* Ground shadow, then a teardrop pin standing on the point. */
    ctx.fillStyle = 'rgba(0, 0, 0, .22)';
    ctx.beginPath(); ctx.ellipse(x, y, 4.5 * s, 1.8 * s, 0, 0, Math.PI * 2); ctx.fill();

    var head = 8 * s, hy = y - 19 * s;
    ctx.fillStyle = colors.accent;
    ctx.strokeStyle = colors.dark ? 'rgba(13, 18, 17, .9)' : '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 1);
    ctx.bezierCurveTo(x - head * 0.35, hy + head * 1.3, x - head, hy + head * 0.7, x - head, hy);
    ctx.arc(x, hy, head, Math.PI, 0);
    ctx.bezierCurveTo(x + head, hy + head * 0.7, x + head * 0.35, hy + head * 1.3, x, y - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = colors.dark ? 'rgba(13, 18, 17, .9)' : '#ffffff';
    ctx.beginPath(); ctx.arc(x, hy, head * 0.38, 0, Math.PI * 2); ctx.fill();
    if (pin.count > 1) countBubble(x + head * 0.95, hy - head * 0.75, pin.count);
    ctx.globalAlpha = 1;
  }

  /* A place visited several times: the number of visits on the pin's shoulder. */
  function countBubble(x, y, n) {
    ctx.fillStyle = colors.dark ? '#0d1211' : '#ffffff';
    ctx.strokeStyle = colors.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = colors.accent;
    ctx.font = '700 9px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(n), x, y + 0.5);
  }

  /* A home: a round gold marker with a small house, standing on the point. */
  function drawHome(pin, t) {
    var fade = clamp((pin.z - 0.05) / 0.25, 0, 1);
    var s = isActive([pin]) ? 1.18 : 1;
    var x = pin.x, y = pin.y, r = 10 * s, cy = y - 16 * s;
    var ring = colors.dark ? 'rgba(13, 18, 17, .9)' : '#ffffff';
    ctx.globalAlpha = fade;
    pulse(x, cy, t, pins.indexOf(pin), r);
    ctx.fillStyle = 'rgba(0, 0, 0, .22)';
    ctx.beginPath(); ctx.ellipse(x, y, 4.5 * s, 1.8 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = colors.gold;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y - 1); ctx.lineTo(x, cy + r); ctx.stroke();
    ctx.fillStyle = colors.gold;
    ctx.strokeStyle = ring;
    ctx.beginPath(); ctx.arc(x, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    var h = r * 0.5;                    // house: roof triangle over a square body
    ctx.fillStyle = ring;
    ctx.beginPath();
    ctx.moveTo(x - h * 1.15, cy - h * 0.05);
    ctx.lineTo(x, cy - h * 1.15);
    ctx.lineTo(x + h * 1.15, cy - h * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x - h * 0.75, cy - h * 0.1, h * 1.5, h * 1.05);
    ctx.fillStyle = colors.gold;
    ctx.fillRect(x - h * 0.2, cy + h * 0.35, h * 0.4, h * 0.6);
    if (pin.visits.length > 1) countBubble(x + r * 0.95, cy - r * 0.75, pin.visits.length);
    ctx.globalAlpha = 1;
  }

  /* Pins that still overlap at full zoom: spread them on a small ring around
     their centre, each with a thin line and a dot at its true point. The
     pins' screen positions move to the ring, so clicks and cards follow. */
  function fanOut(c) {
    var n = c.members.length, ring = 22 + 6 * n;
    ctx.globalAlpha = clamp((c.z - 0.05) / 0.25, 0, 1);
    ctx.strokeStyle = colorAlpha(colors.muted, 0.7);
    ctx.fillStyle = colors.accent;
    ctx.lineWidth = 1;
    c.members.forEach(function (p, i) {
      var a = -Math.PI / 2 + Math.PI / n + (2 * Math.PI * i) / n;
      var x = c.x + ring * Math.cos(a), y = c.y + ring * Math.sin(a);
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(x, y); ctx.stroke();
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill();
      p.x = x; p.y = y;
    });
    ctx.globalAlpha = 1;
  }

  /* A round badge with the number of trips it holds. */
  function drawCluster(c, t) {
    var fade = clamp((c.z - 0.05) / 0.25, 0, 1);
    var n = c.members.length;
    var rad = (11 + Math.min(4, n - 2)) * (isActive(c.members) ? 1.15 : 1);
    ctx.globalAlpha = fade;
    pulse(c.x, c.y, t, c.index, rad);
    ctx.fillStyle = 'rgba(0, 0, 0, .18)';
    ctx.beginPath(); ctx.arc(c.x, c.y + 1.5, rad + 1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = colors.accent;
    ctx.strokeStyle = colors.dark ? 'rgba(13, 18, 17, .9)' : '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(c.x, c.y, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = colors.dark ? 'rgba(13, 18, 17, .95)' : '#ffffff';
    ctx.font = '600 ' + (n > 9 ? 11 : 12) + 'px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(n), c.x, c.y + 0.5);
    ctx.globalAlpha = 1;
  }

  /* '#0f766e' or 'rgb(…)' -> rgba with the given alpha. */
  var alphaCache = {};
  function colorAlpha(color, a) {
    var key = color + a;
    if (alphaCache[key]) return alphaCache[key];
    var rgb;
    var hex = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (hex) {
      var h = hex[1].length === 3 ? hex[1].replace(/./g, '$&$&') : hex[1];
      rgb = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    } else {
      var m = color.match(/[\d.]+/g);
      rgb = m ? m.slice(0, 3) : [120, 120, 120];
    }
    return (alphaCache[key] = 'rgba(' + rgb.join(',') + ',' + a.toFixed(3) + ')');
  }

  /* ---------------------------------------------------------- animation */
  function wantsLoop() {
    if (!inView || !pageVisible) return false;
    if (drag || pinch || tween || Math.abs(velocity) > 0.01) return true;
    return !reduceMotion;               // idle spin and pin pulse
  }

  function tick(time) {
    frame = 0;
    var dt = lastTime ? Math.min(time - lastTime, 50) : 16;
    lastTime = time;
    if (tween) {
      var p = clamp((time - tween.start) / tween.duration, 0, 1);
      var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      view.lon = tween.lon0 + tween.dLon * e;
      view.lat = tween.lat0 + (tween.lat1 - tween.lat0) * e;
      view.zoom = Math.exp(Math.log(tween.zoom0) + (Math.log(tween.zoom1) - Math.log(tween.zoom0)) * e);
      if (p >= 1) { tween = null; loadTiers(); }
    } else if (!drag && !pinch) {
      if (Math.abs(velocity) > 0.01) {
        view.lon -= velocity * dt;
        velocity *= Math.pow(0.94, dt / 16);
      } else if (!reduceMotion && !openTarget && !hoverPin && view.zoom <= 1.05) {
        view.lon += 0.004 * dt;          // about 4 degrees a second
      }
    }
    view.lon = wrap(view.lon);
    draw(time);
    schedule();
  }

  function schedule() {
    if (!frame && wantsLoop()) {
      frame = window.requestAnimationFrame(tick);
    } else if (!wantsLoop()) {
      lastTime = 0;
    }
  }

  function redraw() {
    if (frame) return;
    if (wantsLoop()) schedule(); else draw(performance.now());
  }

  /* Turn (and optionally zoom) to a place. */
  function flyTo(lat, lon, zoom, duration) {
    zoom = clamp(zoom, 1, MAX_ZOOM);
    var lat1 = zoom > 1.05 ? clamp(lat, -80, 80) : clamp(lat * 0.75, -40, 40);
    velocity = 0;
    if (reduceMotion) {
      tween = null;
      view.lon = wrap(lon); view.lat = lat1; view.zoom = zoom;
      loadTiers(); redraw(); return;
    }
    tween = {
      start: performance.now(), duration: duration || 900,
      lon0: view.lon, dLon: wrap(lon - view.lon), lat0: view.lat, lat1: lat1,
      zoom0: view.zoom, zoom1: zoom
    };
    loadTiers(zoom);
    redraw();
  }

  function rotateTo(pin) { flyTo(pin.lat, pin.lon, view.zoom); }

  function zoomBy(factor) {
    closeCard();
    var target = clamp((tween ? tween.zoom1 : view.zoom) * factor, 1, MAX_ZOOM);
    var lat = target > 1.05 ? view.lat : view.lat / 0.75;
    flyTo(lat, view.lon, target, 450);
  }

  /* -------------------------------------------------------- zoom buttons */
  var buttons = document.createElement('div');
  buttons.className = 'globe__zoom';
  function makeButton(label, svg, action) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.title = label;
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + svg + '</svg>';
    b.addEventListener('click', action);
    buttons.appendChild(b);
    return b;
  }
  var zoomIn = makeButton(TEXT.zoomIn, '<path d="M12 5v14M5 12h14"/>', function () { zoomBy(2); });
  var zoomOut = makeButton(TEXT.zoomOut, '<path d="M5 12h14"/>', function () { zoomBy(0.5); });
  var reset = makeButton(TEXT.reset,
    '<circle cx="12" cy="12" r="9"/><path d="M12 3a13 13 0 0 0 0 18 13 13 0 0 0 0-18M3 12h18"/>',
    function () { closeCard(); flyTo(view.lat / 0.75, view.lon, 1, 700); });
  stage.appendChild(buttons);

  function updateButtons() {
    var z = tween ? tween.zoom1 : view.zoom;
    zoomIn.disabled = z >= MAX_ZOOM - 0.01;
    zoomOut.disabled = z <= 1.01;
    reset.hidden = z <= 1.05;
  }

  /* --------------------------------------------------------------- card */
  var card = null;

  function closeCard() {
    if (!card) return;
    card.remove();
    card = null;
    openTarget = null;
    redraw();
  }

  function newCard(label) {
    closeCard();
    card = document.createElement('div');
    card.className = 'globe__card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', label);
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'globe__card-close';
    close.setAttribute('aria-label', TEXT.close);
    close.innerHTML = '<svg aria-hidden="true"><use href="#i-close"></use></svg>';
    close.addEventListener('click', function () { closeCard(); canvas.focus(); });
    card.appendChild(close);
    return card;
  }

  function openCard(pin) {
    hideTip();
    if (pin.home) { openHomeCard(pin); return; }
    if (pin.count > 1) { openVisitsCard(pin); return; }
    newCard(pin.place);
    openTarget = { members: [pin] };
    if (pin.cover) {
      var img = document.createElement('img');
      img.src = pin.cover; img.alt = ''; img.width = 236; img.height = 148;
      card.insertBefore(img, card.firstChild);
    }
    var body = document.createElement('div');
    body.className = 'globe__card-body';
    body.innerHTML = '<p class="globe__card-kicker"></p><p class="globe__card-title"></p>' +
      '<p class="globe__card-text"></p><a class="globe__card-link"></a>';
    body.querySelector('.globe__card-kicker').textContent = pin.when;
    body.querySelector('.globe__card-title').textContent = pin.place;
    body.querySelector('.globe__card-text').textContent = pin.teaser;
    var link = body.querySelector('.globe__card-link');
    link.href = pin.href;
    link.textContent = TEXT.read + ' →';
    card.insertBefore(body, card.lastChild);
    show(link);
  }

  /* One row per entry: thumbnail, a bold line and a date line, linking to a page. */
  function rowList(rows) {
    var list = document.createElement('ul');
    list.className = 'globe__card-list';
    rows.forEach(function (row) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = row.href;
      if (row.cover) {
        var img = document.createElement('img');
        img.src = row.cover; img.alt = ''; img.width = 48; img.height = 32;
        a.appendChild(img);
      }
      var span = document.createElement('span');
      var main = document.createElement('span');
      main.className = 'globe__card-place';
      main.textContent = row.title;
      var sub = document.createElement('span');
      sub.className = 'globe__card-when';
      sub.textContent = row.sub;
      span.appendChild(main); span.appendChild(sub);
      a.appendChild(span);
      li.appendChild(a);
      list.appendChild(li);
    });
    return list;
  }
  function cardBody(kickerText, titleText) {
    var body = document.createElement('div');
    body.className = 'globe__card-body';
    var kicker = document.createElement('p');
    kicker.className = 'globe__card-kicker';
    kicker.textContent = kickerText;
    body.appendChild(kicker);
    if (titleText) {
      var title = document.createElement('p');
      title.className = 'globe__card-title';
      title.textContent = titleText;
      body.appendChild(title);
    }
    return body;
  }

  /* A place visited several times: one row per visit, newest first. */
  function openVisitsCard(pin) {
    newCard(pin.place);
    card.classList.add('globe__card--list', 'globe__card--visits');
    openTarget = { members: [pin] };
    var body = cardBody(TEXT.visits(pin.count), pin.place);
    var list = rowList(pin.visits.map(function (v) {
      return { href: v.href, cover: v.cover, title: v.when, sub: v.teaser };
    }));
    body.appendChild(list);
    card.insertBefore(body, card.lastChild);
    show(list.querySelector('a'));
  }

  /* A home: cover, years, teaser, "Read more", and the trips made from there. */
  function openHomeCard(pin) {
    newCard(pin.place);
    card.classList.add('globe__card--visits');
    openTarget = { members: [pin] };
    if (pin.cover) {
      var img = document.createElement('img');
      img.src = pin.cover; img.alt = ''; img.width = 236; img.height = 148;
      card.insertBefore(img, card.firstChild);
    }
    var body = cardBody(homeLabel(pin), pin.place);
    var teaser = document.createElement('p');
    teaser.className = 'globe__card-text';
    teaser.textContent = pin.teaser;
    body.appendChild(teaser);
    var link = document.createElement('a');
    link.className = 'globe__card-link';
    link.href = pin.href;
    link.textContent = TEXT.more + ' →';
    body.appendChild(link);
    if (pin.visits.length) {
      var label = document.createElement('p');
      label.className = 'globe__card-kicker globe__card-kicker--sub';
      label.textContent = TEXT.tripsHere;
      body.appendChild(label);
      body.appendChild(rowList(pin.visits.map(function (v) {
        return { href: v.href, cover: v.cover, title: v.when, sub: v.teaser };
      })));
    }
    card.insertBefore(body, card.lastChild);
    show(link);
  }

  /* Hover preview: the cover photo and the place name ("2 visits" for a repeat
     visit, "Home" / "Hometown" for a home); a cluster shows "4 places". It sits
     above the pin, or below it when there is no room above. */
  var tip = document.createElement('div');
  tip.className = 'globe__tip';
  tip.setAttribute('aria-hidden', 'true');
  tip.hidden = true;
  stage.appendChild(tip);
  var tipFor = null, tipKey = null;
  function hideTip() { tip.hidden = true; tipFor = null; }
  function fillTip(c) {
    var pin = c.members[0], key = c.members.length > 1 ? 'n' + c.members.length : pin.key;
    if (key === tipKey) return;
    tipKey = key;
    tip.textContent = '';
    var cluster = c.members.length > 1;
    tip.classList.toggle('globe__tip--text', cluster || !pin.cover);
    if (!cluster && pin.cover) {
      var img = document.createElement('img');
      img.src = pin.cover; img.alt = ''; img.width = 168; img.height = 105; img.decoding = 'async';
      tip.appendChild(img);
    }
    var line = document.createElement('span');
    line.className = 'globe__tip-place';
    line.textContent = cluster ? TEXT.places(c.members.length) : pin.place;
    tip.appendChild(line);
    var sub = cluster ? '' : pin.home ? (pin.home.hometown ? (pin.home.years || TEXT.hometown) : TEXT.home)
      : pin.count > 1 ? TEXT.visits(pin.count) : '';
    if (sub) {
      var small = document.createElement('span');
      small.className = 'globe__tip-sub' + (pin.home ? ' globe__tip-sub--home' : '');
      small.textContent = sub;
      line.appendChild(small);
    }
  }
  function showTip(c) {
    if (card || drag || pinch) { hideTip(); return; }
    var pin = c.members[0], cluster = c.members.length > 1;
    fillTip(c);
    tip.hidden = false;
    var rect = canvas.getBoundingClientRect(), k = rect.width / size;
    var x = (cluster ? c.x : pin.x) * k;
    var top = (cluster ? c.y - 14 : pin.y - 30) * k;
    var below = top - tip.offsetHeight - 8 < 0;
    tip.classList.toggle('is-below', below);
    var half = tip.offsetWidth / 2;
    tip.style.left = clamp(x, half, rect.width - half) + 'px';
    tip.style.top = (below ? (cluster ? c.y + 14 : pin.y + 6) * k : top) + 'px';
    if (tipFor !== pin) {
      tipFor = pin;
      document.dispatchEvent(new CustomEvent('travel:hover', { detail: { key: pin.key } }));
    }
  }

  function show(focusEl) {
    stage.appendChild(card);
    positionCard();
    if (focusEl) focusEl.focus({ preventScroll: true });
    redraw();
  }

  function anchor(target) {
    var x = 0, y = 0, n = 0;
    target.members.forEach(function (p) { if (p.shown) { x += p.x; y += p.y; n++; } });
    return n ? { x: x / n, y: y / n, single: target.members.length === 1 } : null;
  }

  function positionCard() {
    if (!card || !openTarget) return;
    var a = anchor(openTarget);
    if (!a || a.x < 0 || a.x > size || a.y < 0 || a.y > size) { closeCard(); return; }
    var lift = a.single ? 22 : 16;
    var half = card.offsetWidth / 2;
    var below = a.y - lift - 2 < card.offsetHeight + 8;
    card.classList.toggle('is-below', below);
    card.style.left = clamp(a.x, half - 20, size - half + 20) + 'px';
    card.style.top = (below ? a.y + (a.single ? 0 : 6) : a.y - lift) + 'px';
  }

  /* Clicking a cluster zooms in just far enough for it to split (its widest
     pair drifts apart); click again to split further. Pins that would need
     more than full zoom are taken to full zoom, where they fan out. */
  function openCluster(c) {
    var members = c.members;
    var maxSep = 0, sx = 0, sy = 0, sz = 0;
    for (var i = 0; i < members.length; i++) {
      var a = members[i].v;
      sx += a[0]; sy += a[1]; sz += a[2];
      for (var j = i + 1; j < members.length; j++) {
        var b = members[j].v;
        maxSep = Math.max(maxSep, Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)));
      }
    }
    var need = (CLUSTER_PX * 1.25) / (baseRadius() * Math.max(maxSep, 1e-9));
    closeCard();
    var lat = Math.atan2(sy, Math.hypot(sx, sz)) / RAD;
    var lon = Math.atan2(sx, sz) / RAD;
    flyTo(lat, lon, Math.min(MAX_ZOOM, Math.max(need, view.zoom * 1.5)), 1000);
  }

  function hitTest(x, y) {
    var best = null, bestD = 22;
    clusters.forEach(function (c) {
      var d;
      if (c.members.length === 1) {
        var p = c.members[0];
        d = Math.min(Math.hypot(x - p.x, y - p.y), Math.hypot(x - p.x, y - (p.y - 19)));
      } else {
        d = Math.max(0, Math.hypot(x - c.x, y - c.y) - 8);
      }
      if (d < bestD) { best = c; bestD = d; }
    });
    return best;
  }

  /* -------------------------------------------------------------- input */
  function localPoint(event) {
    var rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * (size / rect.width), y: (event.clientY - rect.top) * (size / rect.height) };
  }
  function pinchDistance() {
    var ids = Object.keys(pointers);
    if (ids.length < 2) return 0;
    var a = pointers[ids[0]], b = pointers[ids[1]];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  canvas.addEventListener('pointerdown', function (event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    var p = localPoint(event);
    pointers[event.pointerId] = p;
    try { canvas.setPointerCapture(event.pointerId); } catch (e) { /* synthetic pointer */ }
    velocity = 0;
    tween = null;
    if (Object.keys(pointers).length === 2) {
      drag = null;
      closeCard();
      pinch = { dist: pinchDistance() || 1, zoom: view.zoom };
    } else if (!pinch) {
      drag = { x: p.x, y: p.y, startX: p.x, startY: p.y, time: performance.now(), moved: false };
    }
    redraw();
  });

  canvas.addEventListener('pointermove', function (event) {
    var p = localPoint(event);
    if (pointers[event.pointerId]) pointers[event.pointerId] = p;
    if (pinch) {
      view.zoom = clamp(pinch.zoom * pinchDistance() / pinch.dist, 1, MAX_ZOOM);
      view.lat = clamp(view.lat, -latLimit(), latLimit());
      loadTiers();
      if (!frame) draw(performance.now());
      return;
    }
    if (!drag) {
      var over = hitTest(p.x, p.y);
      canvas.style.cursor = over ? 'pointer' : '';
      if (over && event.pointerType === 'mouse') showTip(over);
      else if (tipFor) { hideTip(); document.dispatchEvent(new CustomEvent('travel:hover', { detail: { key: null } })); }
      return;
    }
    var dx = p.x - drag.x, dy = p.y - drag.y;
    if (!drag.moved && Math.hypot(p.x - drag.startX, p.y - drag.startY) > 4) {
      drag.moved = true;
      closeCard();
    }
    if (!drag.moved) return;
    var k = 180 / (size * 0.9 * view.zoom);   // degrees per pixel
    var now = performance.now();
    view.lon = wrap(view.lon - dx * k);
    view.lat = clamp(view.lat + dy * k, -latLimit(), latLimit());
    velocity = (dx * k) / Math.max(now - drag.time, 8);
    drag.x = p.x; drag.y = p.y; drag.time = now;
    if (!frame) draw(now);
  });

  function endPointer(event) {
    delete pointers[event.pointerId];
    if (pinch) {
      if (Object.keys(pointers).length < 2) { pinch = null; drag = null; velocity = 0; redraw(); }
      return;
    }
    if (!drag) return;
    var tap = !drag.moved;
    if (performance.now() - drag.time > 80) velocity = 0;
    if (reduceMotion) velocity = 0;
    drag = null;
    if (tap && event.type === 'pointerup') {
      var p = localPoint(event);
      var hit = hitTest(p.x, p.y);
      var now = performance.now();
      if (hit) {
        lastTap = null;
        if (hit.members.length > 1) openCluster(hit);
        else if (!openTarget || openTarget.members[0] !== hit.members[0]) openCard(hit.members[0]);
        else closeCard();
      } else if (lastTap && now - lastTap.time < 320 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 24) {
        /* Double-click or double-tap on the globe: zoom in on that spot. */
        lastTap = null;
        var ll = unproject(p.x, p.y);
        closeCard();
        if (ll) flyTo(ll[0], ll[1], view.zoom * 2, 500);
      } else {
        lastTap = { time: now, x: p.x, y: p.y };
        closeCard();
      }
    }
    redraw();
  }
  canvas.addEventListener('pointerleave', function () {
    if (!tipFor) return;
    hideTip();
    document.dispatchEvent(new CustomEvent('travel:hover', { detail: { key: null } }));
  });
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('dblclick', function (event) { event.preventDefault(); });

  /* Ctrl/⌘ + wheel (and trackpad pinch) zooms; a plain wheel scrolls the page. */
  canvas.addEventListener('wheel', function (event) {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    closeCard();
    tween = null;
    view.zoom = clamp(view.zoom * Math.exp(-event.deltaY * 0.01), 1, MAX_ZOOM);
    view.lat = clamp(view.lat, -latLimit(), latLimit());
    loadTiers();
    redraw();
  }, { passive: false });

  canvas.addEventListener('keydown', function (event) {
    if (event.key === '+' || event.key === '=') { event.preventDefault(); zoomBy(2); return; }
    if (event.key === '-' || event.key === '_') { event.preventDefault(); zoomBy(0.5); return; }
    if (event.key === '0') { event.preventDefault(); closeCard(); flyTo(view.lat / 0.75, view.lon, 1, 700); return; }
    var step = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[event.key];
    if (!step) return;
    event.preventDefault();
    closeCard();
    tween = null;
    view.lon = wrap(view.lon + step[0] / view.zoom);
    view.lat = clamp(view.lat + step[1] / view.zoom, -latLimit(), latLimit());
    redraw();
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && card) { closeCard(); canvas.focus(); }
  });
  document.addEventListener('pointerdown', function (event) {
    if (card && !card.contains(event.target) && event.target !== canvas) closeCard();
  });

  /* Pointing at a trip or home in the lists turns the globe to its pin; a click
     still opens the page. The timeline does the same through 'travel:focus'. */
  function focusPin(pin) {
    hoverPin = pin;
    closeCard();
    rotateTo(pin);
    document.dispatchEvent(new CustomEvent('travel:hover', { detail: { key: pin.key } }));
  }
  function blurPin(pin) {
    if (hoverPin !== pin) return;
    hoverPin = null;
    redraw();
    document.dispatchEvent(new CustomEvent('travel:hover', { detail: { key: null } }));
  }
  pins.forEach(function (pin) {
    var links = pin.links.concat(pin.visits.map(function (v) { return v.link; }));
    links.forEach(function (link) {
      link.addEventListener('mouseenter', function () { focusPin(pin); });
      link.addEventListener('focus', function () { focusPin(pin); });
      link.addEventListener('mouseleave', function () { blurPin(pin); });
      link.addEventListener('blur', function () { blurPin(pin); });
    });
  });
  document.addEventListener('travel:focus', function (event) {
    var pin = event.detail && byKey[event.detail.key];
    if (pin && pin.lat !== undefined && hoverPin !== pin) { hoverPin = pin; closeCard(); rotateTo(pin); }
    else if (!pin && hoverPin) { hoverPin = null; redraw(); }
  });

  /* Legend, only once there is a home on the globe. */
  if (hasHomes) {
    var legend = document.createElement('p');
    legend.className = 'globe__legend';
    legend.setAttribute('aria-hidden', 'true');
    legend.innerHTML = '<span class="globe__legend-home"></span><span></span>' +
      '<span class="globe__legend-trip"></span><span></span>';
    legend.children[1].textContent = TEXT.homeKey;
    legend.children[3].textContent = TEXT.tripKey;
    globe.appendChild(legend);
  }

  /* --------------------------------------------------------- land data */
  var dataRoot = (globe.getAttribute('data-root') || '') + 'assets/data/';

  function parseLayer(data) {
    var rows = data.rows || [], total = 0, r, i;
    for (r = 0; r < rows.length; r++) for (i = 1; i < rows[r].length; i += 2) total += rows[r][i];
    /* One entry per run of land dots, with its latitude and the middle and
       half-width of its longitudes, so drawLand can skip it cheaply. */
    var xyz = new Float32Array(total * 3), info = [], o = 0, row0 = data.row0 || 0;
    for (r = 0; r < rows.length; r++) {
      var lat = -90 + data.step * (row0 + r + 0.5);
      var n = Math.max(1, Math.round(data.eq * Math.cos(lat * RAD)));
      var cl = Math.cos(lat * RAD), sl = Math.sin(lat * RAD);
      var runs = rows[r];
      for (i = 0; i < runs.length; i += 2) {
        var start = o;
        for (var c = runs[i]; c < runs[i] + runs[i + 1]; c++) {
          var lon = (-180 + 360 * (c + 0.5) / n) * RAD;
          xyz[o++] = cl * Math.sin(lon); xyz[o++] = sl; xyz[o++] = cl * Math.cos(lon);
        }
        var lon0 = -180 + 360 * (runs[i] + 0.5) / n, lon1 = -180 + 360 * (runs[i] + runs[i + 1] - 0.5) / n;
        info.push({ lat: lat, start: start, end: o, mid: (lon0 + lon1) / 2, half: (lon1 - lon0) / 2 + 360 / n });
      }
    }
    return { step: data.step, rows: info, xyz: xyz, boxes: data.boxes || null };
  }

  /* Fetch the layers the current (or upcoming) zoom needs, once each. */
  function loadTiers(upcoming) {
    if (!window.fetch) return;
    var z = Math.max(view.zoom, upcoming || 0);
    tiers.forEach(function (tier) {
      if (tier.requested || z < tier.preload) return;
      tier.requested = true;
      fetch(dataRoot + tier.file).then(function (response) {
        if (!response.ok) throw new Error(response.status);
        return response.json();
      }).then(function (data) {
        tier.data = parseLayer(data);
        redraw();
      }).catch(function () { /* no land layer (e.g. opened from file://): the pins still work */ });
    });
  }

  /* --------------------------------------------------------- lifecycle */
  readColors();
  new MutationObserver(function () { readColors(); alphaCache = {}; redraw(); })
    .observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
  else window.addEventListener('resize', resize);
  resize();

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      redraw();
    }, { rootMargin: '100px 0px' }).observe(canvas);
  } else {
    inView = true;
  }
  document.addEventListener('visibilitychange', function () {
    pageVisible = !document.hidden;
    redraw();
  });

  loadTiers();
})();
