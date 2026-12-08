/* Moarvex site behaviour. No dependencies.
   Four jobs: reveal sections on scroll, give the header its glass edge after
   24px, copy the quick-start command, and keep in-page anchors clear of the
   sticky header. Everything is transform, opacity or a class toggle, so no
   frame reads layout and nothing triggers reflow. Every effect has a static
   state under prefers-reduced-motion. */
(function () {
  'use strict';

  // The stylesheet keeps every section visible by default and only hides the
  // reveal targets behind this class, so a browser without scripting shows the page.
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---- scroll reveal ----------------------------------------------------- */
  /* Stagger is set once, per container, as --i. CSS turns it into
     transition-delay, so the animation itself never reads the DOM. */
  function indexGroups() {
    document.querySelectorAll('[data-stagger]').forEach(function (group) {
      var i = 0;
      group.querySelectorAll('[data-reveal]').forEach(function (el) {
        el.style.setProperty('--i', String(Math.min(i, 6)));
        i += 1;
      });
    });
  }

  function showAll() {
    document.querySelectorAll('[data-reveal]').forEach(function (el) {
      el.classList.add('is-in');
    });
  }

  function reveal() {
    indexGroups();

    if (reduce.matches || !('IntersectionObserver' in window)) {
      showAll();
      return;
    }

    var targets = document.querySelectorAll('[data-reveal]');
    /* The top margin is deliberately huge: it makes everything at or above the
       viewport count as intersecting. Without it, a fast scroll (End, a trackpad
       fling, an anchor jump) can pass a section before the observer samples it,
       leaving that section invisible for good. The bottom margin still holds the
       reveal back until the section is 10% into the viewport. */
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '9999px 0px -10% 0px', threshold: 0 });

    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---- header glass edge at 24px ---------------------------------------- */
  function header() {
    var el = document.querySelector('[data-hdr]');
    if (!el) return;
    var on = false;
    var tick = function () {
      var next = window.scrollY > 24;
      if (next === on) return;
      on = next;
      el.classList.toggle('is-scrolled', on);
    };
    tick();
    window.addEventListener('scroll', tick, { passive: true });
  }

  /* ---- copy the quick-start command ------------------------------------- */
  function copy() {
    document.querySelectorAll('[data-copy]').forEach(function (button) {
      button.addEventListener('click', function () {
        var text = button.getAttribute('data-copy') || '';
        if (!navigator.clipboard) return;
        navigator.clipboard.writeText(text).then(function () {
          var label = button.getAttribute('data-label') || button.textContent;
          button.textContent = 'Copied';
          window.setTimeout(function () { button.textContent = label; }, 1400);
        }).catch(function () {});
      });
    });
  }

  /* ---- anchors land below the sticky header ----------------------------- */
  function anchors() {
    document.addEventListener('click', function (event) {
      var link = event.target.closest && event.target.closest('a[href^="#"]');
      if (!link) return;
      var id = link.getAttribute('href').slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({
        behavior: reduce.matches ? 'auto' : 'smooth',
        block: 'start'
      });
      if (history.replaceState) history.replaceState(null, '', '#' + id);
    });
  }

  function start() {
    header();
    reveal();
    copy();
    anchors();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
