const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');let browser,server,base,course,build,images;
before(async()=>{
 course=(await import(pathToFileURL(path.join(root,'assets/programming-course.js')).href)).PROGRAMMING_COURSE;
 build=(await import(pathToFileURL(path.join(root,'assets/programming-preview.js')).href)).documentWithImages;
 images=Object.fromEntries(await Promise.all(['sprites','park','forest'].map(async n=>[n,'data:image/png;base64,'+(await fs.readFile(path.join(root,'assets/picture-games',n+'.png'))).toString('base64')])));
 server=http.createServer(async(req,res)=>{try{const file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',({'js':'text/javascript','css':'text/css','html':'text/html','png':'image/png','webp':'image/webp'})[file.split('.').pop()]||'application/octet-stream');res.end(await fs.readFile(file));}catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));base=`http://127.0.0.1:${server.address().port}`;
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
});
after(async()=>{await browser?.close();await new Promise(r=>server?.close(r));});
const get=(level,n)=>course.lessons.find(l=>l.level===level&&l.number===n);
async function preview(t,l,{kind='solution',transform}={}){const context=await browser.newContext();t.after(()=>context.close());const page=await context.newPage();await page.clock.install();const code={...l[kind]};if(transform)transform(code);await page.setContent(build(code,images));await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now()+1000)));assert.equal(await page.locator('#runError').count(),0,l.id);return page;}
async function reader(t,id,mobile=false){const context=await browser.newContext({viewport:mobile?{width:375,height:812}:{width:1440,height:1000},isMobile:mobile,hasTouch:mobile,acceptDownloads:true});t.after(()=>context.close());const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));t.after(()=>assert.deepEqual(errors,[],'course reader errors'));await page.goto(base+'/course.html?lesson='+id);await page.frameLocator('#ownPreview').locator('main').waitFor();await page.locator('#previewState').filter({hasText:'確かめ'}).waitFor();return {context,page,frame:page.frameLocator('#ownPreview')};}
async function editTask(page,l){await page.locator('#openEditor').click();for(const e of l.edits){await page.locator(`[data-language=${e.tab}]`).click();const before=await page.locator('#codeInput').inputValue();assert.ok(before.includes(e.before),l.id+' expected editable anchor');await page.locator('#codeInput').fill(before.replace(e.before,e.after));}await page.locator('#applyCode').click();await page.locator('#previewState').filter({hasText:'確かめ'}).waitFor();await page.frameLocator('#ownPreview').locator('main').waitFor();await page.locator('[data-window-minimize]').click();}

test('40 lessons have 5 substantive pages, executable patches, experiments, debugging and real screenshots',async()=>{
 const {programmingPages}=await import(pathToFileURL(path.join(root,'assets/programming-course.js')).href);
 assert.equal(course.lessons.length,40);
 for(let level=1;level<=5;level++)assert.equal(course.lessons.filter(l=>l.level===level).length,8);
 for(const l of course.lessons){
  assert.equal(programmingPages(l).length,5,l.id);assert.ok(l.terms.length>=3);assert.ok(l.reading.length>90);assert.ok(l.edits.length>0);
  const code={...l.starter};for(const e of l.edits){assert.ok(code[e.tab].includes(e.before),l.id);code[e.tab]=code[e.tab].replace(e.before,e.after);}assert.deepEqual(code,l.solution);
  assert.ok(l.solution[l.experiment.tab].includes(l.experiment.from),l.id+' experiment');assert.ok(l.solution[l.debug.tab].includes(l.debug.from),l.id+' debug');
  for(const kind of ['starter','solution'])new Function(l[kind].js);
  const image=await fs.readFile(path.join(root,'assets/programming-media',l.id+'.webp'));assert.ok(image.length>5000,l.id+' screenshot');assert.equal(image.subarray(8,12).toString(),'WEBP');
 }
});

