const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const appFile = fs.readdirSync(root).find(f => /^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$/.test(f));
const appUrl = '/' + appFile;
const KEY = 'CLE-FICTIVE-TEST-0123456789abcdef'; // fictive, format non détectable
const { moulinetteNr } = require('./fixtures/moulinette-c01-ref'); // moteur MoulinetteRetraiteIEG extrait tel quel (cross-check, données synthétiques uniquement)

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
  await page.goto(appUrl);
  await page.waitForTimeout(900);
});

// ---------- jeu de données SYNTHÉTIQUE commun, lisible par les DEUX moteurs (format C01 Moulinette : MM-YYYY ... [X] AAAA GF - NR EC ) ----------
// Cas de référence du cahier des charges : janv 2004 NR 100 (AA) · mars 2010 NR 120 (AA) · juin 2020 NR 145 (AA) · juin 2020 NR 150 (AB, nouveau contrat) · juin 2024 NR 155 (AB)
const C01_AA = 'Fiche C01 fictive — contrat E12345 AA\nédition du 01/06/2025\n01-2004 embauche [A] 2004 08 - 100 01 \n03-2010 avancement [A] 2010 09 - 120 02 \n06-2020 avancement [A] 2020 10 - 145 03 ';
const C01_AB = 'Fiche C01 fictive — contrat E12345 AB\nédition du 01/06/2025\n06-2020 prise de fonction [B] 2020 11 - 150 04 \n06-2024 avancement [B] 2024 11 - 155 05 ';
const C01_AB_SANS_2024 = C01_AB.split('\n').slice(0, 3).join('\n'); // sans l'événement juin 2024
const C01_AC = 'Fiche C01 fictive — contrat E12345 AC\nédition du 01/06/2026\n06-2025 avancement [C] 2025 12 - 158 06 ';
const C01_AB_BAISSE = 'Fiche C01 fictive — contrat E12345 AB\nédition du 01/06/2026\n06-2020 prise de fonction [B] 2020 11 - 150 04 \n06-2024 avancement [B] 2024 11 - 140 05 '; // baisse réelle documentée du NR

async function pushRef(page, opts) {
  opts = opts || {};
  await page.evaluate((A) => {
    const mk = (id, name, year, text) => ({ id, type: 'Fiche C01', year, name, pdfFile: null, text, short: false, unsure: false, alias: '' });
    const o = A.opts, AA = A.C01_AA, AB = A.C01_AB, AB2 = A.C01_AB_SANS_2024, AC = A.C01_AC, BAI = A.C01_AB_BAISSE;
    if (o.monoLigne) {
      docs.push(mk('C01AA', 'C01 AA fictive.pdf', '2025', AA.replace(/\n/g, ' ')));
      docs.push(mk('C01AB', 'C01 AB fictive.pdf', '2025', (o.sans2024 ? AB2 : AB).replace(/\n/g, ' ')));
      return;
    }
    if (o.sans2024) docs.push(mk('C01AB', 'C01 AB fictive.pdf', '2025', AB2));
    else docs.push(mk('C01AB', 'C01 AB fictive.pdf', '2025', AB));
    if (o.contrat3) docs.push(mk('C01AC', 'C01 AC fictive.pdf', '2026', AC));
    if (o.baisse) docs.push(mk('C01AB2', 'C01 AB baisse fictive.pdf', '2026', BAI));
    if (o.ordreInverse) docs.unshift(mk('C01AA', 'C01 AA fictive.pdf', '2025', AA));
    else docs.push(mk('C01AA', 'C01 AA fictive.pdf', '2025', AA));
    if (o.double) docs.push(mk('C01AA2', 'C01 AA fictive.pdf', '2025', AA)); // même fichier importé deux fois
  }, { opts, C01_AA, C01_AB, C01_AB_SANS_2024, C01_AC, C01_AB_BAISSE });
}

