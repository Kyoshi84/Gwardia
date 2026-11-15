"""Rebuild ../index.html: run gen.py (map.png -> data.js), then inline data.js and js/*.js into template.html."""
import subprocess, os, sys, glob
here = os.path.dirname(os.path.abspath(__file__)); os.chdir(here)
if '--no-gen' not in sys.argv or not os.path.exists('data.js'):
    subprocess.run([sys.executable, 'gen.py'], check=True)
t = open('template.html', encoding='utf-8').read()
d = open('data.js', encoding='utf-8').read()
code = '\n'.join(open(p, encoding='utf-8').read() for p in sorted(glob.glob('js/*.js')))
out = t.replace('/*DATA*/', d).replace('/*CODE*/', code)
open(os.path.join('..', 'index.html'), 'w', encoding='utf-8').write(out)
print('wrote city3d/index.html', len(out) // 1024, 'KB')
