/* Enneagram Profil Envanteri — arayüz uygulaması. Kod lisansı: MIT.
 * Görsel dil: Kırmızı Omurga — Teknik Editoryal (stil/stil-prompt.md).
 * Ağ isteği yoktur. Veriler yalnız bu tarayıcıda (localStorage) ve kullanıcının indirdiği dosyalarda tutulur. */
(function () {
  'use strict';
  var IT = window.ENNEA_ITEMS, CT = window.ENNEA_CONTENT, E = window.ENNEA_ENGINE;
  var TYPES = E.TYPES, INST = E.INST;
  var FORMAT = 'ennea-profil';
  var K_SESSION = 'ennea.v1.session', K_LAST = 'ennea.v1.last', K_THEME = 'ennea.v1.theme';

  /* ---------- yardımcılar ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var store = {
    get: function (k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* yok */ } }
  };
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }
  function fmtDate(iso) {
    if (!iso) return '';
    var d = new Date(iso); if (isNaN(d)) return '';
    return d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }
  // claude.ai artifact görüntüleyicisinde (telefon dahil) indirme yalnız "downloads" yeteneğiyle olur;
  // yerel dosya olarak açıldığında window.claude yoktur ve normal indirme bağlantısı kullanılır.
  var dlNs = null, inViewer = !!(window.claude && window.claude.use);
  if (inViewer) { try { window.claude.use('downloads').then(function (d) { dlNs = d; }, function () { /* yok */ }); } catch (e) { /* yok */ } }
  function download(name, text, mime) {
    if (inViewer) {
      if (!dlNs) { toast('Bu görünümde dosya indirme kullanılamıyor.'); return; }
      dlNs.save({ filename: name, data: text }).then(function () { toast('Dosya kaydedildi.'); }, function (e) {
        var c = e && e.code;
        if (c === 'declined') return;
        toast(c === 'host_unavailable' ? 'Bu uygulama dosya kaydedemiyor; sayfayı tarayıcıda açın.' : 'Dosya kaydedilemedi.');
      });
      return;
    }
    var blob = new Blob([text], { type: mime || 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function slug(s) { return String(s || 'katilimci').toLocaleLowerCase('tr').replace(/[^a-z0-9çğıöşü]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'katilimci'; }
  function pad(n, k) { return String(n).padStart(k || 2, '0'); }
  function up(s) { return String(s).toLocaleUpperCase('tr'); }
  function cOf(t) { return E.centerOf(t); }
  function tname(t) { return CT.types[t].name; }
  // Merkezler renkle değil dokuyla ayrışır; kırmızı yalnız odak içindir.
  var TEX = { beden: 'var(--ink)', kalp: 'var(--ink)', zihin: 'var(--ink)' };
  function tex(c) { return TEX[c]; }
  function swatch(c, red) {
    return '<svg viewBox="0 0 14 14" aria-hidden="true"><rect x=".75" y=".75" width="12.5" height="12.5" fill="' + (red ? 'var(--red)' : tex(c)) + '" stroke="var(--ink)" stroke-width="1.5"/></svg>';
  }
  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = (s + 0x6d2b79f5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function f1(x) { return Math.round(x * 10) / 10; }

  var ICON = {
    left: '<path d="M15 18l-6-6 6-6"/>', right: '<path d="M9 6l6 6-6 6"/>',
    down: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>', up: '<path d="M12 16V5m-5 5 5-5 5 5M5 20h14"/>',
    print: '<path d="M7 9V4h10v5M7 17H4v-7h16v7h-3"/><path d="M7 14h10v6H7z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', alert: '<path d="M12 8.5v4.5m0 3v.01"/><path d="M12 3 2 20h20z"/>',
    trash: '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', table: '<path d="M4 5h16v14H4zM4 10h16M4 15h16M10 5v14"/>'
  };
  function icon(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + '</svg>'; }
  function statusBadge(kind, text) { return '<span class="badge ' + kind + '">' + icon(kind === 'good' ? 'check' : 'alert') + esc(text) + '</span>'; }
  function stCell(kind, text) { return '<span class="st ' + kind + '">' + icon(kind === 'good' ? 'check' : 'alert') + esc(text) + '</span>'; }
  function confKind(c) { return c === 'net' ? 'good' : c === 'orta' ? 'warn' : 'bad'; }
  function valKind(v) { return v === 'gecerli' ? 'good' : v === 'dikkat' ? 'warn' : 'bad'; }
  var VAL_LABEL = { gecerli: 'Geçerli', dikkat: 'Dikkatle okunmalı', supheli: 'Şüpheli' };
  function tag(t, red) { return '<span class="tag">' + swatch(cOf(t), red) + 'Tip ' + t + '</span>'; }

  /* ---------- ipucu katmanı ---------- */
  var tipEl;
  function bindTips(root) {
    $$('[data-tip]', root).forEach(function (el) {
      el.addEventListener('pointerenter', showTip); el.addEventListener('pointermove', moveTip); el.addEventListener('pointerleave', hideTip);
      el.addEventListener('focus', function (e) { showTip(e); var r = el.getBoundingClientRect(); place(r.left + r.width / 2, r.top); });
      el.addEventListener('blur', hideTip);
    });
  }
  function showTip(e) { tipEl.innerHTML = e.currentTarget.getAttribute('data-tip'); tipEl.classList.add('on'); moveTip(e); }
  function moveTip(e) { if (e.clientX != null) place(e.clientX, e.clientY); }
  function place(x, y) {
    var w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    var left = Math.min(window.innerWidth - w - 8, Math.max(8, x + 14)), top = y - h - 12;
    if (top < 8) top = y + 18;
    tipEl.style.left = left + 'px'; tipEl.style.top = top + 'px';
  }
  function hideTip() { tipEl.classList.remove('on'); }

  /* ---------- çizim ilkelleri ---------- */
  function hexPath(x, y, r) {
    var d = '';
    for (var i = 0; i < 6; i++) { var a = Math.PI / 3 * i; d += (i ? 'L' : 'M') + f1(x + r * Math.cos(a)) + ' ' + f1(y + r * Math.sin(a)); }
    return d + 'Z';
  }
  function blobPath(seed, cx, cy, rx, ry, n) {
    var r = rng(seed), pts = [];
    n = n || 11;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2, k = 0.78 + r() * 0.34;
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    var d = 'M' + f1(pts[0][0]) + ' ' + f1(pts[0][1]);
    for (var j = 0; j < n; j++) {
      var p0 = pts[(j - 1 + n) % n], p1 = pts[j], p2 = pts[(j + 1) % n], p3 = pts[(j + 2) % n];
      d += 'C' + f1(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f1(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + f1(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f1(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f1(p2[0]) + ' ' + f1(p2[1]);
    }
    return d + 'Z';
  }
  function halftoneGlyph(v) {
    // 5x5 nokta matrisi; nokta yarıçapı değeri taşır
    var out = '<svg viewBox="0 0 46 46" aria-hidden="true">';
    for (var i = 0; i < 5; i++) for (var j = 0; j < 5; j++) {
      var rr = 0.7 + v * 0.72 * (0.82 + ((i + j) % 3) * 0.09);
      out += '<circle cx="' + (5 + i * 9) + '" cy="' + (5 + j * 9) + '" r="' + f1(rr) + '" fill="currentColor"/>';
    }
    return out + '</svg>';
  }

  /* ---------- teknik kadran (enneagram figürü) ---------- */
  function pt(t, r, cx, cy) { var a = (-90 + (t % 9) * 40) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
  function figure(o) {
    o = o || {};
    var W = 720, H = 540, cx = 360, cy = 272, R = 170;
    var out = '<svg class="chart figure draw" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label || 'Enneagram kadranı') + '">';
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (R + 30) + '" style="fill:var(--sheet)"/>';
    // kadran çentikleri
    for (var deg = 0; deg < 360; deg += 4) {
      var major = deg % 40 === 0, a = (deg - 90) * Math.PI / 180, r1 = R + (major ? 4 : 9), r2 = R + (major ? 22 : 15);
      out += '<line x1="' + f1(cx + r1 * Math.cos(a)) + '" y1="' + f1(cy + r1 * Math.sin(a)) + '" x2="' + f1(cx + r2 * Math.cos(a)) + '" y2="' + f1(cy + r2 * Math.sin(a)) + '" class="tick" stroke-width="' + (major ? 1.6 : .7) + '"/>';
    }
    [0.33, 0.66].forEach(function (k) { out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R * k + '" fill="none" class="hair" stroke-dasharray="2 4"/>'; });
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" class="tick" stroke-width="1.6"/>';
    out += '<line x1="' + (cx - 8) + '" y1="' + cy + '" x2="' + (cx + 8) + '" y2="' + cy + '" class="tick"/><line x1="' + cx + '" y1="' + (cy - 8) + '" x2="' + cx + '" y2="' + (cy + 8) + '" class="tick"/>';
    var tri = [3, 6, 9].map(function (t) { return pt(t, R, cx, cy).map(f1).join(' '); }).join(' L');
    var hex = [1, 4, 2, 8, 5, 7].map(function (t) { return pt(t, R, cx, cy).map(f1).join(' '); }).join(' L');
    out += '<path d="M' + tri + 'Z" fill="none" class="tick" stroke-width="1"/><path d="M' + hex + 'Z" fill="none" class="tick" stroke-width="1"/>';
    if (o.scores) {
      var P = TYPES.map(function (t) { return pt(t, R * Math.max(0.05, (o.scores[t] || 0) / 100), cx, cy); });
      out += '<path d="M' + P.map(function (p) { return p.map(f1).join(' '); }).join(' L') + 'Z" fill="url(#p-dot)" fill-opacity=".55" style="stroke:var(--ink)" stroke-width="2.2" stroke-linejoin="miter"/>';
      P.forEach(function (p) { out += '<rect x="' + f1(p[0] - 3) + '" y="' + f1(p[1] - 3) + '" width="6" height="6" style="fill:var(--ink)"/>'; });
    }
    if (o.primary && o.lines) {
      var p0 = pt(o.primary, R, cx, cy);
      [['stress', '7 6'], ['growth', '']].forEach(function (L) {
        var p1 = pt(o.lines[L[0]], R, cx, cy), dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.sqrt(dx * dx + dy * dy), ux = dx / len, uy = dy / len;
        var ax = p1[0] - ux * 24, ay = p1[1] - uy * 24;
        out += '<line x1="' + f1(p0[0] + ux * 24) + '" y1="' + f1(p0[1] + uy * 24) + '" x2="' + f1(ax) + '" y2="' + f1(ay) + '" style="stroke:var(--red)" stroke-width="2.6"' + (L[1] ? ' stroke-dasharray="' + L[1] + '"' : '') + '/>';
        out += '<path d="M' + f1(ax - uy * 7 - ux * 12) + ' ' + f1(ay + ux * 7 - uy * 12) + 'L' + f1(ax) + ' ' + f1(ay) + 'L' + f1(ax + uy * 7 - ux * 12) + ' ' + f1(ay - ux * 7 - uy * 12) + '" style="stroke:var(--red)" stroke-width="2.6" fill="none"/>';
      });
    }
    var maxDot = 0; if (o.dots) TYPES.forEach(function (t) { maxDot = Math.max(maxDot, o.dots[t] || 0); });
    TYPES.forEach(function (t, i) {
      var p = pt(t, R, cx, cy), c = cOf(t), isP = o.primary === t;
      var rad = isP ? 22 : 16;
      if (o.dots) rad = 11 + Math.min(16, (o.dots[t] || 0) * 3);
      var focal = isP || (o.dots && maxDot && o.dots[t] === maxDot);
      var fill = focal ? 'var(--red)' : (o.dots && !o.dots[t]) ? 'var(--sheet)' : tex(c);
      var tip = '<b>Tip ' + t + ' · ' + esc(tname(t)) + '</b>' + (o.scores ? '<br>Motivasyon ' + Math.round(o.scores[t]) : '') + (o.dots ? '<br>' + (o.dots[t] || 0) + ' kişi' : '') + '<br>' + CT.centers[c].name;
      // kılavuz çizgi: radyal çıkış, 90 derece dirsek, uç noktası
      if (o.leaders !== false) {
        var side = (t === 9 || (t >= 1 && t <= 4)) ? 1 : -1;
        var q = pt(t, R + 50, cx, cy), ex = side > 0 ? W - 6 : 6, ly = Math.max(26, Math.min(H - 30, q[1]));
        var a0 = (-90 + (t % 9) * 40) * Math.PI / 180, sx = p[0] + Math.cos(a0) * (rad + 4), sy = p[1] + Math.sin(a0) * (rad + 4);
        var lx = side > 0 ? Math.max(q[0], cx + 40) : Math.min(q[0], cx - 40);
        out += '<polyline class="leader lead-label" points="' + f1(sx) + ',' + f1(sy) + ' ' + f1(lx) + ',' + f1(ly) + ' ' + f1(ex - side * 132) + ',' + f1(ly) + '" fill="none" style="stroke:var(--' + (focal ? 'red' : 'ink') + ');animation-delay:' + (i * 60) + 'ms" stroke-width="1.2"/>';
        out += '<circle class="lead-label" cx="' + f1(ex - side * 132) + '" cy="' + f1(ly) + '" r="2.6" style="fill:var(--' + (focal ? 'red' : 'ink') + ')"/>';
        var tx = side > 0 ? ex - 124 : ex - 2, anchor = 'start';
        if (side < 0) { tx = ex + 124; anchor = 'end'; }
        var sub = o.scores ? 'MOT ' + Math.round(o.scores[t]) + (o.fc && o.fc[t] != null ? ' · ZS ' + Math.round(o.fc[t]) : '') : o.dots ? (o.dots[t] || 0) + ' KİŞİ' : up(CT.centers[c].short) + ' MERKEZİ';
        out += '<g class="lead-label"><text x="' + tx + '" y="' + f1(ly - 4) + '" text-anchor="' + anchor + '" class="dtxt" style="font-size:19px;' + (focal ? 'fill:var(--red)' : '') + '">' + t + ' ' + esc(up(tname(t))) + '</text>';
        out += '<text x="' + tx + '" y="' + f1(ly + 13) + '" text-anchor="' + anchor + '" class="mtxt">' + esc(sub) + '</text></g>';
      }
      out += '<g data-tip="' + esc(tip) + '" tabindex="0" style="cursor:default">';
      out += '<path d="' + hexPath(p[0], p[1], rad) + '" fill="' + fill + '" style="stroke:var(--ink)" stroke-width="' + (focal ? 2.2 : 1.5) + '"/>';
      var nl = pt(t, R + 36, cx, cy);
      out += '<text x="' + f1(nl[0]) + '" y="' + f1(nl[1] + 6) + '" text-anchor="middle" class="dtxt nlab' + (o.leaders === false ? ' always' : '') + '" style="font-size:20px">' + t + '</text>';
      out += '</g>';
    });
    return out + '</svg>';
  }

  /* ---------- çubuk grafikler ---------- */
  function scaleHead(left, w, y, W) {
    var out = '';
    for (var v = 0; v <= 100; v += 5) {
      var x = f1(left + w * v / 100), M = v % 25 === 0;
      out += '<line x1="' + x + '" y1="' + (y - (M ? 9 : 4)) + '" x2="' + x + '" y2="' + y + '" class="tick" stroke-width="' + (M ? 1.4 : .8) + '"/>';
      if (M) out += '<text x="' + x + '" y="' + (y - 13) + '" text-anchor="middle" class="mtxt">' + v + '</text>';
    }
    return out + '<line x1="' + left + '" y1="' + y + '" x2="' + (left + w) + '" y2="' + y + '" class="tick" stroke-width="1.4"/>';
  }
  function typeBars(sc) {
    var W = 580, rowH = 38, top = 34, left = 168, right = 58, H = top + rowH * 9 + 10, w = W - left - right;
    var out = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Dokuz tipin motivasyon ve zorunlu seçim puanları">';
    out += scaleHead(left, w, top - 4, W);
    out += '<text x="' + W + '" y="' + (top - 17) + '" text-anchor="end" class="mtxt">PUAN</text>';
    [25, 50, 75].forEach(function (v) { var x = f1(left + w * v / 100); out += '<line x1="' + x + '" y1="' + top + '" x2="' + x + '" y2="' + (top + rowH * 9) + '" class="hair" stroke-dasharray="1 4"/>'; });
    TYPES.forEach(function (t, i) {
      var y = top + i * rowH, v = sc.likert[t] || 0, f = sc.fc[t], c = cOf(t), isP = sc.primary === t, bw = Math.max(2, w * v / 100);
      var tip = '<b>Tip ' + t + ' · ' + esc(tname(t)) + '</b><br>Motivasyon ' + Math.round(v) + (f != null ? '<br>Zorunlu seçim ' + Math.round(f) : '') + '<br>Sıra ' + (sc.ranked.indexOf(t) + 1) + ' · bileşik ' + sc.composite[t].toFixed(2);
      out += '<g data-tip="' + esc(tip) + '" tabindex="0"><rect x="0" y="' + y + '" width="' + W + '" height="' + rowH + '" fill="transparent"/>';
      out += '<text x="0" y="' + (y + rowH / 2 + 7) + '" class="dtxt" style="font-size:22px;' + (isP ? 'fill:var(--red)' : '') + '">' + t + '</text>';
      out += '<text x="22" y="' + (y + rowH / 2 + 5) + '" class="dtxt" style="font-size:15px;font-weight:' + (isP ? 700 : 600) + ';' + (isP ? 'fill:var(--red)' : '') + '">' + esc(up(tname(t))) + '</text>';
      out += '<rect x="' + left + '" y="' + (y + 11) + '" width="' + w + '" height="16" style="fill:var(--track)"/>';
      out += '<rect x="' + left + '" y="' + (y + 11) + '" width="' + f1(bw) + '" height="16" style="fill:var(--' + (isP ? 'red' : 'ink') + ')"/>';
      if (f != null) { var fx = left + w * f / 100, fy = y + 19; out += '<circle cx="' + f1(fx) + '" cy="' + fy + '" r="5.5" style="fill:var(--paper);stroke:var(--ink)" stroke-width="3"/>'; }
      out += '<text x="' + W + '" y="' + (y + rowH / 2 + 8) + '" text-anchor="end" class="dtxt" style="font-size:24px;' + (isP ? 'fill:var(--red)' : '') + '">' + Math.round(v) + '</text></g>';
    });
    out += '</svg>';
    return out + legendCenters(true);
  }
  function legendInner() { return ''; }
  function legendCenters(withFc) {
    return '<div class="legend"><span><svg viewBox="0 0 16 12"><rect y="2" width="16" height="8" style="fill:var(--red)"/></svg>Ana tip</span><span><svg viewBox="0 0 16 12"><rect y="2" width="16" height="8" style="fill:var(--ink)"/></svg>Motivasyon puanı</span><span><svg viewBox="0 0 16 12"><rect y="2" width="16" height="8" style="fill:var(--track)"/></svg>100\'e kalan</span>' +
      (withFc ? '<span><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5" style="fill:var(--paper);stroke:var(--ink)" stroke-width="3"/></svg>Zorunlu seçim puanı</span>' : '') + '</div>';
  }
  function groupBars(map, labels, opt) {
    opt = opt || {};
    var keys = Object.keys(labels), W = 360, rowH = 34, top = 30, left = 124, right = 44, H = top + rowH * keys.length + 4, w = W - left - right;
    var srt = keys.slice().sort(function (a, b) { return (map[b] || 0) - (map[a] || 0); });
    var maxK = (map[srt[0]] || 0) - (map[srt[1]] || 0) >= 0.5 ? srt[0] : null; // eşitlikte odak yok
    var out = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img">' + scaleHead(left, w, top - 4, W);
    keys.forEach(function (k, i) {
      var y = top + i * rowH, v = map[k] || 0, bw = Math.max(2, w * v / 100), L = labels[k], hi = opt.focus !== false && k === maxK;
      out += '<g data-tip="' + esc('<b>' + L.name + '</b><br>' + Math.round(v) + (L.tip ? '<br>' + L.tip : '')) + '" tabindex="0"><rect x="0" y="' + y + '" width="' + W + '" height="' + rowH + '" fill="transparent"/>';
      out += '<text x="0" y="' + (y + rowH / 2 + 5) + '" class="dtxt" style="font-size:15px;' + (hi ? 'fill:var(--red)' : '') + '">' + esc(up(L.name)) + '</text>';
      out += '<rect x="' + left + '" y="' + (y + 10) + '" width="' + w + '" height="14" style="fill:var(--track)"/>';
      out += '<rect x="' + left + '" y="' + (y + 10) + '" width="' + f1(bw) + '" height="14" style="fill:var(--' + (hi ? 'red' : 'ink') + ')"/>';
      out += '<text x="' + W + '" y="' + (y + rowH / 2 + 7) + '" text-anchor="end" class="dtxt" style="font-size:20px;' + (hi ? 'fill:var(--red)' : '') + '">' + Math.round(v) + '</text></g>';
    });
    return out + '</svg>';
  }

  /* ---------- 3D kadran bağlama ---------- */
  var fig3ds = [];
  function clear3d() { fig3ds.forEach(function (f) { f.destroy(); }); fig3ds = []; }
  function stage(id, cls) { return '<div class="stage3d st-' + (cls || '') + '" id="' + id + '"></div>'; }
  function tip3d(html) {
    return function (t, x, y) { tipEl.innerHTML = html(t); tipEl.classList.add('on'); place(x, y); };
  }
  function mount3d(id, opts) {
    var el = document.getElementById(id); if (!el) return;
    opts.id = id + '-svg'; opts.hub = opts.hubText;
    el.innerHTML = window.ENNEA_WHEEL.render(opts);
    var svg = el.querySelector('svg');
    window.ENNEA_WHEEL.animate(svg, opts);
    window.ENNEA_WHEEL.interact(svg, opts.tip, opts.untip);
  }
  var NAMES = {}; TYPES.forEach(function (t) { NAMES[t] = up(tname(t)); });

  /* ---------- router ---------- */
  var views = ['envanter', 'rapor', 'ekip', 'psikometri', 'hakkinda'];
  function route() {
    var h = (location.hash || '#/envanter').replace('#/', '').split('?')[0];
    if (views.indexOf(h) < 0) h = 'envanter';
    views.forEach(function (v) { $('#v-' + v).hidden = v !== h; });
    $$('.nav a').forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#/' + h ? 'page' : 'false'); });
    hideTip(); clear3d();
    if (h === 'envanter') renderQuiz();
    if (h === 'rapor') renderReport();
    if (h === 'ekip') renderTeam();
    if (h === 'psikometri') renderPsy();
    if (h === 'hakkinda') renderAbout();
    window.scrollTo(0, 0);
  }

  /* ---------- envanter ---------- */
  var S = null;
  var itemById = {};
  IT.likert.forEach(function (i) { itemById[i.id] = { kind: 'L', it: i, text: i.text }; });
  IT.consistency.forEach(function (i) { itemById[i.id] = { kind: 'L', it: i, text: i.text }; });
  IT.attention.forEach(function (i) { itemById[i.id] = { kind: 'L', it: i, text: i.text }; });
  IT.forced.forEach(function (i) { itemById[i.id] = { kind: 'F', it: i }; });
  IT.instinct.forEach(function (i) { itemById[i.id] = { kind: 'I', it: i, text: i.text }; });
  var SECTIONS = [
    { title: ['Motivasyon', 'ifadeleri'], count: 116, min: 18,
      text: 'Her ifadenin sizi ne ölçüde yansıttığını seçin. Yetişkin hayatınızın büyük bölümünde nasıl olduğunuzu düşünün; olmak istediğiniz kişiyi ya da yalnızca iş rolünüzü değil.' },
    { title: ['İkili', 'seçimler'], count: 36, min: 8,
      text: 'Her ekranda iki ifade var. İkisi de size uyabilir ya da uymayabilir; size daha yakın olanı ve ne kadar yakın olduğunu seçin. Bu bölüm, "iyi görünen" yanıtların etkisini azaltır.' },
    { title: ['Enerjinizin', 'yönü'], count: 27, min: 5,
      text: 'Bu ifadeler kişilik tipinizi değil, enerjinizin önce nereye aktığını (kendini koruma, sosyal, birebir) ölçer.' }
  ];

  function newSession(meta) {
    var seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0, r = rng(seed);
    var s1, tries = 0;
    var s1ids = IT.likert.map(function (i) { return i.id; }).concat(IT.consistency.map(function (i) { return i.id; }));
    do { s1 = shuffle(s1ids, r); tries++; }
    while (tries < 200 && IT.consistency.some(function (c) { return Math.abs(s1.indexOf(c.id) - s1.indexOf(c.pair)) < 25; }));
    s1.splice(38, 0, IT.attention[0].id); s1.splice(88, 0, IT.attention[1].id);
    var s2 = shuffle(IT.forced.map(function (i) { return i.id; }), r);
    var s3 = shuffle(IT.instinct.map(function (i) { return i.id; }), r);
    return { id: seed.toString(36), meta: meta, order: [s1, s2, s3], answers: {}, idx: 0, activeMs: 0, startedAt: new Date().toISOString() };
  }
  function flow() {
    var f = [];
    S.order.forEach(function (ids, si) { f.push({ brk: si }); ids.forEach(function (id) { f.push({ id: id, sec: si }); }); });
    f.push({ done: true });
    return f;
  }
  function flatOrder() { return S.order[0].concat(S.order[1], S.order[2]); }
  function saveSession() { if (S) store.set(K_SESSION, S); }
  setInterval(function () {
    if (S && !$('#v-envanter').hidden && document.visibilityState === 'visible' && S.idx > 0) { S.activeMs += 1000; if (S.activeMs % 10000 === 0) saveSession(); }
  }, 1000);

  function progressRuler(curId) {
    // 179 çentikli ölçü cetveli; bölümler arasında boşluk
    var ids = flatOrder(), W = 1000, H = 26, gap = 14, n = ids.length, step = (W - gap * 2) / n, out = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">';
    var x = 0, b1 = S.order[0].length, b2 = b1 + S.order[1].length;
    ids.forEach(function (id, i) {
      if (i === b1 || i === b2) x += gap;
      var done = S.answers[id] != null, cur = id === curId, h = cur ? 26 : done ? 18 : (i % 10 === 0 ? 12 : 7);
      out += '<rect x="' + f1(x) + '" y="' + (H - h) + '" width="' + f1(Math.max(1.2, step * 0.55)) + '" height="' + h + '" style="fill:var(--' + (cur ? 'red' : done ? 'ink' : 'fog') + ')"/>';
      x += step;
    });
    return out + '</svg>';
  }

  function renderQuiz() {
    var v = $('#v-envanter');
    if (!S) { renderIntro(v); return; }
    var F = flow(), step = F[S.idx];
    if (!step) { S.idx = 0; step = F[0]; }
    if (step.done) { finish(); return; }
    var sec = step.brk != null ? step.brk : step.sec, answered = Object.keys(S.answers).length, pct = Math.round(answered / 179 * 100);
    var spine = '<aside class="spine' + (step.brk != null ? ' enter' : '') + '"><span class="mono">Bölüm</span><span class="num two">' + pad(sec + 1) + '</span><span class="mono">/ 03</span><span class="ticks"></span><span class="mono">%' + pct + '</span></aside>';
    var pos = step.id ? flatOrder().indexOf(step.id) + 1 : null;
    var bar = '<div class="qbar"><span class="mono">' + (pos ? 'Madde ' + pad(pos, 3) + ' / 179' : 'Bölüm ' + pad(sec + 1) + ' · ' + SECTIONS[sec].count + ' madde') + '</span><span class="mono">' + answered + ' yanıt · yalnız bu cihazda</span></div>';
    var ruler = '<div class="qruler">' + progressRuler(step.id) + '</div>';
    var body;
    if (step.brk != null) {
      var s = SECTIONS[step.brk];
      body = '<div class="section-break"><h1 class="wipe">' + esc(s.title[0]) + ' <span class="red">' + esc(s.title[1]) + '</span></h1><p class="lede">' + esc(s.text) + '</p><p class="mono">' + s.count + ' madde · yaklaşık ' + s.min + ' dk · rakam tuşları seçer, sol ok geri gider</p>' +
        '<div class="row"><button class="btn primary" id="go">' + (step.brk === 0 ? 'Başla' : 'Devam et') + icon('right') + '</button>' + (S.idx > 0 ? '<button class="btn quiet" id="back">' + icon('left') + 'Geri</button>' : '') + '</div></div>';
    } else {
      var x = itemById[step.id], cur = S.answers[step.id];
      if (x.kind === 'F') {
        var p = x.it;
        body = '<p class="mono" style="margin:0">Hangisi sizi daha iyi anlatıyor?</p><div class="pair wipe"><div class="side' + (cur < 0 ? ' lean' : '') + '"><span class="mono">A · sol</span>' + esc(p.a.text) + '</div><div class="side' + (cur > 0 ? ' lean' : '') + '"><span class="mono">B · sağ</span>' + esc(p.b.text) + '</div></div>' +
          '<div class="fcscale" role="group" aria-label="Seçim">' + IT.fcScale.map(function (o, i) {
            return '<button class="opt" data-v="' + o.v + '" aria-pressed="' + (cur === o.v) + '"><span class="k">' + pad(i + 1) + '</span><span class="lab">' + esc(o.label) + '</span></button>';
          }).join('') + '</div>';
      } else {
        body = '<div class="qtext wipe" id="qtext">' + esc(x.text) + '</div><div class="scale" role="group" aria-labelledby="qtext">' + IT.scale.map(function (o) {
          return '<button class="opt" data-v="' + o.v + '" aria-pressed="' + (cur === o.v) + '"><span class="k">' + pad(o.v) + '</span>' + halftoneGlyph(o.v) + '<span class="lab">' + esc(o.label) + '</span></button>';
        }).join('') + '</div>';
      }
      body += '<div class="qnav"><button class="btn quiet" id="back">' + icon('left') + 'Geri</button><button class="btn quiet" id="fwd"' + (cur == null ? ' disabled' : '') + '>İleri' + icon('right') + '</button></div>';
    }
    v.innerHTML = '<div class="quiz">' + spine + '<div class="quiz-main">' + bar + ruler + body + '</div></div>';
    var go = $('#go', v); if (go) { go.addEventListener('click', next); go.focus(); }
    var back = $('#back', v); if (back) back.addEventListener('click', prev);
    var fwd = $('#fwd', v); if (fwd) fwd.addEventListener('click', next);
    $$('.opt', v).forEach(function (b) { b.addEventListener('click', function () { answer(step.id, Number(b.getAttribute('data-v'))); }); });
  }
  var lock = false;
  function answer(id, val) {
    if (lock) return;
    S.answers[id] = val; saveSession();
    $$('#v-envanter .opt').forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-v')) === val)); });
    lock = true;
    setTimeout(function () { lock = false; next(); }, 220);
  }
  function next() { S.idx = Math.min(S.idx + 1, flow().length - 1); saveSession(); renderQuiz(); }
  function prev() { S.idx = Math.max(0, S.idx - 1); saveSession(); renderQuiz(); }
  document.addEventListener('keydown', function (e) {
    if ($('#v-envanter').hidden || !S || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/INPUT|SELECT|TEXTAREA/.test((e.target.tagName || ''))) return;
    var step = flow()[S.idx]; if (!step) return;
    if (e.key === 'ArrowLeft' || e.key === 'Backspace') { e.preventDefault(); prev(); return; }
    if (step.brk != null && e.key === 'Enter') { e.preventDefault(); next(); return; }
    if (!step.id) return;
    if (e.key === 'ArrowRight' && S.answers[step.id] != null) { next(); return; }
    var n = Number(e.key);
    if (itemById[step.id].kind === 'F') { if (n >= 1 && n <= 4) answer(step.id, IT.fcScale[n - 1].v); }
    else if (n >= 1 && n <= 5) answer(step.id, n);
  });
  function finish() {
    var rec = { format: FORMAT, version: IT.version, id: S.id, meta: S.meta, startedAt: S.startedAt, completedAt: new Date().toISOString(),
      durationMs: S.activeMs, order: flatOrder(), answers: S.answers };
    store.set(K_LAST, rec); store.del(K_SESSION); S = null; current = rec;
    location.hash = '#/rapor';
  }

  function renderIntro(v) {
    var pending = store.get(K_SESSION), last = store.get(K_LAST);
    var resume = '';
    if (pending && pending.answers) {
      var n = Object.keys(pending.answers).length;
      resume = '<div class="resume"><b>Yarım kalan envanter</b><span class="mono">' + n + ' / 179 madde yanıtlandı' + (pending.meta && pending.meta.name ? ' · ' + esc(pending.meta.name) : '') + '</span><div class="row"><button class="btn primary" id="resume">Kaldığım yerden devam' + icon('right') + '</button><button class="btn danger" id="discard">' + icon('trash') + 'Sil</button></div></div>';
    }
    v.innerHTML = '<div class="hero">' +
      '<div class="hero-l"><h1 class="wipe">Neyi <span class="r">neden</span> yaptığınızı gösteren profil</h1>' +
      '<p class="lede">Enneagram dokuz temel motivasyon örüntüsünü tanımlar. Bu envanter davranıştan çok davranışın arkasındaki arzu ve kaygıyı ölçer; sonucu güven düzeyi ve geçerlilik kontrolüyle verir.</p>' +
      '<ul class="parts">' +
      '<li><span class="n">01</span><div><b>Motivasyon</b><span>108 ifade · arzu, korku, dikkat ve ifade boyutları</span></div><em>~18 DK</em></li>' +
      '<li><span class="n">02</span><div><b>İkili seçimler</b><span>36 karşılaştırma · iyi görünme etkisini dengeler</span></div><em>~8 DK</em></li>' +
      '<li><span class="n">03</span><div><b>Enerji yönü</b><span>27 ifade · kendini koruma, sosyal, birebir</span></div><em>~5 DK</em></li>' +
      '<li><span class="n">04</span><div><b>Geçerlilik</b><span>8 kontrol · tutarlılık ve dikkat ölçümü</span></div><em>İÇİNDE</em></li></ul>' +
      '<p class="mono">Öz-değerlendirme envanteridir · tanı değildir · işe alım veya elemede tek başına kullanılmaz</p></div>' +
      '<aside class="spine enter"><span class="mono">Tip</span><span class="num">9</span><span class="mono">3 merkez</span><span class="ticks"></span><span class="mono">179</span><span class="mono">madde</span></aside>' +
      '<div class="hero-r"><div class="figwrap">' + stage('fig-intro', 'intro') + '</div>' + resume +
      '<form class="startbox sheet" id="startForm" autocomplete="off">' +
      '<div class="two"><label class="field"><span>Ad veya kod</span><input type="text" id="fName" maxlength="60" placeholder="İsteğe bağlı"></label>' +
      '<label class="field"><span>Birim / ekip</span><input type="text" id="fDept" maxlength="60" placeholder="İsteğe bağlı"></label></div>' +
      '<label class="check"><input type="checkbox" id="fOk" required> Yanıtlarımın yalnız bu cihazda tutulduğunu, hiçbir sunucuya gönderilmediğini ve sonuç dosyasını kiminle paylaşacağıma kendimin karar vereceğini anladım.</label>' +
      '<div class="row"><button class="btn primary" type="submit">' + (pending ? 'Yeni envanter başlat' : 'Envantere başla') + icon('right') + '</button>' + (last ? '<a class="btn quiet" href="#/rapor">Son raporu aç</a>' : '') + '</div></form></div></div>';
    bindTips(v);
    mount3d('fig-intro', { mode: 'intro', names: NAMES, hubText: ['TİP', '9'], label: 'Enneagram çarkı: dokuz tip ve üç merkez',
      tip: tip3d(function (t) { return '<b>Tip ' + t + ' · ' + esc(tname(t)) + '</b><br>' + esc(CT.types[t].essence); }), untip: hideTip },
      figure({ leaders: false, label: 'Enneagram kadranı' }));
    $('#startForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!$('#fOk').checked) { toast('Devam etmek için bilgilendirme kutusunu işaretleyin.'); return; }
      S = newSession({ name: $('#fName').value.trim().slice(0, 60), dept: $('#fDept').value.trim().slice(0, 60) });
      saveSession(); renderQuiz();
    });
    var r = $('#resume'); if (r) r.addEventListener('click', function () { S = pending; if (!S.activeMs) S.activeMs = 0; renderQuiz(); });
    var d = $('#discard'); if (d) d.addEventListener('click', function () { store.del(K_SESSION); toast('Yarım kalan envanter silindi.'); renderQuiz(); });
  }

  /* ---------- kayıt doğrulama (içe aktarma güvenliği) ---------- */
  function sanitize(o) {
    if (!o || typeof o !== 'object' || o.format !== FORMAT || !o.answers || typeof o.answers !== 'object') return null;
    var A = {};
    Object.keys(o.answers).forEach(function (k) {
      if (!itemById[k]) return;
      var v = Number(o.answers[k]); if (!isFinite(v)) return;
      if (itemById[k].kind === 'F') { if ([-2, -1, 1, 2].indexOf(v) >= 0) A[k] = v; }
      else if (v >= 1 && v <= 5 && v === Math.round(v)) A[k] = v;
    });
    if (Object.keys(A).length < 100) return null;
    var meta = o.meta && typeof o.meta === 'object' ? o.meta : {};
    return {
      format: FORMAT, version: String(o.version || ''), id: String(o.id || Math.random().toString(36).slice(2)).slice(0, 40),
      meta: { name: String(meta.name || '').slice(0, 60), dept: String(meta.dept || '').slice(0, 60) },
      completedAt: String(o.completedAt || ''), durationMs: Number(o.durationMs) || null,
      order: Array.isArray(o.order) ? o.order.filter(function (id) { return typeof id === 'string' && itemById[id]; }) : [],
      answers: A, synthetic: !!o.synthetic
    };
  }
  function readFiles(files, cb) {
    var out = [], bad = 0, left = files.length;
    if (!left) return cb(out, bad);
    Array.prototype.forEach.call(files, function (f) {
      if (f.size > 20 * 1024 * 1024) { bad++; if (--left === 0) cb(out, bad); return; }
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var j = JSON.parse(rd.result), arr = Array.isArray(j) ? j : (j && Array.isArray(j.records) ? j.records : [j]);
          arr.forEach(function (x) { var s = sanitize(x); if (s) out.push(s); else bad++; });
        } catch (e) { bad++; }
        if (--left === 0) cb(out, bad);
      };
      rd.onerror = function () { bad++; if (--left === 0) cb(out, bad); };
      rd.readAsText(f);
    });
  }

  /* ---------- rapor ---------- */
  var current = null;
  function renderReport() {
    var v = $('#v-rapor');
    if (!current) current = store.get(K_LAST);
    if (!current) {
      v.innerHTML = '<div class="empty"><h1>Henüz <span class="red">rapor</span> yok</h1><p class="lede">Envanteri tamamladığınızda raporunuz burada açılır. Daha önce indirdiğiniz bir sonuç dosyasını da açabilirsiniz.</p><div class="row"><a class="btn primary" href="#/envanter">Envantere git' + icon('right') + '</a><label class="btn">' + icon('up') + 'Sonuç dosyası aç<input type="file" accept=".json,application/json" id="openFile" hidden></label></div></div>';
      $('#openFile').addEventListener('change', openOne);
      return;
    }
    var R = current, sc = E.score(R), t = sc.primary, T = CT.types[t], c = cOf(t);
    var wing = CT.wings[sc.wing.key], sub = CT.subtypes[sc.subtype], conf = CT.confidence[sc.confidence];
    var who = R.meta && R.meta.name ? esc(R.meta.name) : 'Katılımcı';
    var secs = [['r-profil', 'Profil'], ['r-motiv', 'Motivasyon'], ['r-yon', 'Yönler'], ['r-duzey', 'Düzeyler'], ['r-alt', 'Kanat · alt tip'], ['r-merkez', 'Merkezler'], ['r-is', 'İş yaşamı'], ['r-gecer', 'Geçerlilik']];
    var spine = '<aside class="spine enter"><span class="mono">Tip</span><span class="num">' + t + '</span><span class="mono">' + esc(CT.centers[c].short) + '</span><nav class="spine-nav no-print" aria-label="Rapor bölümleri">' +
      secs.map(function (s, i) { return '<a tabindex="0" role="button" data-go="' + s[0] + '">' + pad(i + 1) + ' ' + esc(s[1]) + '</a>'; }).join('') + '</nav><span class="ticks"></span></aside>';
    var head = '<div class="rhead" id="r-profil"><div><h1 class="wipe"><span class="r">Tip ' + t + '</span>' + esc(T.name) + '</h1><p class="essence">' + esc(T.essence) + '</p>' +
      '<p class="mono" style="margin:0">' + who + (R.meta && R.meta.dept ? ' · ' + esc(R.meta.dept) : '') + (R.completedAt ? ' · ' + fmtDate(R.completedAt) : '') + (R.synthetic ? ' · sentetik örnek veri' : '') + ' · sürüm ' + esc(IT.version) + '</p><p class="mono no-print savehint">Sonuç yalnız bu tarayıcıda durur · saklamak veya paylaşmak için "Sonucu kaydet"</p></div>' +
      '<div class="toolbar no-print"><button class="btn" id="pr">' + icon('print') + 'Yazdır / PDF</button><button class="btn" id="dl">' + icon('down') + 'Sonucu kaydet</button><label class="btn quiet">' + icon('up') + 'Dosya aç<input type="file" accept=".json,application/json" id="openFile" hidden></label></div></div>';
    var facts = '<dl class="facts">' +
      '<div><dt>Ana tip</dt><dd class="red">' + t + '<small>' + esc(CT.centers[c].name) + '</small></dd></div>' +
      '<div><dt>Kanat</dt><dd>' + sc.wing.key + '<small>' + esc(wing.name) + (sc.wing.balanced ? ' · iki kanat dengeli' : '') + '</small></dd></div>' +
      '<div><dt>Alt tip</dt><dd>' + sc.subtype.replace('-', ' ') + '<small>' + esc(sub.name) + '</small></dd></div>' +
      '<div><dt>Tritype</dt><dd>' + sc.tritype.join('·') + '<small>Her merkezden en güçlü tip</small></dd></div>' +
      '<div><dt>Güven düzeyi</dt><dd>' + statusBadge(confKind(sc.confidence), conf.name) + '<small>İlk iki tip farkı ' + sc.gap.toFixed(2) + ' z</small></dd></div></dl>';

    var reading = '<p>' + esc(conf.text) + '</p>';
    if (sc.confidence !== 'net') reading += '<p>Aday tipler: ' + sc.ranked.slice(0, 3).map(function (x) { return '<b>' + x + ' ' + esc(tname(x)) + '</b>'; }).join(', ') + '. "Temel arzu" ve "temel korku" satırlarını bu tipler için karşılaştırın; davranış benzer olsa da motivasyon farklıdır.</p>';
    var plate = '<div class="stagewrap">' + stage('fig-report', 'report')  +
      '<div class="legend wheel-legend"><span><svg viewBox="0 0 16 12"><rect y="2" width="16" height="8" style="fill:var(--ink)"/></svg>Dolu dilim = motivasyon puanı</span><span><svg viewBox="0 0 16 12"><rect y="2" width="16" height="8" style="fill:var(--track)"/></svg>Gri = 100\'e kalan · ince halkalar 25\'er puan</span><span><svg viewBox="0 0 16 12"><rect y="2" width="16" height="8" style="fill:var(--red)"/></svg>Kırmızı = ana tip</span><span><svg viewBox="0 0 16 12"><line x1="0" y1="6" x2="16" y2="6" style="stroke:var(--red)" stroke-width="2.6"/></svg>Gelişim yönü · Tip ' + sc.lines.growth + '</span><span><svg viewBox="0 0 16 12"><line x1="0" y1="6" x2="16" y2="6" style="stroke:var(--red)" stroke-width="2.6" stroke-dasharray="4 3"/></svg>Baskı yönü · Tip ' + sc.lines.stress + '</span></div></div>' +
      '<div class="plate"><div>' + typeBars(sc) + '</div><div><h3 style="margin-top:0">Bu profil nasıl okunur</h3>' + reading + '</div></div>';

    var motive = '<h2 id="r-motiv">Temel motivasyon</h2><div class="prose"><dl>' +
      '<dt>Temel arzu</dt><dd>' + esc(T.desire) + '</dd><dt>Temel korku</dt><dd>' + esc(T.fear) + '</dd>' +
      '<dt>Dikkat odağı</dt><dd>' + esc(T.focus) + '</dd><dt>Kaçındığı</dt><dd>' + esc(T.avoids) + '</dd></dl></div>' +
      '<div class="grid2"><div><h2>Güçlü yanlar</h2><ul class="list r">' + T.strengths.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div>' +
      '<div><h2>Kör noktalar</h2><ul class="list">' + T.blind.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div></div>';
    var dyn = '<h2 id="r-yon">Baskı ve rahatlık yönleri</h2><div class="grid2"><div class="dir"><span class="bign">' + sc.lines.stress + '</span><div><h3 style="margin-top:4px">Baskı altında</h3><p>' + esc(T.stress) + '</p></div></div>' +
      '<div class="dir"><span class="bign r">' + sc.lines.growth + '</span><div><h3 style="margin-top:4px">Rahatladığında</h3><p>' + esc(T.growth) + '</p></div></div></div>';
    function lvIcon(f) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + hexPath(12, 12, 10.5) + '" fill="' + f + '" style="stroke:var(--ink)" stroke-width="1.5"/></svg>'; }
    var lv = '<h2 id="r-duzey">Gelişim düzeyleri</h2><p class="muted">Aynı tip, iç dengesine göre çok farklı görünebilir. Envanter düzeyi ölçmez; bu açıklamalar kendi gözleminiz içindir.</p><div class="levels">' +
      '<div><h3>' + lvIcon('var(--sheet)') + 'Dengeli</h3><p>' + esc(T.levels.saglikli) + '</p></div><div><h3>' + lvIcon('url(#p-dot)') + 'Ortalama</h3><p>' + esc(T.levels.ortalama) + '</p></div><div><h3>' + lvIcon('var(--ink)') + 'Zorlandığında</h3><p>' + esc(T.levels.zorlanan) + '</p></div></div>';

    var instLabels = {}; INST.forEach(function (k) { instLabels[k] = { name: CT.instincts[k].name, tip: CT.instincts[k].text }; });
    var nuance = '<div class="grid2" id="r-alt"><div><h2>Kanat ' + sc.wing.key + '</h2><h3>' + esc(wing.name) + '</h3><p>' + esc(wing.text) + '</p>' +
      (sc.wing.balanced ? '<p class="muted">İki komşu tip neredeyse eşit; ' + t + 'w' + sc.wing.other + ' (' + esc(CT.wings[t + 'w' + sc.wing.other].name) + ') açıklaması da size uyabilir.</p>' : '') +
      '<h2>Alt tip ' + sc.subtype.replace('-', ' ') + '</h2><h3>' + esc(sub.name) + '</h3><p>' + esc(sub.text) + '</p></div>' +
      '<div><h2>Enerji yönü</h2>' + groupBars(sc.instinct, instLabels) + '<p style="margin-top:12px">Sıralama <b>' + sc.stack.join(' / ') + '</b>. ' + esc(CT.instincts[sc.stack[0]].text) + '</p><p class="muted">' + esc(CT.instincts[sc.stack[0]].work) + (sc.instinctGap < 6 ? ' İlk iki içgüdü birbirine yakın; alt tip yorumunu daha esnek okuyun.' : '') + '</p></div></div>';

    function lab(group, isCenter) { var o = {}; Object.keys(group).forEach(function (k) { o[k] = { name: group[k].name.replace(' merkezi', ''), fill: isCenter ? tex(k) : null, tip: 'Tip ' + group[k].types.join(', ') + '<br>' + group[k].text }; }); return o; }
    var groups = '<h2 id="r-merkez">Merkezler ve tepki stilleri</h2><div class="grid3">' +
      '<div><h3>Merkezler</h3>' + groupBars(sc.centers, lab(CT.centers, true)) + '<p class="muted" style="font-size:14px;margin-top:10px">' + esc(CT.centers[c].text) + '</p></div>' +
      '<div><h3>İhtiyacı karşılama</h3>' + groupBars(sc.hornevian, lab(CT.hornevian)) + '<p class="muted" style="font-size:14px;margin-top:10px">' + esc(CT.hornevian[maxKey(sc.hornevian)].text) + '</p></div>' +
      '<div><h3>Sorun karşısında</h3>' + groupBars(sc.harmonic, lab(CT.harmonic)) + '<p class="muted" style="font-size:14px;margin-top:10px">' + esc(CT.harmonic[maxKey(sc.harmonic)].text) + '</p></div></div>';

    var W = T.work;
    var work = '<h2 id="r-is">İş yaşamında</h2><div class="prose"><dl>' +
      '<dt>Ekibe katkısı</dt><dd>' + esc(W.contribution) + '</dd><dt>İdeal ortam</dt><dd>' + esc(W.environment) + '</dd>' +
      '<dt>Liderlik tarzı</dt><dd>' + esc(W.leadership) + '</dd><dt>Onunla iletişim</dt><dd>' + esc(W.communicate) + '</dd>' +
      '<dt>Geri bildirim</dt><dd>' + esc(W.feedback) + '</dd><dt>Çatışmada</dt><dd>' + esc(W.conflict) + '</dd></dl></div>' +
      '<h2>Gelişim önerileri</h2><ul class="list r">' + T.develop.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>';

    var facetRows = sc.ranked.slice(0, 3).map(function (x, i) {
      return '<tr><td>' + tag(x, i === 0) + ' ' + esc(tname(x)) + '</td>' + ['a', 'k', 'd', 'i'].map(function (f) { return '<td class="num">' + Math.round(sc.facets[x][f]) + '</td>'; }).join('') + '<td class="num"><b>' + Math.round(sc.likert[x]) + '</b></td><td class="num">' + (sc.fc[x] == null ? '-' : Math.round(sc.fc[x])) + '</td></tr>';
    }).join('');
    var facets = '<h2>İlk üç tipte alt boyutlar</h2><div class="tablewrap"><table><thead><tr><th>Tip</th><th class="num">Arzu</th><th class="num">Korku</th><th class="num">Dikkat</th><th class="num">İfade</th><th class="num">Motivasyon</th><th class="num">Zorunlu seçim</th></tr></thead><tbody>' + facetRows + '</tbody></table></div><p class="mono" style="margin-top:8px">0-100 · yalnız kişinin kendi tipleri arasında karşılaştırılır</p>';

    var V = sc.validity;
    var flags = V.flags.length ? V.flags.map(function (f) { return '<li class="' + (f.level === 2 ? 'b' : 'w') + '">' + icon('alert') + '<span>' + esc(f.text) + '</span></li>'; }).join('') : '<li class="g">' + icon('check') + '<span>Tutarlılık, dikkat, yanıt dağılımı ve süre kontrollerinde sorun görülmedi.</span></li>';
    var valid = '<h2 id="r-gecer">Geçerlilik</h2><div class="grid2"><div>' + statusBadge(valKind(V.status), VAL_LABEL[V.status]) + '<ul class="flags">' + flags + '</ul></div><div class="readout">' +
      '<div><span>Tutarlılık farkı</span><b>' + V.consistency.mean.toFixed(2) + '</b></div><div><span>Dikkat kontrolü</span><b>' + V.attention.passed + '/' + V.attention.total + '</b></div>' +
      '<div><span>En uzun aynı yanıt dizisi</span><b>' + V.longestRun + '</b></div><div><span>Ortalama yanıt · yayılım</span><b>' + V.acquiescence.toFixed(2) + ' · ' + V.spread.toFixed(2) + '</b></div>' +
      '<div><span>Madde başına süre</span><b>' + (V.secondsPerItem == null ? '-' : V.secondsPerItem + ' sn') + '</b></div><div><span>Yanıtlanan madde</span><b>' + V.answered + '/' + V.total + '</b></div></div></div>';

    v.innerHTML = '<div class="report">' + spine + '<div class="rbody">' + head + facts + plate + motive + dyn + lv + nuance + groups + work + facets + valid +
      '<p class="note">' + esc(CT.disclaimer) + ' Enneagram Profil, açık kaynak (kod MIT, içerik CC BY 4.0).</p></div></div>';
    bindTips(v);
    mount3d('fig-report', { mode: 'report', scores: sc.likert, primary: t, lines: sc.lines, names: NAMES, hubText: ['TİP', String(t)],
      label: 'Enneagram çarkı: dokuz tipin motivasyon puanları, baskı ve gelişim yönleri',
      value: function (x) { return Math.round(sc.likert[x]); },
      tip: tip3d(function (x) { return '<b>Tip ' + x + ' · ' + esc(tname(x)) + '</b><br>Motivasyon ' + Math.round(sc.likert[x]) + (sc.fc[x] != null ? '<br>Zorunlu seçim ' + Math.round(sc.fc[x]) : '') + '<br>Sıra ' + (sc.ranked.indexOf(x) + 1); }), untip: hideTip },
      figure({ scores: sc.likert, fc: sc.fc, primary: t, lines: sc.lines, label: 'Dokuz tipin motivasyon puanları' }));
    $$('[data-go]', v).forEach(function (a) {
      var go = function (e) { e.preventDefault(); var el = document.getElementById(a.getAttribute('data-go')); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' }); };
      a.addEventListener('click', go); a.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') go(e); });
    });
    $('#pr').addEventListener('click', function () { window.print(); });
    $('#dl').addEventListener('click', function () { download('enneagram-' + slug(R.meta && R.meta.name) + '-' + (R.completedAt || '').slice(0, 10) + '.json', JSON.stringify(R, null, 1)); });
    $('#openFile').addEventListener('change', openOne);
  }
  function maxKey(m) { return Object.keys(m).sort(function (a, b) { return m[b] - m[a]; })[0]; }
  function openOne(e) {
    readFiles(e.target.files, function (recs, bad) {
      if (!recs.length) { toast('Dosya okunamadı ya da geçerli bir sonuç dosyası değil.'); return; }
      current = recs[0]; renderReport(); window.scrollTo(0, 0); toast('Rapor açıldı' + (bad ? ' (' + bad + ' kayıt atlandı)' : '') + '.');
    });
  }

  /* ---------- ekip paneli ---------- */
  var team = [];
  var anon = false;
  function renderTeam() {
    var v = $('#v-ekip');
    var drop = '<div class="drop no-print" id="drop"><div><b>Çalışanlardan gelen sonuç dosyalarını buraya sürükleyin</b><div class="mono">Dosyalar yalnız bu sekmede açılır · sayfa kapanınca liste silinir</div></div>' +
      '<div class="row"><label class="btn primary">' + icon('up') + 'Dosya seç<input type="file" id="teamFiles" accept=".json,application/json" multiple hidden></label>' +
      '<button class="btn" id="demo">Örnek ekiple dene</button>' + (team.length ? '<button class="btn danger" id="clear">' + icon('trash') + 'Temizle</button>' : '') + '</div></div>';
    var head = '<div class="pagehead"><div><h1 class="wipe">Ekip <span class="red">paneli</span></h1><p class="lede" style="margin-top:14px">Ekibin motivasyon dağılımı, merkez dengesi ve birlikte çalışma notları.</p></div>' +
      (team.length ? '<div class="toolbar no-print"><label class="check" style="align-items:center"><input type="checkbox" id="anon"' + (anon ? ' checked' : '') + '> Adları gizle</label><button class="btn" id="csv">' + icon('table') + 'Excel tablosu</button><button class="btn" id="pack">' + icon('down') + 'Toplu dosya</button></div>' : '') + '</div>';
    var legal = '<p class="mono" style="margin-top:10px">Kurum adına kullanımda katılımcıları bilgilendirmek ve açık rızalarını almak kullanıcının sorumluluğundadır · işe alım ve elemede kullanılmaz</p>';
    if (!team.length) {
      v.innerHTML = head + '<div style="margin-top:26px">' + drop + '</div>' + legal +
        '<div class="empty"><h2>Ekip paneli nasıl kullanılır</h2><ol class="steps"><li><b>Bağlantıyı paylaşın.</b> Her çalışan envanteri kendi telefonunda veya bilgisayarında tamamlar.</li><li><b>Dosyayı isteyin.</b> Çalışan rapor ekranındaki "Sonucu kaydet" düğmesiyle indirdiği dosyayı size e-postayla iletir.</li><li><b>Dosyaları buraya bırakın.</b> Yukarıdaki alana sürükleyin veya "Dosya seç" ile ekleyin; panel kendiliğinden oluşur.</li></ol><p>Önce görmek isterseniz "Örnek ekiple dene" düğmesi uydurma bir ekip yükler.</p></div>';
      wireTeam(v); return;
    }
    var scored = team.map(function (r) { return { r: r, s: E.score(r) }; });
    var counts = {}, cc = { beden: 0, kalp: 0, zihin: 0 }, ic = { KK: 0, SO: 0, BB: 0 }, conf = { net: 0, orta: 0, belirsiz: 0 }, susp = 0;
    scored.forEach(function (x) {
      counts[x.s.primary] = (counts[x.s.primary] || 0) + 1; cc[cOf(x.s.primary)]++; ic[x.s.stack[0]]++; conf[x.s.confidence]++;
      if (x.s.validity.status === 'supheli') susp++;
    });
    var n = scored.length;
    var kpis = '<div class="kpis"><div><b>' + n + '</b><span class="mono">Katılımcı</span></div><div><b>' + Object.keys(counts).length + '<span class="muted" style="font-size:.5em">/9</span></b><span class="mono">Temsil edilen tip</span></div>' +
      '<div><b>' + conf.net + '</b><span class="mono">Net profil</span></div><div><b class="' + (susp ? 'r' : '') + '">' + susp + '</b><span class="mono">Geçerliliği şüpheli</span></div></div>';
    var cLab = {}; Object.keys(CT.centers).forEach(function (k) { cLab[k] = { name: CT.centers[k].short, fill: tex(k), tip: 'Tip ' + CT.centers[k].types.join(', ') }; });
    var cPct = {}; Object.keys(cc).forEach(function (k) { cPct[k] = cc[k] / n * 100; });
    var iLab = {}; INST.forEach(function (k) { iLab[k] = { name: CT.instincts[k].name }; });
    var iPct = {}; INST.forEach(function (k) { iPct[k] = ic[k] / n * 100; });
    var charts = '<h2 style="margin-top:0">Tip dağılımı</h2><div class="stagewrap" style="margin-top:0">' + stage('fig-team', 'team') + '<div class="legend wheel-legend"><span><svg viewBox="0 0 16 12"><rect y="2" width="16" height="8" style="fill:var(--ink)"/></svg>Dolu dilim = o tipteki kişi sayısı (en kalabalığa göre)</span><span><svg viewBox="0 0 16 12"><rect y="2" width="16" height="8" style="fill:var(--red)"/></svg>Kırmızı = en kalabalık tip</span></div></div>' +
      '<div class="grid3"><div><h2>Merkez dengesi</h2>' + groupBars(cPct, cLab) + '</div><div><h2>Baskın içgüdü</h2>' + groupBars(iPct, iLab) + '</div><div><h2>Ekip için notlar</h2><ul class="insights">' + insights(scored, cc, ic, conf, n).map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></div></div>';
    var rows = scored.map(function (x, i) {
      var code = 'K-' + pad(i + 1), nm = anon ? code : esc(x.r.meta.name || code);
      return '<tr><td>' + nm + (x.r.synthetic ? ' <span class="mono">sentetik</span>' : '') + '</td><td>' + esc(anon ? '' : x.r.meta.dept) + '</td>' +
        '<td>' + tag(x.s.primary) + ' ' + esc(tname(x.s.primary)) + '</td><td>' + x.s.wing.key + '</td><td>' + x.s.subtype.replace('-', ' ') + '</td><td>' + x.s.tritype.join('·') + '</td>' +
        '<td>' + stCell(confKind(x.s.confidence), CT.confidence[x.s.confidence].name) + '</td><td>' + stCell(valKind(x.s.validity.status), VAL_LABEL[x.s.validity.status]) + '</td>' +
        '<td class="no-print"><button class="btn quiet" data-open="' + i + '" style="padding:4px 6px">Rapor' + icon('right') + '</button></td></tr>';
    }).join('');
    var table = '<h2>Katılımcılar</h2><div class="tablewrap"><table><thead><tr><th>Katılımcı</th><th>Birim</th><th>Ana tip</th><th>Kanat</th><th>Alt tip</th><th>Tritype</th><th>Güven</th><th>Geçerlilik</th><th class="no-print"></th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    v.innerHTML = head + kpis + '<div class="no-print">' + drop + '</div>' + legal + '<div style="height:20px"></div>' + charts + table;
    bindTips(v); wireTeam(v);
    mount3d('fig-team', { mode: 'team', dots: counts, names: NAMES, hubText: ['EKİP', String(n)], label: 'Enneagram çarkı: ekipte tiplerin dağılımı',
      value: function (x) { return counts[x] || 0; },
      tip: tip3d(function (x) { return '<b>Tip ' + x + ' · ' + esc(tname(x)) + '</b><br>' + (counts[x] || 0) + ' kişi'; }), untip: hideTip },
      figure({ dots: counts, label: 'Ekipte tiplerin dağılımı' }));
    $$('[data-open]', v).forEach(function (b) { b.addEventListener('click', function () { current = team[Number(b.getAttribute('data-open'))]; location.hash = '#/rapor'; }); });
    $('#anon').addEventListener('change', function (e) { anon = e.target.checked; renderTeam(); });
    $('#csv').addEventListener('click', function () { download('ekip-enneagram.csv', '﻿' + toCSV(scored), 'text/csv;charset=utf-8'); });
    $('#pack').addEventListener('click', function () { download('ekip-enneagram.json', JSON.stringify({ format: FORMAT + '-paket', records: team }, null, 1)); });
  }
  function insights(scored, cc, ic, conf, n) {
    var out = [], pc = function (x) { return Math.round(x / n * 100); };
    var names = { beden: 'Beden', kalp: 'Kalp', zihin: 'Zihin' };
    Object.keys(cc).forEach(function (k) {
      if (pc(cc[k]) >= 50) out.push('<b>' + names[k] + ' merkezi baskın (%' + pc(cc[k]) + ').</b> ' + {
        beden: 'Ekip hızlı karar verir ve sınırlarını korur; ilişki ve ayrıntılı analiz adımlarını bilinçli olarak gündeme alın.',
        kalp: 'Ekip ilişki ve imaja duyarlıdır; kararları veriye ve açık sorumluluklara bağlamak dengeler.',
        zihin: 'Ekip analiz ve öngörüde güçlüdür; kararları zamanında kapatmak ve uygulamaya geçmek için net son tarih koyun.' }[k]);
      if (n >= 6 && cc[k] / n <= 0.15) out.push('<b>' + names[k] + ' merkezi az temsil ediliyor (%' + pc(cc[k]) + ').</b> ' + {
        beden: 'Zor kararları sahiplenme ve sınır koyma rolünü kimin üstleneceğini açıkça belirleyin.',
        kalp: 'Paydaş ilişkileri, takdir ve ekip morali kolayca gözden kaçabilir; bunu düzenli bir gündem maddesi yapın.',
        zihin: 'Risk analizi ve planlama adımları atlanabilir; önemli işlerde "ne ters gidebilir" oturumu ekleyin.' }[k]);
    });
    var hv = { iddiali: 0, uyumlu: 0, cekilen: 0 };
    scored.forEach(function (x) { Object.keys(CT.hornevian).forEach(function (k) { if (CT.hornevian[k].types.indexOf(x.s.primary) >= 0) hv[k]++; }); });
    if (pc(hv.iddiali) >= 50) out.push('<b>Talep eden stil yaygın.</b> Hız yüksek, ancak toplantılarda söz dağılımı bozulabilir; sessiz üyelerin görüşünü sırayla alın.');
    if (pc(hv.cekilen) >= 50) out.push('<b>Geri çekilen stil yaygın.</b> Düşünme alanı değerlidir; kararların ertelenmemesi için yazılı karar kaydı ve sorumlu atayın.');
    if (pc(hv.uyumlu) >= 50) out.push('<b>Görev bilen stil yaygın.</b> Süreç ve bağlılık güçlü; mevcut kuralları sorgulayan yenilik oturumlarına alan açın.');
    if (pc(ic.SO) >= 50) out.push('<b>Sosyal içgüdü baskın.</b> Rol, itibar ve kurum içi görünürlük önemlidir; değişiklikleri ekibe nasıl yansıyacağıyla birlikte anlatın.');
    if (pc(ic.KK) >= 50) out.push('<b>Kendini koruma içgüdüsü baskın.</b> Kaynak, iş yükü ve takvim gerçekçiliği motivasyonu doğrudan etkiler.');
    if (pc(ic.BB) >= 50) out.push('<b>Birebir içgüdü baskın.</b> Enerji yoğun ve kişiseldir; bire bir görüşmeler toplu duyurulardan daha etkili olur.');
    if (conf.belirsiz) out.push('<b>' + conf.belirsiz + ' katılımcının profili belirsiz.</b> Bu kişilerle aday tiplerin açıklamalarını birlikte okuyacağınız kısa bir doğrulama görüşmesi önerilir.');
    if (out.length < 2) out.push('Ekip merkezler ve stiller açısından dengeli dağılıyor. Farklı bakışların görünür olması için kararlarda her merkezden bir görüş alın.');
    return out;
  }
  function toCSV(scored) {
    var head = ['katilimci', 'birim', 'tarih', 'ana_tip', 'kanat', 'alt_tip', 'tritype', 'guven', 'gecerlilik'].concat(TYPES.map(function (t) { return 'tip' + t; }), INST.map(function (k) { return k.toLowerCase(); }));
    var lines = [head.join(';')];
    scored.forEach(function (x, i) {
      var nm = anon ? 'K-' + pad(i + 1) : (x.r.meta.name || '');
      var cells = [nm, anon ? '' : x.r.meta.dept, (x.r.completedAt || '').slice(0, 10), x.s.primary, x.s.wing.key, x.s.subtype, x.s.tritype.join('-'), x.s.confidence, x.s.validity.status]
        .concat(TYPES.map(function (t) { return String(x.s.likert[t]).replace('.', ','); }), INST.map(function (k) { return String(x.s.instinct[k]).replace('.', ','); }));
      lines.push(cells.map(function (c) { c = String(c == null ? '' : c); if (/^[=+\-@\t\r]/.test(c)) c = "'" + c; return /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(';'));
    });
    return lines.join('\r\n');
  }
  function wireTeam(v) {
    var addRecs = function (recs, bad) {
      var known = {}; team.forEach(function (r) { known[r.id] = 1; });
      var added = recs.filter(function (r) { if (known[r.id]) return false; known[r.id] = 1; return true; });
      team = team.concat(added); renderTeam();
      toast(added.length + ' kayıt eklendi' + (bad ? ', ' + bad + ' dosya okunamadı' : '') + '.');
    };
    $('#teamFiles', v).addEventListener('change', function (e) { readFiles(e.target.files, addRecs); });
    var d = $('#drop', v);
    ['dragenter', 'dragover'].forEach(function (ev) { d.addEventListener(ev, function (e) { e.preventDefault(); d.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { d.addEventListener(ev, function (e) { e.preventDefault(); d.classList.remove('over'); }); });
    d.addEventListener('drop', function (e) { readFiles(e.dataTransfer.files, addRecs); });
    $('#demo', v).addEventListener('click', function () { team = team.concat(demoTeam(24)); renderTeam(); toast('24 kişilik sentetik ekip yüklendi. Gerçek veri değildir.'); });
    var c = $('#clear', v); if (c) c.addEventListener('click', function () { team = []; renderTeam(); });
  }
  function demoTeam(n) {
    var depts = ['Satış', 'Finans', 'Ar-Ge', 'Operasyon'], base = Date.now() % 100000, out = [];
    for (var i = 0; i < n; i++) {
      var s = E.synth({ seed: base + i * 977, noise: 0.9 + (i % 5) * 0.15, careless: i === 7 });
      out.push({ format: FORMAT, version: IT.version, id: 'demo-' + base + '-' + i, synthetic: true, meta: { name: 'Örnek ' + pad(i + 1), dept: depts[i % 4] },
        completedAt: new Date().toISOString(), durationMs: s.durationMs, order: [], answers: s.answers });
    }
    return out;
  }

  /* ---------- psikometri ---------- */
  function renderPsy() {
    var v = $('#v-psikometri');
    var pool = team.slice(), last = store.get(K_LAST);
    if (last && !pool.some(function (r) { return r.id === last.id; })) pool.push(last);
    var head = '<div class="pagehead"><div><h1 class="wipe">Psiko<span class="red">metri</span></h1><p class="lede" style="margin-top:14px">Ekip panelindeki kayıtlar ve bu cihazdaki son sonuç üzerinden madde ve ölçek kalitesi. Türkiye norm çalışması için hangi maddelerin iyileştirilmesi gerektiğini gösterir.</p></div></div>';
    if (pool.length < 3) {
      v.innerHTML = head + '<div class="empty"><h2>En az 3 kayıt gerekli</h2><p>Ekip panelinden sonuç dosyalarını yükleyin. Güvenilir yorum için en az 100, norm çalışması için 300 ve üzeri katılımcı önerilir. Denemek için ekip panelindeki "Örnek ekiple dene" düğmesini kullanabilirsiniz.</p><a class="btn primary" href="#/ekip">Ekip paneline git' + icon('right') + '</a></div>';
      return;
    }
    var P = E.psychometrics(pool), syn = pool.filter(function (r) { return r.synthetic; }).length;
    var warn = '<div class="row" style="margin-top:22px">' + (P.n < 100 ? statusBadge('warn', 'Örneklem küçük · N ' + P.n) : statusBadge('good', 'N ' + P.n)) + (syn ? statusBadge('warn', syn + ' sentetik kayıt') : '') + '</div>' +
      (P.n < 100 ? '<p class="muted" style="margin-top:10px">Bu büyüklükte alfa ve korelasyonlar kararsızdır; eğilim olarak okuyun.' + (syn ? ' Sentetik kayıtlar gerçek madde kalitesini göstermez.' : '') + '</p>' : '');
    function aCell(a) { if (a == null) return '<td class="num">-</td><td></td>'; var k = a >= 0.7 ? 'good' : a >= 0.6 ? 'warn' : 'bad'; return '<td class="num"><b class="d" style="font-size:1.4rem">' + a.toFixed(2) + '</b></td><td>' + stCell(k, a >= 0.7 ? 'Yeterli' : a >= 0.6 ? 'Sınırda' : 'Zayıf') + '</td>'; }
    var weak = function (st) { return st.items.filter(function (i) { return i.rit < 0.3; }).length; };
    var rows = TYPES.map(function (t) { var st = P.types[t]; return '<tr><td>' + tag(t) + ' ' + esc(tname(t)) + '</td><td class="num">' + st.n + '</td>' + aCell(st.alpha) + '<td class="num">' + weak(st) + ' / 12</td></tr>'; }).join('') +
      INST.map(function (k) { var st = P.instincts[k]; return '<tr><td><span class="tag">' + esc(CT.instincts[k].name) + '</span> <span class="mono">içgüdü</span></td><td class="num">' + st.n + '</td>' + aCell(st.alpha) + '<td class="num">' + weak(st) + ' / 9</td></tr>'; }).join('');
    var table = '<h2>Ölçek güvenirliği</h2><div class="tablewrap"><table><thead><tr><th>Ölçek</th><th class="num">N</th><th class="num">Cronbach alfa</th><th>Durum</th><th class="num">Zayıf madde (r &lt; .30)</th></tr></thead><tbody>' + rows + '</tbody></table></div><p class="mono" style="margin-top:8px">Ölçüt: alfa ≥ .70 yeterli · .60-.70 sınırda · r &lt; .30 revizyon adayı</p>';
    var heat = '<h2>Ölçekler arası korelasyon</h2>' + heatmap(P.intercorr) + '<p class="muted" style="font-size:14px">Komşu ve hatla bağlı tipler arasında orta düzey ilişki beklenebilir; .60 üzeri ilişki maddelerin ayrışmadığına işaret eder.</p>';
    var details = '<h2>Madde analizi</h2>' + TYPES.map(function (t) { return itemTable('Tip ' + t + ' · ' + tname(t), P.types[t]); }).join('') + INST.map(function (k) { return itemTable(CT.instincts[k].name + ' içgüdüsü', P.instincts[k]); }).join('');
    v.innerHTML = head + warn + table + '<div class="grid2"><div>' + heat + '</div><div>' + details + '</div></div>';
    bindTips(v);
  }
  function itemTable(title, st) {
    var rows = st.items.map(function (i) {
      var k = i.rit >= 0.3 ? 'good' : i.rit >= 0.2 ? 'warn' : 'bad';
      return '<tr><td><span class="mono">' + i.id + (i.rev ? ' · ters' : '') + '</span><br>' + esc(i.text) + '</td><td class="num">' + i.mean.toFixed(2) + '</td><td class="num">' + i.sd.toFixed(2) + '</td><td class="num">' + stCell(k, i.rit.toFixed(2)) + '</td><td class="num">' + (i.alphaIfDeleted == null ? '-' : i.alphaIfDeleted.toFixed(2)) + '</td></tr>';
    }).join('');
    return '<details style="border-bottom:1px solid var(--hair);padding:12px 0"><summary style="cursor:pointer" class="d" >' + esc(up(title)) + ' <span class="mono">alfa ' + (st.alpha == null ? '-' : st.alpha.toFixed(2)) + '</span></summary><div class="tablewrap" style="margin-top:10px"><table><thead><tr><th>Madde</th><th class="num">Ort.</th><th class="num">SS</th><th class="num">r</th><th class="num">Çıkarılırsa alfa</th></tr></thead><tbody>' + rows + '</tbody></table></div></details>';
  }
  function heatmap(M) {
    if (!M) return '';
    var cs = 40, off = 30, W = off + cs * 9 + 4, out = '<svg class="chart" viewBox="0 0 ' + W + ' ' + (W + 40) + '" role="img" aria-label="Ölçekler arası korelasyon matrisi">';
    TYPES.forEach(function (a, i) {
      out += '<text x="' + (off + i * cs + cs / 2) + '" y="22" text-anchor="middle" class="dtxt" style="font-size:16px">' + a + '</text>';
      out += '<text x="' + (off - 10) + '" y="' + (off + i * cs + cs / 2 + 6) + '" text-anchor="end" class="dtxt" style="font-size:16px">' + a + '</text>';
      TYPES.forEach(function (b, j) {
        var r = M[i][j], x = off + j * cs, y = off + i * cs;
        var col = isNaN(r) ? 'var(--fog)' : r >= 0 ? 'color-mix(in oklab, var(--red) ' + Math.round(Math.min(1, r) * 100) + '%, var(--sheet))' : 'color-mix(in oklab, var(--ink) ' + Math.round(Math.min(1, -r) * 100) + '%, var(--sheet))';
        out += '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="' + (cs - 2) + '" height="' + (cs - 2) + '" fill="' + (i === j ? 'url(#p-dot)' : col) + '" data-tip="' + esc('Tip ' + a + ' · Tip ' + b + '<br>r = ' + (isNaN(r) ? '-' : r.toFixed(2))) + '"/>';
      });
    });
    var ly = off + cs * 9 + 22;
    out += '<text x="' + off + '" y="' + ly + '" class="mtxt">-1</text><rect x="' + (off + 22) + '" y="' + (ly - 10) + '" width="44" height="12" style="fill:var(--ink)"/><rect x="' + (off + 68) + '" y="' + (ly - 10) + '" width="44" height="12" style="fill:var(--sheet);stroke:var(--fog)"/><rect x="' + (off + 114) + '" y="' + (ly - 10) + '" width="44" height="12" style="fill:var(--red)"/><text x="' + (off + 166) + '" y="' + ly + '" class="mtxt">+1</text>';
    return out + '</svg>';
  }

  /* ---------- yöntem ---------- */
  function renderAbout() {
    var p = E.params;
    $('#v-hakkinda').innerHTML = '<div class="about"><h1 class="wipe">Yön<span class="red">tem</span></h1>' +
      '<h2>Kullanım ilkeleri</h2><ul class="list r"><li>Sonuç bir öz-değerlendirmedir; tanı değildir.</li><li>İşe alım, terfi veya eleme kararında tek başına kullanılmamalıdır.</li><li>Kurum içinde uygulanacaksa katılımcılar önceden bilgilendirilmeli ve açık rızaları alınmalıdır.</li><li>Profil, kişinin kendi değerlendirmesi ve bir görüşmeyle birlikte okunmalıdır.</li></ul>' +
      '<h2>Envanterin yapısı</h2><p>Envanter dört bölümden oluşur. <b>Motivasyon</b> bölümünde her tip için 12 ifade bulunur: temel arzu, temel korku, dikkat odağı ve davranışsal ifade boyutlarında üçer madde; her tipte iki madde ters kodludur. <b>İkili seçimler</b> bölümünde dokuz tipin olası 36 eşleşmesinin her biri bir kez, sosyal açıdan benzer çekicilikte iki ifadeyle karşılaştırılır. <b>Enerji yönü</b> bölümü kendini koruma, sosyal ve birebir içgüdülerini dokuzar maddeyle ölçer. Ek olarak altı tutarlılık ve iki dikkat maddesi vardır. Maddeler her katılımcı için farklı sırada sunulur.</p>' +
      '<h2>Puanlama</h2><div class="formula">motivasyon(t) = (ortalama(madde, ters kodlu düzeltilmiş) - 1) / 4 x 100<br>zorunlu_secim(t) = puan(t) / 16 x 100<br>bilesik(t) = ' + p.W_LIKERT + ' x z(motivasyon) + ' + p.W_FC + ' x z(zorunlu_secim)   (z: kişi içi standart puan)<br>ana tip = en yüksek bileşik puan · güven: fark ≥ ' + p.GAP_NET + ' net, ≥ ' + p.GAP_ORTA + ' orta, altı belirsiz<br>kanat = komşu iki tipten yüksek olan (fark &lt; ' + p.WING_BAL + ' ise dengeli)</div>' +
      '<p style="margin-top:14px">Geçerlilik kontrolleri: tutarlılık çiftleri arasındaki fark, dikkat maddeleri, art arda aynı yanıt dizisi, genel onaylama eğilimi, yanıt yayılımı ve madde başına süre. Bir uyarı güven düzeyini bir basamak düşürür; ciddi bir sorun profili belirsiz olarak işaretler.</p>' +
      '<h2>Sınırlar</h2><p>Enneagram üzerine yapılan araştırmalar güvenirlik ve geçerlilik konusunda karışık sonuçlar vermektedir; kanat ve hat kavramlarının bilimsel desteği sınırlıdır. Bu envanterin henüz Türkiye norm örneklemi yoktur, sonuçlar kişi içi (ipsatif) bir profildir. Puanlama motoru sentetik yanıtlayıcılarla test edilmiştir; bu test motorun doğru çalıştığını gösterir, ölçeğin gerçek kişilerdeki geçerliliğini göstermez.</p>' +
      '<h2>Gizlilik</h2><p>Uygulama hiçbir sunucuya bağlanmaz; analitik, çerez, dış yazı tipi veya üçüncü taraf kod içermez. Yanıtlar yalnız bu tarayıcının yerel depolamasında tutulur ve aşağıdan silinebilir. Sonuç dosyasını kiminle paylaşacağınıza siz karar verirsiniz. Ekip panelindeki kayıtlar yalnız açık sekmenin belleğinde durur. Sayfa GitHub Pages üzerinden sunulur; bu hizmet, her web sitesinde olduğu gibi, sayfayı açan cihazın IP adresi gibi standart sunucu kayıtlarını kendi tarafında tutabilir. Uygulamayı geliştiren kişi bu kayıtlara erişmez; yanıtlarınız bu kayıtlara hiç girmez.</p>' +
      '<div class="row"><button class="btn danger" id="wipe">' + icon('trash') + 'Bu cihazdaki tüm verilerimi sil</button></div>' +
      '<h2>Lisans</h2><p>Kaynak kod MIT, maddeler ve yorum metinleri Creative Commons Atıf 4.0 (CC BY 4.0) lisansı ile paylaşılır. Tüm maddeler ve metinler bu proje için özgün olarak yazılmıştır; ticari envanterlerin (RHETI, iEQ9, KEPTI, WEPSS) maddeleri kullanılmamıştır.</p>' +
      '<h2>Kaynaklar</h2><ul class="list" style="font-size:14px"><li>Hook, J. N., Hall, T. W., Davis, D. E., Van Tongeren, D. R., &amp; Conner, M. (2021). The Enneagram: A systematic review of the literature and directions for future research. Journal of Clinical Psychology, 77(4), 865-883.</li><li>ISO 10667-1/-2: İş ve kurum ortamında kişilerin değerlendirilmesi hizmetleri.</li><li>International Test Commission. Guidelines on Test Use.</li></ul>' +
      '<h2>Kaynak kodu</h2><p class="muted" style="font-size:14px">Meraklısı için: <a href="https://github.com/onurguntepe/enneagram" rel="noopener noreferrer" target="_blank">github.com/onurguntepe/enneagram</a></p></div>';
    $('#wipe').addEventListener('click', function () {
      if (!confirm('Bu cihazdaki yarım kalan envanter ve son rapor silinecek. Bu işlem geri alınamaz. Devam edilsin mi?')) return;
      store.del(K_SESSION); store.del(K_LAST); S = null; current = null; team = []; toast('Bu cihazdaki tüm veriler silindi.');
    });
  }

  /* ---------- tema ---------- */
  function applyTheme(t) { if (t) document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme'); }
  function initTheme() {
    applyTheme(store.get(K_THEME));
    $('#themeBtn').addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      var nx = cur === 'dark' ? 'light' : 'dark'; applyTheme(nx); store.set(K_THEME, nx); if (fig3ds.length) route();
    });
  }

  tipEl = $('#tip');
  initTheme();
  window.addEventListener('hashchange', route);
  route();
})();
