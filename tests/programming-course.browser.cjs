const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');let browser,server,base,course,build,images,variants,projects;
before(async()=>{
 const module=await import(pathToFileURL(path.join(root,'assets/programming-course.js')).href);course=module.PROGRAMMING_COURSE;variants=module.allProgrammingVariants();projects=module.PROJECT_COURSES;
 build=(await import(pathToFileURL(path.join(root,'assets/programming-preview.js')).href)).documentWithImages;
 images=Object.fromEntries(await Promise.all(['sprites','park','forest'].map(async n=>[n,'data:image/png;base64,'+(await fs.readFile(path.join(root,'assets/picture-games',n+'.png'))).toString('base64')])));
 server=http.createServer(async(req,res)=>{try{const file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',({'js':'text/javascript','css':'text/css','html':'text/html','png':'image/png','webp':'image/webp'})[file.split('.').pop()]||'application/octet-stream');res.end(await fs.readFile(file));}catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));base=`http://127.0.0.1:${server.address().port}`;
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
});
after(async()=>{await browser?.close();await new Promise(r=>server?.close(r));});
const get=(level,n)=>course.lessons.find(l=>l.level===level&&l.number===n);
async function preview(t,l,{kind='solution',transform}={}){const context=await browser.newContext();t.after(()=>context.close());const page=await context.newPage();await page.clock.install();const code={...l[kind]};if(transform)transform(code);await page.setContent(build(code,images));await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now()+1000)));assert.equal(await page.locator('#runError').count(),0,l.id);return page;}
async function reader(t,id,mobile=false){const context=await browser.newContext({viewport:mobile?{width:375,height:812}:{width:1440,height:1000},isMobile:mobile,hasTouch:mobile,acceptDownloads:true});t.after(()=>context.close());const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));t.after(()=>assert.deepEqual(errors,[],'course reader errors'));await page.goto(base+'/course.html?lesson='+id+'&project=search');await page.frameLocator('#ownPreview').locator('main').waitFor({state:'attached'});await page.locator('#previewState[data-state=ready]').waitFor({state:'attached'});return {context,page,frame:page.frameLocator('#ownPreview')};}
async function editTask(page,l){await page.locator('#openInlineEditor').click();for(const e of l.edits){await page.locator(`[data-language=${e.tab}]`).click();const before=await page.locator('#codeInput').inputValue();assert.ok(before.includes(e.before),l.id+' expected editable anchor');await page.locator('#codeInput').fill(before.replace(e.before,e.after));}await page.locator('#applyCode').click();await page.locator('#previewState[data-state=ready]').waitFor({state:'attached'});await page.frameLocator('#ownPreview').locator('main').waitFor({state:'attached'});await page.locator('[data-window-minimize]').click();}

test('40 lessons have 5 substantive pages, executable patches, experiments, debugging and real screenshots',async()=>{
 const {programmingPages}=await import(pathToFileURL(path.join(root,'assets/programming-course.js')).href);
 assert.equal(course.lessons.length,40);
 for(let level=1;level<=5;level++)assert.equal(course.lessons.filter(l=>l.level===level).length,8);
 for(const l of variants){
  assert.equal(programmingPages(l).length,5,l.id);assert.ok(l.terms.length>=3);assert.ok(l.reading.length>40);assert.ok(l.edits.length>0);
  const code={...l.starter};for(const e of l.edits){assert.ok(code[e.tab].includes(e.before),l.id);assert.notEqual(e.before,e.after,l.id+' meaningful edit');code[e.tab]=code[e.tab].replace(e.before,e.after);}assert.deepEqual(code,l.solution);
  assert.ok(l.solution[l.experiment.tab].includes(l.experiment.from),l.id+' experiment');assert.ok(l.solution[l.debug.tab].includes(l.debug.from),l.id+' debug');
  for(const kind of ['starter','solution'])new Function(l[kind].js);
  const image=await fs.readFile(path.join(root,'assets/programming-media',(l.mediaId||l.id)+'.webp'));assert.ok(image.length>5000,l.id+' screenshot');assert.equal(image.subarray(8,12).toString(),'WEBP');
 }
});

for(const mobile of [false,true])test(`all 40 lessons and 200 pages keep text, editor and unit navigation aligned (${mobile?'phone':'PC'})`,async t=>{
 const {page,frame}=await reader(t,course.lessons[0].id,mobile);
 for(const l of course.lessons){
  await page.goto(base+'/course.html?lesson='+l.id+'&project=search');await frame.locator('main').waitFor({state:'attached'});
  assert.match(await page.locator('#courseDuration').textContent(),/40回・40〜60時間/);
  assert.match(await page.locator('#courseContext').textContent(),new RegExp('レベル'+l.level+' / 第'+l.number+'回'));
  assert.equal(await page.locator('#codeInput').inputValue().then(x=>x.includes('runPictureGame')),false);
  for(let p=1;p<=5;p++){
   assert.match(await page.locator('#readingPosition').textContent(),new RegExp(p+' / 5ページ'));
   assert.equal(await page.locator('#nextUnit').isVisible(),p===5);
   assert.ok((await page.locator('#lessonArticle').textContent()).length>300);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,l.id+' page '+p);
   if(p===1){for(const id of ['starterNotice','draftState','previewState','draftDetails'])assert.equal(await page.locator('#'+id).isVisible(),false,l.id+' '+id);await page.locator('.result-picture img').scrollIntoViewIfNeeded();await page.locator('.result-picture img').evaluate(i=>i.decode());assert.equal(await page.locator('.result-picture img').evaluate(i=>i.complete&&i.naturalWidth>=900),true);}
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
  if(n===4){assert.equal(await frame.locator('#score').textContent(),'0');await page.locator('#openInlineEditor').click();await page.locator('[data-language=js]').click();await page.locator('#codeInput').fill((await page.locator('#codeInput').inputValue()).replace('let score = 0;','let score = 3;'));await page.locator('#applyCode').click();await frame.locator('#score').filter({hasText:'3'}).waitFor({state:'attached'});}
  if(n===5){for(let i=0;i<3;i++)await frame.locator('#collect').click();assert.equal(await frame.locator('#score').textContent(),'3');}
  if(n===6){await page.locator('#openInlineEditor').click();await page.locator('[data-language=js]').click();await page.locator('#codeInput').fill((await page.locator('#codeInput').inputValue()).replace('const goal = 5;','const goal = 3;'));await page.locator('#applyCode').click();await frame.locator('#goal').filter({hasText:'3'}).waitFor({state:'attached'});for(let i=0;i<2;i++)await frame.locator('#collect').click();assert.equal(await frame.locator('#collect').isEnabled(),true);await frame.locator('#collect').click();assert.equal(await frame.locator('#collect').isDisabled(),true);assert.equal(await frame.locator('#message').textContent(),'クリア！');await frame.locator('#reset').click();assert.equal(await frame.locator('#score').textContent(),'0');assert.equal(await frame.locator('#collect').isEnabled(),true);}
 }
});

test('level two: explore locations, finite chances, difficulty, keys/touch, validation and next stages',async t=>{
 const first=await preview(t,get(2,1));assert.equal(await first.locator('#spot0').isDisabled(),true);await first.locator('#start').click();await first.locator('#spot0').click();assert.equal(await first.locator('#score').textContent(),'1');assert.match(await first.locator('#message').textContent(),/クリア/);
 const p=await preview(t,get(2,8));assert.equal(await p.locator('#open').isDisabled(),true);await p.locator('#start').click();await p.locator('#nextRound').click();assert.equal(await p.locator('#round').textContent(),'1');
 await p.locator('#spot0').click();await p.locator('#spot0').click();assert.equal(await p.locator('#score').textContent(),'1');assert.equal(await p.locator('#lives').textContent(),'5');
 await p.locator('#spot1').click();assert.equal(await p.locator('#lives').textContent(),'4');await p.locator('#spot1').click();assert.equal(await p.locator('#lives').textContent(),'4');
 await p.locator('#spot3').click();await p.locator('#spot6').click();assert.match(await p.locator('#message').textContent(),/クリア/);await p.locator('#nextRound').click();assert.equal(await p.locator('#round').textContent(),'2');assert.equal(await p.locator('#score').textContent(),'0');assert.equal(await p.locator('#lives').textContent(),'5');assert.equal(await p.locator('#spot1').getAttribute('data-monster'),'yes');assert.equal(await p.locator('#spot0').getAttribute('data-monster'),'no');
 await p.locator('#difficulty').selectOption('hard');assert.equal(await p.locator('#open').isDisabled(),true);await p.locator('#name').fill('   ');await p.locator('#start').click();assert.match(await p.locator('#message').textContent(),/入力/);await p.locator('#name').fill('ロボ');await p.locator('#start').click();assert.match(await p.locator('#title').textContent(),/ロボ/);assert.equal(await p.locator('#round').textContent(),'1');
 await p.locator('body').press('ArrowRight');assert.equal(await p.locator('#spot1').getAttribute('class'),'spot selected');await p.locator('#down').click();assert.equal(await p.locator('#spot4').getAttribute('class'),'spot selected');
 for(const i of [1,2,4])await p.locator('#spot'+i).click();assert.equal(await p.locator('#lives').textContent(),'0');assert.match(await p.locator('#message').textContent(),/チャンス/);assert.equal(await p.locator('#spot0').isDisabled(),true);await p.locator('#reset').click();assert.equal(await p.locator('#lives').textContent(),'3');assert.equal(await p.locator('#runError').count(),0);
});

