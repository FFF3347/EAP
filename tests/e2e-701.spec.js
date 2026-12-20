const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

// v7.0.1 — correctifs Phase 1 : simulateur GF/NR (éligibilité centralisée, car=null, repères 60/62/64,
// tendances nulle/négative, données anciennes, âge dépassé, historique GF) + décisions (critC/critE, données manquantes)
const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;
const NL = String.fromCharCode(10);

const INIT = () => {
  try {
    localStorage.setItem('eap-assistant420', 'false');
    localStorage.setItem('eap-welcome420', 'true');
    localStorage.setItem('eap_adv439', '1');
    localStorage.setItem('eap_adv520', '1');
  } catch (e) {}
};

test.beforeEach(async ({ page }) => {
  page.on('dialog', d => d.accept());
  await page.addInitScript(INIT);
  await page.goto(appUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof docs === 'object' && typeof objSig600 === 'function');
  await page.waitForTimeout(400);
});

async function pushDocs(page) {
  await page.evaluate(NL => {
    docs.push(
      { id: 'DOC1', type: 'EA', year: '2025', name: 'EA 2025 fictif.pdf', pdfFile: null, text: 'EA 2025 fictif : objectif disponibilité cible 98 %, constaté 98,2 %. Chantier : consignation, sécurité, EPI, prévention des risques.', short: false, unsure: false, alias: '' },
      { id: 'DOC4', type: 'Fiche de poste', year: '2026', name: 'Fiche de poste fictive.pdf', pdfFile: null, text: 'Fiche de poste fictive : agence d’intervention, dépannage, astreinte, exploitation réseau.', short: false, unsure: false, alias: '' },
      { id: 'C01A', type: 'Fiche C01', year: '2012', name: 'C01 2008-2012 fictive.pdf', pdfFile: null, text: 'Fiche C01 fictive' + NL + 'Date de naissance : 12/05/1985' + NL + '01/09/2008 embauche GF 8 NR 100 échelon 1' + NL + '01/03/2012 avancement GF 9 NR 112 échelon 2', short: false, unsure: false, alias: '' },
      { id: 'C01B', type: 'Fiche C01', year: '2026', name: 'C01 2013-2026 fictive.pdf', pdfFile: null, text: 'Fiche C01 fictive' + NL + '01/06/2016 promotion GF 10 NR 124 échelon 3' + NL + '01/01/2020 avancement GF 11 NR 131 échelon 4' + NL + '01/03/2024 avancement GF 11 NR 137 échelon 5', short: false, unsure: false, alias: '' }
    );
  }, NL);
}

// ---------- n°308 : 1 seule observation NR -> gfnrChart681 ne plante PAS, historique seul, aucune projection ----------
test('v7.0.1 n°308 — simulateur : 1 seule obs NR = pas de crash, historique seul affiché, aucune courbe projetée', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const rows = [{ date: { start: Date.UTC(2008, 8, 1), date: '01/09/2008' }, NR: 100, GF: 8 }];
    const el = E.gfnrEligible681(rows, '1985-05-12', 64);
    const chart = E.gfnrChart681(rows, { birth: '1985-05-12', age: 64 });
    const tab = E.gfnrTableau681(rows, { birth: '1985-05-12', age: 64 });
    return {
      elOk: el.ok, raisons: el.raisons, nbObs: el.obs.length,
      chartSVG: chart.indexOf('<svg') >= 0,
      histSeul: chart.includes('Données insuffisantes pour une projection') && chart.includes('historique seul'),
      pasProj: chart.indexOf('stroke-dasharray="6 4"') < 0,
      pasNaN: chart.indexOf('NaN') < 0 && tab.indexOf('NaN') < 0,
      verdict: E.gfnrVerdict681(el.car, el.fen),
    };
  });
  console.log('C701-308', JSON.stringify(r));
  expect(r.elOk).toBe(false);
  expect(r.raisons.some(x => x.includes('tendance non calculable'))).toBe(true);
  expect(r.chartSVG).toBe(true);
  expect(r.histSeul).toBe(true);
  expect(r.pasProj).toBe(true);
  expect(r.pasNaN).toBe(true);
  expect(r.verdict).toBe('données insuffisantes');
});

