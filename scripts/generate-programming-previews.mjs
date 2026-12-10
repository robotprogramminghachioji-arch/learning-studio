import {createHash} from 'node:crypto';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {PROGRAMMING_COURSE} from '../assets/programming-course.js';
import {documentWithImages} from '../assets/programming-preview.js';
const images=Object.fromEntries(await Promise.all(['sprites','park','forest'].map(async n=>[n,'data:image/png;base64,'+(await readFile(new URL(`../assets/picture-games/${n}.png`,import.meta.url))).toString('base64')])));
const output=new URL('../assets/programming-media/',import.meta.url);await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:900,height:1100},deviceScaleFactor:1.5});
const selected=new Set(process.argv.slice(2));
const report=[],manifest=selected.size?JSON.parse(await readFile(new URL('manifest.json',output),'utf8')):{generatedBy:"scripts/generate-programming-previews.mjs",viewport:{width:900,height:1100,deviceScaleFactor:1.5},lessons:{}};
async function clickIf(page,selector){if(await page.locator(selector).count()&&await page.locator(selector).isEnabled())await page.locator(selector).click();}
async function demonstrate(page,l){
 const n=l.number;
 if(l.level===1){if(n===5){await clickIf(page,'#collect');await clickIf(page,'#collect');}if(n>=6){for(let i=0;i<5;i++)await clickIf(page,'#collect');}if(n===8)await page.locator('#reset').focus();}
 if(l.level===2){if(n===7)await page.locator('#name').fill('テストねこ');if(n===4)await page.locator('#difficulty').selectOption('hard');await clickIf(page,'#start');if(n===1)await clickIf(page,'#collect');if(n===2){await clickIf(page,'#bonus');await clickIf(page,'#collect');}if(n===3){for(let i=0;i<3;i++)await clickIf(page,'#cloud');}if(n===5)await page.locator('body').press('ArrowRight');if(n===6)await clickIf(page,'#left');if(n===8){for(let i=0;i<3;i++)await clickIf(page,'#collect');await clickIf(page,'#nextRound');}}
 if(l.level===3){if(n<=2)await clickIf(page,'#next');if(n===4)await page.locator('#choices button').first().click();if(n===5)await clickIf(page,'#next');if(n===6){for(let i=0;i<3;i++){const hint=await page.locator('#question').textContent();const name=hint.includes('葉っぱ')?'みどり':hint.includes('空')?'あお':'ピンク';await page.getByRole('button',{name,exact:true}).click();await clickIf(page,'#next');}}if(n===7)await page.locator('[data-card="0"]').click();if(n===8)for(let i=0;i<4;i++)await page.locator(`[data-card="${i}"]`).click();}
 if(l.level>=4){if(l.level===4&&n===1)await clickIf(page,'#right');else if(l.level===4&&n===2)await page.locator('body').press('ArrowLeft');else if(l.level===4&&n===8)await page.locator('#difficulty').selectOption('hard');else{await clickIf(page,'#start');if(l.level===4&&n===3)await page.clock.runFor(1100);else if(l.level===4&&n===4)await page.clock.runFor(1000);else if(l.level===4&&n===5)await page.clock.runFor(3400);else if(l.level===4&&n===6){await page.clock.runFor(3400);}else if(l.level===4&&n===7){await page.clock.runFor(1000);await clickIf(page,'#pause');}else if(l.level===5){if(n>=4)await clickIf(page,'#bonus');if(n===3||n===5)await page.clock.runFor(4500);if(n===6){await clickIf(page,'#pause');await page.locator('details summary').click();}if(n===8)await page.clock.runFor(4500);}}}
}
try{
 for(const l of PROGRAMMING_COURSE.lessons.filter(l=>!selected.size||selected.has(l.id))){
  for(const kind of ['starter','solution']){
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.clock.install();await page.evaluate(()=>{let seed=17;Math.random=()=>{seed=seed*16807%2147483647;return (seed-1)/2147483646;};});
   const source={...l[kind]};if(kind==='solution'&&l.level===1&&l.number===4)source.js=source.js.replace('let score = 0;','let score = 3;');
   if(kind==='solution'&&l.level===4&&l.number===6)source.js=source.js.replace('let goal = 5;','let goal = 1;');
   await page.setContent(documentWithImages(source,images));await page.locator('main').waitFor();await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))));
   const error=await page.locator('#runError').allTextContents();if(errors.length||error.length)throw Error(l.id+' '+kind+': '+JSON.stringify([...errors,...error]));
   if(kind==='solution'){
    await demonstrate(page,l);const after=await page.locator('#runError').allTextContents();if(errors.length||after.length)throw Error(l.id+' interactions: '+JSON.stringify([...errors,...after]));
    const file=new URL(l.id+'.webp',output);
    await page.locator('main').screenshot({path:file.pathname,type:'webp',quality:85});
    manifest.lessons[l.id]={sourceHash:createHash('sha256').update(JSON.stringify(l.solution)).digest('hex').slice(0,12),sha256:createHash('sha256').update(await readFile(file)).digest('hex'),capture:'完成コードを実行し、教材の確認操作・比較実験を行った状態'};
   }
   report.push({id:l.id,kind,ok:true});await page.close();
  }
  console.log(l.id+' starter and solution rendered');
 }
 await writeFile(new URL('manifest.json',output),JSON.stringify(manifest,null,2)+'\n');
 await writeFile('/tmp/web40-preview-validation.json',JSON.stringify(report,null,2)).catch(()=>{});
}finally{await context.close();await browser.close();}
console.log('Rendered '+report.length+' programs and captured '+report.filter(r=>r.kind==='solution').length+' real program screens.');