// ---------- n°337 : cas de référence multi-C01 + cross-check Moulinette (GO/NO GO : aucune divergence inexpliquée) ----------
test('v7.1.1 n°337 — cas de référence (2004 NR100 AA · 2010 NR120 AA · 2020-06 NR145 AA · 2020-06 NR150 AB · 2024 NR155 AB) : chronologie consolidée 100→120→150→155, chaînage des contrats, 145 écarté par succession AA→AB (pas par NR max) ; IDENTIQUE au moteur Moulinette sur les mêmes sources', async ({ page }) => {
  await pushRef(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const E = window.__EAP681;
    const chro = E.gfnrChronologie681();
    const rows = E.gfnrRows681();
    const obs = E.gfnrObs681(rows);
    return {
      calls: window.__calls,
      nrs: chro.points.map(p => +p.NR).filter(Boolean),
      obsNrs: obs.map(r => +r.NR),
      contrats: chro.chaine.map(c => c.contrat),
      nbSupersedes: chro.nbSupersedes,
      nbDocsUniques: chro.nbDocsUniques,
      pts: chro.points.map(p => ({ d: p.date.date, nr: p.NR, c: p.contrat, amb: !!p.ambigue })),
    };
  });
  const ref = moulinetteNr([C01_AA, C01_AB]).nrs;
  console.log('V711-337', JSON.stringify({ r, moulinette: ref }));
  expect(appFile).toMatch(/AssistRH-v7_1_1\.html$/);
  expect(r.calls).toBe(0);
  expect(r.nrs).toEqual([100, 120, 150, 155]);       // 100 → 120 → 150 → 155 (succession de contrats établie)
  expect(r.obsNrs).toEqual([100, 120, 150, 155]);
  expect(r.contrats).toEqual(['AA', 'AB']);
  expect(r.nbSupersedes).toBe(1);                    // seule la lecture 145 de l'ancien contrat AA est écartée
  expect(r.nbDocsUniques).toBe(2);
  expect(r.pts.find(p => p.d.startsWith('2020-06')).nr).toBe('150'); // juin 2020 = contrat AB actif, pas 145
  expect(r.pts.every(p => !p.amb)).toBe(true);
  expect(r.nrs).toEqual(ref);                        // GO/NO GO : identique à la MoulinetteRetraiteIEG sur les mêmes sources
});

// ---------- n°338 : sans l'événement 2024, le dernier NR confirmé est 150 (et non 145) ----------
test('v7.1.1 n°338 — sans l’événement juin 2024 : dernier NR confirmé = 150 (contrat AB), jamais 145 (ancien contrat AA) ; identique Moulinette', async ({ page }) => {
  await pushRef(page, { sans2024: true });
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const obs = E.gfnrObs681(E.gfnrRows681());
    return { obsNrs: obs.map(x => +x.NR), last: obs.length ? +obs[obs.length - 1].NR : null, date: obs.length ? obs[obs.length - 1].date.date : null };
  });
  const ref = moulinetteNr([C01_AA, C01_AB_SANS_2024]).nrs;
  console.log('V711-338', JSON.stringify({ r, moulinette: ref }));
  expect(r.obsNrs).toEqual([100, 120, 150]);
  expect(r.last).toBe(150);                          // 150 et non 145
  expect(r.date.startsWith('2020-06')).toBe(true);
  expect(r.obsNrs).toEqual(ref);
});

// ---------- n°339 : 3+ C01, imports inversés -> même chronologie ; identique Moulinette ----------
test('v7.1.1 n°339 — 3 C01 (AA, AB, AC) importées dans l’ordre inverse : même chronologie 100→120→150→155→158, quel que soit l’ordre d’import ; identique Moulinette', async ({ page }) => {
  await pushRef(page, { contrat3: true, ordreInverse: true });
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const chro = E.gfnrChronologie681();
    return { nrs: chro.points.map(p => +p.NR).filter(Boolean), contrats: chro.chaine.map(c => c.contrat), obs: E.gfnrObs681(E.gfnrRows681()).map(x => +x.NR) };
  });
  const ref = moulinetteNr([C01_AC, C01_AB, C01_AA]).nrs; // même ordre inversé côté Moulinette
  console.log('V711-339', JSON.stringify({ r, moulinette: ref }));
  expect(r.nrs).toEqual([100, 120, 150, 155, 158]);
  expect(r.contrats).toEqual(['AA', 'AB', 'AC']);
  expect(r.obs).toEqual([100, 120, 150, 155, 158]);
  expect(r.nrs).toEqual(ref);
});