for(const mobile of [false,true])test(`all 40 lessons and 200 pages keep text, editor and unit navigation aligned (${mobile?'phone':'PC'})`,async t=>{
 const {page,frame}=await reader(t,course.lessons[0].id,mobile);
 for(const l of course.lessons){
  await page.goto(base+'/course.html?lesson='+l.id);await frame.locator('main').waitFor();
  assert.match(await page.locator('#courseDuration').textContent(),/40回・40〜60時間/);
  assert.match(await page.locator('#courseContext').textContent(),new RegExp('レベル'+l.level+' / 第'+l.number+'回'));
  assert.equal(await page.locator('#codeInput').inputValue().then(x=>x.includes('runPictureGame')),false);
  for(let p=1;p<=5;p++){
   assert.match(await page.locator('#readingPosition').textContent(),new RegExp(p+' / 5ページ'));
   assert.equal(await page.locator('#nextUnit').isVisible(),p===5);
   assert.ok((await page.locator('#lessonArticle').textContent()).length>300);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,l.id+' page '+p);
   if(p===1){await page.locator('.result-picture img').scrollIntoViewIfNeeded();assert.equal(await page.locator('.result-picture img').evaluate(i=>i.complete&&i.naturalWidth>=900),true);}
   if(p<5){assert.match(await page.locator('#nextPage').textContent(),new RegExp('次のページ.*'+(p+1)+' / 5'));await page.locator('#nextPage').click();}
  }
  assert.match(await page.locator('#lessonArticle .self-check').textContent(),new RegExp(l.question.slice(0,8)));
 }
 for(const width of [320,375,812]){await page.setViewportSize({width,height:width===812?375:812});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);}
});

test('level one: students write variables, events, clear condition and reset in the real editor',async t=>{
 for(const n of [4,5,6]){
  const l=get(1,n),{page,frame}=await reader(t,l.id);await editTask(page,l);
  assert.equal(await frame.locator('#runError').count(),0);
  if(n===4){assert.equal(await frame.locator('#score').textContent(),'0');await page.locator('#openEditor').click();await page.locator('[data-language=js]').click();await page.locator('#codeInput').fill((await page.locator('#codeInput').inputValue()).replace('let score = 0;','let score = 3;'));await page.locator('#applyCode').click();await frame.locator('#score').filter({hasText:'3'}).waitFor();}
  if(n===5){for(let i=0;i<3;i++)await frame.locator('#collect').click();assert.equal(await frame.locator('#score').textContent(),'3');}
  if(n===6){await page.locator('#openEditor').click();await page.locator('[data-language=js]').click();await page.locator('#codeInput').fill((await page.locator('#codeInput').inputValue()).replace('const goal = 5;','const goal = 3;'));await page.locator('#applyCode').click();await frame.locator('#goal').filter({hasText:'3'}).waitFor();for(let i=0;i<2;i++)await frame.locator('#collect').click();assert.equal(await frame.locator('#collect').isEnabled(),true);await frame.locator('#collect').click();assert.equal(await frame.locator('#collect').isDisabled(),true);assert.equal(await frame.locator('#message').textContent(),'クリア！');await frame.locator('#reset').click();assert.equal(await frame.locator('#score').textContent(),'0');assert.equal(await frame.locator('#collect').isEnabled(),true);}
 }
});

test('level two: wait/start, arguments, lives, validation, keys/touch and next-stage boundaries work',async t=>{
 const p=await preview(t,get(2,8));assert.equal(await p.locator('#collect').isDisabled(),true);await p.locator('#start').click();await p.locator('#bonus').click();assert.equal(await p.locator('#score').textContent(),'2');await p.locator('#collect').click();assert.equal(await p.locator('#score').textContent(),'3');await p.locator('#bonus').click();assert.equal(await p.locator('#score').textContent(),'3');await p.locator('#nextRound').click();assert.equal(await p.locator('#round').textContent(),'2');assert.equal(await p.locator('#goal').textContent(),'5');assert.equal(await p.locator('#score').textContent(),'0');await p.locator('#nextRound').click();assert.equal(await p.locator('#round').textContent(),'2');
 await p.locator('#difficulty').selectOption('hard');assert.equal(await p.locator('#collect').isDisabled(),true);await p.locator('#name').fill('   ');await p.locator('#start').click();assert.match(await p.locator('#message').textContent(),/入力/);await p.locator('#name').fill('ロボ');await p.locator('#start').click();assert.match(await p.locator('#title').textContent(),/ロボ/);assert.equal(await p.locator('#round').textContent(),'1');
 await p.locator('body').press('ArrowRight');const x=await p.locator('#player').evaluate(e=>parseFloat(e.style.left));await p.locator('#left').click();assert.ok(await p.locator('#player').evaluate(e=>parseFloat(e.style.left))<x);for(let i=0;i<3;i++)await p.locator('#cloud').click();assert.equal(await p.locator('#lives').textContent(),'0');assert.match(await p.locator('#message').textContent(),/ゲームオーバー/);await p.locator('#bonus').click();assert.equal(await p.locator('#score').textContent(),'0');await p.locator('#reset').click();assert.equal(await p.locator('#lives').textContent(),'3');assert.equal(await p.locator('#runError').count(),0);
});

