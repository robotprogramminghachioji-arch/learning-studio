import {PROGRAMMING_COURSE,programmingLesson,programmingPages} from './programming-course.js?v=1d5f851b236d';
import {courseDocument} from './programming-preview.js?v=fd2ceafe40e7';
import {starterFor,GAMES} from './picture-game-source.js?v=7f68cf4dc20f';
import {mountFloatingEditor} from './floating-editor.js?v=5b7434c51c8f';
import {assetUrl} from './asset-versions.js?v=710c415f516a';
const $=id=>document.getElementById(id),esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const query=new URLSearchParams(location.search),embedded=query.get('embedded')==='1'&&parent!==window;
const storageKey=id=>'learning-studio-web40:r1:'+id,reflectionKey=id=>storageKey(id)+':reflection';
const valid=value=>['html','css','js'].every(k=>typeof value?.[k]==='string');
let lesson=programmingLesson(query.get('lesson')||PROGRAMMING_COURSE.lessons[0].id),page=Math.max(1,Math.min(5,Number(query.get('page'))||1)),code,lang='html',renderId=0,floating;
function readDraft(id){try{const value=JSON.parse(localStorage.getItem(storageKey(id)));return valid(value)?value:null;}catch{return null;}}
function collect(){if(code)code[lang]=$('codeInput').value;}
function saveDraft(){try{localStorage.setItem(storageKey(lesson.id),JSON.stringify(code));$('draftState').textContent='この回のコードを、このブラウザに下書き保存済み';}catch{$('draftState').textContent='下書き保存を使えません。HTMLをファイルで保存してください。';}}
function editorCode(){const names={html:'HTML',css:'CSS',js:'JavaScript'};$('codeInput').value=code[lang];$('editorLabel').textContent=names[lang]+'コード';$('codeInput').setAttribute('aria-label',names[lang]+'コード');document.querySelectorAll('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===lang)));}
async function apply(){collect();saveDraft();const token=++renderId,source={...code};$('previewState').textContent='画像とコードを準備中…';try{const html=await courseDocument(source);if(token!==renderId)return;$('ownPreview').onload=()=>{if(token===renderId)$('previewState').textContent='追加した機能を、この画面で確かめましょう。';};$('ownPreview').srcdoc=html;$('editorStatus').textContent='ゲームに反映しました。テキストの手順で試しましょう。';}catch(e){if(token===renderId){$('previewState').textContent=e.message+'。再読み込みしてもう一度試してください。';$('editorStatus').textContent='反映できませんでした。下書きは保持しています。';}}}
function codeBlock(text){return '<pre><code>'+esc(text)+'</code></pre>';}
function patches(edits){const names={html:'HTML',css:'CSS',js:'JavaScript'};return edits.map(e=>`<section class="code-patch"><h3>${names[e.tab]}タブ</h3><p>${esc(e.why||'同じ箇所を探し、変更する前と後を見比べます。')}</p><p class="code-label">変更前：ここを探す</p>${codeBlock(e.before)}<p class="code-label">変更後：自分で書くコード</p>${codeBlock(e.after)}</section>`).join('');}
function renderPage(){
 const pages=programmingPages(lesson),p=pages[page-1];
 $('readingPosition').textContent=`レベル${lesson.level} 第${lesson.number}回 / 8 · ${page} / 5ページ`;$('pageMinutes').textContent=p.minutes;
 let html=`<h2 tabindex="-1">${esc(p.title)}</h2><p>${esc(p.intro)}</p>`;
 if(page===1)html+=`<figure class="result-picture"><img src="${esc(assetUrl('assets/programming-media/'+lesson.id+'.webp'))}" alt="${esc(lesson.title+'：実装後の画面例')}" width="900" loading="lazy"><figcaption>この回の実装例：${esc(lesson.goal)} 確認操作や比較実験を行った状態で、数値は一例です。自分の画面との違いを考えよう。</figcaption></figure>`;
 if(p.terms)html+=`<dl class="terms">${p.terms.map(t=>`<div class="term"><dt>${esc(t.word)}</dt><dd>${esc(t.meaning)}</dd></div>`).join('')}</dl><div class="concept-flow" aria-label="この回の処理を追う"><span>入力・指定するもの<br>${esc(lesson.edits[0].tab==='js'?'値や操作':lesson.edits[0].tab==='html'?'タグと属性':'セレクターと値')}</span>→<span>自分で書く部分<br>${esc(lesson.terms[0].word)}</span>→<span>確かめる結果<br>${esc(lesson.goal)}</span></div>`;
 if(page===2)html+=patches(lesson.edits.slice(0,1));
 html+='<ol>'+p.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>';
 if(p.edits)html+=patches(p.edits)+'<p>変更前が見つからないときは、既に変更したか、前回の自分のコードで書き方が変わっていないかを見比べます。練習コードへ戻す場合は、先に今のHTMLを保存しましょう。</p>';
 if(p.experiment){const e=p.experiment,b=p.debug;html+=`<section class="experiment"><h3>条件を変える実験</h3><p>${esc(e.predict)}</p><p>変更する行</p>${codeBlock(e.from+'\n↓\n'+e.to)}<details><summary>試した後に、確かめる結果を読む</summary><p>${esc(e.result)}</p></details></section><section class="debug"><h3>小さな不具合を直す練習</h3><p>一時的に、この1か所を変えます。試した後は必ず戻しましょう。</p>${codeBlock(b.from+'\n↓\n'+b.to)}<p><strong>起きる症状：</strong>${esc(b.symptom)}</p><details><summary>原因と直し方のヒント</summary><p>${esc(b.fix)}</p></details></section>`;}
 html+=`<section class="self-check"><h3>考えて説明しよう</h3><p>${esc(p.check)}</p></section>`;
 if(page===5){html+=`<section class="reflection"><label for="reflection">自分が書いたコード・予想と結果・不具合の原因と修正<textarea id="reflection" maxlength="6000"></textarea></label><p id="reflectionStatus" role="status"></p><button id="saveReflection" type="button">ふり返りメモを保存</button></section>`;if(lesson.source)html+=`<p><a href="${esc(lesson.source.url)}" target="_blank" rel="noopener noreferrer">${esc(lesson.source.title)}</a></p>`;}
 $('lessonArticle').innerHTML=html;
 if(page===5){try{$('reflection').value=localStorage.getItem(reflectionKey(lesson.id))||'';}catch{}$('reflection').oninput=()=>{try{localStorage.setItem(reflectionKey(lesson.id),$('reflection').value);$('reflectionStatus').textContent='振り返りを、このブラウザに下書き保存しました。';}catch{$('reflectionStatus').textContent='下書きを保存できません。メモをファイルで保存してください。';}};$('saveReflection').onclick=()=>download(`${PROGRAMMING_COURSE.title}\nレベル${lesson.level} 第${lesson.number}回：${lesson.title}\n\n${lesson.question}\n\n${$('reflection').value}`,lesson.id+'-reflection.txt','text/plain;charset=utf-8');}
 $('previousPage').disabled=page===1;$('nextPage').disabled=page===5;
 $('previousPage').textContent=page>1?`← 前のページ（${page-1} / 5）`:'最初のページ';$('nextPage').textContent=page<5?`次のページ（${page+1} / 5）→`:'この回の最後のページ';
 $('nextPageHint').textContent=page<5?'次は、この回の「'+pages[page].title+'」です。':'この回の本文はここまでです。保存と振り返りを終えてから、次の教材へ進みます。';
 const index=PROGRAMMING_COURSE.lessons.indexOf(lesson),next=PROGRAMMING_COURSE.lessons[index+1],previous=PROGRAMMING_COURSE.lessons[index-1];
 $('unitCompletion').hidden=page!==5;$('completionTitle').textContent=next?'この回を終えたら — 次の教材へ':'Web開発コース①の仕上げ';
 $('nextUnit').disabled=!next;$('nextUnit').textContent=next?`${next.level===lesson.level?'':'レベル'+next.level+'・'}第${next.number}回の学習を始める`:'コース①の学習はここまで';
 $('previousUnit').hidden=!previous;$('previousUnit').textContent=previous?`レベル${previous.level}・第${previous.number}回の教材を開き直す`:'';
 $('nextUnit').onclick=()=>next&&chooseLesson(next);$('previousUnit').onclick=()=>previous&&chooseLesson(previous);
 $('markComplete').onclick=()=>{try{localStorage.setItem(storageKey(lesson.id)+':complete','true');$('completionStatus').textContent='この回を学習済みとして、このブラウザに記録しました。';}catch{$('completionStatus').textContent='記録できませんでした。作品と振り返りメモを保存してください。';}};
 const params=new URLSearchParams({lesson:lesson.id,page:String(page)});if(embedded)params.set('embedded','1');history.replaceState(null,'','?'+params);
}
function chooseLesson(next,initial=false){
 if(code){collect();saveDraft();}lesson=next;if(!initial)page=1;
 const own=readDraft(lesson.id),previous=lesson.carryFrom&&readDraft(lesson.carryFrom);code=own||previous||copyStarter();lang=lesson.edits[0].tab;
 try{$('completionStatus').textContent=localStorage.getItem(storageKey(lesson.id)+':complete')==='true'?'この回は、このブラウザで学習済みとして記録されています。':'';}catch{$('completionStatus').textContent='';}
 $('starterNotice').textContent=own?'この回の自分の下書きを開きました。':previous?'前回の自分の作品を引き継ぎました。変更前のコードと見比べながら進めましょう。':'この回の練習用の土台です。完成見本とは別に、今日の機能を自分で書き足します。';
 $('courseContext').textContent=PROGRAMMING_COURSE.title+` / レベル${lesson.level} / 第${lesson.number}回`;$('lessonTitle').textContent=`第${lesson.number}回｜${lesson.title}`;$('lessonGoal').textContent=lesson.goal;
 $('courseDuration').textContent='コース①全体：40回・40〜60時間 ／ このレベル：8回・8〜12時間 ／ 今回：5ページ・60〜90分';$('prerequisite').textContent='前提：'+lesson.prerequisite;
 document.title=`レベル${lesson.level} 第${lesson.number}回｜${lesson.title} | Learning Studio`;
 $('sampleGame').hidden=!lesson.sampleGame;$('sampleGame').open=false;$('sampleFrame').removeAttribute('srcdoc');
 if(lesson.sampleGame){$('sampleGame').ontoggle=async()=>{if(!$('sampleGame').open||$('sampleFrame').hasAttribute('srcdoc'))return;const current=lesson.id;try{const doc=await courseDocument(starterFor(GAMES.find(g=>g.id===lesson.sampleGame)));if(current===lesson.id)$('sampleFrame').srcdoc=doc;}catch{$('previewState').textContent='完成見本を読み込めませんでした。自分の下書きは保持しています。';}};}
 editorCode();renderPage();apply();floating?.hide();if(!initial)window.scrollTo(0,0);
}
function copyStarter(){return {html:lesson.starter.html,css:lesson.starter.css,js:lesson.starter.js};}
function download(text,name,type){const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);}
function turnPage(direction){if(page+direction<1||page+direction>5)return;collect();saveDraft();page+=direction;renderPage();$('lessonArticle').querySelector('h2').focus({preventScroll:true});$('lessonArticle').scrollIntoView({block:'start'});}
function init(){
 if(!lesson){$('app').innerHTML='<section class="not-found"><h1>教材が見つかりません</h1><p>教材一覧に戻り、レベルと回を選び直してください。</p><a href="index.html">トップ画面へ</a></section>';return;}
 if(embedded){$('returnToLesson').textContent='← 開く前の画面に戻る';$('returnToLesson').onclick=e=>{e.preventDefault();parent.postMessage({type:'learning-studio-close-games'},location.origin);};$('brandHome').onclick=e=>{e.preventDefault();parent.postMessage({type:'learning-studio-close-games',destination:'home'},location.origin);};}
 document.querySelectorAll('[data-language]').forEach(b=>b.onclick=()=>{collect();lang=b.dataset.language;editorCode();});$('codeInput').oninput=()=>{collect();saveDraft();$('editorStatus').textContent='下書きを保存しました。「ゲームに反映」で結果を確かめましょう。';};$('applyCode').onclick=apply;
 $('previousPage').onclick=()=>turnPage(-1);$('nextPage').onclick=()=>turnPage(1);
 $('downloadHtml').onclick=async()=>{collect();saveDraft();try{download(await courseDocument({...code}),lesson.id+'.html','text/html;charset=utf-8');$('editorStatus').textContent='画像付きHTMLを保存しました。別の画面で開いて操作を確かめましょう。';}catch{$('editorStatus').textContent='保存できませんでした。下書きは保持しています。';}};
 $('resetStarter').onclick=()=>{if(!confirm('この回の下書きを練習コードへ戻しますか？ 残したい作品は先にHTMLで保存してください。前の回の下書きは変わりません。'))return;code=copyStarter();editorCode();apply();};
 window.addEventListener('message',e=>{const frame=[$('ownPreview'),$('sampleFrame')].find(f=>e.source===f.contentWindow);if(!frame||e.origin!=='null'||!['course-preview-height','picture-game-height'].includes(e.data?.type))return;const height=Number(e.data.height);if(Number.isFinite(height))frame.style.height=Math.max(300,Math.min(1800,height))+'px';});
 floating=mountFloatingEditor({container:$('app'),windowEl:$('courseEditor'),openButton:$('openEditor'),header:$('courseHeader')});floating.hide();chooseLesson(lesson,true);
}
init();