// ---------- n°340 : même fichier importé deux fois -> une seule lecture, aucun doublon ----------
test('v7.1.1 n°340 — même fichier C01 importé deux fois : dédupliqué par empreinte (2 lectures -> 1), aucune point en double, séquence inchangée ; identique Moulinette', async ({ page }) => {
  await pushRef(page, { double: true });
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const chro = E.gfnrChronologie681();
    const obs = E.gfnrObs681(E.gfnrRows681());
    return { nrs: chro.points.map(p => +p.NR).filter(Boolean), nbDocs: chro.nbDocs, nbDocsUniques: chro.nbDocsUniques, obs: obs.map(x => +x.NR), nbPts: chro.points.length };
  });
  const ref = moulinetteNr([C01_AA, C01_AA, C01_AB]).nrs;
  console.log('V711-340', JSON.stringify({ r, moulinette: ref }));
  expect(r.nbDocs).toBe(3);
  expect(r.nbDocsUniques).toBe(2);                   // le doublon de fichier est fondu
  expect(r.nbPts).toBe(4);                           // aucun mois en double
  expect(r.obs).toEqual([100, 120, 150, 155]);
  expect(r.obs).toEqual(ref);
});

// ---------- n°341 : PDF dont le texte est extrait sur UNE SEULE ligne -> même chronologie ; identique Moulinette ----------
test('v7.1.1 n°341 — PDF mono-ligne (tout le texte sur une seule ligne) : parsing identique, séquence 100→120→150→155 ; identique Moulinette sur le même texte mono-ligne', async ({ page }) => {
  await pushRef(page, { monoLigne: true });
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const chro = E.gfnrChronologie681();
    return { nrs: chro.points.map(p => +p.NR).filter(Boolean), obs: E.gfnrObs681(E.gfnrRows681()).map(x => +x.NR), pts: chro.points.map(p => p.date.date + ':' + p.NR) };
  });
  const ref = moulinetteNr([C01_AA.replace(/\n/g, ' '), C01_AB.replace(/\n/g, ' ')]).nrs;
  console.log('V711-341', JSON.stringify({ r, moulinette: ref }));
  expect(r.obs).toEqual([100, 120, 150, 155]);
  expect(r.pts).toEqual(['2004-01:100', '2010-03:120', '2020-06:150', '2024-06:155']);
  expect(r.obs).toEqual(ref);
});

