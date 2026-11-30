/*
 * Enneagram Profil Envanteri — puanlama ve psikometri motoru
 * Kod lisansı: MIT. Ağ isteği yapmaz; yalnız verilen yanıt nesnesi üzerinde çalışır.
 */
(function (g) {
  'use strict';
  var IT = g.ENNEA_ITEMS, CT = g.ENNEA_CONTENT;
  var TYPES = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  var INST = ['KK', 'SO', 'BB'];
  var W_LIKERT = 0.7, W_FC = 0.3;
  var GAP_NET = 0.75, GAP_ORTA = 0.35, WING_BAL = 0.2;

  function mean(a) { return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : NaN; }
  function sd(a) { var m = mean(a); return a.length > 1 ? Math.sqrt(a.reduce(function (s, x) { return s + (x - m) * (x - m); }, 0) / (a.length - 1)) : 0; }
  function zs(map) {
    var v = TYPES.map(function (t) { return map[t]; }), m = mean(v), s = sd(v) || 1, o = {};
    TYPES.forEach(function (t) { o[t] = (map[t] - m) / s; });
    return o;
  }
  function round(x, d) { var p = Math.pow(10, d || 0); return Math.round(x * p) / p; }
  function centerOf(t) { return [8, 9, 1].indexOf(t) >= 0 ? 'beden' : [2, 3, 4].indexOf(t) >= 0 ? 'kalp' : 'zihin'; }
  function wrap(t) { return t < 1 ? 9 : t > 9 ? 1 : t; }

  function likertVal(it, raw) { return it.rev ? 6 - raw : raw; }

  /* Tek bir yanıt setini puanlar.
   * resp = { answers: {id: değer}, order?: [id...], durationMs?: sayı, meta?: {...} } */
  function score(resp) {
    var A = resp.answers || {};
    var res = { version: IT.version, likert: {}, facets: {}, fc: {}, composite: {}, z: {} };

    // A — Likert tip ölçekleri
    var answeredPerType = {};
    TYPES.forEach(function (t) {
      var vals = [], fac = { a: [], k: [], d: [], i: [] };
      IT.likert.forEach(function (it) {
        if (it.type !== t) return;
        var raw = A[it.id];
        if (typeof raw !== 'number') return;
        var v = likertVal(it, raw);
        vals.push(v); fac[it.facet].push(v);
      });
      answeredPerType[t] = vals.length;
      var m = mean(vals);
      res.likert[t] = vals.length ? round((m - 1) / 4 * 100, 1) : null;
      res.facets[t] = {};
      Object.keys(fac).forEach(function (f) { res.facets[t][f] = fac[f].length ? round((mean(fac[f]) - 1) / 4 * 100, 1) : null; });
    });

    // B — Zorunlu seçim
    var fcPts = {}, fcN = 0;
    TYPES.forEach(function (t) { fcPts[t] = 0; });
    IT.forced.forEach(function (p) {
      var x = A[p.id];
      if (typeof x !== 'number' || x === 0) return;
      fcN++;
      if (x < 0) fcPts[p.a.type] += -x; else fcPts[p.b.type] += x;
    });
    TYPES.forEach(function (t) { res.fc[t] = fcN ? round(fcPts[t] / 16 * 100, 1) : null; });

    // Bileşik skor (kişi içi z)
    var lMap = {}, fMap = {};
    TYPES.forEach(function (t) { lMap[t] = res.likert[t] == null ? 0 : res.likert[t]; fMap[t] = res.fc[t] == null ? 0 : res.fc[t]; });
    var zL = zs(lMap), zF = fcN >= 18 ? zs(fMap) : null;
    TYPES.forEach(function (t) {
      res.z[t] = { likert: round(zL[t], 3), fc: zF ? round(zF[t], 3) : null };
      res.composite[t] = round(zF ? W_LIKERT * zL[t] + W_FC * zF[t] : zL[t], 3);
    });

    var ranked = TYPES.slice().sort(function (a, b) { return res.composite[b] - res.composite[a] || lMap[b] - lMap[a]; });
    res.ranked = ranked;
    res.primary = ranked[0];
    res.gap = round(res.composite[ranked[0]] - res.composite[ranked[1]], 3);

    // Kanat
    var t0 = res.primary, wl = wrap(t0 - 1), wr = wrap(t0 + 1);
    var wing = res.composite[wl] >= res.composite[wr] ? wl : wr;
    res.wing = { type: wing, key: t0 + 'w' + wing, balanced: Math.abs(res.composite[wl] - res.composite[wr]) < WING_BAL, other: wing === wl ? wr : wl };

    // Tritype: her merkezden en yüksek tip, güce göre sıralı
    var tri = ['beden', 'kalp', 'zihin'].map(function (c) {
      return CT.centers[c].types.slice().sort(function (a, b) { return res.composite[b] - res.composite[a]; })[0];
    }).sort(function (a, b) { return res.composite[b] - res.composite[a]; });
    res.tritype = tri;

    // Merkez ve grup ortalamaları (Likert yüzdesi üzerinden)
    function groupAvg(groups) {
      var o = {};
      Object.keys(groups).forEach(function (k) { o[k] = round(mean(groups[k].types.map(function (t) { return lMap[t]; })), 1); });
      return o;
    }
    res.centers = groupAvg(CT.centers);
    res.hornevian = groupAvg(CT.hornevian);
    res.harmonic = groupAvg(CT.harmonic);
    res.lines = { stress: CT.lines.stress[t0], growth: CT.lines.growth[t0] };

    // C — İçgüdüler
    res.instinct = {};
    INST.forEach(function (k) {
      var vals = IT.instinct.filter(function (it) { return it.inst === k && typeof A[it.id] === 'number'; })
        .map(function (it) { return likertVal(it, A[it.id]); });
      res.instinct[k] = vals.length ? round((mean(vals) - 1) / 4 * 100, 1) : null;
    });
    var stack = INST.slice().sort(function (a, b) { return (res.instinct[b] || 0) - (res.instinct[a] || 0); });
    res.stack = stack;
    res.instinctGap = round((res.instinct[stack[0]] || 0) - (res.instinct[stack[1]] || 0), 1);
    res.subtype = stack[0] + '-' + t0;

    // D — Geçerlilik
    res.validity = validity(resp, answeredPerType);

    // Güven düzeyi
    var lvl = res.gap >= GAP_NET ? 2 : res.gap >= GAP_ORTA ? 1 : 0;
    if (res.validity.status === 'dikkat') lvl = Math.max(0, lvl - 1);
    if (res.validity.status === 'supheli') lvl = 0;
    res.confidence = ['belirsiz', 'orta', 'net'][lvl];
    return res;
  }

  function validity(resp, answeredPerType) {
    var A = resp.answers || {}, flags = [];
    // Tutarlılık
    var diffs = [];
    IT.consistency.forEach(function (c) {
      if (typeof A[c.id] === 'number' && typeof A[c.pair] === 'number') diffs.push(Math.abs(A[c.id] - A[c.pair]));
    });
    var cMean = diffs.length ? mean(diffs) : 0, cBig = diffs.filter(function (d) { return d >= 3; }).length;
    var cons = cMean <= 1 && cBig === 0 ? 'iyi' : (cMean <= 1.5 && cBig <= 1 ? 'orta' : 'zayif');
    if (cons === 'orta') flags.push({ level: 1, code: 'tutarlilik', text: 'Benzer anlamlı ifadelere verilen yanıtlarda kısmi tutarsızlık var.' });
    if (cons === 'zayif') flags.push({ level: 2, code: 'tutarlilik', text: 'Benzer anlamlı ifadelere belirgin biçimde farklı yanıtlar verilmiş.' });

    // Dikkat
    var att = IT.attention.map(function (a) { return A[a.id] === a.expect; });
    var attFail = att.filter(function (x) { return !x; }).length;
    if (attFail === 1) flags.push({ level: 1, code: 'dikkat', text: 'Dikkat kontrol maddelerinden biri beklenen şekilde yanıtlanmamış.' });
    if (attFail === 2) flags.push({ level: 2, code: 'dikkat', text: 'İki dikkat kontrol maddesi de beklenen şekilde yanıtlanmamış.' });

    // Likert ham değerler (sunum sırasıyla)
    var likIds = IT.likert.map(function (i) { return i.id; });
    var order = (resp.order && resp.order.length ? resp.order : likIds).filter(function (id) { return /^[LVD]/.test(id) && typeof A[id] === 'number'; });
    var run = 1, maxRun = order.length ? 1 : 0;
    for (var i = 1; i < order.length; i++) {
      if (A[order[i]] === A[order[i - 1]]) { run++; if (run > maxRun) maxRun = run; } else run = 1;
    }
    if (maxRun >= 12) flags.push({ level: 2, code: 'tekduze', text: 'Art arda ' + maxRun + ' maddeye aynı yanıt verilmiş.' });

    var raws = likIds.filter(function (id) { return typeof A[id] === 'number'; }).map(function (id) { return A[id]; });
    var acq = mean(raws), spread = sd(raws);
    if (acq > 4.3) flags.push({ level: 1, code: 'onaylama', text: 'Yanıtlar genel olarak "katılıyorum" yönünde yığılmış (ortalama ' + round(acq, 2) + ').' });
    if (acq < 1.7) flags.push({ level: 1, code: 'reddetme', text: 'Yanıtlar genel olarak "katılmıyorum" yönünde yığılmış (ortalama ' + round(acq, 2) + ').' });
    if (spread < 0.6 && raws.length) flags.push({ level: 1, code: 'dar', text: 'Yanıtlar dar bir aralıkta toplanmış; tipler arası ayrışma zayıf olabilir.' });

    // Süre
    var total = IT.likert.length + IT.consistency.length + IT.attention.length + IT.forced.length + IT.instinct.length;
    var perItem = resp.durationMs ? resp.durationMs / total : null;
    if (perItem != null && perItem < 2000) flags.push({ level: 1, code: 'hiz', text: 'Madde başına ortalama ' + round(perItem / 1000, 1) + ' saniye; okumadan yanıtlama olasılığı var.' });

    // Eksik
    var answered = Object.keys(A).filter(function (k) { return typeof A[k] === 'number'; }).length;
    var lowType = Object.keys(answeredPerType).filter(function (t) { return answeredPerType[t] < 8; });
    if (lowType.length) flags.push({ level: 2, code: 'eksik', text: 'Bazı tiplerde yeterli madde yanıtlanmamış (Tip ' + lowType.join(', ') + ').' });

    var maxLvl = flags.reduce(function (m, f) { return Math.max(m, f.level); }, 0);
    var nWarn = flags.filter(function (f) { return f.level === 1; }).length;
    var status = maxLvl === 2 || nWarn >= 3 ? 'supheli' : maxLvl === 1 ? 'dikkat' : 'gecerli';
    return {
      status: status, flags: flags,
      consistency: { mean: round(cMean, 2), large: cBig, level: cons },
      attention: { passed: att.length - attFail, total: att.length },
      longestRun: maxRun, acquiescence: round(acq || 0, 2), spread: round(spread || 0, 2),
      secondsPerItem: perItem != null ? round(perItem / 1000, 1) : null,
      answered: answered, total: total
    };
  }

  /* Psikometri: Cronbach alfa, düzeltilmiş madde-toplam korelasyonu, madde istatistikleri */
  function corr(x, y) {
    var mx = mean(x), my = mean(y), sx = 0, sy = 0, sxy = 0;
    for (var i = 0; i < x.length; i++) { var a = x[i] - mx, b = y[i] - my; sxy += a * b; sx += a * a; sy += b * b; }
    return sx && sy ? sxy / Math.sqrt(sx * sy) : NaN;
  }
  function variance(a) { var s = sd(a); return s * s; }
  function scaleStats(items, responses) {
    // Yalnız tüm maddeleri yanıtlanmış kişiler
    var rows = responses.map(function (r) {
      var A = r.answers || {};
      var row = items.map(function (it) { return typeof A[it.id] === 'number' ? likertVal(it, A[it.id]) : null; });
      return row.indexOf(null) >= 0 ? null : row;
    }).filter(Boolean);
    var n = rows.length, k = items.length;
    if (n < 3) return { n: n, alpha: null, items: [] };
    var cols = items.map(function (_, j) { return rows.map(function (r) { return r[j]; }); });
    var totals = rows.map(function (r) { return r.reduce(function (s, x) { return s + x; }, 0); });
    var sumVar = cols.reduce(function (s, c) { return s + variance(c); }, 0), totVar = variance(totals);
    var alpha = totVar ? (k / (k - 1)) * (1 - sumVar / totVar) : null;
    var itemStats = items.map(function (it, j) {
      var rest = rows.map(function (r, i) { return totals[i] - r[j]; });
      var restTot = totals.map(function (t, i) { return t - rows[i][j]; });
      // alfa (madde çıkarılırsa)
      var sv = sumVar - variance(cols[j]), tv = variance(restTot);
      var aDel = tv ? ((k - 1) / (k - 2)) * (1 - sv / tv) : null;
      return { id: it.id, text: it.text, rev: !!it.rev, mean: round(mean(cols[j]), 2), sd: round(sd(cols[j]), 2),
        rit: round(corr(cols[j], rest), 3), alphaIfDeleted: aDel == null ? null : round(aDel, 3) };
    });
    return { n: n, k: k, alpha: alpha == null ? null : round(alpha, 3), items: itemStats };
  }
  function psychometrics(responses) {
    var out = { n: responses.length, types: {}, instincts: {}, intercorr: null };
    TYPES.forEach(function (t) { out.types[t] = scaleStats(IT.likert.filter(function (i) { return i.type === t; }), responses); });
    INST.forEach(function (k) { out.instincts[k] = scaleStats(IT.instinct.filter(function (i) { return i.inst === k; }), responses); });
    if (responses.length >= 3) {
      var scores = responses.map(function (r) { return score(r).likert; });
      out.intercorr = TYPES.map(function (a) {
        return TYPES.map(function (b) { return round(corr(scores.map(function (s) { return s[a]; }), scores.map(function (s) { return s[b]; })), 2); });
      });
    }
    return out;
  }

  /* Sentetik yanıtlayıcı üretici (demo ve test içindir; gerçek veri değildir) */
  function rng(seed) {
    // mulberry32; tohum önce karıştırılır ki ardışık tohumlar benzer dizi üretmesin
    var s = Math.imul((seed >>> 0) ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
    function next() {
      s = (s + 0x6d2b79f5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    for (var i = 0; i < 8; i++) next();
    return next;
  }
  function synth(opts) {
    opts = opts || {};
    var r = rng(opts.seed || 7), noise = opts.noise == null ? 0.8 : opts.noise;
    function gauss() { var u = r() || 1e-9, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
    function clamp(x) { return Math.max(1, Math.min(5, Math.round(x))); }
    var t = opts.type || 1 + Math.floor(r() * 9);
    var wing = opts.wing || (r() < 0.5 ? wrap(t - 1) : wrap(t + 1));
    var latent = {};
    TYPES.forEach(function (x) { latent[x] = 2 + r() * 1.2; });
    latent[t] = opts.strength || 4.3; latent[wing] = opts.tie ? latent[t] : Math.max(latent[wing], 3.4);
    var inst = opts.inst || INST[Math.floor(r() * 3)], iLat = {};
    INST.forEach(function (k) { iLat[k] = 2.4 + r() * 0.8; }); iLat[inst] = 4.1;
    var A = {};
    IT.likert.forEach(function (it) { var v = clamp(latent[it.type] + gauss() * noise); A[it.id] = it.rev ? 6 - v : v; });
    IT.consistency.forEach(function (c) { A[c.id] = Math.max(1, Math.min(5, A[c.pair] + (r() < 0.3 ? (r() < 0.5 ? -1 : 1) : 0))); });
    IT.attention.forEach(function (a) { A[a.id] = opts.careless ? 5 : a.expect; });
    IT.forced.forEach(function (p) {
      var d = latent[p.b.type] - latent[p.a.type] + gauss() * 0.6;
      A[p.id] = d > 0 ? (d > 0.8 ? 2 : 1) : (d < -0.8 ? -2 : -1);
    });
    IT.instinct.forEach(function (it) { var v = clamp(iLat[it.inst] + gauss() * noise); A[it.id] = it.rev ? 6 - v : v; });
    if (opts.careless) Object.keys(A).forEach(function (k) { if (/^[LVI]/.test(k)) A[k] = 4; });
    return { answers: A, durationMs: opts.careless ? 150000 : 1800000 + Math.floor(r() * 900000), truth: { type: t, wing: wing, inst: inst }, synthetic: true };
  }

  g.ENNEA_ENGINE = { score: score, psychometrics: psychometrics, synth: synth, centerOf: centerOf, TYPES: TYPES, INST: INST,
    params: { W_LIKERT: W_LIKERT, W_FC: W_FC, GAP_NET: GAP_NET, GAP_ORTA: GAP_ORTA, WING_BAL: WING_BAL } };
})(typeof window !== 'undefined' ? window : globalThis);
