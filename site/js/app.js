// ╔══════════════════════════════════════════════════════════════════════════╗
// ║                                                                          ║
// ║   ██╗   ██╗ ██╗     ███████╗ ██████╗   █████╗            █████╗  ██╗     ║
// ║   ██║   ██║ ██║    ╚══██╔══╝ ██╔══██╗ ██╔══██╗          ██╔══██╗ ██║     ║
// ║   ██║   ██║ ██║       ██║    ██████╔╝ ███████║          ███████║ ██║     ║
// ║  ╚██╗   ██╔╝██║       ██║    ██╔══██║ ██╔══██║          ██╔══██║ ██║     ║
// ║    ╚████╔╝  ███████╗  ██║    ██║  ██║ ██║  ██║          ██║  ██║ ██║     ║
// ║     ╚═══╝   ╚══════╝  ╚═╝    ╚═╝  ╚═╝ ╚═╝  ╚═╝          ╚═╝  ╚═╝ ╚═╝     ║
// ║                                                                          ║
// ║ Project   : Ultra AI — Proprietary AI Platform                           ║
// ║ Developer : Ultra Cube Tech — ucubetech.com                              ║
// ║ Team      : Ultra Zone Team — ultra-zone.ucubetech.com                   ║
// ║ GitHub Org: github.com/Ultra-Cube                                        ║
// ║ Repository: github.com/Ultra-Cube/Ultra-AI                               ║
// ║ Copyright : (c) Ultra Cube Tech — All rights reserved                    ║
// ║ [UCUBETECH-COPYRIGHT]                                                    ║
// ║                                                                          ║
// ╚══════════════════════════════════════════════════════════════════════════╝

/* Ultra AI site: shared behaviour (theme, language, menu, reveal, copy,
   tabs, accordion, counters, carousel, side navigation). No dependencies. */
