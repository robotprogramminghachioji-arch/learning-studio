const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
let server,browser,base;
before(async()=>{
 const root=path.resolve(__dirname,'..');
 server=http.createServer(async(req,res)=>{try{const file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep))throw Error();const bytes=await fs.readFile(file);res.setHeader('Content-Type',({'js':'text/javascript','css':'text/css','html':'text/html','png':'image/png'})[file.split('.').pop()]||'application/octet-stream');res.end(bytes);}catch{res.writeHead(404).end();}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));base=`http://127.0.0.1:${server.address().port}`;
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
});
after(async()=>{await browser?.close();await new Promise(resolve=>server?.close(resolve));});
async function open(t,game='catch',viewport={width:1366,height:950}){
 const context=await browser.newContext({viewport,acceptDownloads:true,hasTouch:viewport.width<600,isMobile:viewport.width<600}),page=await context.newPage();t.after(()=>context.close());const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`${base}/games.html?game=${game}`);const frame=page.frameLocator('#gameFrame');await frame.locator('#start:not([disabled])').waitFor();return {context,page,frame,errors};
}
// Run the exact downloaded bytes as well as the sandboxed course view.
// Chromium's virtual clock does not advance opaque srcdoc frames reliably.
async function standalone(context,page){
 await page.locator('#openEditor').click();const next=page.waitForEvent('download');await page.locator('#downloadGame').click();const html=await fs.readFile(await (await next).path(),'utf8');
 const play=await context.newPage();await play.clock.install({time:new Date('2026-12-09T00:00:00Z')});await play.setContent(html);await play.locator('#start:not([disabled])').waitFor();return play;
}
async function gridPath(frame,target){
 return frame.locator('#playfield').evaluate((field,goal)=>{
  const start=field.dataset.position.split(',').map(Number),tiles=[...field.querySelectorAll('.tile')],walkable=new Set(tiles.filter(t=>!t.matches('.wall,.water')&&!t.querySelector('.enemy')&&(Number(field.dataset.score)>=3||!t.querySelector('[aria-label="ロケット"],[aria-label="恐竜のたまご"]'))).map(t=>`${t.dataset.x},${t.dataset.y}`));
  const queue=[[start,[]]],seen=new Set([start.join(',')]);
  for(let i=0;i<queue.length;i++){const [[x,y],steps]=queue[i];if(x===goal[0]&&y===goal[1])return steps;for(const [dx,dy,key]of [[1,0,'ArrowRight'],[-1,0,'ArrowLeft'],[0,1,'ArrowDown'],[0,-1,'ArrowUp']]){const k=`${x+dx},${y+dy}`;if(walkable.has(k)&&!seen.has(k)){seen.add(k);queue.push([[x+dx,y+dy],[...steps,key]]);}}}throw Error('No path to target '+goal);
 },target);
}

test('all four games load real bundled images and every guide page matches its checks',async t=>{
 const {page,frame,errors}=await open(t);
 for(const game of ['catch','hide','rescue','maze']){
  await page.locator(`[data-game=${game}]`).click();await frame.locator('#start').waitFor();
  assert.equal(await frame.locator('#background').evaluate(img=>img.complete&&img.naturalWidth>1000),true);
  const sprite=await frame.locator('.sprite').first().evaluate(el=>getComputedStyle(el).backgroundImage);assert.match(sprite,/data:image\/png;base64/);
  for(let p=1;p<=5;p++){assert.equal(await page.locator('#guideCount').textContent(),`${p} / 5`);assert.ok((await page.locator('#guidePage ol li').count())>=4);assert.match(await page.locator('.guide-check').textContent(),/このページの学習・進捗チェック/);if(p<5)await page.locator('#guideNext').click();}
 }
 assert.deepEqual(errors,[]);
});

test('catch responds to arrows and touch, scores a catch, pauses, resets and expires once',async t=>{
 const {context,page,errors}=await open(t);const frame=await standalone(context,page);await frame.locator('#start').click();
 const left=await frame.locator('.player').evaluate(el=>parseFloat(el.style.left));await frame.locator('[data-direction=right]').click();assert.ok(await frame.locator('.player').evaluate(el=>parseFloat(el.style.left))>left);
 await frame.locator('[data-direction=left]').click();await frame.clock.runFor(6500);assert.ok(Number(await frame.locator('#score').textContent())>=1);
 await frame.locator('#pause').click();const score=await frame.locator('#score').textContent();await frame.clock.fastForward(10000);assert.equal(await frame.locator('#score').textContent(),score);
 await frame.locator('#difficulty').selectOption('challenge');await frame.locator('#start').click();await frame.clock.fastForward(46000);assert.equal(await frame.locator('#playfield').getAttribute('data-running'),'false');assert.match(await frame.locator('#resultTitle').textContent(),/ありがとう/);
 await frame.locator('#start').click();assert.equal(await frame.locator('#score').textContent(),'0');assert.equal(await frame.locator('#time').textContent(),'45秒');assert.deepEqual(errors,[]);
});

