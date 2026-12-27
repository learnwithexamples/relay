#!/usr/bin/env python3
"""Check every lesson page for broken structure.

    python3 tools/check.py

Looks for: missing lesson files, wrong data-lesson ids, questions without an
answer or explanation, broken internal links, duplicate element ids, ids used
in scripts that do not exist, and anything loaded from the network.
"""
import pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
import json, subprocess
# Ask node to read course.js so the check uses exactly what the site uses.
dump = subprocess.run(['node', '-e', """
global.window = {}; require(process.argv[1]); const C = window.COURSE, out = [];
C.tutorial.units.forEach(u => u.lessons.forEach(l => out.push([l.id, (l.dir || 'learn') + '/' + l.file, l.title])));
C.projects.forEach(p => p.lessons.forEach(l => out.push([l.id, (l.dir || 'projects/' + p.id) + '/' + l.file, l.title])));
console.log(JSON.stringify(out));""", str(root / 'assets' / 'course.js')], capture_output=True, text=True, check=True)
lessons = json.loads(dump.stdout)
ids = [l[0] for l in lessons]
for d in sorted({i for i in ids if ids.count(i) > 1}): print('duplicate lesson id in course.js:', d)
problems, stats = [], []

def split_q(text):
    """Yield the inner HTML of each <div class="q" ...> block."""
    for m in re.finditer(r'<div class="q"([^>]*)>', text):
        depth, i = 1, m.end()
        for t in re.finditer(r'<(/?)div\b', text[m.end():]):
            depth += -1 if t.group(1) else 1
            if depth == 0:
                i = m.end() + t.start(); break
        yield m.group(1), text[m.end():i]

for lid, file, title in lessons:
    p = root / file
    if not p.exists():
        problems.append(f'{file}: MISSING'); continue
    s = p.read_text()
    bad = lambda msg: problems.append(f'{file}: {msg}')
    m = re.search(r'<body[^>]*data-lesson="(\w+)"', s)
    if not m or m.group(1) != lid: bad(f'data-lesson should be "{lid}"')
    up = '../' * file.count('/')
    for need in (up + 'assets/site.css', up + 'assets/course.js', up + 'assets/site.js', '<h1>', '</main>', '</html>'):
        if need not in s: bad(f'missing {need}')
    if s.find('assets/course.js') > s.find('assets/site.js'): bad('course.js must load before site.js')
    if re.search(r'(src|href)="(https?:)?//[^"]+\.(js|css|png|jpg|woff2?)"', s) or '@import' in s: bad('loads something from the network')
    qs = list(split_q(s))
    for n, (attrs, inner) in enumerate(qs, 1):
        kind = 'mc' if 'class="choices"' in inner else 'num' if 'data-answer=' in attrs else 'text' if 'data-text=' in attrs else None
        if not kind: bad(f'question {n} has no answer'); continue
        if 'class="why"' not in inner: bad(f'question {n} has no .why')
        if kind == 'mc' and len(re.findall(r'<li[^>]*\bdata-ok\b', inner)) != 1: bad(f'question {n} needs exactly one data-ok')
        if kind != 'mc' and 'class="hint"' not in inner: bad(f'question {n} has no .hint')
        if kind == 'num':
            for a in re.search(r'data-answer="([^"]*)"', attrs).group(1).split('|'):
                try: float(a)
                except ValueError: bad(f'question {n} data-answer "{a}" is not a number')
        if not inner.lstrip().startswith('<p'): bad(f'question {n} must start with <p>')
    ids = re.findall(r'\bid="([^"]+)"', s)
    for d in sorted({i for i in ids if ids.count(i) > 1}): bad(f'duplicate id "{d}"')
    for used in set(re.findall(r"""(?:\$|getElementById)\(\s*['"]([\w-]+)['"]\s*\)""", s)):
        if used not in ids and f"id='{used}'" not in s and f'id=\\"{used}\\"' not in s and f'id={used}' not in s:
            bad(f'script uses id "{used}" that is not in the page')
    html_only = re.sub(r'<script.*?</script>', ' ', s, flags=re.S)
    for link in re.findall(r'href="([^"#:]+)(?:#[^"]*)?"', html_only):
        if not (p.parent / link).resolve().exists(): bad(f'broken link {link}')
    practice = s.count('<section class="practice"')
    words = len(re.sub(r'<script.*?</script>|<style.*?</style>|<svg.*?</svg>|<[^>]+>', ' ', s, flags=re.S).split())
    stats.append((file, words, len(qs), s.count('class="lab"'), s.count('<svg'), 'hw' if 'class="homework"' in s else '--'))
    if not practice: bad('no practice section')
    if 'class="homework"' not in s: bad('no homework section')
    if len(qs) < 8: bad(f'only {len(qs)} questions')

print(f'{"file":44}{"words":>6}{"qs":>4}{"labs":>5}{"svg":>4}  hw')
for row in stats: print(f'{row[0]:44}{row[1]:>6}{row[2]:>4}{row[3]:>5}{row[4]:>4}  {row[5]}')
print(f'\n{len(stats)} of {len(lessons)} lessons present, {sum(r[2] for r in stats)} questions, {sum(r[1] for r in stats):,} words')
if problems:
    print(f'\n{len(problems)} problem(s):'); print('\n'.join('  ' + x for x in problems)); sys.exit(1)
print('No problems found.')
