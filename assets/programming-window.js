import {miniAssignmentHtml} from './programming-mini-assignment.js?v=ffd8ce8fe978';
import {miniStarterFor,miniCodeOrStarter,mountWritingSupport} from './programming-writing-support.js?v=14e534fc8315';
import {programmingLesson,previousProgrammingLesson} from './programming-course.js?v=a4bef9643249';
import {upgradeAuthoredDraft} from './programming-lesson-copy.js?v=d3c150c9cb0c';
import {courseDocument} from './programming-preview.js?v=701429c2ca48';
import {validCode,copyCode,draftKey,readCode,writeCode,EDITOR_PROTOCOL} from './programming-editor-session.js?v=6b77791ca002';
const $=id=>document.getElementById(id),query=new URLSearchParams(location.search),session=query.get('session');
let legacy=query.get('edition')==='1',project=query.get('project')||'',lesson=(legacy?previousProgrammingLesson:programmingLesson)(query.get('lesson'),project);
let key,code,starter,lang='html',mode='main',renderId=0,host=window.opener,connected=false,editedBeforeConnect=false;
const activeKey=()=>key+(mode==='mini'?':mini':'');
function tell(type,extra={}){if(host&&!host.closed&&session)host.postMessage({protocol:EDITOR_PROTOCOL,session,type,key,...extra},location.origin);}
function collect(){if(code)code[lang]=$('windowCode').value;}
function save(){if(!code)return;const saved=writeCode(activeKey(),code);$('windowSaveState').textContent=saved?'下書きをこのブラウザへ保存しました。':'下書きを保存できません。「HTMLを保存」でファイルへ残してください。';if(mode==='main'&&connected)tell('changed',{code:copyCode(code),saved});return saved;}
function showMiniAssignment(){let box=$('miniAssignment');if(!box){box=document.createElement('section');box.id='miniAssignment';$('workDescription').after(box);}box.hidden=mode!=='mini';const assignmentKey=key+':'+legacy;if(mode!=='mini'||box.dataset.assignmentKey===assignmentKey)return;box.innerHTML=miniAssignmentHtml(lesson,{legacy});box.dataset.assignmentKey=assignmentKey;$('loadMiniScaffold').onclick=()=>$('windowReset').click();if($('miniToMain'))$('miniToMain').onclick=()=>{if(query.get('work')==='mini'){const params=new URLSearchParams(location.search);params.delete('work');location.replace('editor.html?'+params);return;}switchMode('main');};}
function showCode(){showMiniAssignment();const names={html:'HTML',css:'CSS',js:'JavaScript'};$('windowCode').value=code[lang];$('windowCodeLabel').textContent=names[lang]+'コード';$('windowCode').setAttribute('aria-label',names[lang]+'コード');document.querySelectorAll('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===lang)));$('mainWork').setAttribute('aria-pressed',String(mode==='main'));$('miniWork').setAttribute('aria-pressed',String(mode==='mini'));$('windowReset').textContent=mode==='mini'?'ミニ作品をひな形に戻す':'練習の最初に戻す';$('workDescription').textContent=mode==='main'?'本編の作品を編集しています。「ゲームに反映」で教材側の実行画面にも反映します。':(code.html.trim()?'ひな形や保存した下書きを使って、部品を追加するミニ作品です。':'HTML欄は空です。ひな形が必要なら「ミニ作品をひな形に戻す」を押します。確認するまで保存内容は変わりません。')+'本編とは別に下書きを保存します。HTMLタブにはbodyの中身を書きます。「動いた結果を見る」で結果へ移動できます。';}
async function apply(notify=true,persist=true){collect();const saved=persist?save():false,source=copyCode(code);const token=++renderId;$('windowPreviewState').dataset.state='loading';$('windowPreviewState').textContent='実行画面を準備中…';try{const html=await courseDocument(source);if(token!==renderId)return;$('windowPreview').onload=()=>{if(token===renderId){$('windowPreviewState').dataset.state='ready';$('windowPreviewState').textContent=notify?'コードを反映しました。教材の確認手順で表示と操作を確かめます。':'コードを読み込みました。入力する場所は教材の本文で確認します。';}};$('windowPreview').srcdoc=html;if(notify&&mode==='main'&&connected)tell('apply',{code:source,saved});}catch(e){if(token!==renderId)return;$('windowPreviewState').dataset.state='error';$('windowPreviewState').textContent=e.message+'。下書きを残して、もう一度反映してください。';}}
function setLesson(next,source){lesson=next;key=draftKey(lesson.id,project,legacy);starter=copyCode(lesson.starter);code=source&&validCode(source)?copyCode(source):readCode(key)||copyCode(starter);if(!legacy)code=upgradeAuthoredDraft(code,lesson);mode='main';lang=lesson.edits[0].tab;$('windowLesson').textContent=`レベル${lesson.level} 第${lesson.number}回｜${lesson.title}`+(lesson.projectTitle?'（'+lesson.projectTitle+'）':'');$('windowGoal').textContent=lesson.goal;document.title=`レベル${lesson.level} 第${lesson.number}回のエディタ | Learning Studio`;showCode();apply(false,false);}
function switchMode(next){collect();save();mode=next;code=mode==='mini'?miniCodeOrStarter(readCode(activeKey()),lesson):readCode(activeKey())||copyCode(starter);lang='html';showCode();apply(false);}
function download(text,name){const url=URL.createObjectURL(new Blob([text],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);}
function init(){
 if(!lesson){$('windowLesson').textContent='教材が見つかりません';$('windowGoal').textContent='教材の「エディタを別ウィンドウで開く」から開き直してください。';document.querySelector('.window-workbench').hidden=true;return;}
 setLesson(lesson);
 if(query.get('work')==='mini'){mode='mini';code=miniCodeOrStarter(readCode(activeKey()),lesson);lang='html';showCode();apply(false);$('mainWork').hidden=true;$('returnInline').hidden=true;$('windowLesson').textContent='ミニ作品｜'+$('windowLesson').textContent;$('windowGoal').textContent='この画面の「ミニ作品で作るもの・手順」を読み、ひな形に部品を追加します。完成条件もこの画面で確認できます。';}
 $('hostState').textContent='教材と並べて使えます。教材を閉じても、この窓で編集・保存を続けられます。';
 document.querySelectorAll('[data-language]').forEach(b=>b.onclick=()=>{collect();save();lang=b.dataset.language;showCode();});$('windowCode').oninput=()=>{if(!connected)editedBeforeConnect=true;collect();save();};$('windowApply').onclick=()=>apply();
 mountWritingSupport({container:$('windowWritingSupport'),textarea:$('windowCode'),getLanguage:()=>lang,onChange:()=>$('windowCode').dispatchEvent(new Event('input',{bubbles:true}))});
 $('windowShowResult').onclick=()=>$('windowPreview').scrollIntoView({block:'start'});$('windowBackToCode').onclick=()=>$('codeHeading').scrollIntoView({block:'start'});
 $('mainWork').onclick=()=>switchMode('main');$('miniWork').onclick=()=>switchMode('mini');
 $('windowReset').onclick=()=>{if(!confirm(mode==='mini'?'ミニ作品をひな形に戻しますか？ 残したい作品は先にHTMLで保存してください。':'この回の練習コードに戻しますか？ 残したい作品は先にHTMLで保存してください。'))return;code=mode==='mini'?miniStarterFor(lesson):copyCode(starter);showCode();apply();};
 $('windowDownload').onclick=async()=>{collect();save();try{download(await courseDocument(copyCode(code)),lesson.id+(project?'-'+project:'')+(mode==='mini'?'-mini':'')+'.html');}catch(e){$('windowSaveState').textContent=e.message+'。保存をやり直してください。';}};
 $('backToCourse').onclick=()=>{if(host&&!host.closed){tell('focus-course');host.top.focus();}else{const p=new URLSearchParams({lesson:lesson.id});if(project)p.set('project',project);if(legacy)p.set('edition','1');window.open('course.html?'+p,'_blank','noopener');}};
 $('returnInline').onclick=()=>{collect();save();if(host&&!host.closed&&connected){tell('inline');}else{$('hostState').textContent='教材を閉じているため戻せません。「教材を表示」で開き直せます。';}};
 window.addEventListener('message',event=>{
  const data=event.data;
  if(event.source===$('windowPreview').contentWindow&&event.origin==='null'&&data?.type==='course-preview-height'){const h=Number(data.height);if(Number.isFinite(h))$('windowPreview').style.height=Math.max(320,Math.min(2000,h))+'px';return;}
  if(event.origin!==location.origin||event.source!==host||data?.protocol!==EDITOR_PROTOCOL||data.session!==session)return;
  if(data.type==='host-left'){connected=false;$('hostState').textContent='教材の画面を閉じても、ここで編集・HTMLの保存を続けられます。';return;}
  if(data.type!=='context')return;const context=data.context;if(!context||!validCode(context.code))return;
  const next=(context.legacy?previousProgrammingLesson:programmingLesson)(context.id,context.project);if(!next||context.key!==draftKey(next.id,context.project,context.legacy))return;
  const firstConnection=!connected;connected=true;if(key===context.key){if(firstConnection&&!editedBeforeConnect){code=copyCode(context.code);showCode();apply(false);}else if(firstConnection){save();}return;}
  collect();save();legacy=!!context.legacy;project=context.project||'';setLesson(next,context.code);
 });
 window.addEventListener('pagehide',()=>{collect();save();});tell('ready');
}
init();