// ---------- n°342 : C01 anciennes exclues du filtre annuel du RAPPORT mais présentes dans le périmètre du SIMULATEUR ----------
test('v7.1.1 n°342 — périmètre : le simulateur lit TOUTES les C01 du dossier actif (y compris une C01 ancienne exclue du filtre annuel 2020-2026 du rapport) ; la différence de périmètre est affichée dans « Sources et hypothèses »', async ({ page }) => {
  await page.evaluate(() => {
    docs.push({ id: 'C01OLD', type: 'Fiche C01', year: '2012', name: 'C01 AA ancienne fictive.pdf', pdfFile: null, text: 'Fiche C01 fictive — contrat E12345 AA\nDate de naissance : 12/05/1985\n01/09/2008 embauche GF 8 NR 100 échelon 1\n01/03/2012 avancement GF 9 NR 112 échelon 2', short: false, unsure: false, alias: '' });
  });
  await pushRef(page);
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    document.getElementById('yrs').value = '2020-2026'; // filtre annuel du rapport
    const rowsRapport = careerLevels433();               // périmètre rapport = pick() filtré
    const rowsSimu = E.gfnrRows681();                   // périmètre simulateur = dossier entier
    const chro = E.gfnrChronologie681();
    E.renderGfnr681();
    const html = document.getElementById('gfnr-panel681').innerHTML;
    return {
      rapportA2008: rowsRapport.some(x => String(x.date.date).startsWith('2008')),
      simuA2008: rowsSimu.some(x => String(x.date.date).startsWith('2008')),
      simuNrs: E.gfnrObs681(rowsSimu).map(x => +x.NR),
      nbFichiers: chro.nbDocsUniques,
      perimetreAffiche: html.includes('toutes les fiches C01 du dossier actif') && html.includes('filtre annuel'),
      htmlExtrait: html.slice(0, 200),
    };
  });
  console.log('V711-342', JSON.stringify(r));
  expect(r.rapportA2008).toBe(false);                 // le rapport (filtre 2020-2026) exclut la C01 de 2008
  expect(r.simuA2008).toBe(true);                      // le simulateur, lui, la lit (dossier actif entier)
  expect(r.simuNrs).toEqual([100, 100, 120, 112, 150, 155]); // 6 obs : 2004, 2008, 2010, 2012, 2020-06 (AB), 2024
  expect(r.simuNrs.length).toBe(6);
  expect(r.nbFichiers).toBe(3);
  expect(r.perimetreAffiche).toBe(true);              // la différence de périmètre est indiquée, à la demande
});

// ---------- n°343 : conflit chronologique non résolu (même contrat, même mois, NR différents, pas d'édition différente) -> SIGNALÉ, exclu des projections, jamais présenté comme fiable ----------
test('v7.1.1 n°343 — conflit non résolu (AA · 2020-06 : 145 vs 150, même année, sans date d’édition) : point ambigu signalé, exclu des observations/projections, note affichée ; la Moulinette arbitre par max (150) = divergence EXPLIQUÉE et documentée, jamais copiée', async ({ page }) => {
  await page.evaluate(() => {
    const NL = String.fromCharCode(10);
    const v1 = 'Fiche C01 fictive — contrat E12345 AA' + NL + '01-2004 embauche [A] 2004 08 - 100 01 ' + NL + '06-2020 avancement [A] 2020 10 - 145 03 ';
    const v2 = 'Fiche C01 fictive — contrat E12345 AA' + NL + '01-2004 embauche [A] 2004 08 - 100 01 ' + NL + '06-2020 avancement [A] 2020 10 - 150 03 ';
    docs.push(
      { id: 'C01V1', type: 'Fiche C01', year: '2020', name: 'C01 AA v1 fictive.pdf', pdfFile: null, text: v1, short: false, unsure: false, alias: '' },
      { id: 'C01V2', type: 'Fiche C01', year: '2020', name: 'C01 AA v2 fictive.pdf', pdfFile: null, text: v2, short: false, unsure: false, alias: '' }
    );
  });
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const chro = E.gfnrChronologie681();
    const rows = E.gfnrRows681();
    const obs = E.gfnrObs681(rows);
    E.renderGfnr681();
    const html = document.getElementById('gfnr-panel681').innerHTML;
    const p = chro.points.find(p => p.date.date.startsWith('2020-06'));
    return {
      amb: p && p.ambigue, alternatives: p && p.alternatives, pending: rows.find(x => x.date.date.startsWith('2020-06')).NRPending,
      obsNrs: obs.map(x => +x.NR), // 2020-06 exclu : [100]
      note: html.includes('non résolu') && html.includes('145') && html.includes('150'),
    };
  });
  const ref = moulinetteNr([
    'Fiche C01 fictive — contrat E12345 AA\n01-2004 embauche [A] 2004 08 - 100 01 \n06-2020 avancement [A] 2020 10 - 145 03 ',
    'Fiche C01 fictive — contrat E12345 AA\n01-2004 embauche [A] 2004 08 - 100 01 \n06-2020 avancement [A] 2020 10 - 150 03 '
  ]).nrs;
  console.log('V711-343', JSON.stringify({ r, moulinetteMax: ref }));
  expect(r.amb).toBe(true);                            // ambiguïté signalée
  expect(r.alternatives.sort()).toEqual(['145', '150']);
  expect(r.pending).toBe(true);
  expect(r.obsNrs).toEqual([100]);                   // le mois conflictuel n'est PAS projeté comme fiable
  expect(r.note).toBe(true);                          // affiché à la demande dans « Sources et hypothèses »
  expect(ref).toEqual([100, 150]);                   // la Moulinette prend le max (150) : arbitrage différent, documenté — EAP ne le copie pas
});

