// The Easter egg. The site has two sides:
//   professional (default): the Comic Sans document whose words fall down.
//   creative: a handmade shrine to ordinary things. Electric-blue painted ground, silver rays,
//   a lace doily halo holding an early-3D render of a teacup, cut-out paper flowers, and the
//   work shown as hot-pink print cards. Every image gets pushed to oversaturated, posterized colour.
// Ways in: click the tiny grey =^.^= in the footer, or stay on the professional side for 5 minutes.
// The chosen side is remembered (localStorage) so it follows you onto the blog pages.
// All drawings below are original SVG, and the 3D is a tiny hand-written renderer (no libraries).
(function () {
  var html = document.documentElement;
  var KEY = 'kaiya-mode';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';

  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function el(tag, cls, inner) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (inner) e.innerHTML = inner;
    return e;
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  // ---------------------------------------------------------------------------
  // A very small 3D renderer: lathed and toroidal meshes, flat shading with a hard
  // specular highlight, painter's sort. Faceted on purpose, like a 1998 render.
  // ---------------------------------------------------------------------------
  function lathe(profile, segs, color, dy) {
    var v = [], f = [], n = profile.length;
    for (var i = 0; i < n; i++) for (var j = 0; j < segs; j++) {
      var a = j / segs * Math.PI * 2;
      v.push([profile[i][0] * Math.cos(a), profile[i][1] + (dy || 0), profile[i][0] * Math.sin(a)]);
    }
    for (i = 0; i < n - 1; i++) for (j = 0; j < segs; j++) {
      var a0 = i * segs + j, a1 = i * segs + (j + 1) % segs, b0 = a0 + segs, b1 = a1 + segs;
      f.push([a0, a1, b1]); f.push([a0, b1, b0]);
    }
    return { v: v, f: f, c: color };
  }
  function torus(cx, cy, R, r, s1, s2, color, from, to) {
    var v = [], f = [];
    from = from || 0; to = to || Math.PI * 2;
    for (var i = 0; i <= s1; i++) {
      var u = from + (to - from) * i / s1;
      for (var j = 0; j < s2; j++) {
        var w = j / s2 * Math.PI * 2;
        v.push([cx + (R + r * Math.cos(w)) * Math.cos(u), cy + (R + r * Math.cos(w)) * Math.sin(u), r * Math.sin(w)]);
      }
    }
    for (i = 0; i < s1; i++) for (j = 0; j < s2; j++) {
      var a0 = i * s2 + j, a1 = i * s2 + (j + 1) % s2, b0 = a0 + s2, b1 = a1 + s2;
      f.push([a0, a1, b1]); f.push([a0, b1, b0]);
    }
    return { v: v, f: f, c: color };
  }
  function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }

  var OBJECTS = {
    teacup: function () {
      return [
        lathe([[0, -.36], [.6, -.34], [.84, .5], [.9, .56], [.95, .52], [.74, -.42], [.52, -.5], [0, -.5]], 22, '#bcd2ff'),
        torus(.92, .06, .26, .07, 10, 8, '#bcd2ff', -Math.PI / 2 - .3, Math.PI / 2 + .3),
        lathe([[0, -.52], [1.25, -.5], [1.45, -.38], [1.5, -.42], [1.32, -.58], [0, -.64]], 26, '#ffd23f')
      ];
    },
    egg: function () {
      var p = [];
      for (var i = 0; i <= 14; i++) { var t = i / 14 * Math.PI; p.push([.56 * Math.sin(t) * (1 + .1 * Math.cos(t)), .78 * Math.cos(t) + .32]); }
      return [lathe(p, 20, '#fff4dc'),
        lathe([[.5, -.1], [.56, -.06], [.42, -.42], [.2, -.52], [.38, -.82], [.42, -.86], [0, -.86]], 20, '#ff2b4e')];
    },
    bulb: function () {
      var p = [];
      for (var i = 0; i <= 10; i++) { var t = i / 10 * Math.PI * .78; p.push([.72 * Math.sin(t), .3 + .72 * Math.cos(t)]); }
      p.push([.34, -.42]);
      var base = [[.34, -.42]];
      for (var k = 0; k < 6; k++) base.push([k % 2 ? .3 : .35, -.48 - k * .07]);
      base.push([.14, -.94], [0, -.98]);
      return [lathe(p, 20, '#fff59a'), lathe(base, 20, '#b9bcc8')];
    },
    mug: function () {
      return [
        lathe([[0, -.5], [.6, -.48], [.62, .62], [.7, .66], [.74, .6], [.74, -.56], [.6, -.64], [0, -.64]], 22, '#5ef0a0'),
        torus(.78, .02, .34, .09, 10, 8, '#5ef0a0', -Math.PI / 2 + .1, Math.PI / 2 - .1)
      ];
    }
  };

  function render3d(ctx, w, h, meshes, ay, ax, bg, scale) {
    if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); } else ctx.clearRect(0, 0, w, h);
    var L = [-.45, .7, -.55], ln = Math.hypot(L[0], L[1], L[2]); L = [L[0] / ln, L[1] / ln, L[2] / ln];
    var cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
    var tris = [];
    meshes.forEach(function (m) {
      var base = hex(m.c);
      var P = m.v.map(function (p) {
        var x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy, y = p[1];
        var y2 = y * cx - z * sx, z2 = y * sx + z * cx;
        return [x, y2, z2];
      });
      m.f.forEach(function (fc) {
        var a = P[fc[0]], b = P[fc[1]], c = P[fc[2]];
        var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        if (nz > 0) { nx = -nx; ny = -ny; nz = -nz; }  // two-sided: always face the camera
        var d = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
        var rz = 2 * d * nz - L[2], spec = Math.pow(Math.max(0, -rz), 22) * 1.1;
        var k = .28 + .9 * d;
        var col = base.map(function (ch) { return Math.min(255, Math.round(ch * k + 255 * spec)); });
        tris.push({ z: (a[2] + b[2] + c[2]) / 3, p: [a, b, c], col: 'rgb(' + col.join(',') + ')' });
      });
    });
    tris.sort(function (p, q) { return q.z - p.z; });
    var s = scale * Math.min(w, h), ox = w / 2, oy = h / 2;
    function pr(p) { var f = 3.6 / (p[2] + 4.2); return [ox + p[0] * f * s, oy - p[1] * f * s]; }
    ctx.lineJoin = 'round'; ctx.lineWidth = .8;
    tris.forEach(function (t) {
      var A = pr(t.p[0]), B = pr(t.p[1]), C = pr(t.p[2]);
      ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(C[0], C[1]); ctx.closePath();
      ctx.fillStyle = t.col; ctx.strokeStyle = t.col; ctx.fill(); ctx.stroke();
    });
  }

  // ---------------------------------------------------------------------------
  // Paper cut-outs (SVG strings)
  // ---------------------------------------------------------------------------
  function svg(vb, body, cls) { return '<svg xmlns="' + NS + '" viewBox="' + vb + '"' + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true">' + body + '</svg>'; }
  function petals(n, cx, cy, rx, ry, dist, fill, stroke, extra) {
    var s = '';
    for (var i = 0; i < n; i++) s += '<ellipse cx="' + cx + '" cy="' + (cy - dist) + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5" transform="rotate(' + (i * 360 / n + (extra || 0)) + ' ' + cx + ' ' + cy + ')"/>';
    return s;
  }
  // Lilac five-petal flower with darker veins.
  var LILAC = svg('0 0 60 60', petals(5, 30, 30, 7, 15, 13, '#b89cff', '#4b2a9c') +
    petals(5, 30, 30, 1, 9, 13, '#6a3fd0', 'none') + '<circle cx="30" cy="30" r="4" fill="#fff3a8" stroke="#4b2a9c"/>');
  // Ruffled orange blossom on leaves, for card corners.
  // A pink water lily, like a glittery early-web clip-art GIF: petals laid out in 3D rings, seen from a
  // little above, drawn small, blown up with hard pixels, and sprinkled with glitter. Each seed turns the
  // flower and shifts its petals, so every copy is the same lily but never identical.
  function lotusPic(seed) {
    var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    var W = 96, H = 84, c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'), cx = W / 2, cy = H * .56, S = W * .46;
    var spin = rnd() * 6.28, view = .34 + rnd() * .14, sv = Math.sin(view), cv = Math.cos(view);
    function P(x, y, z) { return [cx + x * S, cy + (y * sv - z * cv) * S]; }
    var rings = [
      { n: 9, L: 1, e: .12, w: .36, base: '#b3236e', tip: '#dfe8cf', mid: '#d888c4' },
      { n: 8, L: .86, e: .45, w: .34, base: '#a80f55', tip: '#f2b6e2', mid: '#d64a9c' },
      { n: 8, L: .8, e: 1.0, w: .3, base: '#9c0a4c', tip: '#f6c6ea', mid: '#e0559f' },
      { n: 6, L: .62, e: 1.25, w: .26, base: '#8f0844', tip: '#ffd0ef', mid: '#e86aac' }
    ];
    var petals = [];
    rings.forEach(function (r, ri) {
      var off = spin + ri * Math.PI / r.n + (rnd() - .5) * .3;
      for (var k = 0; k < r.n; k++) {
        var a = off + k / r.n * 6.283 + (rnd() - .5) * .35, L = r.L * (.88 + rnd() * .2), e = r.e + (rnd() - .5) * .25;
        var tx = Math.cos(a) * L * Math.cos(e), ty = Math.sin(a) * L * Math.cos(e), tz = L * Math.sin(e);
        petals.push({ r: r, ri: ri, a: a, tip: [tx, ty, tz], depth: ty * .5 + (ri === 3 ? .05 : 0) - ri * .02 });
      }
    });
    petals.sort(function (p, q) { return p.depth - q.depth; });
    function drawPetal(p) {
      var b = P(0, 0, .05), t = P(p.tip[0], p.tip[1], p.tip[2]);
      var px = -Math.sin(p.a), py = Math.cos(p.a) * sv, w = p.r.w * S * (.9 + rnd() * .25);
      var mx = (b[0] + t[0]) / 2, my = (b[1] + t[1]) / 2;
      var gr = g.createLinearGradient(b[0], b[1], t[0], t[1]);
      var back = p.tip[1] < 0;
      gr.addColorStop(0, p.r.base); gr.addColorStop(.55, p.r.mid); gr.addColorStop(1, p.r.tip);
      g.fillStyle = gr; g.beginPath(); g.moveTo(b[0], b[1]);
      g.quadraticCurveTo(mx + px * w * 1.3, my + py * w * 1.3, t[0], t[1]);
      g.quadraticCurveTo(mx - px * w * 1.3, my - py * w * 1.3, b[0], b[1]); g.fill();
      if (back) { g.fillStyle = 'rgba(70,0,40,.18)'; g.fill(); }
      // a pale streak down one side, like light on a cupped petal
      g.strokeStyle = 'rgba(255,225,245,.55)'; g.lineWidth = 1; g.beginPath();
      g.moveTo(mx * .6 + b[0] * .4 + px * w * .4, my * .6 + b[1] * .4 + py * w * .4); g.lineTo(t[0] * .8 + b[0] * .2 + px * w * .2, t[1] * .8 + b[1] * .2 + py * w * .2); g.stroke();
    }
    var front = petals.filter(function (p) { return p.ri >= 2 && p.tip[1] > .1; });
    petals.forEach(function (p) { if (front.indexOf(p) < 0) drawPetal(p); });
    // the gold stamens
    for (var s = 0; s < 30; s++) {
      var a = rnd() * 6.28, rr = .06 + rnd() * .2, h = .26 + rnd() * .22;
      var b = P(Math.cos(a) * rr * .4, Math.sin(a) * rr * .4, .1), t = P(Math.cos(a) * rr, Math.sin(a) * rr, h + .1);
      g.strokeStyle = rnd() < .5 ? '#ffc21a' : '#f5a300'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(b[0], b[1]);
      g.quadraticCurveTo((b[0] + t[0]) / 2 + (rnd() - .5) * 3, t[1] + 1, t[0], t[1]); g.stroke();
      g.fillStyle = '#ffe56a'; g.fillRect(t[0] - .6, t[1] - .6, 1.4, 1.4);
    }
    front.forEach(drawPetal);
    // hard GIF edges, then glitter
    var img = g.getImageData(0, 0, W, H), d = img.data;
    for (var i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 110) { d[i + 3] = 0; continue; }
      d[i + 3] = 255;
      var r0 = rnd();
      if (r0 < .05) { d[i] = Math.min(255, d[i] + 90); d[i + 1] = Math.min(255, d[i + 1] + 90); d[i + 2] = Math.min(255, d[i + 2] + 90); }
      else if (r0 < .075) { d[i] = d[i + 1] = d[i + 2] = 255; }
    }
    g.putImageData(img, 0, 0);
    var big = document.createElement('canvas'); big.width = W * 3; big.height = H * 3;
    var bg = big.getContext('2d'); bg.imageSmoothingEnabled = false; bg.drawImage(c, 0, 0, W * 3, H * 3);
    return '<img alt="" src="' + big.toDataURL() + '">';
  }

  // Riso-style printed cards (hot pink frame, cream middle, a hollyhock stem, orange blooms in the
  // corners), scattered on the lake and tucked behind the paper. Each seed shifts the blooms and the
  // print registration a little, so no two cards match exactly.
  function risoCard(seed) {
    var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    var mx = (rnd() - .5) * 2.4, my = (rnd() - .5) * 2.4;     // pink plate off-register
    var stem = '', blooms = '', y;
    var sway = (rnd() - .5) * 8;
    stem = '<path d="M60 150 C ' + (60 + sway) + ' 120, ' + (60 - sway) + ' 80, ' + (60 + sway * .4) + ' 40" stroke="#2f8a3a" stroke-width="2.6" fill="none"/>';
    for (y = 136; y > 42; y -= 11 + rnd() * 4) {
      var t = (150 - y) / 110, x = 60 + sway * Math.sin(t * 3) * .6, r = 7.5 - t * 4 + rnd() * 1.2;
      if (rnd() < .45) blooms += '<path d="M' + x + ' ' + y + ' q ' + (rnd() < .5 ? -12 : 12) + ' -3 ' + (rnd() < .5 ? -14 : 14) + ' 4" stroke="#2f8a3a" stroke-width="2" fill="#4fb14a"/>';
      blooms += '<g transform="translate(' + (x + (rnd() - .5) * 6).toFixed(1) + ' ' + y.toFixed(1) + ')"><circle r="' + r.toFixed(1) + '" fill="#ee2f6b"/><circle r="' + (r * .55).toFixed(1) + '" fill="#ff7aa2"/><circle r="' + (r * .2).toFixed(1) + '" fill="#ffd23a"/></g>';
    }
    function lily(cx, cy, rot) {
      var p = '';
      for (var k = 0; k < 5; k++) p += '<ellipse cx="0" cy="-6" rx="3.2" ry="7" fill="#ff8a1e" transform="rotate(' + (k * 72 + rot) + ')"/>';
      return '<g transform="translate(' + cx + ' ' + cy + ')">' + p + '<circle r="2" fill="#b5341a"/><path d="M-8 6 q 4 6 10 4" stroke="#2f8a3a" stroke-width="2" fill="none"/></g>';
    }
    var corners = lily(14 + rnd() * 3, 14 + rnd() * 3, rnd() * 60) + lily(106 - rnd() * 3, 14 + rnd() * 3, rnd() * 60) +
                  lily(14 + rnd() * 3, 156 - rnd() * 3, rnd() * 60) + lily(106 - rnd() * 3, 156 - rnd() * 3, rnd() * 60);
    var id = 'g' + ((rnd() * 1e6) | 0);
    return svg('0 0 120 170',
      '<defs><filter id="' + id + '" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="' + ((rnd() * 99) | 0) + '"/>' +
      '<feColorMatrix values="0 0 0 0 .35 0 0 0 0 .25 0 0 0 0 .15 0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="multiply"/></filter></defs>' +
      '<g filter="url(#' + id + ')">' +
      '<rect x="0" y="0" width="120" height="170" rx="4" fill="#fbf1dc"/>' +
      '<g transform="translate(' + mx + ' ' + my + ')"><rect x="6" y="6" width="108" height="158" rx="3" fill="#ff2f8e"/>' +
      '<rect x="13" y="13" width="94" height="144" rx="30" fill="#ffb02e"/></g>' +
      '<rect x="16" y="16" width="88" height="138" rx="28" fill="#fbf1dc"/>' +
      stem + blooms + corners +
      '<path d="M34 150 h52 l-5 6 l5 6 h-52 l5 -6 z" fill="#ffe7a8" stroke="#2f8a3a" stroke-width="1.2"/>' +
      '</g>');
  }
  var BLOSSOM = svg('0 0 80 80',
    '<path d="M40 44 Q14 56 6 40 Q22 30 40 44Z" fill="#2fa84a" stroke="#0f4f22" stroke-width="2"/>' +
    '<path d="M40 44 Q66 60 76 42 Q58 32 40 44Z" fill="#3dc45a" stroke="#0f4f22" stroke-width="2"/>' +
    petals(5, 40, 36, 12, 14, 11, '#ff8a1e', '#a33b00', 10) +
    '<circle cx="40" cy="36" r="7" fill="#ffd23f" stroke="#a33b00" stroke-width="2"/>' +
    '<circle cx="37" cy="34" r="1.6" fill="#a33b00"/><circle cx="43" cy="37" r="1.6" fill="#a33b00"/><circle cx="39" cy="39" r="1.6" fill="#a33b00"/>');
  // A big greyscale paper lily with a pink throat and black specks.
  function lily(seed) {
    var s = '', specks = '';
    for (var i = 0; i < 6; i++) {
      var a = i * 60 + seed;
      s += '<path d="M60 60 Q46 28 60 4 Q74 28 60 60Z" fill="url(#lg)" stroke="#8d8f99" stroke-width="1.5" transform="rotate(' + a + ' 60 60)"/>';
      specks += '<circle cx="' + (60 + 34 * Math.sin((a + 8) * Math.PI / 180)).toFixed(1) + '" cy="' + (60 - 34 * Math.cos((a + 8) * Math.PI / 180)).toFixed(1) + '" r="1.8" fill="#222"/>';
    }
    var stamens = '';
    for (i = 0; i < 6; i++) {
      var b = i * 60 + seed + 30, x = 60 + 18 * Math.sin(b * Math.PI / 180), y = 60 - 18 * Math.cos(b * Math.PI / 180);
      stamens += '<path d="M60 60 L' + x.toFixed(1) + ' ' + y.toFixed(1) + '" stroke="#c02a8a" stroke-width="2"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.6" fill="#5a1a5a"/>';
    }
    return svg('0 0 120 120', '<defs><radialGradient id="lg" cx="50%" cy="100%" r="100%"><stop offset="0" stop-color="#e98bd0"/><stop offset=".35" stop-color="#d8d8de"/><stop offset="1" stop-color="#ffffff"/></radialGradient></defs>' + s + specks + stamens);
  }
  var HEART = svg('0 0 40 40', '<path d="M20 36 C6 26 2 18 6 11 C10 4 18 6 20 12 C22 6 30 4 34 11 C38 18 34 26 20 36Z" fill="#8c1c3c" stroke="#f3c1d0" stroke-width="2"/>' +
    petals(4, 20, 20, 4, 6, 5, '#141024', '#141024', 45) + '<circle cx="18" cy="17" r="1" fill="#ff9bd3"/><circle cx="23" cy="22" r="1" fill="#ff9bd3"/>');

  // The lace doily: a scalloped edge and rings of punched holes, cut with a mask.
  function doily() {
    var R = 200, holes = '', scal = '';
    for (var i = 0; i < 40; i++) {
      var a = i / 40 * Math.PI * 2;
      scal += '<circle cx="' + (200 + R * .93 * Math.cos(a)).toFixed(1) + '" cy="' + (200 + R * .93 * Math.sin(a)).toFixed(1) + '" r="15" fill="#fff"/>';
      holes += '<circle cx="' + (200 + 172 * Math.cos(a)).toFixed(1) + '" cy="' + (200 + 172 * Math.sin(a)).toFixed(1) + '" r="4.5" fill="#000"/>';
    }
    for (i = 0; i < 24; i++) {
      var b = (i + .5) / 24 * 360;
      holes += '<ellipse cx="200" cy="' + (200 - 150) + '" rx="5" ry="11" fill="#000" transform="rotate(' + b + ' 200 200)"/>';
      holes += '<circle cx="200" cy="' + (200 - 132) + '" r="3" fill="#000" transform="rotate(' + (b + 7.5) + ' 200 200)"/>';
    }
    return svg('0 0 400 400',
      '<defs><mask id="dm"><rect width="400" height="400" fill="#000"/><circle cx="200" cy="200" r="' + (R * .93) + '" fill="#fff"/>' + scal + holes +
      '<circle cx="200" cy="200" r="118" fill="#000"/></mask>' +
      '<radialGradient id="dg" cx="45%" cy="40%"><stop offset="0" stop-color="#ffffff"/><stop offset=".8" stop-color="#e4e4ec"/><stop offset="1" stop-color="#b8b9c6"/></radialGradient></defs>' +
      '<rect width="400" height="400" fill="url(#dg)" mask="url(#dm)"/>' +
      '<circle cx="200" cy="200" r="122" fill="none" stroke="#7ff6ff" stroke-width="6"/>' +
      '<circle cx="200" cy="200" r="130" fill="none" stroke="#1230ff" stroke-width="5"/>', 'doily');
  }

  // The photo treatment, as an SVG filter: saturate hard, posterize, push contrast.
  // "#halo" also traces bright edges, like an old "find edges" filter.
  var FILTERS = svg('0 0 0 0',
    '<filter id="offering" color-interpolation-filters="sRGB">' +
      '<feColorMatrix type="saturate" values="2.4"/>' +
      '<feComponentTransfer><feFuncR type="discrete" tableValues="0 .2 .45 .7 .9 1"/><feFuncG type="discrete" tableValues="0 .2 .45 .7 .9 1"/><feFuncB type="discrete" tableValues="0 .25 .5 .75 1 1"/></feComponentTransfer>' +
      '<feComponentTransfer><feFuncR type="linear" slope="1.25" intercept="-.08"/><feFuncG type="linear" slope="1.25" intercept="-.08"/><feFuncB type="linear" slope="1.25" intercept="-.05"/></feComponentTransfer>' +
    '</filter>' +
    '<filter id="halo" color-interpolation-filters="sRGB">' +
      '<feColorMatrix in="SourceGraphic" type="saturate" values="2.6" result="sat"/>' +
      '<feComponentTransfer in="sat" result="post"><feFuncR type="discrete" tableValues="0 .3 .6 .85 1"/><feFuncG type="discrete" tableValues="0 .3 .6 .85 1"/><feFuncB type="discrete" tableValues=".1 .4 .7 1 1"/></feComponentTransfer>' +
      '<feConvolveMatrix in="SourceGraphic" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="edge"/>' +
      '<feColorMatrix in="edge" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  3 3 3 0 0" result="lines"/>' +
      '<feMerge><feMergeNode in="post"/><feMergeNode in="lines"/></feMerge>' +
    '</filter>', 'h-defs');

  // ---------------------------------------------------------------------------
  var built = false, spinTimer;
  var WORK_OBJECTS = [['chair', '#6a4fd8'], ['rose', '#29d3ff'], ['mug', '#c02aff'], ['teacup', '#9dff3d']];

  function loadFonts() {
    if (document.getElementById('h-fonts')) return;
    var l = document.createElement('link');
    l.id = 'h-fonts'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&display=swap';
    document.head.appendChild(l);
  }

  // Some cutouts are chunky pixel art instead of 3D renders: one letter per pixel.
  var PIXEL = {
    chair: { pal: { o: '#2a1206', y: '#ffd27a', w: '#e0822b', d: '#8a4a14' }, rows: [
      '.....oooooooooooo.....',
      '.....oyyyyyyyyyyo.....',
      '.....owwwwwwwwwwo.....',
      '.....oddddddddddo.....',
      '.....oooooooooooo.....',
      '......owo....owo......',
      '......owo....owo......',
      '.....oooooooooooo.....',
      '.....oyyyyyyyyyyo.....',
      '.....oddddddddddo.....',
      '.....oooooooooooo.....',
      '......owo....owo......',
      '......owo....owo......',
      '...oooooooooooooooo...',
      '..oyyyyyyyyyyyyyyyyo..',
      '.owwwwwwwwwwwwwwwwwwo.',
      '.oddddddddddddddddddo.',
      '.oooooooooooooooooooo.',
      '..owo.owo....owo.owo..',
      '..owo.owo....owo.owo..',
      '..owo.ooo....ooo.owo..',
      '..owo............owo..',
      '..owo............owo..',
      '..ooo............ooo..'] },
    rose: { pal: { o: '#3a0010', r: '#ff1f3d', R: '#b0002a', p: '#ff9fb0', k: '#06380c', g: '#2ee048', G: '#0f8a24' }, rows: [
      '........oooooo........',
      '......oorrrppoo.......',
      '.....orrRRrrpppo......',
      '....orRRrrRRrrppo.....',
      '...orRrrooorrRrppo....',
      '...orRroRRrorRrrpo....',
      '...orRrorrRorRrrro....',
      '...orRRroooRRrrRro....',
      '....orRRRRRRrrRro.....',
      '.....orrRRRRRRro......',
      '......oorrrrrroo......',
      '........kGggGk........',
      '..........kgk.........',
      '..........kgk.........',
      '...kkk....kgk.........',
      '..kgggk...kgk...kkk...',
      '..kgGggkk.kgk..kgggk..',
      '...kkGGggkkgkkgggGGk..',
      '.....kkkkkkgkkkkkk....',
      '..........kgk.........',
      '..........kgk.........',
      '..........kgk.........',
      '..........kgk.........',
      '..........kkk.........'] }
  };
  function pixelArt(ctx, w, h, art, bg) {
    var cell = 5, rows = art.rows, ox = Math.round((w - rows[0].length * cell) / 2), oy = Math.round((h - rows.length * cell) / 2);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    rows.forEach(function (row, y) {
      for (var x = 0; x < row.length; x++) {
        var c = art.pal[row[x]]; if (!c) continue;
        ctx.fillStyle = 'rgba(10,0,60,.35)'; ctx.fillRect(ox + x * cell + 4, oy + y * cell + 5, cell, cell);
      }
    });
    rows.forEach(function (row, y) {
      for (var x = 0; x < row.length; x++) {
        var c = art.pal[row[x]]; if (!c) continue;
        ctx.fillStyle = c; ctx.fillRect(ox + x * cell, oy + y * cell, cell, cell);
      }
    });
  }

  function snapshot(name, bg) {
    var c = document.createElement('canvas'); c.width = 180; c.height = 240;
    if (PIXEL[name]) { pixelArt(c.getContext('2d'), 180, 240, PIXEL[name], bg); return c.toDataURL(); }
    render3d(c.getContext('2d'), 180, 240, OBJECTS[name](), .6, -.38, bg, .5);
    return c.toDataURL();
  }

  function build() {
    if (built) return;
    built = true;
    document.body.insertAdjacentHTML('afterbegin', FILTERS);

    // Fixed ground: painted electric blue.
    var set = el('div'); set.id = 'hausu'; set.setAttribute('aria-hidden', 'true');
    set.appendChild(el('div', 'h-ground'));
    document.body.insertBefore(set, document.body.firstChild);

    var doc = document.querySelector('.doc');
    if (!doc) return;

    // The shrine above the content: rays, a ring of lilac flowers, the doily, and the turning teacup.
    var shrine = el('div', 'h-shrine'); shrine.setAttribute('aria-hidden', 'true');
    shrine.appendChild(el('div', 'h-rays'));
    var ring = el('div', 'h-ring');
    for (var i = 0; i < 14; i++) {
      var f = el('div', 'h-lilac', LILAC);
      f.style.setProperty('--a', (i / 14 * 360) + 'deg');
      f.style.setProperty('--s', (.75 + (i % 3) * .2).toFixed(2));
      ring.appendChild(f);
    }
    shrine.appendChild(ring);
    var halo = el('div', 'h-halo', doily());
    var stars = el('div', 'h-stars');
    var cup = document.createElement('canvas'); cup.width = cup.height = 220; cup.className = 'h-relic';
    stars.appendChild(cup); halo.insertBefore(stars, halo.firstChild);
    shrine.appendChild(halo);
    var hearts = el('div', 'h-hearts');
    for (i = 0; i < 4; i++) hearts.appendChild(el('span', '', HEART));
    shrine.appendChild(hearts);
    doc.parentNode.insertBefore(shrine, doc);

    // The content becomes a hot-pink print card: wrap it in a cream arched niche, add corner blossoms.
    if (!doc.querySelector('.niche')) {
      var niche = el('div', 'niche');
      while (doc.firstChild) niche.appendChild(doc.firstChild);
      doc.appendChild(niche);
      ['tl', 'tr', 'bl', 'br'].forEach(function (k, i) { doc.appendChild(el('span', 'h-corner ' + k, lotusPic(1031 + i * 7717))); });
      // the scattered cards live in their own layer just under the panel
      var deck = el('div', 'h-deck'); deck.setAttribute('aria-hidden', 'true');
      [[-16, -105, 30], [-6, -92, 290], [8, 100, 10], [3, 112, 300], [-20, -118, 470]].forEach(function (c, i) {
        var card = el('span', 'h-card', risoCard(2207 + i * 4111));
        card.style.setProperty('--r', c[0] + 'deg'); card.style.setProperty('--x', c[1] + 'px'); card.style.setProperty('--y', c[2] + 'px');
        card.dataset.side = c[1] < 0 ? 'l' : 'r'; deck.appendChild(card);
      });
      document.body.appendChild(deck);
      var placeDeck = function () { var r = doc.getBoundingClientRect(); deck.style.left = (r.left + scrollX) + 'px'; deck.style.top = (r.top + scrollY) + 'px'; deck.style.width = r.width + 'px'; deck.style.height = r.height + 'px'; };
      placeDeck(); addEventListener('resize', placeDeck); setTimeout(placeDeck, 600);
    }
    // Each project gets an oval window: their own photo if there is one, otherwise a rendered everyday object.
    doc.querySelectorAll('h2').forEach(function (h2) {
      if (!/work/i.test(h2.textContent)) return;
      var ul = h2.nextElementSibling;
      if (!ul || ul.tagName !== 'UL') return;
      ul.classList.add('cards');
      ul.querySelectorAll('li').forEach(function (li, k) {
        if (li.querySelector('.window')) return;
        var win = el('span', 'window'); win.setAttribute('aria-hidden', 'true');
        if (!li.querySelector('img')) {
          var o = WORK_OBJECTS[k % WORK_OBJECTS.length];
          var img = new Image(); img.alt = ''; img.src = snapshot(o[0], o[1]);
          win.appendChild(img);
        } else {
          win.appendChild(li.querySelector('img'));
        }
        li.insertBefore(win, li.firstChild);
      });
    });

    // The panel as a crammed info-poster: a "processed on" stamp, sentences in loud colours,
    // "pic." numbers on the round cutouts, glowing hearts, and lines joining it all up.
    var niche = doc.querySelector('.niche');
    if (niche && !niche.querySelector('.paper-sheet')) { var sheet = el('span', 'paper-sheet'); sheet.setAttribute('aria-hidden', 'true'); niche.insertBefore(sheet, niche.firstChild); }
    var nh = niche && niche.querySelector('h1'); if (nh) nh.setAttribute('data-text', nh.textContent.trim());
    if (niche && !niche.querySelector('.p-stamp')) {
      var d = new Date(document.lastModified || Date.now());
      niche.insertBefore(el('div', 'p-stamp', 'PROCESSED ON<br>' + (d.getMonth() + 1) + '/' + d.getDate() + '/' + d.getFullYear()), niche.firstChild);
      var COLORS = ['p-blue', 'p-red', 'p-green', 'p-magenta', 'p-black'];
      var ci = 0;
      niche.querySelectorAll(':scope > p').forEach(function (p, pi) {
        if (pi === 0) { p.classList.add('p-contact'); return; }
        p.childNodes.forEach(function (n) {
          if (n.nodeType !== 3 || !n.nodeValue.trim()) return;
          var frag = document.createDocumentFragment();
          n.nodeValue.split(/(?<=[.!?:])\s+/).forEach(function (sent, k) {
            if (k) frag.appendChild(document.createTextNode(' '));
            var sp = el('span', COLORS[ci++ % COLORS.length]); sp.textContent = sent; frag.appendChild(sp);
          });
          n.parentNode.replaceChild(frag, n);
        });
      });
      niche.querySelectorAll('h2').forEach(function (h2) { h2.setAttribute('data-eq', /work/i.test(h2.textContent) ? '= SEE BELOW' : '= READ BELOW'); });
      var PICS = [811, 682, 286, 514, 796, 1243];
      niche.querySelectorAll('ul.cards li').forEach(function (li, k) {
        var w = li.querySelector('.window');
        if (w) w.appendChild(el('span', 'pic', 'pic. ' + PICS[k % PICS.length]));
      });
      var cards = niche.querySelector('ul.cards');
      if (cards) {
        var lines = document.createElementNS(NS, 'svg'); lines.setAttribute('class', 'p-lines'); lines.setAttribute('aria-hidden', 'true');
        cards.insertBefore(lines, cards.firstChild);
        var hearts = [];
        var drawLines = function () {
          var box = cards.getBoundingClientRect(), wins = cards.querySelectorAll('.window');
          if (!box.width) return;
          lines.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
          var pts = [], out = '';
          wins.forEach(function (w) { var r = w.getBoundingClientRect(); pts.push([r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]); });
          hearts.forEach(function (h) { h.remove(); }); hearts = [];
          for (var k = 0; k + 1 < pts.length; k++) {
            var a = pts[k], b = pts[k + 1];
            if (Math.abs(a[1] - b[1]) > 160) continue;   // wrapped onto a new row: no line
            out += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" class="c' + (k % 4) + '"/>';
            var h = el('span', 'p-heart'); h.setAttribute('aria-hidden', 'true');
            h.style.left = (a[0] + b[0]) / 2 + 'px'; h.style.top = (a[1] + b[1]) / 2 + 'px';
            cards.appendChild(h); hearts.push(h);
          }
          lines.innerHTML = out;
        };
        drawLines();
        window.addEventListener('resize', drawLines);
        if (document.fonts) document.fonts.ready.then(drawLines);
        setTimeout(drawLines, 600);
      }
    }

    // Paper lilies along the bottom of the page.
    var lilies = el('div', 'h-lilies'); lilies.setAttribute('aria-hidden', 'true');
    for (i = 0; i < 7; i++) lilies.appendChild(el('span', '', lily(i * 17)));
    document.body.appendChild(lilies);

    // The two controls.
    var btns = el('div', 'h-btns');
    var back = el('button', 'h-btn'); back.type = 'button'; back.textContent = '← back';
    back.addEventListener('click', function () { flip(false); });
    var press = el('button', 'h-btn danger'); press.type = 'button'; press.textContent = 'do not press';
    press.addEventListener('click', function () {
      press.disabled = true;
      doc.classList.add('falling');
      if (window.letGo) window.letGo();
    });
    btns.appendChild(back); btns.appendChild(press);
    document.body.appendChild(btns);

    // Click the blue to leave a paper offering.
    document.addEventListener('click', function (e) {
      if (!html.classList.contains('creative')) return;
      if (e.target.closest('.doc, a, button, .h-btns, .foot')) return;
      var s = el('span', 'h-offering', pick([lotusPic((Math.random() * 99999) | 0), lotusPic((Math.random() * 99999) | 0), HEART]));
      s.style.left = (e.clientX + scrollX) + 'px'; s.style.top = (e.clientY + scrollY) + 'px';
      s.style.setProperty('--rot', (Math.random() * 60 - 30) + 'deg');
      document.body.appendChild(s);
      var all = document.querySelectorAll('.h-offering');
      if (all.length > 40) all[0].remove();
    });

    window.__relic = cup;
  }

  function startShow() {
    stopShow();
    var cup = window.__relic; if (!cup) return;
    var ctx = cup.getContext('2d'), meshes = OBJECTS.teacup(), a = .5;
    function frame() { render3d(ctx, 220, 220, meshes, a, -.42, null, .44); a += .035; }
    frame();
    if (!still) spinTimer = setInterval(frame, 50);
  }
  function stopShow() { clearInterval(spinTimer); }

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

  // Switching sides: a blocky dissolve.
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
    var t0 = performance.now(), n = 0;
    (function step(now) {
      var target = Math.min(cells.length, Math.floor((now - t0) / ms * cells.length));
      for (; n < target; n++) {
        var c = cells[n], x = c % w, y = (c / w) | 0;
        if (cover) ctx.fillRect(x, y, 1, 1); else ctx.clearRect(x, y, 1, 1);
      }
      if (n < cells.length) requestAnimationFrame(step); else { if (!cover) cv.remove(); if (done) done(); }
    })(t0);
  }
  function flip(on) {
    if (busy) return;
    if (still) { apply(on); return; }
    busy = true;
    if (on) loadFonts();
    // Going in: the spinning Om loading screen (om.js).
    if (on && window.omLoader) {
      try { sessionStorage.setItem('kaiya-om', '1'); } catch (e) {}
      window.omLoader(2600, function () { apply(true); }, function () { busy = false; });
      return;
    }
    var color = on ? '#2338ff' : '#ffffff';
    dissolve(true, color, 550, function () {
      setTimeout(function () {
        apply(on);
        dissolve(false, color, 650, function () { busy = false; });
      }, 250);
    });
  }

  // Way in #1: the cat in the footer.
  document.querySelectorAll('.egg').forEach(function (b) {
    b.addEventListener('click', function (e) { e.stopPropagation(); flip(!html.classList.contains('creative')); });
  });
  // Coming back to a page while already on the creative side.
  if (html.classList.contains('creative')) {
    apply(true);
    // The first page of a visit on the creative side also gets the loading screen.
    var seen = false;
    try { seen = sessionStorage.getItem('kaiya-om') === '1'; sessionStorage.setItem('kaiya-om', '1'); } catch (e) {}
    if (!seen && !still && window.omLoader) window.omLoader(2200);
  }

  // If the switch needed a reload (the words had already fallen), finish the dissolve here.
  var wipe = null;
  try { wipe = sessionStorage.getItem('kaiya-wipe'); sessionStorage.removeItem('kaiya-wipe'); } catch (e) {}
  if (wipe && !still) {
    busy = true;
    if (wipe === 'in' && window.omLoader) window.omLoader(2200, null, function () { busy = false; }, true);
    else dissolve(false, wipe === 'in' ? '#2338ff' : '#ffffff', 650, function () { busy = false; });
  }

  // Way in #2: stay a while. After 5 minutes on the professional side (counted across pages, and only
  // while the tab is actually showing), a note types itself out and then the site lets you in.
  // Once per visit; switching sides by hand counts too, so it never ambushes someone who already knows.
  var AUTO_MS = window.KAIYA_AUTO_MS || 5 * 60 * 1000;
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  if (html.classList.contains('creative')) ss('kaiya-auto', 'done');
  document.querySelectorAll('.egg').forEach(function (b) { b.addEventListener('click', function () { ss('kaiya-auto', 'done'); }); });
  var autoTimer = setInterval(function () {
    if (ss('kaiya-auto') === 'done') { clearInterval(autoTimer); return; }
    if (html.classList.contains('creative') || document.visibilityState !== 'visible' || busy) return;
    var t = (+ss('kaiya-auto-ms') || 0) + 1000; ss('kaiya-auto-ms', String(t));
    if (t >= AUTO_MS) { clearInterval(autoTimer); ss('kaiya-auto', 'done'); autoReveal(); }
  }, 1000);
  function autoReveal() {
    var LINES = ["since you've been acquainted with me for some time now,", "i'd love to show you some personality."];
    var box = el('div', 'auto-note'); box.setAttribute('role', 'status');
    var p = el('p', 'auto-text'), stay = el('button', 'auto-stay', 'or stay here');
    box.appendChild(p); box.appendChild(stay); document.body.appendChild(box);
    var cancelled = false;
    stay.addEventListener('click', function () { cancelled = true; box.classList.remove('on'); setTimeout(function () { box.remove(); }, 400); });
    requestAnimationFrame(function () { box.classList.add('on'); });
    var full = LINES.join('\n'), i = still ? full.length : 0;
    function go() { if (!cancelled) { flip(true); setTimeout(function () { box.remove(); }, 1500); } }
    (function type() {
      if (cancelled) return;
      p.textContent = full.slice(0, i);
      if (i < full.length) { var ch = full[i++]; setTimeout(type, ch === ',' || ch === '\n' ? 420 : 45 + Math.random() * 40); }
      else { box.classList.add('done'); setTimeout(go, 2400); }
    })();
  }
})();

