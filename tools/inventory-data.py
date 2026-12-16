#!/usr/bin/env python3
"""Inventaire automatique du patrimoine de données d'Assist'RH.

Usage (depuis la racine du dépôt) :
  python3 tools/inventory-data.py --check    # mode CI : exit 1 si dérive entre le scan et docs/data-map/data-map.json
  python3 tools/inventory-data.py --update   # met à jour meta.auto + meta.history (annotations métier PRÉSERVÉES, fusion par id)
  python3 tools/inventory-data.py --docs     # régénère docs/data-map/data-dictionary.md/.csv depuis le JSON
  python3 tools/inventory-data.py --scan     # affiche juste l'inventaire détecté (JSON sur stdout)

Détectable automatiquement : clés localStorage/sessionStorage (appels directs + readLocal410/writeLocal410
+ consts de stockage), bases/stores IndexedDB, domaines & endpoints externes, formats accept=, noms de
téléchargements, APP_VERSION, commit git courant.
Qualification manuelle (jamais écrasée) : exploitation, strategic, sensitivity, consumers, relations,
transforms, quality, potential, recommendations.
"""
import json, os, re, subprocess, sys, csv, io, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DM = os.path.join(ROOT, 'docs', 'data-map')
JSON_PATH = os.path.join(DM, 'data-map.json')
APP_RE = re.compile(r'^(?:LH82SdlM|AssistRH|AssitRH)-[\w.-]+\.html$')
SECRET_RE = re.compile(r'AIza[0-9A-Za-z_\-]{20,}')


def find_app():
    for f in os.listdir(ROOT):
        if APP_RE.match(f):
            return os.path.join(ROOT, f)
    raise SystemExit('fichier app introuvable à la racine')


def git_commit():
    try:
        return subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    except Exception:
        return ''


def scan():
    app = find_app()
    src = open(app, encoding='utf-8').read()
    app_name = os.path.basename(app)
    ver = (re.search(r"APP_VERSION\s*=\s*'([\d.]+)'", src) or [None, ''])[1]

    ls_keys = set(re.findall(r'''localStorage\.(?:setItem|getItem|removeItem)\(\s*["']([^"']+)["']''', src))
    ss_keys = set(re.findall(r'''sessionStorage\.(?:setItem|getItem|removeItem)\(\s*["']([^"']+)["']''', src))
    rw_keys = set(re.findall(r'''(?:readLocal410|writeLocal410)\(\s*["']([^"']+)["']''', src))
    consts = {}
    for name, val in re.findall(r"const\s+([A-Za-z0-9_]+)\s*=\s*'([^']{3,80})'", src):
        if any(t in name.upper() for t in ('KEY', 'STORAGE', 'DB', 'CACHE', 'HISTORY', 'SIG')) and re.match(r'^[a-z0-9_\-]+$', val):
            consts[name] = val
    # clés via variables de type BATCH_KEY+'-'+role etc. : on garde les consts telles quelles
    idb_dbs = set()
    m = re.search(r"INDEX_DB\s*=\s*'([^']+)'", src)
    if m: idb_dbs.add(m.group(1))
    m = re.search(r"OCR_DB\s*=\s*'([^']+)'", src)
    if m: idb_dbs.add(m.group(1))
    for v in re.findall(r"deleteDatabase\(\s*'([^']+)'", src): idb_dbs.add(v)
    if 'webllm' in src and 'useIndexedDBCache' in src: idb_dbs.add('webllm (cache poids)')
    idb_stores = set(re.findall(r"createObjectStore\(\s*'([^']+)'", src))
    _skip = {'github.com', 'www.w3.org', 'purl.org', 'schemas.openxmlformats.org', 'miroir-interne.exemple'}
    domains = sorted(d for d in set(re.findall(r'https://([a-z0-9.-]+)', src)) if d not in _skip)
    for extra in ('ai.google.dev', 'aistudio.google.com', 'FFF3347.github.io'):
        if extra not in domains: domains.append(extra)
    domains.sort()
    raw = set(re.findall(r'https://((?:generativelanguage\.googleapis|api\.github)\.com[^"\' )>]*)', src))
    endpoints = sorted(set(e.rstrip('/,') for e in raw if '/' in e))
    accept = sorted(set(re.findall(r'accept="([^"]+)"', src)))
    downloads = sorted(set(re.findall(r"download\s*=\s*'([^']+)'", src)))
    return {
        'appFile': app_name, 'appVersion': ver, 'commit': git_commit(),
        'localStorageKeys': sorted(ls_keys), 'sessionStorageKeys': sorted(ss_keys),
        'readWriteKeys': sorted(rw_keys), 'storageConsts': dict(sorted(consts.items())),
        'idbDatabases': sorted(idb_dbs), 'idbStores': sorted(idb_stores),
        'externalDomains': domains, 'endpoints': sorted(set(endpoints)),
        'acceptFormats': accept, 'downloadNames': downloads,
    }


