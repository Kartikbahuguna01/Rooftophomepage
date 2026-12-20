/* Runs first, in <head>: decides whether the intro plays (?intro=off|static, small screens, reduced motion) */

(function() {
  var m = (location.search.match(/[?&]intro=(\w+)/) || [])[1],
    r = document.documentElement,
    rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (m === 'off' || (window.matchMedia && matchMedia('(max-width:720px)').matches) || (rm && m !== 'static')) r.classList.add('kx-none');
  else if (m === 'static') r.classList.add('kx-static');
  else r.classList.add('kx-play', 'kx-lock', 'kx-on');
})();
