// Small, explicit building blocks: learners choose and edit a part, rather than a finished program.
export const HTML_PARTS=[
 {key:'h1',label:'大きな見出し h1',code:'<h1>ここに作品名</h1>'},
 {key:'h2',label:'小見出し h2',code:'<h2>ここに小見出し</h2>'},
 {key:'p',label:'段落 p',code:'<p>ここに説明の文章</p>'},
 {key:'img',label:'画像 img',code:'<img src="assets/picture-games/forest.png" alt="木と岩がある森">'},
 {key:'button',label:'ボタン button',code:'<button type="button">ここにボタンの文字</button>'},
 {key:'ul',label:'3項目の箇条書き ul・li',code:'<ul>\n  <li>最初にすること</li>\n  <li>次にすること</li>\n  <li>最後にすること</li>\n</ul>'},
 {key:'section',label:'内容のまとまり section',code:'<section>\n  <h2>ここに見出し</h2>\n  <p>ここに説明</p>\n</section>'},
 {key:'details',label:'押すと開閉する details・summary',code:'<details>\n  <summary>押すと開きます</summary>\n  <p>開いたときに見える文章</p>\n</details>'},
 {key:'comment',label:'HTMLのコメント',code:'<!-- ここに自分用のメモ。画面には表示されません -->'},
 {key:'main',label:'作品の外側 main',code:'<main>\n  <!-- この中に部品を入れます -->\n</main>'}
];
export const FIRST_PLAY_HTML=`<details class="snack-surprise">
  <summary>ねこにおやつを届ける</summary>
  <span class="surprise-cat" role="img" aria-label="よろこぶねこ"></span>
  <p>ありがとう！ おやつを受け取ったよ。</p>
</details>`;
export const FIRST_PLAY_CSS=`.snack-surprise { padding: 16px; border: 2px solid #74a780; border-radius: 12px; background: #f0faed; }
.snack-surprise summary { cursor: pointer; padding: 12px; font-weight: bold; }
.surprise-cat { display: block; width: 96px; height: 96px; background-image: url("assets/picture-games/sprites.png"); background-size: 400% 400%; background-position: 0% 0%; }
.snack-surprise[open] .surprise-cat { animation: snack-hop 600ms ease; }
@keyframes snack-hop { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-24px); } }
@media (prefers-reduced-motion: reduce) { .snack-surprise[open] .surprise-cat { animation: none; } }`;
const baseMiniCss='body { font-family: system-ui, sans-serif; padding: 16px; line-height: 1.8; }\nimg { max-width: 100%; height: auto; }\n';
const oldEmptyScaffold='<main>\n  <!-- ここに、教材で指定された部品を追加します -->\n</main>';
export function miniStarterFor(lesson){
 const first=lesson?.level===1&&lesson.number===1;
 return {html:first?`<main>\n  <h1>わたしの遊びの紹介</h1>\n  <p>ここに遊びの紹介を書きます。</p>\n  <!-- 下の開閉を試してから、文章や部品を変えましょう -->\n${FIRST_PLAY_HTML}\n  <!-- 2つ目のp、h2、ulとliは、部品を追加して作ります -->\n</main>`:'<main>\n  <h1>ここにミニ作品のタイトル</h1>\n  <p>ここに作品の説明を書きます。</p>\n  <!-- この下に、教材で指定された部品を追加します -->\n</main>',css:baseMiniCss+(first?FIRST_PLAY_CSS:''),js:''};
}
export function miniCodeOrStarter(saved,lesson){
 // Empty drafts and the exact former stock placeholder contain no learner work.
 if(!saved||['html','css','js'].every(k=>!saved[k].trim())||(saved.html===oldEmptyScaffold&&saved.css===baseMiniCss&&!saved.js.trim()))return miniStarterFor(lesson);
 return {...saved};
}
export function mountWritingSupport({container,textarea,getLanguage,onChange}){
 const doc=container.ownerDocument,box=doc.createElement('details');box.className='writing-support';
 const summary=doc.createElement('summary');summary.textContent='タグの部品を使う（コピー・挿入）';box.append(summary);
 const guide=doc.createElement('p');guide.textContent='HTMLタブで、追加する場所をクリックしてから部品を選びます。mainなどの閉じタグより前へ入れ、仮の文章は自分の言葉に変えます。HTMLタブにはbodyの中身だけを書きます。';box.append(guide);
 const label=doc.createElement('label'),select=doc.createElement('select');label.textContent='使う部品 ';select.setAttribute('aria-label','使うHTMLの部品');
 for(const part of HTML_PARTS){const option=doc.createElement('option');option.value=part.key;option.textContent=part.label;select.append(option);}label.append(select);box.append(label);
 const pre=doc.createElement('pre'),preview=doc.createElement('code');pre.append(preview);box.append(pre);
 const actions=doc.createElement('div');actions.className='support-actions';const insert=doc.createElement('button'),copy=doc.createElement('button');insert.type=copy.type='button';insert.textContent='カーソルの位置に挿入';copy.textContent='この部品をコピー';actions.append(insert,copy);box.append(actions);
 const status=doc.createElement('p');status.setAttribute('role','status');box.append(status);container.append(box);
 const current=()=>HTML_PARTS.find(p=>p.key===select.value).code;
 select.onchange=()=>{preview.textContent=current();status.textContent='';};select.onchange();
 insert.onclick=()=>{if(getLanguage()!=='html'){status.textContent='先にHTMLタブを開いてください。CSSやJavaScriptには挿入しません。';return;}const start=Math.min(textarea.selectionStart,textarea.value.length),end=Math.min(textarea.selectionEnd,textarea.value.length);textarea.setRangeText(current(),start,end,'end');onChange();textarea.focus();status.textContent='部品を挿入しました。文章を自分の言葉に直し、「ゲームに反映」で確かめます。';};
 copy.onclick=async()=>{try{await doc.defaultView.navigator.clipboard.writeText(current());status.textContent='コピーしました。入れたい場所へ貼り付けて、文章を変えます。';}catch{const range=doc.createRange();range.selectNodeContents(preview);const selected=doc.defaultView.getSelection();selected.removeAllRanges();selected.addRange(range);status.textContent='自動コピーが使えません。選択されたコードをコピーしてください。PCはCtrl+C／Macは⌘C、スマホは長押しのメニューを使います。';}};
 return box;
}
