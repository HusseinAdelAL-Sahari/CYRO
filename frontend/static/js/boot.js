/* Keeps the page hidden for a few milliseconds until the translations are applied, so nothing jumps after the first paint.
   If anything goes wrong the CSS reveals the page by itself after 1.5 s. */
(function () {
  var root = document.documentElement;
  root.classList.add("pending");
  document.addEventListener("DOMContentLoaded", function () {
    requestAnimationFrame(function () { root.classList.remove("pending"); });
  });
})();
