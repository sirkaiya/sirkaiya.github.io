// The Easter egg. The site has two sides:
//   professional (default): the Comic Sans document whose words fall down.
//   creative: a homepage made from paper scraps and a 1999 clip-art CD. Everything on the set is
//   drawn small and blown up into chunky pixels, dithered down to the old 216-colour web palette.
// Ways in: click the tiny grey =^.^= in the footer, or type "house" anywhere on the page.
// The chosen side is remembered (localStorage) so it follows you onto the blog pages.
// All drawings below are original SVG / canvas.
(function () {
  var html = document.documentElement;
  var KEY = 'kaiya-mode';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var TICKER = '*~ WELCOME 2 MY HOMEPAGE ~* best viewed in 800x600 * ' +
    'click the sky for free stickers * the professional side is taking a nap * ' +
    'this site is under construction forever * please sign my guestbook (there is no guestbook) * ';
  var SAYS = [
    'hi-hi!', 'welcome!!', 'u look nice today', 'this is a portfolio',
    'she made all of this', 'click the sky :)', 'do not press the pink button',
    'the banana is watching', 'drink water', 'i am a flower'
  ];
  var ASIDES = [' (a masterpiece, reportedly)', ' (the sequel nobody asked for)', " (director’s cut)",
    ' (now with 3D)', ' (fan favourite)'];
  var STICKER_COLORS = ['#ffcc00', '#ff3399', '#33cc33', '#33ccff', '#9933ff', '#ff9900'];
  var PAPERS = ['#ffd84d', '#ff9ecb', '#9fe0ff', '#b6f27a', '#ffb067', '#d7b6ff', '#fffaf0'];
  var INKS = ['#16134a', '#16134a', '#c40060', '#0033cc', '#16134a'];
  var LETTER_FONTS = ['"Bagel Fat One", sans-serif', '"Gloria Hallelujah", cursive', '"VT323", monospace', 'Georgia, serif', '"Courier New", monospace'];

  // ---------- pixel machinery ----------
  // Ordered (Bayer) dither down to the 216 "web-safe" colours, with hard-edged transparency.
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function crunch(ctx, w, h, glitter) {
    var img = ctx.getImageData(0, 0, w, h), d = img.data;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var i = (y * w + x) * 4;
      if (d[i + 3] < 110) { d[i + 3] = 0; continue; }
      d[i + 3] = 255;
      var t = (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16 - .5;
      for (var c = 0; c < 3; c++) {
        var q = Math.round(d[i + c] / 51 + t * .95);
        d[i + c] = Math.max(0, Math.min(5, q)) * 51;
      }
      if (glitter && Math.random() < glitter) { d[i] = d[i + 1] = d[i + 2] = 255; }
    }
    ctx.putImageData(img, 0, 0);
  }
  // Draw an SVG small onto a canvas, then crunch it.
  function pixelate(canvas, svg, glitter, done) {
    var img = new Image();
    img.onload = function () {
      var ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      crunch(ctx, canvas.width, canvas.height, glitter);
      if (done) done();
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // ---------- drawings (SVG strings; googly pupils take an offset) ----------
  function eye(e) {
    return '<circle cx="' + e.cx + '" cy="' + e.cy + '" r="' + e.r + '" fill="#fff" stroke="#16134a" stroke-width="3"/>' +
      '<circle cx="' + (e.cx + e.x) + '" cy="' + (e.cy + e.y) + '" r="' + (e.r * .52) + '" fill="#16134a"/>';
  }
  function svg(vb, body) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '">' + body + '</svg>'; }
  var DRAW = {
    lemon: { vb: '0 0 120 90', w: 120, eyes: [{ cx: 50, cy: 44, r: 10 }, { cx: 74, cy: 44, r: 10 }], draw: function (E) {
      return '<defs><radialGradient id="a" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#fffbd0"/><stop offset=".4" stop-color="#ffe600"/><stop offset="1" stop-color="#b08000"/></radialGradient></defs>' +
        '<path d="M6 46 Q10 40 16 38 Q34 8 66 10 Q100 12 108 40 Q114 42 116 46 Q112 50 106 52 Q96 82 60 82 Q24 82 16 54 Q10 52 6 46Z" fill="url(#a)" stroke="#6b4e00" stroke-width="3"/>' +
        '<ellipse cx="40" cy="24" rx="14" ry="5" fill="#fff" transform="rotate(-18 40 24)"/>' + eye(E[0]) + eye(E[1]) +
        '<path d="M52 62 Q62 70 72 62" stroke="#16134a" stroke-width="4" fill="none"/>'; } },
    banana: { vb: '0 0 160 110', w: 150, eyes: [{ cx: 78, cy: 80, r: 12 }, { cx: 104, cy: 80, r: 12 }], draw: function (E) {
      return '<defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff59a"/><stop offset=".45" stop-color="#ffd600"/><stop offset="1" stop-color="#c78a00"/></linearGradient></defs>' +
        '<path d="M10 22 Q4 16 12 12 L18 16 Q40 78 96 80 Q132 80 150 58 Q156 60 152 68 Q128 104 84 102 Q26 98 10 22Z" fill="url(#b)" stroke="#5a3a00" stroke-width="3"/>' +
        '<path d="M10 22 Q4 16 12 12 L18 16Z" fill="#5a3a00"/>' +
        '<path d="M30 40 Q50 80 92 86" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>' + eye(E[0]) + eye(E[1]); } },
    flower: { vb: '0 0 120 170', w: 130, eyes: [{ cx: 51, cy: 52, r: 8 }, { cx: 69, cy: 52, r: 8 }], draw: function (E) {
      var p = '';
      for (var i = 0; i < 12; i++) p += '<ellipse cx="60" cy="30" rx="10" ry="22" fill="#fff" stroke="#9a86e8" stroke-width="3" transform="rotate(' + (i * 30) + ' 60 56)"/>';
      return '<defs><radialGradient id="c" cx="40%" cy="35%"><stop offset="0" stop-color="#fff59a"/><stop offset=".6" stop-color="#ffb300"/><stop offset="1" stop-color="#d06a00"/></radialGradient></defs>' +
        '<path d="M60 90 Q54 130 62 170" stroke="#2fa83a" stroke-width="9" fill="none"/>' +
        '<path d="M58 130 Q30 112 22 126 Q38 140 58 134Z" fill="#3ddc4a" stroke="#1d7a27" stroke-width="3"/>' +
        p + '<circle cx="60" cy="56" r="24" fill="url(#c)" stroke="#8a4a00" stroke-width="3"/>' + eye(E[0]) + eye(E[1]) +
        '<path d="M50 66 Q60 76 70 66" stroke="#16134a" stroke-width="4" fill="none"/>' +
        '<circle cx="43" cy="65" r="5" fill="#ff6fae"/><circle cx="77" cy="65" r="5" fill="#ff6fae"/>'; } },
    fish1: { vb: '0 0 100 60', w: 90, eyes: [{ cx: 20, cy: 25, r: 9 }], draw: function (E) { return fishBody('#ff9900', '#33ccff', E); } },
    fish2: { vb: '0 0 100 60', w: 66, eyes: [{ cx: 20, cy: 25, r: 9 }], draw: function (E) { return fishBody('#ff3399', '#ffe600', E); } }
  };
  function fishBody(body, fin, E) {
    return '<path d="M78 30 L98 12 L94 30 L98 48Z" fill="' + fin + '" stroke="#16134a" stroke-width="3"/>' +
      '<ellipse cx="46" cy="30" rx="38" ry="22" fill="' + body + '" stroke="#16134a" stroke-width="3"/>' +
      '<path d="M42 9 Q52 -2 64 12" fill="' + fin + '" stroke="#16134a" stroke-width="3"/>' +
      '<path d="M36 12 Q30 30 36 48 M52 9 Q46 30 52 51" stroke="#fff" stroke-width="6" fill="none"/>' +
      eye(E[0]) + '<path d="M8 38 Q13 42 18 38" stroke="#16134a" stroke-width="3" fill="none"/>';
  }
  function smileySvg(color) {
    return svg('0 0 64 64', '<circle cx="32" cy="32" r="30" fill="#fff"/><circle cx="32" cy="32" r="26" fill="' + color + '" stroke="#16134a" stroke-width="2"/>' +
      '<ellipse cx="23" cy="25" rx="4" ry="7" fill="#16134a"/><ellipse cx="41" cy="25" rx="4" ry="7" fill="#16134a"/>' +
      '<path d="M17 37 Q32 53 47 37" stroke="#16134a" stroke-width="5" fill="none" stroke-linecap="round"/>');
  }

  var PX = 4; // one chunky pixel = 4 screen pixels
  var built = false, sayTimer, floaters = [], stickerArt = {};
  var mouse = { x: innerWidth / 2, y: innerHeight / 2 };

  function loadFonts() {
    if (document.getElementById('h-fonts')) return;
    var l = document.createElement('link');
    l.id = 'h-fonts'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Bagel+Fat+One&family=Gloria+Hallelujah&family=VT323&display=swap';
    document.head.appendChild(l);
  }
  function el(tag, cls, inner) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (inner) e.innerHTML = inner;
    return e;
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  // ---------- the pixel sky: drawn tiny, redrawn a few times a second so the clouds chug along ----------
  var sky, skyCtx, skyT = 0, skyTimer;
  function drawSky() {
    var w = Math.max(80, Math.round(innerWidth / 5)), h = Math.max(60, Math.round(innerHeight / 5));
    if (sky.width !== w || sky.height !== h) { sky.width = w; sky.height = h; }
    var c = skyCtx, g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#000a80'); g.addColorStop(.45, '#1f3cff'); g.addColorStop(1, '#8fb0ff');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    // Rainbow.
    var R = Math.min(w * .62, h * 1.1), cx = w / 2, cy = h * 1.02, bw = R * .045;
    ['#ff2e63', '#ff9900', '#ffe600', '#3ddc4a', '#19d3ff', '#2f5bff', '#a020f0'].forEach(function (col, i) {
      c.beginPath(); c.arc(cx, cy, R - i * bw, Math.PI, 2 * Math.PI); c.lineWidth = bw + .6; c.strokeStyle = col; c.stroke();
    });
    // Clouds.
    c.fillStyle = '#fff';
    [[.0, .14, 1], [.45, .3, .7], [.7, .1, .85], [.25, .5, .6]].forEach(function (k, i) {
      var x = ((k[0] * (w + 60) + skyT * (.12 + i * .05)) % (w + 60)) - 40, y = k[1] * h, s = k[2] * Math.max(10, w * .06);
      c.beginPath();
      c.ellipse(x, y, s * 1.1, s * .6, 0, 0, 7); c.ellipse(x + s, y - s * .4, s * 1.2, s * .8, 0, 0, 7); c.ellipse(x + s * 2, y, s, s * .6, 0, 0, 7);
      c.fill();
    });
    // Hills.
    function hill(y0, y1, top, bot) {
      var hg = c.createLinearGradient(0, h * y0, 0, h); hg.addColorStop(0, top); hg.addColorStop(1, bot);
      c.fillStyle = hg; c.beginPath(); c.moveTo(0, h * y0);
      c.quadraticCurveTo(w * .3, h * (y0 - .2), w * .58, h * y1);
      c.quadraticCurveTo(w * .8, h * (y1 + .06), w, h * (y1 - .05));
      c.lineTo(w, h); c.lineTo(0, h); c.fill();
    }
    hill(.78, .74, '#8cf25c', '#1f7a2a');
    hill(.9, .86, '#5ccf3c', '#0f5a1c');
    crunch(c, w, h, 0);
  }

  function makeFloater(name, cls) {
    var d = DRAW[name], vb = d.vb.split(' ');
    var wrap = el('div', 'h-float ' + cls);
    var cv = document.createElement('canvas');
    cv.width = Math.round(d.w / PX); cv.height = Math.round(cv.width * vb[3] / vb[2]);
    wrap.appendChild(cv);
    var f = { d: d, cv: cv, eyes: d.eyes.map(function (e) { return { cx: e.cx, cy: e.cy, r: e.r, x: 0, y: 0, vx: 0, vy: 0 }; }), busy: false };
    f.render = function () {
      if (f.busy) return; f.busy = true;
      pixelate(cv, svg(d.vb, d.draw(f.eyes)), 0, function () { f.busy = false; });
    };
    f.render();
    floaters.push(f);
    return wrap;
  }

  function build() {
    if (built) return;
    built = true;
    var set = el('div'); set.id = 'hausu'; set.setAttribute('aria-hidden', 'true');
    sky = document.createElement('canvas'); sky.className = 'h-layer h-sky'; skyCtx = sky.getContext('2d');
    set.appendChild(sky);
    set.appendChild(makeFloater('lemon', 'h-lemon'));
    set.appendChild(makeFloater('banana', 'h-banana'));
    set.appendChild(makeFloater('fish1', 'h-fish f1'));
    set.appendChild(makeFloater('fish2', 'h-fish f2'));
    set.appendChild(makeFloater('flower', 'h-flower'));
    var say = el('div', 'h-say'); say.textContent = SAYS[0]; set.appendChild(say);
    set.appendChild(el('div', 'h-layer h-paper'));
    var tick = el('div', 'h-ticker');
    tick.appendChild(el('span', '', TICKER + TICKER)); set.appendChild(tick);
    document.body.insertBefore(set, document.body.firstChild);

    var btns = el('div', 'h-btns');
    var back = el('button', 'h-btn'); back.type = 'button'; back.textContent = '< back to being professional';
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
    document.body.appendChild(btns);

    // Pixel smileys for the list bullets and the stickers, rendered once per colour.
    STICKER_COLORS.forEach(function (col, i) {
      var cv = document.createElement('canvas'); cv.width = cv.height = 16;
      pixelate(cv, smileySvg(col), .14, function () {
        stickerArt[col] = cv.toDataURL();
        if (i === 0) html.style.setProperty('--smiley', 'url(' + stickerArt[col] + ')');
      });
    });

    var doc = document.querySelector('.doc');
    var h1 = doc && doc.querySelector('h1');
    if (h1 && !doc.querySelector('.credit')) {
      var home = h1.textContent.trim() === 'Kaiya Patel';
      var pre = el('span', 'credit'); pre.textContent = home ? '~*~ welcome to the official homepage of ~*~' : '~*~ a blog post ~*~';
      var post = el('span', 'credit after', 'est. 2026 &middot; you are visitor no.<span class="counter">000417</span>');
      h1.parentNode.insertBefore(pre, h1);
      h1.parentNode.insertBefore(post, h1.nextSibling);
      // The name, cut out of magazines: one paper chip per letter.
      var text = h1.textContent;
      h1.setAttribute('aria-label', text);
      h1.textContent = '';
      text.split(' ').forEach(function (word, wi) {
        var ww = el('span', 'cutword');
        word.split('').forEach(function (ch) {
          var s = el('span', 'cut'); s.textContent = ch;
          s.style.setProperty('--paper', pick(PAPERS));
          s.style.setProperty('--ink', pick(INKS));
          s.style.setProperty('--font', pick(LETTER_FONTS));
          s.style.setProperty('--tilt', (Math.random() * 14 - 7).toFixed(1) + 'deg');
          s.style.setProperty('--size', (0.85 + Math.random() * .35).toFixed(2));
          s.setAttribute('aria-hidden', 'true');
          ww.appendChild(s);
        });
        if (wi) h1.appendChild(document.createTextNode(' '));
        h1.appendChild(ww);
      });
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
      doc.querySelectorAll('li').forEach(function (li, k) {
        li.style.setProperty('--paper', PAPERS[k % (PAPERS.length - 1)]);
      });
    }

    window.addEventListener('pointermove', function (e) {
      mouse.x = e.clientX; mouse.y = e.clientY;
      if (html.classList.contains('creative') && !still) sparkle(e.clientX, e.clientY);
    });
    window.addEventListener('resize', function () { if (html.classList.contains('creative')) drawSky(); });
    // Click the sky (not the content, not a button) to slap down a glitter smiley sticker.
    document.addEventListener('click', function (e) {
      if (!html.classList.contains('creative')) return;
      if (e.target.closest('.doc, a, button, .h-btns, .foot')) return;
      var col = pick(STICKER_COLORS);
      if (!stickerArt[col]) return;
      var s = el('img', 'h-sticker'); s.src = stickerArt[col]; s.alt = '';
      s.style.left = (e.clientX + scrollX) + 'px'; s.style.top = (e.clientY + scrollY) + 'px';
      s.style.setProperty('--rot', (Math.random() * 50 - 25) + 'deg');
      document.body.appendChild(s);
      var all = document.querySelectorAll('.h-sticker');
      if (all.length > 40) all[0].remove();
    });
  }

  // Googly physics, at a deliberately low frame rate so the eyes move in little jerks.
  function jiggle() {
    floaters.forEach(function (f) {
      var b = f.cv.getBoundingClientRect(), vb = f.d.vb.split(' '), k = b.width / vb[2];
      var moved = false;
      f.eyes.forEach(function (o) {
        var dx = mouse.x - (b.left + o.cx * k), dy = mouse.y - (b.top + o.cy * k);
        var dd = Math.hypot(dx, dy) || 1, max = o.r * .45;
        var tx = dx / dd * max, ty = dy / dd * max + 1.5;
        o.vx = (o.vx + (tx - o.x) * .3) * .6;
        o.vy = (o.vy + (ty - o.y) * .3) * .6;
        o.x += o.vx; o.y += o.vy;
        var m = Math.hypot(o.x, o.y);
        if (m > max) { o.x *= max / m; o.y *= max / m; o.vx *= -.6; o.vy *= -.6; }
        if (Math.abs(o.vx) + Math.abs(o.vy) > .05) moved = true;
      });
      if (moved) f.render();
    });
  }

  var lastSpark = 0;
  function sparkle(x, y) {
    var now = Date.now();
    if (now - lastSpark < 70) return;
    lastSpark = now;
    var s = el('span', 'h-spark');
    s.textContent = pick(['*', '+', '♥', '✿']);
    s.style.color = pick(STICKER_COLORS);
    s.style.left = x + 'px'; s.style.top = y + 'px';
    s.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px');
    s.style.setProperty('--dy', (Math.random() * 50 + 10) + 'px');
    document.body.appendChild(s);
    setTimeout(function () { s.remove(); }, 900);
  }

  var jiggleTimer;
  function startShow() {
    stopShow();
    drawSky();
    var say = document.querySelector('.h-say'), n = 0;
    sayTimer = setInterval(function () {
      n = (n + 1) % SAYS.length;
      say.classList.add('out');
      setTimeout(function () { say.textContent = SAYS[n]; say.classList.remove('out'); }, 300);
    }, 3600);
    if (still) return;
    skyTimer = setInterval(function () { skyT += 1; drawSky(); }, 160);
    jiggleTimer = setInterval(jiggle, 90);
  }
  function stopShow() { clearInterval(sayTimer); clearInterval(skyTimer); clearInterval(jiggleTimer); }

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

  // Switching sides: a blocky dissolve, like an old slideshow transition.
  var busy = false;
  function dissolve(cover, color, ms, done) {
    var cv = document.querySelector('canvas.h-dissolve');
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'h-dissolve'; document.body.appendChild(cv); }
    var w = Math.ceil(innerWidth / 32), h = Math.ceil(innerHeight / 32);
    cv.width = w; cv.height = h;
    var ctx = cv.getContext('2d'), cells = [];
    for (var i = 0; i < w * h; i++) cells.push(i);
    for (i = cells.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = cells[i]; cells[i] = cells[j]; cells[j] = t; }
    ctx.fillStyle = color;
    if (!cover) ctx.fillRect(0, 0, w, h);
    var t0 = performance.now(), doneN = 0;
    (function step(now) {
      var target = Math.min(cells.length, Math.floor((now - t0) / ms * cells.length));
      for (; doneN < target; doneN++) {
        var c = cells[doneN], x = c % w, y = (c / w) | 0;
        if (cover) ctx.fillRect(x, y, 1, 1); else ctx.clearRect(x, y, 1, 1);
      }
      if (doneN < cells.length) requestAnimationFrame(step); else { if (!cover) cv.remove(); if (done) done(); }
    })(t0);
  }
  function flip(on) {
    if (busy) return;
    if (still) { apply(on); return; }
    busy = true;
    if (on) loadFonts();
    var color = on ? '#1f3cff' : '#ffffff';
    dissolve(true, color, 550, function () {
      var msg = el('div', 'h-loading', on ? 'loading fun...' : 'ok. back to work.');
      if (!on) msg.classList.add('dark');
      document.body.appendChild(msg);
      setTimeout(function () {
        apply(on);
        msg.remove();
        dissolve(false, color, 650, function () { busy = false; });
      }, 650);
    });
  }

  // Way in #1: the cat in the footer.
  document.querySelectorAll('.egg').forEach(function (b) {
    b.addEventListener('click', function (e) { e.stopPropagation(); flip(!html.classList.contains('creative')); });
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

  // If the switch needed a reload (the words had already fallen), finish the dissolve here.
  var wipe = null;
  try { wipe = sessionStorage.getItem('kaiya-wipe'); sessionStorage.removeItem('kaiya-wipe'); } catch (e) {}
  if (wipe && !still) {
    busy = true;
    dissolve(false, wipe === 'in' ? '#1f3cff' : '#ffffff', 650, function () { busy = false; });
  }
})();