test('CSS size exercises and keyboard movement remain correct in a narrow game viewport',async t=>{
 const style=await preview(t,get(1,3));await style.setViewportSize({width:262,height:740});assert.equal(await style.locator('h1').evaluate(e=>getComputedStyle(e).fontSize),'30px');
 const move=await preview(t,get(2,8));await move.setViewportSize({width:262,height:740});await move.locator('#start').click();for(let i=0;i<12;i++)await move.locator('#right').click();
 const bounds=await move.locator('#player').evaluate(e=>({right:e.getBoundingClientRect().right,limit:document.querySelector('#stage').getBoundingClientRect().right}));assert.ok(bounds.right<=bounds.limit,bounds.right+' <= '+bounds.limit);
 const action=await preview(t,get(4,8));await action.setViewportSize({width:262,height:740});await action.locator('#start').click();for(let i=0;i<12;i++)await action.locator('#right').click();const edge=await action.locator('#player').evaluate(e=>({right:e.getBoundingClientRect().right,limit:document.querySelector('#stage').getBoundingClientRect().right}));assert.ok(edge.right<=edge.limit,edge.right+' <= '+edge.limit);for(let i=0;i<12;i++)await action.locator('#left').click();const left=await action.locator('#player').evaluate(e=>({left:e.getBoundingClientRect().left,limit:document.querySelector('#stage').getBoundingClientRect().left}));assert.ok(left.left>=left.limit);
});

test('level three: loop-built answers, one score per question, shuffled full set and matching-state guards work',async t=>{
 const quiz=await preview(t,get(3,6));const seen=[];
 for(let n=0;n<3;n++){assert.equal(await quiz.locator('#choices button').count(),3);const hint=await quiz.locator('#question').textContent();seen.push(hint);const name=hint.includes('葉っぱ')?'みどり':hint.includes('空')?'あお':'ピンク';await quiz.getByRole('button',{name,exact:true}).click();await quiz.getByRole('button',{name,exact:true}).click();assert.equal(await quiz.locator('#score').textContent(),String(n+1));await quiz.locator('#next').click();}assert.equal(new Set(seen).size,3);assert.equal(await quiz.locator('#next').isDisabled(),true);
 const cards=await preview(t,get(3,8));await cards.locator('[data-card="0"]').click();await cards.locator('[data-card="0"]').click();assert.equal(await cards.locator('#score').textContent(),'0');await cards.locator('[data-card="2"]').click();await cards.locator('[data-card="1"]').click();assert.equal(await cards.locator('[data-card="1"] .sprite').evaluate(e=>e.style.visibility),'hidden');await cards.clock.runFor(850);assert.equal(await cards.locator('[data-card="0"] .sprite').evaluate(e=>e.style.visibility),'hidden');for(let i=0;i<4;i++)await cards.locator(`[data-card="${i}"]`).click();assert.equal(await cards.locator('#score').textContent(),'2');assert.match(await cards.locator('#message').textContent(),/全部/);assert.equal(await cards.locator('#runError').count(),0);
});

test('level four: timed motion, collision, pause/resume, difficulty reset and clear stop every update',async t=>{
 const p=await preview(t,get(4,8));assert.equal(await p.locator('#time').textContent(),'30');await p.locator('#start').click();await p.clock.runFor(1000);const y=await p.locator('#item').evaluate(e=>e.style.top),time=await p.locator('#time').textContent();await p.locator('#pause').click();await p.clock.runFor(3000);assert.equal(await p.locator('#item').evaluate(e=>e.style.top),y);assert.equal(await p.locator('#time').textContent(),time);await p.locator('#pause').click();await p.clock.runFor(3400);assert.ok(Number(await p.locator('#score').textContent())>=1);
 await p.locator('#difficulty').selectOption('hard');assert.equal(await p.locator('#score').textContent(),'0');assert.equal(await p.locator('#time').textContent(),'20');const waiting=await p.locator('#item').evaluate(e=>e.style.top);await p.clock.runFor(2000);assert.equal(await p.locator('#item').evaluate(e=>e.style.top),waiting);
 const easy=await preview(t,get(4,6),{transform:c=>c.js=c.js.replace('let goal = 5;','let goal = 1;')});await easy.locator('#start').click();await easy.clock.runFor(3400);assert.equal(await easy.locator('#score').textContent(),'1');assert.match(await easy.locator('#message').textContent(),/クリア/);const before=await easy.locator('#player').evaluate(e=>e.style.left),remaining=await easy.locator('#time').textContent();await easy.locator('#right').click();await easy.clock.runFor(3000);assert.equal(await easy.locator('#player').evaluate(e=>e.style.left),before);assert.equal(await easy.locator('#time').textContent(),remaining);
});