test('CSS size exercises and keyboard movement remain correct in a narrow game viewport',async t=>{
 const style=await preview(t,get(1,3));await style.setViewportSize({width:262,height:740});assert.equal(await style.locator('h1').evaluate(e=>getComputedStyle(e).fontSize),'30px');
 const move=await preview(t,get(2,8));await move.setViewportSize({width:262,height:740});await move.locator('#start').click();for(let i=0;i<12;i++)await move.locator('#right').click();assert.equal(await move.locator('.spot.selected').getAttribute('id'),'spot2');assert.equal(await move.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 const maze=await preview(t,get(4,8));await maze.setViewportSize({width:262,height:740});assert.equal(await maze.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await maze.locator('#start').click();for(let i=0;i<12;i++)await maze.locator('#left').click();assert.equal(await maze.locator('[data-cell="0"]').getAttribute('class'),'space-cell current');

});

test('level three: rescue route, safe water checks, unique random stars, collection and data-driven courses',async t=>{
 const p=await preview(t,get(3,8));assert.equal(await p.locator('[data-tile]').count(),15);assert.equal(await p.locator('[data-tile="1"]').isDisabled(),true);await p.locator('#start').click();await p.locator('[data-tile="5"]').click();assert.match(await p.locator('#message').textContent(),/水/);assert.equal(await p.locator('.current').getAttribute('data-tile'),'0');
 const placed=await p.evaluate(()=>stars.slice());assert.equal(placed.length,3);assert.equal(new Set(placed).size,3);assert.equal(placed.every(n=>[1,2,7,12,13].includes(n)),true);
 await p.locator('#right').click();const score=await p.locator('#score').textContent();await p.locator('#left').click();await p.locator('#right').click();assert.equal(await p.locator('#score').textContent(),score);
 for(const n of [2,7,12,13,14])await p.locator('[data-tile="'+n+'"]').click();assert.equal(await p.locator('#score').textContent(),'3');assert.match(await p.locator('#message').textContent(),/レスキュー.*クリア/);const finish=await p.locator('.current').getAttribute('data-tile');await p.locator('#left').click();assert.equal(await p.locator('.current').getAttribute('data-tile'),finish);
 await p.locator('#route').selectOption('1');assert.equal(await p.locator('[data-tile="5"]').getAttribute('data-kind'),'stone');assert.equal(await p.locator('[data-tile="1"]').getAttribute('data-kind'),'water');assert.equal(await p.locator('#score').textContent(),'0');assert.equal(await p.locator('[data-tile="5"]').isDisabled(),true);await p.locator('#start').click();await p.locator('#down').click();assert.equal(await p.locator('.current').getAttribute('data-tile'),'5');assert.equal(await p.locator('#runError').count(),0);
});

test('level four: maze walls, stars, rocket condition, timer, pause and animated alien collision',async t=>{
 const p=await preview(t,get(4,8));await p.locator('#start').click();await p.locator('#down').click();assert.match(await p.locator('#message').textContent(),/壁/);assert.equal(await p.locator('[data-cell="0"]').getAttribute('class'),'space-cell current');await p.locator('#right').click();assert.equal(await p.locator('#score').textContent(),'1');await p.locator('#right').click();assert.match(await p.locator('#message').textContent(),/壁/);
 await p.locator('#pause').click();const time=await p.locator('#time').textContent(),alien=await p.locator('.alien').getAttribute('data-cell');await p.clock.runFor(3500);assert.equal(await p.locator('#time').textContent(),time);assert.equal(await p.locator('.alien').getAttribute('data-cell'),alien);await p.locator('#pause').click();await p.clock.runFor(1100);assert.notEqual(await p.locator('.alien').getAttribute('data-cell'),alien);assert.equal(Number(await p.locator('#time').textContent()),Number(time)-1);
 // Put the alien on the next reachable central square, then walk into it.
 await p.evaluate(()=>{enemyX=1;enemyClock=0;});await p.locator('#down').click();await p.locator('#down').click();assert.equal(await p.locator('[data-cell="0"]').getAttribute('class'),'space-cell current');assert.equal(await p.locator('#score').textContent(),'1');assert.match(await p.locator('#message').textContent(),/宇宙人/);
 const finish=await preview(t,get(4,7));await finish.locator('#start').click();for(const dir of ['right','down','down','right','left','left','down','down','right','right','right','right'])await finish.locator('#'+dir).click();assert.equal(await finish.locator('#score').textContent(),'3');assert.match(await finish.locator('#message').textContent(),/ロケット.*クリア/);const remaining=await finish.locator('#time').textContent();await finish.clock.runFor(4000);await finish.locator('#left').click();assert.equal(await finish.locator('[data-cell="24"]').getAttribute('class'),'space-cell current');assert.equal(await finish.locator('#time').textContent(),remaining);
 const timeout=await preview(t,get(4,6));await timeout.clock.runFor(2000);assert.equal(await timeout.locator('#time').textContent(),'30');await timeout.locator('#start').click();await timeout.clock.runFor(30000);assert.equal(await timeout.locator('#time').textContent(),'0');assert.match(await timeout.locator('#message').textContent(),/時間切れ/);await timeout.locator('#right').click();assert.equal(await timeout.locator('[data-cell="0"]').getAttribute('class'),'space-cell current');assert.equal(await timeout.locator('#runError').count(),0);
});

test('original project carries only its own draft, keeps an opaque preview and exports offline HTML and reflection',async t=>{
 const {context,page,frame}=await reader(t,get(1,7).id,true);const prior={...get(1,6).solution,html:get(1,6).solution.html.replace('わたしのおやつランド','うさぎのおやつランド')};await page.evaluate(({id,code})=>{localStorage.setItem('learning-studio-web40:r1:'+id,JSON.stringify(code));localStorage.removeItem('learning-studio-web40:r1:web40-l1-07');},{id:get(1,6).id,code:prior});await page.reload();await frame.locator('#title').filter({hasText:'うさぎ'}).waitFor({state:'attached'});assert.match(await page.locator('#starterNotice').textContent(),/引き継ぎ/);
 await page.locator('#openInlineEditor').click();const download=page.waitForEvent('download');await page.locator('#downloadHtml').click();const html=await fs.readFile(await(await download).path(),'utf8');assert.match(html,/data:image\/png;base64/);await page.locator('[data-window-minimize]').click();for(let i=0;i<4;i++)await page.locator('#nextPage').click();await page.locator('#reflection').fill('条件を比べ、クリアちょうどで止まることを確認しました。');const memo=page.waitForEvent('download');await page.locator('#saveReflection').click();assert.match(await fs.readFile(await(await memo).path(),'utf8'),/クリアちょうど/);await page.locator('#markComplete').click();assert.match(await page.locator('#completionStatus').textContent(),/学習済み/);await page.locator('#nextUnit').click();assert.equal(await page.locator('#completionStatus').textContent(),'');await frame.locator('#title').filter({hasText:'うさぎ'}).waitFor({state:'attached'});assert.match(await page.locator('#courseContext').textContent(),/第8回/);
 await context.setOffline(true);const offline=await context.newPage();await offline.setContent(html);for(let i=0;i<5;i++)await offline.locator('#collect').click();assert.equal(await offline.locator('#message').textContent(),'クリア！');await context.setOffline(false);
 await page.locator('#openInlineEditor').click();await page.locator('[data-language=js]').click();await page.locator('#codeInput').fill('document.body.innerHTML="<p id=probe>動作確認</p>";try{parent.document.body.dataset.escaped="yes"}catch(e){};fetch("https://example.com/data").catch(()=>{});');const requests=[];await page.route('https://example.com/**',route=>{requests.push(route.request().url());return route.abort();});await page.locator('#applyCode').click();await frame.locator('#probe').waitFor({state:'attached'});assert.equal(await page.locator('body').getAttribute('data-escaped'),null);assert.deepEqual(requests,[]);
});

test('four level five genres have matching features, progress and safe persistent records',async t=>{
 for(const key of ['search','rescue','maze','action']){
  const l=projects[key].lessons[7],p=await preview(t,l);const errors=[];p.on('pageerror',e=>errors.push(e.message));
  if(key==='rescue'){await p.locator('#start').click();await p.locator('#hint').click();assert.equal(await p.locator('#hint').isDisabled(),true);assert.equal(await p.locator('.hint').getAttribute('data-tile'),'1');for(const n of [1,2,7,12,13,14])await p.locator('[data-tile="'+n+'"]').click();assert.equal(await p.locator('#score').textContent(),'4');assert.equal(await p.locator('#progress').evaluate(e=>e.value),4);assert.match(await p.locator('#message').textContent(),/クリア/);}
  if(key==='maze'){await p.locator('#start').click();assert.equal(await p.locator('#time').textContent(),'45');await p.locator('#addTime').click();assert.equal(await p.locator('#time').textContent(),'50');assert.equal(await p.locator('#addTime').isDisabled(),true);await p.locator('#pause').click();await p.clock.runFor(3000);assert.equal(await p.locator('#time').textContent(),'50');}
  if(key==='search'){await p.locator('#hint').click();assert.equal(await p.locator('#score').textContent(),'0');await p.locator('#start').click();await p.locator('#spot0').click();await p.locator('#hint').click();assert.equal(await p.locator('#hint').isDisabled(),true);assert.equal(await p.locator('.spot.selected').getAttribute('id'),'spot3');await p.locator('#open').click();assert.equal(await p.locator('#score').textContent(),'2');}
  if(key==='action'){await p.locator('#start').click();await p.locator('#bonus').click();assert.equal(await p.locator('#bonus').isDisabled(),true);assert.equal(await p.locator('#score').textContent(),'2');await p.locator('#pause').click();const time=await p.locator('#time').textContent();await p.clock.runFor(2500);assert.equal(await p.locator('#time').textContent(),time);}
  await p.locator('details summary').click();await p.locator('#debugButton').click();assert.ok((await p.locator('#debugState').textContent()).length>8);assert.equal(await p.locator('#runError').count(),0);assert.deepEqual(errors,[]);
 }
 const context=await browser.newContext();t.after(()=>context.close());const site=await context.newPage(),html=build(projects.action.lessons[7].solution,images);await site.route(base+'/exported-game.html',r=>r.fulfill({contentType:'text/html',body:html}));await site.clock.install();await site.goto(base+'/exported-game.html');await site.clock.pauseAt(new Date(await site.evaluate(()=>Date.now()+1000)));await site.locator('#start').click();await site.locator('#bonus').click();const best=await site.locator('#best').textContent();assert.equal(best,'2');await site.reload();assert.equal(await site.locator('#best').textContent(),best);assert.equal(await site.locator('#score').textContent(),'0');
});

test('page timing is explicit, examples are labelled, and page navigation differs from next unit',async t=>{
 const {page}=await reader(t,get(1,1).id,true);
 assert.equal(await page.locator('.page-tasks li').count(),2);assert.doesNotMatch(await page.locator('.page-tasks').textContent(),/予想|自分の画面を見比べ/);assert.match(await page.locator('.now-task').textContent(),/本編のコードはまだ入力しません/);assert.match(await page.locator('.result-picture .example-label').textContent(),/完成例の画像/);assert.equal(await page.locator('#courseEditor').isVisible(),false);
 await page.locator('#nextPage').click();assert.match(await page.locator('.now-task').textContent(),/まだ書き換えません/);assert.equal(await page.locator('#courseEditor').isVisible(),false);await page.locator('#openInlineEditor').click();assert.equal(await page.locator('#courseEditor').isVisible(),true);await page.locator('[data-window-minimize]').click();await page.locator('#nextPage').click();assert.match(await page.locator('.now-task').textContent(),/ここからコードを入力/);
 assert.equal(await page.locator('#ownPreviewTitle').textContent(),'エディタを開き、実際に自分で作る画面');await page.locator('#nextPage').click();await page.locator('#nextPage').click();assert.equal(await page.locator('#nextPage').isVisible(),false);assert.match(await page.locator('#nextUnit').textContent(),/次の回へ進む/);await page.locator('#nextUnit').click();assert.match(await page.locator('#courseContext').textContent(),/第2回/);assert.match(await page.locator('#readingPosition').textContent(),/1 \/ 5ページ/);
});

test('project picker keeps each genre draft isolated and preserves first edition bookmarks',async t=>{
 const {page,frame}=await reader(t,get(1,1).id,true);
 await page.goto(base+'/course.html?lesson=web40-project-01');await page.locator('#projectPicker:not([hidden])').waitFor();assert.equal(await page.locator('[data-project]').count(),4);assert.equal(await page.locator('#lessonContent').isVisible(),false);
 await page.locator('[data-project=rescue]').click();await frame.locator('#river').waitFor({state:'attached'});await editTask(page,projects.rescue.lessons[0]);await page.locator('#openInlineEditor').click();await page.locator('[data-language=html]').click();await page.locator('#codeInput').fill((await page.locator('#codeInput').inputValue()).replace('<h1 id="title">','<h1 id="title">レスキューの自分の作品 '));await page.locator('[data-window-minimize]').click();await page.locator('#changeProject').click();await page.locator('[data-project=maze]').click();await frame.locator('#maze').waitFor({state:'attached'});assert.doesNotMatch(await page.locator('#codeInput').inputValue(),/レスキューの自分の作品/);await page.locator('#changeProject').click();await page.locator('[data-project=rescue]').click();await page.locator('#ownScreenPanel>summary').click();await frame.locator('h1').filter({hasText:'レスキューの自分の作品'}).waitFor({state:'attached'});assert.match(await page.locator('#courseContext').textContent(),/恐竜たまご/);
 await page.evaluate(()=>localStorage.setItem('learning-studio-web40:r1:web40-l2-08',JSON.stringify({html:'<main><h1>以前の作品を保管</h1></main>',css:'',js:''})));await page.goto(base+'/course.html?lesson=web40-l2-08');await frame.locator('h1').filter({hasText:'以前の作品を保管'}).waitFor({state:'attached'});assert.equal(await page.locator('#editionNotice').isVisible(),true);assert.match(page.url(),/edition=1/);
 await page.goto(base+'/course.html?lesson=web40-search-08');await frame.locator('#board').waitFor({state:'attached'});assert.doesNotMatch(await page.locator('#codeInput').inputValue(),/以前の作品を保管/);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('learning-studio-web40:r1:web40-l2-08')).html.includes('以前の作品を保管')),true);
});


