/* GSAP + ScrollTrigger + Lenis smooth scroll and reveal animations */

(function() {
  var R = document.documentElement;

  function bail() {
    clearTimeout(window.__mxT);
    R.classList.remove('mx-pre')
  }
  if (!window.gsap || !window.ScrollTrigger || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    bail();
    return
  }
  gsap.registerPlugin(ScrollTrigger);
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches,
    wide = matchMedia('(min-width:1101px)').matches,
    small = matchMedia('(max-width:720px)').matches;
  R.classList.add('mx');
  if (wide) R.classList.add('mx-wide');
  if (fine) R.classList.add('mx-fine');
  var $ = function(s, c) {
    return [].slice.call((c || document).querySelectorAll(s))
  };

  function wrap(im, cls) {
    var w = document.createElement('div');
    w.className = cls;
    im.parentNode.insertBefore(w, im);
    w.appendChild(im)
  }
  $('.card--team > img,.card--project > img').forEach(function(im) {
    wrap(im, 'card__media')
  });
  $('.why__frame > img').forEach(function(im) {
    wrap(im, 'why__zoom')
  });

  function words(el, mask) {
    var out = [];
    (function walk(n) {
      [].slice.call(n.childNodes).forEach(function(c) {
        if (c.nodeType === 3) {
          var f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function(t) {
            if (!t) return;
            if (/^\s+$/.test(t)) {
              f.appendChild(document.createTextNode(' '));
              return
            }
            var w = document.createElement('span');
            w.className = mask ? 'mx-w' : 'mx-w2';
            var i = document.createElement('span');
            i.className = 'mx-wi';
            i.textContent = t;
            w.appendChild(i);
            f.appendChild(w);
            out.push(i)
          });
          c.replaceWith(f)
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c)
      })
    })(el);
    return out
  }

  function whenReady(f) {
    if (!R.classList.contains('kx-lock')) {
      f();
      return
    }
    var mo = new MutationObserver(function() {
      if (!R.classList.contains('kx-lock')) {
        mo.disconnect();
        f()
      }
    });
    mo.observe(R, {
      attributes: true,
      attributeFilter: ['class']
    })
  }
  /* smooth scroll (desktop only) */
  var lenis = null;
  if (fine && wide && window.Lenis) {
    lenis = new Lenis({
      lerp: .09
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function(t) {
      lenis.raf(t * 1000)
    });
    gsap.ticker.lagSmoothing(0);
    if (R.classList.contains('kx-lock')) lenis.stop();
    whenReady(function() {
      lenis.start()
    });
    document.addEventListener('click', function(e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute('href').length < 2) return;
      var id = a.getAttribute('href'),
        t = id === '#home' ? 0 : document.querySelector(id);
      if (t === null) return;
      e.preventDefault();
      lenis.scrollTo(t, {
        duration: 1.5
      })
    })
  }
  /* progress + header */
  var prog = document.createElement('div');
  prog.className = 'mx-prog';
  document.body.appendChild(prog);
  prog.remove();
  var hb0 = $('.hero__bar')[0];
  if (hb0) document.body.appendChild(hb0);
  ScrollTrigger.create({
    start: 60,
    end: 1e9,
    toggleClass: {
      targets: '.hero__bar',
      className: 'is-stuck'
    }
  });

  /* text roll on buttons */
  $('.btn').forEach(function(b) {
    var s = [].slice.call(b.children).filter(function(c) {
      return c.tagName === 'SPAN' && !c.className
    })[0];
    if (!s && !b.children.length) {
      s = document.createElement('span');
      s.textContent = b.textContent;
      b.textContent = '';
      b.appendChild(s)
    }
    if (s) {
      var t = s.textContent;
      s.className = 'btn__t';
      s.innerHTML = '<span>' + t + '</span><span aria-hidden="true">' + t + '</span>'
    }
  });
  /* hero entrance */
  var H = $('.hero h1 .mx-line__in'),
    hp = $('.hero__content>p'),
    hb = $('.hero__cta .btn'),
    hs = $('.hero__strip .strip-item'),
    bar = $('.hero__bar .logo,.btn--call-sm,.nav-toggle').concat(wide ? $('.nav li') : []);
  var HW = [];
  H.forEach(function(line) {
    var nodes = [].slice.call(line.childNodes);
    line.textContent = '';
    nodes.forEach(function(n) {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(function(q) {
          if (!q) return;
          if (/^\s+$/.test(q)) {
            line.appendChild(document.createTextNode(' '))
          } else {
            var w = document.createElement('span');
            w.className = 'kx-w';
            w.textContent = q;
            line.appendChild(w);
            HW.push(w)
          }
        })
      } else {
        var w = document.createElement('span');
        w.className = 'kx-w';
        w.appendChild(n);
        line.appendChild(w);
        HW.push(w)
      }
    })
  });
  gsap.set(HW, {
    yPercent: 118,
    rotate: 4,
    transformOrigin: '0% 100%'
  });
  gsap.set(hp, {
    opacity: 0,
    y: 22,
    filter: 'blur(8px)'
  });
  gsap.set(hb, {
    opacity: 0,
    y: 26
  });
  gsap.set(hs, {
    opacity: 0,
    x: 26
  });
  gsap.set(bar, {
    opacity: 0,
    y: -12
  });
  bail();
  /* PREMIUM TEXT REVEAL - runs the moment the intro zoom lands on the hero.
     headline words rise out of their masked line one by one (slow expo ease), then the subline un-blurs and floats up,
     the two buttons follow, the trust strip + navbar settle in, and the orange "Responsibility." highlight lands last. */
  whenReady(function() {
    var done = function() {
      gsap.set([].concat(H, HW, hp, hb, hs, bar), {
        clearProps: 'transform,opacity,filter'
      });
    };
    var tl = gsap.timeline({
      onComplete: done
    });
    tl.to(bar, {
        opacity: 1,
        y: 0,
        duration: 1.1,
        stagger: .05,
        ease: 'power3.out'
      }, 0)
      .to(HW, {
        yPercent: 0,
        rotate: 0,
        duration: 1.6,
        stagger: .16,
        ease: 'expo.out'
      }, .1)
      .to(hp, {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 1.3,
        ease: 'power3.out'
      }, .85)
      .to(hb, {
        opacity: 1,
        y: 0,
        duration: 1.2,
        stagger: .14,
        ease: 'power3.out'
      }, 1.05)
      .to(hs, {
        opacity: 1,
        x: 0,
        duration: 1.2,
        stagger: .1,
        ease: 'power3.out'
      }, 1)
      .call(function() {
        var e = $('.hero h1 em')[0];
        e && e.classList.add('mx-hi');
      }, null, 1.2);
  });
  /* hero -> content curtain handoff */
  var cur = {
    trigger: 'main',
    start: 'top bottom',
    end: 'top top',
    scrub: true
  };
  gsap.to('.hero__bg', {
    yPercent: 8,
    ease: 'none',
    scrollTrigger: cur
  });
  gsap.to('.hero__shade', {
    opacity: .72,
    ease: 'none',
    scrollTrigger: cur
  });
  gsap.to('.hero__content', {
    '--hy': '-80px',
    ease: 'none',
    scrollTrigger: cur
  });
  if (fine && wide) {
    var hg = $('.hero__glow')[0],
      hx = gsap.quickTo(hg, 'x', {
        duration: .9,
        ease: 'power3'
      }),
      hy = gsap.quickTo(hg, 'y', {
        duration: .9,
        ease: 'power3'
      });
    $('.hero')[0].addEventListener('pointermove', function(e) {
      hx(e.clientX);
      hy(e.clientY)
    }, {
      passive: true
    })
  }
  /* background colour journey */
  var bgs = {
    services: 'rgb(255,255,255)',
    about: 'rgb(255,247,238)',
    projects: 'rgb(255,255,255)',
    reviews: 'rgb(13,13,14)',
    team: 'rgb(255,255,255)',
    'service-area': 'rgb(255,247,238)'
  };
  $('main > section.sec').forEach(function(s) {
    var c = bgs[s.id];
    if (c) ScrollTrigger.create({
      trigger: s,
      start: 'top 70%',
      end: 'bottom 70%',
      onToggle: function(st) {
        if (st.isActive) gsap.to(R, {
          '--mx-bg': c,
          duration: 1,
          ease: 'power2.out',
          overwrite: 'auto'
        })
      }
    })
  });
  /* section headings */
  $('.sec__head').forEach(function(hd) {
    var h2 = hd.querySelector('h2'),
      w = words(h2, true),
      sub = hd.querySelector('.sec__sub'),
      num = hd.querySelector('.sec__num');
    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: hd,
        start: 'top 82%'
      }
    });
    tl.from(w, {
      yPercent: 115,
      opacity: 0,
      duration: 1.25,
      ease: 'power4.out',
      stagger: .07
    }, 0).from(h2, {
      letterSpacing: '.06em',
      duration: 1.4,
      ease: 'power4.out'
    }, 0).from(sub, {
      opacity: 0,
      y: 16,
      duration: .9,
      ease: 'power3.out'
    }, .35);
    if (num && !small) {
      var n = parseInt(num.textContent, 10),
        o = {
          v: 0
        };
      tl.from(num, {
        opacity: 0,
        duration: .8
      }, 0).to(o, {
        v: n,
        duration: 1.1,
        ease: 'power2.out',
        onUpdate: function() {
          num.textContent = ('0' + Math.round(o.v)).slice(-2)
        }
      }, 0);
      gsap.to(num, {
        yPercent: -25,
        ease: 'none',
        scrollTrigger: {
          trigger: hd.parentNode,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      })
    }
  });
  /* services + projects */
  if ($('.vs__view')[0]) gsap.from('.vs__view', {
    clipPath: 'inset(0 0 100% 0)',
    duration: 1.5,
    ease: 'power3.inOut',
    scrollTrigger: {
      trigger: '.vs',
      start: 'top 80%'
    }
  });
  if ($('.pj__lane')[0]) gsap.fromTo('.pj__lane', {
    x: function(i) {
      return i ? -140 : 140
    },
    opacity: .2
  }, {
    x: 0,
    opacity: 1,
    ease: 'none',
    scrollTrigger: {
      trigger: '.sec--projects .sec__body',
      start: 'top 90%',
      end: 'top 35%',
      scrub: true
    }
  });
  /* why */
  var fr = $('.why__frame')[0];
  if (fr) {
    var im = fr.querySelector('img');
    gsap.fromTo(fr, {
      clipPath: 'inset(14% 10% 14% 10% round 36px)'
    }, {
      clipPath: 'inset(0% 0% 0% 0% round 18px)',
      ease: 'none',
      scrollTrigger: {
        trigger: fr,
        start: 'top 92%',
        end: 'top 35%',
        scrub: .6
      }
    });
    gsap.fromTo(im, {
      scale: 1.3,
      yPercent: -5
    }, {
      scale: 1.12,
      yPercent: 5,
      ease: 'none',
      scrollTrigger: {
        trigger: fr,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    })
  }
  var wtl = $('.why__title')[0];
  if (wtl) {
    var tw = words(wtl, true);
    gsap.from(tw, {
      yPercent: 115,
      duration: 1,
      ease: 'power4.out',
      stagger: .06,
      scrollTrigger: {
        trigger: wtl,
        start: 'top 88%'
      }
    })
  }
  var wt = $('.why__text')[0];
  if (wt) {
    var ww = words(wt, false);
    gsap.fromTo(ww, {
      opacity: .15
    }, {
      opacity: 1,
      stagger: .12,
      ease: 'none',
      scrollTrigger: {
        trigger: wt,
        start: 'top 88%',
        end: 'bottom 55%',
        scrub: true
      }
    })
  }
  /* reviews: stacked entrance, star pop */
  if (!small) gsap.from('.review', {
    y: 56,
    opacity: 0,
    scale: .92,
    duration: 1.2,
    stagger: .14,
    ease: 'power4.out',
    clearProps: 'transform,opacity',
    scrollTrigger: {
      trigger: '.sec--reviews .grid2',
      start: 'top 82%'
    }
  });
  else gsap.from('.sec--reviews .grid2', {
    y: 50,
    opacity: 0,
    duration: 1,
    ease: 'power4.out',
    scrollTrigger: {
      trigger: '.sec--reviews .grid2',
      start: 'top 88%'
    }
  });
  $('.review').forEach(function(r) {
    gsap.from(r.querySelectorAll('.stars svg'), {
      scale: 0,
      rotate: -90,
      stagger: .08,
      duration: .6,
      ease: 'back.out(2.2)',
      scrollTrigger: {
        trigger: r,
        start: 'top 85%'
      }
    })
  });
  /* team: masked rise */
  if (!small) gsap.from('.card--team', {
    clipPath: 'inset(100% 0% 0% 0%)',
    y: 60,
    duration: 1.3,
    stagger: .12,
    ease: 'power4.out',
    clearProps: 'clipPath,transform',
    scrollTrigger: {
      trigger: '.sec--team .grid2',
      start: 'top 82%'
    }
  });
  else gsap.from('.sec--team .grid2', {
    y: 50,
    opacity: 0,
    duration: 1,
    ease: 'power4.out',
    scrollTrigger: {
      trigger: '.sec--team .grid2',
      start: 'top 88%'
    }
  });
  $('.card--team').forEach(function(c) {
    c.tabIndex = 0
  });
  /* map reveal + CTAs */
  gsap.fromTo('.map', {
    clipPath: 'circle(0% at 50% 42%)'
  }, {
    clipPath: 'circle(80% at 50% 42%)',
    duration: 1.7,
    ease: 'power3.inOut',
    scrollTrigger: {
      trigger: '.map',
      start: 'top 80%'
    }
  });
  gsap.from('.map__pin', {
    y: -90,
    opacity: 0,
    duration: 1,
    delay: .9,
    ease: 'bounce.out',
    scrollTrigger: {
      trigger: '.map',
      start: 'top 80%'
    }
  });
  if (!small) {
    gsap.from('.cta--center', {
      x: -70,
      opacity: 0,
      duration: 1.2,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: '.grid2--cta',
        start: 'top 85%'
      }
    });
    gsap.from('.cta--left', {
      x: 70,
      opacity: 0,
      duration: 1.2,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: '.grid2--cta',
        start: 'top 85%'
      }
    })
  }
  $('.cta').forEach(function(c) {
    gsap.fromTo(c, {
      '--py': '-6%'
    }, {
      '--py': '6%',
      ease: 'none',
      scrollTrigger: {
        trigger: c,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
    var e = c.querySelector('h3 em');
    e && ScrollTrigger.create({
      trigger: c,
      start: 'top 70%',
      once: true,
      onEnter: function() {
        e.classList.add('mx-hi')
      }
    })
  });
  /* footer finale */
  gsap.fromTo('.footer', {
    clipPath: 'inset(0 4% 0 4% round 40px 40px 0 0)'
  }, {
    clipPath: 'inset(0 0% 0 0% round 0px)',
    ease: 'none',
    scrollTrigger: {
      trigger: '.footer',
      start: 'top bottom',
      end: 'top 40%',
      scrub: true
    }
  });
  gsap.fromTo('.footer__bg', {
    yPercent: -8
  }, {
    yPercent: 8,
    ease: 'none',
    scrollTrigger: {
      trigger: '.footer',
      start: 'top bottom',
      end: 'bottom bottom',
      scrub: true
    }
  });
  var ft = $('.footer__tag')[0];
  if (ft) {
    var fw = words(ft, true);
    gsap.from(fw, {
      yPercent: 115,
      duration: 1,
      ease: 'power4.out',
      stagger: .05,
      scrollTrigger: {
        trigger: ft,
        start: 'top 92%'
      }
    })
  }
  gsap.from('.footer__form', {
    y: 30,
    opacity: 0,
    duration: 1,
    ease: 'power4.out',
    scrollTrigger: {
      trigger: '.footer__form',
      start: 'top 95%'
    }
  });
  gsap.from('.footer__links a,.footer__contact li,.footer__social li', {
    y: 24,
    opacity: 0,
    stagger: .05,
    duration: .8,
    ease: 'power4.out',
    scrollTrigger: {
      trigger: '.footer__row',
      start: 'top 92%'
    }
  });
  var mega = $('.footer__mega')[0];
  if (mega) {
    mega.innerHTML = mega.textContent.split('').map(function(c) {
      return '<span>' + c + '</span>'
    }).join('');
    gsap.from(mega.children, {
      yPercent: 100,
      duration: 1.4,
      stagger: .05,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: mega,
        start: 'top 98%'
      }
    })
  }
  var f = $('#contact-form')[0];
  if (f) f.addEventListener('submit', function() {
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.elements.email.value.trim());
    f.classList.remove('mx-shake', 'mx-ok');
    void f.offsetWidth;
    f.classList.add(ok ? 'mx-ok' : 'mx-shake')
  });
  /* nav indicator */
  var nul = $('.nav ul')[0];
  if (nul && wide) {
    var ind = document.createElement('i');
    ind.className = 'nav__ind';
    nul.style.position = 'relative';
    nul.appendChild(ind);
    var hov = false;
    var act = function() {
      return nul.querySelector('a.is-active') || nul.querySelector('a')
    };
    var mv = function(a) {
      var r = a.getBoundingClientRect(),
        p = nul.getBoundingClientRect();
      ind.style.width = r.width + 'px';
      ind.style.transform = 'translateX(' + (r.left - p.left) + 'px)'
    };
    $('a', nul).forEach(function(a) {
      a.addEventListener('mouseenter', function() {
        hov = true;
        mv(a)
      })
    });
    nul.addEventListener('mouseleave', function() {
      hov = false;
      mv(act())
    });
    new MutationObserver(function() {
      if (!hov) mv(act())
    }).observe(nul, {
      subtree: true,
      attributes: true,
      attributeFilter: ['class']
    });
    addEventListener('resize', function() {
      mv(act())
    });
    whenReady(function() {
      mv(act())
    });
    mv(act())
  }
  /* cards: tilt + light, magnetic buttons, coarse-pointer highlight */
  if (fine) {
    var cc = null;

    function rs(c) {
      c.classList.remove('is-tilt');
      c.style.setProperty('--rx', '0deg');
      c.style.setProperty('--ry', '0deg')
    }
    document.addEventListener('pointermove', function(e) {
      var c = e.target.closest && e.target.closest('.card,.review');
      if (cc && cc !== c) rs(cc);
      cc = c;
      if (!c) return;
      var r = c.getBoundingClientRect(),
        px = (e.clientX - r.left) / r.width,
        py = (e.clientY - r.top) / r.height,
        k = c.classList.contains('card--team') ? 3 : c.classList.contains('review') ? 2.5 : 5;
      c.style.setProperty('--ry', ((px - .5) * k).toFixed(2) + 'deg');
      c.style.setProperty('--rx', ((.5 - py) * k).toFixed(2) + 'deg');
      c.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
      c.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      c.classList.add('is-tilt')
    }, {
      passive: true
    });
    document.documentElement.addEventListener('mouseleave', function() {
      cc && rs(cc)
    });
    var act2 = new Set(),
      run = false;

    function loop() {
      var live = false;
      act2.forEach(function(b) {
        b._x += (b._tx - b._x) * .18;
        b._y += (b._ty - b._y) * .18;
        b.style.setProperty('--tx', b._x.toFixed(2) + 'px');
        b.style.setProperty('--ty', b._y.toFixed(2) + 'px');
        if (Math.abs(b._x - b._tx) > .05 || Math.abs(b._y - b._ty) > .05) live = true;
        else if (!b._tx && !b._ty) act2.delete(b)
      });
      if (live || act2.size) requestAnimationFrame(loop);
      else run = false
    }
    var mb = null;
    document.addEventListener('pointerover', function(e) {
      var b = e.target.closest('.btn');
      if (b && !b.contains(e.relatedTarget)) {
        var r = b.getBoundingClientRect();
        b.style.setProperty('--bx', (e.clientX - r.left) + 'px');
        b.style.setProperty('--by', (e.clientY - r.top) + 'px')
      }
    });
    document.addEventListener('pointermove', function(e) {
      var b = e.target.closest && e.target.closest('.btn:not(.btn--map)');
      if (mb && mb !== b) {
        mb._tx = 0;
        mb._ty = 0
      }
      mb = b;
      if (!b) return;
      var r = b.getBoundingClientRect();
      b._x = b._x || 0;
      b._y = b._y || 0;
      b._tx = (e.clientX - r.left - r.width / 2) * .28;
      b._ty = (e.clientY - r.top - r.height / 2) * .32;
      act2.add(b);
      if (!run) {
        run = true;
        requestAnimationFrame(loop)
      }
    }, {
      passive: true
    });
  } else {
    var io = new IntersectionObserver(function(es) {
      es.forEach(function(en) {
        en.target.classList.toggle('is-lit', en.isIntersecting)
      })
    }, {
      rootMargin: '-38% 0px -38% 0px'
    });
    $('.card--team').forEach(function(c) {
      io.observe(c)
    })
  }
  /* cursor ring */
  if (fine && wide) {
    var ring = document.createElement('div');
    ring.className = 'mx-cur';
    ring.innerHTML = '<span></span>';
    document.body.appendChild(ring);
    var lab = ring.firstChild,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      on = false;
    addEventListener('pointermove', function(e) {
      tx = e.clientX;
      ty = e.clientY;
      if (!on) {
        on = true;
        x = tx;
        y = ty;
        ring.classList.add('on')
      }
      var t = e.target.closest && e.target.closest('a,button,.card,.review,input'),
        s = '';
      if (t) {
        if (t.matches('input')) s = 'text';
        else if (t.matches('.card')) {
          s = 'card';
          lab.textContent = t.closest('[data-drift],.vs,.pj') ? 'Drag' : t.matches('.card--team') ? 'Meet' : t.matches('.card--project') ? 'View' : 'Explore'
        } else if (t.matches('.review')) s = '';
        else s = 'link'
      }
      if (ring.dataset.s !== s) ring.dataset.s = s
    }, {
      passive: true
    });
    document.documentElement.addEventListener('mouseleave', function() {
      ring.classList.remove('on');
      on = false
    });
    gsap.ticker.add(function() {
      x += (tx - x) * .2;
      y += (ty - y) * .2;
      ring.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)'
    })
  }
  /* scroll-velocity: skew cards in dark/team sections, speed up marquees */
  if (fine && wide) {
    var skLast = '',
      skOn = false,
      v = 0,
      sk = 0,
      rate = 1,
      anims = [],
      last = 0,
      skEls = $('.sec--reviews,.sec--team');
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: function(s) {
        v = s.getVelocity()
      }
    });
    gsap.ticker.add(function(t) {
      v *= .92;
      var tg = Math.max(-2.5, Math.min(2.5, -v / 900));
      sk += (tg - sk) * .12;
      if (Math.abs(sk) < .01) sk = 0;
      var skN = sk !== 0;
      if (skN !== skOn) {
        skOn = skN;
        R.classList.toggle('sk-on', skN)
      }
      var skS = sk.toFixed(2) + 'deg';
      if (skS !== skLast) {
        skLast = skS;
        skEls.forEach(function(s) {
          s.style.setProperty('--sk', skS)
        })
      }
      if (t - last > 1 || !anims.length) {
        last = t;
        anims = $('.vs__track,.pj__track').reduce(function(a, el) {
          return a.concat(el.getAnimations ? el.getAnimations() : [])
        }, [])
      }
      var tr = 1 + Math.min(Math.abs(v) / 350, 4);
      rate += (tr - rate) * .08;
      window.__kxRate = rate
    })
  }
  if (wide) $('main > section.sec').forEach(function(sc) {
    var hd = sc.querySelector('.sec__head');
    if (hd) gsap.to(hd, {
      opacity: .2,
      ease: 'none',
      scrollTrigger: {
        trigger: sc,
        start: 'bottom 60%',
        end: 'bottom 20%',
        scrub: true
      }
    })
  });
  $('.sec__body').forEach(function(b) {
    if (b.closest('.sec--services,.sec--team,.sec--reviews')) return;
    gsap.from(b, {
      y: 48,
      opacity: 0,
      duration: 1.4,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: b,
        start: 'top 90%'
      }
    })
  });
  var heroEl = $('.hero')[0],
    mainEl = $('main')[0],
    heroHid = false;

  function heroVis() {
    var y = scrollY,
      top = mainEl.getBoundingClientRect().top + y,
      vh = innerHeight;
    if (!heroHid && y > top + vh * 1.7) {
      heroHid = true;
      heroEl.style.visibility = 'hidden'
    } else if (heroHid && y < top + vh * 1.3) {
      heroHid = false;
      heroEl.style.visibility = ''
    }
  }
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: heroVis,
    onRefresh: heroVis
  });
  addEventListener('load', function() {
    ScrollTrigger.refresh()
  });
})();