(function () {
  'use strict';
  var doc = document;
  var root = doc.documentElement;
  var DICT = window.UA_I18N || { en: {}, ar: {} };
  var lang = root.lang === 'ar' ? 'ar' : 'en';
  var page = root.getAttribute('data-page') || '';
  var reduce =
    window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function t(key, vars) {
    var s = (DICT[lang] && DICT[lang][key]) || DICT.en[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.split('{' + k + '}').join(vars[k]);
      });
    }
    return s;
  }
  function $(sel, ctx) {
    return (ctx || doc).querySelector(sel);
  }
  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel));
  }
  function store(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) {}
    return null;
  }

  var UA = (window.UA = {
    t: t,
    $: $,
    $$: $$,
    reduce: reduce,
    get lang() {
      return lang;
    },
    toast: toast,
    copyText: copyText,
  });

  /* ---- language ---- */
  function applyLang() {
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $$('[data-i18n]').forEach(function (n) {
      n.textContent = t(n.getAttribute('data-i18n'));
    });
    $$('[data-i18n-html]').forEach(function (n) {
      n.innerHTML = t(n.getAttribute('data-i18n-html'));
    });
    ['alt', 'aria-label', 'title', 'placeholder'].forEach(function (a) {
      $$('[data-i18n-' + a + ']').forEach(function (n) {
        n.setAttribute(a, t(n.getAttribute('data-i18n-' + a)));
      });
    });
    var title = t('title_' + page);
    if (title !== 'title_' + page) doc.title = title;
    var lb = $('#langLabel');
    if (lb) lb.textContent = lang === 'ar' ? 'English' : 'العربية';
    var lbtn = $('#langBtn');
    if (lbtn)
      lbtn.setAttribute(
        'aria-label',
        lang === 'ar' ? 'Switch language to English' : 'تبديل اللغة إلى العربية'
      );
    var y = $('#year');
    if (y) y.textContent = new Date().getFullYear();
    doc.dispatchEvent(new CustomEvent('ua:lang', { detail: lang }));
  }
  var lbtn = $('#langBtn');
  if (lbtn)
    lbtn.addEventListener('click', function () {
      lang = lang === 'ar' ? 'en' : 'ar';
      store('ua-lang', lang);
      applyLang();
    });

  /* ---- theme ---- */
  function setTheme(th) {
    if (th) root.setAttribute('data-theme', th);
    else root.removeAttribute('data-theme');
    var light = th === 'light';
    var b = $('#themeBtn');
    if (b) b.setAttribute('aria-pressed', light ? 'true' : 'false');
    var m = $('meta[name="theme-color"]');
    if (m) m.setAttribute('content', light ? '#fbf7f2' : '#0f1115');
    doc.dispatchEvent(new CustomEvent('ua:theme', { detail: th || 'dark' }));
  }
  setTheme(root.getAttribute('data-theme'));
  var tb = $('#themeBtn');
  if (tb)
    tb.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      store('ua-theme', next);
      setTheme(next);
    });

  /* ---- mobile menu ---- */
  var burger = $('#burger');
  function menu(open) {
    doc.body.classList.toggle('menu-open', open);
    if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (burger) {
    burger.addEventListener('click', function () {
      menu(!doc.body.classList.contains('menu-open'));
    });
    $$('#navLinks a').forEach(function (a) {
      a.addEventListener('click', function () {
        menu(false);
      });
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && doc.body.classList.contains('menu-open')) {
        menu(false);
        burger.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1080) menu(false);
    });
  }

  /* ---- toast + copy ---- */
  var toastTimer;
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('on');
    }, 1800);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (res, rej) {
      var ta = doc.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;opacity:0;top:0';
      doc.body.appendChild(ta);
      ta.select();
      try {
        doc.execCommand('copy') ? res() : rej();
      } catch (e) {
        rej(e);
      }
      doc.body.removeChild(ta);
    });
  }
  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-copy]');
    if (!b) return;
    var sel = b.getAttribute('data-copy');
    var src = sel.charAt(0) === '#' ? $(sel) : null;
    var text = src ? src.textContent : sel;
    copyText(text).then(
      function () {
        b.classList.add('is-done');
        toast(t('copied'));
        setTimeout(function () {
          b.classList.remove('is-done');
        }, 1600);
      },
      function () {
        toast(t('copy_failed'));
      }
    );
  });

  /* ---- reveal on scroll ---- */
  function reveal() {
    var items = $$('.rv');
    if (!('IntersectionObserver' in window) || reduce) {
      items.forEach(function (n) {
        n.classList.add('in');
      });
      return;
    }
    var io = new IntersectionObserver(
      function (ents) {
        ents.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            io.unobserve(en.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    items.forEach(function (n) {
      io.observe(n);
    });
  }

  /* ---- counters ---- */
  function counters() {
    var els = $$('[data-count]');
    if (!els.length) return;
    function fmt(n, el) {
      return (
        (el.getAttribute('data-pre') || '') +
        n +
        (el.getAttribute('data-suf') || '')
      );
    }
    function run(el) {
      var to = parseFloat(el.getAttribute('data-count'));
      if (reduce || isNaN(to)) return;
      var start = null;
      var dur = 1400;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var e = 1 - Math.pow(1 - p, 4);
        el.textContent = fmt(Math.round(to * e), el);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(
      function (ents) {
        ents.forEach(function (en) {
          if (en.isIntersecting) {
            run(en.target);
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    els.forEach(function (el) {
      io.observe(el);
    });
  }

  /* ---- tabs (role=tablist) ---- */
  function tabs() {
    $$('[role="tablist"][data-tabs]').forEach(function (list) {
      var tabsEl = $$('[role="tab"]', list);
      function select(tab, focus) {
        tabsEl.forEach(function (x) {
          var on = x === tab;
          x.setAttribute('aria-selected', on ? 'true' : 'false');
          x.tabIndex = on ? 0 : -1;
          var p = doc.getElementById(x.getAttribute('aria-controls'));
          if (p) p.hidden = !on;
        });
        if (focus) tab.focus();
      }
      tabsEl.forEach(function (x, i) {
        x.addEventListener('click', function () {
          select(x);
        });
        x.addEventListener('keydown', function (e) {
          var rtl = root.dir === 'rtl';
          var nextKey = rtl ? 'ArrowLeft' : 'ArrowRight';
          var prevKey = rtl ? 'ArrowRight' : 'ArrowLeft';
          var j = -1;
          if (e.key === nextKey) j = (i + 1) % tabsEl.length;
          else if (e.key === prevKey)
            j = (i - 1 + tabsEl.length) % tabsEl.length;
          else if (e.key === 'Home') j = 0;
          else if (e.key === 'End') j = tabsEl.length - 1;
          if (j > -1) {
            e.preventDefault();
            select(tabsEl[j], true);
          }
        });
      });
    });
  }

  /* ---- accordion ---- */
  function accordion() {
    $$('.acc__item').forEach(function (item) {
      var q = $('.acc__q', item);
      if (!q) return;
      q.addEventListener('click', function () {
        var open = !item.classList.contains('is-open');
        item.classList.toggle('is-open', open);
        q.setAttribute('aria-expanded', open ? 'true' : 'false');
        var a = $('.acc__a', item);
        if (a) a.setAttribute('aria-hidden', open ? 'false' : 'true');
      });
    });
    // open from hash (#faq-xyz)
    if (location.hash) {
      var target = doc.getElementById(location.hash.slice(1));
      if (target && target.classList.contains('acc__item')) {
        $('.acc__q', target).click();
      }
    }
  }

  /* ---- product tour carousel ---- */
  function carousel() {
    $$('[data-carousel]').forEach(function (c) {
      var slides = $$('.tour__slide', c);
      var tabsEl = $$('.pill-tab', c);
      var prev = $('.round--prev', c);
      var next = $('.round--next', c);
      var view = $('.tour__view', c);
      var i = 0;
      function load(n) {
        var s = slides[(n + slides.length) % slides.length];
        var im = $('img[data-src]', s);
        if (im) {
          im.src = im.getAttribute('data-src');
          im.removeAttribute('data-src');
        }
      }
      function go(n, focusTab) {
        i = (n + slides.length) % slides.length;
        slides.forEach(function (s, k) {
          var on = k === i;
          s.classList.toggle('is-on', on);
          s.setAttribute('aria-hidden', on ? 'false' : 'true');
        });
        tabsEl.forEach(function (tb, k) {
          tb.setAttribute('aria-selected', k === i ? 'true' : 'false');
          tb.tabIndex = k === i ? 0 : -1;
        });
        load(i);
        load(i + 1);
        var sel = tabsEl[i];
        if (sel && sel.parentNode) {
          var box = sel.parentNode;
          var off = sel.offsetLeft - box.clientWidth / 2 + sel.clientWidth / 2;
          box.scrollTo({
            left: root.dir === 'rtl' ? -Math.abs(off) : off,
            behavior: reduce ? 'auto' : 'smooth',
          });
          if (focusTab) sel.focus();
        }
      }
      tabsEl.forEach(function (tb, k) {
        tb.addEventListener('click', function () {
          go(k);
        });
      });
      if (prev)
        prev.addEventListener('click', function () {
          go(i - 1);
        });
      if (next)
        next.addEventListener('click', function () {
          go(i + 1);
        });
      c.addEventListener('keydown', function (e) {
        var rtl = root.dir === 'rtl';
        if (e.key === 'ArrowRight') go(i + (rtl ? -1 : 1), true);
        else if (e.key === 'ArrowLeft') go(i + (rtl ? 1 : -1), true);
        else if (e.key === 'Home') go(0, true);
        else if (e.key === 'End') go(slides.length - 1, true);
        else return;
        e.preventDefault();
      });
      // touch swipe
      var x0 = null;
      if (view) {
        view.addEventListener('pointerdown', function (e) {
          x0 = e.clientX;
        });
        view.addEventListener('pointerup', function (e) {
          if (x0 === null) return;
          var dx = e.clientX - x0;
          x0 = null;
          if (Math.abs(dx) > 50)
            go(i + (dx < 0 !== (root.dir === 'rtl') ? 1 : -1));
        });
      }
      go(0);
    });
  }

  /* ---- sidenav scroll spy ---- */
  function spy() {
    var nav = $('[data-spy]');
    if (!nav || !('IntersectionObserver' in window)) return;
    var links = $$('a[href^="#"]', nav);
    var map = {};
    links.forEach(function (a) {
      map[a.getAttribute('href').slice(1)] = a;
    });
    var io = new IntersectionObserver(
      function (ents) {
        ents.forEach(function (en) {
          if (en.isIntersecting && map[en.target.id]) {
            links.forEach(function (l) {
              l.classList.remove('is-active');
            });
            map[en.target.id].classList.add('is-active');
          }
        });
      },
      { rootMargin: '-30% 0px -60% 0px' }
    );
    Object.keys(map).forEach(function (id) {
      var s = doc.getElementById(id);
      if (s) io.observe(s);
    });
  }

  applyLang();
  reveal();
  counters();
  tabs();
  accordion();
  carousel();
  spy();
})();