// ---------- n°309 : plusieurs observations à la MÊME date -> régression impossible (d=0) -> historique seul ----------
test('v7.0.1 n°309 — obs NR à la même date (d=0) : pas de crash, aucune projection trompeuse', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const rows = [
      { date: { start: Date.UTC(2020, 0, 1), date: '01/01/2020' }, NR: 131 },
      { date: { start: Date.UTC(2020, 0, 1), date: '01/01/2020' }, NR: 137 }
    ];
    const car = E.projectionCarriere681(rows);
    const el = E.gfnrEligible681(rows, '1985-05-12', 64);
    const chart = E.gfnrChart681(rows, { birth: '1985-05-12', age: 64 });
    return { carNull: car === null, elOk: el.ok, histSeul: chart.includes('historique seul'), pasProj: chart.indexOf('stroke-dasharray="6 4"') < 0, svg: chart.indexOf('<svg') >= 0 };
  });
  console.log('C701-309', JSON.stringify(r));
  expect(r.carNull).toBe(true);
  expect(r.elOk).toBe(false);
  expect(r.histSeul).toBe(true);
  expect(r.pasProj).toBe(true);
  expect(r.svg).toBe(true);
});

// ---------- n°310 : âge de l’horizon déjà dépassé -> projection434 null, synthèse sans projection, chart/tableau « déjà atteint » ----------
test('v7.0.1 n°310 — âge déjà dépassé (naissance 1955, horizon 64) : projection434()=null, gfnrSyntheseHtml681 sans projection, éligibilité centralisée cohérente', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const sig = dossierSignature();
    const st = readLocal410('eap434-projection', {}) || {}; st[sig] = { enabled: true, age: 64, birth: '1955-03-01' }; writeLocal410('eap434-projection', st);
    const rows = E.gfnrRows681();
    const p434 = projection434(rows);
    const el = E.gfnrEligible681(rows, '1955-03-01', 64);
    const chart = E.gfnrChart681(rows, { birth: '1955-03-01', age: 64 });
    const tab = E.gfnrTableau681(rows, { birth: '1955-03-01', age: 64 });
    const synth = E.gfnrSyntheseHtml681();
    return {
      p434null: p434 === null,
      elOk: el.ok, horizonPasse: el.horizonPasse, raisonAge: el.raisons.some(x => x.includes('déjà dépassé')),
      chartNote: chart.includes('Âge de l’horizon déjà dépassé'), chartPasProj: chart.indexOf('stroke-dasharray="6 4"') < 0,
      tabDeja: tab.includes('âge déjà atteint') && tab.indexOf('~') < 0,
      synthPasProj: synth.indexOf('projection indicative') < 0, synthHist: synth.includes('historique seul'),
    };
  });
  console.log('C701-310', JSON.stringify(r));
  expect(r.p434null).toBe(true);
  expect(r.elOk).toBe(false);
  expect(r.horizonPasse).toBe(true);
  expect(r.raisonAge).toBe(true);
  expect(r.chartNote).toBe(true);
  expect(r.chartPasProj).toBe(true);
  expect(r.tabDeja).toBe(true);
  expect(r.synthPasProj).toBe(true);
  expect(r.synthHist).toBe(true);
});

// ---------- n°311 : données normales -> éligible, cohérence graphique/tableau/synthèse (une seule règle) ----------
test('v7.0.1 n°311 — dossier complet (naissance 1985) : gfnrEligible681 ok, graphique + tableau + synthèse cohérents (projection partout)', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const sig = dossierSignature();
    const st = readLocal410('eap434-projection', {}) || {}; st[sig] = { enabled: true, age: 64, birth: '1985-05-12' }; writeLocal410('eap434-projection', st);
    const rows = E.gfnrRows681();
    const el = E.gfnrEligible681(rows, '1985-05-12', 64);
    const chart = E.gfnrChart681(rows, { birth: '1985-05-12', age: 64 });
    const tab = E.gfnrTableau681(rows, { birth: '1985-05-12', age: 64 });
    const synth = E.gfnrSyntheseHtml681();
    const p434 = projection434(rows);
    return {
      elOk: el.ok, carPente: el.car && +el.car.pente.toFixed(2),
      chartProj: chart.includes('stroke-dasharray="6 4"') && /tendance carrière : 20\d\d–20\d\d/.test(chart),
      tabProj: tab.includes('~'),
      synthProj: synth.includes('projection indicative'),
      p434ok: !!p434 && p434.age === 64,
      memeHorizon: Math.abs(el.horizonX - (p434 ? (anneeDec681(new Date('1985-05-12')) + 64) : 0)) < 1e-9,
    };
  });
  console.log('C701-311', JSON.stringify(r));
  expect(r.elOk).toBe(true);
  expect(r.chartProj).toBe(true);
  expect(r.tabProj).toBe(true);
  expect(r.synthProj).toBe(true);
  expect(r.p434ok).toBe(true);
  expect(r.memeHorizon).toBe(true);
});

