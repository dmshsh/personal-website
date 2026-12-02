/* ==========================================================================
   site.js — progressive enhancement only.
   Every page is fully readable and navigable with JavaScript disabled:
   pages are pre-rendered per language at build time, the language switcher is
   a set of plain links and navigation is a plain list. This file adds the
   mobile menu, the colour-scheme toggle, the language memory and a
   motion-safe reveal animation.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var STORAGE_THEME = 'dimash.theme';
  var STORAGE_LANG = 'dimash.lang';

  /* ---------- 1. Colour scheme -------------------------------------------- */
  function safeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* private mode */ }
  }

  var storedTheme = safeGet(STORAGE_THEME);
  if (storedTheme === 'dark' || storedTheme === 'light') {
    root.setAttribute('data-theme', storedTheme);
  }

  function currentTheme() {
    var explicit = root.getAttribute('data-theme');
    if (explicit) return explicit;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  var themeToggle = document.querySelector('[data-theme-toggle]');
  if (themeToggle) {
    var syncToggle = function () {
      var isDark = currentTheme() === 'dark';
      themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      var label = isDark ? themeToggle.getAttribute('data-label-light') : themeToggle.getAttribute('data-label-dark');
      if (label) { themeToggle.setAttribute('aria-label', label); themeToggle.setAttribute('title', label); }
    };
    syncToggle();
    themeToggle.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      safeSet(STORAGE_THEME, next);
      syncToggle();
    });
  }

  /* ---------- 2. Mobile navigation ---------------------------------------- */
  var navToggle = document.querySelector('[data-nav-toggle]');
  var nav = document.getElementById('primary-navigation');
  if (navToggle && nav) {
    var setNav = function (open) {
      nav.setAttribute('data-open', open ? 'true' : 'false');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      var label = open ? navToggle.getAttribute('data-label-close') : navToggle.getAttribute('data-label-open');
      if (label) navToggle.setAttribute('aria-label', label);
    };
    setNav(false);
    navToggle.addEventListener('click', function () {
      setNav(nav.getAttribute('data-open') !== 'true');
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setNav(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.getAttribute('data-open') === 'true') {
        setNav(false);
        navToggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768) setNav(false);
    });
  }

  /* ---------- 3. Remember the chosen language ----------------------------- */
  var pageLang = root.getAttribute('lang');
  if (pageLang) safeSet(STORAGE_LANG, pageLang);

  var langLinks = document.querySelectorAll('[data-lang-link]');
  Array.prototype.forEach.call(langLinks, function (link) {
    link.addEventListener('click', function () {
      safeSet(STORAGE_LANG, link.getAttribute('data-lang-link'));
    });
  });


  /* ---------- 4. In-page fragment links ----------------------------------- */
  /* Landing on /contact.html#privacy must actually show the privacy section.
     Two things can get in the way: the browser's own fragment scroll is
     unreliable together with CSS smooth scrolling, and a section that is still
     waiting for its reveal animation would be invisible when we arrive. Both
     are handled here, and the target is focused so that screen-reader and
     keyboard users continue from the right place (this also makes the skip
     link move focus, not just the viewport). */
  function goToFragment(hash) {
    if (!hash || hash.length < 2) return;
    var target;
    try { target = document.querySelector(hash); } catch (e) { return; }
    if (!target) return;
    var section = target.closest ? target.closest('.reveal') : null;
    if (section) section.classList.add('is-visible');
    target.classList.add('is-visible');
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.scrollIntoView({ block: 'start', behavior: 'auto' });
    target.focus({ preventScroll: true });
  }

  window.addEventListener('load', function () { goToFragment(window.location.hash); });
  window.addEventListener('hashchange', function () { goToFragment(window.location.hash); });

  /* ---------- 5. Motion-safe reveal --------------------------------------- */
  /* The stylesheet keeps .reveal visible until this script marks the document
     with .js, so the page is readable when the script never loads. The script
     is deferred, which means the browser has already painted by the time it
     runs: if we simply hid every .reveal element here, the sections that are
     already on screen would flash visible, hidden, then visible again. So
     elements inside the first viewport are marked visible in the SAME
     synchronous task, and only the ones further down are animated. */
  var motionOk = !window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var targets = document.querySelectorAll('.reveal');

  if (!motionOk || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(targets, function (el) { el.classList.add('is-visible'); });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

  var fold = window.innerHeight || document.documentElement.clientHeight;
  Array.prototype.forEach.call(targets, function (el) {
    if (el.getBoundingClientRect().top < fold * 0.95) el.classList.add('is-visible');
    else observer.observe(el);
  });
}());
