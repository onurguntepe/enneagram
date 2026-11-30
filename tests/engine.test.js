// Çalıştırma: node tests/engine.test.js
'use strict';
require('../src/items.js'); require('../src/content.js'); require('../src/engine.js');
const IT = globalThis.ENNEA_ITEMS, CT = globalThis.ENNEA_CONTENT, E = globalThis.ENNEA_ENGINE;
let fail = 0;
function check(name, cond, info) { console.log((cond ? 'GEÇTİ ' : 'KALDI ') + name + (info ? '  ' + info : '')); if (!cond) fail++; }

// 1. Yapı
const total = IT.likert.length + IT.consistency.length + IT.attention.length + IT.forced.length + IT.instinct.length;
check('toplam madde 179', total === 179, total);
check('Likert 108', IT.likert.length === 108);
E.TYPES.forEach(t => {
  const its = IT.likert.filter(i => i.type === t);
  const fac = ['a', 'k', 'd', 'i'].map(f => its.filter(i => i.facet === f).length);
  check(`Tip ${t}: 12 madde, 4x3 alt boyut, 2 ters`, its.length === 12 && fac.every(n => n === 3) && its.filter(i => i.rev).length === 2, fac.join('/'));
});
const ids = new Set();
[...IT.likert, ...IT.consistency, ...IT.attention, ...IT.forced, ...IT.instinct].forEach(i => ids.add(i.id));
check('kimlikler benzersiz', ids.size === total);
IT.consistency.forEach(c => {
  const p = IT.likert.find(i => i.id === c.pair);
  check(`tutarlılık ${c.id} -> ${c.pair} var ve düz kodlu`, p && !p.rev, p && p.text.slice(0, 50));
});
const fcCount = {}, pairSet = new Set();
IT.forced.forEach(p => { fcCount[p.a.type] = (fcCount[p.a.type] || 0) + 1; fcCount[p.b.type] = (fcCount[p.b.type] || 0) + 1; pairSet.add([p.a.type, p.b.type].sort().join('-')); });
check('zorunlu seçim: her tip 8 kez', E.TYPES.every(t => fcCount[t] === 8), JSON.stringify(fcCount));
check('zorunlu seçim: 36 farklı tip çifti', pairSet.size === 36);
check('içgüdü 3x9', E.INST.every(k => IT.instinct.filter(i => i.inst === k).length === 9));
check('içerik: 9 tip, 18 kanat, 27 alt tip', Object.keys(CT.types).length === 9 && Object.keys(CT.wings).length === 18 && Object.keys(CT.subtypes).length === 27);

// 2. Geri kazanım
const dist = {}; for (let s = 1; s <= 400; s++) { const t = E.synth({ seed: s * 7919 }).truth.type; dist[t] = (dist[t] || 0) + 1; }
check('sentetik üretici 9 tipi dengeli dağıtır (her tip >= 25/400)', E.TYPES.every(t => (dist[t] || 0) >= 25), JSON.stringify(dist));
function recovery(noise, n) {
  let hit = 0, wingHit = 0, instHit = 0, top2 = 0, netWrong = 0;
  for (let s = 1; s <= n; s++) {
    const r = E.synth({ seed: s * 7919 + Math.round(noise * 100), noise });
    const sc = E.score(r);
    if (sc.primary === r.truth.type) hit++;
    if (sc.ranked.slice(0, 2).includes(r.truth.type)) top2++;
    if (sc.primary === r.truth.type && sc.wing.type === r.truth.wing) wingHit++;
    if (sc.stack[0] === r.truth.inst) instHit++;
    if (sc.confidence === 'net' && sc.primary !== r.truth.type) netWrong++;
  }
  return { tip: hit / n, top2: top2 / n, kanat: wingHit / Math.max(hit, 1), icgudu: instHit / n, netHata: netWrong / n };
}
[0.6, 0.8, 1.0, 1.2].forEach(nz => {
  const r = recovery(nz, 400);
  const fmt = Object.entries(r).map(([k, v]) => k + '=' + (v * 100).toFixed(1) + '%').join(' ');
  if (nz === 0.8) {
    check('gürültü 0.8: tip geri kazanımı >= %90', r.tip >= 0.9, fmt);
    check('gürültü 0.8: içgüdü geri kazanımı >= %85', r.icgudu >= 0.85, fmt);
    check('gürültü 0.8: "net" denip yanlış çıkan <= %2', r.netHata <= 0.02, fmt);
  } else console.log('BİLGİ  gürültü ' + nz + ': ' + fmt);
});

// Eşit güçte iki tip: güven endeksi "net" dememeli
let tieNet = 0; for (let s = 1; s <= 200; s++) if (E.score(E.synth({ seed: s * 101, tie: true })).confidence === 'net') tieNet++;
check('eşit iki tipte "net" oranı <= %10', tieNet / 200 <= 0.1, (tieNet / 2) + '%');

// 3. Geçerlilik
const careless = E.score(E.synth({ seed: 3, careless: true }));
check('özensiz yanıtlayıcı "şüpheli" işaretlenir', careless.validity.status === 'supheli', careless.validity.flags.map(f => f.code).join(','));
check('özensiz yanıtlayıcının güveni "belirsiz"', careless.confidence === 'belirsiz');
let okCount = 0;
for (let s = 1; s <= 200; s++) if (E.score(E.synth({ seed: s * 31 })).validity.status === 'gecerli') okCount++;
check('dikkatli sentetik yanıtlayıcıların >= %90\'ı "geçerli"', okCount / 200 >= 0.9, (okCount / 2) + '%');

// 4. Eksik veri ve psikometri
const partial = E.synth({ seed: 11 }); Object.keys(partial.answers).filter(k => k.startsWith('F')).forEach(k => delete partial.answers[k]);
const ps = E.score(partial);
check('zorunlu seçim yoksa yalnız Likert ile puanlar', ps.fc[1] === null && typeof ps.composite[1] === 'number');
const sample = Array.from({ length: 120 }, (_, i) => E.synth({ seed: 1000 + i }));
const pm = E.psychometrics(sample);
const alphas = E.TYPES.map(t => pm.types[t].alpha);
check('psikometri: 9 alfa hesaplanır', alphas.every(a => typeof a === 'number'), alphas.join(' '));
check('psikometri: korelasyon matrisi 9x9', pm.intercorr && pm.intercorr.length === 9 && pm.intercorr[0].length === 9);

console.log(fail ? `\n${fail} kontrol kaldı.` : '\nTüm kontroller geçti.');
process.exit(fail ? 1 : 0);