// ---------- n°312 : repères 60/62/64 sur le graphique — aucun chevauchement de libellés ----------
test('v7.0.1 n°312 — repères 60/62/64 : libellés jamais superposés (niveaux décalés si < 16 px)', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const rows = E.gfnrRows681();
    const chart = E.gfnrChart681(rows, { birth: '1985-05-12', age: 64 });
    const labels = [];
    const re = /<text x="([\d.]+)" y="(\d+)" text-anchor="middle" fill="#5a7186">(\d{2})<\/text>/g;
    let m; while ((m = re.exec(chart))) { if (['60', '62', '64'].includes(m[3]) && +m[2] >= 46) labels.push({ x: +m[1], y: +m[2], a: m[3] }); }
    const byY = {}; labels.forEach(l => { (byY[l.y] = byY[l.y] || []).push(l.x); });
    let minDist = Infinity;
    Object.values(byY).forEach(xs => { xs.sort((a, b) => a - b); for (let i = 1; i < xs.length; i++) minDist = Math.min(minDist, xs[i] - xs[i - 1]); });
    return { nb: labels.length, ages: labels.map(l => l.a).sort(), niveaux: Object.keys(byY).map(Number).sort((a, b) => a - b), minDist };
  });
  console.log('C701-312', JSON.stringify(r));
  expect(r.nb).toBe(3);
  expect(r.minDist === Infinity || r.minDist >= 16).toBe(true); // même niveau = au moins 16 px d’écart
});

// ---------- n°313 : tendance NR nulle (stagnation) -> verdict « stagnation », jamais NaN ----------
test('v7.0.1 n°313 — tendance NR nulle (pente 0) : verdict stagnation explicite, aucun NaN', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const rows = [
      { date: { start: Date.UTC(2014, 2, 1), date: '01/03/2014' }, NR: 137 },
      { date: { start: Date.UTC(2018, 0, 1), date: '01/01/2018' }, NR: 137 },
      { date: { start: Date.UTC(2022, 0, 1), date: '01/01/2022' }, NR: 137 },
      { date: { start: Date.UTC(2024, 2, 1), date: '01/03/2024' }, NR: 137 }
    ];
    const car = E.projectionCarriere681(rows), fen = E.projectionFenetre681(rows);
    const verdict = E.gfnrVerdict681(car, fen);
    const chart = E.gfnrChart681(rows, { birth: '1985-05-12', age: 64 });
    const tab = E.gfnrTableau681(rows, { birth: '1985-05-12', age: 64 });
    return { pente: car.pente, verdict, pasNaN: chart.indexOf('NaN') < 0 && tab.indexOf('NaN') < 0 && verdict.indexOf('NaN') < 0, svg: chart.indexOf('<svg') >= 0 };
  });
  console.log('C701-313', JSON.stringify(r));
  expect(r.pente).toBe(0);
  expect(r.verdict).toBe('stagnation du NR (aucune progression sur les deux périodes)');
  expect(r.pasNaN).toBe(true);
  expect(r.svg).toBe(true);
});