test('hidden monsters fill the collection once each, hints work and all three stages clear',async t=>{
 const {page,frame,errors}=await open(t,'hide');await frame.locator('#start').click();
 for(let stage=1;stage<=3;stage++){
  await frame.locator('#hint').click();assert.equal(await frame.locator('.hiding-spot.hint').count(),1);
  const monsters=frame.locator('.hiding-spot:has(.sprite)');assert.equal(await monsters.count(),3);
  for(let i=0;i<3;i++){await monsters.nth(i).click();assert.equal(await frame.locator('#score').textContent(),String(i+1));}
  assert.equal(await frame.locator('#collection .waiting').count(),0);assert.equal(await frame.locator('#result').isVisible(),true);
  if(stage<3){await frame.locator('#nextStage').click();assert.equal(await frame.locator('#scene').inputValue(),stage===1?'forest':'space');}
 }
 assert.match(await frame.locator('#resultTitle').textContent(),/ぜんぶクリア/);await frame.locator('#again').click();assert.equal(await frame.locator('#playfield').getAttribute('data-stage'),'1');assert.equal(await frame.locator('#score').textContent(),'0');assert.deepEqual(errors,[]);
});

for(const game of ['rescue','maze'])test(`${game}: all stages have reachable stars and goals; walls block movement`,async t=>{
 const {context,page,errors}=await open(t,game);const frame=await standalone(context,page);await frame.clock.pauseAt(new Date(await frame.evaluate(()=>Date.now()+2000)));await frame.locator('#start').click();
 for(let stage=1;stage<=3;stage++){
  if(game==='maze')await frame.clock.runFor(2200);
  await frame.locator('#playfield').press(game==='rescue'?'ArrowLeft':'ArrowUp');assert.match(await frame.locator('#message').textContent(),game==='rescue'?/水/:/壁/);
  for(let attempt=0;attempt<8&&Number(await frame.locator('#score').textContent())<3;attempt++){
   const star=await frame.locator('.tile:has([aria-label="星"])').first().evaluate(el=>[+el.dataset.x,+el.dataset.y]);
   for(const key of await gridPath(frame,star))await frame.locator('#playfield').press(key);
  }
  assert.equal(await frame.locator('#score').textContent(),'3');
  const goal=await frame.locator(`.tile:has([aria-label="${game==='rescue'?'恐竜のたまご':'ロケット'}"])`).evaluate(el=>[+el.dataset.x,+el.dataset.y]);
  for(const key of await gridPath(frame,goal))await frame.locator('#playfield').press(key);
  assert.equal(await frame.locator('#result').isVisible(),true);if(stage<3)await frame.locator('#nextStage').click();
 }
 assert.match(await frame.locator('#resultTitle').textContent(),/ぜんぶクリア/);assert.deepEqual(errors,[]);
});

test('floating editor edits live code, preserves drafts, and downloads a self-contained offline game',async t=>{
 const {context,page,frame,errors}=await open(t);await page.locator('#openEditor').click();await page.locator('#gameCode').fill((await page.locator('#gameCode').inputValue()).replace('<h1>おやつキャッチ</h1>','<h1>クッキーの星</h1>'));await page.locator('[data-lang=js]').click();await page.locator('#gameCode').fill((await page.locator('#gameCode').inputValue()).replace('"character": "cat"','"character": "robot"').replace('"goal": 10','"goal": 5').replace('"seconds": 45','"seconds": 60'));
 await page.locator('#applyCode').click();await frame.locator('h1').filter({hasText:'クッキーの星'}).waitFor();assert.equal(await frame.locator('#goal').textContent(),'5');assert.equal(await frame.locator('#difficulty option[value=challenge]').textContent(),'チャレンジ・60秒');assert.equal(await frame.locator('#character').inputValue(),'robot');
 await page.locator('[data-window-minimize]').click();await page.locator('#guideNext').click();await page.locator('#openEditor').click();assert.match(await page.locator('#gameCode').inputValue(),/"goal": 5/);
 const download=page.waitForEvent('download');await page.locator('#downloadGame').click();const file=await (await download).path();const html=await fs.readFile(file,'utf8');assert.match(html,/data:image\/png;base64/);assert.ok(!html.includes('src="assets/picture-games/'));
 await context.setOffline(true);const offline=await context.newPage();await offline.setContent(html);await offline.locator('#start').click();assert.equal(await offline.locator('h1').textContent(),'クッキーの星');assert.equal(await offline.locator('#background').evaluate(img=>img.complete&&img.naturalWidth>0),true);
 await context.setOffline(false);await page.reload();await frame.locator('h1').filter({hasText:'クッキーの星'}).waitFor();assert.deepEqual(errors,[]);
});