// ---------- n°344 : baisse réelle documentée du NR conservée + historique incomplet (1 obs) ----------
test('v7.1.1 n°344 — baisse réelle documentée du NR (150 -> 140, même contrat) : conservée dans l’historique et les projections (jamais exclue comme « baisse ») ; identique Moulinette ; historique incomplet (1 obs) = historique seul, aucune projection', async ({ page }) => {
  await pushRef(page, { baisse: true });
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const rows = E.gfnrRows681();
    const obs = E.gfnrObs681(rows);
    const car = E.projectionCarriere681(rows);
    // historique incomplet : un seul document, une seule observation
    docs.length = 0;
    docs.push({ id: 'C01U', type: 'Fiche C01', year: '2026', name: 'C01 unique fictive.pdf', pdfFile: null, text: 'Fiche C01 fictive\nDate de naissance : 12/05/1985\n01/03/2024 avancement GF 11 NR 137 échelon 5', short: false, unsure: false, alias: '' });
    const rows1 = E.gfnrRows681();
    const chart1 = E.gfnrChart681(rows1, { birth: '1985-05-12', age: 64 });
    const car1 = E.projectionCarriere681(rows1);
    return {
      obsNrs: obs.map(x => +x.NR), last: +obs[obs.length - 1].NR, pente: car && car.pente,
      nb1: rows1.length, car1null: car1 === null, histSeul: chart1.includes('historique seul') && chart1.indexOf('stroke-dasharray="6 4"') < 0,
    };
  });
  const ref = moulinetteNr([C01_AA, C01_AB_BAISSE]).nrs;
  console.log('V711-344', JSON.stringify({ r, moulinette: ref }));
  expect(r.obsNrs).toEqual([100, 120, 150, 140]);     // la baisse 150 -> 140 est un fait documenté, conservé
  expect(r.last).toBe(140);
  expect(r.obsNrs).toEqual(ref);                       // identique Moulinette
  expect(r.nb1).toBe(1);
  expect(r.car1null).toBe(true);
  expect(r.histSeul).toBe(true);
});

