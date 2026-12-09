/* LexStop Media: interaction layer.
   BlurText, SpotlightCard and CountUp are vanilla rebuilds of React Bits components (reactbits.dev, MIT, David Haz).
   Like pop in hub.js/theme.css is based on Uiverse.io by KSAplay (MIT). */
(function () {
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  // BlurText: page titles reveal word by word
  document.querySelectorAll("[data-blur]").forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function (w, i) { return '<span class="bw" style="--i:' + i + '">' + w + "</span>"; }).join(" ");
    requestAnimationFrame(function () { el.classList.add("in"); });
  });
  // SpotlightCard: a glow follows the cursor
  document.querySelectorAll(".spot, .news-card, .chan, .hs-card, .yt-card, .ig").forEach(function (c) {
    c.classList.add("spot");
    c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); });
  });
  // CountUp: numbers count up when they scroll into view
  var fmt = function (n) { return n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 1 : 1).replace(/\.0$/, "") + "K" : String(n); };
  var counters = document.querySelectorAll("[data-countup]");
  var run = function (el) {
    var to = +el.dataset.countup, t0 = null, dur = 1400;
    if (reduce) { el.textContent = fmt(to); return; }
    var step = function (ts) { t0 = t0 || ts; var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(Math.round(to * e)); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }); }, { threshold: .4 });
    counters.forEach(function (c) { io.observe(c); });
  } else counters.forEach(run);
})();
