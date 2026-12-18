/*!
 * Panthers Motion v1: premium motion layer (runtime).
 * Recreates the motion system of panthers.agency (Dec 2026 build) as a drop-in layer.
 * Requires: GSAP >= 3.12 with ScrollTrigger. Optional: Lenis >= 1.1 (smooth scroll).
 * Exposes window.PanthersMotion (classic script) or module.exports (CommonJS / bundlers).
 * Usage: const pm = PanthersMotion.init({ map: {...}, ...options });
 * Local change for this site: playReveal() shows out-of-view batch members at once (search "Local patch").
 */
(function (root, factory) {
  // Exposed both ways so `import './panthers-motion.js'` (ESM bundlers: window global) and
  // `import PanthersMotion from` / `require` (CommonJS interop) both work.
  var lib = factory();
  if (typeof module === 'object' && module && module.exports) module.exports = lib;
  if (root) root.PanthersMotion = lib;
})(typeof self !== 'undefined' ? self : typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var VERSION = '1.0.0';

  /* ---------------------------------------------------------------- */
  /* Easing curves exactly as registered on the source site            */
  /* ---------------------------------------------------------------- */
  var CURVES = {
    appear: [0.12, 0.23, 0.5, 1],
    ui: [0.44, 0, 0.56, 1],
    roll: [0.65, 0, 0.35, 1],
    mask: [0.77, 0, 0.175, 1],
    strike: [0.16, 1, 0.3, 1],
    drift: [0.37, 0, 0.63, 1],
    exit: [0.7, 0, 0.84, 0],
    shot: [0.45, 0, 0.55, 1]
  };

  function bezier(p1x, p1y, p2x, p2y) {
    var cx = 3 * p1x, bx = 3 * (p2x - p1x) - cx, ax = 1 - cx - bx;
    var cy = 3 * p1y, by = 3 * (p2y - p1y) - cy, ay = 1 - cy - by;
    function sx(t) { return ((ax * t + bx) * t + cx) * t; }
    function sy(t) { return ((ay * t + by) * t + cy) * t; }
    function dx(t) { return (3 * ax * t + 2 * bx) * t + cx; }
    function solve(x) {
      var t = x, i, d, e;
      for (i = 0; i < 8; i++) {
        e = sx(t) - x;
        if (Math.abs(e) < 1e-6) return t;
        d = dx(t);
        if (Math.abs(d) < 1e-6) break;
        t -= e / d;
      }
      var lo = 0, hi = 1; t = x;
      for (i = 0; i < 40; i++) {
        e = sx(t);
        if (Math.abs(e - x) < 1e-6) return t;
        if (x > e) lo = t; else hi = t;
        t = (lo + hi) / 2;
      }
      return t;
    }
    return function (p) { return p <= 0 ? 0 : p >= 1 ? 1 : sy(solve(p)); };
  }

  /* ---------------------------------------------------------------- */
  /* Defaults                                                          */
  /* ---------------------------------------------------------------- */
  var DEFAULTS = {
    gsap: null, ScrollTrigger: null, Lenis: null,   // fall back to window globals
    smoothScroll: true,
    lenis: { lerp: 0.075, wheelMultiplier: 0.95, smoothWheel: true, anchors: true },
    header: 'auto',          // selector | element | 'auto' | false
    headerInvert: false,     // mix-blend-mode: difference header (design change, opt-in)
    headerHideAfter: 120,
    cursor: true,            // [VIEW] label for [data-cursor] targets
    selection: false,        // black/white ::selection
    breakpoints: { tablet: 810, desktop: 1200 },
    reveal: { start: 'top 88%', stagger: 0.06, y: 18, minImage: 120 },   // Autonova: shorter rise, softer stagger
    map: {},                 // selector map, see references/motion-spec.md
    pageTransition: false,   // { main, meta, navigate(url), pages:[{href,name}], exclude }
    preloader: false,        // { title, images:[...], once:true }
    hero3d: false,           // { container, images | imagesFrom, count, layer, frame, ui }
    menu: false,             // { button, panel, links }
    debug: false
  };

  /* ---------------------------------------------------------------- */
  /* Helpers                                                           */
  /* ---------------------------------------------------------------- */
  function toArray(x) { return x ? Array.prototype.slice.call(x) : []; }
  function $$(sel, scope) {
    if (!sel) return [];
    if (typeof sel !== 'string') return sel.length !== undefined ? toArray(sel) : [sel];
    try { return toArray((scope || document).querySelectorAll(sel)); } catch (e) { warn('bad selector: ' + sel); return []; }
  }
  function assign(t) { for (var i = 1; i < arguments.length; i++) { var s = arguments[i]; if (s) for (var k in s) if (Object.prototype.hasOwnProperty.call(s, k)) t[k] = s[k]; } return t; }
  function mq(q) { return window.matchMedia(q).matches; }
  var DEBUG = false;
  function warn(m) { if (DEBUG && window.console) console.warn('[PanthersMotion] ' + m); }
  function log(m) { if (DEBUG && window.console) console.info('[PanthersMotion] ' + m); }
  function pad(n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; }
  function onceFlag(el, key) { if (el['__pm_' + key]) return false; el['__pm_' + key] = true; return true; }
  function isReduced() { return mq('(prefers-reduced-motion: reduce)') || document.documentElement.getAttribute('data-motion') === 'reduced'; }
  function isTouch() { return mq('(hover: none), (pointer: coarse)'); }
  function cssVar(el, name) { return getComputedStyle(el).getPropertyValue(name).trim(); }
  function bgOf(el) {
    var c = el ? getComputedStyle(el).backgroundColor : '';
    return !c || c === 'transparent' || c === 'rgba(0, 0, 0, 0)' ? null : c;
  }
  function pageBg() { return bgOf(document.querySelector('main')) || bgOf(document.body) || bgOf(document.documentElement) || '#ffffff'; }
  function storage(op, k, v) { try { return op === 'get' ? sessionStorage.getItem(k) : op === 'set' ? sessionStorage.setItem(k, v) : sessionStorage.removeItem(k); } catch (e) { return null; } }

  /* Ready gate: entrance animations wait for the preloader (max 3.5 s), like the source. */
  var ready = false, readyQueue = [], readyTimer = 0;
  function flushReady() { clearTimeout(readyTimer); ready = true; var q = readyQueue; readyQueue = []; q.forEach(function (f) { f(); }); }
  function holdReady(ms) { ready = false; clearTimeout(readyTimer); readyTimer = setTimeout(flushReady, ms || 3500); }
  function whenReady(f) { if (ready) f(); else readyQueue.push(f); }

  /* ---------------------------------------------------------------- */
  /* Map selectors to data hooks (lets you avoid editing markup)       */
  /* ---------------------------------------------------------------- */
  var ATTR_KEYS = {
    reveal: ['data-reveal', ''], revealPlain: ['data-reveal', 'plain'], scrub: ['data-scrub', ''],
    count: ['data-count', ''], workGrid: ['data-work-grid', ''], slideIn: ['data-slide-in', ''],
    stack: ['data-stack-layer', ''], roll: ['data-roll', ''], fold: ['data-fold', ''],
    marquee: ['data-marquee', ''], autoscroll: ['data-autoscroll', ''], expand: ['data-expand', ''],
    slides: ['data-slides', ''], heroUi: ['data-hero-ui', '']
  };
  var CLASS_KEYS = { underline: 'pm-underline', rowLine: 'pm-row-line', field: 'pm-field', dimGroup: 'pm-dim-group' };

  function applyMap(map) {
    var counts = {};
    Object.keys(map || {}).forEach(function (key) {
      var val = map[key];
      if (key === 'parallax' || key === 'cursor') {
        // { selector: value } ; parallax value may be a number or an array cycled per match
        Object.keys(val || {}).forEach(function (sel) {
          var v = val[sel];
          $$(sel).forEach(function (el, i) {
            var attr = key === 'parallax' ? 'data-parallax' : 'data-cursor';
            if (el.hasAttribute(attr)) return;
            el.setAttribute(attr, String(Array.isArray(v) ? v[i % v.length] : v));
            counts[key] = (counts[key] || 0) + 1;
          });
        });
        return;
      }
      var sels = Array.isArray(val) ? val : [val];
      sels.forEach(function (sel) {
        $$(sel).forEach(function (el) {
          if (ATTR_KEYS[key]) { if (!el.hasAttribute(ATTR_KEYS[key][0])) el.setAttribute(ATTR_KEYS[key][0], ATTR_KEYS[key][1]); }
          else if (CLASS_KEYS[key]) el.classList.add(CLASS_KEYS[key]);
          else { warn('unknown map key: ' + key); return; }
          counts[key] = (counts[key] || 0) + 1;
        });
      });
    });
    log('mapped ' + JSON.stringify(counts));
    return counts;
  }

  /* ---------------------------------------------------------------- */
  /* DOM builders: char split, roll text, odometer                     */
  /* ---------------------------------------------------------------- */
  var splitRecords = [];
  function remember(el) { splitRecords.push({ el: el, html: el.innerHTML }); }

  var TRANS_RE = /(^|,\s*)(all|transform|opacity|translate|scale|rotate)(\s*,|$)/;
  // Read the element's own opacity/transform with the pre-hide rules switched off. A site transition on
  // transform/opacity is paused first (it would smear GSAP frames and make this read return a start value);
  // restoreTransition() gives it back once the entrance has finished.
  function ownStyle(el) {
    var cs0 = getComputedStyle(el);
    if (el.__pmTrans === undefined && TRANS_RE.test(cs0.transitionProperty) &&
        cs0.transitionDuration.split(',').some(function (d) { return parseFloat(d) > 0; })) {
      el.__pmTrans = el.style.transition; el.style.transition = 'none';
    }
    el.setAttribute('data-revealed', '');
    var cs = getComputedStyle(el);
    var o = { opacity: parseFloat(cs.opacity), transform: cs.transform };
    el.removeAttribute('data-revealed');
    if (isNaN(o.opacity)) o.opacity = 1;
    o.moved = !!o.transform && o.transform !== 'none';
    return o;
  }
  function restoreTransition(el) { if (el.__pmTrans !== undefined) { el.style.transition = el.__pmTrans; el.__pmTrans = undefined; } }
  function hasInteractive(el) { return !!el.querySelector('a, button, input, select, textarea, [tabindex]'); }

  function splitChars(el) {
    if (!onceFlag(el, 'split')) return toArray(el.querySelectorAll('.pm-char'));
    remember(el);
    var plainA11y = !hasInteractive(el);
    var text = el.textContent.replace(/\s+/g, ' ').trim();
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) if (n.nodeValue.length) nodes.push(n);
    nodes.forEach(function (node) {
      var frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach(function (tok) {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(tok)); return; }
        var w = document.createElement('span');
        w.className = 'pm-word';
        if (plainA11y) w.setAttribute('aria-hidden', 'true');
        Array.from(tok).forEach(function (ch) {
          var c = document.createElement('span');
          c.className = 'pm-char';
          c.textContent = ch;
          w.appendChild(c);
        });
        frag.appendChild(w);
      });
      node.parentNode.replaceChild(frag, node);
    });
    if (plainA11y) {
      var sr = document.createElement('span');
      sr.className = 'pm-sr';
      sr.textContent = text;
      el.insertBefore(sr, el.firstChild);
    }
    return toArray(el.querySelectorAll('.pm-char'));
  }

  function buildRoll(el) {
    if (!onceFlag(el, 'roll')) return;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), node = null, n;
    while ((n = walker.nextNode())) if (n.nodeValue.trim()) { node = n; break; }
    if (!node) return warn('roll: no text in', el);
    var text = node.nodeValue.trim();
    if (text.length > 40) return warn('roll skipped (text > 40 chars): ' + text.slice(0, 20));
    remember(el);
    var lead = node.nodeValue.match(/^\s*/)[0], trail = node.nodeValue.match(/\s*$/)[0];
    var frag = document.createDocumentFragment();
    if (lead) frag.appendChild(document.createTextNode(lead));
    var sr = document.createElement('span'); sr.className = 'pm-sr'; sr.textContent = text;
    var roll = document.createElement('span'); roll.className = 'pm-roll'; roll.setAttribute('aria-hidden', 'true');
    var lh = getComputedStyle(node.parentNode).lineHeight;
    if (lh && lh !== 'normal') roll.style.setProperty('--pm-roll-lh', lh);
    Array.from(text).forEach(function (ch, i) {
      var s = document.createElement('span'); s.style.setProperty('--i', i); s.textContent = ch; roll.appendChild(s);
    });
    frag.appendChild(sr); frag.appendChild(roll);
    if (trail) frag.appendChild(document.createTextNode(trail));
    node.parentNode.replaceChild(frag, node);
    el.classList.add('pm-roll-host');
  }

  function buildOdometer(el) {
    if (!onceFlag(el, 'odo')) return toArray(el.querySelectorAll('.pm-odo-strip'));
    if (el.children.length) { warn('count skipped (element has child elements)'); return []; }
    var raw = el.textContent.trim();
    if (!/\d/.test(raw)) return [];
    remember(el);
    // measure every glyph in place, so the rolled number keeps the exact width and line box of the original
    var chars = Array.from(raw);
    el.textContent = '';
    var probes = chars.map(function (ch) { var p = document.createElement('span'); p.textContent = ch; el.appendChild(p); return p; });
    var widths = probes.map(function (p) { return p.getBoundingClientRect().width; });
    el.textContent = '';
    var lh = getComputedStyle(el).lineHeight;
    var sr = document.createElement('span'); sr.className = 'pm-sr'; sr.textContent = raw;
    var row = document.createElement('span'); row.className = 'pm-odo-row'; row.setAttribute('aria-hidden', 'true');
    if (lh && lh !== 'normal') row.style.setProperty('--pm-odo-h', lh);
    chars.forEach(function (ch, idx) {
      if (/\d/.test(ch)) {
        var o = document.createElement('span'); o.className = 'pm-odo';
        o.style.width = widths[idx] + 'px';
        var s = document.createElement('span'); s.className = 'pm-odo-strip'; s.setAttribute('data-d', ch);
        for (var d = 0; d < 10; d++) { var c = document.createElement('span'); c.textContent = d; s.appendChild(c); }
        o.appendChild(s); row.appendChild(o);
      } else {
        var t = document.createElement('span'); t.className = 'pm-odo-static'; t.textContent = ch; row.appendChild(t);
      }
    });
    el.appendChild(sr); el.appendChild(row);
    return toArray(row.querySelectorAll('.pm-odo-strip'));
  }

  function restoreSplits() {
    splitRecords.reverse().forEach(function (r) {
      r.el.innerHTML = r.html;
      ['split', 'roll', 'odo'].forEach(function (k) { delete r.el['__pm_' + k]; });
      r.el.classList.remove('pm-roll-host');
    });
    splitRecords = [];
  }

  /* ---------------------------------------------------------------- */
  /* Reveal: fade + rise, media clip-wipe with image settle            */
  /* ---------------------------------------------------------------- */
  function mediaParts(el, minImage) {
    if (el.getAttribute('data-reveal') === 'plain') return { clip: [], grow: [] };
    var out = { clip: [], grow: [] };
    toArray(el.querySelectorAll('img, video')).slice(0, 4).forEach(function (m) {
      var media = m.parentElement && m.parentElement.tagName === 'PICTURE' ? m.parentElement : m;
      var wrap = media.parentElement;
      if (!wrap) return;
      var w = m.getBoundingClientRect().width || parseFloat(m.getAttribute('width')) || 0;
      if (w < minImage) return;
      // only clip wrappers that hold nothing but the media, so text or badges never get cut
      var others = toArray(wrap.children).filter(function (c) { return c !== media && c.tagName !== 'SOURCE'; });
      if (others.length) return;
      out.clip.push(wrap); out.grow.push(m);
    });
    return out;
  }

  /* ---------------------------------------------------------------- */
  /* Main factory                                                      */
  /* ---------------------------------------------------------------- */
  function init(userOpts) {
    var opts = assign({}, DEFAULTS, userOpts || {});
    opts.lenis = assign({}, DEFAULTS.lenis, (userOpts || {}).lenis);
    opts.reveal = assign({}, DEFAULTS.reveal, (userOpts || {}).reveal);
    opts.breakpoints = assign({}, DEFAULTS.breakpoints, (userOpts || {}).breakpoints);
    DEBUG = !!opts.debug;

    var gsap = opts.gsap || window.gsap;
    var ST = opts.ScrollTrigger || window.ScrollTrigger;
    var LenisCtor = opts.Lenis || window.Lenis;
    var html = document.documentElement;
    if (!gsap || !ST) {
      html.classList.remove('pm-js', 'pm-pt-in', 'pm-pre');   // un-hide everything
      if (window.console) console.error('[PanthersMotion] GSAP and ScrollTrigger are required. Content left static.');
      return { destroy: function () {}, refresh: function () {}, arrive: function () {}, lenis: null };
    }
    gsap.registerPlugin(ST);
    // Registered as pmAppear, pmUi, pmRoll, pmMask, ... so host-site eases are never overwritten.
    Object.keys(CURVES).forEach(function (k) { gsap.registerEase('pm' + k.charAt(0).toUpperCase() + k.slice(1), bezier.apply(null, CURVES[k])); });
    ST.config({ ignoreMobileResize: true });

    var reduced = isReduced();
    var touch = isTouch();
    var bp = opts.breakpoints;
    var cleanups = [];
    var ctx = null, mm = null;
    var lenis = null;
    var api = { version: VERSION, lenis: null };

    html.classList.add('pm-js', 'pm-ready');
    if (opts.selection) html.classList.add('pm-selection');

    /* -------- Lenis smooth scroll (desktop pointers only) -------- */
    function startLenis() {
      if (!opts.smoothScroll || reduced || touch) return;
      if (!LenisCtor) return warn('Lenis not found: native scroll kept');
      if (html.classList.contains('lenis')) return warn('another Lenis instance is active: skipped');
      lenis = new LenisCtor(assign({ autoRaf: false }, opts.lenis));
      api.lenis = lenis;
      lenis.on('scroll', ST.update);
      var tick = function (t) { lenis.raf(t * 1000); };
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
      cleanups.push(function () { gsap.ticker.remove(tick); lenis.destroy(); lenis = null; api.lenis = null; });
    }
    function lockScroll(on) {
      if (lenis) { if (on) lenis.stop(); else lenis.start(); }
      html.style.overflow = on ? 'hidden' : '';
    }

    /* -------- Header hide on scroll -------- */
    function setupHeader() {
      if (!opts.header) return;
      var h = opts.header === 'auto' ? document.querySelector('header') : $$(opts.header)[0];
      if (!h) return warn('header not found');
      var pos = getComputedStyle(h).position;
      if (pos !== 'fixed' && pos !== 'sticky') return log('header is not fixed/sticky: hide-on-scroll skipped');
      if (getComputedStyle(h).transform !== 'none') return warn('header already uses transform: hide-on-scroll skipped');
      api.header = h;
      h.classList.add('pm-header');
      if (opts.headerInvert) h.classList.add('pm-header-invert');
      var last = window.scrollY;
      var onScroll = function () {
        var y = window.scrollY;
        if (Math.abs(y - last) < 4) return;
        var hide = y > opts.headerHideAfter && y > last && !api.menuOpen;
        if (hide) h.setAttribute('data-pm-hidden', ''); else h.removeAttribute('data-pm-hidden');
        last = y;
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      cleanups.push(function () { window.removeEventListener('scroll', onScroll); h.classList.remove('pm-header', 'pm-header-invert'); h.removeAttribute('data-pm-hidden'); });
    }

    /* -------- Cursor label -------- */
    function setupCursor() {
      if (!opts.cursor || touch || !document.querySelector('[data-cursor]')) return;
      var el = document.createElement('div');
      el.className = 'pm-cursor'; el.setAttribute('aria-hidden', 'true');
      document.body.appendChild(el);
      var tx = -100, ty = -100, x = tx, y = ty, raf = 0, k = reduced ? 1 : 0.18;
      var loop = function () {
        x += (tx - x) * k; y += (ty - y) * k;
        el.style.transform = 'translate3d(' + x + 'px,' + (y - 10) + 'px,0) translate(-50%,-100%)';
        raf = requestAnimationFrame(loop);
      };
      var move = function (e) {
        tx = e.clientX; ty = e.clientY;
        var t = e.target && e.target.closest ? e.target.closest('[data-cursor]') : null;
        el.setAttribute('data-on', t ? '1' : '');
        if (t) el.textContent = '[' + (t.getAttribute('data-cursor') || 'VIEW') + ']';
      };
      window.addEventListener('pointermove', move, { passive: true });
      raf = requestAnimationFrame(loop);
      cleanups.push(function () { window.removeEventListener('pointermove', move); cancelAnimationFrame(raf); el.remove(); });
    }

    /* -------- Static DOM enhancers (run once, not breakpoint-dependent) -------- */
    function setupStatic() {
      $$('[data-roll]').forEach(buildRoll);

      $$('[data-fold]').forEach(function (d) {
        if (d.tagName !== 'DETAILS' || !onceFlag(d, 'fold')) return;
        var sum = d.querySelector('summary'); if (!sum) return;
        var anim = null;
        var click = function (e) {
          if (reduced) return;
          e.preventDefault();
          if (anim) anim.cancel();
          var cs = getComputedStyle(d);
          var chrome = ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'].reduce(function (a, k) { return a + (parseFloat(cs[k]) || 0); }, 0);
          var closedH = sum.offsetHeight + chrome;
          var start = d.offsetHeight;
          var opening = !d.open;
          if (opening) d.open = true;
          var end = opening ? d.offsetHeight : closedH;
          d.style.overflow = 'hidden';
          d.style.boxSizing = 'border-box';   // keyframe heights are border-box measurements
          anim = d.animate({ height: [start + 'px', end + 'px'] }, { duration: 450, easing: 'cubic-bezier(.44,0,.56,1)' });
          var body = toArray(d.children).filter(function (c) { return c !== sum; });
          body.forEach(function (c) { c.animate({ opacity: opening ? [0, 1] : [1, 0] }, { duration: 450, easing: 'cubic-bezier(.44,0,.56,1)', fill: 'none' }); });
          anim.onfinish = function () { if (!opening) d.open = false; d.style.overflow = ''; d.style.boxSizing = ''; anim = null; };
        };
        sum.addEventListener('click', click);
        cleanups.push(function () { sum.removeEventListener('click', click); delete d.__pm_fold; });
      });

      $$('[data-marquee]').forEach(function (row) {
        if (!onceFlag(row, 'marquee')) return;
        remember(row);
        var kids = toArray(row.children);
        kids.forEach(function (k) {
          var c = k.cloneNode(true);
          c.setAttribute('aria-hidden', 'true'); c.setAttribute('inert', '');
          toArray(c.querySelectorAll('a, button')).forEach(function (a) { a.setAttribute('tabindex', '-1'); });
          row.appendChild(c);
        });
        row.classList.add('pm-marquee-track');
        if (row.parentElement) row.parentElement.classList.add('pm-marquee-clip');
        var speed = parseFloat(row.getAttribute('data-marquee')) || 45; // px per second
        var setDur = function () { row.style.setProperty('--pm-marquee-dur', Math.max(10, (row.scrollWidth / 2) / speed) + 's'); };
        setDur();
        window.addEventListener('load', setDur);
        cleanups.push(function () { window.removeEventListener('load', setDur); row.classList.remove('pm-marquee-track'); if (row.parentElement) row.parentElement.classList.remove('pm-marquee-clip'); });
      });

      $$('[data-autoscroll]').forEach(function (box) {
        if (!onceFlag(box, 'auto')) return;
        var img = box.querySelector('img'); if (!img) return;
        box.classList.add('pm-autoscroll'); img.classList.add('pm-autoscroll-img');
        var on = function () {
          var shift = box.clientHeight - img.getBoundingClientRect().height;
          if (shift > -40) return;
          box.style.setProperty('--pm-shift', shift + 'px');
          box.style.setProperty('--pm-autoscroll-dur', Math.min(12, Math.max(4, -shift / 400)) + 's');
          box.classList.add('pm-autoscroll-on');
        };
        var off = function () { box.classList.remove('pm-autoscroll-on'); };
        var host = box.closest('a') || box;
        host.addEventListener('mouseenter', on); host.addEventListener('mouseleave', off);
        host.addEventListener('focusin', on); host.addEventListener('focusout', off);
        cleanups.push(function () { host.removeEventListener('mouseenter', on); host.removeEventListener('mouseleave', off); host.removeEventListener('focusin', on); host.removeEventListener('focusout', off); box.classList.remove('pm-autoscroll', 'pm-autoscroll-on'); img.classList.remove('pm-autoscroll-img'); delete box.__pm_auto; });
      });

      $$('[data-expand]').forEach(function (row) {
        if (touch || reduced || !onceFlag(row, 'expand')) return;
        var d = getComputedStyle(row).display;
        if (d !== 'flex' && d !== 'inline-flex') return warn('expand needs a flex row: skipped');
        var items = toArray(row.children), orig = null;
        // Hovered item takes a double share of the row; leaving restores the site's own widths.
        var enter = function (e) {
          if (!orig) orig = items.map(function (i) { return i.getBoundingClientRect().width; });
          var share = orig.reduce(function (a, b) { return a + b; }, 0) / (items.length + 1);
          items.forEach(function (i) { gsap.to(i, { flexBasis: (i === e.currentTarget ? 2 : 1) * share, flexGrow: 0, flexShrink: 0, minWidth: 0, duration: 0.5, ease: 'pmUi', overwrite: 'auto' }); });
        };
        var leave = function () {
          if (!orig) return;
          var o = orig;
          items.forEach(function (i, k) {
            gsap.to(i, { flexBasis: o[k], duration: 0.5, ease: 'pmUi', overwrite: 'auto', onComplete: k ? null : function () { gsap.set(items, { clearProps: 'flexBasis,flexGrow,flexShrink,minWidth' }); orig = null; } });
          });
        };
        items.forEach(function (i) { i.addEventListener('mouseenter', enter); });
        row.addEventListener('mouseleave', leave);
        cleanups.push(function () { items.forEach(function (i) { i.removeEventListener('mouseenter', enter); }); row.removeEventListener('mouseleave', leave); gsap.set(items, { clearProps: 'flexBasis,flexGrow,flexShrink,minWidth' }); delete row.__pm_expand; });
      });

      $$('[data-slides]').forEach(function (box) {
        if (!onceFlag(box, 'slides')) return;
        var slides = toArray(box.children); if (slides.length < 2) return;
        box.classList.add('pm-slides');
        var i = 0, prev = -1, timer = 0;
        var paint = function () { slides.forEach(function (s, n) { s.toggleAttribute('data-on', n === i); s.toggleAttribute('data-prev', n === prev); s.toggleAttribute('data-anim', n === i && prev !== -1); s.setAttribute('aria-hidden', n === i ? 'false' : 'true'); }); };
        paint();
        var interval = parseFloat(box.getAttribute('data-slides')) || 6500;
        var io = new IntersectionObserver(function (en) {
          clearInterval(timer);
          if (en[0].isIntersecting && !reduced) timer = setInterval(function () { prev = i; i = (i + 1) % slides.length; paint(); }, interval);
        });
        io.observe(box);
        cleanups.push(function () { io.disconnect(); clearInterval(timer); box.classList.remove('pm-slides'); slides.forEach(function (s) { ['data-on', 'data-prev', 'data-anim', 'aria-hidden'].forEach(function (a) { s.removeAttribute(a); }); }); delete box.__pm_slides; });
      });
    }

    /* -------- Sticky stack layers -------- */
    function stackOk(el) {
      for (var p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        var o = getComputedStyle(p);
        if (/(auto|scroll|hidden)/.test(o.overflow + o.overflowX + o.overflowY)) return false;
      }
      // body overflow only traps sticky when html itself is not overflow: visible
      // (otherwise the body value propagates to the viewport and sticky still works)
      var h = getComputedStyle(document.documentElement), b = getComputedStyle(document.body);
      if (h.overflowX === 'visible' && h.overflowY === 'visible') return true;
      return !/(auto|scroll|hidden)/.test(b.overflowX + b.overflowY);
    }
    function setupStackCss() {
      // A stuck layer stays pinned until its parent ends, so every later sibling must sit above it
      // with an opaque background (the source site gives each later section z-index 5 + white bg).
      var parents = [];
      $$('[data-stack-layer]').forEach(function (el) {
        if (!stackOk(el)) { el.removeAttribute('data-stack-layer'); return warn('stack skipped: an ancestor has overflow hidden/auto (use overflow: clip instead)'); }
        if (parents.indexOf(el.parentElement) < 0) parents.push(el.parentElement);
      });
      var fill = pageBg();
      parents.forEach(function (parent) {
        var z = 0, seen = false;
        toArray(parent.children).forEach(function (child) {
          if (child.hasAttribute('data-stack-layer')) {
            seen = true; z += 2;
            gsap.set(child, { position: 'sticky', top: Math.min(0, window.innerHeight - child.offsetHeight), zIndex: z });
          } else if (seen) {
            var cs = getComputedStyle(child);
            if (cs.position === 'fixed' || cs.position === 'absolute' || child.tagName === 'SCRIPT' || child.tagName === 'STYLE') return;
            gsap.set(child, { position: cs.position === 'static' ? 'relative' : cs.position, zIndex: z + 1, backgroundColor: bgOf(child) || fill });
          }
        });
      });
    }

    /* -------- Scroll-driven animations (inside gsap.matchMedia) -------- */
    function buildScroll() {
      ctx = gsap.context(function () {
        mm = gsap.matchMedia();
        mm.add({
          any: 'all',   // always matches, so the handler runs on every viewport
          desktop: '(min-width: ' + bp.desktop + 'px)',
          reduce: '(prefers-reduced-motion: reduce)'
        }, function (c) {
          var desktop = c.conditions.desktop, red = c.conditions.reduce || reduced;
          var reveals = $$('[data-reveal]'), scrubs = $$('[data-scrub]'), counts = $$('[data-count]');

          if (red) {
            // Nothing is pre-hidden under reduced motion, so the site's own styles already apply:
            // only mark the elements, never write inline opacity/transform on them.
            reveals.forEach(function (e) { e.setAttribute('data-revealed', ''); restoreTransition(e); });
            scrubs.forEach(function (e) { gsap.set(splitChars(e), { opacity: 1 }); });
            counts.forEach(function (e) { buildOdometer(e).forEach(function (s) { gsap.set(s, { yPercent: -Number(s.getAttribute('data-d')) * 10 }); }); });
            return;
          }

          /* Reveal (batched, once).
             Read the element's own opacity/transform first (with the pre-hide rule switched off),
             so a muted element returns to its own opacity and a transformed element keeps its transform. */
          reveals.forEach(function (el) {
            var own = ownStyle(el);
            el.__pmOwn = own;
            if (own.transform && own.transform !== 'none') gsap.set(el, { opacity: 0, transform: own.transform });
            else gsap.set(el, { opacity: 0, y: opts.reveal.y });
            var p = mediaParts(el, opts.reveal.minImage);
            el.__pmParts = p;
            if (p.clip.length) { gsap.set(p.clip, { clipPath: 'inset(100% 0% 0% 0%)' }); gsap.set(p.grow, { scale: 1.06 }); }
          });
          var playReveal = function (batch) {
            batch = batch.filter(function (el) { if (el.__pmPlaying) return false; el.__pmPlaying = true; return true; });
            if (!batch.length) return;
            whenReady(function () {
              var tl = gsap.timeline(), slot = 0;
              batch.forEach(function (el) {
                var p = el.__pmParts || { clip: [], grow: [] };
                var own = el.__pmOwn || { opacity: 1, transform: 'none' };
                var done = function () {
                  el.setAttribute('data-revealed', '');
                  gsap.set(el, { clearProps: 'opacity,transform' });
                  restoreTransition(el);
                  if (p.clip.length) { gsap.set(p.clip, { clearProps: 'clipPath' }); gsap.set(p.grow, { clearProps: 'transform' }); }
                };
                // Local patch (Autonova): after a jump (anchor glide, deep link such as /#contact, fast scroll) the batch
                // also holds elements that are already out of view. Show those at once and give them no stagger slot,
                // otherwise the elements on screen wait 0.08 s behind each of them (measured: 3.3 s to 6.2 s blank).
                var b = el.getBoundingClientRect();
                if (b.bottom <= 0 || b.right <= 0 || b.left >= window.innerWidth) { done(); return; }
                var r = (slot++) * opts.reveal.stagger;
                tl.to(el, { opacity: own.opacity, duration: 1.1, ease: 'power2.out', overwrite: true }, r);
                if (!own.transform || own.transform === 'none') tl.to(el, { y: 0, duration: 1.3, ease: 'power3.out' }, r);
                if (p.clip.length) {
                  tl.to(p.clip, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power3.out' }, r)
                    .to(p.grow, { scale: 1, duration: 1.7, ease: 'power3.out' }, r + 0.08);
                }
                tl.call(done, null, r + (p.clip.length ? 1.78 : 1.3));
              });
            });
          };
          reveals.forEach(function (el) { el.__pmPlaying = false; });
          ST.batch(reveals, {
            start: 'clamp(' + opts.reveal.start + ')',   // clamp: elements near the page end still fire
            once: true,
            onEnter: playReveal
          });
          // End-of-page sweep: hidden elements sit 40px low, which can make the page briefly taller than
          // it settles to, so a clamped trigger at the very bottom may become unreachable. Reveal leftovers.
          // The tolerance covers the 40px pre-reveal offset plus rounding.
          var sweep = function () {
            var se = document.scrollingElement || html;
            if (window.scrollY + window.innerHeight < se.scrollHeight - (opts.reveal.y + 24)) return;
            playReveal(reveals.filter(function (el) { return !el.__pmPlaying && el.getBoundingClientRect().top < window.innerHeight; }));
          };
          var sweepSoon = function () { requestAnimationFrame(sweep); };
          window.addEventListener('scroll', sweep, { passive: true });
          ST.addEventListener('refresh', sweepSoon);

          /* Scrubbed character fill */
          scrubs.forEach(function (el) {
            gsap.to(splitChars(el), {
              opacity: 1, duration: 1, stagger: 0.05, ease: 'none',   // duration 1 = source default; sets how soft the lit edge is
              scrollTrigger: { trigger: el, start: 'clamp(top 80%)', end: 'clamp(top 10%)', scrub: true }
            });
          });

          /* Odometers */
          counts.forEach(function (el) {
            var strips = buildOdometer(el);
            if (!strips.length) return;
            var tw = gsap.fromTo(strips, { yPercent: 0 }, {
              yPercent: function (i) { return -Number(strips[i].getAttribute('data-d')) * 10; },
              duration: 1.8, ease: 'power3.out', stagger: 0.08, paused: true
            });
            ST.create({ trigger: el, start: 'clamp(top 85%)', once: true, onEnter: function () { whenReady(function () { tw.play(); }); } });
          });

          /* Work grid fan-in (cards assemble from a fanned pile) */
          $$('[data-work-grid]').forEach(function (grid) {
            var cards = $$(':scope > [data-work-card]', grid);
            if (!cards.length) cards = toArray(grid.children);
            cards = cards.filter(function (c) {
              if (c.hasAttribute('data-reveal')) { warn('work-grid card also has data-reveal: card skipped (pick one effect)'); return false; }
              return true;
            });
            var mid = (cards.length - 1) / 2;
            cards.forEach(function (card, r) {
              var i = r - mid;
              gsap.fromTo(card, {
                x: desktop ? -i * 56 : 0,
                y: desktop ? -90 - Math.abs(i) * 18 : -48,
                rotation: desktop ? i * 3.2 : (r % 2 ? 1.5 : -1.5),
                scale: 0.84, opacity: 0.15
              }, {
                x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, ease: 'power2.in',
                scrollTrigger: { trigger: grid, start: 'clamp(top 96%)', end: 'clamp(top 24%)', scrub: 0.85 }
              });
            });
          });

          /* Horizontal slide-in rows */
          $$('[data-slide-in]').forEach(function (el) {
            gsap.fromTo(el, { x: desktop ? 54 : 28 }, {
              x: 0, ease: 'power2.in',
              scrollTrigger: { trigger: el, start: 'clamp(top 95%)', end: 'clamp(top 45%)', scrub: 0.85 }
            });
          });

          /* Parallax drift (desktop only) */
          if (desktop) {
            $$('[data-parallax]').forEach(function (el) {
              var d = Number(el.getAttribute('data-parallax')) || 0;
              if (!d) return;
              gsap.fromTo(el, { y: -d }, {
                y: d, ease: 'none',
                scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.8 }
              });
            });
          }

          /* Sticky stack: the layer being covered shrinks and dims */
          setupStackCss();
          $$('[data-stack-layer]').forEach(function (el) {
            // Driven by the section that slides over the layer (non-sticky, so its positions are exact).
            // For a 100vh layer this equals the source's 'top top' -> 'bottom top' on the layer itself.
            var cover = el.nextElementSibling;
            while (cover && /^(SCRIPT|STYLE|TEMPLATE)$/.test(cover.tagName)) cover = cover.nextElementSibling;
            if (!cover) return;
            gsap.to(el, {
              scale: 0.96, opacity: 0.35, ease: 'none',
              scrollTrigger: { trigger: cover, start: 'top bottom', end: 'top top', scrub: 0.6 }
            });
            // Once fully covered, hide it so it can never show through margins between later sections.
            ST.create({
              trigger: cover, start: 'top top',
              onEnter: function () { gsap.set(el, { visibility: 'hidden' }); },
              onLeaveBack: function () { gsap.set(el, { visibility: 'visible' }); }
            });
          });
          return function () { window.removeEventListener('scroll', sweep); ST.removeEventListener('refresh', sweepSoon); };
        });
      });
    }

    /* -------- Hero 3D card spinner -------- */
    function setupHero3d() {
      var o = opts.hero3d; if (!o) return;
      var host = $$(o.container)[0]; if (!host) return warn('hero3d container not found');
      var imgs = (o.images && o.images.length ? o.images : $$(o.imagesFrom || 'img').map(function (i) { return i.currentSrc || i.src; })).filter(Boolean);
      if (!imgs.length) return warn('hero3d: no images');
      var count = o.count || 12, step = 360 / count;
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      host.classList.add('pm-hero3d-host');
      var wrap = document.createElement('div'); wrap.className = 'pm-hero3d'; wrap.setAttribute('aria-hidden', 'true');
      if (o.layer === 'behind') wrap.setAttribute('data-layer', 'behind');
      var appear = document.createElement('div'); appear.className = 'pm-hero3d-appear';
      var stage = document.createElement('div'); stage.className = 'pm-hero3d-stage';
      var spin = document.createElement('div'); spin.className = 'pm-hero3d-spinner';
      if (o.cardWidth) wrap.style.setProperty('--pm-card-w', o.cardWidth + 'px');
      if (o.cardHeight) wrap.style.setProperty('--pm-card-h', o.cardHeight + 'px');
      for (var i = 0; i < count; i++) {
        var page = document.createElement('div'); page.className = 'pm-hero3d-page';
        page.style.transform = 'translateY(-50%) rotateY(' + (i * step) + 'deg)';
        var card = document.createElement('div'); card.className = 'pm-hero3d-card';
        var src = imgs[i % imgs.length];
        if (o.frame === 'browser') {
          card.innerHTML = '<div class="pm-shot" style="--accent:' + (o.accent || '#8c9be0') + '"><div class="pm-shot-win"><div class="pm-shot-bar"><i></i><i></i><i></i></div><div class="pm-shot-view"><img alt="" decoding="async"></div></div></div>';
          card.querySelector('img').src = src;
        } else {
          var im = document.createElement('img'); im.alt = ''; im.decoding = 'async'; im.src = src; card.appendChild(im);
        }
        page.appendChild(card); spin.appendChild(page);
      }
      stage.appendChild(spin); appear.appendChild(stage); wrap.appendChild(appear);
      host.insertBefore(wrap, host.firstChild);

      var hs = parseFloat(cssVar(appear, '--hs')) || 1;
      var ui = $$('[data-hero-ui]', host);
      if (o.ui) ui = ui.concat($$(o.ui, host));
      gsap.set(appear, { opacity: 0.001, scale: hs * 0.6, y: 60 });
      whenReady(function () {
        gsap.to(appear, { opacity: 1, scale: hs, y: 0, duration: reduced ? 0 : 1.25, ease: 'power2.in', clearProps: 'transform,opacity' });
      });
      intro(ui);
      var cleanupHero = function () { wrap.remove(); host.classList.remove('pm-hero3d-host'); };
      if (reduced) { cleanups.push(cleanupHero); return; }

      var ang = 0, rx = 0, ry = 0, cx = 0, cy = 0, last = performance.now(), raf = 0, visible = true, speed = o.speed || 18;
      var frame = function (t) {
        var dt = Math.min(t - last, 64) / 1000; last = t;
        ang = (ang + speed * dt) % 360;
        cx += (rx - cx) * 0.1; cy += (ry - cy) * 0.1;
        spin.style.transform = 'scale(0.8) rotate(-20deg) rotateX(-40deg) rotateY(' + ang.toFixed(2) + 'deg)';
        stage.style.transform = 'perspective(1200px) rotateX(' + cx.toFixed(2) + 'deg) rotateY(' + cy.toFixed(2) + 'deg)';
        raf = visible ? requestAnimationFrame(frame) : 0;
      };
      var move = function (e) { rx = -((e.clientY / window.innerHeight) * 2 - 1) * 40; ry = ((e.clientX / window.innerWidth) * 2 - 1) * 60; };
      if (!touch && o.tilt !== false) window.addEventListener('pointermove', move, { passive: true });
      var io = new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } });
      io.observe(host);
      raf = requestAnimationFrame(frame);
      var tl = null;
      if (o.scrollOut !== false) {
        tl = gsap.timeline({ scrollTrigger: { trigger: host, start: 'top top', end: 'bottom top', scrub: 0.8 } })
          .to(wrap, { scale: 0.84, yPercent: 26, ease: 'power1.inOut', duration: 1 }, 0)   // source relies on gsap.defaults duration 1
          .to(wrap, { opacity: 0, ease: 'power2.in', duration: 0.45 }, 0.55);
        // Explicit start values: if the page loads scrolled into the hero, a plain .to() would record the
        // entrance's hidden state as its start and keep the hero text invisible.
        if (ui.length) tl.fromTo(ui, { y: 0, opacity: function (i, e) { return e.__pmOwnOp != null ? e.__pmOwnOp : 1; } },
          { y: -24, opacity: 0, ease: 'power1.out', duration: 0.5, immediateRender: false }, 0);
      }
      cleanups.push(function () { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('pointermove', move); if (tl) { tl.scrollTrigger && tl.scrollTrigger.kill(); tl.kill(); } cleanupHero(); });
    }

    /* -------- First-screen entrance ([data-hero-ui]): source hero UI values, with or without hero3d -------- */
    function intro(els) {
      els = els.filter(function (e) { if (e.__pmIntro) return false; e.__pmIntro = true; return true; });
      if (!els.length) return;
      if (reduced) { els.forEach(function (e) { e.setAttribute('data-revealed', ''); }); return; }
      var own = els.map(ownStyle);
      els.forEach(function (e, i) { e.__pmOwnOp = own[i].opacity; gsap.set(e, own[i].moved ? { opacity: 0.001 } : { opacity: 0.001, y: 14 }); });
      whenReady(function () {
        els.forEach(function (e, i) {
          e.setAttribute('data-revealed', '');
          var v = { opacity: own[i].opacity, duration: 1.2, delay: 0.15 + i * 0.08, ease: 'power3.out',
            onComplete: function () { gsap.set(e, { clearProps: 'transform,opacity' }); restoreTransition(e); } };
          if (!own[i].moved) v.y = 0;
          gsap.to(e, v);
        });
      });
    }

    /* -------- Preloader (first visit per session) -------- */
    function setupPreloader() {
      var o = opts.preloader;
      html.classList.remove('pm-pre');
      if (!o || reduced || (o.once !== false && storage('get', 'pm-pre')) || storage('get', 'pm-pt')) return false;
      storage('set', 'pm-pre', '1');
      var imgs = (o.images || []).slice(0, 8);
      imgs.forEach(function (s) { new Image().src = s; });
      var el = document.createElement('div'); el.className = 'pm-pre'; el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<p class="pm-pre-title"></p>' + (imgs.length ? '<div class="pm-pre-box"><img alt=""></div>' : '');
      el.querySelector('.pm-pre-title').textContent = o.title || document.title;
      document.body.appendChild(el);
      var img = el.querySelector('img'); if (img) img.src = imgs[0];
      holdReady(3500);
      var title = el.querySelector('.pm-pre-title'), box = el.querySelector('.pm-pre-box');
      var tl = gsap.timeline();
      tl.from(title, { opacity: 0, duration: 0.3, ease: 'none' });
      if (box) tl.from(box, { opacity: 0.9, duration: 0.3, ease: 'none' }, 0);
      var k = 0;
      for (var i = 1; i < imgs.length; i++) tl.call(function () { k = (k + 1) % imgs.length; img.src = imgs[k]; }, null, 0.3 + i * 0.17);
      tl.addLabel('exit', 0.3 + Math.max(imgs.length, 3) * 0.17 + 0.1)
        .call(flushReady, null, 'exit+=0.4')
        .to([title, box].filter(Boolean), { yPercent: -40, opacity: 0, duration: 0.6, ease: 'pmMask' }, 'exit')
        .to(el, { yPercent: -100, duration: 0.9, ease: 'pmMask' }, 'exit')
        .call(function () { el.remove(); });
      cleanups.push(function () { tl.kill(); el.remove(); });
      return true;
    }

    /* -------- Menu curtain (adapts an existing toggle menu) -------- */
    function setupMenu() {
      var o = opts.menu; if (!o) return;
      var btn = $$(o.button)[0], panel = $$(o.panel)[0];
      if (!btn || !panel) return warn('menu button/panel not found');
      var links = $$(o.links || 'a', panel);
      var isOpen = function () {
        var a = btn.getAttribute('aria-expanded');
        if (a !== null) return a === 'true';
        var cs = getComputedStyle(panel); return cs.display !== 'none' && cs.visibility !== 'hidden';
      };
      var state = isOpen();
      var mo = new MutationObserver(function () {
        var now = isOpen(); if (now === state) return; state = now; api.menuOpen = now;
        lockScroll(now);
        if (now && !reduced) {
          gsap.timeline({ defaults: { ease: 'power3.inOut' } })
            .fromTo(panel, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.95, clearProps: 'clipPath' })
            .fromTo(links, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.075, clearProps: 'transform,opacity' }, '-=0.45');
        }
      });
      mo.observe(btn, { attributes: true, attributeFilter: ['aria-expanded', 'class'] });
      mo.observe(panel, { attributes: true, attributeFilter: ['class', 'style', 'hidden', 'open'] });
      cleanups.push(function () { mo.disconnect(); lockScroll(false); });
    }

    /* -------- Page transition (shrink, slide, label card) -------- */
    function setupPageTransition() {
      var o = opts.pageTransition; if (!o) return;
      var o2 = assign({ main: 'main', meta: location.hostname, pages: [], exclude: '[data-pm-no-transition]', navigate: null }, o);
      var overlay = document.createElement('div'); overlay.className = 'pm-pt'; overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '<div class="pm-pt-stack"><div class="pm-pt-card"></div><div class="pm-pt-label"><span class="pm-pt-row"><span data-pt-name></span><span data-pt-index></span></span><span class="pm-pt-bottom"><span class="pm-pt-big" data-pt-big></span><span class="pm-pt-meta" data-pt-meta></span></span></div></div>';
      document.body.appendChild(overlay);
      var stack = overlay.querySelector('.pm-pt-stack'), card = overlay.querySelector('.pm-pt-card'), label = overlay.querySelector('.pm-pt-label');
      overlay.querySelector('[data-pt-meta]').textContent = o2.meta;
      var busy = false, scaleS = 0.9, running = null;
      var EASE = 'pmMask', R = 0.5, Z = 1, B = 0.65;

      function header() { return api.header || document.querySelector('header'); }
      function describe(url, a) {
        var path = url.pathname.replace(/\/+$/, '') || '/';
        var idx = -1;
        o2.pages.forEach(function (p, i) {
          var h = p.href.replace(/\/+$/, '') || '/';
          if (h === path || (h !== '/' && path.slice(-h.length) === h)) idx = i;
        });
        var name = idx >= 0 ? o2.pages[idx].name : (a && (a.getAttribute('data-pt-name') || a.getAttribute('aria-label') || a.textContent) || '').replace(/\s+/g, ' ').trim();
        if (!name || name.length > 42) name = (path.split('/').filter(Boolean).pop() || 'Home').replace(/[-_]/g, ' ');
        return { name: name, index: idx >= 0 ? pad(idx + 1, 3) : (a && a.getAttribute('data-pt-index')) || '' };
      }
      function paint(d) {
        overlay.querySelector('[data-pt-name]').textContent = d.name;
        overlay.querySelector('[data-pt-big]').textContent = d.name;
        overlay.querySelector('[data-pt-index]').textContent = d.index;
      }
      function geometry() {
        var mobile = window.innerWidth < bp.tablet;
        scaleS = mobile ? 0.92 : 0.9;
        var r = mobile ? 10 : 14, gap = mobile ? 8 : 10;
        overlay.style.setProperty('--pt-s', scaleS); overlay.style.setProperty('--pt-r', r + 'px'); overlay.style.setProperty('--pt-gap', gap + 'px');
        return { r: r, gap: gap };
      }
      function reset() {
        if (running) running.kill();
        busy = false;
        gsap.set(overlay, { autoAlpha: 0, clearProps: 'backgroundColor' });
        gsap.set([stack, card], { clearProps: 'transform,borderRadius,backgroundColor' });
        gsap.set([html, document.body], { clearProps: 'backgroundColor' });
        var m = $$(o2.main)[0]; if (m) gsap.set(m, { clearProps: 'transform,transformOrigin,clipPath,backgroundColor' });
        var h = header(); if (h) gsap.set(h, { clearProps: 'transform,opacity,visibility' });
        html.classList.remove('pm-pt-in');
        lockScroll(false);
      }

      function leave(url, a) {
        busy = true;
        var d = describe(url, a); paint(d);
        d.t = Date.now();
        storage('set', 'pm-pt', JSON.stringify(d));
        lockScroll(true);
        var g = geometry(), w = window.innerHeight;
        gsap.set(overlay, { autoAlpha: 1 });
        gsap.set(card, { scale: 1, borderRadius: g.r, backgroundColor: '#ffffff' });
        var k = w * scaleS + (label.offsetHeight || w * 0.42) + g.gap * 2 + w * (1 - scaleS) / 2;
        var go = function () {
          if (typeof o2.navigate === 'function') { o2.navigate(url.pathname + url.search + url.hash); setTimeout(function () { if (busy) arrive(); }, 5000); }
          else window.location.assign(url.href);
        };
        var tl = running = gsap.timeline({ onComplete: go });
        var main = $$(o2.main)[0];
        if (main) {
          var off = window.scrollY - (main.getBoundingClientRect().top + window.scrollY);
          var bottom = Math.max(0, main.offsetHeight - off - w);
          gsap.set(main, { transformOrigin: '50% ' + (off + w / 2) + 'px', clipPath: 'inset(' + off + 'px 0px ' + bottom + 'px 0px round 0px)', backgroundColor: bgOf(main) || pageBg() });
          tl.to(main, { scale: scaleS, clipPath: 'inset(' + off + 'px 0px ' + bottom + 'px 0px round ' + (g.r / scaleS) + 'px)', duration: R, ease: EASE }, 0)
            .to(main, { y: k, duration: Z, ease: EASE }, R * 0.8);
        }
        tl.set([html, document.body], { backgroundColor: getComputedStyle(html).getPropertyValue('--pm-stage').trim() || '#0b0b0b' }, 0);
        var h = header(); if (h) tl.to(h, { autoAlpha: 0, yPercent: -100, duration: 0.4, ease: EASE }, 0);
        tl.fromTo(stack, { y: -k }, { y: 0, duration: Z, ease: EASE }, R * 0.8);
      }

      function arrive() {
        var saved = storage('get', 'pm-pt');
        storage('remove', 'pm-pt');
        var d = {}; try { d = JSON.parse(saved || '{}'); } catch (e) {}
        // ignore a stale hand-off (e.g. the user left through a page without this runtime)
        if (saved && !busy && !(d.t && Date.now() - d.t < 15000)) saved = null;
        if ((!saved && !busy) || reduced) { html.classList.remove('pm-pt-in'); if (reduced) reset(); return; }
        paint({ name: d.name || '', index: d.index || '' });
        geometry();
        var stageColor = getComputedStyle(html).getPropertyValue('--pm-stage').trim() || '#0b0b0b';
        gsap.set(overlay, { autoAlpha: 1, backgroundColor: stageColor });
        gsap.set(card, { scale: 1, borderRadius: parseFloat(overlay.style.getPropertyValue('--pt-r')) || 14, backgroundColor: '#ffffff' });
        gsap.set(stack, { y: 0 });
        var h = header(); if (h) gsap.set(h, { autoAlpha: 0, yPercent: -100 });
        html.classList.remove('pm-pt-in');
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          var m = $$(o2.main)[0]; if (m) gsap.set(m, { clearProps: 'transform,transformOrigin,clipPath,backgroundColor' });
          gsap.set([html, document.body], { clearProps: 'backgroundColor' });
          running = gsap.timeline({ onComplete: function () { reset(); ST.refresh(); } })
            .to(card, { scale: 1 / scaleS, borderRadius: 0, backgroundColor: pageBg(), duration: B, ease: EASE })
            .to(h || {}, { autoAlpha: 1, yPercent: 0, duration: 0.6, ease: EASE }, B * 0.45)
            .to(overlay, { autoAlpha: 0, duration: 0.35, ease: 'none' }, B);
        }); });
      }
      api.arrive = arrive;

      var click = function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || reduced) return;
        var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
        if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self') || a.closest(o2.exclude)) return;
        var href = a.getAttribute('href');
        if (!href || href.charAt(0) === '#' || /^(mailto|tel|javascript):/i.test(href)) return;
        var url = new URL(a.href, location.href);
        if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
        e.preventDefault();
        if (busy) return;
        leave(url, a);
      };
      var show = function (e) { if (e.persisted) reset(); };   // back/forward cache restore
      document.addEventListener('click', click, true);
      window.addEventListener('pageshow', show);
      if (html.classList.contains('pm-pt-in') || storage('get', 'pm-pt')) arrive();
      cleanups.push(function () { document.removeEventListener('click', click, true); window.removeEventListener('pageshow', show); reset(); overlay.remove(); });
    }

    /* -------- Keep triggers accurate when content height changes -------- */
    function setupAutoRefresh() {
      if (!window.ResizeObserver) return;
      var t = 0, lastH = document.body.scrollHeight;
      var ro = new ResizeObserver(function () {
        var h = document.body.scrollHeight; if (Math.abs(h - lastH) < 2) return; lastH = h;
        clearTimeout(t); t = setTimeout(function () { ST.refresh(); }, 250);
      });
      ro.observe(document.body);
      cleanups.push(function () { ro.disconnect(); clearTimeout(t); });
    }

    /* -------- Boot -------- */
    applyMap(opts.map);
    startLenis();
    setupHeader();
    if (!setupPreloader()) flushReady();   // entrance animations wait only while a preloader is on screen
    setupStatic();
    buildScroll();
    setupHero3d();
    intro($$('[data-hero-ui]'));
    setupCursor();
    setupMenu();
    setupPageTransition();
    setupAutoRefresh();
    html.classList.remove('pm-pre');

    api.refresh = function () {
      if (mm) mm.revert();
      if (ctx) ctx.revert();
      applyMap(opts.map);
      setupStatic();
      buildScroll();
      intro($$('[data-hero-ui]'));
      ST.refresh();
    };
    api.scrollTo = function (target, o) { if (lenis) lenis.scrollTo(target, o); else { var el = typeof target === 'string' ? document.querySelector(target) : target; if (typeof target === 'number') window.scrollTo(0, target); else if (el) el.scrollIntoView(); } };
    api.destroy = function () {
      if (mm) mm.revert();
      if (ctx) ctx.revert();
      cleanups.reverse().forEach(function (f) { try { f(); } catch (e) { warn(e && e.message); } });
      cleanups = [];
      restoreSplits();
      // Leave the page fully visible: the pre-hide CSS only targets [data-reveal]:not([data-revealed]),
      // and pm-ready stays so the CSS failsafe never forces transform:none on the site's elements.
      $$('[data-reveal], [data-hero-ui]').forEach(function (e) { e.setAttribute('data-revealed', ''); restoreTransition(e); e.__pmIntro = false; });
      html.classList.remove('pm-selection');
    };
    if (!api.arrive) api.arrive = function () {};
    log('ready (reduced=' + reduced + ', touch=' + touch + ', lenis=' + !!lenis + ')');
    return api;
  }

  return { init: init, version: VERSION, curves: CURVES };
});