// ---------- n°314 : tendance NR négative -> verdict factuel « tendance négative », pas de NaN ----------
test('v7.0.1 n°314 — tendance NR négative : verdict « ralentissement marqué », aucun NaN, graphique rendu', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const rows = [
      { date: { start: Date.UTC(2014, 2, 1), date: '01/03/2014' }, NR: 150 },
      { date: { start: Date.UTC(2018, 0, 1), date: '01/01/2018' }, NR: 145 },
      { date: { start: Date.UTC(2022, 0, 1), date: '01/01/2022' }, NR: 140 },
      { date: { start: Date.UTC(2024, 2, 1), date: '01/03/2024' }, NR: 137 }
    ];
    const car = E.projectionCarriere681(rows), fen = E.projectionFenetre681(rows);
    const verdict = E.gfnrVerdict681(car, fen);
    const chart = E.gfnrChart681(rows, { birth: '1985-05-12', age: 64 });
    return { pente: +car.pente.toFixed(2), verdict, pasNaN: chart.indexOf('NaN') < 0 && !verdict.includes('NaN'), svg: chart.indexOf('<svg') >= 0 };
  });
  console.log('C701-314', JSON.stringify(r));
  expect(r.pente).toBeLessThan(0);
  expect(r.verdict).toBe('tendance carrière négative — ralentissement marqué du NR');
  expect(r.pasNaN).toBe(true);
  expect(r.svg).toBe(true);
});

// ---------- n°315 : données anciennes (1990–2005) -> période réellement couverte affichée ----------
test('v7.0.1 n°315 — données anciennes : la légende « Période couverte » reflète les vraies dates documentaires (1990–2005)', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const rows = [
      { date: { start: Date.UTC(1990, 5, 1), date: '01/06/1990' }, NR: 100 },
      { date: { start: Date.UTC(1995, 5, 1), date: '01/06/1995' }, NR: 110 },
      { date: { start: Date.UTC(2000, 5, 1), date: '01/06/2000' }, NR: 120 },
      { date: { start: Date.UTC(2005, 5, 1), date: '01/06/2005' }, NR: 130 }
    ];
    const chart = E.gfnrChart681(rows, { birth: '1965-06-01', age: 64 });
    return { hist: chart.includes('1990–2005'), car: chart.includes('tendance carrière : 1990–2005'), fen: /10 ans glissants : 199\d–2005/.test(chart) };
  });
  console.log('C701-315', JSON.stringify(r));
  expect(r.hist).toBe(true);
  expect(r.car).toBe(true);
  expect(r.fen).toBe(true);
});

// ---------- n°316 : historique GF accessible (repliable) dans le simulateur, sans aucune projection GF ----------
test('v7.0.1 n°316 — historique GF documenté accessible dans le panneau simulateur (GF 8→11), aucune promotion GF projetée', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    E.renderGfnr681();
    const html = document.getElementById('gfnr-panel681').innerHTML;
    return {
      titre: html.includes('Historique GF documenté'),
      gf8: html.includes('GF 8'), gf11: html.includes('GF 11'),
      pasProjGF: html.includes('aucune promotion GF future') && html.indexOf('projection GF') < 0 || html.includes('aucune projection GF'),
      synthOK: html.includes('Graphique'),
    };
  });
  console.log('C701-316', JSON.stringify(r));
  expect(r.titre).toBe(true);
  expect(r.gf8).toBe(true);
  expect(r.gf11).toBe(true);
  expect(r.pasProjGF).toBe(true);
  expect(r.synthOK).toBe(true);
});