// ---------- n°345 : éditions successives d’une même C01 (même contrat AA, même mois, NR différents, dates d’édition différentes) -> édition la plus récente gagne, PAS d’ambiguïté ----------
test('v7.1.1 n°345 — éditions successives d’une même C01 AA (2020-06 : 145 édition 2023 vs 150 édition 2025) : la plus récente (150) l’emporte par date d’édition — jamais par ordre d’import ; pas d’ambiguïté ; identique Moulinette (dernier fichier par contrat)', async ({ page }) => {
  await page.evaluate(() => {
    const NL = String.fromCharCode(10);
    const v1 = 'Fiche C01 fictive — contrat E12345 AA' + NL + 'édition du 01/01/2023' + NL + '01-2004 embauche [A] 2004 08 - 100 01 ' + NL + '06-2020 avancement [A] 2020 10 - 145 03 ';
    const v2 = 'Fiche C01 fictive — contrat E12345 AA' + NL + 'édition du 01/06/2025' + NL + '01-2004 embauche [A] 2004 08 - 100 01 ' + NL + '06-2020 avancement [A] 2020 10 - 150 03 ';
    docs.push(
      { id: 'C01E1', type: 'Fiche C01', year: '2023', name: 'C01 AA édition 2023 fictive.pdf', pdfFile: null, text: v1, short: false, unsure: false, alias: '' },
      { id: 'C01E2', type: 'Fiche C01', year: '2025', name: 'C01 AA édition 2025 fictive.pdf', pdfFile: null, text: v2, short: false, unsure: false, alias: '' }
    );
  });
  const r = await page.evaluate(() => {
    const E = window.__EAP681;
    const chro = E.gfnrChronologie681();
    const p = chro.points.find(p => p.date.date.startsWith('2020-06'));
    return { nrs: chro.points.map(p => +p.NR).filter(Boolean), amb: p && p.ambigue, nr2020: p && p.NR, obs: E.gfnrObs681(E.gfnrRows681()).map(x => +x.NR) };
  });
  const ref = moulinetteNr([
    'Fiche C01 fictive — contrat E12345 AA\nédition du 01/01/2023\n01-2004 embauche [A] 2004 08 - 100 01 \n06-2020 avancement [A] 2020 10 - 145 03 ',
    'Fiche C01 fictive — contrat E12345 AA\nédition du 01/06/2025\n01-2004 embauche [A] 2004 08 - 100 01 \n06-2020 avancement [A] 2020 10 - 150 03 '
  ]).nrs;
  console.log('V711-345', JSON.stringify({ r, moulinette: ref }));
  expect(r.nr2020).toBe('150');                        // édition la plus récente
  expect(r.amb).toBe(false);                           // résolu par date d'édition : pas d'ambiguïté
  expect(r.obs).toEqual([100, 150]);
  expect(r.obs).toEqual(ref);
});

// ---------- n°346 : cohérence simulateur / synthèse du rapport / projection434 (moteur rapport) — 0 appel IA ----------
test('v7.1.1 n°346 — cohérence : simulateur, synthèse « Simulateur GF/NR (indicatif) » du rapport et projection434 utilisent la MÊME chronologie consolidée (dernier NR 155) ; 0 appel IA', async ({ page }) => {
  await pushRef(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const E = window.__EAP681;
    const sig = dossierSignature();
    const st = readLocal410('eap434-projection', {}) || {}; st[sig] = { enabled: true, age: 64, birth: '1985-05-12' }; writeLocal410('eap434-projection', st);
    const rows = E.gfnrRows681();
    const obs = E.gfnrObs681(rows);
    const synth = E.gfnrSyntheseHtml681();
    const p434 = projection434(rows);
    E.renderGfnr681();
    const html = document.getElementById('gfnr-panel681').innerHTML;
    return {
      calls: window.__calls,
      lastObs: obs.length ? +obs[obs.length - 1].NR : null,
      synthA155: synth.includes('NR 155'), synthSim: synth.includes('Simulateur GF/NR'),
      p434ok: !!p434 && p434.lastNR === 155, p434est: p434 && Math.round(p434.estimate),
      htmlDernier: html.includes('NR 155') && html.includes('au 2024-06'),
      htmlCoherent: html.includes('Cohérent avec le rapport'),
      htmlPerimetre: html.includes('toutes les fiches C01 du dossier actif'),
    };
  });
  console.log('V711-346', JSON.stringify(r));
  expect(r.calls).toBe(0);
  expect(r.lastObs).toBe(155);
  expect(r.synthA155).toBe(true);
  expect(r.synthSim).toBe(true);
  expect(r.p434ok).toBe(true);                         // projection434 (rapport) sur les mêmes lignes consolidées
  expect(r.htmlDernier).toBe(true);
  expect(r.htmlCoherent).toBe(true);
  expect(r.htmlPerimetre).toBe(true);
});

