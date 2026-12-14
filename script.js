(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- mobile navigation ---------- */
  var toggle = $('.nav-toggle');
  var nav = $('#mainNav');
  function closeNav() {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeNav(); closeModal(); $$('.has-dropdown').forEach(function (d) { d.classList.remove('open'); }); }
  });

  /* ---------- collection dropdown ---------- */
  var dd = $('.has-dropdown');
  var ddToggle = $('.dd-toggle');
  var isDesktop = function () { return window.matchMedia('(min-width: 1281px)').matches; };
  ddToggle.addEventListener('click', function (e) {
    if (!isDesktop()) {
      // on touch / small screens: first tap opens the list, a second tap goes to the section
      if (!dd.classList.contains('open')) { e.preventDefault(); dd.classList.add('open'); ddToggle.setAttribute('aria-expanded', 'true'); return; }
    }
    closeNav();
  });
  document.addEventListener('click', function (e) {
    if (!dd.contains(e.target)) { dd.classList.remove('open'); ddToggle.setAttribute('aria-expanded', 'false'); }
  });

  /* ---------- smooth anchor links (close menu afterwards) ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id === '#appointment' || a.hasAttribute('data-open-appointment')) return; // handled below
      if (id.length < 2) return;
      var target = $(id);
      if (!target) return;
      e.preventDefault();
      if (target.hasAttribute('hidden')) target.removeAttribute('hidden');
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', id);
      closeNav();
      dd.classList.remove('open');
    });
  });

  /* ---------- active nav link on scroll ---------- */
  var links = $$('.nav-link[data-section]');
  var sections = links.map(function (l) { return $('#' + l.getAttribute('data-section')); }).filter(Boolean);
  function setActive() {
    var y = window.scrollY + window.innerHeight * 0.35;
    var current = 'home';
    sections.forEach(function (s) { if (s.offsetTop <= y) current = s.id; });
    links.forEach(function (l) { l.classList.toggle('active', l.getAttribute('data-section') === current); });
  }
  window.addEventListener('scroll', setActive, { passive: true });
  setActive();

  /* ---------- category detail ---------- */
  var CATS = {
    rings: ['Rings', 'Rings', 'Brilliant halo and solitaire settings featuring certified diamonds, crafted to mark your most meaningful promises.'],
    earrings: ['Earrings', 'Earrings', 'Teardrop and cluster earrings with hand-set diamonds that frame the face with unmatched brilliance.'],
    necklaces: ['Necklaces', 'Necklaces', 'Delicate pendants and statement collars, set with certified diamonds for every occasion.'],
    bracelets: ['Bracelets', 'Bracelets', 'Continuous lines of diamonds in polished settings — made to catch the light with every movement.']
  };
  var panel = $('#category');
  function showCategory(key) {
    var c = CATS[key]; if (!c) return;
    $('#catEyebrow').textContent = c[0].toUpperCase();
    $('#catTitle').textContent = c[1];
    $('#catText').textContent = c[2];
    $$('.cat-tabs button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-cat') === key); });
    panel.removeAttribute('hidden');
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(null, '', '#category');
  }
  $$('[data-cat]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      closeNav(); dd.classList.remove('open');
      showCategory(el.getAttribute('data-cat'));
    });
  });

  /* ---------- modal: appointment ---------- */
  var modal = $('#appointment');
  var lastFocus = null;
  function openModal() {
    lastFocus = document.activeElement;
    modal.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
    var f = $('input', modal); if (f) f.focus();
    closeNav();
  }
  function closeModal() {
    if (modal.hasAttribute('hidden')) return;
    modal.setAttribute('hidden', '');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  $$('[data-open-appointment]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); openModal(); });
  });
  $('.modal-close').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

  // set min date to today
  var dateInput = $('input[type="date"]', modal);
  if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];

  /* ---------- forms: simple validation ---------- */
  function wire(form, okText, onOk) {
    var msg = $('.form-msg', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = false;
      $$('input, textarea', form).forEach(function (f) {
        var v = f.value.trim();
        var ok = !!v && (f.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
        f.classList.toggle('invalid', !ok);
        if (!ok) bad = true;
      });
      msg.classList.toggle('err', bad);
      if (bad) { msg.textContent = 'Please complete all fields with valid details.'; return; }
      msg.textContent = okText;
      form.reset();
      if (onOk) setTimeout(onOk, 1600);
    });
  }
  wire($('#contactForm'), 'Thank you — our team will be in touch shortly.');
  wire($('#apptForm'), 'Your appointment request has been received. We will confirm by email.', function () { closeModal(); $('#apptForm .form-msg').textContent = ''; });

  /* ---------- footer year ---------- */
  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