test('graduation carries a prior personal game with editable extension points and separate reflections',async t=>{
 const {page,frame}=await reader(t,get(3,8).id);
 await page.evaluate(({id,code})=>localStorage.setItem('learning-studio-web40:r1:'+id,JSON.stringify(code)),{id:get(3,8).id,code:{...get(3,8).solution,html:get(3,8).solution.html.replace('石の足場をたどって','わたしが工夫した川です。石の足場をたどって')}});
 await page.goto(base+'/course.html?lesson=web40-project-01&project=rescue');await frame.locator('#river').waitFor({state:'attached'});assert.match(await page.locator('#starterNotice').textContent(),/引き継ぎ/);await page.locator('#openInlineEditor').click();await page.locator('[data-language=js]').click();const source=await page.locator('#codeInput').inputValue();assert.match(source,/卒業制作の起動時に使う部分/);assert.match(source,/卒業制作の機能をここへ追加/);await page.locator('[data-language=html]').click();assert.match(await page.locator('#codeInput').inputValue(),/わたしが工夫した川/);await page.locator('[data-window-minimize]').click();
 for(let n=0;n<2;n++){
  await editTask(page,projects.rescue.lessons[n]);for(let i=0;i<4;i++)await page.locator('#nextPage').click();await page.locator('#nextUnit').click();await frame.locator('#river').waitFor({state:'attached'});
 }
 await editTask(page,projects.rescue.lessons[2]);assert.equal(await frame.locator('#runError').count(),0);assert.equal(await frame.locator('#progress').count(),1);assert.match(await frame.locator('#instructions').textContent(),/わたしが工夫した川/);
});