test('edited code stays opaque and cannot request external images, scripts or data',async t=>{
 const {page,frame}=await open(t);const escaped=[];await page.route('https://example.com/**',route=>{escaped.push(route.request().url());return route.abort();});
 await page.locator('#openEditor').click();await page.locator('[data-lang=js]').click();await page.locator('#gameCode').fill(`document.body.innerHTML='<p id="isolation">isolated</p>';try{parent.document.body.dataset.escaped='yes'}catch(e){};fetch('https://example.com/data').catch(()=>{});const img=new Image();img.src='https://example.com/image.png';document.body.append(img);`);await page.locator('#applyCode').click();await frame.locator('#isolation').waitFor();assert.equal(await page.locator('body').getAttribute('data-escaped'),null);await page.waitForTimeout(100);assert.deepEqual(escaped,[]);
});

test('settings changes wait for Play before, during, after pausing and after clearing a game',async t=>{
 const {page,frame}=await open(t);
 for(const game of ['catch','hide','rescue','maze']){
  await page.locator(`[data-game=${game}]`).click();await frame.locator('#start:not([disabled])').waitFor();
  await frame.locator('#character').selectOption('robot');assert.equal(await frame.locator('#playfield').getAttribute('data-running'),'false');
  await frame.locator('#start').click();await frame.locator('#pause').click();
  await frame.locator('#character').selectOption('dino');assert.equal(await frame.locator('#playfield').getAttribute('data-running'),'false');assert.equal(await frame.locator('#score').textContent(),'0');
  await frame.locator('#start').click();await frame.locator('#scene').selectOption('forest');assert.equal(await frame.locator('#playfield').getAttribute('data-running'),'false');
  await frame.locator('#difficulty').selectOption('challenge');assert.equal(await frame.locator('#playfield').getAttribute('data-running'),'false');assert.match(await frame.locator('#settingsHelp').textContent(),/あそぶ.*始まりません/);
 }
 await page.locator('[data-game=hide]').click();await frame.locator('#start').click();
 for(let i=0;i<3;i++)await frame.locator('.hiding-spot:has(.sprite)').nth(i).click();
 assert.equal(await frame.locator('#result').isVisible(),true);await frame.locator('#character').selectOption('robot');
 assert.equal(await frame.locator('#result').isVisible(),false);assert.equal(await frame.locator('#playfield').getAttribute('data-running'),'false');
});

test('previous browser draft keeps custom HTML, CSS and settings while its stock engine is upgraded',async t=>{
 const {page,frame}=await open(t);const text=await fs.readFile(path.join(__dirname,'../assets/picture-game-legacy.js'),'utf8');
 const previous=await import('data:text/javascript;base64,'+Buffer.from(text).toString('base64'));
 const draft={html:previous.PREVIOUS_PICTURE_HTML.catch.replace('<h1>おやつキャッチ</h1>','<h1>前に作った作品</h1>'),css:previous.PREVIOUS_PICTURE_CSS.replace('#ff6c74','#298fc5'),js:'const settings='+JSON.stringify({game:'catch',character:'robot',scene:'forest',goal:5,fallSpeed:12,seconds:60})+';\n('+previous.PREVIOUS_PICTURE_ENGINE+')(settings);'};
 await page.evaluate(value=>localStorage.setItem('learning-studio-picture-game:v1:catch',JSON.stringify(value)),draft);await page.reload();
 await frame.locator('h1').filter({hasText:'前に作った作品'}).waitFor();await frame.locator('#start:not([disabled])').waitFor();
 assert.equal(await frame.locator('#goal').textContent(),'5');assert.equal(await frame.locator('#character').inputValue(),'robot');
 await frame.locator('#start').click();await frame.locator('#character').selectOption('cat');assert.equal(await frame.locator('#playfield').getAttribute('data-running'),'false');
 await page.locator('#openEditor').click();await page.locator('[data-lang=js]').click();const js=await page.locator('#gameCode').inputValue();assert.ok(js.includes('prepareWaiting'));assert.ok(js.includes('"fallSpeed":12'));
 await page.locator('[data-lang=css]').click();assert.ok((await page.locator('#gameCode').inputValue()).includes('#298fc5'));
});

