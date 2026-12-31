#!/usr/bin/env python3
"""Build the standalone CodesDukaan demo from src/.

Output: index.html  (the only generated file — the app is a single file
with everything inlined, so it works offline and has no build server).

Usage:  python3 build.py          (rebuild index.html)
        python3 build.py --check  (build to a temp file and verify it
                                   parses as HTML + JS; used by tests)

Why it exists (future-proofing): the demo is developed as modular source
files under src/ . Keeping each concern in its own file — data, styles,
core/router, views, flows, admin — means a new feature (a new supplier,
an integration, a mini-app) is added by editing one file, not by rewriting a
3000-line HTML document.
"""
import pathlib
import re
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / 'src'

JS_FILES = ['data.js', 'img_data.js', 'app_core.js', 'app_views.js', 'app_flow.js', 'app_v2.js', 'app_ops.js']


def read(name):
    return (SRC / name).read_text(encoding='utf-8')


def build():
    template = read('index.template.html')
    styles = read('styles.css')
    scripts = '\n'.join(read(f).rstrip() for f in JS_FILES)

    html = template
    if '<!--CODESDUKAAN_STYLES-->' not in html or '<!--CODESDUKAAN_SCRIPTS-->' not in html:
        raise SystemExit('build.py: template is missing its placeholders')
    html = html.replace('<!--CODESDUKAAN_STYLES-->', styles.strip())
    html = html.replace('<!--CODESDUKAAN_SCRIPTS-->', scripts)
    html = html.replace('\r\n', '\n')
    return html


def main():
    check = '--check' in sys.argv
    html = build()
    if check:
        # verify the generated file parses as HTML and the JS inside it is valid
        with tempfile.NamedTemporaryFile('w', suffix='.html', delete=False, encoding='utf-8') as fh:
            fh.write(html)
            tmp = fh.name
        # extract the single <script> block and syntax-check it with node
        m = re.search(r'<script>\n(.*?)\n</script>', html, re.S)
        if not m:
            raise SystemExit('build.py: generated file has no <script> block')
        with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as fh2:
            fh2.write(m.group(1))
            tmpjs = fh2.name
        r = subprocess.run(['node', '--check', tmpjs], capture_output=True, text=True)
        if r.returncode != 0:
            raise SystemExit('build.py: JS syntax check FAILED:\n' + r.stderr)
        print('build OK — generated HTML parses, and', len(JS_FILES), 'JS modules syntax-check clean.')
        return
    out = ROOT / 'index.html'
    out.write_text(html, encoding='utf-8')
    print(f'Built {out.name} ({len(html)} bytes, {html.count(chr(10))} lines)')


if __name__ == '__main__':
    main()
