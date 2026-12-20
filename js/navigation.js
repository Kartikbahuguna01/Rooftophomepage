/* Mobile navigation menu, smooth anchors and small page behaviours */

(function() {
  'use strict';

  // ---- Mobile navigation ----
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    var setOpen = function(open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', function() {
      setOpen(!nav.classList.contains('is-open'));
    });
    nav.addEventListener('click', function(e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') setOpen(false);
    });
  }

  // ---- Active nav link follows scroll position ----
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var map = {
    '#home': '#home',
    '#services': '#services',
    '#projects': '#projects',
    '#about': '#about',
    '#reviews': '#projects',
    '#team': '#about',
    '#service-area': '#contact',
    '#contact': '#contact'
  };
  var heroEl = document.querySelector('header.hero');
  var secEls = Array.prototype.slice.call(document.querySelectorAll('section[id], footer[id]'));
  var ticking = false;

  function setActive() {
    ticking = false;
    var vh = window.innerHeight,
      target = '#home';
    if (document.querySelector('main').getBoundingClientRect().top <= vh * 0.5) {
      secEls.forEach(function(s) {
        var head = s.querySelector('.sec__head') || s;
        if (head.getBoundingClientRect().top <= vh * 0.5) target = map['#' + s.id] || target;
      });
    }
    links.forEach(function(a) {
      a.classList.toggle('is-active', a.getAttribute('href') === target);
    });
  }
  window.addEventListener('scroll', function() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(setActive);
    }
  }, {
    passive: true
  });
  window.addEventListener('resize', setActive);
  setActive();

  // ---- "Get In Touch" form: validates, then opens the visitor's mail app ----
  var form = document.getElementById('contact-form');
  var msg = document.getElementById('form-msg');
  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      var input = form.elements.email;
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      msg.classList.toggle('is-error', !ok);
      if (!ok) {
        msg.textContent = 'Please enter a valid email address.';
        input.focus();
        return;
      }
      msg.textContent = 'Opening your email app\u2026';
      var body = 'Hello Kestrowe Roofing,\n\nPlease contact me about a roofing quote.\n\nMy email: ' + input.value.trim();
      window.location.href = 'mailto:info@kestroweroofing.com?subject=' + encodeURIComponent('Roofing quote request') + '&body=' + encodeURIComponent(body);
    });
  }

  // ---- Carousel dots (mobile swipe lists) ----
  document.querySelectorAll('.sec .grid2:not(.grid2--cta)').forEach(function(track) {
    var items = Array.prototype.slice.call(track.children);
    if (items.length < 2) return;
    var dots = document.createElement('div');
    dots.className = 'dots';
    var btns = items.map(function(el, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Go to item ' + (i + 1));
      b.addEventListener('click', function() {
        track.scrollTo({
          left: el.offsetLeft - track.firstElementChild.offsetLeft,
          behavior: 'smooth'
        });
      });
      dots.appendChild(b);
      return b;
    });
    track.insertAdjacentElement('afterend', dots);
    var update = function() {
      var best = 0,
        min = Infinity;
      var base = track.firstElementChild.offsetLeft;
      var atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
      items.forEach(function(el, i) {
        var d = Math.abs(el.offsetLeft - base - track.scrollLeft);
        if (d < min) {
          min = d;
          best = i;
        }
      });
      if (atEnd) best = items.length - 1;
      btns.forEach(function(b, i) {
        b.classList.toggle('is-on', i === best);
        if (i === best) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });
      items.forEach(function(el, i) {
        el.classList.toggle('is-current', i === best);
      });
    };
    track.addEventListener('scroll', function() {
      window.requestAnimationFrame(update);
    }, {
      passive: true
    });

    // Click-and-drag swiping for mouse (desktop browser at mobile width)
    var mq = window.matchMedia('(max-width:720px)');
    var down = false,
      moved = false,
      sx = 0,
      sl = 0,
      lastX = 0,
      lastT = 0,
      vel = 0,
      pid = null;
    track.addEventListener('dragstart', function(e) {
      e.preventDefault();
    });
    track.addEventListener('pointerdown', function(e) {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !mq.matches) return;
      down = true;
      moved = false;
      sx = lastX = e.clientX;
      sl = track.scrollLeft;
      lastT = performance.now();
      vel = 0;
      pid = e.pointerId;
    });
    track.addEventListener('pointermove', function(e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 5) {
        moved = true;
        track.classList.add('is-drag');
        try {
          track.setPointerCapture(pid);
        } catch (_) {}
      }
      if (!moved) return;
      var now = performance.now(),
        dt = now - lastT || 1;
      vel = 0.8 * vel + 0.2 * ((lastX - e.clientX) / dt);
      lastX = e.clientX;
      lastT = now;
      track.scrollLeft = sl - dx;
    });
    var end = function() {
      if (!down) return;
      down = false;
      if (!moved) return;
      track.classList.remove('is-drag');
      var base = track.firstElementChild.offsetLeft;
      var target = track.scrollLeft + vel * 220,
        best = 0,
        min = Infinity;
      items.forEach(function(el, i) {
        var d = Math.abs(el.offsetLeft - base - target);
        if (d < min) {
          min = d;
          best = i;
        }
      });
      track.scrollTo({
        left: items[best].offsetLeft - base,
        behavior: 'smooth'
      });
      setTimeout(function() {
        moved = false;
      }, 0);
    };
    track.addEventListener('pointerup', end);
    track.addEventListener('pointercancel', end);
    track.addEventListener('click', function(e) {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
    update();
  });
})();
