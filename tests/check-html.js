#!/usr/bin/env node
/* Vérifie le fichier HTML mono-fichier de la Moulinette EAP :
   1. syntaxe (node --check) de chaque bloc <script> inline ;
   2. tous les ids référencés en JS existent dans le HTML ;
   3. régression logique minimale sur le routeur Gemini (extraction des fonctions + harnais à stubs).
   Usage : node tests/check-html.js   (depuis la racine du dépôt) */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const htmlFile = fs.readdirSync(root).find(f => f.endsWith('.html') && fs.readFileSync(path.join(root, f), 'utf8').includes('APP_VERSION'));
if (!htmlFile) { console.error('FAIL: aucun fichier HTML avec APP_VERSION trouvé à la racine'); process.exit(1); }
const src = fs.readFileSync(path.join(root, htmlFile), 'utf8');
console.log('Fichier testé :', htmlFile);

let failures = 0;
const ok = (c, m) => { if (c) console.log('ok: ' + m); else { console.error('FAIL: ' + m); failures++; } };

// --- 1. syntaxe des blocs inline ---
const blocks = [...src.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
ok(blocks.length >= 7, `blocs <script> inline trouvés : ${blocks.length}`);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eap-check-'));
blocks.forEach((b, i) => {
  const f = path.join(tmp, `block${i}.js`);
  fs.writeFileSync(f, b);
  const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
  ok(r.status === 0, `node --check bloc ${i}` + (r.status !== 0 ? ' -> ' + r.stderr.split('\n')[0] : ''));
});

// --- 2. ids JS -> HTML ---
const idsDefined = new Set([...src.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
const dynamic = new Set(['print-options420', 'quality-panel', 'quality-toggle', 'compare-go', 'toasts432', 'cmdk432', 'cmdk-input432', 'cmdk-list432', 'hero-go432', 'hero-faq432', 'hero-oneclick438', 'hero-demo439', 'eap-settings410', 'eap-work410', 'assistant-switch420']); // créés en JS
const used = new Set();
for (const m of src.matchAll(/\$\('([^']+)'\)/g)) used.add(m[1]);
for (const m of src.matchAll(/getElementById\("([^"]+)"\)/g)) used.add(m[1]);
for (const m of src.matchAll(/getElementById\('([^']+)'\)/g)) used.add(m[1]);
const missing = [...used].filter(u => !idsDefined.has(u) && !dynamic.has(u));
ok(missing.length === 0, 'ids JS tous présents dans le HTML' + (missing.length ? ' -> manquants: ' + missing.join(',') : ''));

// --- 2b. v5.5.3 : bandeau « RAPPORT PARTIEL » câblé dans les deux chemins d'export (Word + rapport PDF/HTML) ---
const bannerCalls=(src.match(/window\.exportBanner553\(\)/g)||[]).length;
ok(src.includes('window.exportBanner553=function')&&bannerCalls>=2,'v5.5.3 : bandeau RAPPORT PARTIEL défini et injecté dans wordExport ET le heading du rapport (appels: '+bannerCalls+')');
ok(src.includes('sec-progress553')&&src.includes('chaplist553')&&src.includes('prog553-head'),'v5.5.3 : zone de résultats progressifs présente (sec-progress553/chaplist553/prog553-head)');

// --- 3. régression logique du routeur ---
function extract(name, text) {
  const re = new RegExp('(?:^|\\n)([ \\t]*(?:async )?function ' + name + '\\()');
  const m = re.exec(text);
  if (!m) throw new Error('fonction introuvable: ' + name);
  const start = m.index + m[0].length - m[1].length; // début de la déclaration (indentation comprise)
  const i = text.indexOf('(', m.index + m[0].length - 1);
  const j = text.indexOf('{', i);
  let depth = 0, k = j;
  for (;;) {
    const c = text[k];
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) break; }
    k++;
  }
  return text.slice(start, k + 1);
}
const block0 = blocks.find(b => b.includes('const SYS')) || blocks[0]; // bloc principal de l'app
const names = ['indexDailyQuota', 'quotaInfo', 'nextGeminiQuotaDay', 'geminiRetryDelay', 'geminiDisposition', 'geminiCooldown439', 'geminiWait', 'geminiCandidates', 'providerMode427', 'providerLabel427', 'ghPat427', 'modelProvider427', 'provLabel427', 'anyKeyConfigured427', 'routeGemini', 'persistGeminiState439', 'restoreGeminiState439', 'geminiRecord439'];
const funcs = names.map(n => extract(n, block0));
const harness = `
var ctrl=null, lastGeminiCall=0, manualGemini430='';
let geminiPaceBoost439=0, geminiGlobalPauseUntil439=0;
var verifiedGeminiModels=['gemini-3.8-flash','gemini-3.5-flash-lite'];
const geminiAvailability=new Map(), geminiWorkingModel=new Map(), geminiFailures430=new Map(), geminiObservations439=new Map();
let autoFlag=true;
const localStorage={store:{},getItem(k){return k in this.store?this.store[k]:null},setItem(k,v){this.store[k]=String(v)},removeItem(k){delete this.store[k]}};
const $=id=>({value:id==='indexpace'?'0':'',checked:id==='gfb'?autoFlag:false,textContent:'',hidden:false});
const geminiKeys439=()=>['AIzaTESTKEY1234567890'], keyBlacklist439=new Map();
const GH_MODELS_RETIRED_434=true, GH_RETIRED_MSG434='GitHub Models retiré le 30/07/2026', GH_MODELS_DEFAULT427=['openai/gpt-4o'];
const quotaContext=()=>{}, geminiNotice=()=>{}, renderGeminiHealth439=()=>{};
const ensureGeminiModel=async()=>'gemini-3.8-flash', c01Await437=async x=>x;
const window={};
${funcs.join('\n')}
const assert=(c,m)=>{if(!c){console.error('FAIL: '+m);process.exit(1);}else console.log('ok: '+m);};
(async()=>{
 assert(geminiDisposition(new TypeError('Failed to fetch'))==='network','TypeError -> network');
 assert(geminiDisposition({status:429,message:'q',data:{error:{details:[{violations:[{quotaId:'GenerateRequestsPerMinutePerProjectPerModel'}]}]}}})==='rate','429 per-model -> rate');
 assert(geminiDisposition({status:429,message:'q',data:{error:{details:[{violations:[{quotaId:'GenerateRequestsPerDay'}]}]}}})==='daily','429 per-day -> daily');
 assert(geminiDisposition({status:503,message:'x'})==='transient','503 -> transient');
 assert(geminiDisposition({status:404,message:'models/x'})==='unavailable','404 -> unavailable');
 assert(geminiDisposition({status:401,message:'bad key'})==='fatal','401 -> fatal');
 assert(geminiCooldown439('network',1,0)===2000,'cooldown network f1 -> 2s');
 assert(geminiCooldown439('rate',1,0)===15000,'cooldown rate f1 -> 15s');
 geminiAvailability.clear();geminiFailures430.clear();lastGeminiCall=0;geminiGlobalPauseUntil439=0;autoFlag=true;
 let calls=[];
 const r=await routeGemini('index',async(m)=>{calls.push(m);if(m==='gemini-3.8-flash'){const e=new Error('overloaded');e.status=503;throw e;}return {text:'OK'};});
 assert(r.result.text==='OK'&&calls.length===2,'relais auto sur 503 : 1 appel/modele puis relais');
 let threw=null,calls2=0;const t0=Date.now();
 try{await routeGemini('index',async()=>{calls2++;throw new TypeError('Failed to fetch');});}catch(e){threw=e;}
 assert(threw&&threw.fatal===true&&geminiGlobalPauseUntil439>Date.now(),'surcharge globale -> pause globale memorisee');
 const c2=calls2,t1=Date.now();let threw2=null;
 try{await routeGemini('index',async()=>{calls2++;return {text:'X'};});}catch(e){threw2=e;}
 assert(threw2&&calls2===c2&&Date.now()-t1<1000,'court-circuit pendant la pause : 0 appel, <1s');
 console.log('HARNESS DONE');
})().catch(e=>{console.error('HARNESS ERROR',e);process.exit(1);});
`;
const hf = path.join(tmp, 'harness.js');
fs.writeFileSync(hf, harness);
const hr = spawnSync(process.execPath, [hf], { encoding: 'utf8', timeout: 120000 });
process.stdout.write(hr.stdout || '');
process.stderr.write(hr.stderr || '');
ok(hr.status === 0, 'harnais logique routeur Gemini');

// --- 4. libs locales (warning non bloquant : fallback CDN) ---
for (const f of ['lib/pdf.min.js', 'lib/pdf.worker.min.js', 'lib/xlsx.full.min.js', 'lib/jszip.min.js']) {
  if (fs.existsSync(path.join(root, f))) console.log('ok: lib locale présente: ' + f);
  else console.warn('warn: ' + f + ' absent — lancer tools/fetch-libs.sh (fallback CDN actif)');
}

// --- 5. moteur GF/NR : régression déterministe des C01, sans navigateur ni IA ---
const c01 = spawnSync(process.execPath, ['--test', path.join(root,'tests/c01-712-unit.cjs')], {encoding:'utf8',timeout:30000});
process.stdout.write(c01.stdout||'');process.stderr.write(c01.stderr||'');
ok(c01.status===0,'régression chronologie C01 / projections GF/NR v7.1.2');

console.log(failures === 0 ? 'ALL CHECKS PASSED' : `${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
