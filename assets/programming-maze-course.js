import {lessonBuilder,edit} from './programming-course-builder.js?v=f9b9e13c6146';
export function makeMazeCourse(commonCss){
 const cells=Array.from({length:25},(_,i)=>`<span class="space-cell" data-cell="${i}"><span class="face sprite" hidden></span></span>`).join('\n');
 const html=`<main><h1 id="title">宇宙ねこ迷路</h1><p id="instructions">宇宙ねこを上下左右へ動かそう。星を3こ集めて、右下のロケットを目指します。</p>
<div id="maze" class="space-board" aria-label="宇宙ねこの迷路、5行5列">${cells}</div>
<p class="hud">星：<output id="score">0</output> / <span id="goal">3</span><span id="timePanel" hidden> ／ のこり<output id="time">30</output>秒</span></p>
<p id="message" role="status">スタートを押してね</p><div class="actions"><button id="start" type="button">スタート</button><button id="reset" type="button">やり直す</button></div>
<nav class="actions" aria-label="宇宙ねこを動かす"><button id="up" type="button">↑ 上</button><button id="down" type="button">↓ 下</button><button id="left" type="button">← 左</button><button id="right" type="button">右 →</button></nav><section id="extra"></section></main>`;
 const css=commonCss+`\n[hidden]{display:none!important}body{background:#f0edfc}.space-board{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;padding:12px;border-radius:18px;border:3px solid #9c8fce;background:radial-gradient(ellipse at top,#404889,#151c47)}.space-cell{position:relative;display:flex;align-items:center;justify-content:center;aspect-ratio:1;min-width:0;border:1px solid #aaa6da66;background:#899ad13d;border-radius:8px}.space-cell.wall{background:linear-gradient(130deg,#b7b7e4,#7473a7);border:2px solid #e3e2ff;box-shadow:inset 0 0 0 3px #595e91}.space-cell .face{width:85%;height:auto;aspect-ratio:1}.space-cell.alien{box-shadow:inset 0 0 0 3px #e8c76b}.space-cell.current{outline:3px solid #86d9ec;outline-offset:-3px}@media(max-width:400px){.space-board{gap:3px;padding:7px}.space-cell{border-radius:5px}}
`;
 const js=`const walls = [2, 5, 7, 9, 16, 18];
const starTiles = [1, 12, 20];
const collected = [];
let x = 0, y = 0;
let score = 0;
const goal = 3;
let playing = false;
let paused = false;
let note = "スタートを押してね";
// マスを描くforは、レベル3で学んだ形を用意しています。
function render() {
  for (let i = 0; i < 25; i = i + 1) {
    const cell = document.querySelector('[data-cell="' + i + '"]');
    cell.classList.toggle("wall", walls.includes(i));
    cell.classList.toggle("current", i === y * 5 + x);
    const face = cell.querySelector(".face"); face.hidden = true;
    if (i === y * 5 + x) { face.hidden = false; face.style.backgroundPosition = "100% 100%"; }
    else if (i === 24) { face.hidden = false; face.style.backgroundPosition = "66.6667% 100%"; }
    else if (starTiles.includes(i) && !collected.includes(i)) { face.hidden = false; face.style.backgroundPosition = "0% 100%"; }
  }
  document.getElementById("score").textContent = score;
  document.getElementById("goal").textContent = goal;
  document.getElementById("message").textContent = note;
}
function prepareGame() {
  x = 0; y = 0; score = 0; collected.splice(0); playing = false; paused = false;
  note = "スタートを押してね"; render();
}
function startGame() { prepareGame(); playing = true; note = "ロケットを目指そう"; render(); }
function move(dx, dy) {
  if (!playing || paused) return;
  // ここに座標を変える処理
  note = "移動したよ";
  // ここに星とロケットの処理
  render();
}
document.getElementById("up").onclick = function () { move(0, -1); };
document.getElementById("down").onclick = function () { move(0, 1); };
document.getElementById("left").onclick = function () { move(-1, 0); };
document.getElementById("right").onclick = function () { move(1, 0); };
document.getElementById("start").onclick = startGame;
document.getElementById("reset").onclick = prepareGame;
prepareGame();
`;
 const b=lessonBuilder({level:4,prefix:'web40-maze',project:'宇宙ねこ迷路',starter:{html,css,js}});
 const coords='  x = Math.max(0, Math.min(4, x + dx));\n  y = Math.max(0, Math.min(4, y + dy));';
 b.add({title:'座標で、宇宙ねこを1マスずつ動かす',goal:'横xと縦yを使い、上下左右へ1マスずつ移動する。',edits:[edit('js','  // ここに座標を変える処理',coords)],terms:[['座標','場所を示す数。左上はx=0、y=0です。'],['変化量','dxとdyは今回動かす分。右はdx=1、上はdy=-1。'],['範囲','各方向は0〜4。Math.minとMath.maxで画面の外へ出ないようにします。']],reading:'今度は宇宙ねこを迷路の中で動かします。5×5のマスで、右へ進むとx、下へ進むとyが増えます。ここでは移動を作ります。壁で止まる処理は第3回、星を集める処理は第4回に追加するため、今の段階では壁を通り抜けます。まだない機能と、今日作る動きを区別しましょう。',experiment:{tab:'js',from:'x + dx','to':'x + dx * 2',predict:'横の変化量を2倍にすると、右を1回押して何マス動くかな？',result:'2マス動き、途中を飛ばします。1マスずつ動く式へ戻します。'},debug:{tab:'js',from:'y + dy',to:'y + dx',symptom:'右ボタンで縦の場所も変わり、上下では縦が動きません。',fix:'縦yには、縦の変化dyを足します。'},question:'右・上のボタンへ渡すdxとdyは何かな？ 左上と右下で画面外へ出ないことを試そう。'});
 const keyboard=`document.addEventListener("keydown", function (event) {\n  if (event.target.matches("input, select, textarea")) return;\n  const keys = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };\n  const delta = keys[event.key];\n  if (delta) { event.preventDefault(); move(delta[0], delta[1]); }\n});\nprepareGame();`;
 b.add({title:'キーと画面ボタンを、同じ移動につなぐ',goal:'キーのイベントから方向を取り出し、同じmove関数を呼ぶ。',edits:[edit('js','\nprepareGame();','\n'+keyboard)],terms:[['keydown','キーボードのキーが押されたときのイベント。'],['操作と処理','押す道具が違っても、移動の計算は同じmove関数にまとめます。'],['preventDefault','矢印でゲームを操作するとき、ページのスクロールを止めます。']],reading:'画面のボタンはスマホでも使えます。PCでは矢印キーもつなぎます。キーの名前から[横,縦]を取り出し、画面のボタンと同じ関数を呼びます。入力欄で矢印を使う場合は、ゲームへ操作を渡しません。ボタンを押す方法・TabとEnter・キーを使う方法の3つを比べます。',experiment:{tab:'js',from:'ArrowUp: [0, -1]',to:'ArrowUp: [0, 1]',predict:'上キーの縦の値を+1にすると、どちらへ進むかな？',result:'下へ進みます。キーの名前と方向が合うように戻します。'},debug:{tab:'js',from:'move(delta[0], delta[1]);',to:'move(delta[1], delta[0]);',symptom:'横と縦を入れ替え、押した向きと違う方向へ動きます。',fix:'配列の最初をdx、次をdyとして渡します。'},question:'キーと画面ボタンはどの関数を共有しているかな？ 入力方法を変えても同じ1マス動くことを示そう。'});
 const blocked=`  const nextX = Math.max(0, Math.min(4, x + dx));\n  const nextY = Math.max(0, Math.min(4, y + dy));\n  const nextIndex = nextY * 5 + nextX;\n  if (walls.includes(nextIndex)) { note = "ここは壁！ 別の道を探そう"; render(); return; }\n  x = nextX; y = nextY;`;
 b.add({title:'進む先を調べ、壁なら止まる',goal:'移動前に進む先のマスを調べ、壁の中へ入れないようにする。',edits:[edit('js',coords,blocked)],terms:[['進む先','今の場所を変える前に、nextX・nextYへ候補を入れます。'],['マスの番号','行y×5＋列xで、0〜24の番号へ変換します。'],['壁の判定','wallsに進む先が含まれていたら、returnで移動を止めます。']],reading:'壁で止まるには、先にxとyを書き換えてはいけません。次の場所を別の変数で計算し、壁かどうか調べてから本当の位置へ入れます。壁の番号はwallsへまとめています。右を2回押すと2番の壁で止まり、下は5番の壁で止まります。遠回りできる道を探しましょう。',experiment:{tab:'js',from:'[2, 5, 7, 9, 16, 18]',to:'[5, 7, 9, 16, 18]',predict:'2番を壁の配列から外すと、上の行のどこが通れるかな？',result:'上の行の3マス目を通れます。壁の見た目も同じ配列から決まります。'},debug:{tab:'js',from:'walls.includes(nextIndex)',to:'walls.includes(y * 5 + x)',symptom:'今いる場所を調べるため、進む先の壁を通り抜けます。',fix:'移動前に、候補のnextIndexが壁か調べます。'},question:'壁にぶつかる前後でxとyはどうなるかな？ 配列と進む先の番号を示して説明しよう。'});
 const collect=`  const index = y * 5 + x;\n  if (starTiles.includes(index) && !collected.includes(index)) {\n    collected.push(index); score = collected.length; note = "星を見つけた！";\n  }\n  // ここにロケットの条件`;
 b.add({title:'迷路の星を集め、同じ星を2回数えない',goal:'星の位置と集めた位置を分けて記録し、得点を表示する。',edits:[edit('js','  // ここに星とロケットの処理',collect)],terms:[['配置と記録','starTilesは星を置く場所、collectedはすでに集めた場所。'],['二重加点を防ぐ','戻っても同じ星を数えないよう、まだ記録していないか調べます。'],['状態と表示','記録へ番号を追加してから、その個数を得点へ出します。']],reading:'星は1・12・20番のマスにあります。壁を避けて集めましょう。集めた番号を残しておけば、星を隠し、戻ったときの重複も防げます。レベル3で学んだ配列の使い方を、今度は移動するゲームへ組み合わせます。この回ではロケットでの終了はまだありません。',experiment:{tab:'js',from:'[1, 12, 20]',to:'[3, 12, 20]',predict:'星を1番から3番へ移すと、集めるための道はどう変わるかな？',result:'上の右側へ遠回りして集めます。壁やゴールの中へ星を置かないようにします。'},debug:{tab:'js',from:' && !collected.includes(index)',to:'',symptom:'同じ星の場所へ戻るたびに、得点が増えます。',fix:'まだ集めていない星だけを記録します。'},question:'星の場所と集めた場所は、どの配列に入るかな？ 1つ取ってから往復し、数字が増えないことを確かめよう。'});
 const finish=`  if (index === 24) {\n    if (score >= goal) { playing = false; note = "ロケットへ到着！ クリア！"; }\n    else { note = "星をあと" + (goal - score) + "こ集めよう"; }\n  }`;
 b.add({title:'星をそろえてロケットへ着いたらクリア',goal:'必要な星とロケットの場所を組み合わせ、終了後の操作を止める。',edits:[edit('js','  // ここにロケットの条件',finish)],terms:[['複数の条件','ゴールの場所にいることと、星が足りることの両方を調べます。'],['終了','playingをfalseへ変えると、moveは先頭で止まります。'],['境目','必要数の1つ前・ちょうど・終了後を試すと、条件の間違いを見つけやすくなります。']],reading:'ロケットへ早く着いても、星が足りなければクリアしません。足りない数を伝えて、また探せるようにします。全部そろえて到着したら、移動の受付を止めます。「やり直す」は最初の位置と0点へ戻しますが、スタートを押すまでは動きません。',experiment:{tab:'js',from:'const goal = 3;',to:'const goal = 2;',predict:'2つ集めて着いたとき、クリアする条件はどう変わるかな？',result:'2つでクリアします。遊び方の説明の数も2へそろえます。'},debug:{tab:'js',from:'score >= goal',to:'score > goal',symptom:'必要数ちょうどでロケットへ着いてもクリアしません。',fix:'以上を表す>=へ戻します。'},question:'星が足りない到着・必要数ちょうどの到着・クリア後の移動を試し、条件と結果を説明しよう。'});
 const tick=`function tick() {\n  if (!playing || paused) return;\n  time = time - 1;\n  if (time <= 0) { playing = false; note = "時間切れ！ やり直してみよう"; }\n  render();\n}\nsetInterval(tick, 1000);\nprepareGame();`;
 b.add({title:'タイマーで、残り時間を数える',goal:'開始前・終了後を区別し、1秒ずつ時間を減らす。',edits:[edit('html','id="timePanel" hidden','id="timePanel"'),edit('js','let score = 0;','let score = 0;\nlet time = 30;'),edit('js','function prepareGame() {','function prepareGame() {\n  time = 30;'),edit('js','function render() {','function render() {\n  document.getElementById("time").textContent = time;'),edit('js','\nprepareGame();','\n'+tick)],terms:[['setInterval','指定した間隔で関数を呼びます。1000ミリ秒は1秒。'],['経過する時間','開始前や終了後は減らさず、プレイ中だけ値を変えます。'],['リセット','もう一度始めるとき、時間も最初の値へ戻します。']],reading:'30秒の制限を付けます。タイマー自体はページを開いている間繰り返し呼ばれますが、playingがfalseなら中の処理をしません。まず十分ゆっくり遊び、30秒で難しすぎれば値を増やして比べます。時間切れ後は動けず、やり直すと30秒・0点から準備します。',experiment:{tab:'js',from:'  time = 30;',to:'  time = 45;',predict:'準備する時間を45へ変えると、やり直した後は何秒かな？',result:'45秒から始まります。最初の宣言と遊び方の説明も選んだ時間へそろえます。'},debug:{tab:'js',from:'  if (!playing || paused) return;\n  time = time - 1;',to:'  time = time - 1;',symptom:'スタート前や終了後も、残り時間が減ります。',fix:'tickの先頭で、プレイ中でなければ戻ります。'},question:'開始前・プレイ中・クリア後・時間切れで時間と移動はどうなるかな？ やり直した値も示そう。'});
 const pause=`function togglePause() {\n  if (!playing) return;\n  paused = !paused;\n  note = paused ? "ひと休み中" : "つづきを遊ぼう"; render();\n}\ndocument.getElementById("pause").onclick = togglePause;\ndocument.addEventListener("visibilitychange", function () {\n  if (document.hidden && playing && !paused) togglePause();\n});\nprepareGame();`;
 b.add({title:'休憩して、同じ場所から再開する',goal:'時間と移動を止め、得点・位置を残したまま再開する。',edits:[edit('html','<button id="reset"','<button id="pause" type="button">ひと休み・再開</button><button id="reset"'),edit('js','\nprepareGame();','\n'+pause)],terms:[['paused','休憩中かどうかを覚える値。'],['切り替え','!pausedでtrueとfalseを反対にします。'],['休憩とやり直し','休憩は位置を残し、やり直しは最初へ戻す操作です。']],reading:'時間を使うゲームでは、説明を読んでいる間も減ると困ります。休憩中は移動と時間を止めます。もう一度押すと同じ場所と得点から続けます。別のタブへ移ったときは自動で休憩し、戻っても勝手に再開しません。続けるときに再開ボタンを押します。',experiment:{tab:'js',from:'paused = !paused;',to:'paused = true;',predict:'いつもtrueへ入れると、もう一度押して再開できるかな？',result:'休憩したままです。反対の値へ切り替える式へ戻します。'},debug:{tab:'js',from:'if (!playing || paused) return;\n  time =',to:'if (!playing) return;\n  time =',symptom:'休憩中も時間だけが減ります。',fix:'移動だけでなくtickもpausedを確かめます。'},question:'休憩の前後で、残す値と止める処理は何かな？ タブを移った後も試し、再開ボタンで続けよう。',carryFrom:'web40-maze-06'});
 const animation=`let last = 0, enemyClock = 0;\nfunction checkAlien() {\n  if (y === 2 && x === enemyX) {\n    x = 0; y = 0; note = "宇宙人に会った！ 星は残してスタートへ";\n  }\n}\nfunction animate(now) {\n  const delta = Math.min((now - last) / 1000, 0.1); last = now;\n  if (playing && !paused) {\n    enemyClock = enemyClock + delta;\n    if (enemyClock >= 1) {\n      enemyClock = 0; enemyX = (enemyX + 1) % 5; checkAlien(); render();\n    }\n  }\n  requestAnimationFrame(animate);\n}\nrequestAnimationFrame(animate);\nprepareGame();`;
 b.add({title:'動く宇宙人を追加し、迷路を完成する',goal:'時間差で宇宙人を動かし、出会ったときの処理を組み合わせる。',edits:[edit('js','let paused = false;','let paused = false;\nlet enemyX = 0;'),edit('js','function prepareGame() {','function prepareGame() {\n  enemyX = 0;'),edit('js','    if (i === y * 5 + x)', '    cell.classList.toggle("alien", i === 10 + enemyX);\n    if (i === y * 5 + x)'),edit('js','  }\n  document.getElementById("score")','    if (i === 10 + enemyX && i !== y * 5 + x) { face.hidden = false; face.style.backgroundPosition = "100% 33.3333%"; }\n  }\n  document.getElementById("score")'),edit('js','  render();\n}\ndocument.getElementById("up")','  checkAlien();\n  render();\n}\ndocument.getElementById("up")'),edit('js','\nprepareGame();','\n'+animation)],terms:[['requestAnimationFrame','次の描画に合わせて関数を呼び、動きを更新します。'],['時間差','前回と今回の時刻の差を秒へ直し、更新回数に頼らず進めます。'],['当たり判定','宇宙人とねこが同じx・yか調べ、出会ったときだけ位置を戻します。']],reading:'宇宙人は中央の行を1秒に1マス進みます。出会うとねこだけスタートへ戻り、集めた星は残ります。移動する側と宇宙人が進む側の両方から判定します。休憩中と終了後は宇宙人も止めます。道を覚えるだけでなく、通るタイミングを考える迷路として遊べるかテストしましょう。',experiment:{tab:'js',from:'enemyClock >= 1',to:'enemyClock >= 0.5',predict:'0.5秒ごとに進めると、宇宙人の速さはどう変わるかな？',result:'2倍の速さになります。遊ぶ人が考える時間があるか比べます。'},debug:{tab:'js',from:'y === 2 && x === enemyX',to:'x === enemyX',symptom:'別の行にいても、横位置だけ同じだとスタートへ戻されます。',fix:'同じ行yと同じ列xの両方を調べます。'},question:'壁・星・時間・休憩・宇宙人・クリアをまとめて試そう。ぶつかっても星が残ること、休憩と終了で動きが止まることを確かめ、保存して発表しよう。',carryFrom:'web40-maze-07'});
 return b.lessons;
}