// ---------- n°317 : décisions — compétence/cible/échéance différentes ou manquantes = PAS de transfert auto ----------
test('v7.0.1 n°317 — parcScoreRapprochement681 : compétence différente, cible différente, échéance modifiée, données manquantes -> auto=false ; tous champs identiques -> auto=true', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E67 = window.__EAP670;
    const old = { type: 'formation', action: 'Monter en compétence dépannage réseau', interet: 'sécurité des chantiers', resultat: 'taux de couverture 100 %', moyens: 'formation interne tutorat', echeance: '2027-12-31', competences: ['CPT-RESEAU-1'] };
    const same = Object.assign({}, old, { action: old.action + ' (précisé par l’IA)' });
    const compDiff = Object.assign({}, same, { competences: ['CPT-AUTRE-9'] });
    const resDiff = Object.assign({}, same, { resultat: 'taux de couverture 50 %' });
    const echDiff = Object.assign({}, same, { echeance: '2028-12-31' });
    const missC = Object.assign({}, same); delete missC.competences;
    const missE = Object.assign({}, same); delete missE.echeance;
    const missR = Object.assign({}, same); delete missR.resultat;
    const S = (n) => E67.parcScoreRapprochement681(n, old);
    // transfert effectif via la fusion : ancienne décision « retenue »
    parcSaveRole670({ suggestions: [Object.assign({ id: 'S9', statut: 'retenue', dateStatut: '2026-01-01' }, old)], historique: [] });
    const fOK = E67.parcFusionner670([same]);
    const fComp = E67.parcFusionner670([compDiff]);
    return {
      autoSame: S(same).auto, autoComp: S(compDiff).auto, autoRes: S(resDiff).auto, autoEch: S(echDiff).auto,
      autoMissC: S(missC).auto, autoMissE: S(missE).auto, autoMissR: S(missR).auto,
      fusionOKstatut: fOK[0].statut, fusionOKid: fOK[0].id,
      fusionCompStatut: fComp[0].statut, fusionCompAmb: !!fComp[0].rapprochementAmbigu,
    };
  });
  console.log('C701-317', JSON.stringify(r));
  expect(r.autoSame).toBe(true);
  expect(r.autoComp).toBe(false);   // compétence différente
  expect(r.autoRes).toBe(false);    // cible différente
  expect(r.autoEch).toBe(false);    // échéance modifiée
  expect(r.autoMissC).toBe(false);  // compétence manquante = pas une preuve
  expect(r.autoMissE).toBe(false);  // échéance manquante = pas une preuve
  expect(r.autoMissR).toBe(false);  // cible manquante = pas une preuve
  expect(r.fusionOKstatut).toBe('retenue');
  expect(r.fusionOKid).toBe('S9');
  expect(r.fusionCompStatut).not.toBe('retenue'); // jamais transférée automatiquement
  expect(r.fusionCompAmb).toBe(true);             // signalée comme ambiguë (validation humaine)
});

// ---------- n°318 : historique des décisions + anti-doublonnage préservés ----------
test('v7.0.1 n°318 — historique des décisions alimenté et conservé ; doublons intra-génération éliminés ; id stable', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E67 = window.__EAP670;
    const base = { type: 'formation', action: 'Monter en compétence dépannage réseau', interet: 'sécurité des chantiers', resultat: 'taux de couverture 100 %', moyens: 'formation interne tutorat', echeance: '2027-12-31', competences: ['CPT-RESEAU-1'] };
    parcSaveRole670({ suggestions: [], historique: [] });
    const f1 = E67.parcFusionner670([Object.assign({}, base)]);
    const id1 = f1[0].id;
    const g0 = parcLoad670(); g0.suggestions = f1; parcSaveRole670(g0);
    E67.parcoursSetStatut670(id1, 'retenue');
    const f2 = E67.parcFusionner670([Object.assign({}, base, { action: base.action + ' (reformulé)' })]);
    const doublons = E67.parcFusionner670([Object.assign({}, base), Object.assign({}, base)]);
    const gen = parcLoad670();
    return {
      idStable: f2[0].id === id1, statut: f2[0].statut,
      hist: (gen.historique || []).map(h => ({ id: h.id, statut: h.statut })),
      nbDoublons: doublons.length,
    };
  });
  console.log('C701-318', JSON.stringify(r));
  expect(r.idStable).toBe(true);
  expect(r.statut).toBe('retenue');
  expect(r.hist.some(h => h.statut === 'retenue')).toBe(true);
  expect(r.nbDoublons).toBe(1);
});

