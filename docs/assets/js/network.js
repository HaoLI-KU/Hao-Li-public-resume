/*
 * Collaboration logo cloud (home section 10, International Collaborations).
 *
 * Every organisation Hao Li has worked, studied or collaborated with appears
 * as its own logo, in its own shape and colours, floating gently in three
 * loose clusters (Europe, Asia, the Americas). Hover, focus or tap a logo for
 * a card with the people and roles behind it and a link to the website.
 *
 * The facts come from the page itself: each element with data-org="<id>"
 * (positions, degrees, collaborator cards, industrial projects) adds one line
 * to that organisation's card and one unit of weight, which sets the logo's
 * size. Names, logos, regions, the website and the "mono" flag (one-colour
 * logo, shown white in dark mode) come from assets/data/orgs.json.
 *
 * Plain HTML buttons over a box, no library. The layout is deterministic and
 * settles before the first paint; the drift is a slow sine per logo, only
 * while the box is on screen, paused under the pointer and off entirely with
 * reduced motion. Without JavaScript the box stays hidden and the
 * collaborator cards below carry the section.
 */
(function () {
  'use strict';

  var box = document.querySelector('.network[data-orgs]');
  if (!box || !window.fetch) return;

  // Reserve the box now: hidden boxes never intersect, so the observer below
  // would never fire. Removed again if orgs.json cannot be loaded.
  box.classList.add('has-network');

  var zh = (document.documentElement.getAttribute('lang') || '').toLowerCase().indexOf('zh') === 0;
  var T = zh ? {
    kinds: { experience: '职位与访问', education: '教育', collaborations: '合作者', funding: '项目' },
    regions: { europe: '欧洲', asia: '亚洲', americas: '美洲' },
    types: { university: '高校', company: '企业' },
    site: '访问官网', close: '关闭',
    hint: '悬停或点按标志查看详情',
    links: function (n) { return n + ' 项关联'; }
  } : {
    kinds: { experience: 'Positions & stays', education: 'Education', collaborations: 'People', funding: 'Projects' },
    regions: { europe: 'Europe', asia: 'Asia', americas: 'Americas' },
    types: { university: 'University', company: 'Company' },
    site: 'Visit website', close: 'Close',
    hint: 'Hover or tap a logo for details',
    links: function (n) { return n + (n === 1 ? ' link' : ' links'); }
  };
  var KIND_ORDER = ['experience', 'education', 'collaborations', 'funding'];
  var REGION_ORDER = ['europe', 'asia', 'americas'];
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function html(tag, cls, parent, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    if (parent) parent.appendChild(node);
    return node;
  }
  function clean(text) { return (text || '').replace(/\s+/g, ' ').trim(); }

  // A small seeded generator, so the cloud looks the same on every visit.
  function rng(seed) {
    return function () {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
  }

  /* ------------------------------------------------ facts from the page */

  function readFacts() {
    var facts = {};
    document.querySelectorAll('[data-org]').forEach(function (item) {
      if (item.closest('.network')) return;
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

  var LABEL_H = 16;   // the short name under each logo

  function sizeNodes(nodes, f) {
    nodes.forEach(function (n) {
      var s = Math.min(78, 44 + 9 * (n.weight - 1)) * f;   // side of a square of the same area
      var ar = Math.max(0.55, Math.min(4.5, n.ratio));
      var w = s * Math.sqrt(ar), h = s / Math.sqrt(ar);
      if (h > s * 1.1) { w *= s * 1.1 / h; h = s * 1.1; }
      if (w > s * 1.75) { h *= s * 1.75 / w; w = s * 1.75; }
      n.w = w; n.h = h;
      n.bw = Math.max(w, n.labelW) + 8;      // footprint: logo + label, with a little air
      n.bh = h + LABEL_H + 6;
    });
  }

  function centres(W, H) {
    return W < 560 ? {
      europe: { x: 0.3 * W, y: 0.3 * H }, americas: { x: 0.78 * W, y: 0.24 * H }, asia: { x: 0.52 * W, y: 0.72 * H }
    } : {
      europe: { x: 0.24 * W, y: 0.46 * H }, asia: { x: 0.74 * W, y: 0.46 * H }, americas: { x: 0.5 * W, y: 0.8 * H }
    };
  }

  // Returns the summed overlap left after relaxing (0 = every logo is clear).
  function relax(nodes, W, H, f) {
    var C = centres(W, H), gap = 32 * f, padX = 14, padTop = 38, padBottom = 34;   // the bottom strip is the hint's
    var byRegion = {};
    nodes.forEach(function (n) { (byRegion[n.org.region] = byRegion[n.org.region] || []).push(n); });
    Object.keys(byRegion).forEach(function (region) {
      var c = C[region] || { x: W / 2, y: H / 2 };
      byRegion[region].sort(function (a, b) { return b.weight - a.weight || a.org.id.localeCompare(b.org.id); })
        .forEach(function (n, i) {
          // Sunflower spiral: heaviest in the middle of its cluster.
          var r = 46 * f * Math.sqrt(i), a = i * 2.39996;
          n.x = c.x + Math.cos(a) * r * 1.35;
          n.y = c.y + Math.sin(a) * r;
          n.cx = c.x; n.cy = c.y;
        });
    });
    var left = 0;
    for (var step = 0; step < 420; step++) {
      var pull = step < 260 ? 0.02 : 0;   // the last steps only separate
      nodes.forEach(function (n) {
        n.x += (n.cx - n.x) * pull;
        n.y += (n.cy - n.y) * pull;
      });
      left = 0;
      for (var i = 0; i < nodes.length; i++) {
        for (var j = i + 1; j < nodes.length; j++) {
          var a = nodes[i], b = nodes[j];
          var ox = (a.bw + b.bw) / 2 + gap - Math.abs(a.x - b.x);
          var oy = (a.bh + b.bh) / 2 + gap - Math.abs(a.y - b.y);
          if (ox <= 0 || oy <= 0) continue;
          left += Math.min(ox, oy);
          // Push apart along the axis that needs the smaller move.
          if (ox / (a.bw + b.bw) < oy / (a.bh + b.bh)) {
            var sx = (a.x < b.x || (a.x === b.x && i < j)) ? -1 : 1;
            a.x += sx * ox / 2; b.x -= sx * ox / 2;
          } else {
            var sy = (a.y < b.y || (a.y === b.y && i < j)) ? -1 : 1;
            a.y += sy * oy / 2; b.y -= sy * oy / 2;
          }
        }
      }
      nodes.forEach(function (n) {
        n.x = Math.max(padX + n.bw / 2, Math.min(W - padX - n.bw / 2, n.x));
        n.y = Math.max(padTop + n.bh / 2, Math.min(H - padBottom - n.bh / 2, n.y));
      });
    }
    return left;
  }

  function layout(nodes, W, H) {
    // Start large and shrink until every logo is clear, so the cloud fills the box.
    var f = Math.min(1.5, Math.sqrt(W * H / 420000) * 1.25);
    for (var attempt = 0; attempt < 14; attempt++) {
      sizeNodes(nodes, f);
      if (relax(nodes, W, H, f) < 0.5 * nodes.length) return;
      f *= 0.92;
    }
  }

  /* --------------------------------------------------------------- build */

  var data = null, built = false, frame = 0, visible = true, hovering = false;
  var ctl = null;   // the current cloud's card controls, for the listeners on the box

  function loadRatios(nodes, logos) {
    return Promise.all(nodes.map(function (n) {
      return new Promise(function (resolve) {
        if (!n.org.logo) { n.ratio = Math.max(1.6, n.label.length * 0.62); resolve(); return; }
        var img = new Image();
        img.onload = function () { n.ratio = img.naturalWidth / (img.naturalHeight || 1) || 1; resolve(); };
        img.onerror = function () { n.ratio = 1; n.broken = true; resolve(); };
        img.src = logos + n.org.logo;
      });
    }));
  }

  function build() {
    var facts = readFacts();
    var byId = {};
    data.orgs.forEach(function (org) { byId[org.id] = org; });
    var nodes = Object.keys(facts).filter(function (id) { return byId[id]; }).map(function (id) {
      var org = byId[id];
      var label = zh ? org.short_zh : org.short_en;
      var labelW = 0;   // 11px text; CJK glyphs are about twice as wide as Latin ones
      for (var c = 0; c < label.length; c++) labelW += label.charCodeAt(c) > 0x2e80 ? 11.5 : 6.6;
      return { org: org, facts: facts[id], weight: facts[id].length, label: label, labelW: labelW };
    });
    if (!nodes.length) return;
    var logos = box.getAttribute('data-logos');
    loadRatios(nodes, logos).then(function () { render(nodes, logos); });
  }

  function render(nodes, logos) {
    cancelAnimationFrame(frame);
    box.textContent = '';
    var W = box.clientWidth, H = box.clientHeight;
    layout(nodes, W, H);

    var cloud = html('div', 'network__cloud', box);

    // Faint region labels above each cluster.
    REGION_ORDER.forEach(function (region) {
      var list = nodes.filter(function (n) { return n.org.region === region; });
      if (!list.length) return;
      var top = Infinity, sum = 0;
      list.forEach(function (n) { top = Math.min(top, n.y - n.bh / 2); sum += n.x; });
      var label = html('span', 'network__region network__region--' + region, cloud, T.regions[region]);
      label.style.left = (sum / list.length) + 'px';
      label.style.top = Math.max(6, top - 22) + 'px';
    });

    var random = rng(20261205);
    nodes.forEach(function (n) {
      var name = zh ? n.org.name_zh : n.org.name_en;
      var b = html('button', 'nw-logo nw-logo--' + n.org.type, cloud);
      b.type = 'button';
      b.setAttribute('aria-label', name + ', ' + T.links(n.weight));
      b.setAttribute('aria-expanded', 'false');
      b.style.left = (n.x - n.bw / 2) + 'px';
      b.style.top = (n.y - n.bh / 2) + 'px';
      b.style.width = n.bw + 'px';
      b.style.height = n.bh + 'px';
      var art = html('span', 'nw-logo__art', b);
      art.style.height = n.h + 'px';
      if (n.org.logo && !n.broken) {
        var img = html('img', n.org.mono ? 'logo--mono' : '', art);
        img.src = logos + n.org.logo;
        img.alt = '';
        img.width = Math.round(n.w);
        img.height = Math.round(n.h);
        img.decoding = 'async';
        img.draggable = false;
      } else {
        var word = html('span', 'nw-logo__word', art, (n.org.short_en || '').toUpperCase());
        word.style.fontSize = Math.max(11, n.h * 0.42) + 'px';
      }
      html('span', 'nw-logo__label', b, n.label);
      b.__node = n;
      n.el = b;
      // Drift: a slow ellipse with its own period and phase.
      n.ax = 2.5 + random() * 3.5;
      n.ay = 2.5 + random() * 3.5;
      n.px = 7000 + random() * 6000;
      n.py = 8000 + random() * 6000;
      n.phx = random() * Math.PI * 2;
      n.phy = random() * Math.PI * 2;
    });

    html('p', 'network__hint', box, T.hint);
    var card = html('div', 'network__card', box);
    card.hidden = true;
    card.setAttribute('role', 'dialog');

    /* ------------------------------------------------------------ card */

    var active = null, pinned = false, hideTimer = 0;

    function fillCard(n) {
      card.textContent = '';
      var close = html('button', 'network__card-close', card, '×');
      close.type = 'button';
      close.setAttribute('aria-label', T.close);
      close.addEventListener('click', function () { var back = active && active.el; hide(); if (back) back.focus(); });
      html('span', 'network__card-type', card, T.regions[n.org.region] + ' · ' + T.types[n.org.type]);
      var title = html('h4', 'network__card-title', card, zh ? n.org.name_zh : n.org.name_en);
      title.id = 'nw-card-title';
      card.setAttribute('aria-labelledby', title.id);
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
      var r = n.el.getBoundingClientRect(), o = box.getBoundingClientRect();
      var x = r.left - o.left, y = r.top - o.top;
      var cw = card.offsetWidth, ch = card.offsetHeight;
      var left = x + r.width + 10;
      if (left + cw > W - 8) left = x - 10 - cw;
      if (left < 8) left = Math.max(8, Math.min(W - cw - 8, x + r.width / 2 - cw / 2));
      var top = Math.max(8, Math.min(H - ch - 8, y + r.height / 2 - ch / 2));
      card.style.left = left + 'px';
      card.style.top = top + 'px';
    }
    function show(n, pin) {
      clearTimeout(hideTimer);
      if (active && active !== n) {
        active.el.classList.remove('is-active');
        active.el.setAttribute('aria-expanded', 'false');
      }
      if (active !== n) fillCard(n);
      active = n;
      pinned = !!pin;
      n.el.classList.add('is-active');
      n.el.setAttribute('aria-expanded', pinned ? 'true' : 'false');
      cloud.classList.add('has-active');
      card.hidden = false;
      placeCard(n);
    }
    function hide() {
      if (!active) return;
      active.el.classList.remove('is-active');
      active.el.setAttribute('aria-expanded', 'false');
      cloud.classList.remove('has-active');
      active = null;
      pinned = false;
      card.hidden = true;
    }
    function hideSoon() {
      if (pinned) return;
      clearTimeout(hideTimer);
      hideTimer = setTimeout(hide, 220);
    }
    function nodeOf(target) {
      var b = target && target.closest ? target.closest('.nw-logo') : null;
      return b ? b.__node : null;
    }

    /* ----------------------------------------------------- interaction */

    cloud.addEventListener('pointerover', function (e) {
      if (e.pointerType !== 'mouse') return;
      var n = nodeOf(e.target);
      if (n && !(pinned && active !== n)) show(n, false);
    });
    cloud.addEventListener('pointerout', function (e) {
      if (e.pointerType !== 'mouse') return;
      var n = nodeOf(e.target);
      if (n && nodeOf(e.relatedTarget) !== n && !card.contains(e.relatedTarget)) hideSoon();
    });
    card.addEventListener('pointerenter', function () { clearTimeout(hideTimer); });
    card.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hideSoon(); });

    cloud.addEventListener('click', function (e) {
      var n = nodeOf(e.target);
      if (!n) { hide(); return; }
      if (active === n && pinned) hide(); else show(n, true);
    });
    cloud.addEventListener('focusin', function (e) {
      var n = nodeOf(e.target);
      if (n && !pinned) show(n, false);
    });
    ctl = {
      escape: function () { if (!active) return; var back = active.el; hide(); back.focus(); },
      blur: function () { if (!pinned) hide(); },
      outside: function () { if (pinned) hide(); }
    };

    /* ------------------------------------------------------------ drift */

    if (reduceMotion) return;
    box.classList.add('is-animated');
    var paused = 0, last = 0;
    function tick(t) {
      frame = requestAnimationFrame(tick);
      if (!last) last = t;
      // The clock stops while the pointer is over the box or the box is off
      // screen, so the logos hold still under the cursor and resume smoothly.
      if (hovering || !visible || document.hidden) { paused += t - last; last = t; return; }
      last = t;
      var time = t - paused;
      nodes.forEach(function (n) {
        var dx = n.ax * Math.sin(time * 2 * Math.PI / n.px + n.phx);
        var dy = n.ay * Math.sin(time * 2 * Math.PI / n.py + n.phy);
        n.el.style.transform = 'translate(' + dx.toFixed(2) + 'px, ' + dy.toFixed(2) + 'px)';
      });
      if (active && !pinned) placeCard(active);
    }
    frame = requestAnimationFrame(tick);
  }

  /* ------------------------------------------- listeners on the box */

  box.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hovering = true; });
  box.addEventListener('pointerleave', function () { hovering = false; });
  box.addEventListener('focusout', function (e) { if (ctl && !box.contains(e.relatedTarget)) ctl.blur(); });
  box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ctl) ctl.escape(); });
  document.addEventListener('pointerdown', function (e) { if (ctl && !box.contains(e.target)) ctl.outside(); });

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
    // Pause the drift while the box is off screen.
    new IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
    }).observe(box);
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
