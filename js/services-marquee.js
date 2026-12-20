/* Services strip: duplicates the card set so the marquee can loop */

(function() {
  var v = document.querySelector('[data-vs]');
  if (!v) return;
  var s = v.querySelector('.vs__set'),
    t = v.querySelector('.vs__track');
  if (!s || !t) return;
  var c = s.cloneNode(true);
  c.setAttribute('aria-hidden', 'true');
  t.appendChild(c);
  var imgs = [].slice.call(v.querySelectorAll('img')),
    n = 0;

  function go() {
    if (++n >= imgs.length) v.classList.add('is-ready')
  }
  imgs.forEach(function(i) {
    if (i.complete) go();
    else {
      i.addEventListener('load', go);
      i.addEventListener('error', go)
    }
  });
})();
