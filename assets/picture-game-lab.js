import {GAMES,starterFor} from './picture-game-source.js?v=8e778f40e8c7';
import {mountFloatingEditor} from './floating-editor.js?v=5b7434c51c8f';
import {assetUrl} from './asset-versions.js?v=886e7109657b';

const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let game=GAMES.find(g=>g.id===new URLSearchParams(location.search).get('game'))||GAMES[0],page=1,lang='html',code,renderId=0;
const draftKey=id=>'learning-studio-picture-game:v1:'+id;
const embedded=new URLSearchParams(location.search).get('embedded')==='1'&&window.parent!==window;
if(embedded)$('returnToLesson').onclick=e=>{e.preventDefault();window.parent.postMessage({type:'learning-studio-close-games'},location.origin);};

// Only three same-origin, bundled image paths can be embedded. The sandbox
// continues to reject every network request, external script, form and frame.
const files=['sprites','park','forest'].map(name=>`assets/picture-games/${name}.png`);
const images=Promise.all(files.map(async file=>{
 const response=await fetch(assetUrl(file));if(!response.ok)throw Error('画像を読み込めませんでした：'+file);
 const blob=await response.blob();const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob);});return [file,data];
})).then(entries=>Object.fromEntries(entries));
// A handled copy prevents an unhandled rejection before a retry is selected.
images.catch(()=>{});