test('completed example plays independently, reopens on mobile, and leaves the personal draft intact',async t=>{
 const {page,frame}=await reader(t,get(1,6).id,true),before=await page.locator('#codeInput').inputValue();
 await page.locator('#ownScreenPanel>summary').click();await page.locator('#sampleGame summary').click();const example=page.frameLocator('#sampleFrame');await example.locator('#collect').click();await example.locator('#collect').click();assert.equal(await example.locator('#score').textContent(),'2');assert.equal(await frame.locator('#score').textContent(),'0');
 await page.locator('#sampleGame summary').click();await page.locator('#sampleGame summary').click();await example.locator('#collect').click();assert.equal(await example.locator('#score').textContent(),'3');assert.equal(await page.locator('#codeInput').inputValue(),before);assert.equal(await example.locator('#runError').count(),0);
});

async function detached(page){const opened=page.waitForEvent('popup');await page.locator('#openEditor').click();const editor=await opened;await editor.frameLocator('#windowPreview').locator('body').waitFor();await editor.locator('#windowPreviewState[data-state=ready]').waitFor();return editor;}
test('separate editor syncs code, apply, page and unit changes, keeps drafts when either window closes',async t=>{
 const {context,page,frame}=await reader(t,get(1,4).id);await page.locator('#openInlineEditor').click();assert.equal(await page.locator('#courseEditor').isVisible(),true);const editor=await detached(page);assert.equal(await page.locator('#courseEditor').isVisible(),false);assert.match(await editor.locator('#windowLesson').textContent(),/第4回/);
 await editor.locator('[data-language=js]').click();await editor.locator('#windowCode').fill(get(1,4).solution.js.replace('let score = 0;','let score = 7;'));await editor.locator('#windowApply').click();await frame.locator('#score').filter({hasText:'7'}).waitFor({state:'attached'});assert.equal(await editor.frameLocator('#windowPreview').locator('#score').textContent(),'7');
 await page.locator('#nextPage').click();assert.equal(await editor.locator('#windowCode').inputValue(),get(1,4).solution.js.replace('let score = 0;','let score = 7;'));
 for(let i=0;i<3;i++)await page.locator('#nextPage').click();await page.locator('#nextUnit').click();await editor.locator('#windowLesson').filter({hasText:'第5回'}).waitFor();assert.match(await editor.locator('#windowCode').inputValue(),/scoreLabel/);
 await editor.locator('[data-language=html]').click();await editor.locator('#windowCode').fill((await editor.locator('#windowCode').inputValue()).replace('わたしのおやつランド','別モニターの作品'));await editor.close();await page.locator('#externalEditorState').filter({hasText:'閉じました'}).waitFor();
 const again=await detached(page);await again.locator('[data-language=html]').click();assert.match(await again.locator('#windowCode').inputValue(),/別モニターの作品/);
 await page.close();await again.locator('#windowCode').fill((await again.locator('#windowCode').inputValue()).replace('別モニターの作品','教材を閉じても保存'));const download=again.waitForEvent('download');await again.locator('#windowDownload').click();const html=await fs.readFile(await(await download).path(),'utf8');assert.match(html,/教材を閉じても保存/);assert.match(html,/data:image\/png;base64/);assert.equal((await context.pages()).includes(again),true);
});

test('mini project is independent, preserved on mode switches, and the HTML guide follows the actual code',async t=>{
 const {page,frame}=await reader(t,get(1,1).id,true);await editTask(page,get(1,1));for(let i=0;i<3;i++)await page.locator('#nextPage').click();
 assert.equal(await page.locator('.practice-basic').isVisible(),true);assert.equal(await page.locator('.practice-stretch').isVisible(),true);assert.match(await page.locator('.structure-guide').textContent(),/HTMLタブのコードは、HTMLファイルの中から/);assert.match(await page.locator('#structureSource').textContent(),/わたしのおやつランド/);
 const editor=await detached(page);await editor.locator('#miniWork').click();assert.match(await editor.locator('#windowCode').inputValue(),/<main>/);assert.match(await editor.locator('#windowCode').inputValue(),/snack-surprise/);
 const mini='<main><h1>きょうのゲーム案内</h1><p>ねこが主役です。</p><p>星を集めます。</p><h2>遊び方</h2><ul><li>スタートを押す</li><li>おやつを選ぶ</li><li>得点を見る</li></ul></main>';
 await editor.locator('#windowCode').fill(mini);await editor.locator('#windowApply').click();await editor.frameLocator('#windowPreview').locator('h1').filter({hasText:'きょうのゲーム案内'}).waitFor();assert.equal(await editor.frameLocator('#windowPreview').locator('li').count(),3);assert.equal(await frame.locator('h1').textContent(),'わたしのおやつランド');
 await editor.locator('#mainWork').click();assert.match(await editor.locator('#windowCode').inputValue(),/わたしのおやつランド/);await editor.locator('#miniWork').click();assert.equal(await editor.locator('#windowCode').inputValue(),mini);await page.locator('#practiceNotes').fill('見出しと段落を自分で書き、リスト3項目を確認しました。');await page.reload();await page.locator('#practiceNotes').filter({visible:true}).waitFor();assert.match(await page.locator('#practiceNotes').inputValue(),/リスト3項目/);
});

test('popup blocked fallback and forged editor messages cannot replace a draft',async t=>{
 const {page}=await reader(t,get(1,1).id);await page.evaluate(()=>window.open=()=>null);await page.locator('#openEditor').click();assert.match(await page.locator('#externalEditorState').textContent(),/ポップアップ/);await page.locator('#openInlineEditor').click();assert.equal(await page.locator('#courseEditor').isVisible(),true);
 const before=await page.locator('#codeInput').inputValue();await page.evaluate(()=>window.postMessage({protocol:'learning-studio-editor-v1',session:'fake',type:'changed',key:'learning-studio-web40:r1:web40-l1-01',code:{html:'forged',css:'',js:''}},location.origin));assert.equal(await page.locator('#codeInput').inputValue(),before);
});

test('external edits still apply when popup local storage cannot save',async t=>{
 const {page,frame}=await reader(t,get(1,1).id),editor=await detached(page);await editor.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('full','QuotaExceededError');};});await editor.locator('[data-language=html]').click();await editor.locator('#windowCode').fill((await editor.locator('#windowCode').inputValue()).replace('ねこのおやつランド','保存できない場合の作品'));await editor.locator('#windowApply').click();await frame.locator('h1').filter({hasText:'保存できない場合の作品'}).waitFor({state:'attached'});assert.match(await editor.locator('#windowSaveState').textContent(),/保存できません/);assert.match(await editor.locator('#windowCode').inputValue(),/保存できない場合の作品/);
});


test('external preview stays opaque and can return editing to the course',async t=>{
 const {page}=await reader(t,get(1,1).id),editor=await detached(page);await editor.locator('[data-language=js]').click();await editor.locator('#windowCode').fill('document.body.innerHTML="<p id=isolated>隔離された結果</p>";try{parent.document.body.dataset.escaped="yes";parent.opener.document.body.dataset.escaped="yes"}catch(e){};fetch("https://example.com/probe").catch(()=>{});');const requests=[];await editor.route('https://example.com/**',route=>{requests.push(route.request().url());return route.abort();});await editor.locator('#windowApply').click();await editor.frameLocator('#windowPreview').locator('#isolated').waitFor();assert.equal(await editor.locator('body').getAttribute('data-escaped'),null);assert.equal(await page.locator('body').getAttribute('data-escaped'),null);assert.deepEqual(requests,[]);const closed=editor.waitForEvent('close');await editor.locator('#returnInline').click();await closed;assert.equal(await page.locator('#courseEditor').isVisible(),true);await page.locator('[data-language=js]').click();assert.match(await page.locator('#codeInput').inputValue(),/隔離された結果/);
});

