// The creative side's loading screen: a chunky gold 3D Om spinning on white, like an old web GIF, floating over the lake (images/lake.jpg).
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
      ctx.font = '800 ' + Math.round(S * .8) + 'px ' + FONT;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    }
    var cy = S * .56;

    // Silhouette, used as a mask. The font's round dot on top is swapped for a diamond, like the pin.
    var mask = canvas(), m = mask.getContext('2d');
    glyph(m); m.fillStyle = '#000'; m.fillText(GLYPH, S / 2, cy);
    m.fillStyle = '#000';
    // Find the dot on top (the smallest separate blob in the upper half) and replace it with a diamond.
    (function diamond() {
      var img = m.getImageData(0, 0, S, S), px = img.data, seen = new Uint8Array(S * S), best = null;
      for (var i = 0; i < S * S; i++) {
        if (seen[i] || px[i * 4 + 3] <= 80) continue;
        var stack = [i], blob = []; seen[i] = 1;
        while (stack.length) {
          var p = stack.pop(); blob.push(p);
          var x = p % S, y = (p / S) | 0;
          if (x > 0 && !seen[p - 1] && px[(p - 1) * 4 + 3] > 80) { seen[p - 1] = 1; stack.push(p - 1); }
          if (x < S - 1 && !seen[p + 1] && px[(p + 1) * 4 + 3] > 80) { seen[p + 1] = 1; stack.push(p + 1); }
          if (y > 0 && !seen[p - S] && px[(p - S) * 4 + 3] > 80) { seen[p - S] = 1; stack.push(p - S); }
          if (y < S - 1 && !seen[p + S] && px[(p + S) * 4 + 3] > 80) { seen[p + S] = 1; stack.push(p + S); }
        }
        var top = (blob[0] / S) | 0;
        if (top < S * .45 && blob.length > 4 && (!best || blob.length < best.length)) best = blob;
      }
      if (!best || best.length > S * S * .01) return;
      var minX = S, maxX = 0, minY = S, maxY = 0;
      best.forEach(function (p) { var x = p % S, y = (p / S) | 0; minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); px[p * 4 + 3] = 0; });
      for (var yy = minY - 1; yy <= maxY + 1; yy++) for (var xx = minX - 1; xx <= maxX + 1; xx++) {
        var q = (yy * S + xx) * 4 + 3; if (px[q] <= 80) px[q] = 0;
      }
      m.putImageData(img, 0, 0);
      var cx = (minX + maxX) / 2, r = Math.max(maxX - minX, maxY - minY) * .6, cyy = (minY + maxY) / 2 - r * .7;
      m.fillStyle = '#000';
      m.beginPath(); m.moveTo(cx, cyy - r); m.lineTo(cx + r, cyy); m.lineTo(cx, cyy + r); m.lineTo(cx - r, cyy); m.closePath(); m.fill();
    })();
    // Thicken the strokes so they are chunky and even, like the pin.
    (function thicken() {
      var t = canvas(), tc = t.getContext('2d'), r = S * .004;
      for (var k = 0; k < 16; k++) { var ang = k / 16 * Math.PI * 2; tc.drawImage(mask, r * Math.cos(ang), r * Math.sin(ang)); }
      tc.drawImage(mask, 0, 0);
      m.clearRect(0, 0, S, S); m.drawImage(t, 0, 0);
    })();
    function fillMasked(ctx, style) {
      ctx.save(); ctx.fillStyle = style; ctx.fillRect(0, 0, S, S);
      ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(mask, 0, 0); ctx.restore();
    }

    // Front face: flat ochre-gold body with a bevel: bright yellow along the top-left edges,
    // olive green along the bottom-right, and a thin raised rim line just inside.
    var face = canvas(), f = face.getContext('2d');
    var g = f.createLinearGradient(0, 0, S * .25, S);
    g.addColorStop(0, '#a48a2a'); g.addColorStop(.55, '#927823'); g.addColorStop(1, '#86701e');
    fillMasked(f, g);
    function band(color, dx, dy) {
      var c = canvas(), b = c.getContext('2d');
      b.fillStyle = color; b.fillRect(0, 0, S, S);
      b.globalCompositeOperation = 'destination-in'; b.drawImage(mask, 0, 0);
      b.globalCompositeOperation = 'destination-out'; b.drawImage(mask, dx, dy);
      return c;
    }
    var o = S * .02;
    f.save();
    f.globalCompositeOperation = 'source-atop';
    var sheen = f.createLinearGradient(0, S * .3, 0, S * .95);
    sheen.addColorStop(0, 'rgba(255,190,60,0)'); sheen.addColorStop(.6, 'rgba(240,150,30,.25)'); sheen.addColorStop(1, 'rgba(140,160,20,.3)');
    f.fillStyle = sheen; f.fillRect(0, 0, S, S);
    f.drawImage(band('#f3dc52', o, o), 0, 0);
    f.drawImage(band('#6e7a12', -o, -o), 0, 0);
    // inner rim: a light line and an olive line, offset inward
    f.drawImage(band('#e9c948', o * .5, o * .5), o * 1.4, o * 1.4);
    f.restore();

    // Side wall: banded vertical gradient, yellow-green on top down to dark brown.
    function wall(stops) {
      var c = canvas(), w = c.getContext('2d');
      var wg = w.createLinearGradient(0, S * .08, 0, S * .98);
      stops.forEach(function (st, i) { wg.addColorStop(i / (stops.length - 1), st); });
      fillMasked(w, wg);
      return c;
    }
    var edge = canvas(); fillMasked(edge.getContext('2d'), '#e8dc4c');
    return {
      face: face,
      edge: edge,
      lit: wall(['#e2e04e', '#c8b838', '#d29a2e', '#a86a1e', '#6e4412']),
      shade: wall(['#a8b02c', '#8f7a22', '#8a5418', '#5c3410', '#3a2008'])
    };
  }
  fontReady();
  var LAKE = (function () {
    var src = document.currentScript && document.currentScript.src;
    return src ? new URL('images/lake.jpg', src).href : 'images/lake.jpg';
  })();

  function makeSpinner() {
    var S = RES;
    var cv = document.createElement('canvas'); cv.width = cv.height = S;
    var ctx = cv.getContext('2d');
    var T = null, step = 0, timer = null;

    function frame() {
      if (!T) return;
      var a = step / STEPS * Math.PI * 2;
      var c = Math.cos(a), s = Math.sin(a);
      var D = S * .27;                       // extrusion depth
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
      draw(T.edge, front * (D / 2 - .6), c < 0);   // a bright lip where the face meets the sides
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
    '.om-loader{position:fixed;inset:0;z-index:200;background:#9fb0c8 url(' + LAKE + ') center/cover no-repeat;display:grid;place-items:center;' +
    'opacity:0;transition:opacity .35s steps(4)}' +
    '.om-loader.on{opacity:1}' +
    '.om-loader canvas{width:min(62vmin,420px);height:auto;image-rendering:pixelated;filter:drop-shadow(6px 8px 0 rgba(20,24,40,.35))}';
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
