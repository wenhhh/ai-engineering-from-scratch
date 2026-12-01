// 本分支正文默认中文；基于上游语言选择器面板结构，英文选项仅读取同步清单指定的上游原文。
(function () {
  'use strict';
  var baseLangs = Array.isArray(window.AIFS_LANGS)
    ? window.AIFS_LANGS.filter(function (l) { return l && l.code && l.code !== 'zh' && l.code !== 'zh-CN'; })
    : [{ code: 'en', native: 'English（上游原文）' }];
  var LANGS = [{ code: 'zh-CN', native: '简体中文' }].concat(baseLangs.map(function (l) {
    return l.code === 'en' ? { code: 'en', native: 'English（上游原文）' } : l;
  }));
  var RTL = {};
  LANGS.forEach(function (l) { if (l.dir === 'rtl') RTL[l.code] = 1; });
  var pickerId = 0;
  var applied = '';

  function supported(code) {
    return !!code && code !== 'en' && LANGS.some(function (l) { return l.code === code; });
  }
  function current() {
    var q = '';
    try {
      if (typeof URLSearchParams === 'function' && window.location && window.location.search) {
        q = new URLSearchParams(window.location.search).get('lang') || '';
      }
    } catch (_) {}
    if (q === 'en') return 'en';
    if (supported(q)) return q;
    if (applied) return applied;
    var saved = '';
    try { saved = window.localStorage.getItem('lang') || ''; } catch (_) {}
    if (saved === 'en') return 'en';
    return supported(saved) ? saved : 'zh-CN';
  }
  function nativeOf(code) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === code) return LANGS[i].native;
    return '简体中文';
  }
  function applyDir(code) {
    applied = supported(code) ? code : 'en';
    document.documentElement.lang = applied;
    document.documentElement.dir = RTL[applied] ? 'rtl' : 'ltr';
  }
  function englishUrl(relativePath) {
    if (current() !== 'en') return null;
    var sync = window.__AIFS_TRANSLATION;
    if (!sync || !/^[a-f0-9]{40}$/.test(sync.upstreamCommit || '')) throw new Error('missing-pinned-upstream');
    if (typeof relativePath !== 'string' || !/^(phases|certifications|projects)\//.test(relativePath)
        || /[\\?#\x00]/.test(relativePath) || relativePath.split('/').some(function (part) { return part === '..' || part === '.'; })) {
      throw new Error('invalid-source-path');
    }
    return 'https://raw.githubusercontent.com/rohitg00/ai-engineering-from-scratch/'
      + sync.upstreamCommit + '/' + relativePath.split('/').map(encodeURIComponent).join('/');
  }
  window.AIFS_currentLang = current;
  window.AIFS_applyLangDir = applyDir;
  window.AIFS_englishSourceUrl = englishUrl;
  applyDir(current());

  function alternateHrefs() {
    var hrefs = {};
    if (typeof document.querySelectorAll !== 'function' || !window.location) return hrefs;
    var links = document.querySelectorAll('link[rel="alternate"][hreflang]');
    for (var i = 0; i < links.length; i++) {
      try { hrefs[links[i].hreflang] = window.location.pathname + new URL(links[i].href).search; } catch (_) {}
    }
    return hrefs;
  }

  function mount(host) {
    pickerId += 1;
    var id = 'languagePicker' + pickerId;
    host.classList.add('lang-picker');
    host.hidden = false;
    host.innerHTML = '';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lang-picker-btn';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-controls', id + 'Panel');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span class="lang-glyph" aria-hidden="true">文A</span>'
      + '<span class="lang-current"></span><span class="lang-caret" aria-hidden="true">▾</span>';
    host.appendChild(btn);

    var panel = document.createElement('div');
    panel.id = id + 'Panel';
    panel.className = 'lang-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-labelledby', id + 'Title');
    panel.hidden = true;
    panel.innerHTML = '<div class="lang-panel-head" id="' + id + 'Title">语言</div>'
      + '<input class="lang-filter" type="text" placeholder="筛选语言…" aria-label="筛选语言"'
      + ' role="combobox" aria-autocomplete="list" aria-expanded="false"'
      + ' aria-controls="' + id + 'List">'
      + '<div class="lang-list" id="' + id + 'List" role="listbox" aria-label="语言列表"></div>';
    host.appendChild(panel);

    var currentLabel = btn.querySelector('.lang-current');
    var filter = panel.querySelector('.lang-filter');
    var list = panel.querySelector('.lang-list');
    var hrefs = alternateHrefs();

    function updateButton() {
      var label = nativeOf(current());
      currentLabel.textContent = label;
      btn.setAttribute('aria-label', '选择语言。当前语言：' + label);
    }

    function renderList(q) {
      q = (q || '').toLowerCase();
      var cur = current();
      list.innerHTML = '';
      LANGS.forEach(function (l) {
        if (q && l.native.toLowerCase().indexOf(q) < 0 && l.code.toLowerCase().indexOf(q) < 0) return;
        var href = hrefs[l.code];
        var item = document.createElement(href ? 'a' : 'button');
        if (href) {
          item.href = href;
          item.hreflang = l.code;
        } else {
          item.type = 'button';
        }
        item.className = 'lang-item' + (l.code === cur ? ' is-current' : '');
        item.id = id + 'Option-' + l.code;
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', l.code === cur ? 'true' : 'false');
        item.tabIndex = -1;
        item.dataset.code = l.code;
        item.innerHTML = '<span class="lang-tick" aria-hidden="true">'
          + (l.code === cur ? '•' : '') + '</span>'
          + '<span class="lang-native">' + l.native + '</span>'
          + '<span class="lang-code">' + l.code + '</span>';
        list.appendChild(item);
      });
    }

    function options() {
      return list.querySelectorAll('.lang-item');
    }

    function focusOption(index) {
      var items = options();
      if (!items.length) return;
      items[Math.max(0, Math.min(index, items.length - 1))].focus();
    }

    function open(optionIndex) {
      renderList('');
      filter.value = '';
      panel.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      try { document.dispatchEvent(new CustomEvent('aifs:overlayopen', { detail: { source: id } })); } catch (_) {}
      filter.setAttribute('aria-expanded', 'true');
      if (typeof optionIndex === 'number') focusOption(optionIndex < 0 ? options().length - 1 : optionIndex);
      else filter.focus();
    }

    function close(returnFocus) {
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      filter.setAttribute('aria-expanded', 'false');
      if (returnFocus) btn.focus();
    }
    function toggle() { panel.hidden ? open() : close(false); }

    function choose(code) {
      var lang = code === 'en' ? 'en' : (supported(code) ? code : 'zh-CN');
      try {
        var url = new URL(window.location.href);
        if (lang === 'zh-CN') {
          try { window.localStorage.removeItem('lang'); } catch (_) {}
          url.searchParams.delete('lang');
        } else {
          try { window.localStorage.setItem('lang', lang); } catch (_) {}
          url.searchParams.set('lang', lang);
        }
        window.history.replaceState(null, '', url);
      } catch (_) {}
      applyDir(lang);
      updateButton();
      close(true);
      if (typeof window.AIFS_onLangChange === 'function') window.AIFS_onLangChange(lang);
      try { document.dispatchEvent(new CustomEvent('aifs:lang', { detail: { lang: lang } })); } catch (_) {}
    }

    btn.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
    btn.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      e.stopPropagation();
      open(e.key === 'ArrowUp' ? -1 : 0);
    });
    filter.addEventListener('input', function () { renderList(filter.value); });
    filter.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        close(true);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        focusOption(e.key === 'ArrowUp' ? options().length - 1 : 0);
      }
    });
    list.addEventListener('keydown', function (e) {
      var item = e.target.closest('.lang-item');
      if (!item) return;
      var items = Array.prototype.slice.call(options());
      var index = items.indexOf(item);
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        close(true);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        var next = index;
        if (e.key === 'ArrowDown') next = (index + 1) % items.length;
        if (e.key === 'ArrowUp') next = (index - 1 + items.length) % items.length;
        if (e.key === 'Home') next = 0;
        if (e.key === 'End') next = items.length - 1;
        focusOption(next);
      } else if (e.key === ' ' && item.tagName === 'A') {
        e.preventDefault();
        choose(item.dataset.code);
      }
    });
    list.addEventListener('click', function (e) {
      var item = e.target.closest('.lang-item');
      if (!item) return;
      if (item.tagName === 'A' && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button)) return;
      e.preventDefault();
      choose(item.dataset.code);
    });
    document.addEventListener('click', function (e) { if (!host.contains(e.target)) close(false); });
    document.addEventListener('aifs:overlayopen', function (e) {
      if (!panel.hidden && !(e.detail && e.detail.source === id)) close(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || panel.hidden || e.defaultPrevented) return;
      e.preventDefault();
      e.stopPropagation();
      close(true);
    });

    updateButton();
    renderList('');
    applyDir(current());
  }

  function init() {
    var host = document.getElementById('langPicker');
    if (host) mount(host);
  }
  if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
