// Christmas mode: does nothing unless the script in index.html has switched the season on.
(function () {
  if (!/\bxmas\b/.test(document.documentElement.className)) return;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- put up the tree ---
  var tpl = document.getElementById('xmas-tree');
  if (tpl && tpl.content) tpl.parentNode.insertBefore(tpl.content.cloneNode(true), tpl);

  // --- tree lights: each bulb flickers on its own irregular schedule ---
  var bulbs = document.querySelectorAll('#tree .bulb');
  function set(el, on) {
    el.classList.toggle('lit', on);
    if (on) el.setAttribute('filter', 'url(#glow)');
    else el.removeAttribute('filter');
  }
  function rand(a, b) { return a + Math.random() * (b - a); }

  Array.prototype.forEach.call(bulbs, function (el) {
    if (still) { set(el, true); return; }
    var on = Math.random() < 0.5;
    set(el, on);
    (function tick() {
      on = !on;
      set(el, on);
      var wait = on ? rand(220, 1500) : rand(90, 700);
      if (!on && Math.random() < 0.25) wait = rand(40, 110);   // the occasional stutter
      setTimeout(tick, wait);
    })();
  });

  if (still) return;

  // --- snow, the 1998 way: 25 copies of one GIF, moved on a timer in whole pixels ---
  var SNOW_GIF = 'snow.gif';
  var N = 25, TICK = 30;              // ms between frames
  var W = window.innerWidth, H = window.innerHeight, flakes = [];

  function reset(f, anywhere) {
    f.x = Math.random() * (W - 40);
    f.y = anywhere ? Math.random() * (H - 40) : 0;
    f.amp = Math.random() * 20;                    // sideways wobble, px
    f.phase = 0;
    f.dphase = 0.03 + Math.random() * 0.12;        // wobble speed
    f.vy = 1 + Math.random() * 2;                  // fall speed, px per tick
  }

  for (var n = 0; n < N; n++) {
    var img = document.createElement('img');
    img.src = SNOW_GIF;
    img.className = 'snowflake';
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    document.body.appendChild(img);
    var f = { el: img };
    reset(f, true);
    flakes.push(f);
  }

  function snow() {
    for (var i = 0; i < N; i++) {
      var f = flakes[i];
      f.y += f.vy;
      if (f.y > H - 40) reset(f, false);           // vanish just before the bottom, as they did
      f.phase += f.dphase;
      f.el.style.top = Math.round(f.y) + 'px';
      f.el.style.left = Math.round(f.x + f.amp * Math.sin(f.phase)) + 'px';
    }
    setTimeout(snow, TICK);
  }

  window.addEventListener('resize', function () { W = window.innerWidth; H = window.innerHeight; });
  snow();
})();
