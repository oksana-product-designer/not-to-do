# Throwaway: reads sky.json from skycontrast.mjs and reports, per text group, the lowest and median contrast
# of the text color against the pixels inside its box (text hidden). Usage: python3 -I prototype/skycontrast.py OUTDIR
import sys, json, re, statistics
from PIL import Image

def lum(rgb):
    c = [x / 255 for x in rgb]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]

def ratio(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)

out = sys.argv[1]
for shot in json.load(open(f'{out}/sky.json')):
    img = Image.open(shot['png']).convert('RGB')
    groups = {}
    for b in shot['boxes']:
        fg = tuple(int(x) for x in re.findall(r'\d+', b['color'])[:3])
        l, t, r, bt = b['box']
        px = [img.getpixel((x, y)) for x in range(max(l, 0), min(r, img.width), 2) for y in range(max(t, 0), min(bt, img.height), 2)]
        if not px: continue
        rs = sorted(ratio(fg, p) for p in px)
        g = groups.setdefault(b['cls'], [])
        g.append((rs[max(0, len(rs) // 100)], statistics.median(rs)))  # 1st percentile, so a stray pixel does not decide
    for cls, vals in groups.items():
        print(f"{shot['w']:>5} {shot['name']:<10} {cls:<22} n={len(vals):<3} lowest {min(v[0] for v in vals):.2f}  median {statistics.median(v[1] for v in vals):.2f}")
