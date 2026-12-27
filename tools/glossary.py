#!/usr/bin/env python3
"""Rebuild glossary.html from the "New words" lists in every lesson.

Run from the site folder after adding or editing lessons:
    python3 tools/glossary.py
"""
import html, json, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
import subprocess
dump = subprocess.run(['node', '-e', """
global.window = {}; require(process.argv[1]); const C = window.COURSE, out = [];
C.tutorial.units.forEach(u => u.lessons.forEach(l => out.push([l.id, (l.dir || 'learn') + '/' + l.file, l.title])));
C.projects.forEach(p => p.lessons.forEach(l => out.push([l.id, (l.dir || 'projects/' + p.id) + '/' + l.file, l.title])));
console.log(JSON.stringify(out));""", str(root / 'assets' / 'course.js')], capture_output=True, text=True, check=True)
lessons = json.loads(dump.stdout)

entries = {}
for _id, file, title in lessons:
    page = (root / file)
    if not page.exists():
        continue
    for block in re.findall(r'<dl class="vocab">(.*?)</dl>', page.read_text(), re.S):
        for term, meaning in re.findall(r'<dt>(.*?)</dt>\s*<dd>(.*?)</dd>', block, re.S):
            key = re.sub(r'<[^>]+>', '', html.unescape(term)).strip().lower()
            key = re.sub(r'^[^a-z0-9]+', '', key)
            if key and key not in entries:          # first lesson to define a word wins
                entries[key] = (term.strip(), ' '.join(meaning.split()), file, title)

letters, body = [], []
for key in sorted(entries):
    term, meaning, file, title = entries[key]
    letter = key[0].upper() if key[0].isalpha() else '#'
    if letter not in letters:
        letters.append(letter)
        body.append(f'<h2 id="g-{letter}">{letter}</h2>')
    body.append(f'<dt>{term}</dt><dd>{meaning} <a href="{file}">→ {title}</a></dd>')

out = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Glossary • Relay</title>
<link rel="stylesheet" href="assets/site.css">
</head>
<body data-page="glossary" data-path="glossary.html">
<main class="page">
<p class="kicker">Glossary</p>
<h1>Every new word, in one place</h1>
<p>{len(entries)} words. Each one links to the lesson that first explains it.</p>
<p>{' · '.join(f'<a href="#g-{l}">{l}</a>' for l in letters)}</p>
<dl class="gloss">
{chr(10).join(body)}
</dl>
</main>
<script src="assets/course.js"></script>
<script src="assets/site.js"></script>
</body>
</html>
'''
(root / 'glossary.html').write_text(out)
print(f'glossary.html: {len(entries)} words from {len(lessons)} lessons')
