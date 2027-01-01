/* ==========================================================================
   Hao Li — Academic CV
   Progressive enhancements: theme, navigation, scrollspy, filters, counters
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (selector, context) { return (context || document).querySelector(selector); };
  var $$ = function (selector, context) { return Array.prototype.slice.call((context || document).querySelectorAll(selector)); };

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var THEME_KEY = 'cv-theme';
  var metaTheme = $('meta[name="theme-color"]');
  var themeToggle = $('#themeToggle');
  var header = $('#siteHeader');
  var nav = $('#siteNav');
  var menuToggle = $('#menuToggle');
  var progressBar = $('#scrollBar');
  var toTop = $('#toTop');
  var toastEl = $('#toast');
  var toastTimer = null;

  /* ------------------------------------------------------------- strings */

  /* UI text set by script. The page language (<html lang>) picks the table. */
  var STRINGS = {
    en: {
      themeToLight: 'Switch to light theme',
      themeToDark: 'Switch to dark theme',
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
      allYears: 'All years',
      allThemes: 'All themes',
      filterTheme: 'Filter by theme',
      nMoments: function (n) { return n + (n === 1 ? ' moment' : ' moments'); },
      nNotes: function (n) { return n + (n === 1 ? ' note' : ' notes'); },
      showAll: function (n) { return 'Show all ' + n; },
      filterYear: 'Filter by year',
      showing: function (shown, total, label) { return 'Showing ' + shown + ' of ' + total + ' · ' + label; },
      copied: function (email) { return 'Email address copied: ' + email; },
      copyFailed: function (email) { return 'Could not copy — email is ' + email; },
      playVideo: 'Play video',
      photo: function (i, n) { return 'Photo ' + i + ' of ' + n; },
      labels: {
        journal: 'journal articles',
        review: 'preprints under review',
        books: 'book contributions',
        invited: 'invited talks',
        conference: 'conference papers',
        talks: 'oral presentations'
      }
    },
    zh: {
      themeToLight: '切换到浅色主题',
      themeToDark: '切换到深色主题',
      menuOpen: '打开菜单',
      menuClose: '关闭菜单',
      allYears: '全部年份',
      allThemes: '全部主题',
      filterTheme: '按主题筛选',
      nMoments: function (n) { return n + ' 个瞬间'; },
      nNotes: function (n) { return n + ' 篇笔记'; },
      showAll: function (n) { return '展开全部 ' + n + ' 个'; },
      filterYear: '按年份筛选',
      showing: function (shown, total, label) { return '显示 ' + shown + ' / ' + total + ' · ' + label; },
      copied: function (email) { return '邮箱地址已复制：' + email; },
      copyFailed: function (email) { return '复制失败，邮箱为 ' + email; },
      playVideo: '播放视频',
      photo: function (i, n) { return '照片 ' + i + ' / ' + n; },
      labels: {
        journal: '期刊论文',
        review: '在审论文',
        books: '专著章节',
        invited: '受邀报告',
        conference: '会议论文',
        talks: '口头报告'
      }
    }
  };
  var T = STRINGS[(root.getAttribute('lang') || 'en').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'];

  /* ---------------------------------------------------------------- utils */

  function normalize(value) {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ');
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2200);
  }

  /* ---------------------------------------------------------------- theme */

  function syncThemeUI(theme) {
    var dark = theme === 'dark';
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(dark));
      themeToggle.setAttribute('aria-label', dark ? T.themeToLight : T.themeToDark);
    }
    if (metaTheme) metaTheme.setAttribute('content', dark ? '#0d1211' : '#f7f6f2');
  }

  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* ignore */ }
    syncThemeUI(theme);
  }

  syncThemeUI(root.getAttribute('data-theme') || 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* -------------------------------------------------------- mobile menu */

  function setMenu(open) {
    if (!nav || !menuToggle) return;
    nav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? T.menuClose : T.menuOpen);
    var use = menuToggle.querySelector('use');
    if (use) use.setAttribute('href', open ? '#i-close' : '#i-menu');
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', function () {
      setMenu(nav.classList.contains('is-open') === false);
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (!nav.classList.contains('is-open')) return;
      if (!event.target.closest('.site-header')) setMenu(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 960 && nav.classList.contains('is-open')) setMenu(false);
    });
  }

  /* ------------------------------------------------------- scrollspy + UI */

  /* Section rail for narrow windows: a copy of the table of contents that
     collapses to a column of ticks. Built before the scroll-spy collects its
     links, so the ticks and titles are highlighted with the rest. */
  var tocList = $('.toc__list');
  if (tocList) {
    var rail = document.createElement('nav');
    var tocTitle = $('.toc__title');
    var railLabel = tocTitle ? tocTitle.textContent : 'On this page';
    rail.className = 'toc-rail';
    rail.setAttribute('aria-label', railLabel);
    var railHandle = document.createElement('button');
    railHandle.type = 'button';
    railHandle.className = 'toc-rail__handle';
    railHandle.setAttribute('aria-expanded', 'false');
    railHandle.setAttribute('aria-controls', 'tocRailPanel');
    railHandle.setAttribute('aria-label', railLabel);
    var railPanel = document.createElement('div');
    railPanel.className = 'toc-rail__panel';
    railPanel.id = 'tocRailPanel';
    if (tocTitle) {
      var railTitle = tocTitle.cloneNode(true);
      railTitle.classList.add('toc-rail__title');
      railPanel.appendChild(railTitle);
    }
    var railList = tocList.cloneNode(true);
    railPanel.appendChild(railList);
    $$('a[data-spy]', tocList).forEach(function (link) {
      if (link.hidden) return;                 /* a section hidden until it has content */
      var tick = document.createElement('span');
      tick.className = 'toc-rail__tick';
      tick.setAttribute('data-spy', link.getAttribute('data-spy'));
      tick.setAttribute('aria-hidden', 'true');
      railHandle.appendChild(tick);
    });
    rail.appendChild(railHandle);
    rail.appendChild(railPanel);
    document.body.appendChild(rail);

    var railTimer = 0;
    var setRail = function (open) {
      clearTimeout(railTimer);
      rail.classList.toggle('is-open', open);
      railHandle.setAttribute('aria-expanded', String(open));
    };
    var canHover = window.matchMedia('(hover: hover)').matches;
    if (canHover) {
      rail.addEventListener('mouseenter', function () { setRail(true); });
      rail.addEventListener('mouseleave', function () {
        railTimer = setTimeout(function () { setRail(false); }, 250);
      });
    }
    rail.addEventListener('focusin', function () { setRail(true); });
    rail.addEventListener('focusout', function (event) {
      if (!rail.contains(event.relatedTarget)) setRail(false);
    });
    railHandle.addEventListener('click', function () {
      if (!canHover) setRail(!rail.classList.contains('is-open'));
    });
    railList.addEventListener('click', function (event) {
      if (event.target.closest('a')) { setRail(false); railHandle.blur(); }
    });
    document.addEventListener('click', function (event) {
      if (!rail.contains(event.target)) setRail(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && rail.classList.contains('is-open')) { setRail(false); railHandle.focus(); }
    });
  }

  var sections = $$('.section[id]').filter(function (section) { return !section.hidden; });
  var spyLinks = $$('[data-spy]');
  var activeId = null;

  function setActive(id) {
    if (!id || id === activeId) return;
    activeId = id;
    spyLinks.forEach(function (link) {
      var on = link.getAttribute('data-spy') === id;
      link.classList.toggle('is-active', on);
      if (on) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateSpy() {
    if (!sections.length) return;
    var offset = 130;
    var current = sections[0].id;
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= offset) current = section.id;
    });
    var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) current = sections[sections.length - 1].id;
    setActive(current);
  }

  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var y = window.scrollY;
      var max = document.documentElement.scrollHeight - window.innerHeight;

      if (header) header.classList.toggle('is-stuck', y > 8);
      if (progressBar) progressBar.style.width = (max > 0 ? Math.min(y / max, 1) * 100 : 0) + '%';
      if (toTop) toTop.classList.toggle('is-visible', y > 640);

      updateSpy();
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  setActive(sections.length ? sections[0].id : null);

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  var printBtn = $('#printBtn');
  if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

  /* ------------------------------------------------------------ counters */

  function formatNumber(value, comma) {
    return comma ? value.toLocaleString('en-US') : String(value);
  }

  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var comma = el.getAttribute('data-format') === 'comma';
    if (isNaN(target)) return;

    if (reduceMotion) {
      el.textContent = formatNumber(target, comma);
      return;
    }

    var start = null;
    var duration = 1300;

    function frame(timestamp) {
      if (start === null) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatNumber(Math.round(target * eased), comma);
      if (progress < 1) window.requestAnimationFrame(frame);
    }

    window.requestAnimationFrame(frame);
  }

  var stats = $('.stats');
  var counters = $$('[data-count]');

  if (stats && counters.length) {
    if ('IntersectionObserver' in window && !reduceMotion) {
      var counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          counters.forEach(animateCounter);
          counterObserver.disconnect();
        });
      }, { threshold: 0.35 });
      counterObserver.observe(stats);
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* Printing must never capture a number mid-animation. */
  window.addEventListener('beforeprint', function () {
    counters.forEach(function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10);
      if (!isNaN(target)) {
        el.textContent = formatNumber(target, el.getAttribute('data-format') === 'comma');
      }
    });
  });

  /* -------------------------------------------------------- publications */

  var tabs = $$('.tab');
  var panels = $$('.pub-panel');
  var searchInput = $('#pubSearch');
  var searchWrap = $('#searchWrap');
  var searchClear = $('#searchClear');
  var yearFilter = $('#yearFilter');
  var firstOnly = $('#firstOnly');
  var firstWrap = $('#firstToggleWrap');
  var countEl = $('#pubCount');
  var resetBtn = $('#resetFilters');
  var activeTab = 'journal';

  var labels = T.labels;

  function panelFor(name) {
    return panels.filter(function (p) { return p.getAttribute('data-panel') === name; })[0] || null;
  }

  function itemsFor(panel) {
    return $$('.pub, .talk', panel);
  }

  function populateYears(panel) {
    if (!yearFilter) return;
    var years = [];
    itemsFor(panel).forEach(function (item) {
      var year = item.getAttribute('data-year');
      if (year && years.indexOf(year) === -1) years.push(year);
    });
    years.sort(function (a, b) { return Number(b) - Number(a); });

    yearFilter.innerHTML = '';
    var allOption = document.createElement('option');
    allOption.value = '';
    allOption.textContent = T.allYears;
    yearFilter.appendChild(allOption);
    years.forEach(function (year) {
      var option = document.createElement('option');
      option.value = year;
      option.textContent = year;
      yearFilter.appendChild(option);
    });

    yearFilter.value = '';
    yearFilter.hidden = years.length < 2;
  }

  function applyFilters() {
    var panel = panelFor(activeTab);
    if (!panel || !searchInput) return;

    var query = normalize(searchInput.value.trim());
    var year = yearFilter ? yearFilter.value : '';
    var first = firstOnly ? firstOnly.checked : false;
    var items = itemsFor(panel);
    var shown = 0;

    items.forEach(function (item) {
      var ok = true;

      if (query && normalize(item.textContent).indexOf(query) === -1) ok = false;
      if (ok && year && item.getAttribute('data-year') !== year) ok = false;
      if (ok && first && item.getAttribute('data-first') !== '1') ok = false;

      item.classList.toggle('is-hidden', !ok);
      if (ok) shown += 1;
    });

    if (activeTab === 'talks') {
      $$('.talk-year', panel).forEach(function (group) {
        var visible = $$('.talk', group).some(function (talk) {
          return !talk.classList.contains('is-hidden');
        });
        group.classList.toggle('is-empty', !visible);
      });
    }

    var empty = $('[data-empty]', panel);
    if (empty) empty.classList.toggle('is-visible', shown === 0);

    if (countEl) {
      countEl.textContent = T.showing(shown, items.length, labels[activeTab] || '');
    }
  }

  function activateTab(name, focusTab) {
    activeTab = name;

    tabs.forEach(function (tab) {
      var on = tab.getAttribute('data-tab') === name;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      if (on && focusTab) tab.focus();
    });

    panels.forEach(function (panel) {
      var on = panel.getAttribute('data-panel') === name;
      panel.classList.toggle('is-active', on);
    });

    var panel = panelFor(name);
    if (!panel) return;

    if (searchInput) {
      searchInput.value = '';
      if (searchWrap) searchWrap.classList.remove('has-value');
    }
    if (firstOnly) firstOnly.checked = false;

    if (firstWrap) firstWrap.hidden = !panel.querySelector('[data-first]');

    populateYears(panel);
    applyFilters();
  }

  if (tabs.length && panels.length) {
    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activateTab(tab.getAttribute('data-tab'), false);
      });

      tab.addEventListener('keydown', function (event) {
        var next = null;

        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;

        if (next === null) return;
        event.preventDefault();
        activateTab(tabs[next].getAttribute('data-tab'), true);
      });
    });

    /* A result of the site search (search.js) links here as ?tab=<panel>&q=<title>:
       open that tab, filtered to the paper. */
    var params = new URLSearchParams(location.search);
    if (params.get('tab') && panelFor(params.get('tab'))) activeTab = params.get('tab');
    activateTab(activeTab, false);
    if (params.get('q') && searchInput) {
      searchInput.value = params.get('q');
      if (searchWrap) searchWrap.classList.add('has-value');
      applyFilters();
    }
  }

  var debounceTimer = null;

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      if (searchWrap) searchWrap.classList.toggle('has-value', searchInput.value.length > 0);
      window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(applyFilters, 120);
    });

    searchInput.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        searchInput.value = '';
        if (searchWrap) searchWrap.classList.remove('has-value');
        applyFilters();
      }
    });
  }

  if (searchClear) {
    searchClear.addEventListener('click', function () {
      if (!searchInput) return;
      searchInput.value = '';
      if (searchWrap) searchWrap.classList.remove('has-value');
      searchInput.focus();
      applyFilters();
    });
  }

  if (yearFilter) yearFilter.addEventListener('change', applyFilters);
  if (firstOnly) firstOnly.addEventListener('change', applyFilters);

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      if (searchInput) searchInput.value = '';
      if (searchWrap) searchWrap.classList.remove('has-value');
      if (yearFilter) yearFilter.value = '';
      if (firstOnly) firstOnly.checked = false;
      applyFilters();
    });
  }

  /* --------------------------------------------------------- copy email */

  var copyEmailBtn = $('#copyEmail');

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', function () {
      var email = copyEmailBtn.getAttribute('data-email') || 'hli@sdu.dk';

      function done(success) {
        showToast(success ? T.copied(email) : T.copyFailed(email));
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(function () { done(true); }, function () {
          done(fallbackCopy(email));
        });
      } else {
        done(fallbackCopy(email));
      }
    });
  }

  /* --------------------------------------------------------- media dialog */

  /* One native <dialog> per page shows project media and trip photos. */
  var dialog = $('#mediaDialog');
  var dialogTitle = dialog ? $('.media-dialog__title', dialog) : null;
  var dialogBody = dialog ? $('.media-dialog__body', dialog) : null;
  var dialogReturn = null;
  var photoList = [];
  var photoIndex = -1;
  var momentIndex = -1;          /* the open moment, among the visible ones (home pages) */

  function quietVideos(scope) {
    $$('video', scope).forEach(function (video) {
      if (reduceMotion) {
        video.removeAttribute('autoplay');
        video.autoplay = false;
        video.controls = true;
      }
    });
  }

  function openDialog(title, content, isPhoto) {
    if (!dialog || typeof dialog.showModal !== 'function') return false;
    dialogTitle.textContent = title;
    dialogBody.innerHTML = '';
    dialogBody.appendChild(content);
    dialog.classList.toggle('media-dialog--photo', Boolean(isPhoto));
    quietVideos(dialogBody);
    if (!dialog.open) {
      dialogReturn = document.activeElement;
      dialog.showModal();
      root.classList.add('has-dialog');
    }
    dialogBody.scrollTop = 0;
    return true;
  }

  if (dialog) {
    dialog.addEventListener('close', function () {
      dialogBody.innerHTML = '';
      photoIndex = -1;
      if (momentIndex >= 0 && location.hash.indexOf('#m-') === 0) {
        try { window.history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* opaque origin */ }
      }
      momentIndex = -1;
      root.classList.remove('has-dialog');
      if (dialogReturn && typeof dialogReturn.focus === 'function') dialogReturn.focus();
    });
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog || event.target.closest('[data-dialog-close]')) dialog.close();
    });
    dialog.addEventListener('keydown', function (event) {
      if (momentIndex >= 0 && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
        event.preventDefault();
        var shown = visibleMoments();
        var step = event.key === 'ArrowRight' ? 1 : -1;
        openMoment(shown[(momentIndex + step + shown.length) % shown.length]);
        return;
      }
      if (photoIndex < 0) return;
      if (event.key === 'ArrowRight') { event.preventDefault(); showPhoto(photoIndex + 1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); showPhoto(photoIndex - 1); }
    });
  }

  /* ------------------------------------------------------ research cards */

  $$('.project').forEach(function (card) {
    var trigger = $('.project__media', card);
    var more = $('template.project__more', card);
    var title = $('.project__title', card);
    if (!trigger || !more || !title) return;
    trigger.addEventListener('click', function () {
      openDialog(title.textContent, more.content.cloneNode(true), false);
    });
  });

  /* ------------------------------------------------------- home moments */

  /*
   * Home pages (places/<key>/), and living pages with their notes: a grid of dated moments, li.moment >
   * button.moment__card + template.moment__more. A card opens the dialog with
   * the full text and photos; ← / → step through the visible moments; a link
   * to #m-<date> opens that moment; chips (built here) filter the cards.
   */
  var moments = $$('li.moment');

  function visibleMoments() { return moments.filter(function (li) { return !li.hidden; }); }

  function openMoment(li) {
    var title = $('.moment__title', li);
    var more = $('template.moment__more', li);
    if (!li || !title || !more) return;
    if (openDialog(title.textContent, more.content.cloneNode(true), false)) {
      momentIndex = visibleMoments().indexOf(li);
      try { window.history.replaceState(null, '', '#' + li.id); } catch (e) { /* opaque origin */ }
    }
  }

  moments.forEach(function (li) {
    var card = $('.moment__card', li);
    if (card) card.addEventListener('click', function () { openMoment(li); });
  });

  /* Filters: a row of year chips and, when the build lists themes
   * (data-themes="key:label|…"), a row of theme chips. Both apply together; a
   * chip that would leave nothing is disabled. Cards stand in period groups: an
   * older group starts folded to FOLD moments when that hides at least two, and
   * a filter opens it. */
  var FOLD = 3;
  var momentBox = $('.moments');
  var momentCount = momentBox && momentBox.getAttribute('data-unit') === 'note' ? T.nNotes : T.nMoments;
  var momentGroups = $$('.moment-group').map(function (box) {
    return { box: box, items: $$('li.moment', box), count: $('.moment-group__count', box), open: true };
  });
  var momentPick = { year: '', theme: '' };

  function momentFits(li, year, theme) {
    return (!year || li.getAttribute('data-year') === year) &&
      (!theme || (li.getAttribute('data-themes') || '').split(' ').indexOf(theme) >= 0);
  }

  function showMoments() {
    moments.forEach(function (li) { li.hidden = !momentFits(li, momentPick.year, momentPick.theme); });
    momentGroups.forEach(function (group) {
      var shown = group.items.filter(function (li) { return !li.hidden; }).length;
      group.box.hidden = !shown;
      if (group.count) group.count.textContent = momentCount(shown);
      group.box.classList.toggle('is-folded', !group.open && !momentPick.year && !momentPick.theme);
    });
    $$('.moments__chips .moments__chip').forEach(function (chip) {
      var kind = chip.getAttribute('data-kind');
      var value = chip.getAttribute('data-value');
      chip.setAttribute('aria-pressed', String(momentPick[kind] === value));
      chip.disabled = !moments.some(function (li) {
        return kind === 'year' ? momentFits(li, value, momentPick.theme) : momentFits(li, momentPick.year, value);
      });
    });
  }

  function momentChips(kind, label, options) {
    var row = document.createElement('div');
    row.className = 'moments__chips';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', label);
    options.forEach(function (option) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'moments__chip';
      button.textContent = option[1];
      button.setAttribute('data-kind', kind);
      button.setAttribute('data-value', option[0]);
      button.addEventListener('click', function () {
        momentPick[kind] = option[0];
        showMoments();
      });
      row.appendChild(button);
    });
    momentBox.insertBefore(row, momentGroups[0].box);
  }

  if (momentBox && momentGroups.length) {
    var momentYears = [];
    moments.forEach(function (li) {
      var year = li.getAttribute('data-year');
      if (momentYears.indexOf(year) < 0) momentYears.push(year);
    });
    if (momentYears.length > 1) {
      momentChips('year', T.filterYear, [['', T.allYears]].concat(momentYears.map(function (y) { return [y, y]; })));
    }
    var momentThemes = momentBox.getAttribute('data-themes');
    if (momentThemes) {
      momentChips('theme', T.filterTheme, [['', T.allThemes]].concat(momentThemes.split('|').map(function (t) {
        return t.split(':');
      })));
    }
    momentGroups.forEach(function (group, index) {
      if (!index || group.items.length <= FOLD + 1) return;
      group.open = false;
      var more = document.createElement('button');
      more.type = 'button';
      more.className = 'moments__chip moment-group__more';
      more.textContent = T.showAll(group.items.length);
      more.addEventListener('click', function () {
        group.open = true;
        more.remove();
        showMoments();
        $('.moment__card', group.items[FOLD]).focus();
      });
      group.box.appendChild(more);
    });
    showMoments();
  }

  if (location.hash.indexOf('#m-') === 0) {
    var linked = document.getElementById(location.hash.slice(1));
    if (linked && linked.classList.contains('moment')) openMoment(linked);
  }

  /* Card animations load and loop only while the card is on screen. */
  var cardMedia = $$('.project__media[data-video]');

  if (cardMedia.length && !reduceMotion && 'IntersectionObserver' in window) {
    var videoObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var box = entry.target;
        var video = $('video', box);
        if (entry.isIntersecting) {
          if (!video) {
            video = document.createElement('video');
            video.muted = true;
            video.loop = true;
            video.playsInline = true;
            video.setAttribute('muted', '');
            video.setAttribute('playsinline', '');
            video.setAttribute('aria-hidden', 'true');
            video.preload = 'auto';
            video.src = box.getAttribute('data-video');
            video.addEventListener('playing', function () { video.classList.add('is-ready'); });
            box.insertBefore(video, $('.project__count', box));
          }
          var playing = video.play();
          if (playing && playing.catch) playing.catch(function () { /* autoplay refused */ });
        } else if (video) {
          video.pause();
        }
      });
    }, { rootMargin: '150px 0px', threshold: 0.1 });
    cardMedia.forEach(function (box) { videoObserver.observe(box); });
  }

  /* ------------------------------------------------------ piano composers */

  /* The composers work as buttons: each opens its panel of pieces, one at a time.
     Without JavaScript they are plain links and every panel is visible. */
  var composers = $$('a.composer').map(function (button) {
    var panel = document.getElementById(button.getAttribute('href').slice(1));
    button.setAttribute('role', 'button');
    button.setAttribute('aria-controls', panel.id);
    return { button: button, panel: panel };
  });

  function showComposer(id) {
    composers.forEach(function (c) {
      var open = c.panel.id === id;
      /* A closing panel stops its music: the player gives way to its thumbnail. */
      if (!open && !c.panel.hidden) $$('.yt iframe', c.panel).forEach(function (frame) {
        frame.parentNode.parentNode.replaceChild(frame.parentNode.ytLink, frame.parentNode);
      });
      c.panel.hidden = !open;
      c.button.setAttribute('aria-expanded', String(open));
    });
  }

  function composerFromHash() {
    var linked = composers.filter(function (c) { return '#' + c.panel.id === location.hash; })[0];
    if (!linked) return false;
    showComposer(linked.panel.id);
    /* Stop at the row of drawings, so the choice and its videos are both in view. */
    $('.composer-row').scrollIntoView({ block: 'start' });
    return true;
  }

  if (composers.length) {
    composers.forEach(function (c) {
      c.button.addEventListener('click', function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        var open = c.panel.hidden;
        showComposer(open ? c.panel.id : '');
        history.replaceState(null, '', open ? '#' + c.panel.id : location.pathname + location.search);
      });
      c.button.addEventListener('keydown', function (event) {
        if (event.key === ' ') { event.preventDefault(); c.button.click(); }
      });
    });
    window.addEventListener('hashchange', composerFromHash);
    if (!composerFromHash()) showComposer($('a.composer[data-open]').getAttribute('href').slice(1));
  }

  /* --------------------------------------------------- YouTube on click */

  /* Nothing is requested from YouTube until the visitor presses play. */
  $$('a.yt[data-yt]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      var frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(link.getAttribute('data-yt')) +
        '?autoplay=1&rel=0&playsinline=1';
      frame.title = link.getAttribute('data-title') || T.playVideo;
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      var box = document.createElement('div');
      box.className = link.className;
      box.ytLink = link;
      box.appendChild(frame);
      link.parentNode.replaceChild(box, link);
      frame.focus();
    });
  });

  /* ------------------------------------------------- trip photo viewer */

  photoList = $$('.photo-grid [data-full]');

  function showPhoto(index) {
    if (!photoList.length) return;
    photoIndex = (index + photoList.length) % photoList.length;
    var button = photoList[photoIndex];
    var thumb = $('img', button);
    var caption = button.getAttribute('data-caption') || '';
    var grid = document.createElement('div');
    grid.className = 'media-grid';
    var figure = document.createElement('figure');
    var img = document.createElement('img');
    img.src = button.getAttribute('data-full');
    img.alt = thumb ? thumb.alt : caption;
    figure.appendChild(img);
    if (caption) {
      var figcaption = document.createElement('figcaption');
      figcaption.textContent = caption;
      figure.appendChild(figcaption);
    }
    grid.appendChild(figure);
    openDialog(T.photo(photoIndex + 1, photoList.length), grid, true);
  }

  photoList.forEach(function (button, index) {
    button.addEventListener('click', function (event) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (dialog && typeof dialog.showModal === 'function') event.preventDefault();
      showPhoto(index);
    });
  });

  /* --------------------------------------------- journal cover wall */

  /*
   * Peer review: on wide screens each journal gets its cover (li[data-journal],
   * assets/media/journals/<id>.jpg), the official logo of a venue without a
   * printed cover (li[data-journal][data-cover-kind="logo"], <id>.png, on a
   * white card), or, while no official image exists, a designed tile
   * (li[data-tile] = publisher). Covers are inserted only when the wide layout first applies,
   * so narrow screens never download them; the text list is the markup.
   */
  var journalGrid = document.querySelector('.journal-grid[data-covers]');
  if (journalGrid && window.matchMedia) {
    var wideQuery = window.matchMedia('screen and (min-width: 821px)');
    var buildCovers = function () {
      if (!wideQuery.matches || journalGrid.classList.contains('journal-grid--covers')) return;
      var base = journalGrid.getAttribute('data-covers');
      $$('li', journalGrid).forEach(function (item) {
        var link = item.querySelector('a');
        if (!link) return;
        var cover = document.createElement('span');
        cover.className = 'journal__cover';
        cover.setAttribute('aria-hidden', 'true');
        var id = item.getAttribute('data-journal');
        if (id) {
          var isLogo = item.getAttribute('data-cover-kind') === 'logo';
          if (isLogo) cover.className += ' journal__cover--logo';
          var img = document.createElement('img');
          img.src = base + id + (isLogo ? '.png' : '.jpg');
          img.alt = '';
          img.width = 120;
          img.height = 160;
          img.loading = 'lazy';
          img.decoding = 'async';
          cover.appendChild(img);
        } else {
          cover.className += ' journal__cover--tile';
          var name = document.createElement('b');
          name.textContent = link.textContent;
          var publisher = document.createElement('small');
          publisher.textContent = item.getAttribute('data-tile') || '';
          cover.appendChild(name);
          cover.appendChild(publisher);
        }
        link.insertBefore(cover, link.firstChild);
      });
      journalGrid.classList.add('journal-grid--covers');
    };
    buildCovers();
    if (wideQuery.addEventListener) wideQuery.addEventListener('change', buildCovers);
    else if (wideQuery.addListener) wideQuery.addListener(buildCovers);
  }

  /* --------------------------------------------------- small utilities */

  /*
   * In-page anchors are scrolled by script instead of relying on the browser's
   * default fragment navigation. Sandboxed previews (sandbox="allow-scripts",
   * opaque origin, as used by some editor HTML previews) silently drop
   * "#section" navigations, so plain hrefs do nothing there. scrollIntoView() is a plain
   * DOM operation and works everywhere; the hash is still updated when the
   * environment allows it.
   */
  function goToAnchor(hash) {
    var target = document.getElementById(hash.slice(1));
    if (!target) return false;
    target.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start'
    });
    try {
      window.history.replaceState(null, '', hash);
    } catch (e) {
      /* Same-document history writes may be refused in an opaque origin. */
    }
    return true;
  }

  $$('a[href^="#"]').forEach(function (link) {
    var href = link.getAttribute('href');
    if (!href || href.length <= 1) return;

    link.addEventListener('click', function (event) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      setMenu(false);
      if (goToAnchor(href)) event.preventDefault();
    });
  });

  /* Keep the current section highlighted after the page is restored from bfcache. */
  window.addEventListener('pageshow', function () {
    onScroll();
  });
})();
