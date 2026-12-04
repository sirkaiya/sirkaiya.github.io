// The creative side's loading screen: a chunky gold 3D Om spinning on white, like an old web GIF.
// Drawn live on a small canvas and scaled up with hard pixels. No images or libraries:
// the Om glyph comes from a web font, and the 3D is the glyph extruded slice by slice.
// Use: window.omLoader(ms, onCovered, onDone) — covers the page, calls onCovered once it is
// fully covered, spins for ms, then fades away and calls onDone.
(function () {
  var GLYPH = 'ॐ';
  var FONT = '"Noto Serif Devanagari", "Kohinoor Devanagari", "Devanagari MT", "Nirmala UI", serif';
  var RES = 150;       // the canvas is this many pixels wide; CSS blows it up
  var FPS = 14;        // low, so it steps like a GIF
  var STEPS = 36;      // frames per full turn

  function fontReady() {
    if (!document.getElementById('om-font')) {
      var l = document.createElement('link');
      l.id = 'om-font'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+Devanagari:wght@800&text=%E0%A5%90&display=block';
      document.head.appendChild(l);
    }
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.race([
      document.fonts.load('800 100px "Noto Serif Devanagari"', GLYPH),
      new Promise(function (r) { setTimeout(r, 1500); })
    ]);
  }

  // Build the two textures: the bevelled gold front face, and the brown/olive side wall.
  function textures(S) {
    function canvas() { var c = document.createElement('canvas'); c.width = c.height = S; return c; }
    function glyph(ctx) {
      ctx.font = '800 ' + Math.round(S * .86) + 'px ' + FONT;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    }
    var cy = S * .56;

    // Silhouette, used as a mask.
    var mask = canvas(), m = mask.getContext('2d');
    glyph(m); m.fillStyle = '#000'; m.fillText(GLYPH, S / 2, cy);

    // Front face: ochre-gold body, a raised rim lit from the top left, and a thin dark groove inside it.
    var face = canvas(), f = face.getContext('2d');
    glyph(f);
    var g = f.createLinearGradient(0, 0, S * .3, S);
    g.addColorStop(0, '#b09028'); g.addColorStop(.5, '#937820'); g.addColorStop(1, '#7f6a1a');
    f.fillStyle = g; f.fillText(GLYPH, S / 2, cy);
    // Bevel: light along the top-left edges, dark along the bottom-right, then a thin inner rim line.
    function band(color, dx, dy) {
      var c = canvas(), b = c.getContext('2d');
      b.fillStyle = color; b.fillRect(0, 0, S, S);
      b.globalCompositeOperation = 'destination-in'; b.drawImage(mask, 0, 0);
      b.globalCompositeOperation = 'destination-out'; b.drawImage(mask, dx, dy);
      return c;
    }
    var o = S * .022;
    var lightBand = band('#f4e35a', o, o), darkBand = band('#4f3a08', -o, -o);
    var rimLine = band('#c8d23c', o * .45, o * .45);
    f.save();
    f.globalCompositeOperation = 'source-atop';
    // a soft orange-to-olive sheen across the body
    var sheen = f.createLinearGradient(0, S * .2, 0, S * .9);
    sheen.addColorStop(0, 'rgba(255,215,80,.35)'); sheen.addColorStop(.5, 'rgba(255,150,30,.3)'); sheen.addColorStop(1, 'rgba(120,150,20,.35)');
    f.fillStyle = sheen; f.fillRect(0, 0, S, S);
    f.drawImage(lightBand, 0, 0);
    f.drawImage(darkBand, 0, 0);
    f.globalAlpha = .9; f.drawImage(rimLine, -o * 1.2, -o * 1.2);
    f.restore();

    // Side wall: banded vertical gradient, yellow-green on top down to dark brown.
    function wall(top, mid, low, bot) {
      var c = canvas(), w = c.getContext('2d');
      var wg = w.createLinearGradient(0, S * .1, 0, S * .95);
      wg.addColorStop(0, top); wg.addColorStop(.35, mid); wg.addColorStop(.7, low); wg.addColorStop(1, bot);
      w.fillStyle = wg; w.fillRect(0, 0, S, S);
      w.globalCompositeOperation = 'destination-in'; w.drawImage(mask, 0, 0);
      return c;
    }
    return {
      face: face,
      lit: wall('#d6d84a', '#c99a2e', '#9a6420', '#5a340e'),
      shade: wall('#9aa22a', '#8c5f1c', '#5e3810', '#3a1f06')
    };
  }

  function makeSpinner() {
    var S = RES;
    var cv = document.createElement('canvas'); cv.width = cv.height = S;
    var ctx = cv.getContext('2d');
    var T = null, step = 0, timer = null;

    function frame() {
      if (!T) return;
      var a = step / STEPS * Math.PI * 2;
      var c = Math.cos(a), s = Math.sin(a);
      var D = S * .2;                       // extrusion depth
      var sx = Math.max(.14, Math.abs(c));
      ctx.clearRect(0, 0, S, S);
      ctx.imageSmoothingEnabled = false;

      // Which side of the wall faces the light (light from the left).
      var lightWall = s * Math.sign(c || 1) < 0;
      var wallTex = lightWall ? T.lit : T.shade;

      function draw(tex, z, mirror) {
        var x = S / 2 + z * s;
        ctx.save();
        ctx.translate(x, 0);
        ctx.scale(sx * (mirror ? -1 : 1), 1);
        ctx.drawImage(tex, -S / 2, 0);
        ctx.restore();
      }
      // Slices from the back to the front, then the face that is toward us.
      var n = Math.max(2, Math.ceil(D * Math.abs(s)) + 2);
      var front = c >= 0 ? 1 : -1;
      for (var k = 0; k <= n; k++) {
        var z = (-front) * D / 2 + front * D * k / n;
        draw(wallTex, z, c < 0);
      }
      draw(T.face, front * D / 2, c < 0);

      // Hard edges: snap alpha so the outline is jagged, like a GIF on white.
      var img = ctx.getImageData(0, 0, S, S), d = img.data;
      for (var i = 3; i < d.length; i += 4) d[i] = d[i] > 100 ? 255 : 0;
      ctx.putImageData(img, 0, 0);

      step = (step + 1) % STEPS;
    }

    fontReady().then(function () { T = textures(S); frame(); });
    return {
      canvas: cv,
      tick: function () { frame(); },
      start: function () { if (!timer) timer = setInterval(frame, 1000 / FPS); },
      stop: function () { clearInterval(timer); timer = null; }
    };
  }

  var css = document.createElement('style');
  css.textContent =
    '.om-loader{position:fixed;inset:0;z-index:200;background:#fff;display:grid;place-items:center;' +
    'opacity:0;transition:opacity .35s steps(4)}' +
    '.om-loader.on{opacity:1}' +
    '.om-loader canvas{width:min(62vmin,420px);height:auto;image-rendering:pixelated}';
  document.head.appendChild(css);

  window.omLoader = function (ms, onCovered, onDone, instant) {
    var wrap = document.createElement('div');
    wrap.className = 'om-loader';
    wrap.setAttribute('role', 'status');
    wrap.setAttribute('aria-label', 'loading');
    var sp = makeSpinner();
    wrap.appendChild(sp.canvas);
    document.body.appendChild(wrap);
    sp.start();
    if (instant) { wrap.style.transition = 'none'; wrap.classList.add('on'); void wrap.offsetWidth; wrap.style.transition = ''; }
    else requestAnimationFrame(function () { wrap.classList.add('on'); });
    setTimeout(function () {
      if (onCovered) onCovered();
      setTimeout(function () {
        wrap.classList.remove('on');
        setTimeout(function () { sp.stop(); wrap.remove(); if (onDone) onDone(); }, 400);
      }, ms);
    }, instant ? 0 : 380);
  };
  window.omSpinner = makeSpinner;
})();
