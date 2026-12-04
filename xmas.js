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

  // --- the easter egg: every dropped flake has a 0.01% chance (1 in 10,000) of changing the page ---
  // The same elements get new text, so nothing moves. The next drop (or a reload) puts it back.
  var egg = (function () {
    var h1 = document.querySelector('h1');
    var h2 = document.querySelector('h2');
    var a = document.querySelector('ul li a');            // the top writing
    if (!h1 || !h2 || !a) return null;
    var cap = document.querySelector('#tree figcaption');
    var before = { h1: h1.textContent, h2: h2.textContent, a: a.textContent, href: a.getAttribute('href'),
                   cap: cap ? cap.innerHTML : '' };
    // everything else goes: the intro, the other writings, the email (hidden in place, so nothing shifts)
    var rest = document.querySelectorAll('body > p, ul li:not(:first-child)');
    function show(on) {
      for (var i = 0; i < rest.length; i++) rest[i].style.visibility = on ? '' : 'hidden';
    }
    var hatched = false;
    return {
      base: 0.0001,
      chance: 0.0001,
      hatched: function () { return hatched; },
      hatch: function () {
        if (hatched) return;
        hatched = true;
        h1.textContent = 'Who’d have thought...';
        h2.textContent = '...that snow falls';
        a.textContent = 'click here';
        a.setAttribute('href', 'https://www.youtube.com/watch?v=OucJHUsM_F8&t=1191s');   // Feldman, Three Voices, 19:51
        if (cap) cap.innerHTML = 'Fig. 1. <span class="m">&#x2133;(&#x2124;)</span>.';
        show(false);
      },
      reset: function () {
        hatched = false;
        h1.textContent = before.h1;
        h2.textContent = before.h2;
        a.textContent = before.a;
        a.setAttribute('href', before.href);
        if (cap) cap.innerHTML = before.cap;
        show(true);
      }
    };
  })();

  // Dev tool. Set DEV_TOOL to true to test, then use the keys:
  //   E = make it happen now, R = put the page back, D = toggle the drop chance between 0.01% and 100%.
  var DEV_TOOL = false;
  if (egg && DEV_TOOL) {
    var tag = document.createElement('div');
    tag.className = 'xmas-dev';
    var label = function () {
      tag.textContent = 'dev · E: now · R: reset · D: drop chance ' + +(egg.chance * 100).toFixed(4) + '%';
    };
    label();
    document.body.appendChild(tag);
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var k = (e.key || '').toLowerCase();
      if (k === 'e') egg.hatch();
      else if (k === 'r') egg.reset();
      else if (k === 'd') { egg.chance = egg.chance === 1 ? egg.base : 1; label(); }
    });
  }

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
    if (egg) {                                     // on letting go, not on grabbing:
      if (egg.hatched()) egg.reset();              //   once changed, the next drop always brings the page back
      else if (Math.random() < egg.chance) egg.hatch();   //   otherwise a 0.01% chance of changing it
    }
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