test('mini practice remains available as a native new tab when popup opening is blocked',async t=>{
 const {page,frame}=await reader(t,get(1,1).id,true);for(let i=0;i<3;i++)await page.locator('#nextPage').click();await page.evaluate(()=>window.open=()=>null);await page.locator('#openEditor').click();const opened=page.waitForEvent('popup');await page.locator('.mini-tab-link').click();const mini=await opened;await mini.locator('#windowPreviewState[data-state=ready]').waitFor();assert.equal(await mini.locator('#mainWork').isVisible(),false);assert.match(await mini.locator('#windowCode').inputValue(),/snack-surprise/);await mini.locator('#windowCode').fill('<main><h1>白紙からの別作品</h1><p>自分で書きました。</p></main>');await mini.locator('#windowApply').click();await mini.frameLocator('#windowPreview').locator('h1').filter({hasText:'白紙からの別作品'}).waitFor();assert.equal(await frame.locator('h1').textContent(),'ねこのおやつランド');
});


test('an external draft made after reloading the textbook is kept when reopening the editor',async t=>{
 const {page}=await reader(t,get(1,1).id),editor=await detached(page);await page.reload();await page.frameLocator('#ownPreview').locator('main').waitFor({state:'attached'});await editor.locator('[data-language=html]').click();await editor.locator('#windowCode').fill((await editor.locator('#windowCode').inputValue()).replace('ねこのおやつランド','再読み込みの後の作品'));const oldURL=editor.url();await page.locator('#openEditor').click();await editor.waitForURL(url=>url.href!==oldURL);await editor.locator('#windowPreviewState[data-state=ready]').waitFor();await editor.locator('[data-language=html]').click();assert.match(await editor.locator('#windowCode').inputValue(),/再読み込みの後の作品/);
});


test('every current lesson has a substantial basic task and independent stretch requirements',async()=>{
 const {practiceFor}=await import(pathToFileURL(path.join(root,'assets/programming-practice.js')).href);const titles=new Set();for(const l of variants){const p=practiceFor(l);assert.ok(p.actions.length>=3,l.id);assert.equal(p.checks.length,3,l.id);assert.equal(p.stretchChecks.length,3,l.id);assert.ok(p.stretch.trim(),l.id);assert.ok(['main','mini'].includes(p.where));if(l.level<5)titles.add(p.title);}assert.equal(titles.size,32);assert.match(practiceFor(get(1,1)).actions.join(' '),/ulとli/);assert.match(practiceFor(projects.maze.lessons[3]).actions.join(' '),/宇宙人を止める/);
});

test('guidance separates introduction, current capabilities, instructions and storage status',async t=>{
 const l=get(1,1),{page,frame}=await reader(t,l.id);
 assert.match(await page.locator('#lessonArticle').textContent(),/ゲームの紹介文/);
 assert.doesNotMatch(await frame.locator('main').textContent(),/遊び方をこれから作ります|作った機能を、ここで/);
 for(const id of ['starterNotice','draftState','previewState','draftDetails'])assert.equal(await page.locator('#'+id).isVisible(),false,id);
 assert.match(await page.locator('#previewGuide').textContent(),/まだ編集・操作する必要はありません/);
 await page.reload();await page.locator('#previewState[data-state=ready]').waitFor({state:'attached'});
 assert.equal(await page.locator('#draftDetails').isVisible(),false);
 await page.locator('#nextPage').click();assert.match(await page.locator('#previewGuide').textContent(),/まだ書き換えません/);
 await page.locator('#ownScreenPanel>summary').click();await page.locator('#draftDetails summary').click();assert.match(await page.locator('#starterNotice').textContent(),/保存されていた/);
 await page.locator('#nextPage').click();assert.equal(await page.locator('.verification li').count(),2);assert.match(await page.locator('.verification').textContent(),/自分で入力した作品名/);assert.doesNotMatch(await page.locator('.verification').textContent(),/完成例の作品名|3ページ目の入力後/);
 await editTask(page,l);assert.match(await frame.locator('main').textContent(),/ねこにおやつを届けるゲームです。/);
 await page.locator('#previousPage').click();await page.locator('#previousPage').click();
 for(const id of ['starterNotice','draftState','previewState','draftDetails'])assert.equal(await page.locator('#'+id).isVisible(),false,id+' after editing');
});

test('stock draft copy updates without replacing student code or previous editions',async()=>{
 const {upgradeAuthoredDraft}=await import(pathToFileURL(path.join(root,'assets/programming-lesson-copy.js')).href);
 const {previousProgrammingLesson}=await import(pathToFileURL(path.join(root,'assets/programming-course.js')).href);
 for(const l of variants.filter(l=>l.previousCode))for(const phase of ['starter','solution']){
  const prior={...l.previousCode[phase]},edited={...prior,css:prior.css+'\n/* 生徒の工夫 */',html:prior.html.replace(/(<h1[^>]*>)[\s\S]*?(<\/h1>)/,'$1自分の名前$2')};
  const upgraded=upgradeAuthoredDraft(edited,l);assert.match(upgraded.html,/自分の名前/);assert.equal(upgraded.css,edited.css);assert.equal(upgraded.js,edited.js);assert.doesNotMatch(upgraded.html,/遊び方をこれから作ります|作った機能を、ここで/);
 }
 const l=get(2,1),old=l.previousCode.solution;assert.match(upgradeAuthoredDraft(old,l).html,/>場所1をさがす<\/button>/);
 const customized={...old,html:old.html.replace(/(<p id="instructions">)[\s\S]*?(<\/p>)/,'$1自分で書いた説明$2'),js:old.js+'\n// 生徒の関数'};
 assert.deepEqual(upgradeAuthoredDraft(customized,l),customized);
 assert.match(previousProgrammingLesson('web40-l1-01').solution.html,/遊び方をこれから作ります/);
});

test('early completed examples only promise operations already implemented in that round',async t=>{
 for(const n of [1,2,3,4]){const p=await preview(t,get(1,n));assert.equal(await p.locator('#runError').count(),0);if(n>=3){await p.locator('#collect').click();assert.equal(await p.locator('#score').textContent(),'0');assert.match(await p.locator('#instructions').textContent(),/第5回/);}}
 for(const n of [1,2,3,4,5]){const p=await preview(t,get(2,n));assert.equal(await p.locator('#open').textContent(),n<=4?'場所1をさがす':'選んだ場所をさがす');}
 for(const n of [1,2,3]){const p=await preview(t,get(3,n));await p.locator('#start').click();for(const i of [1,2,7,12,13,14])await p.locator('[data-tile="'+i+'"]').click();assert.equal(await p.locator('#score').textContent(),'0');assert.doesNotMatch(await p.locator('#message').textContent(),/クリア/);assert.match(await p.locator('#instructions').textContent(),/第4回|次回|星は集められず/);}
 for(const n of [1,2,3,4]){const p=await preview(t,get(4,n));await p.locator('#start').click();await p.locator('#right').click();await p.locator('#right').click();assert.equal(await p.locator('.current').getAttribute('data-cell'),n<3?'2':'1');assert.match(await p.locator('#instructions').textContent(),/第3回|次回|第5回/);}
});

test('first-page save and loading failures remain visible instead of reporting successful work',async t=>{
 const {page}=await reader(t,get(1,1).id);await page.addInitScript(()=>Storage.prototype.setItem=function(){throw Error('quota');});await page.reload();await page.locator('#previewState[data-state=ready]').waitFor({state:'attached'});assert.equal(await page.locator('#saveWarning').isVisible(),true);assert.match(await page.locator('#saveWarning').textContent(),/保存できません/);assert.equal(await page.locator('#draftDetails').isVisible(),false);
 const {page:offline}=await reader(t,get(1,1).id);await offline.route('**/assets/picture-games/*.png*',r=>r.abort());await offline.reload();await offline.locator('#previewState[data-state=error]').waitFor();assert.equal(await offline.locator('#previewState').isVisible(),true);
});