test('original project carries only its own draft, keeps an opaque preview and exports offline HTML and reflection',async t=>{
 const {context,page,frame}=await reader(t,get(1,7).id,true);const prior={...get(1,6).solution,html:get(1,6).solution.html.replace('わたしのおやつランド','うさぎのおやつランド')};await page.evaluate(({id,code})=>{localStorage.setItem('learning-studio-web40:r1:'+id,JSON.stringify(code));localStorage.removeItem('learning-studio-web40:r1:web40-l1-07');},{id:get(1,6).id,code:prior});await page.reload();await frame.locator('#title').filter({hasText:'うさぎ'}).waitFor();assert.match(await page.locator('#starterNotice').textContent(),/引き継ぎ/);
 await page.locator('#openEditor').click();const download=page.waitForEvent('download');await page.locator('#downloadHtml').click();const html=await fs.readFile(await(await download).path(),'utf8');assert.match(html,/data:image\/png;base64/);await page.locator('[data-window-minimize]').click();for(let i=0;i<4;i++)await page.locator('#nextPage').click();await page.locator('#reflection').fill('条件を比べ、クリアちょうどで止まることを確認しました。');const memo=page.waitForEvent('download');await page.locator('#saveReflection').click();assert.match(await fs.readFile(await(await memo).path(),'utf8'),/クリアちょうど/);await page.locator('#markComplete').click();assert.match(await page.locator('#completionStatus').textContent(),/学習済み/);await page.locator('#nextUnit').click();assert.equal(await page.locator('#completionStatus').textContent(),'');await frame.locator('#title').filter({hasText:'うさぎ'}).waitFor();assert.match(await page.locator('#courseContext').textContent(),/第8回/);
 await context.setOffline(true);const offline=await context.newPage();await offline.setContent(html);for(let i=0;i<5;i++)await offline.locator('#collect').click();assert.equal(await offline.locator('#message').textContent(),'クリア！');await context.setOffline(false);
 await page.locator('#openEditor').click();await page.locator('[data-language=js]').click();await page.locator('#codeInput').fill('document.body.innerHTML="<p id=probe>動作確認</p>";try{parent.document.body.dataset.escaped="yes"}catch(e){};fetch("https://example.com/data").catch(()=>{});');const requests=[];await page.route('https://example.com/**',route=>{requests.push(route.request().url());return route.abort();});await page.locator('#applyCode').click();await frame.locator('#probe').waitFor();assert.equal(await page.locator('body').getAttribute('data-escaped'),null);assert.deepEqual(requests,[]);
});

test('level five: bonus is one-use, progress agrees, and exported site persists the best without breaking sandbox preview',async t=>{
 const {page,frame}=await reader(t,get(5,8).id);await editTask(page,get(5,8));await frame.locator('#saveState').filter({hasText:'記録保存を使えません'}).waitFor();await frame.locator('#start').click();await frame.locator('#bonus').click();assert.equal(await frame.locator('#bonus').isDisabled(),true);assert.equal(await frame.locator('#score').textContent(),'2');assert.equal(await frame.locator('#progress').evaluate(e=>e.value),2);
 const context=await browser.newContext();t.after(()=>context.close());const site=await context.newPage(),html=build(get(5,8).solution,images);await site.route(base+'/exported-game.html',r=>r.fulfill({contentType:'text/html',body:html}));await site.clock.install();await site.goto(base+'/exported-game.html');await site.clock.pauseAt(new Date(await site.evaluate(()=>Date.now()+1000)));await site.locator('#start').click();await site.locator('#bonus').click();await site.clock.runFor(5000);assert.match(await site.locator('#message').textContent(),/クリア/);const best=await site.locator('#best').textContent();assert.ok(Number(best)>=3);await site.reload();assert.equal(await site.locator('#best').textContent(),best);assert.equal(await site.locator('#score').textContent(),'0');assert.equal(await site.locator('#runError').count(),0);
});
