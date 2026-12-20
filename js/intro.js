/* Cinematic welcome intro: logo, clockwise image reveal, zoom into the hero */

(function() {
  var r = document.documentElement,
    ov = document.getElementById('kx-intro'),
    st = document.getElementById('kx-stage');
  var tiles = [].slice.call(ov.querySelectorAll('.kx-tile')),
    centre = document.getElementById('kx-centre');
  var CA = 1487 / 1058;
  /* centre tile uses the hero's own image so the landing is pixel-identical */
  try {
    var bg = getComputedStyle(document.querySelector('.hero__bg')).backgroundImage,
      mm = /url\(["']?([^"')]+)["']?\)/.exec(bg);
    if (mm && mm[1]) centre.querySelector('img').src = mm[1];
  } catch (e) {}

  function layout() {
    var de = document.documentElement,
      vw = ov.clientWidth || de.clientWidth,
      vh = ov.clientHeight || de.clientHeight; /* overlay box = what is actually visible (excludes any scrollbar gutter) */
    st.style.width = vw + 'px';
    st.style.height = vh + 'px';
    var g = Math.max(8, Math.min(14, Math.round(vw * .007)));
    var HA = vw / vh,
      ch = Math.min(.64 * (vh - 4 * g), (vw - 4 * g - .22 * vw) / HA),
      cw = ch * HA,
      rh = (vh - 4 * g - ch) / 2,
      w = (vw - 6 * g) / 5,
      L = (vw - 4 * g - cw) / 2;
    var rowY = [g, g + rh + g, g + rh + g + ch + g],
      mid = rowY[1];
    tiles.forEach(function(t) {
      var x, y, tw, th;
      if (t === centre) {
        x = g + L + g;
        y = mid;
        tw = cw;
        th = ch;
      } else {
        var row = +t.dataset.r,
          col = +t.dataset.c;
        if (row === 1) {
          tw = L;
          th = ch;
          y = mid;
          x = col === 0 ? g : vw - g - L;
        } else {
          tw = w;
          th = rh;
          y = rowY[row];
          x = g + col * (w + g);
        }
      }
      t.style.left = x + 'px';
      t.style.top = y + 'px';
      t.style.width = tw + 'px';
      t.style.height = th + 'px';
      var mx = x + tw / 2 - vw / 2,
        my = y + th / 2 - vh / 2,
        d = Math.hypot(mx, my) || 1;
      t.style.setProperty('--dx', (mx / d).toFixed(3));
      t.style.setProperty('--dy', (my / d).toFixed(3));
    });
    return {
      vw: vw,
      vh: vh,
      cw: cw,
      ch: ch
    };
  }
  var geo = layout(),
    fa = null;
  addEventListener('resize', function() {
    if (!zooming) {
      if (fa) {
        fa.cancel();
        fa = null;
      }
      geo = layout();
    }
  });
  var zooming = false;
  if (!r.classList.contains('kx-play')) return;
  var T = [],
    done = false;

  function at(ms, f) {
    T.push(setTimeout(f, ms));
  }
  var ring = [].slice.call(ov.querySelectorAll('.kx-ring')).sort(function(a, b) {
    return a.dataset.o - b.dataset.o;
  });
  try {
    history.scrollRestoration = 'manual';
    scrollTo(0, 0);
  } catch (e) {}
  /* decode the (shared) hero image up front so the hand-off never waits on it */
  try {
    var cimg = centre.querySelector('img'),
      pre = new Image();
    pre.src = cimg.src;
    if (pre.decode) pre.decode().catch(function() {});
    if (cimg.decode) cimg.decode().catch(function() {});
  } catch (e) {}
  /* STEP 06: centre has filled the viewport -> release the homepage (navbar, headline, subheading, CTAs) and
     lift the overlay. The overlay holds two frames first so the hero background is certainly painted underneath. */
  function finish() {
    if (done) return;
    done = true;
    /* no fade: the zoomed image already IS the hero (same pixels, same 30% black layer), so the overlay is just removed
       and the homepage details (navbar, headline, subheading, CTAs) come in on top of it */
    requestAnimationFrame(function() {
      requestAnimationFrame(function() {
        ov.remove();
        r.classList.remove('kx-lock', 'kx-play');
        setTimeout(function() {
          r.classList.remove('kx-on');
        }, 500);
      });
    });
  }
  /* timings (ms) - whole welcome now ~4s (was ~8.8s) */
  var LOGO_IN = 100,
    LOGO_OUT = 1200,
    RING0 = 1300,
    STEP = 170,
    CENTRE_GAP = 600,
    ZOOM_GAP = 950,
    ZOOM = 1300,
    EASE = 'cubic-bezier(.62,0,.22,1)';
  /* 01 logo */
  at(LOGO_IN, function() {
    ov.classList.add('s1');
  });
  at(LOGO_OUT, function() {
    ov.classList.remove('s1');
    ov.classList.add('s2');
  });
  /* 02 ring, strictly clockwise from the first position, one tile at a time */
  ring.forEach(function(t, i) {
    t.style.setProperty('--d', (i * STEP) + 'ms');
  });
  /* 03 centre image fades in last (it already carries the 30% black layer) */
  var tc = (ring.length - 1) * STEP + CENTRE_GAP; /* relative to the moment the sweep starts */
  /* 04 straight into the zoom: no hold, no shadow, no extra "focus" beat. The SAME centre element grows from where it
     stands to exactly the hero rectangle - one pure scale about its own centre, so it never slides, drifts or distorts. */
  var tz = tc + ZOOM_GAP;

  function zoom() {
    zooming = true;
    var hero = document.querySelector('.hero').getBoundingClientRect(),
      b = centre.getBoundingClientRect();
    if (!centre.animate) {
      finish();
      return;
    }
    /* ring melts away underneath while the centre is already moving */
    ring.forEach(function(t) {
      t.classList.add('kx-away');
    });
    at(750, function() {
      ring.forEach(function(t) {
        t.style.visibility = 'hidden';
      });
    });
    var w0 = centre.offsetWidth,
      h0 = centre.offsetHeight,
      l0 = centre.offsetLeft,
      t0 = centre.offsetTop,
      kx = hero.width / w0,
      ky = hero.height / h0,
      a;
    if (Math.abs(kx - ky) < .004) {
      var ddx = hero.left + hero.width / 2 - (l0 + w0 / 2),
        ddy = hero.top + hero.height / 2 - (t0 + h0 / 2);
      a = centre.animate([{
        transform: 'translate3d(0px,0px,0) scale(1)',
        borderRadius: '8px'
      }, {
        transform: 'translate3d(' + ddx + 'px,' + ddy + 'px,0) scale(' + kx + ')',
        borderRadius: '0px'
      }], {
        duration: ZOOM,
        easing: EASE,
        fill: 'forwards'
      });
    } else {
      a = centre.animate([{
        left: b.left + 'px',
        top: b.top + 'px',
        width: b.width + 'px',
        height: b.height + 'px',
        borderRadius: '8px'
      }, {
        left: hero.left + 'px',
        top: hero.top + 'px',
        width: hero.width + 'px',
        height: hero.height + 'px',
        borderRadius: '0px'
      }], {
        duration: ZOOM,
        easing: EASE,
        fill: 'forwards'
      });
    }
    a.onfinish = finish;
    at(ZOOM + 400, finish);
  }
  /* start the sweep only when the logo beat is over AND every ring image is decoded, so no tile hitches on its first paint.
     All 12 tiles get the class in the same frame (after two rAFs so their layers exist); the browser runs the stagger. */
  var decoded = false,
    timeUp = false,
    went = false;

  function begin() {
    if (went || !decoded || !timeUp) return;
    went = true;
    requestAnimationFrame(function() {
      requestAnimationFrame(function() {
        ring.forEach(function(t) {
          t.classList.add('kx-in');
        });
        at(tc, function() {
          centre.classList.add('kx-in');
        });
        at(tz, zoom);
      });
    });
  }
  at(RING0, function() {
    timeUp = true;
    begin();
  });
  if (window.Promise) {
    Promise.all(ring.map(function(t) {
        var im = t.querySelector('img');
        return im && im.decode ? im.decode().catch(function() {}) : Promise.resolve();
      }))
      .then(function() {
        decoded = true;
        begin();
      });
    at(RING0 + 1500, function() {
      decoded = true;
      begin();
    }); /* safety: a slow decode can never stall the intro */
  } else {
    decoded = true;
    begin();
  }
})();