// ---------- n°347 : correctif v7.0.1 résiduel — migration par ancien id (hash sans compétences) sécurisée ----------
test('v7.1.1 n°347 — parcFusionner670 : repli sur l’ancien id (hash sans compétences) -> transfert UNIQUEMENT si rapprochement multi-critères confirmé (compétence identique) ; compétence DIFFÉRENTE = aucun transfert, cas ambigu signalé, ancienne décision jamais écrasée', async ({ page }) => {
  const r = await page.evaluate(() => {
    const E67 = window.__EAP670;
    const s1 = { origine: 'deterministe', type: 'formation', action: 'Action fictive migration 711', interet: 'sécurité des chantiers', resultat: 'taux 100 %', moyens: 'formation tutorat', echeance: '2027-12-31', justification: 'j fictive', competences: ['CPT-TR-1'] };
    const idL = E67.parcIdStable670(s1, false); // ancien hash (sans compétences) d'une sauvegarde v7.0.0
    parcSaveRole670({ suggestions: [Object.assign({ id: idL, statut: 'retenue', dateStatut: '2026-01-01' }, s1)], historique: [] });
    // 1) même compétence, action reformulée : la migration conserve la décision (comportement attendu)
    const fOK = E67.parcFusionner670([Object.assign({}, s1, { action: s1.action + ' (reformulé)' })]);
    // 2) compétence DIFFÉRENTE : l'ancien id matche (hash sans compétences identique) mais AUCUN transfert
    const s2 = Object.assign({}, s1, { competences: ['CPT-TR-2'] });
    const fKo = E67.parcFusionner670([s2]);
    const ancien = parcLoad670().suggestions.find(x => x.id === idL);
    return {
      legacyId: idL,
      okId: fOK[0].id, okStatut: fOK[0].statut,                       // migration légitime : décision conservée
      koId: fKo[0].id, koStatut: fKo[0].statut, koAmb: !!fKo[0].rapprochementAmbigu,
      ancienStatut: ancien && ancien.statut,                          // l'ancienne décision n'est pas écrasée
    };
  });
  console.log('V711-347', JSON.stringify(r));
  expect(r.okId).toBe(r.legacyId);                     // cas identique : migration non destructive
  expect(r.okStatut).toBe('retenue');
  expect(r.koId).not.toBe(r.legacyId);                 // compétence différente : PAS de transfert sur l'ancien id
  expect(r.koStatut).not.toBe('retenue');
  expect(r.koAmb).toBe(true);                         // soumis à validation humaine
  expect(r.ancienStatut).toBe('retenue');              // ancienne décision intacte
});

// ---------- n°348 : cibles numériques en séquence ordonnée (rôle compris) ----------
test('v7.1.1 n°348 — parcNumsOK681 : « 3 sur 4 » ≠ « 4 sur 3 » (ordre/rôle différents = objectifs différents) ; « 2 sur 4 » = « 2/4 » ; un seul côté chiffré = donnée manquante', async ({ page }) => {
  const r = await page.evaluate(() => {
    const N = window.__EAP670.parcNumsOK681;
    return {
      ordreDiff: N('taux 3 sur 4 chantiers', 'taux 4 sur 3 chantiers'),   // false : séquence différente
      memeOrdre: N('taux 2 sur 4 chantiers', 'taux 2/4 chantiers'),       // true
      cibleDiff: N('taux 2 sur 4 chantiers', 'taux 3 sur 4 chantiers'),   // false
      identique: N('taux de couverture 100 %', '100 %'),                  // true
      vide: N('', ''), unSeul: N('aucun chiffre', '4 chantiers'),            // true / false (donnée manquante = pas une preuve)
    };
  });
  console.log('V711-348', JSON.stringify(r));
  expect(r.ordreDiff).toBe(false);
  expect(r.memeOrdre).toBe(true);
  expect(r.cibleDiff).toBe(false);
  expect(r.identique).toBe(true);
  expect(r.vide).toBe(true);
  expect(r.unSeul).toBe(false);
});