def validate(doc):
    errs = []
    items = doc.get('items', [])
    ids = [i['id'] for i in items]
    if len(ids) != len(set(ids)): errs.append('ids en double dans items[]')
    fam_ids = {f['id'] for f in doc.get('families', [])}
    idset = set(ids)
    for i in items:
        if i['family'] not in fam_ids: errs.append(f"{i['id']}: famille inconnue {i['family']}")
        for r in i.get('relations', []):
            if r not in idset: errs.append(f"{i['id']}: relation inconnue {r}")
        for k in ('exploitation', 'source', 'sensitivity'):
            if i.get(k) not in doc['meta'].get('exploitationLevels' if k == 'exploitation' else ('sources' if k == 'source' else 'sensitivities'), {}):
                errs.append(f"{i['id']}: {k}={i.get(k)} inconnu")
    raw = json.dumps(doc, ensure_ascii=False)
    if SECRET_RE.search(raw): errs.append('pattern de type clé API détecté dans data-map.json !')
    return errs


def diff_scan(auto, scan):
    diffs = []
    for k in ('localStorageKeys', 'sessionStorageKeys', 'readWriteKeys', 'storageConsts', 'idbDatabases', 'idbStores', 'externalDomains', 'endpoints', 'acceptFormats', 'downloadNames', 'appVersion', 'appFile'):
        a, b = auto.get(k), scan.get(k)
        if a != b:
            if isinstance(a, dict):
                diffs.append(f"{k}: consts différentes (ancien {len(a or {})}, nouveau {len(b or {})})")
            else:
                sa, sb = set(a or []), set(b or [])
                if sa - sb: diffs.append(f"{k}: retiré/non référencé {sorted(sa - sb)[:8]}")
                if sb - sa: diffs.append(f"{k}: NOUVEAU détecté {sorted(sb - sa)[:8]}")
    return diffs