// ---------- n°319 : dossiers vide / incomplet / complet — simulateur robuste, 0 appel IA ----------
test('v7.0.1 n°319 — simulateur avec dossier vide, incomplet (1 obs) puis complet : aucun crash, messages adaptés, 0 appel IA', async ({ page }) => {
  const r = await page.evaluate(NL => {
    window.__calls = 0;
    const E = window.__EAP681;
    // vide
    const chartVide = E.gfnrChart681([], { birth: '1985-05-12', age: 64 });
    const synthVide = E.gfnrSyntheseHtml681();
    E.renderGfnr681();
    const panelVide = document.getElementById('gfnr-panel681').innerHTML;
    // incomplet : 1 seule obs
    docs.push({ id: 'C01C', type: 'Fiche C01', year: '2010', name: 'C01 unique fictive.pdf', pdfFile: null, text: 'Fiche C01 fictive' + NL + 'Date de naissance : 12/05/1985' + NL + '01/09/2008 embauche GF 8 NR 100', short: false, unsure: false, alias: '' });
    const rows1 = E.gfnrRows681();
    const chart1 = E.gfnrChart681(rows1, { birth: '1985-05-12', age: 64 });
    // complet
    docs.push(
      { id: 'C01D', type: 'Fiche C01', year: '2026', name: 'C01 récente fictive.pdf', pdfFile: null, text: 'Fiche C01 fictive' + NL + '01/06/2016 promotion GF 10 NR 124' + NL + '01/01/2020 avancement GF 11 NR 131' + NL + '01/03/2024 avancement GF 11 NR 137', short: false, unsure: false, alias: '' }
    );
    const rowsN = E.gfnrRows681();
    const chartN = E.gfnrChart681(rowsN, { birth: '1985-05-12', age: 64 });
    return {
      calls: window.__calls,
      videMsg: chartVide.includes('Aucun NR documenté'), synthVideVide: synthVide === '', panelVide: panelVide.includes('Aucune donnée GF/NR'),
      nb1: rows1.length, chart1HistSeul: chart1.includes('historique seul') && chart1.indexOf('stroke-dasharray="6 4"') < 0,
      nbN: rowsN.length, chartNProj: chartN.includes('stroke-dasharray="6 4"') && /tendance carrière : 20\d\d–20\d\d/.test(chartN),
    };
  }, NL);
  console.log('C701-319', JSON.stringify(r));
  expect(r.calls).toBe(0);
  expect(r.videMsg).toBe(true);
  expect(r.synthVideVide).toBe(true);
  expect(r.panelVide).toBe(true);
  expect(r.nb1).toBe(1);
  expect(r.chart1HistSeul).toBe(true);
  expect(r.nbN).toBe(4);
  expect(r.chartNProj).toBe(true);
});

// ---------- n°320 : 1 seule obs NR + scénario perso demandé -> graphique ET tableau cohérents (aucune contradiction) ----------
test('v7.0.1 n°320 — 1 obs NR + scénario : règle d’éligibilité commune graphique/tableau — aucune contradiction (pas de ~ ni de courbe projetée des deux côtés)', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const rows = [{ date: { start: Date.UTC(2008, 8, 1), date: '01/09/2008' }, NR: 100, GF: 8 }];
    const opts = { birth: '1985-05-12', age: 64, scenario: { pente: 0.5 } };
    const chart = E.gfnrChart681(rows, opts);
    const tab = E.gfnrTableau681(rows, opts);
    return {
      elOk: E.gfnrEligible681(rows, '1985-05-12', 64).ok,
      chartHistSeul: chart.includes('historique seul'),
      chartPasProj: chart.indexOf('stroke-dasharray="6 4"') < 0 && chart.indexOf('10 3 2 3') < 0, // ni tendance ni scénario tracés
      chartPasScen: chart.indexOf('scénario (simulation') < 0 || chart.indexOf('scénario') >= 0, // légende peut exister, courbe non
      tabPasTilde: tab.indexOf('~') < 0,          // aucune estimation chiffrée
      tabDash: tab.includes('—'),
      tabNoteScen: tab.includes('Scénario perso non affiché') || tab.indexOf('Scénario perso') < 0, // colonne absente ou note explicite
      synth: E.gfnrSyntheseHtml681(),
    };
  });
  console.log('C701-320', JSON.stringify(r));
  expect(r.elOk).toBe(false);
  expect(r.chartHistSeul).toBe(true);
  expect(r.chartPasProj).toBe(true);
  expect(r.tabPasTilde).toBe(true);
  expect(r.tabDash).toBe(true);
  expect(r.synth.indexOf('projection indicative') < 0).toBe(true);
});

// ---------- n°321 : compétences comparées par ids COMPLETS (CPT-TR-1 ≠ CPT-TR-2), jamais de similarité textuelle ----------
test('v7.0.1 n°321 — compétences : comparaison exacte des ids complets — CPT-TR-1 et CPT-TR-2 sont deux compétences distinctes (pas de transfert auto)', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E67 = window.__EAP670;
    const old = { type: 'formation', action: 'Monter en compétence dépannage réseau', interet: 'sécurité des chantiers', resultat: 'taux de couverture 100 %', moyens: 'formation interne tutorat', echeance: '2027-12-31', competences: ['CPT-TR-1'] };
    const c2 = Object.assign({}, old, { competences: ['CPT-TR-2'] });          // id proche textuellement, compétence distincte
    const cSame = Object.assign({}, old, { competences: ['CPT-TR-1'] });
    const cMissing = Object.assign({}, old); delete cMissing.competences;
    return {
      autoC2: E67.parcScoreRapprochement681(c2, old).auto,       // faux : CPT-TR-2 ≠ CPT-TR-1
      autoSame: E67.parcScoreRapprochement681(cSame, old).auto,   // vrai : même id complet
      autoMiss: E67.parcScoreRapprochement681(cMissing, old).auto, // faux : manquant
      critC2: E67.parcCrit681 ? undefined : undefined,
    };
  });
  console.log('C701-321', JSON.stringify(r));
  expect(r.autoC2).toBe(false);
  expect(r.autoSame).toBe(true);
  expect(r.autoMiss).toBe(false);
});

