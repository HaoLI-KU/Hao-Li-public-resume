/*
 * Site search: one box for every page (CV, research, publications, life).
 *
 * The header button #searchBtn (data-root = path to the site root) opens a
 * dialog; "/" or Ctrl/Cmd+K open it from anywhere. The index of the page's
 * language, assets/data/search.<lang>.json (tools/build_search.py, built from
 * the published pages only), is fetched the first time the search opens.
 * Every word must match; titles weigh more than context, context more than
 * text. Results are grouped by page, the group with the best hit first;
 * ↑ ↓ move, Enter opens, Esc closes.
 * Result text is set with textContent only.
 */
(function () {
  'use strict';

  var button = document.getElementById('searchBtn');
  if (!button || typeof window.fetch !== 'function') return;

  var zh = (document.documentElement.getAttribute('lang') || '').toLowerCase().indexOf('zh') === 0;
  var root = button.getAttribute('data-root') || '';
  var T = zh ? {
    label: '全站搜索', placeholder: '搜索简历、研究、论文、钢琴、旅行…', close: '关闭',
    idle: '输入关键词，搜索全站内容。', empty: '没有找到与“{q}”相关的内容。',
    error: '无法加载搜索索引。', hint: '↑ ↓ 选择 · Enter 打开 · Esc 关闭', more: '另有 {n} 条',
    groups: { home: '首页', research: '研究', publications: '成果', life: '生活' }
  } : {
    label: 'Search the site', placeholder: 'Search the CV, research, publications, piano, travel…', close: 'Close',
    idle: 'Type to search every page.', empty: 'No results for “{q}”.',
    error: 'The search index could not be loaded.', hint: '↑ ↓ move · Enter open · Esc close', more: '{n} more',
    groups: { home: 'Home', research: 'Research', publications: 'Publications', life: 'Life' }
  };
  var ORDER = ['home', 'research', 'publications', 'life'];
  var PER_GROUP = 6;
  var SVG = 'http://www.w3.org/2000/svg';

  var dialog, input, box, data = null, loading = null, hits = [], active = -1, timer = null;

  function normalize(value) {
    return value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function icon(name) {
    var svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    var use = document.createElementNS(SVG, 'use');
    use.setAttribute('href', '#' + name);
    svg.appendChild(use);
    return svg;
  }

  function load() {
    if (!loading) {
      loading = fetch(root + 'assets/data/search.' + (zh ? 'zh' : 'en') + '.json')
        .then(function (response) {
          if (!response.ok) throw new Error(response.status);
          return response.json();
        })
        .then(function (entries) {
          data = entries.map(function (e) {
            e.nt = normalize(e.t); e.nc = normalize(e.c); e.nx = normalize(e.x);
            return e;
          });
        });
      loading.catch(function () { loading = null; });
    }
    return loading;
  }

  /* --------------------------------------------------------------- dialog */

  function build() {
    dialog = el('dialog', 'search-dialog');
    dialog.setAttribute('aria-label', T.label);
    var inner = el('div', 'search-dialog__inner');
    var bar = el('div', 'search-dialog__bar');
    bar.appendChild(icon('i-search'));
    input = el('input', 'search-dialog__input');
    input.type = 'search';
    input.placeholder = T.placeholder;
    input.setAttribute('aria-label', T.label);
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('spellcheck', 'false');
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-controls', 'searchResults');
    input.setAttribute('aria-expanded', 'false');
    var close = el('button', 'icon-btn search-dialog__close');
    close.type = 'button';
    close.setAttribute('aria-label', T.close);
    close.appendChild(icon('i-close'));
    bar.appendChild(input);
    bar.appendChild(close);
    box = el('div', 'search-dialog__results');
    box.id = 'searchResults';
    box.setAttribute('role', 'listbox');
    box.setAttribute('aria-label', T.label);
    inner.appendChild(bar);
    inner.appendChild(box);
    inner.appendChild(el('p', 'search-dialog__hint', T.hint));
    dialog.appendChild(inner);
    document.body.appendChild(dialog);

    close.addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();         /* the backdrop */
    });
    input.addEventListener('input', function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(render, 80);
    });
    input.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        if (!hits.length) return;
        var step = event.key === 'ArrowDown' ? 1 : -1;
        setActive((active + step + hits.length) % hits.length);
      } else if (event.key === 'Enter' && active >= 0 && hits[active]) {
        event.preventDefault();
        follow(hits[active]);
      }
    });
    box.addEventListener('click', function (event) {
      var link = event.target.closest && event.target.closest('a.search-hit');
      if (!link) return;
      event.preventDefault();
      follow(link);
    });
  }

  function open() {
    if (!dialog) build();
    if (dialog.open) { input.focus(); input.select(); return; }
    dialog.showModal();
    input.focus();
    input.select();
    render();
    load().then(render, function () { message(T.error); });
  }

  function message(text) {
    hits = []; active = -1;
    box.textContent = '';
    box.appendChild(el('p', 'search-dialog__status', text));
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  }

  /* --------------------------------------------------------------- search */

  function score(e, terms, query) {
    var total = 0;
    for (var i = 0; i < terms.length; i++) {
      var t = terms[i];
      if (e.nt.indexOf(t) !== -1) total += 10;
      else if (e.nc.indexOf(t) !== -1) total += 4;
      else if (e.nx.indexOf(t) !== -1) total += 1;
      else return 0;
    }
    if (e.nt === query) total += 20;
    else if (e.nt.indexOf(query) === 0) total += 6;
    return total;
  }

  /* Text with every term wrapped in <mark>, appended to `parent`. */
  function marked(parent, text, terms) {
    var lower = text.toLowerCase();
    var ranges = [];
    terms.forEach(function (t) {
      var from = 0, at;
      while (t && (at = lower.indexOf(t, from)) !== -1) {
        ranges.push([at, at + t.length]);
        from = at + t.length;
      }
    });
    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var pos = 0;
    ranges.forEach(function (r) {
      if (r[0] < pos) return;
      if (r[0] > pos) parent.appendChild(document.createTextNode(text.slice(pos, r[0])));
      parent.appendChild(el('mark', null, text.slice(r[0], r[1])));
      pos = r[1];
    });
    if (pos < text.length) parent.appendChild(document.createTextNode(text.slice(pos)));
  }

  function snippet(e, terms) {
    var text = e.x;
    var start = text.indexOf(e.t) === 0 ? e.t.length : 0;     /* skip a repeated title */
    var lower = text.toLowerCase();
    var at = -1;
    terms.forEach(function (t) {
      var i = lower.indexOf(t, start);
      if (i !== -1 && (at === -1 || i < at)) at = i;
    });
    if (at === -1) at = start;
    var from = Math.max(start, at - 50);
    var piece = text.slice(from, from + 170).trim();
    if (!piece) return '';
    return (from > start ? '… ' : '') + piece + (from + 170 < text.length ? ' …' : '');
  }

  function render() {
    if (!box) return;
    var query = normalize(input.value);
    if (!query) { message(T.idle); return; }
    if (!data) return;                                          /* still loading */
    var terms = query.split(' ').filter(Boolean);
    var groups = {};
    data.forEach(function (e, index) {
      var s = score(e, terms, query);
      if (!s) return;
      (groups[e.g] = groups[e.g] || []).push({ e: e, s: s, i: index });
    });
    box.textContent = '';
    hits = []; active = -1;
    var rawTerms = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    /* Groups by their best hit (a title match first), then in page order. */
    var order = ORDER.filter(function (g) { return groups[g]; });
    order.forEach(function (g) { groups[g].sort(function (a, b) { return b.s - a.s || a.i - b.i; }); });
    order.sort(function (a, b) { return groups[b][0].s - groups[a][0].s || ORDER.indexOf(a) - ORDER.indexOf(b); });
    order.forEach(function (g) {
      var list = groups[g];
      var section = el('div', 'search-dialog__group');
      section.setAttribute('role', 'group');
      var head = el('p', 'search-dialog__group-title', T.groups[g] || g);
      head.appendChild(el('span', 'search-dialog__group-count', String(list.length)));
      section.appendChild(head);
      section.setAttribute('aria-label', T.groups[g] || g);
      list.slice(0, PER_GROUP).forEach(function (item) {
        var e = item.e;
        var link = el('a', 'search-hit');
        link.href = root + e.u;
        link.id = 'sr-' + hits.length;
        link.setAttribute('role', 'option');
        link.setAttribute('aria-selected', 'false');
        link.tabIndex = -1;
        var title = el('span', 'search-hit__title');
        marked(title, e.t, rawTerms);
        link.appendChild(title);
        if (e.c) link.appendChild(el('span', 'search-hit__context', e.c));
        var text = snippet(e, rawTerms);
        if (text) {
          var snip = el('span', 'search-hit__snippet');
          marked(snip, text, rawTerms);
          link.appendChild(snip);
        }
        link.addEventListener('mousemove', function () {
          var index = hits.indexOf(link);
          if (index !== active) setActive(index, true);
        });
        section.appendChild(link);
        hits.push(link);
      });
      if (list.length > PER_GROUP) {
        section.appendChild(el('p', 'search-dialog__more', T.more.replace('{n}', list.length - PER_GROUP)));
      }
      box.appendChild(section);
    });
    if (!hits.length) { message(T.empty.replace('{q}', input.value.trim())); return; }
    input.setAttribute('aria-expanded', 'true');
    setActive(0, true);
  }

  function setActive(index, quiet) {
    if (hits[active]) hits[active].setAttribute('aria-selected', 'false');
    active = index;
    var link = hits[active];
    if (!link) return;
    link.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', link.id);
    if (!quiet || index > 0) link.scrollIntoView({ block: 'nearest' });
  }

  /* A result on this very page: close and go there (a moment opens its viewer);
     elsewhere: navigate. */
  function follow(link) {
    var url = new URL(link.href, location.href);
    dialog.close();
    if (url.pathname === location.pathname && url.search === location.search && url.hash) {
      var target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (target) {
        var card = target.querySelector('.moment__card');
        if (card) { card.click(); return; }
        target.scrollIntoView({ block: 'start' });
        try { history.replaceState(null, '', url.hash); } catch (e) { /* opaque origin */ }
        return;
      }
    }
    location.href = url.href;
  }

  /* ------------------------------------------------------------- triggers */

  button.addEventListener('click', open);
  document.addEventListener('keydown', function (event) {
    var tag = (event.target && event.target.tagName) || '';
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (event.target && event.target.isContentEditable);
    if ((event.key === 'k' || event.key === 'K') && (event.metaKey || event.ctrlKey) && !event.altKey) {
      event.preventDefault();
      open();
    } else if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      open();
    }
  });
})();
