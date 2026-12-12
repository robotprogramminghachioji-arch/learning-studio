// Extend the current Level 1 only. The first-edition archive stays unchanged.
import {edit,cloneCode} from './programming-course-builder.js?v=f9b9e13c6146';
const copy=value=>JSON.parse(JSON.stringify(value));
const playInstructions='公園の中のおやつをクリックしよう。ねこが近づくと1点。次のおやつは別の場所に現れます。5点でクリア。「やり直す」で最初から遊べます。';
const target='<button id="collect" class="snack-target" type="button" aria-label="おやつを集める"><span class="sprite" aria-hidden="true"></span><span>おやつ</span></button>';
const movementCss=`
/* 第7回：おやつを、ゲーム画面の中で押せる部品にする */
.snack-target { position: absolute; left: 72%; top: 35%; transform: translate(-50%, -50%); width: 80px; padding: 0; background: #fff8df; color: #24364b; border: 2px solid #d18426; border-radius: 16px; }
.snack-target .sprite { display: block; width: 60px; height: 60px; margin: auto; background-position: 0% 66.6667%; }
.snack-target span:last-child { display: block; font-size: 12px; }
.hero { top: 65%; bottom: auto; transform: translate(-50%, -50%); transition: left .25s, top .25s; pointer-events: none; }
@media (prefers-reduced-motion: reduce) { .hero { transition: none; } }
`;
const placeFunction=`const cat = document.querySelector(".hero");
// Math.random()は0以上1未満の数を選ぶ。詳しくはレベル3で学ぶ。
function placeSnack() {
  collectButton.style.left = (15 + Math.random() * 70) + "%";
  collectButton.style.top = (25 + Math.random() * 40) + "%";
}
`;
export function reviseLevelOneGame(lessons){
 let previous;
 return lessons.map(original=>{
  const l=copy(original);if(l.number<7){previous=l;return l;}
  l.earlierRevisionCode={starter:copy(original.starter),solution:copy(original.solution)};
  l.starter=cloneCode(previous.solution);
  if(l.number===7){
   const extra=l.starter.html.match(/<section id="extra">[\s\S]*?<\/section>/)[0];
   const instructions=l.starter.html.match(/<p id="instructions">[\s\S]*?<\/p>/)[0];
   const lastRule=l.starter.css.trimEnd().split('\n').at(-1);
   l.title='おやつの場所を変え、ねこが動くゲームにする';
   l.goal='HTMLのボタンをゲーム画面へ移し、関数を組み合わせておやつの位置とねこの動きを作る。';
   l.edits=[
    edit('html','<button id="collect" type="button">おやつを集める</button>','', '先に操作欄のボタンを消します。次の手順で同じidのボタンを公園の中へ移すためです。まだ「ゲームに反映」は押しません。'),
    edit('html','<span class="sprite snack" role="img" aria-label="おやつ"></span>',target,'元からあるおやつの絵を、押せるbuttonに置き換えます。id="collect"を残すので、第5回で書いたクリックの登録をそのまま使えます。'),
    edit('html',extra,'<section id="extra">\n  <h2>あそび方</h2>\n  <p>公園の中のおやつをクリックして5こ集めよう。「やり直す」で、もう一度遊べます。</p>\n</section>','第2回の森の画像は、imgを書く練習用でした。ゲームの説明欄を、実際の操作が分かる「あそび方」に置き換えます。'),
    edit('html',instructions,'<p id="instructions">'+playInstructions+'</p>','どこを押すか、何点で終わるかが分かる文章にします。目標を変えるときは、ここも直します。'),
    edit('css',lastRule,lastRule+movementCss,'CSSタブの最後に下の「第7回」からの指定を足します。leftは横、topは縦の位置。%はゲーム画面の幅・高さに対する割合です。transformは部品の中心をその位置へ合わせます。'),
    edit('js','function collectSnack() {\n  score = score + 1;\n  render();\n}',placeFunction+'function collectSnack() {\n  cat.style.left = collectButton.style.left || "72%";\n  cat.style.top = collectButton.style.top || "35%";\n  score = score + 1;\n  render();\n  if (score < goal) {\n    placeSnack();\n  }\n}','placeSnack関数がおやつの位置を変えます。クリックしたら、ねこを今のおやつの位置へ動かし、加点して表示し、クリア前なら次のおやつを置く、の順です。||の後ろは、まだ位置を変更していない最初の1回に使う位置です。'),
    edit('js','function resetGame() {\n  score = 0;\n  render();\n}','function resetGame() {\n  score = 0;\n  render();\n  cat.style.left = "12%";\n  cat.style.top = "65%";\n  placeSnack();\n}','やり直しでは、得点・ボタン・メッセージに加え、ねこの位置も戻し、おやつを置き直します。全部書けたら「ゲームに反映」を押します。')
   ];
   l.terms=[{word:'位置の指定',meaning:'leftは左から、topは上からの位置。%を付けると、ゲーム画面の幅や高さに対する割合になります。'},{word:'関数の組み合わせ',meaning:'ねこを動かす→得点を増やす→表示する→次のおやつを置く、の順に処理を呼びます。'},{word:'Math.random()',meaning:'0以上1未満の数を選ぶ道具。*は掛け算です。15 + Math.random() * 70なら、15%以上85%未満の横位置になります。乱数の詳しい使い方はレベル3で学びます。'}];
   l.reading='固定されたボタンを何度も押す作品から、公園の中のおやつを探して押すゲームへ仕上げます。最初にHTMLでボタンを移し、CSSで位置と見た目を整え、JavaScriptでねこの移動と次のおやつの配置をつなぎます。今日は「位置を変える関数を呼ぶ」ことが中心です。位置を決める数式はこの例を使い、値を変えて動きを確かめましょう。第2回の森の画像は練習用なので、完成ゲームの説明欄からは外します。';
   l.experiment={tab:'js',from:'const goal = 5;',to:'const goal = 8;',predict:'目標を8に変えたとき、7点・8点・やり直し後はどう動くでしょうか。遊び方の数字も8にそろえて試します。',result:'7点では次のおやつが現れ、8点でクリアして押せなくなります。「やり直す」で0点・最初のねこの位置へ戻ります。'};
   l.question='おやつの位置を変える関数と、ねこを動かす行を示そう。最後のおやつを取った後と、やり直した後に、何が変わるかな？';
  }
  const source=cloneCode(l.starter);
  for(const e of l.edits){if(!source[e.tab].includes(e.before))throw Error('Level 1 patch missing '+l.id);source[e.tab]=source[e.tab].replace(e.before,e.after);}
  l.solution=source;l.mediaId='web40-copy-l1-'+String(l.number).padStart(2,'0');
  previous=l;return l;
 });
}