def gen_docs(doc):
    """Régénère data-dictionary.md/.csv depuis le JSON (même rendu que la génération initiale)."""
    m = doc['meta']; lv = m['exploitationLevels']; src = m['sources']; sens = m['sensitivities']
    fams = {f['id']: f for f in doc['families']}
    items = doc['items']
    def fmt(v):
        if isinstance(v, list): return ' ; '.join(str(x) for x in v) if v else '—'
        return str(v) if v not in (None, '') else '—'
    with open(os.path.join(DM, 'data-dictionary.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(['id','famille','libelle_metier','nom_technique','description','source','source_libelle','emplacement','type','format','valeurs_contraintes','actualisation','niveau_exploitation','exploitation_emoji','strategique','sensibilite','fonctionnalites_utilisatrices','relations','transformations','qualite','potentiel','recommandations','liens_github','detecte_auto'])
        for it in items:
            w.writerow([it['id'], it['family']+' — '+fams[it['family']]['label'], it['label'], it['tech'], it['desc'], it['source'], src.get(it['source'],''), it['location'], it['type'], it['format'], fmt(it['values']), it['refresh'], it['exploitation'], lv[it['exploitation']]['emoji'], 'oui' if it['strategic'] else 'non', it['sensitivity']+' — '+sens.get(it['sensitivity'],''), fmt(it['consumers']), fmt(it['relations']), fmt(it['transforms']), it['quality'], fmt(it['potential']), fmt(it['recommendations']), fmt(it['links']), 'oui' if it.get('auto') else 'non'])
    out = io.StringIO(); w2 = out.write
    w2(f"# Dictionnaire des données — Assist'RH\n\n- **Projet** : {m['project']} — dépôt `github.com/FFF3347/EAP`\n- **Version analysée** : v{m['version']} — commit `{m['commit']}` — analyse du {m['analyzedAt']}\n- **Source de vérité** : `data-map.json` (ce dictionnaire en est généré ; ne pas éditer à la main — régénérer via `tools/inventory-data.py --docs`)\n- **Règle de comptage** : {m['countingRules']}\n\n**Légende** : 🟢 exploitée · 🟠 sous-exploitée · 🔴 non exploitée · 🟣 manquante · ⚪ à qualifier · ★ = donnée stratégique\n\n## Sommaire\n\n")
    for f in doc['families']:
        n = sum(1 for i in items if i['family'] == f['id'])
        w2(f"- [{f['id']} — {f['label']}](#{f['id'].lower()}) ({n} items)\n")
    w2("\n---\n\n")
    for f in doc['families']:
        w2(f"## {f['id']} — {f['label']}\n\n{f['desc']}\n\n")
        for it in [i for i in items if i['family'] == f['id']]:
            L = lv[it['exploitation']]
            w2(f"### {it['id']} — {it['label']} {L['emoji']}{' ★' if it['strategic'] else ''}\n\n| Champ | Valeur |\n|---|---|\n")
            w2(f"| Nom technique | `{it['tech']}` |\n| Description / finalité | {it['desc']} |\n| Source | {it['source']} — {src.get(it['source'],'')} |\n| Emplacement dans le dépôt | {it['location']} |\n| Type | {it['type']} |\n| Format / unité | {it['format']} |\n| Valeurs possibles / contraintes | {fmt(it['values'])} |\n| Fréquence d'actualisation | {it['refresh']} |\n| Niveau d'exploitation | {L['emoji']} {L['label']} |\n| Criticité | {'★ stratégique' if it['strategic'] else 'standard'} · sensibilité : {it['sensitivity']} — {sens.get(it['sensitivity'],'')} |\n| Fonctionnalités utilisatrices | {fmt(it['consumers'])} |\n| Relations avec d'autres données | {fmt(it['relations'])} |\n| Règles de transformation / calcul | {fmt(it['transforms'])} |\n| Qualité / fiabilité | {it['quality']} |\n| Potentiel d'exploitation | {fmt(it['potential'])} |\n| Recommandations | {fmt(it['recommendations'])} |\n")
            if it['links']:
                w2("| Traçabilité (liens GitHub) | " + " · ".join(f"[{u.split('/')[-1]}]({u})" for u in it['links']) + " |\n")
            w2("\n")
        w2("\n")
    w2("---\n\n## Flux cartographiés (résumé — détails Mermaid dans `data-flows.md`)\n\n")
    for fl in doc['flows']:
        w2(f"- **{fl['id']} — {fl['label']}** : " + " → ".join(fl['steps']) + "\n")
    w2("\n## Risques & anomalies (résumé — détails dans `data-audit.md`)\n\n")
    for r in doc['risks']:
        w2(f"- **{r['id']}** [{r['kind']} · {r['severity']}] {r['text']} — *preuve : {r['evidence']}*\n")
    w2("\n")
    open(os.path.join(DM, 'data-dictionary.md'), 'w', encoding='utf-8').write(out.getvalue())
    return len(items)


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else '--scan'
    if mode not in ('--scan', '--check', '--update', '--docs'):
        raise SystemExit(__doc__)
    sc = scan()
    if mode == '--scan':
        print(json.dumps(sc, ensure_ascii=False, indent=1))
        return
    doc = json.load(open(JSON_PATH, encoding='utf-8'))
    errs = validate(doc)
    if errs:
        print('ERREURS de schéma data-map.json :'); [print(' -', e) for e in errs]; sys.exit(2)
    if mode == '--docs':
        n = gen_docs(doc)
        print(f'--docs OK : dictionnaire régénéré ({n} items)')
        return
    auto = doc['meta'].get('auto', {})
    diffs = diff_scan(auto, sc)
    if mode == '--check':
        if diffs:
            print('DÉRIVE détectée (exécuter --update puis requalifier) :')
            for d in diffs: print(' -', d)
            sys.exit(1)
        print('--check OK : data-map.json à jour (version %s, commit %s)' % (sc['appVersion'], sc['commit'][:10]))
        return
    # --update : préserve tout sauf meta.auto + meta.history (+ meta.version/commit/analyzedAt)
    now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    sc['generatedAt'] = now
    sc['generator'] = 'tools/inventory-data.py'
    doc['meta']['auto'] = sc
    doc['meta']['version'] = sc['appVersion']
    doc['meta']['commit'] = sc['commit']
    doc['meta']['analyzedAt'] = now
    hist = doc['meta'].setdefault('history', [])
    last = hist[-1] if hist else {}
    if last.get('commit') != sc['commit'] or last.get('version') != sc['appVersion']:
        hist.append({'date': now, 'commit': sc['commit'], 'version': sc['appVersion'],
                     'note': 'rescan automatique (meta.auto) — annotations métier préservées'})
    tmp = JSON_PATH + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(doc, f, ensure_ascii=False, indent=1); f.write('\n')
    os.replace(tmp, JSON_PATH)
    print(f'--update OK : meta.auto rafraîchi (v{sc["appVersion"]}, commit {sc["commit"][:10]}), {len(doc["items"])} items conservés, historique={len(hist)} entrées')
    if diffs:
        print('Changements détectés (à qualifier manuellement si besoin) :')
        for d in diffs: print(' -', d)


if __name__ == '__main__':
    main()