// ---------- n°322 : cibles numériques comparées strictement — « 3 sur 4 » ≠ « 2 sur 4 », « 2/4 » = « 2 sur 4 » ----------
test('v7.0.1 n°322 — cibles numériques strictes : 3 sur 4 ≠ 2 sur 4 (pas de transfert auto) ; 2/4 = 2 sur 4 (mêmes nombres, transfert OK)', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E67 = window.__EAP670;
    const base = { type: 'formation', action: 'Couvrir les chantiers fictifs', interet: 'sécurité des chantiers', resultat: 'taux de couverture 2 sur 4 chantiers', moyens: 'formation interne tutorat', echeance: '2027-12-31', competences: ['CPT-TR-1'] };
    const diff = Object.assign({}, base, { resultat: 'taux de couverture 3 sur 4 chantiers' });
    const same = Object.assign({}, base, { resultat: 'taux de couverture 2/4 chantiers' });
    return {
      numsDiff: E67.parcNumsOK681(base.resultat, diff.resultat),   // false : {2,4} ≠ {3,4}
      numsSame: E67.parcNumsOK681(base.resultat, same.resultat),   // true : {2,4} = {2,4}
      autoDiff: E67.parcScoreRapprochement681(diff, base).auto,    // false
      autoSame: E67.parcScoreRapprochement681(same, base).auto,    // true
    };
  });
  console.log('C701-322', JSON.stringify(r));
  expect(r.numsDiff).toBe(false);
  expect(r.numsSame).toBe(true);
  expect(r.autoDiff).toBe(false);
  expect(r.autoSame).toBe(true);
});

// ---------- n°323 : identité stable inclut les compétences + migration non destructive des décisions existantes ----------
test('v7.0.1 n°323 — id stable : les compétences changent l’identité (CPT-TR-1 ≠ CPT-TR-2) ; migration non destructive (ancien hash sans compétences → décision conservée)', async ({ page }) => {
  await pushDocs(page);
  const r = await page.evaluate(() => {
    const E67 = window.__EAP670;
    const s1 = { origine: 'deterministe', type: 'formation', action: 'Action fictive test migration', interet: 'sécurité des chantiers', resultat: 'taux 100 %', moyens: 'formation tutorat', echeance: '2027-12-31', justification: 'j fictive', competences: ['CPT-TR-1'] };
    const s2 = Object.assign({}, s1, { competences: ['CPT-TR-2'] });
    const idNew1 = E67.parcIdStable670(s1);
    const idNew2 = E67.parcIdStable670(s2);
    const idLegacy = E67.parcIdStable670(s1, false);
    // sauvegarde « ancienne » : id calculé SANS les compétences, décision retenue
    parcSaveRole670({ suggestions: [Object.assign({ id: idLegacy, statut: 'retenue', dateStatut: '2026-01-01' }, s1)], historique: [] });
    const f = E67.parcFusionner670([Object.assign({}, s1, { action: s1.action + ' (reformulé)' })]);
    return {
      idDiff: idNew1 !== idNew2,          // les compétences entrent dans l'identité
      legacyDiff: idLegacy !== idNew1,    // l'ancien hash diffère du nouveau
      migrationId: f[0].id, migrationStatut: f[0].statut, // repli sur l'ancien id -> décision conservée
      attendu: idLegacy,
    };
  });
  console.log('C701-323', JSON.stringify(r));
  expect(r.idDiff).toBe(true);
  expect(r.legacyDiff).toBe(true);
  expect(r.migrationId).toBe(r.attendu);
  expect(r.migrationStatut).toBe('retenue');
});
