/* Projects section: builds the desktop project rows for the marquee */

(function() {
  var sec = document.getElementById('projects'),
    pj = sec && sec.querySelector('[data-pj]');
  if (!pj) return;
  var mq = window.matchMedia('(min-width:1101px)'),
    built = false;

  function build() {
    if (built) return;
    built = true;
    var g = sec.querySelector('.sec__body .grid2');
    if (!g) return;
    var cards = [].slice.call(g.children);
    [].forEach.call(pj.querySelectorAll('[data-rows]'), function(s) {
      var r = +s.getAttribute('data-rows');
      cards.slice(r * 2, r * 2 + 2).forEach(function(c) {
        var n = c.cloneNode(true);
        n.className = 'card card--project';
        n.removeAttribute('style');
        var im = n.querySelector('img');
        if (im) im.setAttribute('loading', 'eager');
        s.appendChild(n)
      });
      var t = s.parentNode;
      for (var i = 0; i < 2; i++) {
        var c2 = s.cloneNode(true);
        c2.removeAttribute('data-rows');
        c2.setAttribute('aria-hidden', 'true');
        t.appendChild(c2)
      }
    });
    pj.hidden = false;
    sec.classList.add('pj-on');
    var imgs = [].slice.call(pj.querySelectorAll('img')),
      n = 0;

    function go() {
      if (++n >= imgs.length) pj.classList.add('is-ready')
    }
    imgs.forEach(function(i) {
      if (i.complete) go();
      else {
        i.addEventListener('load', go);
        i.addEventListener('error', go)
      }
    });
  }
  if (mq.matches) build();
  else {
    var h = function(e) {
      if (e.matches) {
        build();
        mq.removeEventListener('change', h)
      }
    };
    mq.addEventListener('change', h)
  }
})();