function saveDraft(){try{localStorage.setItem(draftKey(game.id),JSON.stringify(code));$('draftState').textContent='このブラウザに下書き保存済み';}catch{$('draftState').textContent='下書き保存が使えません。HTMLを保存してください。';}}
function collect(){if(code)code[lang]=$('gameCode').value;}
function showCode(){const names={html:'HTML',css:'CSS',js:'JavaScript'};$('gameCode').value=code[lang];$('codeLabel').textContent=names[lang]+'コード';$('gameCode').setAttribute('aria-label',names[lang]+'コード');for(const b of document.querySelectorAll('[data-lang]'))b.setAttribute('aria-pressed',String(b.dataset.lang===lang));}
async function documentFor(source){
 const bundled=await images;
 const csp="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; frame-src 'none'; font-src data:; base-uri 'none'; form-action 'none'";
 const css=source.css.replace(/url\(['"]?assets\/picture-games\/(sprites|park|forest)\.png['"]?\)/g,(_,name)=>`var(--picture-${name})`).replace(/<\/style/gi,'<\\/style');
 const js=source.js.replace(/(['"])assets\/picture-games\/(sprites|park|forest)\.png\1/g,(_,quote,name)=>`window.pictureImages.${name}`).replace(/<\/script/gi,'<\\/script');
 const html=source.html.replace(/\bsrc=(['"])assets\/picture-games\/(sprites|park|forest)\.png\1/g,(_,quote,name)=>`data-picture-src="${name}"`);
 const imageMap=Object.fromEntries(Object.entries(bundled).map(([file,data])=>[file.split('/').pop().split('.')[0],data]));
 // The immutable CSP comes before all editable content, including HTML scripts.
 return `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${csp}"><title>わたしの画像ゲーム</title><style>${css}</style></head><body>${html}<script>Object.defineProperty(window,'pictureImages',{value:Object.freeze(${JSON.stringify(imageMap)})});for(const [name,data] of Object.entries(pictureImages))document.documentElement.style.setProperty('--picture-'+name,'url("'+data+'")');document.querySelectorAll('[data-picture-src]').forEach(function(img){img.src=pictureImages[img.dataset.pictureSrc]||'';});window.addEventListener('error',function(e){const p=document.createElement('p');p.setAttribute('role','alert');p.textContent='コードを確認しよう：'+e.message;document.body.append(p);});new ResizeObserver(function(){parent.postMessage({type:'picture-game-height',height:Math.ceil(document.body.getBoundingClientRect().height)+2},'*');}).observe(document.body);</script><script>${js}</script></body></html>`;
}
window.addEventListener('message',e=>{if(e.source!==$('gameFrame').contentWindow||e.origin!=='null'||e.data?.type!=='picture-game-height')return;const height=Number(e.data.height);if(Number.isFinite(height))$('gameFrame').style.height=Math.max(300,Math.min(1600,height))+'px';});
// Offscreen frames may defer ResizeObserver delivery. Keep every control
// reachable during rotation, then let the measured content height take over.
let viewportWidth=innerWidth;
window.addEventListener('resize',()=>{if(innerWidth!==viewportWidth){viewportWidth=innerWidth;$('gameFrame').style.height='1100px';}});
async function apply(){collect();saveDraft();const id=++renderId,source={...code};$('gameLoad').textContent='ゲームを準備中…';try{const html=await documentFor(source);if(id!==renderId)return;$('gameFrame').setAttribute('aria-busy','true');$('gameFrame').onload=()=>{if(id===renderId){$('gameLoad').textContent='';$('gameFrame').setAttribute('aria-busy','false');}};$('gameFrame').srcdoc=html;$('editorStatus').textContent='ゲームに反映しました。「あそぶ」で動きを確かめましょう。';}catch(err){if(id===renderId){$('gameLoad').textContent=err.message+' ページを再読み込みしてください。';$('editorStatus').textContent='画像の読み込みに失敗しました。コードの下書きは保持しています。';}}}

function guide(){
 const isCatch=game.id==='catch',isHide=game.id==='hide',rule=isCatch?'"goal": 10':'"seconds": 45',changed=isCatch?'"goal": 5':'"seconds": 60';
 const pages=[
 {title:'完成ゲームをあそんでみよう',minutes:'10〜15分',intro:game.description,steps:['ゲーム画面の「あそぶ」を押します。最初は「練習・時間なし」を選び、操作を確かめます。',isHide?'森の角や耳を探し、かくれ場所を押します。見つからない時は「ヒント」を押します。':isCatch?'PCでは矢印キー、スマホでは左右ボタンか、ゲーム画面で指を動かしておやつを取ります。':'矢印で1マスずつ進みます。星を3こ集めてから、たまご・ロケットのあるゴールへ向かいます。','クリア後は「次のステージへ」を押します。次に「あそび方」をチャレンジへ変え、時間がある場合も試します。','「ひと休み」と「つづける」も試します。友だちに1分遊んでもらい、好きなところを1つ聞きます。'],check:'何を操作すると、どんな結果になるか説明できた。練習・チャレンジ・休憩を試した。'},
 {title:'HTMLで作品名と説明を変えよう',minutes:'10〜15分',intro:'HTMLは、見出しや文章、画像など「画面に載せるもの」を書く言語です。h1は大きな見出し、pは文章の段落です。',steps:['「エディターを開く」を押し、HTMLタブを選びます。<h1>で始まる行を探します。',`<h1>${game.title}</h1>の、タグの間の文字を、自分の作品名に変えます。<h1>と</h1>は残します。`,'次の行の<p id="instructions">から</p>までの中に、自分の言葉で遊び方を書きます。id="instructions"は、JavaScriptが文章を探す目印なので残します。','「ゲームに反映」を押します。作品名と説明が変わり、同じ操作で遊べるか確かめます。'],example:`<h1>わたしの${isCatch?'おやつランド':isHide?'モンスターの森':'ぼうけんゲーム'}</h1>`,check:'h1とpの役割を説明できた。文字だけを変えた場合も、ゲームのルールは同じだった。'},
 {title:'画像とキャラクターを変えよう',minutes:'15〜20分',intro:'imgタグは画像を表示します。srcは画像ファイルの場所、altは画像の内容を伝える説明です。このゲームには公園・森の背景画像と、キャラクターの画像シートがあります。',steps:['HTMLタブで<img id="background"を探します。srcに書かれたassets/picture-games/park.pngまたはforest.pngが、背景画像の場所です。画像は教材に同梱しています。','JavaScriptタブを選びます。最初のsettingsの中の"character"を探し、値を"robot"へ変えます。"cat"はねこ、"dino"は恐竜、"robot"はロボットです。引用符とカンマは残します。','同じsettingsの中の"scene"を"forest"へ変えます。"park"は公園、"forest"は森、"space"は宇宙です。最初のステージの背景が変わります。','「ゲームに反映」を押し、キャラクターと背景を確かめます。背景やキャラクターを選ぶメニューは、この設定を遊ぶ人が切り替えるためのものです。'],example:'"character": "robot",\n"scene": "forest",',check:'画像の場所を表すsrc、説明を表すaltを見つけた。キャラクターと背景を変更して遊べた。'},
 {title:'CSSとJavaScriptであそび心地を変えよう',minutes:'15〜25分',intro:'CSSは色や大きさ、JavaScriptは動きやルールを担当します。変更する前に結果を予想し、1か所ずつ試します。',steps:['CSSタブでbutton{を探し、その中のbackground:#ff6c74をbackground:#298fc5へ変えます。「ゲームに反映」で、ゲーム内のボタンが青くなるか確かめます。',`JavaScriptタブの最初のsettingsにある${rule}を${changed}に変えます。${isCatch?'クリアに必要なおやつの数が10こから5こになります。':'チャレンジで遊べる時間が45秒から60秒になります。練習モードは時間なしのままです。'}`,isCatch?'さらに"fallSpeed": 18を12に変えます。数字が小さいほど落下がゆっくりになります。制限時間のsecondsとは別の設定です。':isHide?'「ゲームに反映」後にチャレンジを選び、60秒から始まるか確認します。同じ場所を2回押しても発見数が増えないことも確かめます。':'「ゲームに反映」後にチャレンジを選び、60秒から始まるか確認します。壁や水へ進めず、星を3こ集めるまでゴールできないことも確かめます。','変更前と変更後を比べ、「変えた場所・予想・実際」の3つをメモします。遊びやすい設定を自分で選びます。'],example:`${changed},${isCatch?'\n"fallSpeed": 12,':''}`,check:`CSSで色が変わった。${isCatch?'目標と速さ':'制限時間'}を変えて動作を確認し、変更箇所を説明できた。`},
 {title:'作品を保存して、友だちに遊んでもらおう',minutes:'10〜15分',intro:'下書きはこのブラウザに保存されています。「HTMLを保存」は、画像とコードをまとめた1つのファイルを端末に保存する操作です。',steps:['「ゲームに反映」を押して、最初から遊べるか、クリアややり直しができるか確かめます。','エディターの「HTMLを保存」を押します。ダウンロードしたファイルをブラウザで開くと、インターネット接続なしでも画像付きで遊べます。','先生のPCとスマホの画面で、文字が読め、矢印やボタンが押せるか確認します。スマホで保存したファイルを開きにくい時は、先生のPCで確認します。','友だちに1分遊んでもらい、「もう一回遊びたいところ」「分かりにくかったところ」を聞きます。1つ改善し、もう一度保存します。','保存したHTMLを先生に見せ、変えたコード・確かめた結果・友だちの感想を説明します。「教材に戻る」で、元の教材の課題へ戻れます。'],check:'画像入りのHTMLを保存して開けた。変更箇所とテスト結果、次に直したい点を説明できた。'}
 ];
 const p=pages[page-1];$('guidePage').innerHTML=`<span class="eyebrow">${p.minutes}</span><h3>${esc(p.title)}</h3><p>${esc(p.intro)}</p><ol>${p.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>${p.example?`<pre>${esc(p.example)}</pre>`:''}<div class="guide-check"><strong>このページの学習・進捗チェック</strong><p>${esc(p.check)}</p></div>`;
 $('guideCount').textContent=page+' / 5';$('guidePrev').disabled=page===1;$('guideNext').disabled=page===5;
}
function choose(id){if(code){collect();saveDraft();}game=GAMES.find(g=>g.id===id)||GAMES[0];page=1;lang='html';code=starterFor(game);try{const saved=JSON.parse(localStorage.getItem(draftKey(game.id)));if(['html','css','js'].every(k=>typeof saved?.[k]==='string'))code=saved;}catch{}$('selectedTitle').textContent=game.title;$('gamePurpose').textContent=game.hint;document.querySelector('.lab-caption').textContent=game.id==='hide'?'PCもスマホも、かくれ場所を押して探します。見つからない時はヒントを使おう。':'PC：矢印キー ／ スマホ：画面の矢印ボタン。ゲーム画面を一度押してから操作します。';for(const b of $('gameChoices').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.game===game.id));showCode();guide();apply();history.replaceState(null,'',`?game=${game.id}${embedded?'&embedded=1':''}`);}
$('gameChoices').innerHTML=GAMES.map(g=>`<button class="game-choice" type="button" data-game="${g.id}" aria-pressed="false"><span class="art" style="background-image:url('${esc(assetUrl('assets/picture-games/sprites.png'))}');background-position:${g.sprite%4/3*100}% ${Math.floor(g.sprite/4)/3*100}%" aria-hidden="true"></span><span><small>${esc(g.tag)}</small><strong>${esc(g.title)}</strong></span></button>`).join('');
for(const b of $('gameChoices').querySelectorAll('button'))b.onclick=()=>choose(b.dataset.game);
for(const b of document.querySelectorAll('[data-lang]'))b.onclick=()=>{collect();lang=b.dataset.lang;showCode();};
$('gameCode').oninput=()=>{collect();saveDraft();$('editorStatus').textContent='下書きを更新しました。「ゲームに反映」で動きを確かめましょう。';};
$('applyCode').onclick=apply;
$('resetCode').onclick=()=>{if(!confirm('このゲームの編集内容を見本のコードに戻しますか？'))return;code=starterFor(game);showCode();apply();};
$('downloadGame').onclick=async()=>{collect();saveDraft();try{const html=await documentFor({...code}),url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=`my-${game.id}-game.html`;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);$('editorStatus').textContent='画像付きのHTMLを保存しました。ダウンロードしたファイルを開いて確認しましょう。';}catch{$('editorStatus').textContent='画像を準備できず保存に失敗しました。下書きは保持しています。';}};
$('guidePrev').onclick=()=>{if(page>1){page--;guide();}};$('guideNext').onclick=()=>{if(page<5){page++;guide();}};
const floating=mountFloatingEditor({container:$('app'),windowEl:$('gameEditor'),openButton:$('openEditor'),header:$('lsHeader')});floating.hide();
choose(game.id);
requestAnimationFrame(()=>window.scrollTo(0,0));