// Creative side only: a trail of soap bubbles drifting lazily off the cursor, drawn to look like
// real ones caught in sunlight: a faint lilac tint, thin rainbow rims, and bright bokeh glints.
// Mouse/trackpad only; off for reduced motion.
(function () {
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var html = document.documentElement, layer = null, bubbles = [], last = null, raf = null, MAX = 34, sprites = null;

  // A few bubble pictures, drawn once on canvas and reused.
  function drawSprite(seed) {
    // A real soap bubble is almost all clear: the colour is thin-film interference that pools toward the
    // rim, a bright Fresnel edge, and soft reflections of a window (big curved one top-left, small dim one
    // bottom-right). Everything is soft gradients; nothing is outlined.
    var N = 256, c = document.createElement('canvas'); c.width = c.height = N;
    var g = c.getContext('2d'), R = N * .47, cx = N / 2, cy = N / 2;
    var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    function layer(fn) { var l = document.createElement('canvas'); l.width = l.height = N; fn(l.getContext('2d')); return l; }
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
    // faint body haze
    var body = g.createRadialGradient(cx, cy, 0, cx, cy, R);
    body.addColorStop(0, 'rgba(255,255,255,.015)'); body.addColorStop(.75, 'rgba(235,240,255,.05)'); body.addColorStop(1, 'rgba(255,255,255,.14)');
    g.fillStyle = body; g.fillRect(0, 0, N, N);
    // thin-film colour: a smooth rainbow swirl, masked so it lives mostly near the rim
    var film = layer(function (f) {
      var off = rnd() * 6.28, hues = ['255,60,190', '255,210,80', '80,255,150', '60,200,255', '150,90,255', '255,90,200', '255,230,120', '90,255,200', '255,60,190'];
      var cg = f.createConicGradient ? f.createConicGradient(off, cx + (rnd() - .5) * R * .3, cy + (rnd() - .5) * R * .3) : null;
      if (cg) { hues.forEach(function (h, i) { cg.addColorStop(i / (hues.length - 1), 'rgba(' + h + ',1)'); }); f.fillStyle = cg; }
      else f.fillStyle = 'rgba(200,120,255,1)';
      f.fillRect(0, 0, N, N);
      // swirls: soft blobs of a second colour drifting through the film
      for (var k = 0; k < 4; k++) {
        var ang = rnd() * 6.28, d = R * (.55 + rnd() * .35), x = cx + Math.cos(ang) * d, y = cy + Math.sin(ang) * d, s = R * (.25 + rnd() * .3);
        var sw = f.createRadialGradient(x, y, 0, x, y, s);
        sw.addColorStop(0, 'rgba(' + hues[(rnd() * 8) | 0] + ',.9)'); sw.addColorStop(1, 'rgba(0,0,0,0)');
        f.fillStyle = sw; f.fillRect(0, 0, N, N);
      }
      f.globalCompositeOperation = 'destination-in';
      var m = f.createRadialGradient(cx, cy, 0, cx, cy, R);
      m.addColorStop(0, 'rgba(0,0,0,.02)'); m.addColorStop(.55, 'rgba(0,0,0,.06)'); m.addColorStop(.8, 'rgba(0,0,0,.22)');
      m.addColorStop(.93, 'rgba(0,0,0,.5)'); m.addColorStop(.985, 'rgba(0,0,0,.62)'); m.addColorStop(1, 'rgba(0,0,0,.2)');
      f.fillStyle = m; f.fillRect(0, 0, N, N);
    });
    g.drawImage(film, 0, 0);
    // Fresnel edge: a soft bright line just inside the rim, strongest top and bottom
    var edge = g.createRadialGradient(cx, cy, R * .9, cx, cy, R);
    edge.addColorStop(0, 'rgba(255,255,255,0)'); edge.addColorStop(.75, 'rgba(255,255,255,.22)'); edge.addColorStop(.95, 'rgba(255,255,255,.5)'); edge.addColorStop(1, 'rgba(255,255,255,.1)');
    g.fillStyle = edge; g.fillRect(0, 0, N, N);
    // window reflection, top-left: a curved soft pane following the sphere
    g.save();
    g.translate(cx - R * .38, cy - R * .42); g.rotate(-.7);
    var w = g.createLinearGradient(0, -R * .2, 0, R * .2);
    w.addColorStop(0, 'rgba(255,255,255,0)'); w.addColorStop(.35, 'rgba(255,255,255,.75)'); w.addColorStop(.65, 'rgba(255,255,255,.55)'); w.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = w; g.beginPath(); g.ellipse(0, 0, R * .32, R * .13, 0, 0, 7); g.fill();
    g.restore();
    // a crisp sun glint inside the window
    var sx = cx - R * .45, sy = cy - R * .5, sg = g.createRadialGradient(sx, sy, 0, sx, sy, R * .12);
    sg.addColorStop(0, 'rgba(255,255,255,1)'); sg.addColorStop(.25, 'rgba(255,255,250,.85)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sg; g.fillRect(0, 0, N, N);
    // the dim second reflection, bottom-right
    g.save(); g.translate(cx + R * .5, cy + R * .52); g.rotate(-.7);
    var w2 = g.createRadialGradient(0, 0, 0, 0, 0, R * .18);
    w2.addColorStop(0, 'rgba(255,255,255,.45)'); w2.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = w2; g.beginPath(); g.ellipse(0, 0, R * .2, R * .08, 0, 0, 7); g.fill();
    g.restore();
    g.restore();
    return c.toDataURL();
  }
  function ensureLayer() {
    if (!sprites) { sprites = []; for (var s = 1; s <= 8; s++) sprites.push(drawSprite(s * 7919)); }
    if (!layer) { layer = document.createElement('div'); layer.className = 'bubble-layer'; layer.setAttribute('aria-hidden', 'true'); document.body.appendChild(layer); }
  }
  function spawn(x, y, vx, vy) {
    ensureLayer();
    if (bubbles.length >= MAX) { var old = bubbles.shift(); old.el.remove(); }
    var size = 16 + Math.random() * Math.random() * 56;
    var el = document.createElement('span'); el.className = 'bubble';
    el.style.width = el.style.height = size + 'px';
    el.style.backgroundImage = 'url(' + sprites[(Math.random() * sprites.length) | 0] + ')';
    layer.appendChild(el);
    bubbles.push({ el: el, x: x, y: y, vx: vx * .03 + (Math.random() - .5) * .3, vy: vy * .03 - .04 - Math.random() * .12,
      size: size, age: 0, life: 300 + Math.random() * 260, ph: Math.random() * 6.28, wob: .15 + Math.random() * .3, rot: (Math.random() - .5) * .3 });
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    raf = null;
    for (var i = bubbles.length - 1; i >= 0; i--) {
      var b = bubbles[i]; b.age++;
      b.vx *= .985; b.vy = Math.max(-.35, b.vy * .99 - .0015);
      b.x += b.vx + Math.sin(b.age * .018 + b.ph) * b.wob; b.y += b.vy + Math.cos(b.age * .013 + b.ph) * .08;
      var t = b.age / b.life, s = .7 + Math.min(1, t * 3) * .3, sq = 1 + Math.sin(b.age * .035 + b.ph) * .04;
      var pop = t > .95 ? 1 + (t - .95) * 5 : 1, op = t > .95 ? Math.max(0, 1 - (t - .95) * 20) : Math.min(1, t * 10);
      b.el.style.transform = 'translate(' + (b.x - b.size / 2) + 'px,' + (b.y - b.size / 2) + 'px) rotate(' + (b.age * b.rot) + 'deg) scale(' + (s * pop * sq) + ',' + (s * pop / sq) + ')';
      b.el.style.opacity = op;
      if (t >= 1) { b.el.remove(); bubbles.splice(i, 1); }
    }
    if (bubbles.length) raf = requestAnimationFrame(tick);
  }
  document.addEventListener('pointermove', function (e) {
    if (!html.classList.contains('creative') || e.pointerType !== 'mouse') { last = null; return; }
    if (!last) { last = { x: e.clientX, y: e.clientY, d: 0 }; return; }
    var dx = e.clientX - last.x, dy = e.clientY - last.y;
    last.d += Math.hypot(dx, dy); last.x = e.clientX; last.y = e.clientY;
    while (last.d > 30) { last.d -= 30; spawn(e.clientX + (Math.random() - .5) * 16, e.clientY + (Math.random() - .5) * 16, dx, dy); }
  }, { passive: true });
})();