// ---------- n°349 : graphique / tableau / simulateur cohérents sur la même chronologie multi-C01 ; 0 appel IA ; dossier vide ----------
test('v7.1.1 n°349 — cohérence graphique/tableau/panneau (mêmes observations consolidées, 4 points) ; dossier vide = message adapté ; 0 appel IA', async ({ page }) => {
  const r0 = await page.evaluate(() => {
    const E = window.__EAP681;
    const c = E.gfnrChart681([], { birth: '1985-05-12', age: 64 });
    return { vide: c.includes('Aucun NR documenté dans les C01 du dossier') };
  });
  await pushRef(page);
  const r = await page.evaluate(() => {
    window.__calls = 0;
    const E = window.__EAP681;
    const rows = E.gfnrRows681();
    const el = E.gfnrEligible681(rows, '1985-05-12', 64);
    const chart = E.gfnrChart681(rows, { birth: '1985-05-12', age: 64 });
    const tab = E.gfnrTableau681(rows, { birth: '1985-05-12', age: 64 });
    E.renderGfnr681();
    const html = document.getElementById('gfnr-panel681').innerHTML;
    const circles = (chart.match(/<circle /g) || []).length;
    return {
      calls: window.__calls, nbObs: el.obs.length, obs: el.obs.map(o => +o.NR), circles,
      tabA: tab.includes('60 ans') && tab.includes('62 ans') && tab.includes('64 ans'),
      chartProj: chart.includes('stroke-dasharray="6 4"'),
      panneau: html.includes('Graphique') && html.includes('gfnr-tab681'),
      viewBox: chart.includes('viewBox="0 0 480 400"'), // acquis v7.1.0 conservé (pleine largeur)
    };
  });
  console.log('V711-349', JSON.stringify({ r0, r }));
  expect(r0.vide).toBe(true);
  expect(r.calls).toBe(0);
  expect(r.nbObs).toBe(4);
  expect(r.obs).toEqual([100, 120, 150, 155]);
  expect(r.circles).toBe(4);                            // un point par mois consolidé
  expect(r.tabA).toBe(true);
  expect(r.chartProj).toBe(true);
  expect(r.panneau).toBe(true);
  expect(r.viewBox).toBe(true);
});

// ---------- n°350 : UX sanctuarisée — 5 onglets, accès direct simulateur, phrase exacte, scrollHeight page entière mesuré (non-régression v7.1.0) ----------
test('v7.1.1 n°350 — UX inchangée : 5 onglets, bouton « Simulateur GF/NR » accueil + Mon évolution, phrase exacte « Le passé est utile pour éclairer l’avenir », aucun nouveau menu ; scrollHeight de la page entière mesuré par onglet (référence non-régression)', async ({ page }) => {
  await pushRef(page);
  const r = await page.evaluate(() => {
    const onglets = [...document.querySelectorAll('.tabs [data-tab]')].map(b => b.getAttribute('data-tab'));
    const E = window.__EAP681;
    E.renderGfnr681();
    const scroll = {};
    for (const t of ['accueil', 'dossier', 'analyser', 'evopro', 'reglages']) {
      document.querySelector('.tabs [data-tab="' + t + '"]').click();
      scroll[t] = document.documentElement.scrollHeight; // défilement RÉEL de la page entière
    }
    return {
      onglets,
      btnAccueil: !!document.getElementById('gfnr-accueil681'),
      btnEvopro: !!document.getElementById('gfnr-open681'),
      panneau: !!document.getElementById('gfnr-panel681'),
      devise: (document.getElementById('sec-parcours670') || { textContent: '' }).textContent,
      scroll,
      nbMenus: document.querySelectorAll('.tabs [data-tab]').length,
    };
  });
  console.log('V711-350', JSON.stringify(r));
  expect(r.onglets).toEqual(['accueil', 'dossier', 'analyser', 'evopro', 'reglages']);
  expect(r.nbMenus).toBe(5);                           // aucun nouveau menu / sous-menu / écran de paramétrage
  expect(r.btnAccueil).toBe(true);
  expect(r.btnEvopro).toBe(true);
  expect(r.panneau).toBe(true);
  expect(r.devise).toContain('Le passé est utile pour éclairer l’avenir');
  for (const t of Object.keys(r.scroll)) expect(r.scroll[t]).toBeGreaterThan(0);
});
