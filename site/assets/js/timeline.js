/* ==========================================================================
   Hao Li — Academic CV
   Travel timeline: a horizontal, interactive year bar under the globe.
   Data come from the same generated lists the globe reads (tools/build_travel.py):
   every visit is an a[data-start][data-end][data-when] inside li.trip-place
   (data-key, data-cover), every home an a.home-card[data-from][data-to]
   (section 02 Homes; the hometown has no data-from and gets no band).
   Homes are soft bands; trips are small rounded photo tiles standing on the
   axis, framed in their place's colour; visits to the same place are joined
   by a faint arc. Like a dock, the tiles grow as the pointer passes over them
   (scale 1 + (S − 1)·cos²(π/2 · d/R)) and their neighbours move aside just
   enough not to overlap; keyboard focus and a pin hovered on the globe
   magnify a tile the same way, and on touch screens the first tap magnifies
   a tile and the second opens it. Drag or swipe to scroll, Ctrl/⌘ + wheel,
   pinch or + / − to zoom (whole range down to about 18 months), arrow keys
   between trips. Hovering a tile turns the globe to its pin ('travel:focus');
   hovering a pin highlights its tiles ('travel:hover'). Year chips jump to a
   year and filter the trip list. Without JavaScript the strip is absent; the
   list stays the full fallback.
   ========================================================================== */
