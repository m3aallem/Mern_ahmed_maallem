#!/usr/bin/env python3
"""Génère les comptes-rendus PDF : COMPTE_RENDU.md + tests HTTP + captures + code source.
Usage : python3 scripts/build_pdf.py [seance-01-express ...]
Sortie : pdf/<dossier>.pdf (pandoc -> HTML, puis Chromium/Playwright -> PDF)."""
import os, re, subprocess, sys, glob, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'pdf'); os.makedirs(OUT, exist_ok=True)
TMP = os.path.join(ROOT, '.build'); os.makedirs(TMP, exist_ok=True)
EXCLUS_DIRS = {'node_modules', 'dist', 'captures', '.git'}
EXT = {'.js': 'js', '.jsx': 'jsx', '.mjs': 'js', '.json': 'json', '.example': 'bash'}

CSS = """
body{font-family:'DejaVu Sans',Arial,sans-serif;font-size:10.5pt;line-height:1.45;color:#1f2937;max-width:none;margin:0}
header#title-block-header{border-bottom:3px solid #1e3a8a;margin-bottom:18px;padding-bottom:10px}
h1.title{color:#1e3a8a;font-size:20pt;margin:0 0 6px} p.subtitle{color:#475569;margin:0 0 4px} p.author{font-weight:bold;margin:6px 0 0}
h1{color:#1e3a8a;font-size:15pt;border-bottom:1px solid #cbd5e1;padding-bottom:3px;margin-top:22px}
h2{color:#1e40af;font-size:12.5pt} h3,h4{color:#334155;font-size:11pt;margin-bottom:4px}
code{font-family:'DejaVu Sans Mono',monospace;font-size:8.6pt;background:#f1f5f9;padding:1px 3px;border-radius:3px}
pre{background:#0f172a;color:#e2e8f0;padding:9px 11px;border-radius:6px;overflow-wrap:anywhere;white-space:pre-wrap;font-size:8.2pt;line-height:1.35}
pre code{background:none;color:inherit;padding:0}
table{border-collapse:collapse;width:100%;margin:8px 0;font-size:9.4pt} th,td{border:1px solid #cbd5e1;padding:4px 6px;vertical-align:top} th{background:#e0e7ff}
img{max-width:100%;border:1px solid #cbd5e1;border-radius:6px;margin:4px 0} figure{margin:10px 0;page-break-inside:avoid} figcaption{font-size:9pt;color:#475569;text-align:center}
blockquote{border-left:4px solid #93c5fd;margin:8px 0;padding:4px 12px;background:#eff6ff}
.page-break{page-break-before:always}
h1,h2,h3,h4{page-break-after:avoid;break-after:avoid} tr,img{page-break-inside:avoid}
div.sourceCode{margin:6px 0} pre.sourceCode code > span{padding-left:0 !important}
"""

def demote(md, n=1):
    return re.sub(r'^(#{1,5}) ', lambda m: '#' * (len(m.group(1)) + n) + ' ', md, flags=re.M)

def sources(d):
    files = []
    for base, dirs, names in os.walk(d):
        dirs[:] = sorted(x for x in dirs if x not in EXCLUS_DIRS)
        for n in sorted(names):
            p = os.path.join(base, n); rel = os.path.relpath(p, d)
            ext = os.path.splitext(n)[1]
            if n == 'package-lock.json' or ext not in EXT: continue
            if ext == '.json' and n not in ('package.json', 'vercel.json'): continue
            files.append(rel)
    files.sort(key=lambda r: (r.count('/'), r))
    return files

def build(folder):
    d = os.path.join(ROOT, folder)
    md = open(os.path.join(d, 'COMPTE_RENDU.md'), encoding='utf-8').read()
    parts = [md]
    t = os.path.join(d, 'TESTS_HTTP.md')
    if os.path.exists(t):
        tests = open(t, encoding='utf-8').read()
        tests = re.sub(r'^# .*\n', '', tests, count=1)
        parts.append('\n<div class="page-break"></div>\n\n# Annexe A — Résultats des tests HTTP (équivalent des captures Postman)\n\n' + demote(tests))
    caps = sorted(glob.glob(os.path.join(d, 'captures', '*.png')))
    if caps:
        parts.append('\n<div class="page-break"></div>\n\n# Annexe B — Captures d\'écran de l\'application\n')
        for c in caps:
            nom = os.path.splitext(os.path.basename(c))[0]
            legende = re.sub(r'^\d+-', '', nom).replace('-', ' ')
            parts.append(f'\n![{legende}]({c})\n')
    parts.append('\n<div class="page-break"></div>\n\n# Annexe C — Code source complet\n')
    for rel in sources(d):
        lang = EXT[os.path.splitext(rel)[1]]
        code = open(os.path.join(d, rel), encoding='utf-8').read().rstrip()
        parts.append(f'\n### `{rel}`\n\n````{lang}\n{code}\n````\n')
    full = os.path.join(TMP, folder + '.md'); html = os.path.join(TMP, folder + '.html')
    open(full, 'w', encoding='utf-8').write('\n'.join(parts))
    css = os.path.join(TMP, 'style.css'); open(css, 'w').write(CSS)
    subprocess.run(['pandoc', full, '-s', '--embed-resources', '--css', css, '--highlight-style=zenburn',
                    '-o', html, '--metadata', 'lang=fr'], check=True)
    return html, os.path.join(OUT, folder + '.pdf')

if __name__ == '__main__':
    folders = sys.argv[1:] or sorted(x for x in os.listdir(ROOT) if x.startswith('seance-') and os.path.exists(os.path.join(ROOT, x, 'COMPTE_RENDU.md')))
    jobs = [build(f) for f in folders]
    # Documents de révision : (fichier source, PDF produit)
    for src, out in [('REVISION.md', 'REVISION_Guide_Debutant_MERN.pdf'),
                     ('REVISION_RAPIDE.md', 'REVISION_Aide_Memoire_Rapide.pdf')]:
        if not os.path.exists(os.path.join(ROOT, src)):
            continue
        html = os.path.join(TMP, src.replace('.md', '.html'))
        css = os.path.join(TMP, 'style.css')
        subprocess.run(['pandoc', os.path.join(ROOT, src), '-s', '--embed-resources', '--css', css,
                        '--highlight-style=zenburn', '--toc', '--toc-depth=2', '-o', html, '--metadata', 'lang=fr'], check=True)
        jobs.append((html, os.path.join(OUT, out)))
    json.dump(jobs, open(os.path.join(TMP, 'jobs.json'), 'w'))
    subprocess.run(['node', os.path.join(ROOT, 'scripts', 'html2pdf.js'), os.path.join(TMP, 'jobs.json')], check=True)
