/* Runs in <head>: hides scroll-animated items until GSAP is ready (15s safety timeout) */

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.documentElement.classList.add("mx-pre");
  window.__mxT = setTimeout(function() {
    document.documentElement.classList.remove("mx-pre")
  }, 15000)
}
