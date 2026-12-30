// Load every page in headless Chrome, poke every control, answer every question
// (a wrong answer first, then the right one) and report JavaScript errors.
//   node tools/browser-test.mjs            -> every page in assets/course.js
//   node tools/browser-test.mjs learn/e05-ohms-law.html ...
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const MOBILE = process.argv.includes('--mobile');   // check layout at phone width (390 px) instead
let pages = process.argv.slice(2).filter(a => a !== '--mobile');
if (!pages.length) {
  globalThis.window = {}; createRequire(import.meta.url)(path.join(root, 'assets/course.js'));
  const C = globalThis.window.COURSE;
  pages = ['index.html', 'learn/index.html', 'glossary.html', ...C.projects.map(p => `projects/${p.id}/index.html`)];
  C.tutorial.units.forEach(u => u.lessons.forEach(l => pages.push((l.dir || 'learn') + '/' + l.file)));
  C.projects.forEach(p => p.lessons.forEach(l => pages.push((l.dir || 'projects/' + p.id) + '/' + l.file)));
  pages = pages.filter(p => fs.existsSync(path.join(root, p)));
}
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const port = 9300 + Math.floor(Math.random() * 600);
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'relay-test-'));
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--remote-debugging-port=' + port, '--user-data-dir=' + prof, '--window-size=1200,900', '--mute-audio', 'about:blank'], {stdio: 'ignore'});
const sleep = ms => new Promise(r => setTimeout(r, ms));
let info; for (let i = 0; i < 50; i++) { try { info = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); break } catch (e) { await sleep(200) } }
const ws = new WebSocket(info.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(); let errs = [];
ws.onmessage = m => { const d = JSON.parse(m.data);
  if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) }
  if (d.method === 'Page.javascriptDialogOpening') ws.send(JSON.stringify({id: ++id, method: 'Page.handleJavaScriptDialog', params: {accept: false}}));
  if (d.method === 'Runtime.exceptionThrown') errs.push('JS error: ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).split('\n').slice(0, 2).join(' | '));
  if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errs.push('console.error ' + d.params.args.map(a => a.value || a.description).join(' '));
  if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error' && !/favicon/.test(d.params.entry.url || '')) errs.push('LOG ' + d.params.entry.text + ' ' + (d.params.entry.url || ''));
};
const send = (method, params = {}) => new Promise(r => { const my = ++id; pend.set(my, r); ws.send(JSON.stringify({id: my, method, params})); setTimeout(() => { if (pend.has(my)) { pend.delete(my); r({timeout: true}) } }, 20000) });
await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable');
if (MOBILE) await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true});
const ev = async e => { const r = await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true}); return r.result?.result?.value };
let bad = 0;
for (const p of pages) { errs = [];
  await send('Page.navigate', {url: 'file://' + path.join(root, p)}); await sleep(600);
  await ev('localStorage.clear()'); await send('Page.reload'); await sleep(900);
  if (MOBILE) {
    const w = await ev(`(()=>{const W=document.documentElement.clientWidth;const wide=[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>W+2&&!e.closest('.scroll,pre,svg,.lab,table')}).slice(0,4).map(e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:''));return {sw:document.documentElement.scrollWidth,W,wide}})()`);
    const ok = w && w.sw <= w.W + 2;
    if (!ok) { bad++; console.log('✗ ' + p + '  page is ' + w.sw + 'px wide on a ' + w.W + 'px phone: ' + w.wide.join(' ')) } else console.log('✓ ' + p);
    continue;
  }
  const res = await ev(`(async()=>{const out={q:0,unsolved:[],wrongOK:[]};const sl=ms=>new Promise(r=>setTimeout(r,ms));
  const fire=(e,t)=>e.dispatchEvent(new Event(t,{bubbles:true}));
  for(const r of document.querySelectorAll('main input[type=range]')){for(const v of [r.min||0,r.max||100,(+r.min+ +r.max)/2]){r.value=v;fire(r,'input');fire(r,'change')}}
  for(const s of document.querySelectorAll('main select')){for(let i=0;i<s.options.length;i++){s.selectedIndex=i;fire(s,'input');fire(s,'change')}}
  for(const c of document.querySelectorAll('main input[type=checkbox]')){c.click();c.click()}
  for(const b of document.querySelectorAll('main button')){if(b.closest('.q')||b.closest('.finish')||b.disabled)continue;try{b.click();b.click()}catch(e){}}
  for(const g of document.querySelectorAll('main svg [tabindex], main [role=button]')){try{g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}catch(e){}}
  await sl(400);
  const qs=[...document.querySelectorAll('main .q')];out.q=qs.length;
  qs.forEach((q,n)=>{const ch=q.querySelector('.choices');
   if(ch){const w=[...ch.children].find(li=>!li.hasAttribute('data-ok'));if(w){w.querySelector('button').click();if(q.classList.contains('solved'))out.wrongOK.push(n+1)}
     const ok=ch.querySelector('[data-ok] button');ok&&ok.click();}
   else{const inp=q.querySelector('.row input');if(!inp){out.unsolved.push(n+1+'(no input)');return}
     inp.value='zzz-9999999';q.querySelector('.row button').click();if(q.classList.contains('solved'))out.wrongOK.push(n+1);
     inp.value=(q.dataset.answer!=null?q.dataset.answer:q.dataset.text).split('|')[0];q.querySelector('.row button').click();}
   if(!q.classList.contains('solved'))out.unsolved.push(n+1)});
  out.done=document.getElementById('donebtn')?.textContent||'';out.top=!!document.querySelector('.top');
  out.dw=document.documentElement.scrollWidth;return out})()`);
  await sleep(250);
  const problems = [...new Set(errs)];
  if (!res) problems.push('page test could not run');
  else {
    if (res.unsolved.length) problems.push('correct answer not accepted: q' + res.unsolved.join(',q'));
    if (res.wrongOK.length) problems.push('wrong answer accepted: q' + res.wrongOK.join(',q'));
    if (!res.top) problems.push('site menu missing (site.js did not run)');
    if (res.q && !/complete/.test(res.done)) problems.push('did not auto-complete: ' + res.done);
    if (res.dw > 1215) problems.push('page wider than the window: ' + res.dw + 'px');
  }
  if (problems.length) { bad++; console.log('✗ ' + p + '\n   ' + problems.join('\n   ')) } else console.log('✓ ' + p + ' (' + res.q + ' questions)');
}
ws.close(); chrome.kill(); await sleep(800);
try { fs.rmSync(prof, {recursive: true, force: true, maxRetries: 5, retryDelay: 300}); } catch (e) {}
console.log(`\n${pages.length - bad} of ${pages.length} pages passed`);
process.exit(bad ? 1 : 0);
