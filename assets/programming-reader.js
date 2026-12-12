import {mountCoursePrint} from './programming-print.js?v=7e1f43700afe';
import {foundationsHtml} from './programming-foundations.js?v=d92256da2bf1';
import {assembleDocument} from './programming-document.js?v=6416e6803dfc';
import {mountWritingSupport} from './programming-writing-support.js?v=14e534fc8315';
import {PROGRAMMING_COURSE,PREVIOUS_PROGRAMMING_COURSE,PROJECT_COURSES,PROJECT_CHOICES,PAGE_PHASES,programmingLesson,previousProgrammingLesson,programmingPages} from './programming-course.js?v=a4bef9643249';
import {courseDocument} from './programming-preview.js?v=701429c2ca48';
import {mountFloatingEditor} from './floating-editor.js?v=698d7ef88bc3';
import {practiceHtml} from './programming-practice-view.js?v=ecbc31c7e83a';
import {mountDetachedEditor} from './programming-detached-editor.js?v=ea8a14c79a7f';
import {upgradeAuthoredDraft} from './programming-lesson-copy.js?v=d3c150c9cb0c';
import {assetUrl} from './asset-versions.js?v=a85b2151c9f9';
const $=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const query=new URLSearchParams(location.search),embedded=query.get('embedded')==='1'&&parent!==window;
const id=query.get('lesson')||PROGRAMMING_COURSE.lessons[0].id;
const legacy=query.get('edition')==='1'||(!programmingLesson(id)&&!!previousProgrammingLesson(id));
const catalogue=legacy?PREVIOUS_PROGRAMMING_COURSE:PROGRAMMING_COURSE;
let project=query.get('project');
try{if(!PROJECT_COURSES[project])project=localStorage.getItem('learning-studio-web40:project');}catch{}
if(!PROJECT_COURSES[project])project=null;
const resolve=id=>legacy?previousProgrammingLesson(id):programmingLesson(id,project);
let lesson=resolve(id),page=Math.max(1,Math.min(5,Number(query.get('page'))||1)),code,lang='html',renderId=0,floating,external;
const storageKey=id=>'learning-studio-web40:r1:'+id+(!legacy&&id.startsWith('web40-project-')&&project?':'+project:'');
const reflectionKey=id=>storageKey(id)+':reflection';
const valid=value=>['html','css','js'].every(k=>typeof value?.[k]==='string');
function readDraft(id){try{const value=JSON.parse(localStorage.getItem(storageKey(id)));return valid(value)?(!legacy&&resolve(id)?upgradeAuthoredDraft(value,resolve(id)):value):null;}catch{return null;}}
function collect(){if(!code)return;const remote=external?.readCurrent();if(remote){code={...remote};editorCode();}else code[lang]=$('codeInput').value;}
function saveDraft(){if(!code)return;try{localStorage.setItem(storageKey(lesson.id),JSON.stringify(code));$('draftState').textContent='このブラウザにコードを保存しています。別の端末には引き継がれません。';$('saveWarning').hidden=true;return true;}catch{$('saveWarning').textContent='下書きを保存できません。「HTMLを保存」でファイルへ残してください。';$('saveWarning').hidden=false;return false;}}
function previewGuidance(){
 const guides=[
  '1ページ目は本文の完成例を見ます。下は練習用コード、または前に保存したコードの表示です。まだ編集・操作する必要はありません。',
  '先に本文の基本構造・タグ・閉じタグ・コメントを読みます。その後でエディタを開き、書く場所を探します。まだ書き換えません。',
  legacy?'コードを入力したら「ゲームに反映」を押します。本文の手順に沿って、下の画面を確認します。':'コードを1か所入力したら「ゲームに反映」を押します。本文の「入力後に試すこと」に沿って、下の画面を確認します。',
  legacy?'条件を変える前にHTMLを保存します。本文の比較実験と不具合修正を試し、結果を確かめます。':'基本実習の課題と完成条件を読みます。ミニ作品を作る課題では、別ウィンドウの「ひな形でミニ作品を作る」を使います。',
  '本編と実習の動作を確認し、HTMLと振り返りメモを保存します。'
 ];
 $('previewGuide').textContent=guides[page-1];$('draftDetails').hidden=page===1;
 $('previewState').hidden=page===1&&$('previewState').dataset.state!=='error';
}
function editorCode(){const names={html:'HTML',css:'CSS',js:'JavaScript'};$('codeInput').value=code[lang];$('editorLabel').textContent=names[lang]+'コード';$('codeInput').setAttribute('aria-label',names[lang]+'コード');document.querySelectorAll('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===lang)));}
async function apply(previewSource,{automatic=false}={}){
 collect();saveDraft();if(!automatic)showOwnScreen();const token=++renderId,source=valid(previewSource)?{...previewSource}:{...code};$('previewState').dataset.state='loading';$('previewState').textContent='実行画面を準備中…';previewGuidance();
 try{const html=await courseDocument(source);if(token!==renderId)return;$('ownPreview').onload=()=>{if(token===renderId){$('previewState').dataset.state='ready';$('previewState').textContent=automatic?'コードを読み込みました。今することは、本文の案内で確認します。':'コードを反映しました。本文の確認手順で、表示と操作を確かめます。';previewGuidance();}};$('ownPreview').srcdoc=html;$('editorStatus').textContent=automatic?'コードを読み込みました。':'コードを反映しました。本文の確認手順で試しましょう。';}
 catch(e){if(token===renderId){$('previewState').dataset.state='error';showOwnScreen();previewGuidance();$('previewState').textContent=e.message+'。再読み込みしてもう一度試してください。';$('editorStatus').textContent='反映できませんでした。下書きは保持しています。';}}
}
function showOwnScreen(){const panel=$('ownScreenPanel');panel.open=true;panel.scrollIntoView({block:'start'});}
function showLesson(){ $('ownScreenPanel').open=false;$('lessonArticle').querySelector('h2').focus({preventScroll:true});$('lessonArticle').scrollIntoView({block:'start'});}
const codeBlock=text=>'<pre><code>'+esc(text)+'</code></pre>';
function patches(edits){const names={html:'HTML',css:'CSS',js:'JavaScript'};return edits.map(e=>`<section class="code-patch"><h3>${names[e.tab]}タブ</h3><p>${esc(e.why||'同じ場所を探し、入力前と入力後を見比べます。')}</p><p class="code-label">入力前：ここを探す</p>${codeBlock(e.before)}<p class="code-label">入力するコード（例）</p>${e.after?codeBlock(e.after):'<p>この部分を削除します。外側の囲みは残してください。</p>'}</section>`).join('');}
function firstLessonImageGuide(l){
 const sample=document.createElement('template');sample.innerHTML=l.solution.html;
 const title=sample.content.querySelector('h1').textContent,intro=sample.content.querySelector('main>p:not([id])').textContent,provided=sample.content.querySelector('#instructions').textContent;
 return `<section class="today-example" aria-labelledby="todayExampleTitle"><h3 id="todayExampleTitle">画像のどこを見る？ 今日作る2か所</h3><p>下の画像では、上から「作品名」「新しく追加する紹介文」「用意済みの案内」の順に並んでいます。今日作るのは①と②です。</p><div class="example-target"><h4>① 作品名：ゲームの名前</h4><p class="example-quote example-title">${esc(title)}</p><p>画像のいちばん上にある、大きな文字です。3ページ目で、<code>h1</code>タグの中を自分の作品名に変えます。</p></div><div class="example-target"><h4>② 紹介文：どんなゲームかを伝える文章</h4><p class="example-quote">${esc(intro)}</p><p>作品名のすぐ下にある1行です。3ページ目で、<code>p</code>タグを1つ追加して書きます。</p></div><p class="provided-note"><strong>その下の「${esc(provided)}」は、最初から用意してある案内です。この回では残します。</strong></p></section>`;
}
function captureNote(l){
 if(l.level===1&&l.number===1)return '作品名と紹介文を書いた後の表示です。第1回の自分のコードでは、まだ得点は増えません。';
 if(l.level===1&&l.number===4)return '画像は、4ページ目の比較実験でscoreの初期値を3にした状態です。本編の入力直後は0点です。';
 if(l.level===1&&l.number<=3)return '作品名・紹介文・画像・見た目など、今日作る部分を見比べます。まだ得点を増やす処理はありません。';
 if(l.level===1&&l.number===5)return '画像はボタンを2回押した状態です。反映直後は0点から始まります。';
 return '画像は、この回のコードを操作した一例です。操作前や、選んだ設定によって数字・表示は変わります。';
}
function pageHtml(page,{printing=false}={}){
 const p=programmingPages(lesson,{legacy})[page-1];
 let html=`<aside class="now-task" aria-label="今すること"><strong>今すること｜${PAGE_PHASES[page-1]}</strong><p>${esc(p.now)}</p></aside><h2 tabindex="-1">${esc(p.title)}</h2><p>${esc(p.intro)}</p>`;
 if(page===1&&!legacy&&lesson.level===1&&lesson.number===1)html+=`<section class="first-success"><h3>これから作るゲームで遊んでみよう</h3><p class="game-instructions">${esc(p.openingTask)}</p><strong class="example-label">レベル1で作るゲームの完成例</strong>${printing?`<img class="printed-game" src="${esc(assetUrl('assets/programming-media/'+programmingLesson('web40-l1-08').mediaId+'.webp'))}" alt="公園の中のおやつを探して集める、レベル1の完成ゲーム">`:'<p id="levelOneGameStatus" role="status">完成ゲームを準備しています…</p><iframe id="levelOneGame" title="レベル1で作るゲームの完成例" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe>'}<p>これは第8回まで学んだ後の完成例です。<strong>今日、自分で作るのは作品名と紹介文です。</strong>画像・得点・クリック・クリアの仕組みを、これから順番に作ります。</p><ol class="game-milestones"><li><strong>第1回：</strong>完成ゲームで遊び、作品名と説明を作る。</li><li><strong>第2〜4回：</strong>画像・見た目・変数による得点表示を作る。</li><li><strong>第5回：</strong>クリックで得点を増やす処理を書く。</li><li><strong>第6回：</strong>クリア判定とやり直しを書く。</li><li><strong>第7〜8回：</strong>おやつの場所とねこの動きを加え、遊び方を整えてテストする。</li></ol></section>`;
 if(page===2&&!legacy)html+=foundationsHtml(code,{first:lesson.level===1&&lesson.number===1});
 if(page===1&&!legacy&&lesson.level===1&&lesson.number===1)html+=firstLessonImageGuide(lesson);
 if(page===1)html+=`<figure class="result-picture"><strong class="example-label">${!legacy&&lesson.level===1&&lesson.number===1?'今日作る部分の完成例の画像（作品名と紹介文）':'完成例の画像'}</strong><img src="${esc(assetUrl('assets/programming-media/'+(lesson.mediaId||lesson.id)+'.webp'))}" alt="${esc(lesson.title+'：この回の変更後の完成例')}" width="900" loading="lazy"><figcaption>この回の変更後の完成例です。${esc(lesson.goal)} ${esc(captureNote(lesson))}</figcaption></figure>`;
 if(p.terms)html+=`<dl class="terms">${p.terms.map(t=>`<div class="term"><dt>${esc(t.word)}</dt><dd>${esc(t.meaning)}</dd></div>`).join('')}</dl>`;
 if(page===2)html+=`<section class="code-patch"><h3>エディタで探す場所（まだ入力しません）</h3><p>下と同じ行を探します。書き換えるコードは、次の「作る」ページで示します。</p>${codeBlock(lesson.edits[0].before)}</section>`;
 html+='<ol class="page-tasks">'+p.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>';
 if(p.edits)html+=patches(p.edits)+'<p>入力前のコードが見つからないときは、すでに変更していないか、前回の自分の書き方と違っていないか確認します。練習コードへ戻す場合は、先に今のHTMLを保存しましょう。</p>';
 if(p.verification)html+='<section class="verification"><h3>入力後に試すこと</h3><ol>'+p.verification.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ol></section>';
 if(p.practice)html+=practiceHtml(lesson,code);
 if(p.experiment){const e=p.experiment,b=p.debug;html+=`<section class="experiment"><h3>さらに、条件を変えて比べよう</h3><p>${esc(e.predict)}</p><p>変える行（上 → 下）</p>${codeBlock(e.from+'\n↓\n'+(e.to||'（この部分を削除）'))}<details><summary>試した結果と比べる</summary><p>${esc(e.result)}</p></details></section><section class="debug"><h3>不具合を直す練習</h3><p>保存してから、この1か所だけを一時的に変えます。試した後は元へ戻しましょう。</p>${codeBlock(b.from+'\n↓\n'+(b.to||'（この部分を削除）'))}<p><strong>起きる症状：</strong>${esc(b.symptom)}</p><details><summary>原因と直し方のヒント</summary><p>${esc(b.fix)}</p></details></section>`;}
 html+=`<section class="self-check"><h3>${page===1?'次へ進む前に':'できたことを確かめよう'}</h3><p>${esc(p.check)}</p></section>`;
 if(page===5){html+=`<section class="reflection"><label for="reflection">自分が書いたコード・試した結果・直したこと<textarea id="reflection" maxlength="6000"></textarea></label><p id="reflectionStatus" role="status"></p><button id="saveReflection" type="button">ふり返りメモを保存</button></section>`;if(lesson.source)html+=`<p><a href="${esc(lesson.source.url)}" target="_blank" rel="noopener noreferrer">${esc(lesson.source.title)}</a></p>`;}
 return html;
}
function renderPage(){
 const editorTools=$('editorOpenTools');editorTools.remove();$('ownScreenPanel').open=false;
 const pages=programmingPages(lesson,{legacy}),p=pages[page-1];previewGuidance();
 $('readingPosition').textContent=`レベル${lesson.level} 第${lesson.number}回 / 8 · ${page} / 5ページ`;$('pageMinutes').textContent=p.minutes;
 $('phaseNavigation').innerHTML=PAGE_PHASES.map((name,i)=>`<span ${page===i+1?'aria-current="step"':''}>${i+1} ${name}</span>`).join('');
 const html=pageHtml(page);
 $('lessonArticle').innerHTML=html;
 const completeGame=$('levelOneGame');if(completeGame){courseDocument({...programmingLesson('web40-l1-08').solution}).then(doc=>{if(!completeGame.isConnected)return;completeGame.onload=()=>{if(completeGame.isConnected)$('levelOneGameStatus').textContent='遊び方を読み、下のゲームで試しましょう。';};completeGame.srcdoc=doc;}).catch(()=>{if(completeGame.isConnected)$('levelOneGameStatus').textContent='完成ゲームを読み込めませんでした。ページを読み込み直してください。';});}
 editorTools.hidden=false;const toolsPlace=page===2?$('lessonArticle').querySelector('.html-foundations'):$('lessonArticle').querySelector('.page-tasks');(toolsPlace||$('lessonArticle').lastElementChild).after(editorTools);
 if(p.practice){
  const noteKey=storageKey(lesson.id)+':practice';
  try{$('practiceNotes').value=localStorage.getItem(noteKey)||'';}catch{}
  $('practiceNotes').oninput=()=>{try{localStorage.setItem(noteKey,$('practiceNotes').value);$('practiceNotesStatus').textContent='実習メモをこのブラウザへ保存しました。';}catch{$('practiceNotesStatus').textContent='メモを保存できません。振り返りファイルへ書いて残してください。';}};

 }
 if($('refreshStructure'))$('refreshStructure').onclick=()=>{collect();$('structureSource').textContent=assembleDocument(code);$('bodySource').textContent=code.html;};
 if(page===5){
  try{$('reflection').value=localStorage.getItem(reflectionKey(lesson.id))||'';}catch{}
  $('reflection').oninput=()=>{try{localStorage.setItem(reflectionKey(lesson.id),$('reflection').value);$('reflectionStatus').textContent='振り返りを、このブラウザに下書き保存しました。';}catch{$('reflectionStatus').textContent='下書きを保存できません。メモをファイルで保存してください。';}};
  $('saveReflection').onclick=()=>download(`${catalogue.title}\nレベル${lesson.level} 第${lesson.number}回：${lesson.title}${lesson.projectTitle?'（'+lesson.projectTitle+'）':''}\n\n${lesson.question}\n\n${$('reflection').value}\n\n実習メモ\n${readPracticeNotes()}`,fileId()+'-reflection.txt','text/plain;charset=utf-8');
 }
 $('previousPage').disabled=page===1;$('nextPage').hidden=page===5;
 $('previousPage').textContent=page>1?`← 前のページ（${page-1} / 5）`:'最初のページ';
 $('nextPage').textContent=page<5?`次のページ：${PAGE_PHASES[page]}（${page+1} / 5）→`:'';
 $('nextPageHint').textContent=page<5?'同じ回の続きを読みます。次は「'+PAGE_PHASES[page]+'」です。':'この回の5ページはここまでです。保存を終えたら、下の緑色のボタンで次の回へ進みます。';
 const index=catalogue.lessons.findIndex(l=>l.id===lesson.id),next=resolve(catalogue.lessons[index+1]?.id),previous=resolve(catalogue.lessons[index-1]?.id);
 $('unitCompletion').hidden=page!==5;$('completionTitle').textContent=next?'この回がおわったら':'Web開発コース①の仕上げ';
 $('nextUnit').disabled=!next;$('nextUnit').textContent=next?`次の回へ進む｜${next.level===lesson.level?'':'レベル'+next.level+'・'}第${next.number}回を始める →`:'コース①の学習はここまで';
 $('previousUnit').hidden=!previous;$('previousUnit').textContent=previous?`レベル${previous.level}・第${previous.number}回を開き直す`:'';
 $('nextUnit').onclick=()=>next&&chooseLesson(next);$('previousUnit').onclick=()=>previous&&chooseLesson(previous);
 $('markComplete').onclick=()=>{try{localStorage.setItem(storageKey(lesson.id)+':complete','true');$('completionStatus').textContent='この回を学習済みとして、このブラウザに記録しました。';}catch{$('completionStatus').textContent='記録できませんでした。作品とメモを保存してください。';}};
 updateUrl();
}
function updateUrl(){const params=new URLSearchParams({lesson:lesson.id,page:String(page)});if(embedded)params.set('embedded','1');if(legacy)params.set('edition','1');if(!legacy&&lesson.level===5&&project)params.set('project',project);history.replaceState(null,'','?'+params);}
function readPracticeNotes(){try{return localStorage.getItem(storageKey(lesson.id)+':practice')||'';}catch{return '';}}
function fileId(){return lesson.id+(!legacy&&lesson.level===5?'-'+project:'');}
function showPicker(){collect();saveDraft();floating?.hide({focus:false});$('lessonContent').hidden=true;$('projectPicker').hidden=false;$('projectPicker').scrollIntoView({block:'start'});}
function chooseLesson(next,initial=false){
 if(code){collect();saveDraft();}code=undefined;lesson=next;if(!initial)page=1;
 if(!legacy&&lesson.level===5&&!project){showPicker();return;}
 $('projectPicker').hidden=true;$('lessonContent').hidden=false;
 const own=readDraft(lesson.id),previous=lesson.carryFrom&&readDraft(lesson.carryFrom);code=own?{...own}:previous?{...previous}:{...lesson.starter};
 if(!legacy&&lesson.choice&&lesson.number===1){
  if(!code.js.includes('// 卒業制作の起動時に使う部分'))code.js='// 卒業制作の起動時に使う部分\n'+code.js;
  if(!code.js.includes('// 卒業制作の機能をここへ追加'))code.js+='\n// 卒業制作の機能をここへ追加\n';
 }
 lang=lesson.edits[0].tab;
 try{$('completionStatus').textContent=localStorage.getItem(storageKey(lesson.id)+':complete')==='true'?'この回は、このブラウザで学習済みとして記録されています。':'';}catch{$('completionStatus').textContent='';}
 $('starterNotice').textContent=own?'このブラウザに保存されていた、この回のコードを読み込みました。':previous?'前の回で保存されたコードを引き継ぎました。':'この回の練習用コードを読み込みました。完成例とは別のコードです。';
 $('courseContext').textContent=catalogue.title+` / レベル${lesson.level} / 第${lesson.number}回`+(lesson.projectTitle?' / '+lesson.projectTitle:'');
 $('lessonTitle').textContent=`第${lesson.number}回｜${lesson.title}`;$('lessonGoal').textContent=lesson.goal;
 $('courseDuration').textContent='コース①全体：40回・40〜60時間の授業枠 ／ 今回：5ページ・60〜90分の目安（本編＋全体解説＋基本実習＋発展）';$('prerequisite').textContent='前提：'+lesson.prerequisite;
 $('changeProject').hidden=legacy||lesson.level!==5;$('editionNotice').hidden=!legacy;$('editionNotice').textContent='以前の版の教材です。以前のコードを開いています。新しく始める人は、ホームから現在の教材を選びましょう。';
 document.title=`レベル${lesson.level} 第${lesson.number}回｜${lesson.title} | Learning Studio`;
 $('sampleGame').hidden=false;$('sampleGame').open=false;$('sampleFrame').removeAttribute('srcdoc');
 const current=fileId();$('sampleGame').ontoggle=async()=>{if(!$('sampleGame').open||$('sampleFrame').hasAttribute('srcdoc'))return;try{const doc=await courseDocument({...lesson.solution});if(current===fileId())$('sampleFrame').srcdoc=doc;}catch{if(current===fileId()){$('previewState').dataset.state='error';$('previewState').textContent='完成例を読み込めませんでした。下書きは保持しています。';previewGuidance();}}};
 editorCode();renderPage();apply(undefined,{automatic:true});floating?.hide({focus:false});external?.sync();if(!initial)window.scrollTo(0,0);
}
function download(text,name,type){const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);}
function turnPage(direction){if(page+direction<1||page+direction>5)return;collect();saveDraft();page+=direction;renderPage();$('lessonArticle').querySelector('h2').focus({preventScroll:true});$('lessonArticle').scrollIntoView({block:'start'});}
function init(){

 if(!lesson){$('app').innerHTML='<section class="not-found"><h1>教材が見つかりません</h1><p>教材一覧に戻り、レベルと回を選び直してください。</p><a href="index.html">トップ画面へ</a></section>';return;}
 if(embedded){$('returnToLesson').hidden=true;$('brandHome').onclick=e=>{e.preventDefault();parent.postMessage({type:'learning-studio-close-games',destination:'home'},location.origin);};}
 $('projectChoices').innerHTML=PROJECT_CHOICES.map(p=>`<button type="button" class="project-choice" data-project="${p.key}"><img src="${esc(assetUrl('assets/programming-media/'+p.image+'.webp'))}" alt="${esc(p.title+'の完成例')}" width="300" height="230"><strong>${esc(p.title)}</strong><span>${esc(p.description)}</span><b>このゲームで作る →</b></button>`).join('');
 document.querySelectorAll('[data-project]').forEach(button=>button.onclick=()=>{
  collect();saveDraft();code=undefined;project=button.dataset.project;try{localStorage.setItem('learning-studio-web40:project',project);}catch{}
  const params=new URLSearchParams({lesson:lesson.id,project,page:'1'});
  if(embedded)params.set('embedded','1');
  // Reopen the document so a preview hidden by the picker gets a fresh viewport.
  location.replace('?'+params);
 });
 mountCoursePrint({button:$('printCourse'),status:$('printStatus'),beforePrint:()=>{collect();saveDraft();},getTitle:()=>catalogue.title+' / レベル'+lesson.level+' 第'+lesson.number+'回：'+lesson.title,getPages:()=>Array.from({length:5},(_,i)=>pageHtml(i+1,{printing:true})),includeSource:()=>$('printWithSource').checked,getNotes:()=>{let reflection='';try{reflection=localStorage.getItem(reflectionKey(lesson.id))||'';}catch{}return {practiceNotes:readPracticeNotes(),reflection};}});
 $('changeProject').onclick=showPicker;
 document.querySelectorAll('[data-language]').forEach(b=>b.onclick=()=>{collect();lang=b.dataset.language;editorCode();});
 $('codeInput').oninput=()=>{collect();const saved=saveDraft();$('editorStatus').textContent=saved?'下書きを保存しました。画面を更新するには「ゲームに反映」を押します。':'下書きを保存できません。「HTMLを保存」でファイルへ残してください。';};$('applyCode').onclick=apply;
 mountWritingSupport({container:$('inlineWritingSupport'),textarea:$('codeInput'),getLanguage:()=>lang,onChange:()=>$('codeInput').dispatchEvent(new Event('input',{bubbles:true}))});
 document.querySelector('.writing-actions a').onclick=e=>{e.preventDefault();showOwnScreen();};document.querySelector('.course-live>a').onclick=e=>{e.preventDefault();showLesson();};
 $('previousPage').onclick=()=>turnPage(-1);$('nextPage').onclick=()=>turnPage(1);
 $('downloadHtml').onclick=async()=>{collect();saveDraft();try{download(await courseDocument({...code}),fileId()+'.html','text/html;charset=utf-8');$('editorStatus').textContent='画像付きHTMLを保存しました。別の画面で開いて確かめましょう。';}catch{$('editorStatus').textContent='保存できませんでした。下書きは保持しています。';}};
 $('resetStarter').onclick=()=>{if(!confirm('この回の下書きを練習コードへ戻しますか？ 残したい作品は先にHTMLで保存してください。前の回の下書きは変わりません。'))return;code={...lesson.starter};editorCode();apply();};
 window.addEventListener('message',e=>{const frame=[$('ownPreview'),$('sampleFrame'),$('levelOneGame')].find(f=>f&&e.source===f.contentWindow);if(!frame||e.origin!=='null'||!['course-preview-height','picture-game-height'].includes(e.data?.type))return;const height=Number(e.data.height);if(Number.isFinite(height))frame.style.height=Math.max(300,Math.min(1800,height))+'px';});
 floating=mountFloatingEditor({container:$('app'),windowEl:$('courseEditor'),openButton:$('openInlineEditor'),header:$('courseHeader'),buttonLabels:{show:'画面内のエディタを表示',open:'画面内で開く'}});floating.hide({focus:false});
 external=mountDetachedEditor({openButton:$('openEditor'),inlineButton:$('openInlineEditor'),getState:()=>code?{id:lesson.id,project:(!legacy&&lesson.level===5?project:''),legacy,key:storageKey(lesson.id),inlineActive:!$('courseEditor').hidden,code:{...code}}:null,onCode:value=>{code={...value};editorCode();},onApply:apply,onOpen:()=>floating.hide({focus:false}),onStatus:message=>{$('externalEditorState').textContent=message;}});
 chooseLesson(lesson,true);
}
init();