for(const mobile of [false,true])test(`first lesson previews the completed game, then explains structure before writing (${mobile?'phone':'PC'})`,async t=>{
 const {page,frame}=await reader(t,get(1,1).id,mobile);const before=await page.locator('#codeInput').inputValue();
 const game=page.frameLocator('#levelOneGame');await game.locator('#collect').click();assert.equal(await game.locator('#score').textContent(),'1');for(let n=0;n<4;n++)await game.locator('#collect').click();assert.equal(await game.locator('#collect').isDisabled(),true);assert.equal(await game.locator('#message').textContent(),'クリア！');await game.locator('#reset').click();assert.equal(await game.locator('#score').textContent(),'0');assert.equal(await game.locator('#collect').isEnabled(),true);
 assert.equal(await page.locator('.example-target .example-quote').first().textContent(),'わたしのおやつランド');assert.equal(await page.locator('.example-target .example-quote').nth(1).textContent(),'ねこにおやつを届けるゲームです。');assert.match(await page.locator('.provided-note').textContent(),/最初から用意してある案内/);assert.equal(await page.locator('#lessonArticle').evaluate(e=>!!(e.querySelector('.today-example').compareDocumentPosition(e.querySelector('.result-picture'))&Node.DOCUMENT_POSITION_FOLLOWING)),true);
 assert.match(await page.locator('.first-success').textContent(),/第8回まで学んだ後の完成例/);assert.match(await page.locator('.first-success').textContent(),/今日、自分で作るのは作品名と紹介文/);assert.equal(await frame.locator('#score').textContent(),'0');assert.equal(await page.locator('#codeInput').inputValue(),before);await page.locator('.first-success').screenshot({path:`/tmp/completed-game-${mobile?'phone':'pc'}.png`});
 await page.locator('#nextPage').click();assert.equal(await page.locator('.html-foundations').isVisible(),true);assert.match(await page.locator('.structure-guide').textContent(),/HTMLタブのコードは、HTMLファイルの中から/);for(const word of ['!doctype html','head','charset','viewport','title','style','script','終了タグ','属性','コメント'])assert.ok((await page.locator('.html-foundations').textContent()).includes(word),word);
 assert.match(await page.locator('.now-task').textContent(),/先に基本構造/);assert.equal(await page.locator('#courseEditor').isVisible(),false);
 await page.locator('.source-guide>summary').click();const {assembleDocument}=await import(pathToFileURL(path.join(root,'assets/programming-document.js')).href);assert.equal(await page.locator('#structureSource').textContent(),assembleDocument(get(1,1).starter));assert.equal(await page.locator('#bodySource').textContent(),get(1,1).starter.html);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.screenshot({path:`/tmp/html-foundations-${mobile?'phone':'pc'}.png`,fullPage:true});
});

test('outline, three-tab view and downloaded file share their outer HTML structure',async t=>{
 const {assembleDocument,STRUCTURE_OUTLINE}=await import(pathToFileURL(path.join(root,'assets/programming-document.js')).href);
 const code={html:'<main><h1>構造のテスト</h1><!-- HTMLメモ --></main>',css:'/* CSSメモ */\nh1 { color: green; }',js:'// JSメモ\ndocument.querySelector("h1").textContent="動いた";'};
 const compact=assembleDocument(code),live=build(code,images);for(const value of [STRUCTURE_OUTLINE,compact,live]){assert.match(value,/^<!doctype html>\n<html lang="ja">/);for(const tag of ['head','title','style','body','main','script'])assert.match(value,new RegExp('<'+tag+'(?:>| )'));assert.equal((value.match(/<html /g)||[]).length,1);assert.equal((value.match(/<body>/g)||[]).length,1);}
 const p=await browser.newPage();t.after(()=>p.close());await p.setContent(live);assert.equal(await p.locator('h1').textContent(),'動いた');assert.equal(await p.title(),'わたしのWeb作品');assert.equal(await p.locator('meta[http-equiv="Content-Security-Policy"]').count(),1);assert.equal(await p.locator('#runError').count(),0);
 const unsafe=build({...code,js:'document.body.dataset.literal="</script>";'},images);await p.setContent(unsafe);assert.equal(await p.locator('body').getAttribute('data-literal'),'</script>');
});

test('scaffold mini project moves immediately, inserts chosen parts, and preserves both works',async t=>{
 const {context,page,frame}=await reader(t,get(1,1).id,true),editor=await detached(page);await editor.setViewportSize({width:375,height:812});await editor.locator('#miniWork').click();await editor.locator('#windowShowResult').click();const mini=editor.frameLocator('#windowPreview');await mini.locator('summary').click();assert.equal(await mini.locator('.surprise-cat').isVisible(),true);assert.match(await mini.locator('main').textContent(),/ありがとう/);
 const main=await page.locator('#codeInput').inputValue();await editor.locator('.writing-support summary').click();await editor.locator('select[aria-label="使うHTMLの部品"]').selectOption('p');await editor.locator('#windowCode').evaluate(e=>{const at=e.value.lastIndexOf('</main>');e.focus();e.setSelectionRange(at,at);});await editor.getByRole('button',{name:'カーソルの位置に挿入',exact:true}).click();assert.match(await editor.locator('#windowCode').inputValue(),/<p>ここに説明の文章<\/p><\/main>/);
 await editor.locator('#windowApply').click();await mini.locator('p').filter({hasText:'ここに説明の文章'}).waitFor();assert.equal(await frame.locator('h1').textContent(),'ねこのおやつランド');
 const html=await editor.locator('#windowCode').inputValue();await editor.locator('[data-language=js]').click();const js=await editor.locator('#windowCode').inputValue();await editor.getByRole('button',{name:'カーソルの位置に挿入',exact:true}).click();assert.equal(await editor.locator('#windowCode').inputValue(),js);assert.match(await editor.locator('.writing-support [role=status]').textContent(),/先にHTMLタブ/);
 await editor.locator('[data-language=html]').click();assert.equal(await editor.locator('#windowCode').inputValue(),html);await context.grantPermissions(['clipboard-read','clipboard-write']);await editor.getByRole('button',{name:'この部品をコピー',exact:true}).click();assert.equal(await editor.evaluate(()=>navigator.clipboard.readText()),'<p>ここに説明の文章</p>');
 await editor.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(Error('denied'))}}));await editor.getByRole('button',{name:'この部品をコピー',exact:true}).click();await editor.locator('.writing-support [role=status]').filter({hasText:'自動コピーが使えません'}).waitFor();assert.equal(await editor.evaluate(()=>getSelection().toString()),'<p>ここに説明の文章</p>');
 assert.equal(await editor.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await editor.locator('#windowShowResult').click();await editor.locator('#windowPreview').screenshot({path:'/tmp/mini-result-phone.png'});await editor.locator('#windowBackToCode').click();await editor.screenshot({path:'/tmp/html-parts-phone.png',fullPage:true});await editor.locator('#mainWork').click();assert.equal(await editor.locator('#windowCode').inputValue(),main);await editor.locator('#miniWork').click();assert.equal(await editor.locator('#windowCode').inputValue(),html);
});

test('inline editor inserts only the chosen HTML selection and refreshes the whole three-tab document',async t=>{
 const {page}=await reader(t,get(1,1).id);await page.locator('#nextPage').click();await page.locator('#nextPage').click();await page.locator('#openInlineEditor').click();await page.locator('.writing-support summary').click();await page.locator('select[aria-label="使うHTMLの部品"]').selectOption('h2');await page.locator('#codeInput').evaluate(e=>{const from=e.value.indexOf('<h1'),to=e.value.indexOf('</h1>')+5;e.focus();e.setSelectionRange(from,to);});await page.getByRole('button',{name:'カーソルの位置に挿入',exact:true}).click();assert.match(await page.locator('#codeInput').inputValue(),/<h2>ここに小見出し<\/h2>/);assert.equal((await page.locator('#codeInput').inputValue()).includes('<h1'),false);
 await page.locator('[data-language=css]').click();await page.locator('#codeInput').fill('/* 自分のCSS */\nh2 { color: red; }');await page.locator('[data-language=js]').click();await page.locator('#codeInput').fill('// 自分のJavaScript');await page.locator('[data-window-minimize]').click();await page.locator('#nextPage').click();await page.locator('.source-guide>summary').click();await page.locator('#refreshStructure').click();assert.match(await page.locator('#structureSource').textContent(),/^<!doctype html>/);for(const text of ['ここに小見出し','自分のCSS','自分のJavaScript'])assert.ok((await page.locator('#structureSource').textContent()).includes(text));assert.doesNotMatch(await page.locator('#bodySource').textContent(),/自分のCSS|自分のJavaScript/);
});

