import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {PROGRAMMING_COURSE,allProgrammingVariants} from '../assets/programming-course.js';
import {documentWithImages} from '../assets/programming-preview.js';
const images=Object.fromEntries(await Promise.all(['sprites','park','forest'].map(async n=>[n,'data:image/png;base64,'+(await readFile(new URL(`../assets/picture-games/${n}.png`,import.meta.url))).toString('base64')])));
const output=new URL('../assets/programming-media/',import.meta.url);await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:900,height:1100},deviceScaleFactor:1.5});
const thumbnailsOnly=process.argv.includes('--thumbnails'),selected=new Set(process.argv.slice(2).filter(arg=>!arg.startsWith('--')));
const report=[],manifest={generatedBy:'scripts/generate-programming-previews.mjs',viewport:{width:900,height:1100,deviceScaleFactor:1.5},lessons:{}};
try{const existing=JSON.parse(await readFile(new URL('manifest.json',output),'utf8'));Object.assign(manifest.lessons,existing.lessons);manifest.thumbnails=existing.thumbnails||{};}catch{}
async function click(page,selector){const el=page.locator(selector);if(await el.count()&&await el.isEnabled())await el.click();}
async function answer(page){const hint=await page.locator('#question').textContent(),name=hint.includes('葉っぱ')?'みどり':hint.includes('空')?'あお':'ピンク';await click(page,'#choices button:text-is("'+name+'")');}
async function rescueWalk(page,l){
 await click(page,'#start');
 for(const i of [1,2,7,12,13,14])await click(page,'[data-tile="'+i+'"]');
}
async function mazeWalk(page,l){
 await click(page,'#start');
 for(const dir of ['right','down','down','right','left','left','down','down','right','right','right','right'])await click(page,'#'+dir);
}
async function demonstrate(page,l){
 const n=l.number,key=l.projectKey;
 if(l.level===1){if(n===5){await click(page,'#collect');await click(page,'#collect');}if(n>=6)for(let i=0;i<5;i++)await click(page,'#collect');if(n===8)await page.locator('#reset').focus();}
 if(l.level===2||key==='search'){
  if(n===4&&l.level===2)await page.locator('#difficulty').selectOption('hard');await click(page,'#start');
  if(l.level===2&&n===3){await click(page,'#spot1');await click(page,'#spot0');}
  else if(l.level===2&&n===5)await page.locator('body').press('ArrowRight');
  else if(l.level===2&&n===6){await click(page,'#right');await click(page,'#down');}
  else if(l.level===2&&n===8){for(const i of [0,3,6])await click(page,'#spot'+i);await click(page,'#nextRound');await click(page,'#spot1');}
  else{await click(page,'#spot0');if(key==='search'&&n>=4)await click(page,'#hint');}
 }
 if(l.level===3||key==='rescue'){
  if(key==='rescue'&&n>=4){await click(page,'#start');await click(page,'#hint');await click(page,'[data-tile="1"]');}
  else if(l.level===3&&n===7){await page.locator('#route').selectOption('1');await click(page,'#start');await click(page,'[data-tile="5"]');}
  else if(l.level===3&&n===8){await click(page,'#start');await click(page,'#right');await click(page,'#right');await click(page,'#down');}
  else await rescueWalk(page,l);
 }
 if(l.level===4||key==='maze'){
  if(l.level===4&&n<=3){await click(page,'#start');await click(page,'#right');await click(page,'#right');}
  else if(l.level===4&&n===6){await click(page,'#start');await page.clock.runFor(3000);await click(page,'#right');}
  else if(l.level===4&&n===7){await click(page,'#start');await page.clock.runFor(1000);await click(page,'#pause');}
  else if(l.level===4&&n===8){await click(page,'#start');await page.clock.runFor(1600);await click(page,'#right');await click(page,'#down');}
  else if(key==='maze'&&n>=4){await click(page,'#start');await click(page,'#addTime');await click(page,'#right');}
  else await mazeWalk(page,l);
 }
 if(key==='action'){await click(page,'#start');await page.clock.runFor(2000);if(n>=4)await click(page,'#bonus');}
 if(l.level===5&&n===6){await page.locator('details summary').click();await click(page,'#debugButton');}
}
const labels={
 1:[['作品名と説明','HTML','h1 と p'],['画像を追加','img','src と alt'],['色と大きさ','CSS','セレクターと値'],['得点を表示','変数','0 → 3'],['クリックで加点','イベント','押す → +1'],['クリアとやり直し','if','5点ならクリア'],['自分の工夫','組み合わせ','説明・配色・ルール'],['試して発表','テスト','保存して伝える']],
 2:[['探すゲームを開始','状態','待つ → 探す'],['9か所から探す','引数','場所の番号を渡す'],['チャンスを数える','条件分岐','草なら残り −1'],['難しさを選ぶ','設定','やさしい・むずかしい'],['キーで場所を選ぶ','座標','行と列を動かす'],['タッチでも操作','再利用','↑ ↓ ← →'],['名前を確かめる','入力チェック','空白だけなら止める'],['次のステージ','初期化','かくれ場所が変わる']],
 3:[['足場の道を作る','配列','石の番号を並べる'],['たまごの情報','オブジェクト','名前と目標をまとめる'],['15この足場を作る','for','0〜14をくり返す'],['星を集めて救出','配列の記録','同じ星は1回だけ'],['星の場所を変える','乱数','安全な石から選ぶ'],['星を重ねずに置く','シャッフル','候補から3つ'],['別の川を作る','コースのデータ','処理は同じ、道は別'],['キーでもレスキュー','組み合わせ','↑ ↓ ← → で進む']],
 4:[['宇宙ねこを動かす','座標','x と y で1歩'],['キーとタッチ','共通の関数','上下左右に進む'],['壁なら止まる','進む先の判定','壁を通り抜けない'],['迷路の星を集める','記録','同じ星は1回だけ'],['ロケットへゴール','終了条件','星3こでクリア'],['残り時間を数える','タイマー','30 → 29'],['休憩と再開','状態','時間も移動も止める'],['動く宇宙人をよける','時間差と判定','星は残して戻る']],
 5:[['作るゲームを選ぶ','企画','4種類から1つ'],['自分のルール','データ','だれが遊ぶ？'],['進み具合を見せる','progress','数字と棒をそろえる'],['便利な機能を作る','工夫','ヒント・混ぜる・ボーナス'],['判定に名前を付ける','関数','return で結果を返す'],['端末で試して直す','テスト','操作と値を調べる'],['保存と公開を学ぶ','HTML','作品紹介と遊び方'],['感想から仕上げる','発表','記録・改善・次の挑戦']]
};
function focusSelectors(l){const n=l.number;if(l.level===1)return [['h1','#instructions'],['#extra'],['h1','#collect'],['.hud'],['.hud','#collect'],['#message','#reset'],['#extra'],['#reset','#extra']][n-1];if(l.level===2)return [['#spot0','#message'],['#board'],['#livesPanel','#message'],['label:has(#difficulty)'],['#board'],['#controls'],['label:has(#name)'],['#board']][n-1];if(l.level===3)return n===2?['h1','.hud']:n===4?['#message','.hud']:n===7?['label:has(#route)','#river']:n===8?['nav','#river']:['#river'];if(l.level===4)return n===6?['.hud']:n===7?['#pause','#message']:n===5?['#message','#maze']:['#maze'];return n===1?[]:n===2?['label:has(#difficulty)']:n===3?['label:has(#progress)']:n===4?['#hint','#message']:n===5?['#board']:n===6?['#debugState']:n===7?['footer']:['#best','#saveState'];}
async function thumbnail(page,l){
 const [title,concept,detail]=labels[l.level][l.number-1];let parts=[];
 if(l.level===5&&l.number===1)for(const id of ['web40-l4-08','web40-search-08','web40-rescue-08','web40-maze-08'])parts.push('data:image/webp;base64,'+(await readFile(new URL(id+'.webp',output))).toString('base64'));

 for(const selector of l.level===5&&l.number===1?[]:focusSelectors(l)){const el=page.locator(selector).first();if(await el.count()&&await el.isVisible()){
  if(!['#board','#stage','#river','#maze','#extra','#controls','nav'].includes(selector))await el.evaluate(e=>{e.style.width='fit-content';e.style.maxWidth='330px';});
  const shot=await el.screenshot({type:'png'});parts.push('data:image/png;base64,'+shot.toString('base64'));}}
 const thumb=await context.newPage();await thumb.setViewportSize({width:600,height:420});
 await thumb.setContent(`<style>*{box-sizing:border-box}body{margin:0;background:#fff8e9;font-family:system-ui,sans-serif;color:#18394b}.tile{width:600px;height:420px;padding:24px;border:3px solid ${['','#df9f35','#4e8d5c','#8878b6','#3f94b4','#dd7960'][l.level]};border-radius:22px;overflow:hidden;display:flex;flex-direction:column}.tag{font-size:20px;font-weight:700;color:#47614f}h1{font-size:31px;line-height:1.3;margin:10px 0}p{font-size:25px;margin:0 0 12px;font-weight:700}.shots{display:flex;gap:10px;align-items:center;justify-content:center;min-height:0;flex:1;background:white;border-radius:14px;padding:10px}.shots img{max-width:100%;max-height:100%;object-fit:contain;min-width:0;flex:1}</style><main class="tile"><span class="tag">LEVEL${l.level} · 第${l.number}回 ｜ ${concept}${l.level===5&&l.number!==1?'（例：かくれんぼ）':''}</span><h1>${title}</h1><p>${detail}</p><div class="shots">${parts.map(src=>`<img src="${src}">`).join('')}</div></main>`);
 const file=new URL('thumb-'+l.id+'.webp',output);await thumb.locator('main').screenshot({path:file.pathname,type:'webp',quality:90});await thumb.close();
 manifest.thumbnails??={};manifest.thumbnails[l.id]={sourceHash:createHash('sha256').update(JSON.stringify(l.solution)).digest('hex').slice(0,12),sha256:createHash('sha256').update(await readFile(file)).digest('hex'),title,concept,detail,capture:'実行画面の該当部分と、今回学ぶ機能の説明'};
}
try{
 for(const l of allProgrammingVariants().filter(l=>(!thumbnailsOnly||l.level!==5||l.projectKey==='search')&&(!selected.size||selected.has(l.mediaId||l.id)||selected.has(l.id)))){
  const media=l.mediaId||l.id;
  for(const kind of thumbnailsOnly?['solution']:['starter','solution']){
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.clock.install();await page.evaluate(()=>{let seed=17;Math.random=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};});
   const source={...l[kind]};if(kind==='solution'&&l.level===1&&l.number===4)source.js=source.js.replace('let score = 0;','let score = 3;');
   await page.setContent(documentWithImages(source,images));await page.locator('main').waitFor();await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))));
   if(errors.length||await page.locator('#runError').count())throw Error(media+' '+kind+': '+JSON.stringify([...errors,...await page.locator('#runError').allTextContents()]));
   if(kind==='solution'){
    await demonstrate(page,l);if(errors.length||await page.locator('#runError').count())throw Error(media+' interactions: '+JSON.stringify([...errors,...await page.locator('#runError').allTextContents()]));
    const file=new URL(media+'.webp',output);
    const oldMeta=manifest.lessons[media],sourceHash=createHash('sha256').update(JSON.stringify(l.solution)).digest('hex').slice(0,12);
    let keep=false;try{keep=oldMeta?.sourceHash===sourceHash&&oldMeta.sha256===createHash('sha256').update(await readFile(file)).digest('hex');}catch{}
    if(!keep)await page.locator('main').screenshot({path:file.pathname,type:'webp',quality:85});
    manifest.lessons[media]={sourceHash:createHash('sha256').update(JSON.stringify(l.solution)).digest('hex').slice(0,12),sha256:createHash('sha256').update(await readFile(file)).digest('hex'),capture:'完成コードを実行し、教材の確認操作・比較実験を行った状態'};
    if(l.level!==5||l.projectKey==='search')await thumbnail(page,l);
   }
   report.push({id:media,kind,ok:true});await page.close();
  }
  await writeFile(new URL('manifest.json',output),JSON.stringify(manifest,null,2)+'\n');console.log(media+' rendered');
 }
 await writeFile('/tmp/web40-preview-validation.json',JSON.stringify(report,null,2));
}finally{await context.close();await browser.close();}
console.log('Rendered '+report.length+' programs.');