(function () {
  'use strict';

  var travel = document.querySelector('.travel');
  var list = travel && travel.querySelector('.trip-list');
  if (!travel || !list) return;

  var zh = (document.documentElement.getAttribute('lang') || '').toLowerCase().indexOf('zh') === 0;
  var TEXT = zh
    ? { label: '旅行时间轴', all: '全部年份', zoomIn: '放大', zoomOut: '缩小', lived: '生活于',
        hint: '拖动滚动 · Ctrl/⌘ + 滚轮或双指缩放 · 方向键切换旅行' }
    : { label: 'Travel timeline', all: 'All years', zoomIn: 'Zoom in', zoomOut: 'Zoom out', lived: 'Lived in',
        hint: 'Drag to scroll · Ctrl/⌘ + scroll or pinch to zoom · arrow keys between trips' };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DAY = 86400000, YEAR = 365.25 * DAY;
  var SERIES = 6;                                   // --series-1 … --series-6 in style.css

  function date(text) {
    var m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(text || '');
    return m ? Date.UTC(+m[1], m[2] ? +m[2] - 1 : 0, m[3] ? +m[3] : 1) : NaN;
  }
  function el(tag, cls, parent, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    if (parent) parent.appendChild(node);
    return node;
  }

  /* --------------------------------------------------------------- data */

  var places = {}, placeOrder = [], visits = [];
  Array.prototype.forEach.call(list.querySelectorAll('li.trip-place'), function (li) {
    var key = li.getAttribute('data-key');
    var name = li.querySelector('.trip-list__place');
    var label = name ? name.textContent : key;
    if (!places[key]) { places[key] = { key: key, label: label, li: li, series: placeOrder.length % SERIES + 1, visits: [] }; placeOrder.push(key); }
    Array.prototype.forEach.call(li.querySelectorAll('a[data-start]'), function (a) {
      var v = {
        key: key, place: places[key], href: a.getAttribute('href'),
        start: date(a.getAttribute('data-start')), end: date(a.getAttribute('data-end')),
        when: a.getAttribute('data-when') || '', teaser: a.getAttribute('data-teaser') || '',
        cover: a.getAttribute('data-cover') || ''
      };
      if (isNaN(v.start)) return;
      if (isNaN(v.end)) v.end = v.start;
      places[key].visits.push(v);
      visits.push(v);
    });
  });
  var homes = Array.prototype.map.call(document.querySelectorAll('a.home-card[data-from]'), function (a) {
    var name = a.querySelector('.home-card__place');
    var to = a.getAttribute('data-to');
    return {
      key: a.getAttribute('data-key'), href: a.getAttribute('href'),
      label: name ? name.textContent.split(/[,，]/)[0] : '',
      years: a.getAttribute('data-years') || '',
      start: date(a.getAttribute('data-from')),
      end: to ? date(to) + (to.length === 4 ? YEAR : 30 * DAY) : Date.now()
    };
  }).filter(function (h) { return !isNaN(h.start); });
  if (!visits.length && !homes.length) return;
  visits.sort(function (a, b) { return a.start - b.start; });

  var now = new Date();
  var firstYear = Math.min.apply(null, visits.map(function (v) { return new Date(v.start).getUTCFullYear(); })
    .concat(homes.map(function (h) { return new Date(h.start).getUTCFullYear(); })));
  var lastYear = Math.max(now.getUTCFullYear(), Math.max.apply(null, visits.map(function (v) {
    return new Date(v.end).getUTCFullYear();
  }).concat([firstYear])));
  var t0 = Date.UTC(firstYear, 0, 1), t1 = Date.UTC(lastYear + 1, 0, 1);

  /* --------------------------------------------------------------- DOM */

  var box = el('div', 'timeline');
  box.setAttribute('role', 'region');
  box.setAttribute('aria-label', TEXT.label);
  var head = el('div', 'timeline__head', box);
  var chips = el('div', 'timeline__chips', head);
  var years = [];
  for (var y = lastYear; y >= firstYear; y--) years.push(y);
  function chip(label, year) {
    var b = el('button', 'timeline__chip', chips, label);
    b.type = 'button';
    b.setAttribute('aria-pressed', year === null ? 'true' : 'false');
    b.addEventListener('click', function () { selectYear(year); });
    return b;
  }
  var chipAll = chip(TEXT.all, null);
  var yearChips = years.map(function (year) {
    var b = chip(String(year), year);
    b.__year = year;
    return b;
  });
  var zoomBox = el('div', 'timeline__zoom', head);
  function zoomButton(label, glyph, factor) {
    var b = el('button', 'timeline__zoom-btn', zoomBox, glyph);
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.title = label;
    b.addEventListener('click', function () { zoomAt(factor, viewport.clientWidth / 2); });
  }
  zoomButton(TEXT.zoomIn, '+', 1.6);
  zoomButton(TEXT.zoomOut, '−', 1 / 1.6);

  var viewport = el('div', 'timeline__viewport', box);
  var track = el('div', 'timeline__track', viewport);
  var bandLayer = el('div', 'timeline__bands', track);
  var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'timeline__arcs');
  svg.setAttribute('aria-hidden', 'true');
  track.appendChild(svg);
  var axis = el('div', 'timeline__axis', track);
  var itemLayer = el('div', 'timeline__items', track);
  var tip = el('div', 'timeline__tip', box);
  tip.hidden = true;
  tip.setAttribute('aria-hidden', 'true');
  el('p', 'timeline__hint', box, TEXT.hint);

  homes.forEach(function (h) {
    var band = el('a', 'timeline__band', bandLayer);
    band.href = h.href;
    band.setAttribute('aria-label', TEXT.lived + ' ' + h.label + ', ' + h.years);
    h.labelEl = el('span', 'timeline__band-label', band, h.label);
    h.el = band;
    band.addEventListener('mouseenter', function () { focusKey(h.key); showTip(band, h.label, h.years, ''); });
    band.addEventListener('mouseleave', function () { focusKey(null); hideTip(); });
  });
  visits.forEach(function (v) {
    var a = el('a', 'timeline__item timeline__item--s' + v.place.series, itemLayer);
    a.href = v.href;
    a.setAttribute('aria-label', v.place.label + ', ' + v.when);
    a.draggable = false;
    if (v.cover) {
      var img = el('img', '', a);
      img.src = v.cover;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.draggable = false;
    } else {
      a.classList.add('timeline__item--plain');     // no photo: a tile in the place's colour
    }
    a.__visit = v;
    v.el = a;
    v.s = 1;
  });
  var paths = placeOrder.map(function (key) {
    var p = places[key];
    if (p.visits.length < 2) return null;
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('class', 'timeline__arc timeline__arc--s' + p.series);
    svg.appendChild(path);
    return { place: p, path: path };
  }).filter(Boolean);

  travel.parentNode.insertBefore(box, travel.nextSibling);

  /* ------------------------------------------------------------ layout */

  var scale = 0, minScale = 0, maxScale = 0, offset = 0;   // px per ms; track shift in px
  var phone = window.matchMedia('(max-width: 620px)');
  var MAG = 2.3, GAP = 4;                           // dock: largest scale; space between tiles
  var B, R, AXIS_Y, BASE;                           // tile size, magnifier radius, axis and tile foot

  function sizes() {
    B = phone.matches ? 22 : 26;
    R = phone.matches ? 90 : 120;
    AXIS_Y = (homes.length ? 32 : 6) + Math.ceil(MAG * B) + 14;   // no homes yet: no band row
    BASE = AXIS_Y - 5;
    box.style.setProperty('--tile', B + 'px');
    axis.style.top = AXIS_Y + 'px';
    viewport.style.height = (AXIS_Y + 32) + 'px';
    visits.forEach(function (v) { v.el.style.top = BASE + 'px'; });
  }

  function x(t) { return (t - t0) * scale; }

  function layout() {
    var width = (t1 - t0) * scale;
    track.style.width = width + 'px';
    svg.setAttribute('width', width);
    svg.setAttribute('height', AXIS_Y);

    // Ticks: every year (every second one when cramped), months when zoomed in.
    axis.textContent = '';
    var pxYear = YEAR * scale;
    var every = pxYear < 44 ? 2 : 1;
    for (var year = firstYear; year <= lastYear + 1; year++) {
      var tx = x(Date.UTC(year, 0, 1));
      var tick = el('span', 'timeline__tick timeline__tick--year', axis);
      tick.style.left = tx + 'px';
      if (year <= lastYear && (year - firstYear) % every === 0) {
        var label = el('span', 'timeline__year', axis, String(year));
        label.style.left = (tx + Math.min(pxYear / 2, 30)) + 'px';
      }
      if (pxYear > 300 && year <= lastYear) {
        for (var m = 1; m < 12; m++) {
          var mt = el('span', 'timeline__tick', axis);
          mt.style.left = x(Date.UTC(year, m, 1)) + 'px';
          if (pxYear > 640) {
            var ml = el('span', 'timeline__month', axis, zh ? (m + 1) + '月' : 'JFMAMJJASOND'.charAt(m));
            ml.style.left = (x(Date.UTC(year, m, 15))) + 'px';
          }
        }
      }
    }

    homes.forEach(function (h) {
      var left = x(h.start), right = x(Math.min(h.end, t1));
      h.left = left;
      h.width = Math.max(8, right - left);
      h.el.style.left = left + 'px';
      h.el.style.width = h.width + 'px';
    });

    // Tiles: at the middle of the visit; visits too close together (the same month,
    // or a far zoom) sit side by side, each run centred on its dates.
    var runs = [], run = null;
    visits.forEach(function (v, i) {
      var cx = x((v.start + v.end) / 2);
      if (run && cx - visits[i - 1].bx < B + GAP) {
        v.bx = visits[i - 1].bx + B + GAP;
        run.items.push(v);
        run.want += cx;
      } else {
        v.bx = cx;
        run = { items: [v], want: cx };
        runs.push(run);
      }
    });
    runs.forEach(function (r) {
      var shift = r.want / r.items.length - (r.items[0].bx + r.items[r.items.length - 1].bx) / 2;
      r.items.forEach(function (v) { v.bx += shift; v.el.style.left = v.bx + 'px'; });
    });
    applyOffset(offset);
    render();
  }

  /* ------------------------------------------------------------ dock */

  // amp eases towards ampTo (1 while the pointer, focus or the globe magnifies a
  // tile, 0 otherwise); px is the magnifier's position on the track.
  var amp = 0, ampTo = 0, px = 0, raf = 0, tipFor = null;

  function magnify(at) { px = at; ampTo = 1; schedule(); }
  function relax() { ampTo = 0; schedule(); }
  function schedule() { if (!raf) raf = requestAnimationFrame(frame); }
  function frame() {
    raf = 0;
    amp = reduceMotion ? ampTo : amp + (ampTo - amp) * 0.28;
    if (Math.abs(ampTo - amp) < 0.01) amp = ampTo;
    render();
    if (amp !== ampTo) schedule();
  }

  function render() {
    var n = visits.length;
    if (!n) return;
    visits.forEach(function (v) {
      var d = Math.min(1, Math.abs(v.bx - px) / R);
      var c = Math.cos(Math.PI / 2 * d);
      v.s = 1 + (MAG - 1) * amp * c * c;
      v.w = B * v.s;
      v.cx = v.bx;
    });
    // Move tiles aside only as far as needed: the pair around the magnifier shares
    // the overlap (the nearer tile moves less), then each side is pushed outward.
    if (amp > 0) {
      var k = 0;
      while (k < n && visits[k].bx < px) k++;
      var L = visits[k - 1], Rt = visits[k];
      if (L && Rt) {
        var span = Rt.bx - L.bx || 1;
        var lack = (L.w + Rt.w) / 2 + GAP - span;
        if (lack > 0) {
          L.cx = L.bx - lack * (px - L.bx) / span;
          Rt.cx = Rt.bx + lack * (Rt.bx - px) / span;
        }
      }
      for (var i = k + 1; i < n; i++) {
        visits[i].cx = Math.max(visits[i].bx, visits[i - 1].cx + (visits[i - 1].w + visits[i].w) / 2 + GAP);
      }
      for (var j = k - 2; j >= 0; j--) {
        visits[j].cx = Math.min(visits[j].bx, visits[j + 1].cx - (visits[j + 1].w + visits[j].w) / 2 - GAP);
      }
    }
    visits.forEach(function (v) {
      v.el.style.transform = v.s === 1 && v.cx === v.bx ? ''
        : 'translateX(' + (v.cx - v.bx).toFixed(2) + 'px) scale(' + v.s.toFixed(3) + ')';
      v.el.style.zIndex = v.s > 1.02 ? String(Math.round(v.s * 10)) : '';
    });
    // Arcs join the tops of the tiles of one place.
    paths.forEach(function (p) {
      var d = '', vs = p.place.visits.slice().sort(function (a, b) { return a.start - b.start; });
      for (var i = 1; i < vs.length; i++) {
        var a = vs[i - 1], b = vs[i];
        var ay = BASE - a.w - 2, by = BASE - b.w - 2;
        var top = Math.max(2, Math.min(ay, by) - Math.min(30, 8 + (b.cx - a.cx) * 0.18));
        d += 'M' + a.cx.toFixed(1) + ' ' + ay.toFixed(1) +
             ' Q' + ((a.cx + b.cx) / 2).toFixed(1) + ' ' + top.toFixed(1) +
             ' ' + b.cx.toFixed(1) + ' ' + by.toFixed(1);
      }
      p.path.setAttribute('d', d);
    });
    if (tipFor) placeTip(tipFor);
  }

  function applyOffset(value, animate) {
    var width = (t1 - t0) * scale, vw = viewport.clientWidth;
    offset = Math.min(0, Math.max(vw - width, value));
    track.classList.toggle('is-animating', !!animate && !reduceMotion);
    track.style.transform = 'translateX(' + offset.toFixed(1) + 'px)';
    // Keep each home's name in view while its band runs past the left edge.
    homes.forEach(function (h) {
      var shift = Math.max(0, Math.min(-offset - h.left, h.width - h.labelEl.offsetWidth - 16));
      h.labelEl.style.transform = shift ? 'translateX(' + shift.toFixed(1) + 'px)' : '';
    });
  }

  function fit() {
    var vw = viewport.clientWidth || 600;
    minScale = vw / (t1 - t0);
    maxScale = vw / (1.5 * YEAR);
    if (maxScale < minScale) maxScale = minScale;
  }

  function zoomAt(factor, px, animate) {
    var t = (px - offset) / scale + t0;            // the date under the pointer stays put
    scale = Math.max(minScale, Math.min(maxScale, scale * factor));
    offset = px - (t - t0) * scale;
    layout();
    if (animate) applyOffset(offset, true);
  }

  /* ------------------------------------------------------ year filter */

  function selectYear(year) {
    chipAll.setAttribute('aria-pressed', year === null ? 'true' : 'false');
    yearChips.forEach(function (b) { b.setAttribute('aria-pressed', b.__year === year ? 'true' : 'false'); });
    list.classList.toggle('is-filtered', year !== null);
    placeOrder.forEach(function (key) {
      var p = places[key];
      p.li.hidden = year !== null && !p.visits.some(function (v) {
        return new Date(v.start).getUTCFullYear() === year || new Date(v.end).getUTCFullYear() === year;
      });
    });
    visits.forEach(function (v) {
      v.el.classList.toggle('is-dimmed', year !== null && new Date(v.start).getUTCFullYear() !== year);
    });
    if (year === null) {
      scale = minScale;
      layout();
      applyOffset(0, true);
      return;
    }
    var vw = viewport.clientWidth;
    scale = Math.max(minScale, Math.min(maxScale * 1.2, vw / (YEAR * 1.15)));
    layout();
    applyOffset(vw / 2 - x(Date.UTC(year, 6, 2)), true);
  }

  /* ------------------------------------------------------ interaction */

  function showTip(target, title, when, teaser) {
    tip.textContent = '';
    el('strong', '', tip, title);
    if (when) el('span', 'timeline__tip-when', tip, when);
    if (teaser) el('span', 'timeline__tip-text', tip, teaser);
    tip.hidden = false;
    tipFor = target;
    placeTip(target);
  }
  function placeTip(target) {
    var r = target.getBoundingClientRect(), b = box.getBoundingClientRect();
    var left = r.left + r.width / 2 - b.left;
    var half = tip.offsetWidth / 2;
    tip.style.left = Math.max(half + 4, Math.min(b.width - half - 4, left)) + 'px';
    tip.style.top = (r.top - b.top - 8) + 'px';
  }
  function hideTip() { tip.hidden = true; tipFor = null; }
  function focusKey(key) {
    document.dispatchEvent(new CustomEvent('travel:focus', { detail: { key: key } }));
  }

  // Mouse and pen: the magnifier follows the pointer across the strip.
  var hovering = false, armed = null, lastPointer = 'mouse';
  function trackX(clientX) { return clientX - viewport.getBoundingClientRect().left - offset; }
  viewport.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch' || drag && drag.moved) return;
    hovering = true;
    magnify(trackX(e.clientX));
  });
  viewport.addEventListener('pointerleave', function (e) {
    if (e.pointerType === 'touch') return;
    hovering = false;
    if (!linkedVisit()) relax(); else magnify(linkedVisit().bx);
  });

  itemLayer.addEventListener('mouseover', function (e) {
    var a = e.target.closest('.timeline__item');
    if (!a || drag) return;
    var v = a.__visit;
    showTip(a, v.place.label, v.when, v.teaser);
    focusKey(v.key);
  });
  itemLayer.addEventListener('mouseout', function (e) {
    var a = e.target.closest('.timeline__item');
    if (a && !a.contains(e.relatedTarget) && armed !== a.__visit) { hideTip(); focusKey(null); }
  });
  itemLayer.addEventListener('focusin', function (e) {
    var a = e.target.closest('.timeline__item');
    if (!a) return;
    var v = a.__visit, vw = viewport.clientWidth;
    if (v.bx + offset < 40 || v.bx + offset > vw - 40) applyOffset(vw / 2 - v.bx, true);
    magnify(v.bx);
    showTip(a, v.place.label, v.when, v.teaser);
    focusKey(v.key);
  });
  itemLayer.addEventListener('focusout', function () {
    hideTip();
    focusKey(null);
    if (!hovering) relax();
  });
  // Touch: the first tap on a tile magnifies it and shows its dates; a second tap opens it.
  viewport.addEventListener('pointerdown', function (e) { lastPointer = e.pointerType; }, true);
  itemLayer.addEventListener('click', function (e) {
    var a = e.target.closest('.timeline__item');
    if (!a || lastPointer !== 'touch' || armed === a.__visit) return;
    e.preventDefault();
    var v = a.__visit;
    armed = v;
    magnify(v.bx);
    showTip(a, v.place.label, v.when, v.teaser);
    focusKey(v.key);
  });
  document.addEventListener('click', function (e) {
    if (armed && !box.contains(e.target)) { armed = null; hideTip(); focusKey(null); relax(); }
  });
  itemLayer.addEventListener('keydown', function (e) {
    var a = e.target.closest('.timeline__item');
    if (!a || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    var i = visits.indexOf(a.__visit) + (e.key === 'ArrowRight' ? 1 : -1);
    if (visits[i]) visits[i].el.focus({ preventScroll: true });
  });

  // The globe reports the pin under the pointer: highlight that place's tiles and arc,
  // and magnify its latest visit while the pointer is not on the strip.
  var linkedKey = null;
  function linkedVisit() {
    for (var i = visits.length - 1; i >= 0; i--) if (visits[i].key === linkedKey) return visits[i];
    return null;
  }
  document.addEventListener('travel:hover', function (e) {
    var key = e.detail && e.detail.key;
    linkedKey = key || null;
    box.classList.toggle('has-linked', !!key);
    visits.forEach(function (v) { v.el.classList.toggle('is-linked', v.key === key); });
    paths.forEach(function (p) { p.path.classList.toggle('is-linked', p.place.key === key); });
    homes.forEach(function (h) { h.el.classList.toggle('is-linked', h.key === key); });
    if (hovering || armed || itemLayer.contains(document.activeElement)) return;
    var v = linkedVisit();
    if (v) magnify(v.bx); else relax();
  });

  // Drag or swipe pans; two fingers pinch-zoom; Ctrl/⌘ + wheel zooms; a sideways wheel pans.
  var drag = null, pointers = {}, pinch = null;
  viewport.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointers[e.pointerId] = e.clientX;
    var ids = Object.keys(pointers);
    if (ids.length === 2) {
      pinch = { d: Math.abs(pointers[ids[0]] - pointers[ids[1]]) || 1, scale: scale };
      drag = null;
      return;
    }
    drag = { x: e.clientX, offset: offset, moved: false, id: e.pointerId };
  });
  viewport.addEventListener('pointermove', function (e) {
    if (!(e.pointerId in pointers)) return;
    pointers[e.pointerId] = e.clientX;
    if (pinch) {
      var ids = Object.keys(pointers);
      if (ids.length < 2) return;
      var d = Math.abs(pointers[ids[0]] - pointers[ids[1]]) || 1;
      var mid = (pointers[ids[0]] + pointers[ids[1]]) / 2 - viewport.getBoundingClientRect().left;
      zoomAt(pinch.scale * d / pinch.d / scale, mid);
      return;
    }
    if (!drag) return;
    var dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 5) return;
    if (!drag.moved) {
      drag.moved = true;
      armed = null;
      relax();
      hideTip();
      box.classList.add('is-dragging');
      try { viewport.setPointerCapture(drag.id); } catch (err) { /* synthetic pointer */ }
    }
    applyOffset(drag.offset + dx);
  });
  function release(e) {
    delete pointers[e.pointerId];
    if (Object.keys(pointers).length < 2) pinch = null;
    if (drag && drag.moved) {
      // Swallow the click that ends a drag, so a tile under the pointer does not open.
      viewport.addEventListener('click', function stop(ev) { ev.preventDefault(); ev.stopPropagation(); }, { capture: true, once: true });
      setTimeout(function () { box.classList.remove('is-dragging'); }, 0);
    }
    drag = null;
  }
  viewport.addEventListener('pointerup', release);
  viewport.addEventListener('pointercancel', release);
  viewport.addEventListener('wheel', function (e) {
    var px = e.clientX - viewport.getBoundingClientRect().left;
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      zoomAt(Math.exp(-e.deltaY * 0.004), px);
    } else if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      e.preventDefault();
      applyOffset(offset - e.deltaX);
    }
  }, { passive: false });

  /* -------------------------------------------------------------- start */

  function reset() {
    sizes();
    fit();
    scale = minScale;
    offset = 0;
    layout();
  }
  reset();
  var lastWidth = viewport.clientWidth, timer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (Math.abs(viewport.clientWidth - lastWidth) < 20) return;
      lastWidth = viewport.clientWidth;
      var ratio = scale / minScale;
      sizes();
      fit();
      scale = Math.max(minScale, Math.min(maxScale, minScale * ratio));
      layout();
    }, 150);
  });
})();