test('empty mini drafts start with scaffolds and personal work requires confirmation before replacement',async t=>{
 const {page}=await reader(t,get(1,1).id);const key='learning-studio-web40:r1:web40-l1-01:mini';await page.evaluate(key=>localStorage.setItem(key,JSON.stringify({html:'',css:'',js:''})),key);const editor=await detached(page);await editor.locator('#miniWork').click();assert.match(await editor.locator('#windowCode').inputValue(),/snack-surprise/);await editor.locator('#windowCode').fill('<main><h1>前からのミニ作品</h1></main>');
 editor.once('dialog',d=>d.dismiss());await editor.locator('#windowReset').click();assert.match(await editor.locator('#windowCode').inputValue(),/前からのミニ作品/);editor.once('dialog',d=>d.accept());await editor.locator('#windowReset').click();assert.match(await editor.locator('#windowCode').inputValue(),/snack-surprise/);await editor.locator('#mainWork').click();assert.match(await editor.locator('#windowCode').inputValue(),/ねこのおやつランド/);
});

test('all tags used in the current course have a learner-facing role explanation',async()=>{
 const {HTML_TAG_ROLES}=await import(pathToFileURL(path.join(root,'assets/programming-foundations.js')).href);
 for(const lesson of variants)for(const phase of ['starter','solution'])for(const match of lesson[phase].html.replace(/<!--[\s\S]*?-->/g,'').matchAll(/<([a-z][\w-]*)(?:\s|>)/gi))assert.ok(HTML_TAG_ROLES[match[1]],lesson.id+' '+match[1]);
});

for(const [device,width] of [['PC',1440],['tablet',1024]])test(`opening instructions precede the in-page activity and the reader stays focused (${device})`,async t=>{
 const {context,page,frame}=await reader(t,get(1,1).id,device==='tablet');await page.setViewportSize({width,height:900});const source=await page.locator('#codeInput').inputValue();
 assert.equal(await page.locator('#ownScreenPanel').evaluate(e=>e.open),false);assert.equal(await page.locator('.course-live').isVisible(),false);assert.equal(await page.locator('.first-mini-link').count(),0);assert.doesNotMatch(await page.locator('.first-success').textContent(),/まず1分|ひな形で試す/);assert.equal(await page.locator('.first-success h3').textContent(),'これから作るゲームで遊んでみよう');
 assert.match(await page.locator('.first-success>p').first().textContent(),/「おやつを集める」を押すと1点/);assert.equal(await page.locator('.first-success').evaluate(e=>!!(e.querySelector('p').compareDocumentPosition(e.querySelector('iframe'))&Node.DOCUMENT_POSITION_FOLLOWING)),true);assert.doesNotMatch(await page.locator('.page-tasks').textContent(),/動きと開閉/);
 const tabs=context.pages().length;const game=page.frameLocator('#levelOneGame');if(device==='tablet')await game.locator('#collect').tap();else await game.locator('#collect').click();assert.equal(await game.locator('#score').textContent(),'1');await game.locator('#reset').click();assert.equal(await game.locator('#score').textContent(),'0');assert.equal(context.pages().length,tabs);assert.match(page.url(),/page=1/);assert.equal(await page.locator('#codeInput').inputValue(),source);
 await page.locator('.first-success').screenshot({path:`/tmp/intro-instructions-${device}.png`});await page.locator('#nextPage').click();assert.equal(await page.locator('.course-live').isVisible(),false);assert.equal(await page.locator('#openEditor').isVisible(),true);
 await page.locator('#nextPage').click();await editTask(page,get(1,1));assert.equal(await page.locator('#ownScreenPanel').evaluate(e=>e.open),true);assert.equal(await frame.locator('h1').isVisible(),true);await page.locator('.course-live>a').click();assert.equal(await page.locator('#ownScreenPanel').evaluate(e=>e.open),false);assert.match(await page.locator('#readingPosition').textContent(),/3 \/ 5/);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
});

for(const [device,width] of [['PC',1440],['tablet',1024]])test(`mini workspace recovers an empty draft and shows its own instructions (${device})`,async t=>{
 const {page,frame}=await reader(t,get(1,1).id,device==='tablet');await page.setViewportSize({width,height:900});const main=await page.locator('#codeInput').inputValue(),key='learning-studio-web40:r1:web40-l1-01:mini';await page.evaluate(key=>localStorage.setItem(key,JSON.stringify({html:' \n',css:'',js:''})),key);
 const editor=await detached(page);await editor.setViewportSize({width,height:900});await editor.locator('#miniWork').click();assert.match(await editor.locator('#windowCode').inputValue(),/わたしの遊びの紹介/);assert.equal(await editor.locator('#miniAssignment').isVisible(),true);assert.equal(await editor.locator('#miniAssignment ol li').count(),3);assert.equal(await editor.locator('#miniAssignment ul li').count(),3);assert.match(await editor.locator('#miniAssignment').textContent(),/作品名と最初のpを自分の言葉/);assert.doesNotMatch(await editor.locator('#miniAssignment ol').textContent(),/ひな形でミニ作品を作る.*選びます/);assert.equal(await editor.locator('#loadMiniScaffold').isVisible(),true);
 await editor.locator('#windowShowResult').click();await editor.frameLocator('#windowPreview').locator('h1').filter({hasText:'わたしの遊びの紹介'}).waitFor();await editor.locator('#windowBackToCode').click();await editor.screenshot({path:`/tmp/mini-guidance-${device}.png`,fullPage:true});await editor.locator('#mainWork').click();assert.equal(await editor.locator('#windowCode').inputValue(),main);assert.equal(await editor.locator('#miniAssignment').isVisible(),false);assert.equal(await frame.locator('#score').textContent(),'0');
});

test('mini draft initialization preserves CSS-only and written code while upgrading exact empty placeholders',async t=>{
 const {miniCodeOrStarter,miniStarterFor}=await import(pathToFileURL(path.join(root,'assets/programming-writing-support.js')).href);
 const l=get(1,2),base=miniStarterFor(l);assert.match(base.html,/<h1>/);assert.match(base.html,/<p>/);assert.deepEqual(miniCodeOrStarter({html:'',css:'',js:''},l),base);assert.deepEqual(miniCodeOrStarter({html:'<main>\n  <!-- ここに、教材で指定された部品を追加します -->\n</main>',css:base.css,js:''},l),base);
 for(const saved of [{html:'',css:'/* 生徒のCSS */',js:''},{html:'<!-- 自分の設計メモ -->',css:'',js:''},{html:'',css:'',js:'document.body.textContent="自分の作品"'}])assert.deepEqual(miniCodeOrStarter(saved,l),saved);
 const {page}=await reader(t,l.id);const personal={html:'<main><h1>前からの紹介ページ</h1></main>',css:'p {color: red;}',js:''};await page.evaluate(({id,value})=>localStorage.setItem('learning-studio-web40:r1:'+id+':mini',JSON.stringify(value)),{id:l.id,value:personal});const editor=await detached(page);await editor.locator('#miniWork').click();assert.equal(await editor.locator('#windowCode').inputValue(),personal.html);editor.once('dialog',d=>d.dismiss());await editor.locator('#loadMiniScaffold').click();assert.equal(await editor.locator('#windowCode').inputValue(),personal.html);editor.once('dialog',d=>d.accept());await editor.locator('#loadMiniScaffold').click();assert.equal(await editor.locator('#windowCode').inputValue(),base.html);
});

