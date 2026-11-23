// The Easter egg. The site has two sides:
//   professional (default): the bare Comic Sans document.
//   creative: a neon, matte-painted, deeply unserious 1970s feature presentation.
// Ways in: click the tiny grey =^.^= in the footer, or type "house" anywhere on the page.
// The chosen side is remembered (localStorage) so it follows you onto the blog pages.
(function () {
  var html = document.documentElement;
  var KEY = 'kaiya-mode';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var TICKER = '★ NOW SHOWING ★ KAIYA PATEL in “THE PORTFOLIO” ★ filmed in GENUINE NEON-O-VISION™ ★ ' +
    'the professional side has been locked in the attic ★ RATED F FOR FUN ★ ' +
    'a sunset so sincere it is basically a joke ★ no cats were consulted ★ ';
  var SUBS = [
    '[a sunset that was painted on a Tuesday]',
    '[the camera zooms in for no reason]',
    '[nostalgia intensifies]',
    '[everyone gasps politely]',
    '[a single tear, applied by the makeup department]',
    '[this is still a portfolio]',
    '[ominous organ music, but upbeat]',
    '[the eye is just here to support you]',
    '[cut to: the same shot again]',
    '[the sun is wearing sunglasses for legal reasons]'
  ];
  var ASIDES = [' (a masterpiece, reportedly)', ' (the sequel nobody asked for)', " (director’s cut)",
    ' (now in colour)', ' (based on a true story, loosely)'];

  var EYE = '<svg viewBox="0 0 100 60" aria-hidden="true"><path d="M2 30 Q50 -14 98 30 Q50 74 2 30Z" fill="#fff4dc" stroke="#1a0033" stroke-width="4"/>' +
    '<g class="pupil"><circle cx="50" cy="30" r="17" fill="#00f0ff"/><circle cx="50" cy="30" r="8" fill="#1a0033"/><circle cx="45" cy="25" r="3" fill="#fff"/></g>' +
    '<path class="lid" d="M2 30 Q50 -14 98 30 Q50 74 2 30Z" fill="none" stroke="#ff2d95" stroke-width="4"/></svg>';
  var LIPS = '<svg viewBox="0 0 100 50" aria-hidden="true"><path d="M4 24 Q22 2 38 12 Q50 4 62 12 Q78 2 96 24 Q74 50 50 48 Q26 50 4 24Z" fill="#ff2d95" stroke="#1a0033" stroke-width="4"/>' +
    '<path d="M10 24 Q50 34 90 24" fill="none" stroke="#1a0033" stroke-width="3"/><path d="M28 14 q6 -3 10 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
  var CLOUD = '<svg viewBox="0 0 150 80" aria-hidden="true"><path d="M20 66 Q2 64 6 48 Q4 30 26 32 Q30 10 54 16 Q70 0 92 14 Q118 8 122 32 Q146 32 144 52 Q144 68 122 66Z" fill="#fff4dc" stroke="#7a00ff" stroke-width="4"/>' +
    '<circle cx="58" cy="42" r="4" fill="#1a0033"/><circle cx="92" cy="42" r="4" fill="#1a0033"/><path d="M64 52 Q75 62 86 52" stroke="#1a0033" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<circle cx="46" cy="52" r="6" fill="#ff5ec4" opacity=".6"/><circle cx="104" cy="52" r="6" fill="#ff5ec4" opacity=".6"/></svg>';
  var SUN = '<svg viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="hs" cx="50%" cy="40%"><stop offset="0" stop-color="#fff7a8"/><stop offset=".6" stop-color="#ffe14d"/><stop offset="1" stop-color="#ff8a00"/></radialGradient></defs>' +
    '<circle cx="100" cy="100" r="92" fill="url(#hs)"/>' +
    '<rect x="44" y="72" width="48" height="30" rx="12" fill="#1a0033"/><rect x="108" y="72" width="48" height="30" rx="12" fill="#1a0033"/><path d="M92 82 h16" stroke="#1a0033" stroke-width="6"/>' +
    '<path d="M52 78 l14 0" stroke="#00f0ff" stroke-width="4" stroke-linecap="round"/><path d="M116 78 l14 0" stroke="#00f0ff" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M66 130 Q100 160 134 130" stroke="#1a0033" stroke-width="7" fill="none" stroke-linecap="round"/></svg>';

  var built = false, subTimer, zoomTimer;

  function loadFonts() {
    if (document.getElementById('h-fonts')) return;
    var l = document.createElement('link');
    l.id = 'h-fonts'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Monoton&family=Righteous&family=Shrikhand&display=swap';
    document.head.appendChild(l);
  }

  function el(tag, cls, inner) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (inner) e.innerHTML = inner;
    return e;
  }

  function build() {
    if (built) return;
    built = true;
    var set = el('div'); set.id = 'hausu'; set.setAttribute('aria-hidden', 'false');
    set.appendChild(el('div', 'h-layer h-sky'));
    set.appendChild(el('div', 'h-rays'));
    set.appendChild(el('div', 'h-sun', SUN));
    set.appendChild(el('div', 'h-layer h-sea'));
    var eye = el('div', 'h-float h-eye', EYE); set.appendChild(eye);
    set.appendChild(el('div', 'h-float h-lips', LIPS));
    set.appendChild(el('div', 'h-float h-cloud', CLOUD));
    set.appendChild(el('div', 'h-layer h-grain'));
    set.appendChild(el('div', 'h-layer h-scan'));
    set.appendChild(el('div', 'h-layer h-vignette'));
    var tick = el('div', 'h-ticker'); tick.setAttribute('aria-hidden', 'true');
    tick.appendChild(el('span', '', TICKER + TICKER)); set.appendChild(tick);
    var sub = el('div', 'h-sub'); sub.textContent = SUBS[0]; set.appendChild(sub);
    var btns = el('div', 'h-btns');
    var back = el('button', 'h-btn'); back.type = 'button'; back.textContent = '↩ return to respectability';
    back.addEventListener('click', function (e) { flip(false, e); });
    var press = el('button', 'h-btn danger'); press.type = 'button'; press.textContent = 'do NOT press';
    press.addEventListener('click', function () {
      press.textContent = 'oh no';
      sub.textContent = '[gravity has been notified]';
      var d = document.querySelector('.doc'); if (d) d.classList.add('falling');
      stopShow(); if (window.letGo) window.letGo();
    });
    btns.appendChild(back); btns.appendChild(press); set.appendChild(btns);
    document.body.insertBefore(set, document.body.firstChild);

    // Film credits around the name, and asides on the work list. Hidden on the professional side.
    var doc = document.querySelector('.doc');
    var h1 = doc && doc.querySelector('h1');
    if (h1 && !doc.querySelector('.credit')) {
      var home = h1.textContent.trim() === 'Kaiya Patel';
      var pre = el('span', 'credit'); pre.textContent = home ? 'a totally serious production presents' : 'meanwhile, in the blog';
      var post = el('span', 'credit after'); post.textContent = '★ in glorious neon-o-vision ★';
      h1.parentNode.insertBefore(pre, h1);
      h1.parentNode.insertBefore(post, h1.nextSibling);
    }
    if (doc) {
      var i = 0;
      doc.querySelectorAll('h2').forEach(function (h2) {
        if (!/work/i.test(h2.textContent)) return;
        var ul = h2.nextElementSibling;
        if (!ul || ul.tagName !== 'UL') return;
        ul.querySelectorAll('li').forEach(function (li) {
          li.appendChild(el('span', 'aside', ASIDES[i++ % ASIDES.length]));
        });
      });
    }

    // The eye watches the cursor (politely).
    var pupil = eye.querySelector('.pupil');
    window.addEventListener('pointermove', function (e) {
      if (!html.classList.contains('creative')) return;
      var r = eye.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      var d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 200);
      pupil.setAttribute('transform', 'translate(' + (dx / d * 18 * k).toFixed(1) + ' ' + (dy / d * 8 * k).toFixed(1) + ')');
      if (!still) sparkle(e.clientX, e.clientY);
    });
  }

  var lastSpark = 0;
  function sparkle(x, y) {
    var now = Date.now();
    if (now - lastSpark < 60) return;
    lastSpark = now;
    var s = el('span', 'h-spark');
    s.textContent = ['✦', '★', '✧', '♥'][Math.floor(Math.random() * 4)];
    s.style.left = x + 'px'; s.style.top = y + 'px';
    s.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px');
    s.style.setProperty('--dy', (Math.random() * 50 + 10) + 'px');
    document.body.appendChild(s);
    setTimeout(function () { s.remove(); }, 900);
  }

  function startShow() {
    stopShow();
    var sub = document.querySelector('.h-sub'), n = 0;
    subTimer = setInterval(function () {
      n = (n + 1) % SUBS.length;
      sub.style.opacity = 0;
      setTimeout(function () { sub.textContent = SUBS[n]; sub.style.opacity = 1; }, 400);
    }, 4200);
    if (still) return;
    // Every so often: a crash zoom, for no reason.
    zoomTimer = setInterval(function () {
      var doc = document.querySelector('.doc');
      if (!doc) return;
      doc.classList.remove('crash'); void doc.offsetWidth; doc.classList.add('crash');
      sub.textContent = '[dramatic zoom]';
    }, 13000);
  }
  function stopShow() { clearInterval(subTimer); clearInterval(zoomTimer); }

  function apply(on) {
    // After gravity, the words are lying on the floor; a reload stands them back up.
    if (!on && document.querySelector('.doc.falling')) { save('professional'); location.reload(); return; }
    if (on) { loadFonts(); build(); startShow(); } else { stopShow(); }
    html.classList.toggle('creative', on);
    save(on ? 'creative' : 'professional');
  }

  // An iris wipe: close in on where you clicked, flash a title card, open on the other side.
  var busy = false;
  function flip(on, e) {
    if (busy) return;
    if (still) { apply(on); return; }
    busy = true;
    if (on) loadFonts();
    var iris = el('div', 'h-iris', '<b>' + (on ? 'MEANWHILE…' : 'BACK TO WORK.') + '</b>');
    var x = e && e.clientX ? e.clientX : innerWidth / 2, y = e && e.clientY ? e.clientY : innerHeight / 2;
    iris.style.setProperty('--x', x + 'px'); iris.style.setProperty('--y', y + 'px');
    document.body.appendChild(iris);
    var max = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 10;
    animate(max, 0, 650, iris, function () {
      iris.classList.add('show');
      setTimeout(function () {
        apply(on);
        iris.classList.remove('show');
        iris.style.setProperty('--x', '50%'); iris.style.setProperty('--y', '50%');
        var m = Math.hypot(innerWidth, innerHeight) / 2 + 10;
        setTimeout(function () {
          animate(0, m, 750, iris, function () { iris.remove(); busy = false; });
        }, 200);
      }, 700);
    });
  }
  function animate(from, to, ms, iris, done) {
    var t0 = performance.now();
    (function step(t) {
      var p = Math.min(1, (t - t0) / ms), q = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      iris.style.setProperty('--r', (from + (to - from) * q) + 'px');
      if (p < 1) requestAnimationFrame(step); else done();
    })(t0);
  }

  // Way in #1: the cat in the footer.
  document.querySelectorAll('.egg').forEach(function (b) {
    b.addEventListener('click', function (e) { flip(!html.classList.contains('creative'), e); });
  });
  // Way in #2: type "house".
  var typed = '';
  document.addEventListener('keydown', function (e) {
    if (e.key.length !== 1 || /input|textarea/i.test(e.target.tagName)) return;
    typed = (typed + e.key.toLowerCase()).slice(-5);
    if (typed === 'house') { typed = ''; flip(!html.classList.contains('creative')); }
  });

  // Coming back to a page while already on the creative side.
  if (html.classList.contains('creative')) apply(true);
})();
