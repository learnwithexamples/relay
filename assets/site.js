// Relay site engine: menus, lesson numbers, questions, homework ticks and progress.
// Plain JavaScript, no libraries. Works when opened straight from a folder.
(function () {
'use strict';
var C = window.COURSE, body = document.body;
var id = body.dataset.lesson || '';

// ---------- index every page ----------
// A "track" is a list of pages with its own previous/next order:
// the whole tutorial is one track, and each project is another.
var all = [], tutorial = [];
C.tutorial.units.forEach(function (u) {
  u.lessons.forEach(function (l, i) {
    l.group = u; l.k = i + 1; l.track = tutorial; l.path = (l.dir || 'learn') + '/' + l.file; l.kind = 'tutorial';
    tutorial.push(l); all.push(l);
  });
});
C.projects.forEach(function (p) {
  p.dir = 'projects/' + p.id; p.home = p.dir + '/index.html';
  p.lessons.forEach(function (l, i) {
    l.group = p; l.k = i + 1; l.track = p.lessons; l.path = (l.dir || p.dir) + '/' + l.file; l.kind = 'project';
    all.push(l);
  });
});
var L = all.find(function (l) { return l.id === id; });
var here = L ? L.path : (body.dataset.path || 'index.html');          // this page's path from the site root
var root = new Array(here.split('/').length).join('../');
function url(path) { return root + path; }
function byId(i) { return all.find(function (l) { return l.id === i; }); }
function unitById(i) { return C.tutorial.units.find(function (u) { return u.id === i; }); }

// ---------- saved progress ----------
var KEY = 'relay.v1', S = {};
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function st(i) { return S[i] || (S[i] = { q: {}, hw: {} }); }
function isDone(i) { return !!(S[i] && S[i].done); }
function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function count(list) { return list.filter(function (l) { return isDone(l.id); }).length; }
function bar(done, total) { return '<div class="bar"><i style="width:' + (total ? 100 * done / total : 0) + '%"></i></div>'; }
function row(l) {
  return '<li' + (isDone(l.id) ? ' class="done"' : '') + '><a href="' + url(l.path) + '"><i>' + (isDone(l.id) ? '✓' : '') + '</i><span>' + l.title + '</span><small>' + l.min + ' min</small></a></li>';
}

window.Relay = {
  $: function (i) { return document.getElementById(i); },
  // Tidy number: fmt(0.0100) -> "0.01", fmt(1234.5) -> "1,234.5"
  fmt: function (n, d) { return Number(Number(n).toFixed(d == null ? 2 : d)).toLocaleString('en-US', { maximumFractionDigits: 6 }); },
  course: C, lessons: all, isDone: isDone,
  reset: function () { S = {}; save(); location.reload(); }
};

// ---------- top bar ----------
var curProject = L && L.kind === 'project' ? L.group.id : body.dataset.project;
var inTutorial = (L && L.kind === 'tutorial') || body.dataset.page === 'tutorial';
var top = el('header', 'top');
top.innerHTML = '<a class="brand" href="' + url('index.html') + '"><i>▥</i> Relay</a>' +
  C.projects.map(function (p) {
    return '<a href="' + url(p.home) + '"' + (curProject === p.id ? ' aria-current="true"' : '') + '>' + p.short + '</a>';
  }).join('') +
  '<a href="' + url('learn/index.html') + '"' + (inTutorial ? ' aria-current="true"' : '') + '>Tutorial</a>' +
  '<a href="' + url('glossary.html') + '"' + (body.dataset.page === 'glossary' ? ' aria-current="true"' : '') + '>Glossary</a>';
body.insertBefore(top, body.firstChild);

// ---------- maps (home page, tutorial page, project pages) ----------
// <div data-map="projects">        cards for every project
// <div data-map="tutorial">        every tutorial unit with its lessons
// <div data-map="pages:ID">        the pages of one project
// <div data-map="needs:ID">        the tutorial lessons one project needs
function needList(p) {
  return p.needs.map(function (n) {
    var u = unitById(n.unit);
    return { unit: u, lessons: u.lessons.filter(function (l) { return !n.only || n.only.indexOf(l.id) >= 0; }), part: !!n.only };
  });
}
[].slice.call(document.querySelectorAll('[data-map]')).forEach(function (box) {
  var what = box.dataset.map.split(':'), p = C.projects.find(function (x) { return x.id === what[1]; });
  if (what[0] === 'projects') {
    box.className = 'cards';
    box.innerHTML = C.projects.map(function (p) {
      var need = [].concat.apply([], needList(p).map(function (n) { return n.lessons; }));
      return '<a class="project" href="' + url(p.home) + '"><b>' + p.title + '</b><p>' + p.tagline + '</p><p><small>' + p.level + '</small></p>' +
        '<p><small>Tutorial lessons needed: ' + count(need) + ' of ' + need.length + ' done</small></p>' + bar(count(need), need.length) +
        '<p><small>Project steps: ' + count(p.lessons) + ' of ' + p.lessons.length + ' done</small></p>' + bar(count(p.lessons), p.lessons.length) + 'Open project →</a>';
    }).join('');
  } else if (what[0] === 'tutorial') {
    C.tutorial.units.forEach(function (u) {
      var d = count(u.lessons), s = el('section', 'unit'); s.id = 'u-' + u.id;
      s.innerHTML = '<span class="count">' + d + ' / ' + u.lessons.length + ' done</span><h3>' + u.title + '</h3><p>' + u.blurb + '</p>' + bar(d, u.lessons.length) + '<ol>' + u.lessons.map(row).join('') + '</ol>';
      box.appendChild(s);
    });
  } else if (what[0] === 'pages' && p) {
    var s = el('section', 'unit'), d = count(p.lessons);
    s.innerHTML = '<span class="count">' + d + ' / ' + p.lessons.length + ' done</span><h3>Project steps</h3>' + bar(d, p.lessons.length) + '<ol class="one">' + p.lessons.map(row).join('') + '</ol>';
    box.appendChild(s);
  } else if (what[0] === 'needs' && p) {
    needList(p).forEach(function (n) {
      var d = count(n.lessons), s = el('details', 'unit need');
      s.innerHTML = '<summary><span class="count">' + d + ' / ' + n.lessons.length + ' done' + (d === n.lessons.length ? ' ✓' : '') + '</span>' + n.unit.title + (n.part ? ' <small>(only these lessons)</small>' : '') + '</summary>' + bar(d, n.lessons.length) + '<ol>' + n.lessons.map(row).join('') + '</ol>';
      box.appendChild(s);
    });
  }
});
[].slice.call(document.querySelectorAll('[data-continue]')).forEach(function (a) {
  var what = a.dataset.continue, list = tutorial, p = C.projects.find(function (x) { return x.id === what; });
  if (p) list = [p.lessons[0]].concat([].concat.apply([], needList(p).map(function (n) { return n.lessons; })), p.lessons.slice(1));   // "How it works" first, then the tutorial, then the build
  var next = list.find(function (l) { return !isDone(l.id); }) || list[0];
  a.href = url(next.path); a.textContent = (count(list) ? 'Continue: ' : 'Start: ') + next.title + ' →';
});
var rs = document.getElementById('resetprogress');
if (rs) rs.onclick = function () { if (confirm('Erase all saved progress on this device?')) window.Relay.reset(); };
if (!L) return;

// ---------- lesson chrome ----------
var main = document.querySelector('main');
main.classList.add('lesson');
var shell = el('div', 'shell'); main.parentNode.insertBefore(shell, main);
var side = el('aside', 'side');
var g = L.group, idx = L.track.indexOf(L), isProj = L.kind === 'project';
var where = isProj ? g.title + ' project' : g.title, word = isProj ? 'Step' : 'Lesson';
side.innerHTML = '<details ' + (window.matchMedia('(max-width:900px)').matches ? '' : 'open') + '><summary>' + where + ' · ' + word.toLowerCase() + ' ' + L.k + ' of ' + g.lessons.length + '</summary><div class="in"><h4>' + where + '</h4><ol>' +
  g.lessons.map(function (l) {
    return '<li class="' + (isDone(l.id) ? 'done' : '') + '" data-id="' + l.id + '"><a href="' + url(l.path) + '"' + (l === L ? ' aria-current="page"' : '') + '><span class="tick">' + (isDone(l.id) ? '✓' : '') + '</span>' + l.title + '</a></li>';
  }).join('') + '</ol><p>' + (isProj ? '<a href="' + url(g.home) + '">← Project home</a><br><a href="' + url('learn/index.html') + '">Tutorial</a>' : '<a href="' + url('learn/index.html') + '#u-' + g.id + '">← All tutorial units</a>') + '</p></div></details>';
shell.appendChild(side); shell.appendChild(main);
var h1 = main.querySelector('h1');
if (h1) {
  h1.parentNode.insertBefore(el('p', 'kicker', where + ' &nbsp;/&nbsp; ' + word + ' ' + L.k + ' of ' + g.lessons.length), h1);
  h1.insertAdjacentElement('afterend', el('p', 'meta', 'About ' + L.min + ' minutes' + (isProj ? '' : ' · Tutorial lesson ' + (idx + 1) + ' of ' + tutorial.length)));
}

// ---------- questions ----------
var me = st(id), qs = [].slice.call(main.querySelectorAll('.q'));
function parseNum(s) {
  s = String(s).replace(/[−–]/g, '-').replace(/,/g, '').replace(/[^0-9.\/\-]/g, ' ').trim().split(/\s+/)[0] || '';
  if (s.indexOf('/') > 0) { var p = s.split('/'); return Number(p[0]) / Number(p[1]); }
  return s === '' ? NaN : Number(s);
}
function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9.\-]+/g, ' ').trim(); }
qs.forEach(function (q, n) {
  var why = q.querySelector('.why'), hint = q.querySelector('.hint'), tries = 0;
  var fb = el('p', 'fb'); fb.setAttribute('aria-live', 'polite');
  function solved(quiet, revealed) {
    q.classList.add('solved'); if (why) why.classList.add('show');
    q.querySelectorAll('input,button').forEach(function (b) { if (!b.classList.contains('keep')) b.disabled = true; });
    if (!quiet) { fb.className = 'fb ok'; fb.textContent = revealed ? 'Here is the answer. Read why, then try the next one yourself.' : ['✓ Correct!', '✓ Yes!', '✓ Nice work!', '✓ Exactly right!'][n % 4]; }
    if (!me.q[n]) { me.q[n] = revealed ? 2 : 1; save(); }
    refresh();
  }
  function miss(msg) {
    tries++; fb.className = 'fb no'; fb.textContent = msg || (tries < 2 ? 'Not yet. Try again.' : 'Not yet. Check each step and try again.');
    if (hint) hint.classList.add('show');
    if (tries >= 3 && reveal) reveal.hidden = false;
  }
  var reveal = null;
  var list = q.querySelector('.choices');
  if (list) {                                   // multiple choice
    [].slice.call(list.children).forEach(function (li) {
      var b = el('button', '', li.innerHTML); b.type = 'button'; li.innerHTML = ''; li.appendChild(b);
      b.onclick = function () {
        if (li.hasAttribute('data-ok')) { b.classList.add('right'); solved(); }
        else { b.classList.add('wrong'); b.disabled = true; miss(li.dataset.say); }
      };
    });
    list.insertAdjacentElement('afterend', fb);
    if (me.q[n]) { var r = list.querySelector('[data-ok] button'); if (r) r.classList.add('right'); solved(true); }
  } else if (q.dataset.answer != null || q.dataset.text != null) {   // typed answer
    var numeric = q.dataset.answer != null;
    var rowEl = el('div', 'row'), inp = el('input'), chk = el('button', '', 'Check');
    inp.type = 'text'; inp.setAttribute('inputmode', numeric ? 'decimal' : 'text'); inp.setAttribute('aria-label', 'Your answer'); inp.autocomplete = 'off';
    chk.type = 'button'; rowEl.appendChild(inp);
    if (q.dataset.unit) rowEl.appendChild(el('span', 'au', q.dataset.unit));
    rowEl.appendChild(chk);
    reveal = el('button', 'ghost', 'Show me the answer'); reveal.type = 'button'; reveal.hidden = true; rowEl.appendChild(reveal);
    var shown = numeric ? q.dataset.answer.split('|')[0] : q.dataset.text.split('|')[0];
    function check() {
      var ok = false;
      if (numeric) {
        var x = parseNum(inp.value);
        if (isNaN(x)) { fb.className = 'fb no'; fb.textContent = 'Type a number first.'; return; }
        ok = q.dataset.answer.split('|').some(function (a) {
          a = Number(a); var tol = q.dataset.tol != null ? Number(q.dataset.tol) : Math.max(Math.abs(a) * 0.02, 1e-9);
          return Math.abs(x - a) <= tol + 1e-12;
        });
      } else {
        if (!norm(inp.value)) { fb.className = 'fb no'; fb.textContent = 'Type an answer first.'; return; }
        ok = q.dataset.text.split('|').some(function (a) { return norm(a) === norm(inp.value); });
      }
      if (ok) solved(); else miss();
    }
    chk.onclick = check;
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
    reveal.onclick = function () { inp.value = shown; solved(false, true); };
    var anchor = hint || why; if (anchor) q.insertBefore(rowEl, anchor); else q.appendChild(rowEl);
    rowEl.insertAdjacentElement('afterend', fb);
    if (me.q[n]) { inp.value = shown; solved(true); }
  }
});

