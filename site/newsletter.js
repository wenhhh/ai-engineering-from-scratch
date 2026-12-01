(function () {
  'use strict';

  const publicationUrl = 'https://thatdevopsguy.substack.com';
  let dialog;
  let trigger;

  function signupSection(variant) {
    const lesson = variant === 'lesson';
    const id = variant === 'dialog' ? 'newsletter-modal' : 'newsletter';
    const section = document.createElement('section');
    section.id = id;
    section.className = 'newsletter-section newsletter-' + variant;
    if (variant === 'home') section.classList.add('container');
    section.setAttribute('aria-labelledby', id + '-title');
    section.innerHTML = `<div class="newsletter-strip">
      <div class="newsletter-copy">
        <h2 id="${id}-title">${lesson ? 'AI 工程周报' : '从零学习 AI，把握前沿动态。'}</h2>
        <p>${lesson ? '每周一封邮件，精选 AI、DevOps 与云原生实战课程与动态更新。' : '精选实战课程、值得一试的工程工具，以及每周 AI、DevOps 与云原生核心进展。每周一封，完全免费。'}</p>
      </div>
      <div class="newsletter-signup">
        <form action="${publicationUrl}/subscribe" method="get" aria-describedby="${id}-note">
          <label class="newsletter-email-label" for="${id}-email">电子邮箱</label>
          <div class="newsletter-input-row">
            <input id="${id}-email" name="email" type="email" placeholder="请输入你的电子邮箱" autocomplete="email" required>
            <button type="submit">免费订阅 <span aria-hidden="true">↗</span></button>
          </div>
        </form>
        <p id="${id}-note" class="newsletter-note">免费订阅，可随时退订，将在 Substack 完成订阅。</p>
      </div>
    </div>`;
    return section;
  }

  function newsletterLink(label = '工程周报') {
    const link = document.createElement('a');
    link.href = publicationUrl + '/subscribe';
    link.textContent = label;
    link.dataset.newsletterOpen = '';
    if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
      link.setAttribute('aria-haspopup', 'dialog');
    }
    return link;
  }

  function addNavigation() {
    const nav = document.querySelector('.header-nav');
    if (nav && !nav.querySelector('[data-newsletter-open]')) {
      nav.insertBefore(newsletterLink(), nav.querySelector('.header-mobile-tools'));
    }
    const footer = document.querySelector('.footer-links');
    if (footer && !footer.querySelector('[data-newsletter-open]')) footer.prepend(newsletterLink());
  }

  function createDialog() {
    const element = document.createElement('dialog');
    element.className = 'newsletter-modal';
    element.setAttribute('aria-labelledby', 'newsletter-modal-title');
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'newsletter-modal-close';
    close.textContent = '关闭 ×';
    close.setAttribute('aria-label', '关闭周报订阅弹窗');
    close.autofocus = true;
    close.addEventListener('click', function () { element.close(); });
    element.append(close, signupSection('dialog'));
    element.addEventListener('click', function (event) {
      if (event.target === element) element.close();
    });
    element.addEventListener('close', function () {
      const focusTarget = trigger?.getClientRects().length ? trigger : document.querySelector('.header-menu-toggle');
      focusTarget?.focus({ preventScroll: true });
    });
    document.body.append(element);
    return element;
  }

  function enableDialog() {
    document.addEventListener('click', function (event) {
      const link = event.target.closest('a[data-newsletter-open]');
      if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
      event.preventDefault();
      trigger = link;
      if (!dialog) dialog = createDialog();
      dialog.showModal();
    });
  }

  function revealAnchor() {
    if (location.hash !== '#newsletter' && location.hash !== '#newsletter-cta') return;
    document.fonts.ready.then(function () {
      requestAnimationFrame(function () {
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start', behavior: 'instant' });
      });
    });
  }

  function addPagePlacement() {
    let page = location.pathname.split('/').pop().replace(/\.html$/, '');
    const aliases = { path: 'roadmap', prereqs: 'roadmap', docs: 'developer' };
    page = aliases[page] || page;
    if (page === 'about') {
      document.querySelector('.about')?.append(signupSection('about'));
      return;
    }
    const placements = {
      'learning-paths': ['#overview', 'after', '每周持续精进你的 AI 工程技能。', 'learning-paths-container'],
      catalog: ['.catalog-header', 'append', '每周获取实战课程与 AI 工程前沿动态。'],
      certifications: ['.cert-hero', 'after', '随 AI 工具与工程实践演进持续学习。', 'cert-container'],
      certification: ['#trackProgramNotice', 'before', '在学习计划之外继续动手构建。', 'cert-container'],
      glossary: ['.glossary-explorer', 'after', '将 AI 概念转化为实战工程技能。'],
      roadmap: ['.roadmap-workspace', 'after', '让你的学习节奏始终连接下一步实践。', 'roadmap-container'],
      developer: ['.trust-page', 'append', '追踪塑造 AI 工程领域的工具与思想。']
    };
    const placement = placements[page];
    if (!placement) return;
    const [selector, position, message, container = ''] = placement;
    const target = document.querySelector(selector);
    if (!target) return;
    const callout = document.createElement('aside');
    callout.id = 'newsletter-cta';
    callout.className = 'newsletter-callout ' + container;
    callout.setAttribute('aria-label', 'AI 工程周报');
    const row = document.createElement('div');
    row.className = 'newsletter-callout-row';
    const copy = document.createElement('p');
    copy.textContent = message;
    row.append(copy, newsletterLink('免费获取工程周报 →'));
    callout.append(row);
    target[position](callout);
  }

  function addLessonPlacement() {
    const content = document.getElementById('lessonContent');
    if (!content) return;
    function insert() {
      const next = content.querySelector('.lesson-nav-bottom');
      if (!next || content.querySelector('#newsletter')) return false;
      next.before(signupSection('lesson'));
      revealAnchor();
      return true;
    }
    if (insert()) return;
    const observer = new MutationObserver(function () {
      if (insert()) observer.disconnect();
    });
    observer.observe(content, { childList: true, subtree: true });
  }

  function initialize() {
    if (!document.querySelector('.site-header') || document.querySelector('[data-newsletter-open]')) return;
    addNavigation();
    enableDialog();
    const readers = document.querySelector('.learners-strip');
    if (readers) {
      readers.after(signupSection('home'));
      const colophon = document.querySelector('.colophon p');
      if (colophon) colophon.textContent = colophon.textContent.replace('No paywall, no signup.', 'No paywall, no account required.').replace('没有付费墙，无需注册。', '没有付费墙，无需登录账号。');
    } else {
      addPagePlacement();
      addLessonPlacement();
    }
    revealAnchor();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize);
  else initialize();
})();
