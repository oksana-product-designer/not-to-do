# Throwaway: compares two refactorshots.mjs dumps value by value. Usage: python3 prototype/refactorcompare.py BEFORE.json AFTER.json
import json, sys, re
from collections import defaultdict
a, b = (json.load(open(f)) for f in sys.argv[1:3])
def norm(v):
    if not isinstance(v, str): return v
    def f(m):
        p = m.group(1).replace('/', ' ').split()
        r, g, bb = [round(float(x) * 255) for x in p[:3]]; al = float(p[3]) if len(p) > 3 else 1
        return f'rgba({r}, {g}, {bb}, {round(al, 3)})' if al < 1 else f'rgb({r}, {g}, {bb})'
    v = re.sub(r'color\(srgb ([^)]*)\)', f, v)
    return re.sub(r'rgba\((\d+), (\d+), (\d+), ([0-9.]+)\)', lambda m: f'rgba({m[1]}, {m[2]}, {m[3]}, {round(float(m[4]), 3)})', v)
groups = defaultdict(list); missing = 0
for view in a:
    if view not in b: print('view missing', view); continue
    for el, props in a[view].items():
        if el not in b[view]: missing += 1; continue
        for k, v in props.items():
            w = b[view][el].get(k)
            if norm(v) != norm(w): groups[(view, k, str(norm(v))[:90], str(norm(w))[:90])].append(el)
print('elements only in before:', missing)
for (view, k, x, y), els in sorted(groups.items()):
    print(f'{view:<16} {k:<16} x{len(els):<3} {x}  ->  {y}   e.g. {els[0][-70:]}')
