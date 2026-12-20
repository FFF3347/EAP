// Moteur C01 de RÉFÉRENCE de la MoulinetteRetraiteIEG (https://github.com/FFF3347/MoulinetteRetraiteIEG),
// extrait tel quel de son index.html (const P, const D2, branche k==='c01' de ext(), et la
// consolidation de nr() : C01S[suffixe] puis mp = NR MAX par mois) — utilisé UNIQUEMENT pour le
// cross-check CI sur des données 100 % SYNTHÉTIQUES : mêmes textes en entrée -> mêmes
// résultats historiques attendus des deux moteurs. Aucune donnée RH réelle.
'use strict';
const P = s => parseFloat(String(s).replace(/\s/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'));
const D2 = s => { const [a, b, c] = s.split(/[-/]/); return new Date(+c, b - 1, +a); };

function moulinetteExtraitC01(t) { // branche k==='c01' de ext(k,t,o) de la Moulinette
  const sfx = (t.match(/\bE\d{5}\b[^A-Za-z]{0,12}(?:[MF]\s+)?(A[A-Z])\b/) || [])[1];
  const steps = [], now = new Date();
  for (const x of t.matchAll(/(?<!\d)(\d{2}-\d{4})\s+.{0,170}?\[[A-Z]\]\s+\d{4}\s+(\d{1,2})\s*-\s*(\d{2,3})\s+\d{2}\s/g)) {
    const [mm, yy] = x[1].split('-');
    if (new Date(+yy, mm - 1, 1) <= now) steps.push([x[1], +x[3]]);
  }
  return { sfx: sfx || '?', steps };
}

function moulinetteNr(texts) { // consolidation de nr() : dernier fichier par suffixe de contrat, puis mp[q] = max NR du mois
  const C01S = {};
  for (const t of texts) { const c = moulinetteExtraitC01(t); if (c.steps.length) C01S[c.sfx] = c; }
  const keys = Object.keys(C01S).sort();
  const mk = s => { const [m, y] = s.split('-'); return +y + (+m - 1) / 12; };
  const mp = {};
  keys.forEach(k => C01S[k].steps.forEach(([s, v]) => { const x = mk(s), q = x.toFixed(3); if (!mp[q] || v > mp[q].y) mp[q] = { x, y: v, k }; }));
  const pts = Object.values(mp).sort((a, c) => a.x - c.x);
  return { points: pts, nrs: pts.map(p => p.y), contrats: keys };
}

module.exports = { moulinetteNr, moulinetteExtraitC01, P, D2 };
