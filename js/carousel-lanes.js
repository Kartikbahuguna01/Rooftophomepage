/* Drag / hover / auto-scroll lanes used by the marquees */

(function() {
  var mqD = matchMedia('(min-width:1101px)'),
    reduce = matchMedia('(prefers-reduced-motion: reduce)').matches,
    lanes = [];

  function el(t, c) {
    var e = document.createElement(t);
    e.className = c;
    return e
  }

  function Lane(view, track, axis, dir, speed) {
    var H = axis === 'x',
      pos = 0,
      vel = 0,
      S = 0,
      base = 0,
      lastT = '',
      drag = false,
      pressed = false,
      hover = false,
      focus = false,
      vis = false,
      sx = 0,
      lp = 0,
      samples = [],
      suppress = false,
      pid = null;
    view.classList.add('dr-lane');
    if (H) view.style.touchAction = 'pan-y';

    function len(n) {
      var r = n.getBoundingClientRect();
      return H ? r.width : r.height
    }

    function pt(e) {
      return H ? e.clientX : e.clientY
    }

    function apply() {
      if (!S) return;
      var o = -(((pos % S) + S) % S),
        t = H ? 'translate3d(' + o.toFixed(2) + 'px,0,0)' : 'translate3d(0,' + o.toFixed(2) + 'px,0)';
      if (t !== lastT) {
        lastT = t;
        track.style.transform = t
      }
    }

    function measure() {
      var set = track.firstElementChild;
      if (!set) return;
      var s = len(set),
        vl = len(view);
      if (!s || !vl) {
        S = 0;
        return
      }
      if (S && Math.abs(s - S) > .5) pos = pos / S * s;
      S = s;
      base = reduce ? 0 : speed;
      var need = Math.min(8, Math.ceil((vl + S) / S + .01));
      while (track.children.length < need) {
        var c = set.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        c.removeAttribute('data-rows');
        track.appendChild(c)
      }
      apply()
    }
    view.addEventListener('pointerenter', function(e) {
      if (e.pointerType !== 'touch') hover = true
    });
    view.addEventListener('pointerleave', function(e) {
      if (e.pointerType !== 'touch') hover = false
    });
    view.addEventListener('focusin', function() {
      focus = true
    });
    view.addEventListener('focusout', function() {
      focus = false
    });
    view.addEventListener('dragstart', function(e) {
      e.preventDefault()
    });
    view.addEventListener('pointerdown', function(e) {
      if (!S) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!H && e.pointerType === 'touch') return;
      pressed = true;
      pid = e.pointerId;
      sx = lp = pt(e);
      samples = [{
        t: performance.now(),
        p: sx
      }]
    });
    view.addEventListener('pointermove', function(e) {
      if (!pressed || e.pointerId !== pid) return;
      var p = pt(e);
      if (!drag) {
        if (Math.abs(p - sx) < 5) return;
        drag = true;
        try {
          view.setPointerCapture(pid)
        } catch (_) {}
        view.classList.add('is-grabbing');
        lp = p
      }
      pos -= (p - lp);
      lp = p;
      var n = performance.now();
      samples.push({
        t: n,
        p: p
      });
      while (samples.length > 2 && n - samples[0].t > 100) samples.shift();
      apply()
    });

    function end(e) {
      if (!pressed || e.pointerId !== pid) return;
      pressed = false;
      if (drag) {
        drag = false;
        view.classList.remove('is-grabbing');
        try {
          view.releasePointerCapture(pid)
        } catch (_) {}
        var a = samples[0],
          b = samples[samples.length - 1],
          dt = (b.t - a.t) / 1000,
          v = dt > .01 ? -(b.p - a.p) / dt : 0;
        if (performance.now() - b.t > 90) v = 0;
        vel = Math.max(-3500, Math.min(3500, v));
        suppress = true;
        setTimeout(function() {
          suppress = false
        }, 60)
      }
    }
    view.addEventListener('pointerup', end);
    view.addEventListener('pointercancel', end);
    view.addEventListener('click', function(e) {
      if (suppress) {
        e.preventDefault();
        e.stopPropagation()
      }
    }, true);
    if (H) view.addEventListener('wheel', function(e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        pos += e.deltaX;
        apply()
      }
    }, {
      passive: false
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es) {
      vis = es[es.length - 1].isIntersecting
    }, {
      rootMargin: '120px'
    }).observe(view);
    else vis = true;
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(view);
    addEventListener('load', measure);
    measure();
    var L = {
      step: function(dt, rate) {
        if (!S || !vis) return;
        if (!drag) {
          var tg = (hover || focus || pressed) ? 0 : dir * base * rate,
            k = tg === 0 ? 2.6 : 1.6;
          vel += (tg - vel) * (1 - Math.exp(-k * dt));
          pos += vel * dt
        }
        apply()
      }
    };
    lanes.push(L);
    return L
  }
  /* services: two vertical columns moving in opposite directions */
  (function() {
    var v = document.querySelector('[data-vs]');
    if (!v) return;
    var view = v.querySelector('.vs__view'),
      orig = v.querySelector('.vs__set');
    if (!view || !orig) return;
    var cards = [].slice.call(orig.children),
      cols = el('div', 'vs__cols');
    [0, 1].forEach(function(i) {
      var col = el('div', 'vs__col'),
        tr = el('div', 'vs__track'),
        st = el('div', 'vs__set');
      cards.filter(function(c, j) {
        return j % 2 === i
      }).forEach(function(c) {
        var n = c.cloneNode(true);
        n.removeAttribute('style');
        st.appendChild(n)
      });
      tr.appendChild(st);
      col.appendChild(tr);
      cols.appendChild(col);
      Lane(col, tr, 'y', i ? -1 : 1, 55)
    });
    view.textContent = '';
    view.appendChild(cols);
    v.classList.add('dr-on')
  })();
  /* projects: attach to the two existing horizontal lanes (opposite directions) */
  function attachPj() {
    var pj = document.querySelector('[data-pj]');
    if (!pj || pj.hidden || pj.__dr) return;
    pj.__dr = 1;
    pj.classList.add('dr-on');
    [].forEach.call(pj.querySelectorAll('.pj__view'), function(v) {
      var t = v.querySelector('.pj__track');
      Lane(v, t, 'x', t.classList.contains('pj__track--ltr') ? -1 : 1, 65)
    })
  }
  attachPj();
  if (!mqD.matches) {
    var hh = function(e) {
      if (e.matches) {
        setTimeout(attachPj, 0);
        mqD.removeEventListener('change', hh)
      }
    };
    mqD.addEventListener('change', hh)
  }
  /* reviews + team: build a draggable lane from their card grid */
  function buildH(id, dir, speed) {
    var sec = document.getElementById(id),
      g = sec && sec.querySelector('.sec__body>.grid2');
    if (!g) return;
    var wrap = el('div', 'dr'),
      view = el('div', 'dr__view'),
      tr = el('div', 'dr__track'),
      st = el('div', 'dr__set');
    wrap.setAttribute('data-drift', '');
    [].slice.call(g.children).forEach(function(c) {
      var n = c.cloneNode(true);
      n.removeAttribute('style');
      var im = n.querySelector('img');
      if (im) im.setAttribute('loading', 'eager');
      st.appendChild(n)
    });
    tr.appendChild(st);
    view.appendChild(tr);
    wrap.appendChild(view);
    g.parentNode.insertBefore(wrap, g.nextSibling);
    sec.classList.add('dr-on');
    Lane(view, tr, 'x', dir, speed)
  }

  var last = performance.now();

  function tick(t) {
    var dt = Math.min((t - last) / 1000, .2);
    last = t;
    var r = window.__kxRate || 1;
    for (var i = 0; i < lanes.length; i++) lanes[i].step(dt, r);
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick);
})();
