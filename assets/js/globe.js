/* ==========================================================================
   Hao Li — Academic CV
   Travel globe: a dotted orthographic globe on <canvas>, no library.
   Pins come from the trip list next to it (a.trip-list__item data-lat /
   data-lon / data-teaser / data-cover), which stays the no-JS, screen-reader
   and print fallback. Land dots: assets/data/globe-land.json (tools/build_globe.py).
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
  var TEXT = zh ? { read: '阅读故事', close: '关闭' } : { read: 'Read the story', close: 'Close' };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RAD = Math.PI / 180;

  /* ------------------------------------------------------------- state */
  var view = { lon: 0, lat: 22 };          // the point at the centre of the disc
  var size = 0, dpr = 1;
  var land = [];                            // [cosLat, sinLat, lon(rad)] per dot
  var colors = {};
  var drag = null, velocity = 0;
  var inView = false, pageVisible = !document.hidden;
  var tween = null, openPin = null, hoverPin = null;
  var frame = 0, lastTime = 0;

  var pins = Array.prototype.slice.call(travel.querySelectorAll('.trip-list__item[data-lat]')).map(function (link) {
    var place = link.querySelector('.trip-list__place');
    var when = link.querySelector('.trip-list__when');
    return {
      link: link,
      lat: parseFloat(link.getAttribute('data-lat')),
      lon: parseFloat(link.getAttribute('data-lon')),
      href: link.getAttribute('href'),
      cover: link.getAttribute('data-cover'),
      teaser: link.getAttribute('data-teaser') || '',
      place: place ? place.textContent : '',
      when: when ? when.textContent : '',
      x: 0, y: 0, z: -1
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

  /* Project lon/lat (degrees) to the disc: x right, y up, z towards the viewer. */
  function project(cosLat, sinLat, lonRad, out) {
    var dl = lonRad - view.lon * RAD;
    var x = cosLat * Math.sin(dl);
    var y = sinLat;
    var z = cosLat * Math.cos(dl);
    var cp = Math.cos(view.lat * RAD), sp = Math.sin(view.lat * RAD);
    out.x = x;
    out.y = y * cp - z * sp;
    out.z = y * sp + z * cp;
    return out;
  }

  /* ------------------------------------------------------------ drawing */
  var tmp = { x: 0, y: 0, z: 0 };

  function draw(time) {
    if (!size) return;
    var t = time || 0;
    var r = size / 2 - 14;
    var cx = size / 2, cy = size / 2;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    /* Soft halo and sphere. */
    var halo = ctx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r + 14);
    halo.addColorStop(0, colorAlpha(colors.accent, colors.dark ? 0.22 : 0.14));
    halo.addColorStop(1, colorAlpha(colors.accent, 0));
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(cx, cy, r + 14, 0, Math.PI * 2); ctx.fill();

    var body = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
    body.addColorStop(0, colors.surface);
    body.addColorStop(1, colors.surface2);
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = colorAlpha(colors.accent, colors.dark ? 0.45 : 0.3);
    ctx.lineWidth = 1;
    ctx.stroke();

    /* Graticule every 30 degrees. */
    ctx.strokeStyle = colorAlpha(colors.muted, colors.dark ? 0.16 : 0.13);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    var lat, lon, pen;
    for (lat = -60; lat <= 60; lat += 30) {
      pen = false;
      for (lon = -180; lon <= 180; lon += 4) pen = line(lat, lon, pen, cx, cy, r);
    }
    for (lon = -180; lon < 180; lon += 30) {
      pen = false;
      for (lat = -88; lat <= 88; lat += 4) pen = line(lat, lon, pen, cx, cy, r);
    }
    ctx.stroke();

    /* Land dots, nearer dots larger and stronger; four depth buckets keep it fast. */
    var dot = Math.max(0.9, size / 330);
    var buckets = [[], [], [], []];
    for (var i = 0; i < land.length; i++) {
      var d = land[i];
      project(d[0], d[1], d[2], tmp);
      if (tmp.z <= 0.02) continue;
      buckets[Math.min(3, Math.floor(tmp.z * 4))].push(cx + tmp.x * r, cy - tmp.y * r);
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

    /* Pins. */
    pins.forEach(function (pin) {
      project(Math.cos(pin.lat * RAD), Math.sin(pin.lat * RAD), pin.lon * RAD, tmp);
      pin.x = cx + tmp.x * r;
      pin.y = cy - tmp.y * r;
      pin.z = tmp.z;
      if (pin.z <= 0.05) return;
      drawPin(pin, t);
    });

    positionCard();
  }

  function line(lat, lon, pen, cx, cy, r) {
    project(Math.cos(lat * RAD), Math.sin(lat * RAD), lon * RAD, tmp);
    if (tmp.z <= 0) return false;
    var x = cx + tmp.x * r, y = cy - tmp.y * r;
    if (pen) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    return true;
  }

  function drawPin(pin, t) {
    var fade = clamp((pin.z - 0.05) / 0.25, 0, 1);
    var active = pin === openPin || pin === hoverPin;
    var s = active ? 1.18 : 1;
    var x = pin.x, y = pin.y;
    ctx.globalAlpha = fade;

    /* Pulsing halo at the location. */
    if (!reduceMotion) {
      var phase = ((t / 1800) + pins.indexOf(pin) * 0.37) % 1;
      ctx.strokeStyle = colorAlpha(colors.accent, 0.55 * (1 - phase));
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x, y, 4 + phase * 16, 0, Math.PI * 2); ctx.stroke();
    }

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
    if (drag || tween || Math.abs(velocity) > 0.01) return true;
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
      if (p >= 1) tween = null;
    } else if (!drag) {
      if (Math.abs(velocity) > 0.01) {
        view.lon -= velocity * dt;
        velocity *= Math.pow(0.94, dt / 16);
      } else if (!reduceMotion && !openPin && !hoverPin) {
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

  function rotateTo(pin) {
    var lat1 = clamp(pin.lat * 0.75, -40, 40);
    var dLon = wrap(pin.lon - view.lon);
    if (reduceMotion) {
      view.lon = pin.lon; view.lat = lat1; redraw(); return;
    }
    tween = { start: performance.now(), duration: 900, lon0: view.lon, dLon: dLon, lat0: view.lat, lat1: lat1 };
    velocity = 0;
    redraw();
  }

  /* --------------------------------------------------------------- card */
  var card = null;

  function closeCard() {
    if (!card) return;
    card.remove();
    card = null;
    openPin = null;
    redraw();
  }

  function openCard(pin) {
    closeCard();
    openPin = pin;
    card = document.createElement('div');
    card.className = 'globe__card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', pin.place);

    if (pin.cover) {
      var img = document.createElement('img');
      img.src = pin.cover; img.alt = ''; img.width = 236; img.height = 148;
      card.appendChild(img);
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
    card.appendChild(body);

    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'globe__card-close';
    close.setAttribute('aria-label', TEXT.close);
    close.innerHTML = '<svg aria-hidden="true"><use href="#i-close"></use></svg>';
    close.addEventListener('click', function () { closeCard(); canvas.focus(); });
    card.appendChild(close);

    stage.appendChild(card);
    positionCard();
    link.focus({ preventScroll: true });
    redraw();
  }

  function positionCard() {
    if (!card || !openPin) return;
    if (openPin.z <= 0.05) { closeCard(); return; }
    var half = card.offsetWidth / 2;
    var below = openPin.y - 24 < card.offsetHeight + 8;
    card.classList.toggle('is-below', below);
    card.style.left = clamp(openPin.x, half - 20, size - half + 20) + 'px';
    card.style.top = (below ? openPin.y : openPin.y - 22) + 'px';
  }

  function pinAt(x, y) {
    var best = null, bestD = 22;
    pins.forEach(function (pin) {
      if (pin.z <= 0.05) return;
      var d = Math.min(Math.hypot(x - pin.x, y - pin.y), Math.hypot(x - pin.x, y - (pin.y - 19)));
      if (d < bestD) { best = pin; bestD = d; }
    });
    return best;
  }

  /* -------------------------------------------------------------- input */
  function localPoint(event) {
    var rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * (size / rect.width), y: (event.clientY - rect.top) * (size / rect.height) };
  }

  canvas.addEventListener('pointerdown', function (event) {
    if (event.button !== 0) return;
    var p = localPoint(event);
    drag = { x: p.x, y: p.y, startX: p.x, startY: p.y, time: performance.now(), moved: false };
    velocity = 0;
    tween = null;
    canvas.setPointerCapture(event.pointerId);
    redraw();
  });

  canvas.addEventListener('pointermove', function (event) {
    var p = localPoint(event);
    if (!drag) {
      canvas.style.cursor = pinAt(p.x, p.y) ? 'pointer' : '';
      return;
    }
    var dx = p.x - drag.x, dy = p.y - drag.y;
    if (!drag.moved && Math.hypot(p.x - drag.startX, p.y - drag.startY) > 4) {
      drag.moved = true;
      closeCard();
    }
    if (!drag.moved) return;
    var k = 180 / (size * 0.9);          // degrees per pixel
    var now = performance.now();
    view.lon = wrap(view.lon - dx * k);
    view.lat = clamp(view.lat + dy * k, -60, 60);
    velocity = (dx * k) / Math.max(now - drag.time, 8);
    drag.x = p.x; drag.y = p.y; drag.time = now;
    if (!frame) draw(now);
  });

  function endDrag(event) {
    if (!drag) return;
    var tap = !drag.moved;
    if (performance.now() - drag.time > 80) velocity = 0;
    if (reduceMotion) velocity = 0;
    drag = null;
    if (tap && event.type === 'pointerup') {
      var p = localPoint(event);
      var pin = pinAt(p.x, p.y);
      if (pin && pin !== openPin) openCard(pin); else closeCard();
    }
    redraw();
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  canvas.addEventListener('keydown', function (event) {
    var step = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[event.key];
    if (!step) return;
    event.preventDefault();
    closeCard();
    view.lon = wrap(view.lon + step[0]);
    view.lat = clamp(view.lat + step[1], -60, 60);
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
    function show() { hoverPin = pin; closeCard(); rotateTo(pin); }
    function hide() { if (hoverPin === pin) { hoverPin = null; redraw(); } }
    pin.link.addEventListener('mouseenter', show);
    pin.link.addEventListener('focus', show);
    pin.link.addEventListener('mouseleave', hide);
    pin.link.addEventListener('blur', hide);
  });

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

  var dataUrl = (globe.getAttribute('data-root') || '') + 'assets/data/globe-land.json';
  if (window.fetch) {
    fetch(dataUrl).then(function (response) {
      if (!response.ok) throw new Error(response.status);
      return response.json();
    }).then(function (data) {
      var rows = data.rows || [];
      rows.forEach(function (runs, r) {
        var lat = -90 + data.step * (r + 0.5);
        var n = Math.max(1, Math.round(data.eq * Math.cos(lat * RAD)));
        var cl = Math.cos(lat * RAD), sl = Math.sin(lat * RAD);
        for (var i = 0; i < runs.length; i += 2) {
          for (var c = runs[i]; c < runs[i] + runs[i + 1]; c++) {
            land.push([cl, sl, (-180 + 360 * (c + 0.5) / n) * RAD]);
          }
        }
      });
      redraw();
    }).catch(function () { /* no land layer (e.g. opened from file://): the pins still work */ });
  }
})();
