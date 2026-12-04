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
  // Any flake can be picked up and dragged around; let go and it drifts down again, slowly at first.
  var SNOW_GIF = 'snow.gif';
  var N = 25, TICK = 30;              // ms between frames
  var SIZE = 18;                      // drawn size of the flake, px
  var W = window.innerWidth, H = window.innerHeight, flakes = [];

  function reset(f, anywhere) {
    f.x = Math.random() * (W - 40);
    f.y = anywhere ? Math.random() * (H - 40) : 0;
    f.amp = Math.random() * 20;                    // sideways wobble, px
    f.phase = 0;
    f.dphase = 0.03 + Math.random() * 0.12;        // wobble speed
    f.vy = 1 + Math.random() * 2;                  // fall speed, px per tick
    f.v = f.vy;                                    // current speed (starts at 0 after a drop)
    f.floor = H - 40;                              // vanish just before the bottom, as they did
  }

  function left(f) { return f.x + f.amp * Math.sin(f.phase); }
  function place(f) {
    f.el.style.top = Math.round(f.y) + 'px';
    f.el.style.left = Math.round(left(f)) + 'px';
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function grab(f, e) {
    e.preventDefault();
    f.held = true;
    f.offX = e.clientX - left(f);
    f.offY = e.clientY - f.y;
    if (f.el.setPointerCapture) f.el.setPointerCapture(e.pointerId);
    f.el.className = 'snowflake held';
  }
  function drag(f, e) {
    if (!f.held) return;
    f.y = clamp(e.clientY - f.offY, 0, H - SIZE);
    f.x = clamp(e.clientX - f.offX, 0, W - SIZE) - f.amp * Math.sin(f.phase);
    place(f);
  }
  function drop(f) {
    if (!f.held) return;
    f.held = false;
    f.v = 0;                                       // fall slowly again, speeding up to its usual pace
    f.floor = Math.max(H - 40, Math.min(H - SIZE, f.y + 12));
    f.el.className = 'snowflake';
  }

  for (var n = 0; n < N; n++) {
    var img = document.createElement('img');
    img.src = SNOW_GIF;
    img.className = 'snowflake';
    img.alt = '';
    img.draggable = false;
    img.setAttribute('aria-hidden', 'true');
    document.body.appendChild(img);
    var f = { el: img };
    reset(f, true);
    flakes.push(f);
    (function (f) {
      img.addEventListener('pointerdown', function (e) { grab(f, e); });
      img.addEventListener('pointermove', function (e) { drag(f, e); });
      img.addEventListener('pointerup', function () { drop(f); });
      img.addEventListener('pointercancel', function () { drop(f); });
      img.addEventListener('lostpointercapture', function () { drop(f); });
      img.addEventListener('dragstart', function (e) { e.preventDefault(); });
    })(f);
  }

  function snow() {
    for (var i = 0; i < N; i++) {
      var f = flakes[i];
      if (f.held) continue;
      f.v = Math.min(f.vy, f.v + 0.04);
      f.y += f.v;
      if (f.y > f.floor) reset(f, false);
      f.phase += f.dphase;
      place(f);
    }
    setTimeout(snow, TICK);
  }

  window.addEventListener('resize', function () { W = window.innerWidth; H = window.innerHeight; });
  snow();
})();