test('level-one tasks change real HTML, images, CSS and rules, then carry the original project to presentation',async t=>{
 const {page,frame}=await open(t);
 async function unit(n){await page.goto(`${base}/games.html?lesson=picture-l1-lesson0${n}`);await frame.locator('#start:not([disabled])').waitFor();await page.locator('#openEditor').click();}
 await unit(1);await page.locator('#gameCode').fill((await page.locator('#gameCode').inputValue()).replace('</h1>','</h1>\n<p>追加した遊び方です。</p>'));await page.locator('#applyCode').click();await frame.getByText('追加した遊び方です。').waitFor();
 await unit(2);await page.locator('#gameCode').fill((await page.locator('#gameCode').inputValue()).replace('</main>','<img class="lesson-picture" src="assets/picture-games/forest.png" alt="木と岩がある森"></main>'));await page.locator('#applyCode').click();await frame.locator('.lesson-picture').waitFor();assert.equal(await frame.locator('.lesson-picture').evaluate(img=>img.complete&&img.naturalWidth>0),true);
 await unit(3);await page.locator('[data-lang=css]').click();await page.locator('#gameCode').fill((await page.locator('#gameCode').inputValue()).replace('background:#ff6c74','background:#298fc5'));await page.locator('#applyCode').click();await frame.locator('#start:not([disabled])').waitFor();assert.equal(await frame.locator('#start').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(41, 143, 197)');
 await unit(4);await page.locator('[data-lang=js]').click();await page.locator('#gameCode').fill((await page.locator('#gameCode').inputValue()).replace('"seconds": 45','"seconds": 60'));await page.locator('#applyCode').click();await frame.locator('#difficulty option[value=challenge]').filter({hasText:'60秒'}).waitFor({state:'attached'});await frame.locator('#difficulty').selectOption('challenge');assert.equal(await frame.locator('#playfield').getAttribute('data-running'),'false');await frame.locator('#start').click();assert.equal(await frame.locator('#playfield').getAttribute('data-running'),'true');
 await page.goto(`${base}/games.html?lesson=picture-l1-lesson05`);await page.locator('[data-game=maze]').click();await frame.locator('#start:not([disabled])').waitFor();await page.locator('#openEditor').click();await page.locator('#gameCode').fill((await page.locator('#gameCode').inputValue()).replace('<h1>宇宙ねこ迷路</h1>','<h1>ボクの宇宙旅行</h1>'));await page.locator('#applyCode').click();await frame.locator('h1').filter({hasText:'ボクの宇宙旅行'}).waitFor();await page.locator('[data-window-minimize]').click();
 for(let i=0;i<4;i++)await page.locator('#guideNext').click();
 await page.locator('#nextLesson').click();await frame.locator('h1').filter({hasText:'ボクの宇宙旅行'}).waitFor();assert.match(await page.locator('#courseContext').textContent(),/第6回/);assert.equal(await frame.locator('#difficulty option[value=challenge]').textContent(),'チャレンジ・60秒');
 for(let i=0;i<4;i++)await page.locator('#guideNext').click();await page.locator('#lessonReflection').fill('PCとスマホで試し、説明を読みやすく直しました。');const next=page.waitForEvent('download');await page.locator('#saveReflection').click();const memo=await fs.readFile(await(await next).path(),'utf8');assert.match(memo,/第6回/);assert.match(memo,/説明を読みやすく直しました/);
});

test('320/375px and landscape: no horizontal overflow, full controls and bounded editor',async t=>{
 const {page,frame}=await open(t,'catch',{width:375,height:812});
 for(const viewport of [{width:320,height:740},{width:375,height:812},{width:812,height:375}]){
  await page.setViewportSize(viewport);await frame.locator('#start').waitFor();await page.locator('#gameFrame').evaluate(el=>el.scrollIntoView({block:'start'}));await page.waitForTimeout(500);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.ok(await frame.locator('body').evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await frame.locator('#start').tap();const before=await frame.locator('.player').evaluate(el=>parseFloat(el.style.left));await frame.locator('[data-direction=right]').tap();assert.ok(await frame.locator('.player').evaluate(el=>parseFloat(el.style.left))>before);await frame.locator('#pause').tap();
  const bottom=await frame.locator('[data-direction=left]').evaluate(el=>el.getBoundingClientRect().bottom);const height=await page.locator('#gameFrame').evaluate(el=>el.clientHeight);assert.ok(height>=bottom-2,JSON.stringify({viewport,height,bottom}));
  await page.locator('#openEditor').click();const box=await page.locator('#gameEditor').boundingBox();assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=viewport.width+1&&box.y+box.height<=viewport.height+1);await page.locator('[data-window-minimize]').click();
 }
});