// ---------- homework ticks ----------
[].slice.call(main.querySelectorAll('.homework > ol > li')).forEach(function (li, n) {
  var lab = el('label', 'hwdone'), cb = el('input'); cb.type = 'checkbox'; cb.checked = !!me.hw[n];
  cb.onchange = function () { me.hw[n] = cb.checked ? 1 : 0; save(); };
  lab.appendChild(cb); lab.appendChild(document.createTextNode(' I did this')); li.appendChild(lab);
});

// ---------- finish block ----------
var prev = L.track[idx - 1], next = L.track[idx + 1];
var endHref = isProj ? url(g.home) : url('learn/index.html'), endText = isProj ? 'Back to the project home' : 'Back to the tutorial map';
var fin = el('section', 'finish');
fin.innerHTML = '<p><b id="qcount"></b></p><div class="bar"><i id="qbar"></i></div>' +
  '<button type="button" id="donebtn" class="keep"></button>' +
  '<div class="pn">' + (prev ? '<a href="' + url(prev.path) + '"><small>← Previous</small>' + prev.title + '</a>' : '<span></span>') +
  (next ? '<a class="next" href="' + url(next.path) + '"><small>Next →</small>' + next.title + '</a>' : '<a class="next" href="' + endHref + '"><small>Finished!</small>' + endText + '</a>') + '</div>';
main.appendChild(fin);
var doneBtn = document.getElementById('donebtn');
doneBtn.onclick = function () { me.done = !me.done; me.manual = true; save(); refresh(); };
function refresh() {
  var n = Object.keys(me.q).length;
  if (qs.length && n >= qs.length && !me.done && !me.manual) { me.done = true; save(); }
  var qc = document.getElementById('qcount'); if (!qc) return;
  qc.textContent = qs.length ? 'Questions solved on this page: ' + n + ' of ' + qs.length : 'No questions on this page.';
  document.getElementById('qbar').style.width = (qs.length ? 100 * n / qs.length : (me.done ? 100 : 0)) + '%';
  doneBtn.textContent = me.done ? '✓ ' + word + ' complete (click to undo)' : 'Mark this ' + word.toLowerCase() + ' complete';
  doneBtn.className = 'keep' + (me.done ? ' ghost' : '');
  var li = side.querySelector('li[data-id="' + id + '"]');
  if (li) { li.classList.toggle('done', !!me.done); li.querySelector('.tick').textContent = me.done ? '✓' : ''; }
}
refresh();
})();
