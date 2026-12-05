/*
 * Collaboration network (section 11, International Collaborations).
 *
 * Hao Li sits in the centre; every organisation he has worked, studied or
 * collaborated with sits around him as a logo disc. The facts come from the
 * page itself: each element with data-org="<id>" (positions, degrees,
 * collaborator cards, industrial projects) adds one line to that
 * organisation's card and one unit of weight to its node. Names, logos,
 * regions and types come from assets/data/orgs.json.
 *
 * Plain SVG, no library. The layout is a small force simulation with a fixed
 * seed, run to rest before the first paint, so the picture is the same on
 * every visit and nothing wobbles on screen. Built only when the section comes
 * near the viewport. Without JavaScript the box stays hidden and the
 * collaborator cards below carry the section.
 */
(function () {
  'use strict';

  var box = document.querySelector('.network[data-orgs]');
  if (!box || !window.fetch || !document.createElementNS) return;

  // Reserve the box now: hidden boxes never intersect, so the observer below
  // would never fire. Removed again if orgs.json cannot be loaded.
  box.classList.add('has-network');

  var SVGNS = 'http://www.w3.org/2000/svg';
  var zh = (document.documentElement.getAttribute('lang') || '').toLowerCase().indexOf('zh') === 0;
  var T = zh ? {
    me: '李昊',
    kinds: { experience: '职位与访问', education: '教育', collaborations: '合作者', funding: '项目' },
    regions: { europe: '欧洲', asia: '亚洲', americas: '美洲' },
    types: { university: '高校', company: '企业' },
    zoomIn: '放大', zoomOut: '缩小', reset: '显示全部', site: '官网',
    hint: '拖动平移 · Ctrl/⌘ + 滚轮或双指缩放 · 悬停或点按标志查看详情',
    links: function (n) { return n + ' 项关联'; }
  } : {
    me: 'Hao Li',
    kinds: { experience: 'Positions & stays', education: 'Education', collaborations: 'People', funding: 'Projects' },
    regions: { europe: 'Europe', asia: 'Asia', americas: 'Americas' },
    types: { university: 'University', company: 'Company' },
    zoomIn: 'Zoom in', zoomOut: 'Zoom out', reset: 'Show all', site: 'Website',
    hint: 'Drag to pan · Ctrl/⌘ + scroll or pinch to zoom · hover or tap a logo',
    links: function (n) { return n + (n === 1 ? ' link' : ' links'); }
  };
  var KIND_ORDER = ['experience', 'education', 'collaborations', 'funding'];
  var REGION_ORDER = ['europe', 'americas', 'asia'];
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(name, attrs, parent) {
    var node = document.createElementNS(SVGNS, name);
    for (var key in attrs) if (attrs[key] !== undefined) node.setAttribute(key, attrs[key]);
    if (parent) parent.appendChild(node);
    return node;
  }
  function html(tag, cls, parent, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    if (parent) parent.appendChild(node);
    return node;
  }
  function clean(text) { return (text || '').replace(/\s+/g, ' ').trim(); }

  /* ------------------------------------------------ facts from the page */

  function readFacts() {
    var facts = {};
    document.querySelectorAll('[data-org]').forEach(function (item) {
      var id = item.getAttribute('data-org');
      var section = item.closest('section[id]');
      var kind = section ? section.id : 'other';
      var title = item.querySelector('.entry__title, .collab__name, .card__title');
      var when = item.querySelector('.entry__when');
      var kicker = item.querySelector('.card__kicker');
      var text = clean(title && title.textContent);
      var date = when ? clean(when.textContent) : kicker ? clean(kicker.textContent).split(' · ')[0] : '';
      if (!text) return;
      (facts[id] = facts[id] || []).push({ kind: kind, text: text, date: date });
    });
    return facts;
  }

  /* ------------------------------------------------------------- layout */

  function layout(nodes, W, H) {
    var narrow = W < 560;
    var maxW = 1;
    nodes.forEach(function (n) { maxW = Math.max(maxW, n.weight); });
    nodes.forEach(function (n) {
      n.r = Math.min(40, 21 + 6 * (n.weight - 1)) * (narrow ? 0.8 : 1);
      // Collision radius: the disc, or half the label below it if that is wider
      // (11px text; CJK glyphs are about twice as wide as Latin ones).
      var w = 0;
      for (var c = 0; c < n.label.length; c++) w += n.label.charCodeAt(c) > 0x2e80 ? 11 : 6.2;
      n.cr = Math.max(n.r, w / 2 + 4);
    });
    var meR = narrow ? 34 : 46;
    var aspect = Math.max(1, Math.min(2.6, 1.2 * W / H));
    var rMin = meR + 60, rMax = Math.max(rMin + 40, H / 2 - 30);

    // Angular sectors per region, end to end and proportional to the number of
    // organisations: Europe on the left, the Americas below, Asia on the right.
    var groups = {};
    nodes.forEach(function (n) { (groups[n.org.region] = groups[n.org.region] || []).push(n); });
    var total = nodes.length;
    var cursor = Math.PI + Math.PI * ((groups.europe || []).length / total);
    REGION_ORDER.forEach(function (region) {
      var list = (groups[region] || []).sort(function (a, b) {
        return b.weight - a.weight || a.org.id.localeCompare(b.org.id);
      });
      var span = 2 * Math.PI * list.length / total;
      var centre = cursor - span / 2;
      cursor -= span;
      list.forEach(function (n, i) {
        // Heaviest in the middle of the sector, the rest alternating outwards.
        var slot = i === 0 ? 0 : (i % 2 ? 1 : -1) * Math.ceil(i / 2);
        n.angle = centre + slot * span / Math.max(1, list.length);
        n.dist = rMin + (rMax - rMin) * (maxW > 1 ? 1 - (n.weight - 1) / (maxW - 1) : 1) * 0.85 + (i % 2) * 18;
        n.tx = Math.cos(n.angle) * n.dist * aspect;
        n.ty = Math.sin(n.angle) * n.dist;
        n.x = n.tx; n.y = n.ty;
      });
    });

    // Relax: pull to the target, push overlapping discs (and their labels) apart.
    for (var step = 0; step < 320; step++) {
      var cool = 1 - step / 320;
      nodes.forEach(function (n) {
        n.x += (n.tx - n.x) * 0.04;
        n.y += (n.ty - n.y) * 0.04;
        var d = Math.hypot(n.x, n.y) || 1, minD = meR + n.r + 34;
        if (d < minD) { n.x *= minD / d; n.y *= minD / d; }
      });
      for (var i = 0; i < nodes.length; i++) {
        for (var j = i + 1; j < nodes.length; j++) {
          var a = nodes[i], b = nodes[j];
          var dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 0.01;
          var need = Math.max(a.r + b.r + 26, a.cr + b.cr + 8);
          if (dist < need) {
            var push = (need - dist) / 2 * (0.6 + 0.4 * cool);
            dx /= dist; dy /= dist;
            a.x -= dx * push; a.y -= dy * push;
            b.x += dx * push; b.y += dy * push;
          }
        }
      }
    }
    return meR;
  }

  /* --------------------------------------------------------------- build */

  var data = null, built = false;

  function build() {
    var facts = readFacts();
    var byId = {};
    data.orgs.forEach(function (org) { byId[org.id] = org; });
    var nodes = Object.keys(facts).filter(function (id) { return byId[id]; }).map(function (id) {
      var org = byId[id];
      return { org: org, facts: facts[id], weight: facts[id].length, label: zh ? org.short_zh : org.short_en };
    });
    if (!nodes.length) return;

    box.textContent = '';
    box.classList.add('has-network');
    var W = box.clientWidth, H = box.clientHeight;
    var meR = layout(nodes, W, H);
    var logos = box.getAttribute('data-logos');

    var svg = el('svg', { class: 'network__svg', width: W, height: H, viewBox: '0 0 ' + W + ' ' + H }, box);
    var defs = el('defs', {}, svg);
    var clip = el('clipPath', { id: 'nwMeClip', clipPathUnits: 'objectBoundingBox' }, defs);
    el('circle', { cx: 0.5, cy: 0.5, r: 0.5 }, clip);
    var view = el('g', { class: 'network__view' }, svg);
    var edgeLayer = el('g', { class: 'network__edges' }, view);
    var nodeLayer = el('g', { class: 'network__nodes' }, view);

    nodes.forEach(function (n) {
      n.edge = el('line', {
        class: 'nw-edge nw-edge--' + n.org.region,
        x1: 0, y1: 0, x2: n.x, y2: n.y,
        'stroke-width': (0.8 + 0.7 * n.weight).toFixed(1)
      }, edgeLayer);
      var name = zh ? n.org.name_zh : n.org.name_en;
      var g = el('g', {
        class: 'nw-node nw-node--' + n.org.region + ' nw-node--' + n.org.type,
        transform: 'translate(' + n.x.toFixed(1) + ' ' + n.y.toFixed(1) + ')',
        tabindex: 0, role: 'button',
        'aria-label': name + ', ' + T.links(n.weight)
      }, nodeLayer);
      g.__node = n;
      n.g = g;
      el('circle', { class: 'nw-node__disc', r: n.r }, g);
      if (n.org.logo) {
        var s = n.r * 1.32;
        el('image', {
          href: logos + n.org.logo, x: -s / 2, y: -s / 2, width: s, height: s,
          preserveAspectRatio: 'xMidYMid meet'
        }, g);
      } else {
        var abbr = el('text', {
          class: 'nw-node__abbr', 'font-size': (n.r * 0.42).toFixed(1), dy: '0.35em',
          textLength: (n.r * 1.5).toFixed(1), lengthAdjust: 'spacingAndGlyphs'
        }, g);
        abbr.textContent = (n.org.short_en || '').toUpperCase();
      }
      var label = el('text', { class: 'nw-node__label', y: n.r + 14 }, g);
      label.textContent = n.label;
    });

    var me = el('g', { class: 'nw-me' }, nodeLayer);
    el('circle', { class: 'nw-me__ring', r: meR + 4 }, me);
    el('image', {
      href: box.getAttribute('data-me'), x: -meR, y: -meR, width: 2 * meR, height: 2 * meR,
      'clip-path': 'url(#nwMeClip)', preserveAspectRatio: 'xMidYMid slice'
    }, me);
    var meLabel = el('text', { class: 'nw-me__label', y: meR + 20 }, me);
    meLabel.textContent = T.me;

    // Legend, hint, zoom buttons and the hover card are plain HTML over the SVG.
    var legend = html('ul', 'network__legend', box);
    REGION_ORDER.forEach(function (region) {
      if (!nodes.some(function (n) { return n.org.region === region; })) return;
      var li = html('li', 'network__key network__key--' + region, legend);
      html('span', 'network__swatch', li);
      li.appendChild(document.createTextNode(T.regions[region]));
    });
    ['university', 'company'].forEach(function (type) {
      var li = html('li', 'network__key network__key--' + type, legend);
      html('span', 'network__ring', li);
      li.appendChild(document.createTextNode(T.types[type]));
    });
    html('p', 'network__hint', box, T.hint);

    var zoom = html('div', 'network__zoom', box);
    function zoomButton(label, text, fn) {
      var b = html('button', 'network__zoom-btn', zoom, text);
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.title = label;
      b.addEventListener('click', fn);
      return b;
    }
    zoomButton(T.zoomIn, '+', function () { zoomBy(1.4, W / 2, H / 2); });
    zoomButton(T.zoomOut, '−', function () { zoomBy(1 / 1.4, W / 2, H / 2); });
    zoomButton(T.reset, '⤢', function () { setView(fit.k, fit.x, fit.y); });

    var card = html('div', 'network__card', box);
    card.hidden = true;

    /* ------------------------------------------------------------ view */

    var minX = -meR, maxX = meR, minY = -meR, maxY = meR + 26;
    nodes.forEach(function (n) {
      minX = Math.min(minX, n.x - n.cr - 4); maxX = Math.max(maxX, n.x + n.cr + 4);
      minY = Math.min(minY, n.y - n.r - 6); maxY = Math.max(maxY, n.y + n.r + 22);
    });
    var padTop = 18, padBottom = 46;
    var padSide = 52;   // keeps the zoom buttons (bottom right) clear of the nodes
    var fitK = Math.min(1.15, (W - 2 * padSide) / (maxX - minX), (H - padTop - padBottom) / (maxY - minY));
    var fit = {
      k: fitK,
      x: W / 2 - fitK * (minX + maxX) / 2,
      y: padTop + (H - padTop - padBottom) / 2 - fitK * (minY + maxY) / 2
    };
    var cur = { k: fit.k, x: fit.x, y: fit.y };

    function setView(k, x, y) {
      cur.k = Math.max(fit.k * 0.6, Math.min(fit.k * 4, k));
      cur.x = x; cur.y = y;
      view.setAttribute('transform', 'translate(' + cur.x.toFixed(1) + ' ' + cur.y.toFixed(1) + ') scale(' + cur.k.toFixed(4) + ')');
      if (active) placeCard(active);
    }
    function zoomBy(f, cx, cy) {
      var k = Math.max(fit.k * 0.6, Math.min(fit.k * 4, cur.k * f));
      var r = k / cur.k;
      setView(k, cx - (cx - cur.x) * r, cy - (cy - cur.y) * r);
    }
    setView(fit.k, fit.x, fit.y);

    /* ------------------------------------------------------------ card */

    var active = null, pinned = false, hideTimer = 0;

    function fillCard(n) {
      card.textContent = '';
      var head = html('div', 'network__card-head', card);
      html('span', 'network__card-type', head,
        T.regions[n.org.region] + ' · ' + T.types[n.org.type]);
      html('h4', 'network__card-title', head, zh ? n.org.name_zh : n.org.name_en);
      KIND_ORDER.forEach(function (kind) {
        var items = n.facts.filter(function (f) { return f.kind === kind; });
        if (!items.length) return;
        html('p', 'network__card-kind', card, T.kinds[kind]);
        var ul = html('ul', 'network__card-list', card);
        items.forEach(function (f) {
          var li = html('li', '', ul, f.text);
          if (f.date) html('span', 'network__card-date', li, f.date);
        });
      });
      if (n.org.url) {
        var a = html('a', 'network__card-link', card, T.site + ' →');
        a.href = n.org.url;
        a.target = '_blank';
        a.rel = 'noopener';
      }
    }
    function placeCard(n) {
      var sx = cur.x + n.x * cur.k, sy = cur.y + n.y * cur.k, r = n.r * cur.k;
      var cw = card.offsetWidth, ch = card.offsetHeight;
      var left = sx + r + 12;
      if (left + cw > W - 8) left = sx - r - 12 - cw;
      if (left < 8) left = Math.max(8, Math.min(W - cw - 8, sx - cw / 2));
      var top = Math.max(8, Math.min(H - ch - 8, sy - ch / 2));
      card.style.left = left + 'px';
      card.style.top = top + 'px';
    }
    function show(n, pin) {
      clearTimeout(hideTimer);
      if (active && active !== n) active.g.classList.remove('is-active');
      if (active !== n) { fillCard(n); }
      active = n;
      pinned = !!pin;
      n.g.classList.add('is-active');
      n.edge.classList.add('is-active');
      nodes.forEach(function (m) { if (m !== n) m.edge.classList.remove('is-active'); });
      svg.classList.add('has-active');
      card.hidden = false;
      placeCard(n);
    }
    function hide() {
      if (!active) return;
      active.g.classList.remove('is-active');
      active.edge.classList.remove('is-active');
      svg.classList.remove('has-active');
      active = null;
      pinned = false;
      card.hidden = true;
    }
    function hideSoon() {
      if (pinned) return;
      clearTimeout(hideTimer);
      hideTimer = setTimeout(hide, 220);
    }
    card.addEventListener('pointerenter', function () { clearTimeout(hideTimer); });
    card.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hideSoon(); });

    /* ----------------------------------------------------- interaction */

    var pointers = {}, drag = null, pinch = null;

    function local(e) {
      var rect = svg.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    function nodeOf(target) {
      var g = target && target.closest ? target.closest('.nw-node') : null;
      return g ? g.__node : null;
    }

    svg.addEventListener('pointerover', function (e) {
      if (e.pointerType !== 'mouse' || drag) return;
      var n = nodeOf(e.target);
      if (n && !(pinned && active !== n)) show(n, false);
    });
    svg.addEventListener('pointerout', function (e) {
      if (e.pointerType !== 'mouse') return;
      var n = nodeOf(e.target);
      if (n && nodeOf(e.relatedTarget) !== n) hideSoon();
    });

    svg.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      var p = local(e);
      pointers[e.pointerId] = p;
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
      var ids = Object.keys(pointers);
      if (ids.length === 2) {
        var a = pointers[ids[0]], b = pointers[ids[1]];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), k: cur.k, x: cur.x, y: cur.y,
                  cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
        drag = null;
        return;
      }
      drag = { node: nodeOf(e.target), sx: p.x, sy: p.y, vx: cur.x, vy: cur.y, moved: false };
      if (drag.node) { drag.nx = drag.node.x; drag.ny = drag.node.y; }
    });
    svg.addEventListener('pointermove', function (e) {
      if (!pointers[e.pointerId]) return;
      var p = local(e);
      pointers[e.pointerId] = p;
      if (pinch) {
        var ids = Object.keys(pointers);
        if (ids.length < 2) return;
        var a = pointers[ids[0]], b = pointers[ids[1]];
        var k = pinch.k * Math.hypot(a.x - b.x, a.y - b.y) / (pinch.d || 1);
        k = Math.max(fit.k * 0.6, Math.min(fit.k * 4, k));
        var cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, r = k / pinch.k;
        setView(k, cx - (pinch.cx - pinch.x) * r, cy - (pinch.cy - pinch.y) * r);
        return;
      }
      if (!drag) return;
      var dx = p.x - drag.sx, dy = p.y - drag.sy;
      if (!drag.moved && Math.hypot(dx, dy) < 4) return;
      drag.moved = true;
      box.classList.add('is-dragging');
      if (drag.node) {
        var n = drag.node;
        n.x = drag.nx + dx / cur.k;
        n.y = drag.ny + dy / cur.k;
        n.g.setAttribute('transform', 'translate(' + n.x.toFixed(1) + ' ' + n.y.toFixed(1) + ')');
        n.edge.setAttribute('x2', n.x.toFixed(1));
        n.edge.setAttribute('y2', n.y.toFixed(1));
        if (active === n) placeCard(n);
      } else {
        setView(cur.k, drag.vx + dx, drag.vy + dy);
      }
    });
    function release(e) {
      if (!pointers[e.pointerId]) return;
      delete pointers[e.pointerId];
      box.classList.remove('is-dragging');
      if (pinch) { if (Object.keys(pointers).length < 2) pinch = null; drag = null; return; }
      if (drag && !drag.moved && e.type === 'pointerup') {
        if (drag.node) {
          if (active === drag.node && pinned) hide(); else show(drag.node, true);
        } else {
          hide();
        }
      }
      drag = null;
    }
    svg.addEventListener('pointerup', release);
    svg.addEventListener('pointercancel', release);

    // Ctrl/⌘ + wheel (and trackpad pinch) zooms; a plain wheel scrolls the page.
    svg.addEventListener('wheel', function (e) {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      var p = local(e);
      zoomBy(Math.exp(-e.deltaY * 0.0022), p.x, p.y);
    }, { passive: false });

    nodeLayer.addEventListener('focusin', function (e) {
      var n = nodeOf(e.target);
      if (n) show(n, false);
    });
    nodeLayer.addEventListener('focusout', function (e) {
      var n = nodeOf(e.target);
      if (n && !card.contains(e.relatedTarget) && !pinned) hide();
    });
    box.addEventListener('keydown', function (e) {
      var n = nodeOf(e.target);
      if ((e.key === 'Enter' || e.key === ' ') && n) {
        e.preventDefault();
        show(n, true);
        var link = card.querySelector('a');
        if (link) link.focus();
      } else if (e.key === 'Escape' && active) {
        var back = active.g;
        hide();
        back.focus();
      } else if (e.target === box || n) {
        if (e.key === '+' || e.key === '=') zoomBy(1.4, W / 2, H / 2);
        else if (e.key === '-' || e.key === '_') zoomBy(1 / 1.4, W / 2, H / 2);
        else if (e.key === '0') setView(fit.k, fit.x, fit.y);
      }
    });
    document.addEventListener('pointerdown', function (e) {
      if (pinned && !box.contains(e.target)) hide();
    });
    if (!reduceMotion) box.classList.add('is-animated');
  }

  /* ------------------------------------------------------- lazy start */

  function start() {
    if (built) return;
    built = true;
    fetch(box.getAttribute('data-orgs'))
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (json) { data = json; build(); })
      .catch(function () { box.classList.remove('has-network'); });
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); start(); }
    }, { rootMargin: '400px 0px' });
    io.observe(box);
  } else {
    start();
  }

  // Rebuild after a real width change (rotation, window resize), not on scroll bars.
  var lastWidth = box.clientWidth, resizeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (!data || Math.abs(box.clientWidth - lastWidth) < 40) return;
      lastWidth = box.clientWidth;
      build();
    }, 200);
  });
})();
