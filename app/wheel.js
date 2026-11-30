/* Enneagram Profil — enneagram çarkı (SVG, düz baskı dili). Kod lisansı: MIT.
 * Uyum sözleşmesi (stil/stil-prompt.md): tek kâğıt, dört ton (mürekkep, kırmızı, orta gri, kâğıt),
 * iki çizgi kalınlığı (1.5 kılcal / 3 kalın), düz dolgulu halka dilimleri, sayı ait olduğu dilimin içinde.
 * Yapı (içten dışa): göbek (tip numarası) · klasik enneagram figürü + numaralı düğümler ·
 * merkez yayları ve adları · puan halkası (dolu = değer, gri = kalan) · tip adları.
 * API: ENNEA_WHEEL.render(opts) -> SVG metni; ENNEA_WHEEL.animate(svgEl, opts) */
(function () {
  'use strict';
  var TYPES = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  var HEX = [1, 4, 2, 8, 5, 7], TRI = [3, 6, 9];
  var CENTERS = [
    { name: 'BEDEN', types: [8, 9, 1], mid: 9 },
    { name: 'KALP', types: [2, 3, 4], mid: 3 },
    { name: 'ZİHİN', types: [5, 6, 7], mid: 6 }
  ];
  var W = 1160, H = 1000, CX = 580, CY = 500;
  var R_FIG = 172, R_NODE = 25, R_HUB = 64;
  var R_BAND0 = 209, R_BAND1 = 213, R_TXT_TOP = 219, R_TXT_BOT = 240;
  var R0 = 252, LEN = 168, R1 = R0 + LEN, R_NAME = R1 + 30;
  var GAP = 1.6; // derece, dilim aralığı

  function rad(d) { return d * Math.PI / 180; }
  function ang(t) { return -90 + (t % 9) * 40; } // ekran açısı: 9 üstte, saat yönünde
  function P(r, d) { var a = rad(d); return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; }
  function f(n) { return Math.round(n * 10) / 10; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function sector(r0, r1, d0, d1) {
    var a = P(r1, d0), b = P(r1, d1), c = P(r0, d1), e = P(r0, d0), large = d1 - d0 > 180 ? 1 : 0;
    return 'M' + f(a[0]) + ' ' + f(a[1]) + 'A' + r1 + ' ' + r1 + ' 0 ' + large + ' 1 ' + f(b[0]) + ' ' + f(b[1]) +
      'L' + f(c[0]) + ' ' + f(c[1]) + 'A' + r0 + ' ' + r0 + ' 0 ' + large + ' 0 ' + f(e[0]) + ' ' + f(e[1]) + 'Z';
  }
  function arc(r, d0, d1, ccw) {
    var a = P(r, ccw ? d1 : d0), b = P(r, ccw ? d0 : d1);
    return 'M' + f(a[0]) + ' ' + f(a[1]) + 'A' + r + ' ' + r + ' 0 0 ' + (ccw ? 0 : 1) + ' ' + f(b[0]) + ' ' + f(b[1]);
  }

  function render(o) {
    o = o || {};
    var id = o.id || 'w' + Math.random().toString(36).slice(2, 7);
    var mode = o.mode || 'intro', bars = mode !== 'intro';
    var vals = {}, maxV = 0;
    TYPES.forEach(function (t) { var v = o.scores ? o.scores[t] || 0 : o.dots ? o.dots[t] || 0 : 0; vals[t] = v; maxV = Math.max(maxV, v); });
    var focal = o.primary || null;
    if (mode === 'team' && maxV) { var top = TYPES.filter(function (t) { return vals[t] === maxV; }); focal = top.length === 1 ? top[0] : null; }
    function frac(t) { return mode === 'report' ? vals[t] / 100 : maxV ? vals[t] / maxV : 0; }

    var vb = bars ? '0 0 ' + W + ' ' + H : (CX - 420) + ' ' + (CY - 360) + ' 840 720';
    var s = '<svg class="wheel" id="' + id + '" viewBox="' + vb + '" role="img" aria-label="' + esc(o.label || 'Enneagram çarkı') + '">';
    s += '<defs>' + CENTERS.map(function (c, i) {
      var m = ang(c.mid), bottom = Math.sin(rad(m)) > 0.2;
      return '<path id="' + id + '-c' + i + '" d="' + arc(bottom ? R_TXT_BOT : R_TXT_TOP, m - 56, m + 56, bottom) + '"/>';
    }).join('') + '</defs>';

    // Puan halkası: gri iz (kalan) + dolu değer + kâğıt renkli ölçek halkaları
    if (bars) {
      s += '<g class="w-ring">';
      TYPES.forEach(function (t) {
        var d0 = ang(t) - 20 + GAP, d1 = ang(t) + 20 - GAP;
        s += '<path class="w-track" d="' + sector(R0, R1, d0, d1) + '"/>';
      });
      TYPES.forEach(function (t) {
        var d0 = ang(t) - 20 + GAP, d1 = ang(t) + 20 - GAP, v = frac(t);
        s += '<path class="w-val' + (t === focal ? ' f' : '') + '" data-t="' + t + '" data-v="' + v + '" data-d0="' + d0 + '" data-d1="' + d1 + '" d="' + sector(R0, R0 + Math.max(0.5, LEN * v), d0, d1) + '"/>';
      });
      [0.25, 0.5, 0.75].forEach(function (k) { s += '<circle class="w-scale" cx="' + CX + '" cy="' + CY + '" r="' + (R0 + LEN * k) + '"/>'; });
      s += '</g>';
    } else {
      s += '<g class="w-ring">' + TYPES.map(function (t) {
        return '<path class="w-track" d="' + sector(R0, R0 + 46, ang(t) - 20 + GAP, ang(t) + 20 - GAP) + '"/>';
      }).join('') + '</g>';
    }

    // Merkez yayları ve adları
    s += '<g class="w-centers">' + CENTERS.map(function (c, i) {
      var m = ang(c.mid);
      return '<path class="w-band" d="' + sector(R_BAND0, R_BAND1, m - 58, m + 58) + '"/>' +
        '<text class="w-ctext"><textPath href="#' + id + '-c' + i + '" startOffset="50%" text-anchor="middle">' + c.name + ' · ' + c.types.join(' ') + '</textPath></text>';
    }).join('') + '</g>';

    // Klasik figür
    var pts = {}; TYPES.forEach(function (t) { pts[t] = P(R_FIG, ang(t)); });
    function poly(list) { return 'M' + list.map(function (t) { return f(pts[t][0]) + ' ' + f(pts[t][1]); }).join('L') + 'Z'; }
    s += '<g class="w-fig"><circle class="w-hair" cx="' + CX + '" cy="' + CY + '" r="' + R_FIG + '"/>' +
      '<path class="w-hair w-draw" pathLength="1" d="' + poly(TRI) + '"/><path class="w-hair w-draw" pathLength="1" d="' + poly(HEX) + '"/></g>';

    // Numaralı düğümler
    s += '<g class="w-nodes">' + TYPES.map(function (t) {
      var p = pts[t], isF = t === focal;
      return '<g class="w-node' + (isF ? ' f' : '') + '" data-t="' + t + '"><circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + R_NODE + '"/><text x="' + f(p[0]) + '" y="' + f(p[1] + 9) + '">' + t + '</text></g>';
    }).join('') + '</g>';

    // Göbek
    if (o.hub) {
      s += '<g class="w-hub"><circle cx="' + CX + '" cy="' + CY + '" r="' + R_HUB + '"/><text class="w-hub-s" x="' + CX + '" y="' + (CY - 24) + '">' + esc(o.hub[0]) + '</text><text class="w-hub-n" x="' + CX + '" y="' + (CY + 30) + '">' + esc(o.hub[1]) + '</text></g>';
    }

    // Baskı / gelişim okları
    if (mode === 'report' && o.primary && o.lines) {
      s += '<g class="w-arrows">';
      [['growth', '', 'GELİŞİM'], ['stress', '8 6', 'BASKI']].forEach(function (L) {
        var a = pts[o.primary], b = pts[o.lines[L[0]]], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.sqrt(dx * dx + dy * dy), ux = dx / n, uy = dy / n;
        var x0 = a[0] + ux * (R_NODE + 6), y0 = a[1] + uy * (R_NODE + 6), x1 = b[0] - ux * (R_NODE + 8), y1 = b[1] - uy * (R_NODE + 8);
        s += '<line class="w-arrow" x1="' + f(x0) + '" y1="' + f(y0) + '" x2="' + f(x1) + '" y2="' + f(y1) + '"' + (L[1] ? ' stroke-dasharray="' + L[1] + '"' : '') + '/>';
        s += '<path class="w-arrowhead" d="M' + f(x1 - ux * 14 - uy * 8) + ' ' + f(y1 - uy * 14 + ux * 8) + 'L' + f(x1) + ' ' + f(y1) + 'L' + f(x1 - ux * 14 + uy * 8) + ' ' + f(y1 - uy * 14 - ux * 8) + '"/>';
        var mx = x0 + (x1 - x0) * 0.66, my = y0 + (y1 - y0) * 0.66, txt = L[2] + ' → ' + o.lines[L[0]], tw = txt.length * 8.2 + 12;
        s += '<g class="w-alab"><rect x="' + f(mx - tw / 2) + '" y="' + f(my - 11) + '" width="' + f(tw) + '" height="22"/><text x="' + f(mx) + '" y="' + f(my + 5) + '">' + txt + '</text></g>';
      });
      s += '</g>';
    }

    // Tip adları (halkanın hemen dışında) ve değerler (dilimin içinde)
    s += '<g class="w-labels">' + TYPES.map(function (t) {
      var a = ang(t), c = Math.cos(rad(a)), sn = Math.sin(rad(a)), isF = t === focal;
      var rn = bars ? R_NAME : R0 + 46 + 26, p = P(rn, a);
      var anchor = c > 0.35 ? 'start' : c < -0.35 ? 'end' : 'middle', dy = sn > 0.35 ? 16 : sn < -0.35 ? -4 : 6;
      var out = '<text class="w-name' + (isF ? ' f' : '') + '" data-t="' + t + '" x="' + f(p[0]) + '" y="' + f(p[1] + dy) + '" text-anchor="' + anchor + '">' + esc(o.names ? o.names[t] : '') + '</text>';
      if (bars) {
        var v = frac(t), inside = LEN * v >= 58, rv = inside ? R0 + LEN * v - 26 : R0 + LEN * v + 24, q = P(rv, a);
        out += '<text class="w-num' + (inside ? ' in' : '') + (isF ? ' f' : '') + '" data-t="' + t + '" x="' + f(q[0]) + '" y="' + f(q[1] + 9) + '">' + esc(o.value ? o.value(t) : Math.round(vals[t])) + '</text>';
      }
      return out;
    }).join('') + '</g>';
    return s + '</svg>';
  }

  // Açılış: çizgiler çizilir, dilimler iç kenardan değerine bir kez uzar, etiketler sonra gelir.
  function animate(svg, opts) {
    opts = opts || {};
    if (!svg) return;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var vals = svg.querySelectorAll('.w-val');
    if (reduce) return;
    svg.classList.add('w-anim');
    var t0 = performance.now(), D = 900;
    function ease(x) { return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x); }
    function step(now) {
      var done = true;
      Array.prototype.forEach.call(vals, function (p, i) {
        var u = ease(Math.max(0, Math.min(1, (now - t0 - 250 - i * 60) / D)));
        if (u < 1) done = false;
        var v = Number(p.getAttribute('data-v')), d0 = Number(p.getAttribute('data-d0')), d1 = Number(p.getAttribute('data-d1'));
        p.setAttribute('d', sector(R0, R0 + Math.max(0.5, LEN * v * u), d0, d1));
      });
      if (!done) requestAnimationFrame(step); else svg.classList.add('w-done');
    }
    requestAnimationFrame(step);
  }

  // Üzerine gelme: ilgili tip öne çıkar, diğerleri soluklaşır
  function interact(svg, tip, untip) {
    if (!svg) return;
    function on(t, e) {
      svg.classList.add('w-hovering');
      Array.prototype.forEach.call(svg.querySelectorAll('[data-t]'), function (n) { n.classList.toggle('hot', n.getAttribute('data-t') === String(t)); });
      if (tip) tip(t, e.clientX, e.clientY);
    }
    function off() {
      svg.classList.remove('w-hovering');
      Array.prototype.forEach.call(svg.querySelectorAll('.hot'), function (n) { n.classList.remove('hot'); });
      if (untip) untip();
    }
    Array.prototype.forEach.call(svg.querySelectorAll('.w-val, .w-node, .w-name, .w-num'), function (n) {
      var t = n.getAttribute('data-t');
      n.addEventListener('pointermove', function (e) { on(t, e); });
      n.addEventListener('pointerleave', off);
    });
  }

  window.ENNEA_WHEEL = { render: render, animate: animate, interact: interact };
})();
