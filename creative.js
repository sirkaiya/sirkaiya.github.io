// The Easter egg. The site has two sides:
//   professional (default): the Comic Sans document whose words fall down.
//   creative: an early-2000s homepage from a free screensaver CD, sincere and silly at once.
// Ways in: click the tiny grey =^.^= in the footer, or type "house" anywhere on the page.
// The chosen side is remembered (localStorage) so it follows you onto the blog pages.
// All drawings below are original SVG.
(function () {
  var html = document.documentElement;
  var KEY = 'kaiya-mode';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var TICKER = '★彡 WELCOME 2 MY HOMEPAGE 彡★ best viewed in 800x600 ★ ' +
    'click the sky for free stickers ★ the professional side is taking a nap ★ ' +
    'this site is under construction forever ★ please sign my guestbook (there is no guestbook) ★ ';
  var SAYS = [
    'hi-hi!', 'welcome!!', 'u look nice today', 'this is a portfolio',
    'she made all of this', 'click the sky :)', 'do not press the pink button',
    'the banana is watching', 'drink water', 'i am a flower'
  ];
  var ASIDES = [' (a masterpiece, reportedly)', ' (the sequel nobody asked for)', " (director’s cut)",
    ' (now with 3D)', ' (fan favourite)'];
  var STICKER_COLORS = ['#ffe600', '#ff4fa0', '#3ddc4a', '#19d3ff', '#a020f0', '#ff9900'];

  // Googly eye: a white ball with a pupil that jiggles toward the cursor.
  function eye(cx, cy, r) {
    return '<g class="googly" data-cx="' + cx + '" data-cy="' + cy + '" data-r="' + r + '">' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fff" stroke="#16134a" stroke-width="2"/>' +
      '<circle class="pupil" cx="' + cx + '" cy="' + cy + '" r="' + (r * .5) + '" fill="#16134a"/>' +
      '<circle cx="' + (cx - r * .35) + '" cy="' + (cy - r * .4) + '" r="' + (r * .18) + '" fill="#fff" opacity=".9"/></g>';
  }
  var LEMON = '<svg viewBox="0 0 120 90" aria-hidden="true"><defs>' +
    '<radialGradient id="hl" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#fffbd0"/><stop offset=".35" stop-color="#ffe600"/><stop offset="1" stop-color="#c99a00"/></radialGradient></defs>' +
    '<path d="M6 46 Q10 40 16 38 Q34 8 66 10 Q100 12 108 40 Q114 42 116 46 Q112 50 106 52 Q96 82 60 82 Q24 82 16 54 Q10 52 6 46Z" fill="url(#hl)"/>' +
    '<ellipse cx="44" cy="26" rx="16" ry="6" fill="#fff" opacity=".7" transform="rotate(-18 44 26)"/></svg>';
  var BANANA = '<svg viewBox="0 0 160 110" aria-hidden="true"><defs>' +
    '<linearGradient id="hb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff59a"/><stop offset=".45" stop-color="#ffd600"/><stop offset="1" stop-color="#d79b00"/></linearGradient></defs>' +
    '<path d="M10 22 Q4 16 12 12 L18 16 Q40 78 96 80 Q132 80 150 58 Q156 60 152 68 Q128 104 84 102 Q26 98 10 22Z" fill="url(#hb)" stroke="#7a5200" stroke-width="2"/>' +
    '<path d="M10 22 Q4 16 12 12 L18 16Z" fill="#5a3a00"/>' +
    '<path d="M30 40 Q50 80 96 86" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>' +
    eye(78, 80, 11) + eye(102, 80, 11) +
    '<path d="M82 94 Q92 100 102 94" stroke="#16134a" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
  var FLOWER = (function () {
    var petals = '';
    for (var i = 0; i < 12; i++) {
      petals += '<ellipse cx="60" cy="30" rx="10" ry="22" fill="#fff" stroke="#c9b8ff" stroke-width="2" transform="rotate(' + (i * 30) + ' 60 56)"/>';
    }
    return '<svg viewBox="0 0 120 170" aria-hidden="true"><defs>' +
      '<radialGradient id="hf" cx="40%" cy="35%"><stop offset="0" stop-color="#fff59a"/><stop offset=".6" stop-color="#ffb300"/><stop offset="1" stop-color="#e07800"/></radialGradient></defs>' +
      '<path d="M60 90 Q54 130 62 170" stroke="#2fa83a" stroke-width="8" fill="none"/>' +
      '<path d="M58 130 Q30 112 22 126 Q38 140 58 134Z" fill="#3ddc4a" stroke="#1d7a27" stroke-width="2"/>' +
      petals + '<circle cx="60" cy="56" r="24" fill="url(#hf)" stroke="#a05400" stroke-width="2"/>' +
      eye(51, 52, 7) + eye(69, 52, 7) +
      '<path d="M50 66 Q60 76 70 66" stroke="#16134a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<circle cx="44" cy="64" r="4" fill="#ff4fa0" opacity=".5"/><circle cx="76" cy="64" r="4" fill="#ff4fa0" opacity=".5"/></svg>';
  })();
  function fish(body, fin) {
    return '<svg viewBox="0 0 100 60" aria-hidden="true">' +
      '<path d="M78 30 L98 12 L94 30 L98 48Z" fill="' + fin + '" stroke="#16134a" stroke-width="2"/>' +
      '<ellipse cx="44" cy="30" rx="38" ry="22" fill="' + body + '" stroke="#16134a" stroke-width="2"/>' +
      '<path d="M40 9 Q50 -2 62 12" fill="' + fin + '" stroke="#16134a" stroke-width="2"/>' +
      '<path d="M30 12 Q24 30 30 48 M44 9 Q38 30 44 51" stroke="#fff" stroke-width="5" fill="none" opacity=".75"/>' +
      '<ellipse cx="30" cy="20" rx="12" ry="4" fill="#fff" opacity=".6"/>' +
      eye(18, 26, 7) + '<path d="M8 36 Q12 40 16 37" stroke="#16134a" stroke-width="2" fill="none"/></svg>';
  }
  var HILLS = '<svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true"><defs>' +
    '<linearGradient id="hh1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fe05a"/><stop offset="1" stop-color="#1f7a2a"/></linearGradient>' +
    '<linearGradient id="hh2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ccf3c"/><stop offset="1" stop-color="#0f5a1c"/></linearGradient></defs>' +
    '<path d="M0 140 Q260 40 560 120 T1000 90 V300 H0Z" fill="url(#hh1)"/>' +
    '<path d="M0 220 Q300 120 640 200 T1000 170 V300 H0Z" fill="url(#hh2)"/></svg>';
  function smiley(color) {
    var id = 'g' + Math.random().toString(36).slice(2, 8);
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><defs>' +
      '<filter id="' + id + '"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" result="n"/>' +
      '<feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 3 -1.6"/>' +
      '<feComposite in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="screen"/></filter></defs>' +
      '<circle cx="32" cy="32" r="30" fill="#fff"/>' +
      '<circle cx="32" cy="32" r="27" fill="' + color + '" filter="url(#' + id + ')"/>' +
      '<ellipse cx="23" cy="25" rx="3.5" ry="6" fill="#16134a"/><ellipse cx="41" cy="25" rx="3.5" ry="6" fill="#16134a"/>' +
      '<path d="M18 37 Q32 52 46 37" stroke="#16134a" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
  }

  var built = false, sayTimer, googlies = [];
  var mouse = { x: innerWidth / 2, y: innerHeight / 2 };

  function loadFonts() {
    if (document.getElementById('h-fonts')) return;
    var l = document.createElement('link');
    l.id = 'h-fonts'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Bagel+Fat+One&family=Gloria+Hallelujah&display=swap';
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
    var set = el('div'); set.id = 'hausu'; set.setAttribute('aria-hidden', 'true');
    set.appendChild(el('div', 'h-layer h-sky'));
    set.appendChild(el('div', 'h-rainbow'));
    set.appendChild(el('div', 'h-cloud c1'));
    set.appendChild(el('div', 'h-cloud c2'));
    set.appendChild(el('div', 'h-cloud c3'));
    set.appendChild(el('div', 'h-hills', HILLS));
    set.appendChild(el('div', 'h-float h-lemon', LEMON));
    set.appendChild(el('div', 'h-float h-banana', BANANA));
    set.appendChild(el('div', 'h-float h-fish f1', fish('#ff9900', '#19d3ff')));
    set.appendChild(el('div', 'h-float h-fish f2', fish('#ff4fa0', '#ffe600')));
    set.appendChild(el('div', 'h-float h-flower', FLOWER));
    var say = el('div', 'h-say'); say.textContent = SAYS[0]; set.appendChild(say);
    var tick = el('div', 'h-ticker');
    tick.appendChild(el('span', '', TICKER + TICKER)); set.appendChild(tick);
    var btns = el('div', 'h-btns');
    var back = el('button', 'h-btn'); back.type = 'button'; back.textContent = '↩ back to being professional';
    back.addEventListener('click', function (e) { flip(false, e); });
    var press = el('button', 'h-btn danger'); press.type = 'button'; press.textContent = 'do NOT press';
    press.addEventListener('click', function () {
      press.textContent = 'oh no';
      stopShow();
      say.classList.remove('out'); say.textContent = 'uh oh';
      var d = document.querySelector('.doc'); if (d) d.classList.add('falling');
      if (window.letGo) window.letGo();
    });
    btns.appendChild(back); btns.appendChild(press);
    document.body.insertBefore(set, document.body.firstChild);
    document.body.appendChild(btns);

    // Homepage credits around the name, and asides on the work list. Hidden on the professional side.
    var doc = document.querySelector('.doc');
    var h1 = doc && doc.querySelector('h1');
    if (h1 && !doc.querySelector('.credit')) {
      var home = h1.textContent.trim() === 'Kaiya Patel';
      var pre = el('span', 'credit'); pre.textContent = home ? '~*~ welcome to the official homepage of ~*~' : '~*~ a blog post ~*~';
      var post = el('span', 'credit after', 'est. 2026 · you are visitor no.<span class="counter">000417</span>');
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

    // Every googly eye on the set.
    set.querySelectorAll('.googly').forEach(function (g) {
      googlies.push({ g: g, p: g.querySelector('.pupil'), cx: +g.dataset.cx, cy: +g.dataset.cy, r: +g.dataset.r, x: 0, y: 0, vx: 0, vy: 0 });
    });

    window.addEventListener('pointermove', function (e) {
      mouse.x = e.clientX; mouse.y = e.clientY;
      if (html.classList.contains('creative') && !still) sparkle(e.clientX, e.clientY);
    });
    // Click the sky (not the content, not a button) to slap down a glitter smiley sticker.
    document.addEventListener('click', function (e) {
      if (!html.classList.contains('creative')) return;
      if (e.target.closest('.doc, a, button, .h-btns, .foot')) return;
      var s = el('div', 'h-sticker', smiley(STICKER_COLORS[Math.floor(Math.random() * STICKER_COLORS.length)]));
      s.style.left = (e.clientX + scrollX) + 'px'; s.style.top = (e.clientY + scrollY) + 'px';
      s.style.setProperty('--rot', (Math.random() * 50 - 25) + 'deg');
      document.body.appendChild(s);
      var all = document.querySelectorAll('.h-sticker');
      if (all.length > 40) all[0].remove();
    });
  }

  // Googly physics: each pupil is pulled toward the cursor and wobbles on a spring.
  function jiggle() {
    if (!html.classList.contains('creative')) return;
    googlies.forEach(function (o) {
      var b = o.g.getBoundingClientRect();
      var dx = mouse.x - (b.left + b.width / 2), dy = mouse.y - (b.top + b.height / 2);
      var d = Math.hypot(dx, dy) || 1, max = o.r * .48;
      var tx = dx / d * max, ty = dy / d * max + 1.5; // a little gravity
      o.vx = (o.vx + (tx - o.x) * .08) * .86;
      o.vy = (o.vy + (ty - o.y) * .08) * .86;
      o.x += o.vx; o.y += o.vy;
      var m = Math.hypot(o.x, o.y);
      if (m > max) { o.x *= max / m; o.y *= max / m; o.vx *= -.5; o.vy *= -.5; }
      o.p.setAttribute('cx', o.cx + o.x); o.p.setAttribute('cy', o.cy + o.y);
    });
    requestAnimationFrame(jiggle);
  }

  var lastSpark = 0;
  function sparkle(x, y) {
    var now = Date.now();
    if (now - lastSpark < 60) return;
    lastSpark = now;
    var s = el('span', 'h-spark');
    s.textContent = ['✦', '★', '♥', '✿'][Math.floor(Math.random() * 4)];
    s.style.color = STICKER_COLORS[Math.floor(Math.random() * STICKER_COLORS.length)];
    s.style.left = x + 'px'; s.style.top = y + 'px';
    s.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px');
    s.style.setProperty('--dy', (Math.random() * 50 + 10) + 'px');
    document.body.appendChild(s);
    setTimeout(function () { s.remove(); }, 900);
  }

  function startShow() {
    stopShow();
    var say = document.querySelector('.h-say'), n = 0;
    sayTimer = setInterval(function () {
      n = (n + 1) % SAYS.length;
      say.classList.add('out');
      setTimeout(function () { say.textContent = SAYS[n]; say.classList.remove('out'); }, 300);
    }, 3600);
    if (!still) requestAnimationFrame(jiggle);
  }
  function stopShow() { clearInterval(sayTimer); }

  function apply(on) {
    // After gravity, the words are lying on the floor; a reload stands them back up.
    if (document.querySelector('.w')) {
      save(on ? 'creative' : 'professional');
      try { sessionStorage.setItem('kaiya-wipe', on ? 'in' : 'out'); } catch (e) {}
      location.reload();
      return;
    }
    if (on) { loadFonts(); build(); startShow(); } else { stopShow(); }
    html.classList.toggle('creative', on);
    save(on ? 'creative' : 'professional');
  }

  // A circle wipe: close in on where you clicked, flash a title, open on the other side.
  var busy = false;
  function flip(on, e) {
    if (busy) return;
    if (still) { apply(on); return; }
    busy = true;
    if (on) loadFonts();
    var iris = el('div', 'h-iris', '<b>' + (on ? '★ loading fun ★' : 'ok. back to work.') + '</b>');
    iris.style.setProperty('--fill', on ? '#1f3cff' : '#ffffff');
    if (!on) iris.querySelector('b').style.color = '#000';
    var x = e && e.clientX ? e.clientX : innerWidth / 2, y = e && e.clientY ? e.clientY : innerHeight / 2;
    iris.style.setProperty('--x', x + 'px'); iris.style.setProperty('--y', y + 'px');
    document.body.appendChild(iris);
    var max = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 10;
    animate(max, 0, 600, iris, function () {
      iris.classList.add('show');
      setTimeout(function () {
        apply(on);
        iris.classList.remove('show');
        iris.style.setProperty('--x', '50%'); iris.style.setProperty('--y', '50%');
        var m = Math.hypot(innerWidth, innerHeight) / 2 + 10;
        setTimeout(function () {
          animate(0, m, 700, iris, function () { iris.remove(); busy = false; });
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
    b.addEventListener('click', function (e) { e.stopPropagation(); flip(!html.classList.contains('creative'), e); });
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

  // If the switch needed a reload (the words had already fallen), finish the wipe here.
  var wipe = null;
  try { wipe = sessionStorage.getItem('kaiya-wipe'); sessionStorage.removeItem('kaiya-wipe'); } catch (e) {}
  if (wipe && !still) {
    var iris = el('div', 'h-iris');
    iris.style.setProperty('--fill', wipe === 'in' ? '#1f3cff' : '#ffffff');
    iris.style.setProperty('--r', '0px');
    document.body.appendChild(iris);
    busy = true;
    setTimeout(function () {
      animate(0, Math.hypot(innerWidth, innerHeight) / 2 + 10, 700, iris, function () { iris.remove(); busy = false; });
    }, 150);
  }
})();