test('standalone mini assignments stay visible on reload and basic main-work tasks lead back to the main editor',async t=>{
 const {context,page}=await reader(t,get(1,2).id);const editor=await context.newPage();await editor.goto(base+'/editor.html?lesson='+get(1,2).id+'&work=mini');await editor.locator('#windowPreviewState[data-state=ready]').waitFor();assert.match(await editor.locator('#windowGoal').textContent(),/この画面/);assert.match(await editor.locator('#miniAssignment').textContent(),/画像2枚の紹介ページ/);assert.match(await editor.locator('#windowCode').inputValue(),/<h1>/);await editor.locator('#windowCode').fill('<main><h1>続きから作るミニ作品</h1></main>');await editor.reload();await editor.locator('#windowPreviewState[data-state=ready]').waitFor();assert.match(await editor.locator('#windowCode').inputValue(),/続きから作るミニ作品/);assert.equal(await editor.locator('#miniAssignment').isVisible(),true);
 await editor.goto(base+'/editor.html?lesson='+get(1,4).id+'&work=mini');await editor.locator('#windowPreviewState[data-state=ready]').waitFor();assert.match(await editor.locator('.mini-main-notice').textContent(),/基本実習は「本編の作品」/);await editor.locator('#miniToMain').click();await editor.waitForURL(url=>!url.searchParams.has('work'));await editor.locator('#windowPreviewState[data-state=ready]').waitFor();assert.equal(await editor.locator('#miniAssignment').isVisible(),false);assert.match(await editor.locator('#windowLesson').textContent(),/第4回/);
});


for(const device of ['PC','tablet'])test(`completed snack game moves targets and cat instead of repeating a fixed button (${device})`,async t=>{
 const {page}=await reader(t,get(1,1).id);if(device==='tablet')await page.setViewportSize({width:1024,height:900});
 const frame=page.frameLocator('#levelOneGame');await frame.locator('.snack-target').waitFor();
 assert.equal(await frame.locator('#extra img').count(),0);assert.doesNotMatch(await frame.locator('main').textContent(),/作った人からのヒント/);
 assert.match(await frame.locator('#extra').textContent(),/公園の中のおやつをクリック/);
 const initial=await frame.locator('#collect').evaluate(e=>({left:getComputedStyle(e).left,top:getComputedStyle(e).top}));
 await frame.locator('#collect').click();assert.equal(await frame.locator('#score').textContent(),'1');
 const moved=await frame.locator('#collect').evaluate(e=>({left:getComputedStyle(e).left,top:getComputedStyle(e).top}));assert.notDeepEqual(initial,moved);
 assert.equal(await frame.locator('.hero').evaluate(e=>e.style.left),'72%');
 const target=await frame.locator('#collect').evaluate(e=>({left:e.style.left,top:e.style.top}));await frame.locator('#collect').click();assert.deepEqual(await frame.locator('.hero').evaluate(e=>({left:e.style.left,top:e.style.top})),target);
 await frame.locator('#collect').focus();for(let n=0;n<3;n++)await frame.locator('#collect').press('Enter');assert.equal(await frame.locator('#score').textContent(),'5');assert.equal(await frame.locator('#collect').isDisabled(),true);
 await frame.locator('#reset').click();assert.equal(await frame.locator('#score').textContent(),'0');assert.equal(await frame.locator('.hero').evaluate(e=>e.style.left),'12%');assert.equal(await frame.locator('#collect').isEnabled(),true);
 await page.locator('.first-success').screenshot({path:`/tmp/moving-snack-${device}.png`});
 await page.locator('#nextPage').click();const text=await page.locator('.html-foundations').textContent();assert.doesNotMatch(text,/全体の地図|範囲が違います/);assert.match(text,/main.*main.*部分を取り出したもの/);assert.match(text,/HTML.*CSS.*JavaScript.*3つのボタン/);
 for(let n=0;n<2;n++)await page.locator('#nextPage').click();assert.doesNotMatch(await page.locator('.page-tasks').textContent(),/自分の3タブ/);assert.match(await page.locator('.page-tasks').textContent(),/HTMLタブに書いた作品名/);
});

test('printing includes all five pages, images, current source and notes without changing the draft or page',async t=>{
 const {page}=await reader(t,get(1,1).id);for(let n=0;n<3;n++)await page.locator('#nextPage').click();await page.locator('#practiceNotes').fill('ここは印刷して確認するメモです。');
 await page.locator('#openInlineEditor').click();await page.locator('[data-language=html]').click();await page.locator('#codeInput').fill((await page.locator('#codeInput').inputValue()).replace('ねこのおやつランド','印刷テスト作品'));await page.locator('[data-window-minimize]').click();
 const before=await page.locator('#codeInput').inputValue(),url=page.url();await page.locator('#printWithSource').check();await page.evaluate(()=>{window.print=()=>{window.printCalls=(window.printCalls||0)+1;};});await page.locator('#printCourse').click();await page.waitForFunction(()=>window.printCalls===1);
 assert.equal(await page.locator('.programming-print-page').count(),5);assert.equal(await page.locator('#programmingPrintPages iframe,#programmingPrintPages button').count(),0);
 assert.equal(await page.locator('#programmingPrintPages details:not([open])').count(),0);assert.equal(await page.locator('#programmingPrintPages [id]').count(),0);
 assert.match(await page.locator('#programmingPrintPages').textContent(),/印刷テスト作品/);assert.match(await page.locator('#programmingPrintPages').textContent(),/ここは印刷して確認するメモ/);assert.equal(await page.locator('#programmingPrintPages .print-memo').count(),5);
 assert.equal(await page.locator('#programmingPrintPages img').evaluateAll(images=>images.every(img=>img.complete&&img.naturalWidth>0)),true);
 await page.emulateMedia({media:'print'});assert.equal(await page.locator('#app').isVisible(),false);assert.equal(await page.locator('#programmingPrintPages').isVisible(),true);await page.pdf({path:'/tmp/learning-studio-level1-lesson1-with-source.pdf',format:'A4',printBackground:true,preferCSSPageSize:true});
 await page.emulateMedia({media:'screen'});await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));assert.equal(await page.locator('#programmingPrintPages').count(),0);assert.equal(await page.locator('#printCourse').isEnabled(),true);assert.equal(page.url(),url);assert.equal(await page.locator('#codeInput').inputValue(),before);
 await page.locator('#printWithSource').uncheck();await page.locator('#printCourse').click();await page.waitForFunction(()=>window.printCalls===2);assert.equal(await page.locator('#programmingPrintPages .source-guide').count(),0);assert.equal(await page.locator('#programmingPrintPages .structure-guide').count(),1);await page.emulateMedia({media:'print'});await page.pdf({path:'/tmp/learning-studio-level1-lesson1.pdf',format:'A4',printBackground:true,preferCSSPageSize:true});await page.emulateMedia({media:'screen'});await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
});

test('a failed print image load leaves the reader usable and reports the failure',async t=>{
 const {page}=await reader(t,get(1,1).id);await page.evaluate(()=>{window.print=()=>{window.printCalls=(window.printCalls||0)+1;};HTMLImageElement.prototype.decode=()=>Promise.reject(Error('image unavailable'));});
 await page.locator('#printCourse').click();await page.locator('#printStatus').filter({hasText:'準備できませんでした'}).waitFor();assert.equal(await page.locator('#printCourse').isEnabled(),true);assert.equal(await page.locator('#programmingPrintPages').count(),0);assert.equal(await page.evaluate(()=>window.printCalls||0),0);await page.locator('#nextPage').click();assert.match(await page.locator('#readingPosition').textContent(),/2 \/ 5/);
});


test('level one seventh lesson creates the same moving game through the teaching patches and preserves personal older work',async t=>{
 const l=get(1,7),{page,frame}=await reader(t,l.id);await editTask(page,l);await frame.locator('.snack-target').click();assert.equal(await frame.locator('#score').textContent(),'1');assert.equal(await frame.locator('#extra img').count(),0);assert.match(await frame.locator('#extra').textContent(),/あそび方/);assert.equal(await frame.locator('#collect').count(),1);assert.equal(await frame.locator('#runError').count(),0);
 const {upgradeAuthoredDraft}=await import(pathToFileURL(path.join(root,'assets/programming-lesson-copy.js')).href);
 assert.deepEqual(upgradeAuthoredDraft(l.earlierRevisionCode.solution,l),l.solution);
 const personal={...l.earlierRevisionCode.solution,html:l.earlierRevisionCode.solution.html.replace('わたしのおやつランド','自分の前の作品')};assert.deepEqual(upgradeAuthoredDraft(personal,l),personal);
});
