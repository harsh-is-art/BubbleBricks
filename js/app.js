
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var MOTION = {
    pop: 'cubic-bezier(.34,1.56,.64,1)',
    expo: 'cubic-bezier(.16,1,.3,1)',
    smooth: 'cubic-bezier(.4,0,.2,1)',
    dur: { fast: 180, base: 320, slow: 600, crawl: 900 }
  };

  var reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fineQuery = window.matchMedia('(pointer: fine)');
  var reduced = reducedQuery.matches;
  var fine = fineQuery.matches;

  var lenis = null;
  var gsapLib = null;
  var scrollTriggerLib = null;
  var readyQueue = [];
  var pageReady = false;

  var hero = $('#top');
  var heroContent = $('.hero-content');
  var heroCanvas = $('#heroCanvas');

  var lowPower =
    window.matchMedia('(pointer: coarse)').matches ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (lowPower && heroCanvas) {
    heroCanvas.style.display = 'none';
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function formatINR(value) {
    var rounded = Math.round(value);
    var sign = rounded < 0 ? '−' : '';
    return sign + '₹' + Math.abs(rounded).toLocaleString('en-IN');
  }

  function onReady(fn) {
    if (pageReady) { fn(); } else { readyQueue.push(fn); }
  }

  function drainReadyQueue() {
    pageReady = true;
    var queue = readyQueue.slice();
    readyQueue.length = 0;
    queue.forEach(function (fn) {
      try { fn(); } catch (err) {  }
    });
  }

  function scrollToTop(immediate) {
    if (lenis) {
      lenis.scrollTo(0, { immediate: !!immediate });
    } else {
      window.scrollTo({ top: 0, behavior: immediate || reduced ? 'auto' : 'smooth' });
    }
  }

  function scrollToTarget(target) {
    if (!target) { return; }
    if (lenis) {
      lenis.scrollTo(target, { offset: -88 });
    } else {
      var top = target.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: top, behavior: reduced ? 'auto' : 'smooth' });
    }
  }

  function initSmoothScroll() {
    gsapLib = window.gsap || null;
    scrollTriggerLib = window.ScrollTrigger || null;

    if (reduced || !gsapLib || !scrollTriggerLib || !window.Lenis) {
      return;
    }

    gsapLib.registerPlugin(scrollTriggerLib);

    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', scrollTriggerLib.update);
    gsapLib.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsapLib.ticker.lagSmoothing(0);
  }

  function initAnchorScroll() {
    document.addEventListener('click', function (event) {
      var link = event.target.closest('a[href^="#"]');
      if (!link) { return; }
      var hash = link.getAttribute('href');
      if (!hash || hash === '#') { return; }
      var target = document.querySelector(hash);
      if (!target) { return; }
      event.preventDefault();
      closeMenu();
      scrollToTarget(target);
      if (history.pushState) {
        history.pushState(null, '', hash);
      }
    });
  }

  
  function setPageIdle() {
    document.documentElement.dataset.state = 'idle';
    if (hero) { hero.classList.add('is-ready'); }
    drainReadyQueue();
  }

  function initPreloader() {
    var preloader = $('#preloader');
    var fill = $('#preloaderFill');
    var count = $('#preloaderCount');

    if (!preloader) { setPageIdle(); return; }

    if (reduced) {
      preloader.classList.add('is-out');
      preloader.setAttribute('aria-hidden', 'true');
      setPageIdle();
      return;
    }

    document.documentElement.dataset.state = 'loading';
    if (hero) { hero.classList.add('is-ready'); }
    var finished = false;
    var started = performance.now();
    var duration = 350;
    var raf = 0;

    function finish() {
      if (finished) { return; }
      finished = true;
      if (fill) { fill.style.setProperty('--p', '1'); }
      if (count) { count.textContent = '100'; }
      preloader.classList.add('is-out');
      preloader.setAttribute('aria-hidden', 'true');
      setPageIdle();
      window.setTimeout(function () {
        preloader.style.display = 'none';
      }, 400);
    }

    function frame(now) {
      if (finished) { return; }
      var p = clamp((now - started) / duration, 0, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      if (fill) { fill.style.setProperty('--p', String(eased)); }
      if (count) { count.textContent = String(Math.round(eased * 100)); }
      if (p < 1) {
        raf = requestAnimationFrame(frame);
      } else {
        window.setTimeout(finish, 60);
      }
    }

    raf = requestAnimationFrame(frame);
    window.setTimeout(finish, 600);
  }

  
  var menuOpen = false;

  function closeMenu() {
    if (!menuOpen) { return; }
    menuOpen = false;
    var sheet = $('#mobileSheet');
    var toggle = $('#navToggle');
    if (sheet) {
      sheet.classList.remove('is-open');
      sheet.setAttribute('aria-hidden', 'true');
    }
    if (toggle) {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
    }
    document.documentElement.classList.remove('menu-open');
    document.body.style.overflow = '';
    if (lenis) { lenis.start(); }
  }

  function openMenu() {
    if (menuOpen) { return; }
    menuOpen = true;
    var sheet = $('#mobileSheet');
    var toggle = $('#navToggle');
    if (sheet) {
      sheet.classList.add('is-open');
      sheet.setAttribute('aria-hidden', 'false');
    }
    if (toggle) {
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close menu');
    }
    document.documentElement.classList.add('menu-open');
    document.body.style.overflow = 'hidden';
    if (lenis) { lenis.stop(); }
    var first = sheet && sheet.querySelector('a');
    if (first) { window.setTimeout(function () { first.focus(); }, 80); }
  }

  function initNav() {
    var nav = $('#siteNav');
    var toggle = $('#navToggle');
    var navLinks = $('#navLinks');
    var dot = $('#navDot');
    var progress = $('#scrollProgress');
    var links = $$('.nav-links a');
    var sections = links.map(function (link) {
      return document.getElementById(link.getAttribute('data-section'));
    }).filter(Boolean);
    var ticking = false;

    function activeUpdate() {
      var marker = window.scrollY + window.innerHeight * 0.38;
      var activeIndex = -1;
      sections.forEach(function (section, index) {
        if (section.offsetTop <= marker) { activeIndex = index; }
      });
      links.forEach(function (link, index) {
        link.classList.toggle('is-active', index === activeIndex);
        if (index === activeIndex) { link.setAttribute('aria-current', 'location'); }
        else { link.removeAttribute('aria-current'); }
      });
      if (dot) {
        if (activeIndex >= 0 && links[activeIndex] && navLinks && window.innerWidth > 1100) {
          var center = links[activeIndex].offsetLeft + links[activeIndex].offsetWidth / 2;
          dot.style.transform = 'translateX(' + (center - 2.5) + 'px)';
          dot.classList.add('is-on');
        } else {
          dot.classList.remove('is-on');
        }
      }
    }

    function onScroll() {
      if (ticking) { return; }
      ticking = true;
      requestAnimationFrame(function () {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
        if (progress) { progress.style.transform = 'scaleX(' + ratio + ')'; }
        if (nav) { nav.classList.toggle('is-scrolled', window.scrollY > 120); }
        var back = $('#backTop');
        if (back) { back.classList.toggle('is-visible', window.scrollY > 420); }
        activeUpdate();
        ticking = false;
      });
    }

    if (toggle) {
      toggle.addEventListener('click', function () {
        if (menuOpen) { closeMenu(); } else { openMenu(); }
      });
    }

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuOpen) { closeMenu(); }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1100) { closeMenu(); }
      activeUpdate();
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    activeUpdate();
  }

  
  function popBubble(element) {
    if (!element || element.classList.contains('is-popped')) { return; }
    element.classList.add('is-popped');
    window.setTimeout(function () { element.classList.remove('is-popped'); }, 620);
  }

  function initCursor() {
    if (!fine || reduced) { return; }
    var dot = $('#cursorDot');
    var ring = $('#cursorRing');
    if (!dot || !ring) { return; }

    document.documentElement.classList.add('cursor-on');

    var targetX = window.innerWidth / 2;
    var targetY = window.innerHeight / 2;
    var ringX = targetX;
    var ringY = targetY;
    var raf = 0;
    var running = true;

    function loop() {
      if (!running || document.hidden) { raf = 0; return; }
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;
      dot.style.transform = 'translate3d(' + (targetX - 4) + 'px,' + (targetY - 4) + 'px,0)';
      ring.style.transform = 'translate3d(' + (ringX - 16) + 'px,' + (ringY - 16) + 'px,0)';
      raf = requestAnimationFrame(loop);
    }

    function ensureLoop() {
      if (!raf && running && !document.hidden) { raf = requestAnimationFrame(loop); }
    }

    document.addEventListener('pointermove', function (event) {
      targetX = event.clientX;
      targetY = event.clientY;
      var target = event.target instanceof Element ? event.target : null;
      var bubble = target ? target.closest('.bubble') : null;
      var interactive = target ? target.closest('a, button, input, label, .tier-btn') : null;
      ring.classList.toggle('is-bubble', !!bubble);
      ring.classList.toggle('is-hover', !!interactive && !bubble);
      ensureLoop();
    }, { passive: true });

    document.addEventListener('pointerdown', function (event) {
      var target = event.target instanceof Element ? event.target : null;
      var bubble = target ? target.closest('.bubble') : null;
      if (bubble) { popBubble(bubble); }
      ring.classList.add('is-press');
    }, { passive: true });

    document.addEventListener('pointerup', function () {
      ring.classList.remove('is-press');
    }, { passive: true });

    document.addEventListener('mouseleave', function () {
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    });
    document.addEventListener('mouseenter', function () {
      dot.style.opacity = '1';
      ring.style.opacity = '1';
    });

    initCursor.resume = function () {
      running = true;
      ensureLoop();
    };
    initCursor.pause = function () {
      running = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    };

    ensureLoop();
  }

  
  function initHeroCanvas() {
    if (!heroCanvas || lowPower) { return; }
    var ctx = heroCanvas.getContext('2d');
    if (!ctx) { return; }

    var width = 0;
    var height = 0;
    var dpr = 1;
    var bubbles = [];
    var spriteCache = new Map();
    var raf = 0;
    var running = false;
    var visible = true;
    var mouse = { x: -9999, y: -9999 };

    function makeSprite(radius) {
      var key = Math.round(radius * 10) + ':' + dpr;
      if (spriteCache.has(key)) { return spriteCache.get(key); }
      var size = radius * 2 + 4;
      var canvas = document.createElement('canvas');
      canvas.width = Math.ceil(size * dpr);
      canvas.height = Math.ceil(size * dpr);
      var g = canvas.getContext('2d');
      g.scale(dpr, dpr);
      var cx = size / 2;
      var cy = size / 2;
      var gradient = g.createRadialGradient(
        cx - radius * 0.36, cy - radius * 0.44, Math.max(1, radius * 0.05),
        cx, cy, radius
      );
      gradient.addColorStop(0, 'rgba(255,255,255,.58)');
      gradient.addColorStop(0.14, 'rgba(255,255,255,.40)');
      gradient.addColorStop(0.46, 'rgba(255,255,255,.16)');
      gradient.addColorStop(0.78, 'rgba(17,23,15,.06)');
      gradient.addColorStop(1, 'rgba(17,23,15,0)');
      g.fillStyle = gradient;
      g.beginPath();
      g.arc(cx, cy, radius, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(17,23,15,.20)';
      g.lineWidth = 0.8;
      g.stroke();
      var sprite = { canvas: canvas, size: size };
      spriteCache.set(key, sprite);
      return sprite;
    }

    function build() {
      var count = Math.min(42, Math.floor((width * height) / 34000));
      bubbles = [];
      for (var i = 0; i < count; i += 1) {
        var radius = 5 + Math.random() * 20;
        var angle = Math.random() * Math.PI * 2;
        var speed = 0.08 + Math.random() * 0.22;
        bubbles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: radius,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          phase: Math.random() * Math.PI * 2,
          sway: 0.2 + Math.random() * 0.6,
          sprite: makeSprite(radius)
        });
      }
    }

    function resize() {
      var rect = heroCanvas.getBoundingClientRect();
      var nextWidth = Math.max(1, rect.width);
      var nextHeight = Math.max(1, rect.height);
      var nextDpr = Math.min(2, window.devicePixelRatio || 1);
      if (nextWidth === width && nextHeight === height && nextDpr === dpr) { return; }
      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;
      heroCanvas.width = Math.round(width * dpr);
      heroCanvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      spriteCache.clear();
      build();
      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (var i = 0; i < bubbles.length; i += 1) {
        var b = bubbles[i];
        b.phase += 0.012;
        b.x += b.vx + Math.sin(b.phase) * b.sway * 0.12;
        b.y += b.vy + Math.cos(b.phase * 0.8) * b.sway * 0.08;

        var dx = b.x - mouse.x;
        var dy = b.y - mouse.y;
        var dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < 140) {
          var force = 1 - dist / 140;
          force = force * force * 3;
          b.x += (dx / dist) * force;
          b.y += (dy / dist) * force;
        }

        var m = b.r + 3;
        if (b.x < -m) { b.x = width + m; }
        if (b.x > width + m) { b.x = -m; }
        if (b.y < -m) { b.y = height + m; }
        if (b.y > height + m) { b.y = -m; }

        ctx.drawImage(
          b.sprite.canvas,
          b.x - b.sprite.size / 2,
          b.y - b.sprite.size / 2,
          b.sprite.size,
          b.sprite.size
        );
      }
    }

    function loop() {
      if (!running || !visible || document.hidden) { raf = 0; return; }
      draw();
      raf = requestAnimationFrame(loop);
    }

    function start() {
      if (running || lowPower || !pageReady) { return; }
      running = true;
      if (!raf) { raf = requestAnimationFrame(loop); }
    }

    function stop() {
      running = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }

    heroCanvas.addEventListener('pointermove', function (event) {
      var rect = heroCanvas.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
    }, { passive: true });
    heroCanvas.addEventListener('pointerleave', function () {
      mouse.x = -9999;
      mouse.y = -9999;
    }, { passive: true });

    window.addEventListener('resize', resize, { passive: true });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          visible = entry.isIntersecting;
          if (visible && pageReady) { start(); } else { stop(); }
        });
      }, { threshold: 0 });
      io.observe(hero);
    }

    resize();
    initHeroCanvas.start = start;
    initHeroCanvas.stop = stop;
    onReady(start);
  }

  
  function initParallax() {
    if (reduced) { return; }
    var bandPhoto = document.querySelector('.band-photo');
    var ticking = false;

    function update() {
      var wide = window.innerWidth >= 900;

      if (!wide) {
        if (heroContent) { heroContent.style.transform = ''; heroContent.style.opacity = ''; }
        if (heroCanvas) { heroCanvas.style.transform = ''; }
      } else if (hero) {
        var p = clamp(window.scrollY / Math.max(1, hero.offsetHeight), 0, 1);
        if (heroContent) {
          heroContent.style.transform = 'translate3d(0,' + (p * 60).toFixed(2) + 'px,0)';
          heroContent.style.opacity = String(1 - p * 0.6);
        }
        if (heroCanvas && !lowPower) {
          heroCanvas.style.transform = 'translate3d(0,' + (p * 120).toFixed(2) + 'px,0)';
        }
      }

      if (bandPhoto) {
        var rect = bandPhoto.getBoundingClientRect();
        var vh = window.innerHeight || 1;
        if (rect.bottom > -120 && rect.top < vh + 120) {
          var t = (rect.top + rect.height / 2 - vh / 2) / vh;
          bandPhoto.style.setProperty('--py', (t * 30).toFixed(2) + 'px');
        }
      }
    }

    function request() {
      if (ticking) { return; }
      ticking = true;
      requestAnimationFrame(function () { update(); ticking = false; });
    }

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
  }

  
  function initCardEffects() {
    if (reduced || !fine) { return; }

    var pending = null;
    document.addEventListener('pointermove', function (event) {
      var target = event.target instanceof Element ? event.target.closest('.glass') : null;
      if (!target) { return; }
      pending = { card: target, x: event.clientX, y: event.clientY };
      if (pending.frame) { return; }
      pending.frame = requestAnimationFrame(function () {
        if (!pending) { return; }
        var rect = pending.card.getBoundingClientRect();
        pending.card.style.setProperty('--mx', (pending.x - rect.left) + 'px');
        pending.card.style.setProperty('--my', (pending.y - rect.top) + 'px');
        pending.frame = 0;
      });
    }, { passive: true });

    $$('.tilt').forEach(function (card) {
      card.addEventListener('pointermove', function (event) {
        var rect = card.getBoundingClientRect();
        var px = (event.clientX - rect.left) / rect.width - 0.5;
        var py = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = 'perspective(800px) rotateX(' + (-py * 12).toFixed(2) + 'deg) rotateY(' + (px * 12).toFixed(2) + 'deg) translateY(-4px)';
      }, { passive: true });
      card.addEventListener('pointerleave', function () {
        card.style.transform = '';
      });
    });

    $$('.magnetic').forEach(function (button) {
      button.addEventListener('pointermove', function (event) {
        var rect = button.getBoundingClientRect();
        var px = clamp((event.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
        var py = clamp((event.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
        button.style.transform = 'translate3d(' + (px * 10).toFixed(2) + 'px,' + (py * 8).toFixed(2) + 'px,0)';
      }, { passive: true });
      button.addEventListener('pointerleave', function () {
        button.style.transform = '';
      });
    });
  }

  
  function countUp(element, target, decimals, duration) {
    var start = performance.now();
    function frame(now) {
      var p = clamp((now - start) / duration, 0, 1);
      var eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      element.textContent = (target * eased).toFixed(decimals);
      if (p < 1) { requestAnimationFrame(frame); }
    }
    requestAnimationFrame(frame);
  }

  function initReveals() {
    var revealEls = $$('.reveal, .reveal-head, .section-label');
    var stat = $('#problemStat');
    var statNumber = $('#statNumber');
    var statDone = false;

    function runStat() {
      if (statDone || !statNumber) { return; }
      statDone = true;
      var target = parseFloat(statNumber.getAttribute('data-count') || '0');
      var decimals = parseInt(statNumber.getAttribute('data-decimals') || '0', 10);
      if (reduced) {
        statNumber.textContent = target.toFixed(decimals);
      } else {
        countUp(statNumber, target, decimals, 1400);
      }
    }

    if (reduced) {
      revealEls.forEach(function (el) { el.classList.add('is-in'); });
      if (stat) { stat.classList.add('is-in'); }
      runStat();
      return;
    }

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            if (entry.target === stat) { runStat(); }
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
      revealEls.forEach(function (el) { io.observe(el); });
      if (stat) { io.observe(stat); }
    } else {
      revealEls.forEach(function (el) { el.classList.add('is-in'); });
      if (stat) { stat.classList.add('is-in'); }
      runStat();
    }
  }

  
  function initFlow() {
    var pin = $('#flowPin');
    var track = $('#flowTrack');
    var viewport = $('#flowViewport');
    if (!pin || !track || !viewport) { return; }

    var nodes = $$('.flow-node', track);
    var svg = $('#flowLineSvg');
    var basePath = $('#flowBasePath');
    var drawPath = $('#flowDrawPath');
    var maskPath = $('#flowMaskPath');
    var st = null;
    var observers = [];
    var metrics = null;
    var mode = '';
    var mq = window.matchMedia('(max-width: 899px)');
    var resizeTimer = 0;

    function clearObservers() {
      observers.forEach(function (io) { io.disconnect(); });
      observers = [];
    }

    function cleanup() {
      if (st) { st.kill(); st = null; }
      clearObservers();
      if (gsapLib) { gsapLib.set(track, { clearProps: 'transform' }); }
      track.style.transform = '';
      pin.classList.remove('is-vertical', 'is-drawn');
      nodes.forEach(function (node) { node.classList.remove('is-active'); });
    }

    function measureLine() {
      var total = track.scrollWidth;
      if (!total) { return null; }
      var pad = 22;
      var d = 'M ' + pad + ' 3 H ' + (total - pad);
      [basePath, drawPath, maskPath].forEach(function (path) {
        if (path) { path.setAttribute('d', d); }
      });
      if (svg) {
        svg.setAttribute('viewBox', '0 0 ' + total + ' 6');
        svg.style.width = total + 'px';
      }
      var len = Math.max(1, total - pad * 2);
      if (maskPath) {
        maskPath.style.strokeDasharray = String(len);
        maskPath.style.strokeDashoffset = String(len);
      }
      return { total: total, pad: pad, len: len };
    }

    function setupVertical() {
      cleanup();
      mode = 'vertical';
      pin.classList.add('is-vertical');

      if ('IntersectionObserver' in window) {
        var nodeIO = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) { entry.target.classList.add('is-active'); }
          });
        }, { threshold: 0.2 });
        nodes.forEach(function (node) { nodeIO.observe(node); });
        observers.push(nodeIO);

        var lineIO = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) { pin.classList.add('is-drawn'); }
          });
        }, { threshold: 0.05 });
        lineIO.observe(track);
        observers.push(lineIO);
      } else {
        nodes.forEach(function (node) { node.classList.add('is-active'); });
        pin.classList.add('is-drawn');
      }
    }

    function setupHorizontal() {
      cleanup();
      mode = 'horizontal';
      metrics = measureLine();
      if (!metrics) { setupVertical(); return; }
      if (nodes[0]) { nodes[0].classList.add('is-active'); }

      st = scrollTriggerLib.create({
        trigger: pin,
        start: 'top top',
        end: function () { return '+=' + Math.round(window.innerHeight * 2.5); },
        pin: true,
        pinSpacing: true,
        scrub: 1,
        invalidateOnRefresh: true,
        onUpdate: function (self) {
          var total = track.scrollWidth;
          var travel = Math.max(0, total - viewport.clientWidth);
          if (gsapLib) { gsapLib.set(track, { x: -travel * self.progress }); }
          if (maskPath && metrics) {
            maskPath.style.strokeDashoffset = String(metrics.len * (1 - self.progress));
          }
          if (metrics) {
            var drawX = metrics.pad + metrics.len * self.progress;
            nodes.forEach(function (node, index) {
              var center = node.offsetLeft + node.offsetWidth / 2;
              node.classList.toggle('is-active', index === 0 || center <= drawX + 50);
            });
          }
        },
        onRefresh: function () {
          metrics = measureLine() || metrics;
        }
      });
    }

    function setup() {
      var forceVertical = mq.matches || reduced || !gsapLib || !scrollTriggerLib;
      if (forceVertical) {
        setupVertical();
      } else {
        setupHorizontal();
      }
    }

    function onResize() {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (mode === 'horizontal' && scrollTriggerLib) {
          metrics = measureLine() || metrics;
          scrollTriggerLib.refresh();
        }
      }, 140);
    }

    if (mq.addEventListener) {
      mq.addEventListener('change', setup);
    } else if (mq.addListener) {
      mq.addListener(setup);
    }
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('load', function () {
      if (mode === 'horizontal' && scrollTriggerLib) { scrollTriggerLib.refresh(); }
    });

    setup();
  }

  
  function initEconomics() {
    var range = $('#econRange');
    var panelsOut = $('#econPanelsOut');
    var barRevenue = $('#barRevenue');
    var barVariable = $('#barVariable');
    var barFixed = $('#barFixed');
    var valRevenue = $('#valRevenue');
    var valVariable = $('#valVariable');
    var valFixed = $('#valFixed');
    var readout = $('#econReadout');
    var surplusPanel = $('#surplusPanel');
    var surplusLabel = $('#surplusLabel');
    var surplusValue = $('#surplusValue');
    var compRevenue = $('#compRevenue');
    var compVarValue = $('#compVarValue');
    var compFixedValue = $('#compFixedValue');
    var compVariable = $('#compVariable');
    var compFixed = $('#compFixed');
    var compTrack = $('#compTrack');
    if (!range || !surplusValue) { return; }

    var maxRevenue = 200 * 750;
    var panels = parseInt(range.value, 10) || 100;
    var surplusShown = reduced ? 15000 : 0;
    var surplusAnimated = false;
    var wasDeficit = false;
    var liveTimer = 0;
    var tweenFrame = 0;

    function currentSurplus() {
      return panels * 750 - panels * 450 - 15000;
    }

    function setSurplus(to, animate) {
      if (!animate || reduced) {
        surplusShown = to;
        surplusValue.textContent = formatINR(to);
        return;
      }
      if (tweenFrame) { cancelAnimationFrame(tweenFrame); }
      var from = surplusShown;
      var start = performance.now();
      var duration = 400;
      function frame(now) {
        var p = clamp((now - start) / duration, 0, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        var value = Math.round(from + (to - from) * eased);
        surplusShown = value;
        surplusValue.textContent = formatINR(value);
        if (p < 1) {
          tweenFrame = requestAnimationFrame(frame);
        } else {
          surplusShown = to;
          surplusValue.textContent = formatINR(to);
          tweenFrame = 0;
        }
      }
      tweenFrame = requestAnimationFrame(frame);
    }

    function update(animate) {
      var revenue = panels * 750;
      var variable = panels * 450;
      var fixed = 15000;
      var surplus = revenue - variable - fixed;

      if (panelsOut) { panelsOut.textContent = String(panels); }
      if (valRevenue) { valRevenue.textContent = formatINR(revenue); }
      if (valVariable) { valVariable.textContent = formatINR(variable); }
      if (valFixed) { valFixed.textContent = formatINR(fixed); }

      if (barRevenue) { barRevenue.style.setProperty('--bar', String(revenue / maxRevenue)); }
      if (barVariable) { barVariable.style.setProperty('--bar', String(variable / maxRevenue)); }
      if (barFixed) { barFixed.style.setProperty('--bar', String(fixed / maxRevenue)); }

      var deficit = surplus < 0;
      if (surplusPanel) {
        surplusPanel.classList.toggle('is-deficit', deficit);
        if (deficit && !wasDeficit && !reduced) {
          surplusPanel.classList.remove('is-shaking');
          void surplusPanel.offsetWidth;
          surplusPanel.classList.add('is-shaking');
          window.setTimeout(function () { surplusPanel.classList.remove('is-shaking'); }, 340);
        }
      }
      wasDeficit = deficit;
      if (surplusLabel) {
        surplusLabel.textContent = deficit ? 'OPERATING DEFICIT' : 'OPERATING SURPLUS';
      }
      setSurplus(surplus, !!animate && surplusAnimated);

      if (compRevenue) { compRevenue.textContent = formatINR(revenue); }
      if (compVarValue) { compVarValue.textContent = formatINR(variable); }
      if (compFixedValue) { compFixedValue.textContent = formatINR(fixed); }
      var revenueBase = revenue > 0 ? revenue : 1;
      if (compVariable) { compVariable.style.setProperty('--v', String(variable / revenueBase)); }
      if (compFixed) { compFixed.style.setProperty('--f', String(fixed / revenueBase)); }
      if (compTrack) {
        compTrack.style.setProperty('--v', String(variable / revenueBase));
        compTrack.style.setProperty('--f', String(fixed / revenueBase));
      }

      var surplusText = surplus < 0 ? '−' + formatINR(Math.abs(surplus)) : formatINR(surplus);
      var readoutText = panels + ' panels → ' + formatINR(revenue) + ' revenue − ' +
        formatINR(variable) + ' variable − ' + formatINR(fixed) + ' fixed = ' +
        surplusText + ' ' + (deficit ? 'operating deficit' : 'operating surplus');

      window.clearTimeout(liveTimer);
      liveTimer = window.setTimeout(function () {
        if (readout) { readout.textContent = readoutText; }
      }, 300);
    }

    range.addEventListener('input', function () {
      panels = parseInt(range.value, 10) || 0;
      update(true);
    });

    range.addEventListener('change', function () {
      var value = parseInt(range.value, 10) || 0;
      if (Math.abs(value - 50) <= 3) {
        panels = 50;
        range.value = '50';
        update(true);
      }
    });

    if ('IntersectionObserver' in window && !reduced) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !surplusAnimated) {
            surplusAnimated = true;
            setSurplus(currentSurplus(), true);
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.3 });
      if (surplusPanel) { io.observe(surplusPanel); }
    } else {
      surplusAnimated = true;
    }

    update(false);
    if (!reduced) {
      surplusValue.textContent = '₹0';
      surplusShown = 0;
    }
  }

  
  function initEgg() {
    var grid = $('#eggGrid');
    var count = $('#eggCount');
    if (!grid) { return; }
    var popped = 0;
    for (var i = 0; i < 40; i += 1) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'egg-bubble';
      button.tabIndex = -1;
      button.setAttribute('aria-hidden', 'true');
      grid.appendChild(button);
    }
    var audioCtx = null;
    function getCtx() {
      if (!audioCtx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { return null; }
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') { audioCtx.resume(); }
      return audioCtx;
    }
    function playPop() {
      var ctx = getCtx();
      if (!ctx) { return; }
      var t = ctx.currentTime;
      var len = Math.floor(ctx.sampleRate * 0.06);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = buf.getChannelData(0);
      for (var j = 0; j < len; j += 1) {
        data[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / len, 4);
      }
      var src = ctx.createBufferSource();
      src.buffer = buf;
      var hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 700;
      var g1 = ctx.createGain();
      g1.gain.value = 0.45;
      src.connect(hp).connect(g1).connect(ctx.destination);
      src.start(t);

      var f0 = 480 + Math.random() * 260;
      var osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.25, t + 0.07);
      var g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.0001, t);
      g2.gain.exponentialRampToValueAtTime(0.30, t + 0.004);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      osc.connect(g2).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    }

    grid.addEventListener('click', function (event) {
      var target = event.target instanceof Element ? event.target.closest('.egg-bubble') : null;
      if (!target || target.classList.contains('is-popped')) { return; }
      target.classList.add('is-popped');
      playPop();
      popped += 1;
      if (count) { count.textContent = popped + ' / 40: we know, it\'s satisfying.'; }
    });
  }

  
  function initBackTop() {
    var button = $('#backTop');
    if (!button) { return; }
    button.addEventListener('click', function () {
      button.classList.add('is-popped');
      window.setTimeout(function () {
        scrollToTop(reduced);
        button.classList.remove('is-popped');
      }, reduced ? 0 : 180);
    });
  }

  function initVisibility() {
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        document.documentElement.classList.add('tab-hidden');
        if (lenis) { lenis.stop(); }
        if (gsapLib) { gsapLib.ticker.sleep(); }
        if (initCursor.pause) { initCursor.pause(); }
        if (initHeroCanvas.stop) { initHeroCanvas.stop(); }
      } else {
        document.documentElement.classList.remove('tab-hidden');
        if (lenis) { lenis.start(); }
        if (gsapLib) { gsapLib.ticker.wake(); }
        if (initCursor.resume) { initCursor.resume(); }
        if (initHeroCanvas.start) { initHeroCanvas.start(); }
      }
    });
  }

  
  function initRangeFill() {
    var ranges = document.querySelectorAll('input[type="range"]');
    Array.prototype.forEach.call(ranges, function (el) {
      function update() {
        var min = parseFloat(el.min) || 0;
        var max = parseFloat(el.max) || 100;
        var pct = max > min ? ((parseFloat(el.value) - min) / (max - min)) * 100 : 0;
        el.style.setProperty('--fill', pct.toFixed(2) + '%');
      }
      el.addEventListener('input', update);
      el.addEventListener('change', update);
      update();
    });
  }

  function init() {
    initSmoothScroll();
    initAnchorScroll();
    initNav();
    initHeroCanvas();
    initParallax();
    initRangeFill();
    initEconomics();
    initEgg();
    initBackTop();
    initVisibility();
    onReady(initCursor);
    onReady(initCardEffects);
    onReady(initReveals);
    onReady(initFlow);
    initPreloader();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
