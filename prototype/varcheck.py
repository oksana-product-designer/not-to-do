# Throwaway: every var(--x) read in src/ (and every tokenMs/tokenNumber/minToken name in JS) must be declared somewhere:
# in a stylesheet, set by JS (setProperty or style.cssText), or inline in index.html / vite.config.js.
# Usage: python3 prototype/varcheck.py   (prints undeclared names, and tokens.css declarations nobody reads)
import re, glob, os
files = [f for f in glob.glob('src/**/*', recursive=True) if os.path.isfile(f) and f.endswith(('.css', '.js'))]
text = {f: open(f).read() for f in files + ['index.html', 'vite.config.js']}
declared, read = set(), {}
for f, t in text.items():
    declared |= set(re.findall(r'(--[a-z][a-z0-9-]*)\s*:', t))                  # CSS declarations and inline styles
    declared |= set(re.findall(r"setProperty\(\s*'(--[a-z][a-z0-9-]*)'", t))     # set by JS
    for n in re.findall(r'var\(\s*(--[a-z][a-z0-9-]*)', t):
        read.setdefault(n, set()).add(os.path.basename(f))
    if f.endswith('.js'):                                                         # any quoted '--x' in JS is a read (tokenMs, helpers, minToken)
        for n in re.findall(r"'(--[a-z][a-z0-9-]*)'", t):
            if not re.search(r"setProperty\(\s*'" + re.escape(n) + "'", t) or re.search(r"(?<!setProperty\()\s*'" + re.escape(n) + "'", t):
                read.setdefault(n, set()).add(os.path.basename(f) + '(js)')
undeclared = sorted(n for n in read if n not in declared)
# names that only exist as fallbacks in var(--x, fallback) are fine when set by JS at runtime; list them separately
print('UNDECLARED:', ', '.join(f'{n} [{" ".join(sorted(read[n]))}]' for n in undeclared) or 'none')
tok = open('src/styles/tokens.css').read()
unread = sorted(n for n in set(re.findall(r'^\s*(--[a-z][a-z0-9-]*)\s*:', tok, re.M)) if n not in read)
print('TOKENS NOBODY READS:', ', '.join(unread) or 'none')
