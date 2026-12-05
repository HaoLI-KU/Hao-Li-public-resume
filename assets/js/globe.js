/* ==========================================================================
   Hao Li — Academic CV
   Travel globe: a dotted orthographic globe on <canvas>, no library.
   Pins come from the trip list next to it (a.trip-list__item data-lat /
   data-lon / data-teaser / data-cover), which stays the no-JS, screen-reader
   and print fallback.
   Land dots (tools/build_globe.py): assets/data/globe-land.json is loaded at
   once; globe-land-mid.json and globe-land-fine.json only when zoomed in.
   Pins closer than CLUSTER_PX on screen merge into a numbered cluster;
   clicking it zooms in until they separate, or lists the trips if they
   never do (same city, or neighbours even at full zoom).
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
    ? { read: '阅读故事', close: '关闭', zoomIn: '放大', zoomOut: '缩小', reset: '查看全球',
        trips: function (n) { return n + ' 次旅行'; } }
    : { read: 'Read the story', close: 'Close', zoomIn: 'Zoom in', zoomOut: 'Zoom out', reset: 'Whole globe',
        trips: function (n) { return n + ' trips'; } };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RAD = Math.PI / 180;
  var MAX_ZOOM = 20;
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

  /* Land layers, coarse to fine: 1.5°, 0.5° and 0.2° between dots. Each takes
     over before the previous one's dots spread too far apart, and is fetched
     a little before it is needed. */
  var tiers = [
    { file: 'globe-land.json', from: 1, preload: 0 },
    { file: 'globe-land-mid.json', from: 2, preload: 1.4 },
    { file: 'globe-land-fine.json', from: 5, preload: 3.5 }
  ];

  var pins = Array.prototype.slice.call(travel.querySelectorAll('.trip-list__item[data-lat]')).map(function (link) {
    var place = link.querySelector('.trip-list__place');
    var when = link.querySelector('.trip-list__when');
    var lat = parseFloat(link.getAttribute('data-lat'));
    var lon = parseFloat(link.getAttribute('data-lon'));
    return {
      link: link,
      lat: lat,
      lon: lon,
      v: unit(lat, lon),
      href: link.getAttribute('href'),
      cover: link.getAttribute('data-cover'),
      teaser: link.getAttribute('data-teaser') || '',
      place: place ? place.textContent : '',
      when: when ? when.textContent : '',
      x: 0, y: 0, z: -1, shown: false
    };
  }).filter(function (pin) { return !isNaN(pin.lat) && !isNaN(pin.lon); });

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
    clusters.forEach(function (c, i) {
      var sx = 0, sy = 0, sz = 0;
      c.members.forEach(function (p) { sx += p.x; sy += p.y; sz += p.z; });
      c.x = sx / c.members.length; c.y = sy / c.members.length; c.z = sz / c.members.length;
      c.index = i;
      if (c.members.length === 1) drawPin(c.members[0], t); else drawCluster(c, t);
    });

    stage.classList.toggle('is-zoomed', view.zoom > 1.05);
    updateButtons();
    positionCard();
  }

  function pickTier() {
    var best = tiers[0];
    tiers.forEach(function (tier) { if (tier.data && view.zoom >= tier.from) best = tier; });
    return best.data;
  }

  /* Land dots, nearer dots larger and stronger; four depth buckets keep it fast.
     Only rows within the visible cap are visited, so the fine layer stays cheap. */
  function drawLand(cx, cy, r) {
    var layer = pickTier();
    if (!layer) return;
    var half = Math.min(1, (size * 0.7072) / r);
    var cap = (half >= 1 ? 90 : Math.asin(half) / RAD) + layer.step;
    var spacing = layer.step * RAD * r;
    var dot = clamp(spacing * 0.21, 0.9, 3.2);
    var buckets = [[], [], [], []];
    var xyz = layer.xyz;
    for (var row = 0; row < layer.rows.length; row++) {
      var info = layer.rows[row];
      if (Math.abs(info.lat - view.lat) > cap) continue;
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

  /* Trips that stay together even at full zoom: one row per trip. */
  function openListCard(members) {
    newCard(TEXT.trips(members.length));
    card.classList.add('globe__card--list');
    openTarget = { members: members };
    var body = document.createElement('div');
    body.className = 'globe__card-body';
    var kicker = document.createElement('p');
    kicker.className = 'globe__card-kicker';
    kicker.textContent = TEXT.trips(members.length);
    body.appendChild(kicker);
    var list = document.createElement('ul');
    list.className = 'globe__card-list';
    members.forEach(function (pin) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = pin.href;
      if (pin.cover) {
        var img = document.createElement('img');
        img.src = pin.cover; img.alt = ''; img.width = 48; img.height = 32;
        a.appendChild(img);
      }
      var text = document.createElement('span');
      var place = document.createElement('span');
      place.className = 'globe__card-place';
      place.textContent = pin.place;
      var when = document.createElement('span');
      when.className = 'globe__card-when';
      when.textContent = pin.when;
      text.appendChild(place); text.appendChild(when);
      a.appendChild(text);
      li.appendChild(a);
      list.appendChild(li);
    });
    body.appendChild(list);
    card.insertBefore(body, card.lastChild);
    show(list.querySelector('a'));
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
     pair drifts apart); click again to split further. Pins that stay
     together even at full zoom are listed instead. */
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
    if (need > MAX_ZOOM || view.zoom >= MAX_ZOOM - 0.01) { openListCard(members); return; }
    closeCard();
    var lat = Math.atan2(sy, Math.hypot(sx, sz)) / RAD;
    var lon = Math.atan2(sx, sz) / RAD;
    flyTo(lat, lon, Math.max(need, view.zoom * 1.5), 1000);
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
      canvas.style.cursor = hitTest(p.x, p.y) ? 'pointer' : '';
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

  /* Pointing at a trip in the list turns the globe to its pin; a click still opens the page. */
  pins.forEach(function (pin) {
    function over() { hoverPin = pin; closeCard(); rotateTo(pin); }
    function out() { if (hoverPin === pin) { hoverPin = null; redraw(); } }
    pin.link.addEventListener('mouseenter', over);
    pin.link.addEventListener('focus', over);
    pin.link.addEventListener('mouseleave', out);
    pin.link.addEventListener('blur', out);
  });

  /* --------------------------------------------------------- land data */
  var dataRoot = (globe.getAttribute('data-root') || '') + 'assets/data/';

  function parseLayer(data) {
    var rows = data.rows || [], total = 0, r, i;
    for (r = 0; r < rows.length; r++) for (i = 1; i < rows[r].length; i += 2) total += rows[r][i];
    var xyz = new Float32Array(total * 3), info = [], o = 0;
    for (r = 0; r < rows.length; r++) {
      var lat = -90 + data.step * (r + 0.5);
      var n = Math.max(1, Math.round(data.eq * Math.cos(lat * RAD)));
      var cl = Math.cos(lat * RAD), sl = Math.sin(lat * RAD);
      var start = o, runs = rows[r];
      for (i = 0; i < runs.length; i += 2) {
        for (var c = runs[i]; c < runs[i] + runs[i + 1]; c++) {
          var lon = (-180 + 360 * (c + 0.5) / n) * RAD;
          xyz[o++] = cl * Math.sin(lon); xyz[o++] = sl; xyz[o++] = cl * Math.cos(lon);
        }
      }
      if (o > start) info.push({ lat: lat, start: start, end: o });
    }
    return { step: data.step, rows: info, xyz: xyz };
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
