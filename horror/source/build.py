"""Build ../index.html: inline js/*.js (sorted by name) into template.html.

Usage: python borubar3d/source/build.py
"""
import glob
import os

here = os.path.dirname(os.path.abspath(__file__))
os.chdir(here)
import dialogue
dialogue.main()
t = open('template.html', encoding='utf-8').read()
parts = []
for p in sorted(glob.glob('js/*.js')):
    parts.append('// ---- ' + os.path.basename(p) + ' ----\n' + open(p, encoding='utf-8').read())
out = t.replace('/*CODE*/', '\n'.join(parts))
open(os.path.join('..', 'index.html'), 'w', encoding='utf-8').write(out)
print('wrote borubar3d/index.html', len(out) // 1024, 'KB')
