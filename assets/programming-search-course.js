import {lessonBuilder,edit} from './programming-course-builder.js?v=f9b9e13c6146';
export function makeSearchCourse(commonCss){
 const spots=Array.from({length:9},(_,i)=>`  <button id="spot${i}" class="spot" data-spot="${i}" data-monster="${[0,4,8].includes(i)?'yes':'no'}" data-open="no" type="button" aria-label="場所${i+1}"><span class="face sprite" style="background-position:${[0,33.3333,66.6667][Math.floor(i/3)]}% 33.3333%" hidden></span><span class="spot-label">さがす</span></button>`).join('\n');
 const html=`<main>
<h1 id="title">モンスターの森をたんけん</h1>
<p id="instructions">角や耳のヒントを見て、かくれている3びきを探そう。最初の回は場所1だけを動かします。</p>
<div id="board" class="search-board" aria-label="9つのかくれ場所">
${spots}
</div>
<p class="hud">見つけた数：<output id="score">0</output> / <span id="goal">1</span></p>
<p id="livesPanel" hidden>チャンス：<output id="lives">3</output></p>
<p id="message" role="status">スタートを押してね</p>
<div class="actions" id="controls"><button id="start" type="button">スタート</button><button id="open" type="button">選んだ場所をさがす</button><button id="reset" type="button">やり直す</button></div>
<section id="extra"></section>
</main>`;
 const css=commonCss+`\n.search-board { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; padding: 14px; border: 3px solid #50825b; border-radius: 18px; background: #c4e0ac; }
.spot { position: relative; height: 104px; min-width: 0; overflow: hidden; padding: 5px; background: linear-gradient(#528c51, #285633); color: white; }
.spot .face { width: 62px; height: 62px; max-width: 100%; vertical-align: middle; }
.spot[data-monster="yes"][data-open="no"]::after { content: '⌁'; position: absolute; left: 36%; top: 15%; font-size: 38px; color: #a3ca7d; }
.spot[data-open="yes"] { background: #f4f4d8; color: #244b34; }
.spot.selected { outline: 4px solid #f6be39; outline-offset: -4px; }
.spot-label { display: block; font-size: 12px; }
[hidden] { display: none !important; }
@media (max-width: 400px) { .search-board { gap: 7px; padding: 10px; } .spot { height: 88px; } }
`;
 const js=`let score = 0;
let goal = 1;
let lives = 3;
let playing = false;
let selected = 0;
let note = "スタートを押してね";
const message = document.getElementById("message");
// このforは9つの場所の表示をそろえる用意した処理。レベル3で詳しく学びます。
function prepareBoard() {
  for (let i = 0; i < 9; i = i + 1) {
    const spot = document.getElementById("spot" + i);
    spot.dataset.open = "no";
    spot.querySelector(".face").hidden = true;
    spot.querySelector(".spot-label").textContent = "さがす";
  }
}
function render() {
  document.getElementById("score").textContent = score;
  document.getElementById("goal").textContent = goal;
  document.getElementById("lives").textContent = lives;
  if (score >= goal) { playing = false; note = "見つけた！ クリア！"; }
  document.getElementById("open").disabled = !playing;
  for (let i = 0; i < 9; i = i + 1) {
    const spot = document.getElementById("spot" + i);
    spot.disabled = !playing || i !== 0;
    spot.classList.toggle("selected", i === selected);
  }
  message.textContent = note;
}
function resetGame() {
  score = 0; playing = false; selected = 0;
  note = "スタートを押してね";
  prepareBoard(); render();
}
function startGame() {
  // ここに開始の処理
}
function inspect() {
  // ここに場所1を探す処理
}
document.getElementById("start").addEventListener("click", startGame);
document.getElementById("reset").addEventListener("click", resetGame);
document.getElementById("spot0").onclick = function () { inspect(); };
document.getElementById("open").addEventListener("click", function () { inspect(); });
resetGame();
`;
 const b=lessonBuilder({level:2,prefix:'web40-search',project:'モンスター探索ゲーム',starter:{html,css,js}});
 b.add({title:'スタートを待って、かくれ場所を探す',goal:'待機と探索中を区別し、自分で書いた関数から1つの場所を開く。',
 edits:[edit('js','  // ここに開始の処理','  resetGame();\n  playing = true;\n  note = "場所1の角や耳を探そう";\n  render();','スタートを押したときだけplayingをtrueにします。'),edit('js','  // ここに場所1を探す処理','  if (!playing) return;\n  const spot = document.getElementById("spot0");\n  if (spot.dataset.open === "yes") return;\n  spot.dataset.open = "yes";\n  spot.querySelector(".face").hidden = false;\n  spot.querySelector(".spot-label").textContent = "見つけた！";\n  score = score + 1;\n  render();','場所1を開き、同じ場所で2回点を入れないようにします。')],
 terms:[['状態','待機中か探索中かをplayingで覚えます。trueとfalseを使います。'],['return','条件に合わないとき、そこで関数を終了します。'],['datasetとhidden','data-openのような目印はdatasetで扱い、hiddenで画像を隠す・見せるを切り替えます。']],
 reading:'ここからは落ちるおやつではなく、場所を選んでモンスターを発見する探索ゲームです。まず場所1だけを動かし、残りの8か所は次回に広げます。スタート前とクリア後は探せず、同じ場所を2回数えません。表示をそろえるforの部分は教材側で用意し、今回は開始と探索の短い関数を書きます。',
 experiment:{tab:'js',from:'playing = true;',to:'playing = false;',predict:'開始の値をfalseにしたら、スタートを押した後に探せるでしょうか。',result:'探索を受け付けません。待機と開始の値を区別し、trueへ戻します。'},
 debug:{tab:'js',from:'if (!playing) return;',to:'if (playing) return;',symptom:'スタートを押しても、場所1を開けなくなります。',fix:'探索中ではないときだけ止めるように、!playingへ戻します。'},
 question:'スタート前・探索中・クリア後で何が違うかな？ 場所を開く関数と、二重に数えない条件を示そう。'});
 b.add({title:'引数を使い、9つの場所を探せるようにする',goal:'場所の番号を引数で渡し、1つの探索関数を9か所から使う。',
 edits:[edit('html','角や耳のヒントを見て、かくれている3びきを探そう。最初の回は場所1だけを動かします。','角や耳のヒントを見て、9つの場所からかくれた3びきを探そう。'),edit('js','場所1の角や耳を探そう','角や耳を見て、かくれ場所を探そう'),edit('js','let goal = 1;','let goal = 3;'),edit('js','function inspect() {','function inspect(index) {'),edit('js','getElementById("spot0")','getElementById("spot" + index)'),edit('js','  spot.querySelector(".face").hidden = false;\n  spot.querySelector(".spot-label").textContent = "見つけた！";\n  score = score + 1;','  selected = index;\n  if (spot.dataset.monster === "yes") {\n    spot.querySelector(".face").hidden = false;\n    spot.querySelector(".spot-label").textContent = "見つけた！";\n    score = score + 1;\n    note = "モンスターを発見！";\n  } else {\n    spot.querySelector(".spot-label").textContent = "草だけだった";\n    note = "別の場所を探そう";\n  }'),edit('js','spot.disabled = !playing || i !== 0;','spot.disabled = !playing;'),edit('js','document.getElementById("open").addEventListener("click", function () { inspect(); });','document.getElementById("open").addEventListener("click", function () { inspect(0); });'),edit('js','document.getElementById("spot0").onclick = function () { inspect(); };','document.getElementById("board").addEventListener("click", function (event) {\n  const spot = event.target.closest("[data-spot]");\n  if (spot) inspect(Number(spot.dataset.spot));\n});','押された画像や文字から、その場所のボタンを見つけて番号を渡します。')],
 terms:[['引数','inspect(4)なら、場所の番号4を渡します。'],['data-spot','HTMLのボタンに付けた場所の番号。dataset.spotで読み、Numberで数にします。'],['closest','押された画像や文字から、条件に合う親のボタンを探します。']],
 reading:'9つの場所へ別々の関数を書く代わりに、番号だけを渡します。HTMLの場所1は番号0で、最後は番号8です。角のような小さい印がある場所が手掛かりです。画像の真ん中を押した場合も、その親のボタンをclosestで見つけます。ボタンごとのデータを調べ、見つかった場合だけ数を増やします。',
 experiment:{tab:'js',from:'function () { inspect(0); }',to:'function () { inspect(4); }',predict:'下の「選んだ場所をさがす」が、どの場所を開くようになるでしょうか。',result:'番号4、つまり中央の場所5を開きます。画面の場所番号とプログラムの番号を対応させます。'},
 debug:{tab:'js',from:'getElementById("spot" + index)',to:'getElementById("spot0")',symptom:'どこを押しても左上の場所しか開きません。',fix:'渡されたindexを名札の末尾へ付けて、別の場所を取得します。'},
 question:'1つの関数を9つの場所からどう使っているかな？ 画像を押したときも動く理由と、同じ場所を2回押した結果を説明しよう。'});
 b.add({title:'空の場所を選んだら、チャンスを減らす',goal:'はずれのときだけ残り回数を減らし、0で探索を終了する。',
 edits:[edit('html','id="livesPanel" hidden','id="livesPanel"'),edit('js','  if (score >= goal) {','  if (lives <= 0) { playing = false; note = "チャンスがなくなったよ。やり直してみよう"; }\n  else if (score >= goal) {'),edit('js','    note = "別の場所を探そう";','    lives = Math.max(0, lives - 1);\n    note = "別の場所を探そう";'),edit('js','  score = 0; playing = false; selected = 0;','  score = 0; lives = 3; playing = false; selected = 0;')],
 terms:[['チャンス','空の場所を選べる残り回数。発見したときは減らしません。'],['<=','0ちょうども含む、以下の比較。'],['Math.max','0より小さくならないよう、大きい方を選びます。']],
 reading:'得点だけを増やすゲームから、探す場所を考えるゲームへ広げます。空の場所ならチャンスを1減らし、0になったら止めます。見つけた数は消しません。開いた空の場所をもう一度押しても二重に減らさないことと、やり直すとチャンスも戻ることを確認します。',
 experiment:{tab:'js',from:'lives = 3;',to:'lives = 5;',predict:'初期値だけを5にしても、やり直した後は5になるでしょうか。',result:'開始時とやり直し時の初期化もそろえる必要があります。両方を探して比較します。'},
 debug:{tab:'js',from:'lives <= 0',to:'lives < 0',symptom:'0になっても探索を終了しません。',fix:'0ちょうどを含む<=へ戻し、残り1→0→終了後を試します。'},
 question:'発見した場合と空だった場合で、scoreとlivesはどう変わるかな？ 同じ場所の2回目、残り0、やり直しも試そう。'});
 b.add({title:'チャンスの数で、むずかしさを選ぶ',goal:'選択した難易度から残り回数を設定し、変更後は待機する。',
 edits:[edit('html','<div class="actions" id="controls">','<label>むずかしさ<select id="difficulty"><option value="easy">練習：チャンス5</option><option value="hard">挑戦：チャンス3</option></select></label>\n<div class="actions" id="controls">'),edit('js','  score = 0; lives = 3; playing = false; selected = 0;','  const mode = document.getElementById("difficulty").value;\n  lives = mode === "easy" ? 5 : 3;\n  score = 0; playing = false; selected = 0;'),edit('js','document.getElementById("start").addEventListener','document.getElementById("difficulty").addEventListener("change", resetGame);\ndocument.getElementById("start").addEventListener')],
 terms:[['value','選択欄から受け取る値。見える文章と、プログラムで読む名前を分けます。'],['===','文字列が同じかを比べます。代入の=とは違います。'],['change','選択を変えたときのイベント。開始ではなく準備を呼びます。']],
 reading:'難易度を変えたときに勝手に始まると、準備中にチャンスを失ってしまいます。変更時はやり直しの準備だけを行い、スタートを待ちます。easyなら5、hardなら3です。画面の説明、実際の表示、空の場所を選んだ後の数字をそろえます。',
 experiment:{tab:'js',from:'mode === "easy" ? 5 : 3',to:'mode === "easy" ? 6 : 2',predict:'練習と挑戦はそれぞれ何回はずれてよくなるでしょうか。',result:'練習6回、挑戦2回です。選択肢の文章もその値へ合わせます。'},
 debug:{tab:'js',from:'"change", resetGame',to:'"change", startGame',symptom:'むずかしさを変更しただけで探索中になります。',fix:'変更時はresetGameを登録し、開始はスタートボタンだけにします。'},
 question:'設定変更と開始で、playingはどう違うかな？ 練習と挑戦で、同じ空の場所を選んだ結果を比べよう。'});
 b.add({title:'矢印キーで、さがす場所を選ぶ',goal:'行と列を動かし、選択枠とEnterキーで探索する。',
 edits:[edit('js','let selected = 0;','let selected = 0;\nlet row = 0;\nlet column = 0;'),edit('js','  score = 0; playing = false; selected = 0;','  score = 0; playing = false; selected = 0; row = 0; column = 0;'),edit('js','function () { inspect(0); }','function () { inspect(selected); }'),edit('js','function inspect(index) {','function move(dx, dy) {\n  if (!playing) return;\n  column = Math.max(0, Math.min(2, column + dx));\n  row = Math.max(0, Math.min(2, row + dy));\n  selected = row * 3 + column;\n  render();\n}\ndocument.addEventListener("keydown", function (event) {\n  if (event.target.matches("input, select, textarea")) return;\n  if (event.key.startsWith("Arrow") || event.key === "Enter") event.preventDefault();\n  if (event.key === "ArrowLeft") move(-1, 0);\n  if (event.key === "ArrowRight") move(1, 0);\n  if (event.key === "ArrowUp") move(0, -1);\n  if (event.key === "ArrowDown") move(0, 1);\n  if (event.key === "Enter") inspect(selected);\n});\nfunction inspect(index) {'),edit('js','  selected = index;','  selected = index;\n  row = Math.floor(index / 3); column = index % 3;')],
 terms:[['行と列','たての番号rowと、横の番号columnを0〜2で持ちます。'],['row * 3 + column','3列の並びで、行と列から場所の番号0〜8を計算します。'],['選択枠','今調べる場所を示す黄色い枠。キーで動かし、Enterで開きます。']],
 reading:'このゲームのキー操作は、落ちるものを取る動きではなく、探す場所を選ぶ操作です。左右は列、上下は行を1ずつ変えます。場所を直接押した場合も行と列をそろえ、その場所からキー操作を続けられるようにします。入力欄では矢印を横取りしません。',
 experiment:{tab:'js',from:'move(1, 0);',to:'move(0, 1);',predict:'右キーの登録だけを変えると、枠はどちらへ動くでしょうか。',result:'下へ動きます。キー名と、渡す横・縦の移動量を対応させます。'},
 debug:{tab:'js',from:'selected = row * 3 + column;',to:'selected = row + column;',symptom:'下へ動かしても、正しい段の場所が選ばれません。',fix:'1行に3か所あるので、rowに3を掛けてからcolumnを足します。'},
 question:'中央の場所5は、行と列ではいくつかな？ 端で止まること、押した場所からキー操作を続けられることを試そう。'});
 b.add({title:'スマホの矢印でも、さがす場所を選ぶ',goal:'指で押す矢印とキーボードから同じ関数を使う。',
 edits:[edit('html','<section id="extra">','<div class="actions"><button id="left" type="button">← 左</button><button id="up" type="button">↑ 上</button><button id="down" type="button">↓ 下</button><button id="right" type="button">右 →</button></div>\n<section id="extra">'),edit('js','document.addEventListener("keydown"','document.getElementById("left").addEventListener("click", function () { move(-1, 0); });\ndocument.getElementById("right").addEventListener("click", function () { move(1, 0); });\ndocument.getElementById("up").addEventListener("click", function () { move(0, -1); });\ndocument.getElementById("down").addEventListener("click", function () { move(0, 1); });\ndocument.addEventListener("keydown"')],
 terms:[['共通の関数','キーでも画面ボタンでもmoveを使うと、範囲のルールをそろえられます。'],['タッチ','画面のボタンを指で押す操作。clickイベントは指でも働きます。'],['操作の説明','指で直接場所を押す方法と、枠を動かして探す方法を両方伝えます。']],
 reading:'スマホには矢印キーがないため、画面にも同じ操作を用意します。1回押すと1か所動く仕様です。直接かくれ場所を押しても探せます。どちらの方法でも、空の場所・発見・二度目の操作が同じルールになるかを比べます。',
 experiment:{tab:'js',from:'function () { move(1, 0); }',to:'function () { move(-1, 0); }',predict:'画面の右だけを変えたら、右キーと同じ操作になるでしょうか。',result:'画面の右ボタンだけ左へ動きます。入力ごとの登録と共通関数を区別します。'},
 debug:{tab:'js',from:'getElementById("left").addEventListener',to:'getElementById("right").addEventListener',symptom:'右に左右の処理が付き、左のボタンが働きません。',fix:'左の登録先をleftへ戻します。'},
 question:'直接押す・画面の矢印・キーボードで、同じ場所を探せたかな？ 同じルールを使っている関数を示そう。'});
 b.add({title:'名前の入力を確かめ、画面を読みやすくする',goal:'ニックネームを検証し、ボタンの余白と大きさを調整する。',
 edits:[edit('html','<label>むずかしさ','<label>ニックネーム（1〜12文字）<input id="name" value="たんけんたい" maxlength="12"></label>\n<label>むずかしさ'),edit('js','function startGame() {','function startGame() {\n  const name = document.getElementById("name").value.trim();\n  if (name.length < 1 || name.length > 12) {\n    message.textContent = "1〜12文字で入力してね";\n    return;\n  }\n  document.getElementById("title").textContent = name + "のモンスターさがし";'),edit('css','gap: 10px; padding: 14px;','gap: 12px; padding: 14px;')],
 terms:[['trimとlength','前後の空白を取り、文字列の長さを確認します。'],['||','どちらかに当てはまる「または」。'],['検証','条件に合わない入力は、開始前に理由を伝えて止めます。']],
 reading:'本名ではなくニックネームを使います。入力欄の制限だけでなく、プログラムでも空白だけ・上限超えを確かめます。入力文字はtextContentで表示し、HTMLとして実行しません。狭い画面で9つの場所と矢印が押せるか、余白も調整します。',
 experiment:{tab:'js',from:'name.length > 12',to:'name.length > 6',predict:'6文字と7文字では、開始できるかどう違うでしょうか。',result:'6文字まで受け付けます。入力欄の説明とmaxlengthも6へそろえます。'},
 debug:{tab:'js',from:'.value.trim()',to:'.value',symptom:'空白だけの名前で開始できます。',fix:'trimで空白を取ってから検証します。'},
 question:'空文字・空白だけ・上限ちょうど・上限超えをどう試したかな？ ボタンと場所の押しやすさも報告しよう。',carryFrom:'web40-search-06'});
 b.add({title:'かくれ場所を変え、次のステージへ進む',goal:'得点とチャンスを戻し、ステージを増やして配置を変える。',
 edits:[edit('html','<div class="actions" id="controls">','<p>ステージ：<output id="round">1</output></p>\n<div class="actions" id="controls"><button id="nextRound" type="button">次のステージ</button>'),edit('js','let selected = 0;','let selected = 0;\nlet round = 1;'),edit('js','    spot.dataset.open = "no";','    spot.dataset.open = "no";\n    spot.dataset.monster = i % 3 === (round - 1) % 3 ? "yes" : "no";'),edit('js','function startGame() {','function startGame() {\n  round = 1;\n  document.getElementById("round").textContent = round;'),edit('js','function move(dx, dy) {','function nextRound() {\n  if (score < goal || lives <= 0) return;\n  round = round + 1;\n  resetGame();\n  playing = true;\n  note = "かくれ場所が変わったよ";\n  document.getElementById("round").textContent = round;\n  render();\n}\ndocument.getElementById("nextRound").addEventListener("click", nextRound);\nfunction move(dx, dy) {')],
 terms:[['初期化','得点・チャンス・開いた場所を、新しい探索の前の状態へ戻します。'],['引き継ぎ','ステージ番号だけは増やして残します。'],['%（余り）','列を0・1・2の順に選ぶために、3で割った余りを使います。']],
 reading:'次へ進むと、かくれ場所の列が変わります。新しいステージは発見数0、閉じた場所から始めます。勝手に進まず、クリア後に次のステージを押したときだけ開始します。スタートはステージ1から、やり直しは今のステージを準備する操作として区別します。',
 experiment:{tab:'js',from:'(round - 1) % 3',to:'round % 3',predict:'最初のステージで、かくれる列はどちらへずれるでしょうか。',result:'1列ずれます。角や耳のヒントと、実際に開いた結果を見比べます。'},
 debug:{tab:'js',from:'  resetGame();\n  playing = true;\n  note = "かくれ場所が変わったよ";',to:'  playing = true;\n  note = "かくれ場所が変わったよ";',symptom:'前の得点と開いた場所が残り、次の探索になりません。',fix:'次のステージの前にresetGameで準備します。'},
 question:'次のステージ・スタート・やり直しで、残す値と戻す値は何かな？ 配置変更、クリア前、クリア後を試そう。',carryFrom:'web40-search-07'});
 return b.lessons;
}
