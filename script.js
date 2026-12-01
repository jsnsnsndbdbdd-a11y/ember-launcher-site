/* Ember Launcher landing page — progressive enhancement only. */
(() => {
  'use strict';

  const header = document.querySelector('.site-header');
  const nav = document.getElementById('site-nav');
  const toggle = document.querySelector('.nav-toggle');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileQuery = window.matchMedia('(max-width: 980px)');

  /* ---------- Current year ---------- */

  const year = String(new Date().getFullYear());
  document.querySelectorAll('[data-year]').forEach((node) => {
    node.textContent = year;
  });

  /* ---------- Mobile navigation ---------- */

  const isNavOpen = () => nav && nav.classList.contains('is-open');

  const closeNav = (restoreFocus = false) => {
    if (!nav || !toggle) return;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Открыть меню');
    document.body.classList.remove('nav-open');
    if (restoreFocus) toggle.focus();
  };

  const openNav = () => {
    if (!nav || !toggle) return;
    nav.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Закрыть меню');
    document.body.classList.add('nav-open');
    const firstLink = nav.querySelector('a');
    if (firstLink) firstLink.focus();
  };

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      if (isNavOpen()) closeNav(true);
      else openNav();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isNavOpen()) closeNav(true);
    });

    document.addEventListener('click', (event) => {
      if (!isNavOpen()) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      closeNav();
    });

    window.addEventListener('resize', () => {
      if (!mobileQuery.matches) closeNav();
    });
  }

  /* ---------- Smooth anchor scrolling ---------- */

  const scrollToTarget = (target) => {
    if (!target) return;
    const offset = (header ? header.offsetHeight : 0) + 12;
    const top = Math.max(
      0,
      target.getBoundingClientRect().top + window.scrollY - offset
    );
    window.scrollTo({
      top,
      behavior: reduceMotion.matches ? 'auto' : 'smooth'
    });
  };

  document.addEventListener('click', (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;

    let target;
    try {
      target = document.querySelector(hash);
    } catch {
      return;
    }
    if (!target) return;

    event.preventDefault();
    if (isNavOpen()) closeNav();
    scrollToTarget(target);

    if (window.location.hash !== hash && window.history.pushState) {
      window.history.pushState(null, '', hash);
    }

    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  window.addEventListener('popstate', () => {
    const hash = window.location.hash;
    if (!hash || hash === '#') return;
    let target;
    try {
      target = document.querySelector(hash);
    } catch {
      return;
    }
    scrollToTarget(target);
  });

  /* ---------- Scroll reveal ---------- */

  // Content stays visible unless this script can actually observe it. The
  // `.reveal-init` class is added only when IntersectionObserver is available.
  const revealNodes = Array.from(document.querySelectorAll('.reveal'));

  if (revealNodes.length && !reduceMotion.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, instance) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          instance.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );

    revealNodes.forEach((node) => {
      node.classList.add('reveal-init');
      observer.observe(node);
    });
  }
})();
