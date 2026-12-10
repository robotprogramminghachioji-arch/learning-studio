import {lessonBuilder,edit} from './programming-course-builder.js?v=f9b9e13c6146';
export function makeRescueCourse(commonCss){
 const tiles=Array.from({length:15},(_,i)=>`<button type="button" class="river-tile" data-tile="${i}" aria-label="足場${i+1}"><span class="face sprite" hidden></span><span class="tile-number">${i+1}</span></button>`).join('\n');
 const html=`<main><h1 id="title">恐竜たまごレスキュー</h1>
<p id="instructions">石の足場をたどって、右下のたまごへ。星を3こ集めて助けよう。水には入れません。</p>
<div class="rescue-scene"><div id="river" class="river-board" aria-label="川の足場、3行5列">${tiles}</div></div>
<p class="hud">集めた星：<output id="score">0</output> / <span id="goal">3</span></p><p id="message" role="status">スタートを押してね</p>
<div class="actions"><button id="start" type="button">スタート</button><button id="reset" type="button">やり直す</button></div><section id="extra"></section></main>`;
 const css=commonCss+`\n[hidden]{display:none!important}.rescue-scene{border-radius:20px;padding:16px;background:linear-gradient(#9cc78066,#b6dd6466),url('assets/picture-games/forest.png') center/cover}.river-board{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px;padding:10px;border-radius:15px;background:#52aab8dd}.river-tile{min-width:0;position:relative;height:95px;padding:3px;background:#358caa;border:2px solid #c0eced;color:white}.river-tile[data-kind=stone]{background:#b8be9c;border-color:#737e69;box-shadow:0 5px 0 #5d8070}.river-tile .face{width:62px;height:62px;max-width:100%;vertical-align:middle}.tile-number{display:block;font-size:11px}.river-tile.current{outline:4px solid #efc135;outline-offset:-4px}.river-tile.hint{box-shadow:0 0 0 4px #f1be28}@media(max-width:400px){.rescue-scene{padding:7px}.river-board{gap:3px;padding:5px}.river-tile{height:70px}.river-tile .face{width:42px;height:42px}}
`;
 const js=`const path = [0, 1, 2];
const stars = [2, 12, 13];
let position = 0;
let score = 0;
let playing = false;
const collected = [];
let note = "スタートを押してね";
// この表示用forは教材側で用意した処理。第3回でボタンを作るforを書きます。
function render() {
  for (let i = 0; i < 15; i = i + 1) {
    const tile = document.querySelector('[data-tile="' + i + '"]');
    tile.dataset.kind = path.includes(i) ? "stone" : "water";
    tile.classList.toggle("current", i === position);
    tile.disabled = !playing;
    const face = tile.querySelector(".face");
    face.hidden = true;
    if (i === position) { face.hidden = false; face.style.backgroundPosition = "66.6667% 0%"; }
    else if (i === 14) { face.hidden = false; face.style.backgroundPosition = "33.3333% 100%"; }
    else if (stars.includes(i) && !collected.includes(i)) { face.hidden = false; face.style.backgroundPosition = "0% 100%"; }
  }
  document.getElementById("score").textContent = score;
  document.getElementById("goal").textContent = 3;
  document.getElementById("message").textContent = note;
}
function resetGame() {
  position = 0; score = 0; playing = false; collected.splice(0);
  note = "スタートを押してね"; render();
}
function startGame() { resetGame(); playing = true; note = "となり合う石の足場を押そう"; render(); }
function tryStep(index) {
  if (!playing) return;
  const dx = Math.abs(index % 5 - position % 5);
  const dy = Math.abs(Math.floor(index / 5) - Math.floor(position / 5));
  if (dx + dy !== 1) { note = "上下左右のとなりへ、1歩ずつ進もう"; render(); return; }
  if (!path.includes(index)) { note = "ここは水！ 石の足場を探そう"; render(); return; }
  position = index;
  note = "石の足場を進んだよ";
  // ここに星を集める処理
  render();
}
document.getElementById("river").addEventListener("click", function (event) {
  const tile = event.target.closest("[data-tile]");
  if (tile) tryStep(Number(tile.dataset.tile));
});
document.getElementById("start").addEventListener("click", startGame);
document.getElementById("reset").addEventListener("click", resetGame);
resetGame();
`;
 const b=lessonBuilder({level:3,prefix:'web40-rescue',project:'恐竜たまごレスキュー',starter:{html,css,js}});
 b.add({title:'配列で、たまごへ続く足場を作る',goal:'配列へ安全な足場の番号を並べ、たまごへ続く道を作る。',edits:[edit('js','const path = [0, 1, 2];','const path = [0, 1, 2, 7, 12, 13, 14];','pathに石の足場にする番号を並べます。画面の番号は1から、コードの番号は0からです。')],terms:[['配列','複数の値を順番に入れる箱。[]の中を,で区切ります。'],['添字','配列の場所を示す番号。最初は0です。path[0]は最初の足場。'],['includes','配列に指定した値が入っているか、trueかfalseで調べます。']],reading:'恐竜を石の上で1歩ずつ動かし、川の向こうのたまごを助けるゲームです。足場の番号は、上の行が0〜4、中央が5〜9、下が10〜14。画面の小さい番号は人が読む1〜15です。pathに入っている番号が石、それ以外は水です。今は道を作る回で、星を集める機能は第4回に書きます。',experiment:{tab:'js',from:'0, 1, 2, 7, 12, 13, 14',to:'0, 1, 2, 7, 12, 14',predict:'13を外すと、下の行の道はどう変わるかな？',result:'14へ続く石が1つ水になり、道がつながらなくなります。13を戻して試します。'},debug:{tab:'js',from:'path.includes(index)',to:'path.includes(position)',symptom:'進む先が水でも、今いる場所が石なら進めてしまいます。',fix:'これから進む先のindexを調べます。'},question:'石にする番号はどの配列に書いたかな？ 道がつながる順に、画面とコードの番号を説明しよう。'});
 b.add({title:'オブジェクトで、たまごの名前と目標をまとめる',goal:'名前と目標をオブジェクトにまとめ、画面へ表示する。',edits:[edit('js','const stars = [2, 12, 13];','const stars = [2, 12, 13];\nconst mission = { name: "みずいろたまご", goal: 3 };'),edit('js','textContent = 3;','textContent = mission.goal;'),edit('js','function render() {','function render() {\n  document.getElementById("title").textContent = mission.name + "レスキュー";')],terms:[['オブジェクト','関係する情報を{名前: 値}の形でまとめるもの。'],['プロパティ','nameやgoalのような情報の名前。mission.goalで目標を取り出します。'],['データと表示','データを1か所変えたら、関係する画面の表示も変えるようにします。']],reading:'たまごの名前と必要な星の数をmissionへまとめます。文字列は引用符で囲み、数字は数値のまま書きます。表示する文字を変えるときはname、目標の数はgoalです。画像は用意した本物の教材素材を使い、名前を変えても絵が自動で別の絵になるわけではありません。',experiment:{tab:'js',from:'name: "みずいろたまご"',to:'name: "きょうりゅうのたからもの"',predict:'nameだけを変えると、どの文字が変わるかな？',result:'見出しが変わります。たまごの画像や星の数は変わりません。'},debug:{tab:'js',from:'textContent = mission.goal;',to:'textContent = mission.name;',symptom:'必要な星の数の場所に、たまごの名前が出ます。',fix:'数を取り出すgoalへ戻します。'},question:'missionのnameとgoalは何を表すかな？ まとめたデータと画面の場所を示そう。'});
 const makeBoard=`function makeBoard() {\n  const river = document.getElementById("river");\n  river.textContent = "";\n  for (let i = 0; i < 15; i = i + 1) {\n    const tile = document.createElement("button");\n    tile.type = "button"; tile.className = "river-tile";\n    tile.dataset.tile = i; tile.setAttribute("aria-label", "足場" + (i + 1));\n    tile.innerHTML = '<span class="face sprite" hidden></span><span class="tile-number">' + (i + 1) + '</span>';\n    river.append(tile);\n  }\n}\nmakeBoard();\nresetGame();`;
 b.add({title:'forで、15この足場ボタンを作る',goal:'繰り返しとcreateElementで、番号を付けたボタンを並べる。',edits:[edit('html',tiles,'','riverの中の15このbuttonだけを削除します。外側のdiv id="river"は残し、次のJavaScriptでボタンを作ります。'),edit('js','\nresetGame();','\n'+makeBoard,'末尾のresetGameの前に、画面を組み立てる関数を作って呼びます。')],terms:[['for','開始する値・続ける条件・毎回の増やし方を書いて繰り返します。'],['createElement','新しいHTML要素をプログラムで作ります。'],['append','作った要素を、指定した要素の中へ追加します。']],reading:'同じ形のボタンをHTMLへ15回書く代わりに、forで作ります。iは0から14まで動きます。i<15なので15そのものは入りません。data-tileにはコード用の0〜14、表示と読み上げ用にはi+1を使います。用意された部品のHTMLは固定文字と数字だけを組み合わせ、入力した名前をinnerHTMLへ入れません。',experiment:{tab:'js',from:'i < 15;',to:'i < 14;',predict:'14までにすると、最後の足場は作られるかな？',result:'0〜13の14こになり、表示をそろえる処理で最後の要素が見つからなくなります。15へ戻します。'},debug:{tab:'js',from:'river.append(tile);',to:'// river.append(tile);',symptom:'ボタンを作っても、川の中へ追加しないので見えません。',fix:'appendでriverの中へ追加します。'},question:'forは何回動くかな？ iとi+1を、コードの番号と画面の番号で使い分けた理由を説明しよう。'});
 const collect=`  if (stars.includes(position) && !collected.includes(position)) {\n    collected.push(position); score = collected.length;\n    note = "星を見つけた！";\n  }\n  if (position === 14) {\n    if (score >= mission.goal) { playing = false; note = "たまごをレスキュー！ クリア！"; }\n    else { note = "星をあと" + (mission.goal - score) + "こ集めよう"; }\n  }`;
 b.add({title:'集めた星を配列で覚え、たまごを助ける',goal:'集めた番号を記録し、同じ星の二重加点を防いでクリアを判定する。',edits:[edit('js','  // ここに星を集める処理',collect)],terms:[['push','配列の最後へ値を追加します。'],['length','配列の中の値の個数。集めた星の数を数えます。'],['&&と!','両方の条件を満たす、そして「まだ入っていない」を組み合わせます。']],reading:'星のある足場へ着いたら、その番号をcollectedへ追加します。今いる場所が星の場所で、まだ記録していないときだけ増やします。同じ足場へ戻っても増えません。たまごの場所に着いても、星が足りないときは続けられます。十分に集めてからもう一度たまごへ着くと終了します。',experiment:{tab:'js',from:'goal: 3',to:'goal: 2',predict:'2こ集めたときと3こ集めたときで、たまごを助けられる条件はどう変わるかな？',result:'2こで助けられます。遊び方の必要数も2へそろえます。'},debug:{tab:'js',from:' && !collected.includes(position)',to:'',symptom:'同じ星の足場を往復して得点を増やせます。',fix:'まだ集めていない番号だけを追加する条件へ戻します。'},question:'同じ星を2回数えないのはどの条件かな？ 星が足りないとき・足りるときのたまごの動作を示そう。'});
 const randomOne=`function placeStars() {\n  const index = 1 + Math.floor(Math.random() * (path.length - 2));\n  stars.splice(0); stars.push(path[index]);\n}\nfunction resetGame() {\n  placeStars();`;
 b.add({title:'乱数で、星のかくれる足場を変える',goal:'配列の範囲内からランダムに番号を選び、星の場所を変える。',edits:[edit('js','goal: 3','goal: 1'),edit('html','星を3こ集めて','星を1こ集めて'),edit('js','function resetGame() {',randomOne)],terms:[['Math.random','0以上1未満の数を出します。'],['Math.floor','小数点以下を切り捨てます。'],['範囲','スタートとたまごを外し、途中の石の中から選びます。']],reading:'今回は星を1つだけランダムな石へ置きます。pathの最初と最後を外すため、添字は1からpath.length-2までです。画面の足場番号を直接ランダムにすると水に置くことがあるため、安全な道の配列から選びます。再開するたびに必ず違う場所になるとは限りません。',experiment:{tab:'js',from:'1 + Math.floor(Math.random() * (path.length - 2))',to:'1',predict:'添字を1に決めると、何度スタートしても星はどこへ出るかな？',result:'いつもpath[1]に出ます。ランダムに選ぶ式との違いを比べます。'},debug:{tab:'js',from:'stars.push(path[index]);',to:'stars.push(index);',symptom:'配列の添字を足場の番号と取り違え、水の場所に星を置くことがあります。',fix:'path[index]で、添字の場所に入っている足場番号を取り出します。'},question:'添字と、その中の足場番号は何が違うかな？ 水へ星を置かないためにどの配列を使ったかな？'});
 const shuffle=`function placeStars() {\n  const pool = path.slice(1, -1);\n  for (let i = pool.length - 1; i > 0; i = i - 1) {\n    const j = Math.floor(Math.random() * (i + 1));\n    const saved = pool[i]; pool[i] = pool[j]; pool[j] = saved;\n  }\n  stars.splice(0);\n  for (let i = 0; i < mission.goal; i = i + 1) stars.push(pool[i]);\n}`;
 b.add({title:'道をシャッフルし、星を重ならずに置く',goal:'候補の並びを交換し、重ならない3つの足場へ星を置く。',edits:[edit('js','goal: 1','goal: 3'),edit('html','星を1こ集めて','星を3こ集めて'),edit('js',randomOne.split('\nfunction resetGame()')[0],shuffle)],terms:[['slice','元の配列を変えず、一部を取り出した新しい配列を作ります。'],['シャッフル','値を交換して、順番を混ぜます。'],['一時的な変数','交換中に上書きして消えないよう、片方をsavedへ残します。']],reading:'同じ場所を何度もランダムに選ぶと、星が重なることがあります。先に安全な足場の候補poolを作り、順番を混ぜて先頭の3つを取り出します。候補に重複がなければ、星の番号も重なりません。目標を増やすときは、候補の個数を超えないようにします。',experiment:{tab:'js',from:'Math.random() * (i + 1)',to:'0',predict:'交換先をいつも0にすると、並びはランダムになるかな？',result:'決まった交換になり、毎回同じ並びです。乱数へ戻して比べます。'},debug:{tab:'js',from:'pool[j] = saved;',to:'pool[j] = pool[i];',symptom:'片方の値が消え、同じ足場が候補に重なります。',fix:'上書きする前に取っておいたsavedを、もう片方へ入れます。'},question:'星が重ならないようにした方法を説明しよう。候補と選んだ3つをコードで示そう。'});
 const routes=`const routes = [\n  { name: "森の川", path: [0, 1, 2, 7, 12, 13, 14] },\n  { name: "まがり道", path: [0, 5, 10, 11, 6, 7, 8, 13, 14] }\n];\nlet path = routes[0].path;`;
 b.add({title:'コースのデータを作り、川の道を選ぶ',goal:'オブジェクトの配列から道を選び、設定後はスタートを待つ。',edits:[edit('js','const path = [0, 1, 2, 7, 12, 13, 14];',routes),edit('html','<section id="extra"></section>','<section id="extra"><label>川のコース<select id="route"><option value="0">森の川</option><option value="1">まがり道</option></select></label></section>'),edit('js','\nmakeBoard();','\ndocument.getElementById("route").addEventListener("change", function () {\n  path = routes[Number(this.value)].path;\n  resetGame();\n});\nmakeBoard();')],terms:[['データで切り替える','同じ処理へ別の道のデータを渡し、別コースを作ります。'],['オブジェクトの配列','1コース分の名前と道をまとめ、それを複数並べます。'],['設定変更','設定を変えたら準備へ戻り、勝手には動き始めません。']],reading:'処理をコピーして別ゲームを作る代わりに、コースの名前と道をデータへ分けます。選択欄の値は文字なのでNumberで数値へ変換します。道を変えたときは、位置・集めた星・新しい星の場所も準備し直します。スタートを押すまで足場は動きません。',experiment:{tab:'js',from:'name: "まがり道"',to:'name: "わたしの川"',predict:'データの名前だけを変えると、道も変わるかな？',result:'道はpathの番号で決まります。選択欄の表示を変える場合はHTMLの文字もそろえます。'},debug:{tab:'js',from:'  path = routes[Number(this.value)].path;',to:'  path = routes[Number(this.value)];',symptom:'配列ではなくコース全体をpathへ入れ、includesやsliceを使えなくなります。',fix:'コースの中の.pathを取り出します。'},question:'別の道を作るには、どのデータを変えるかな？ 設定変更で戻す値と、スタートを待つ理由を説明しよう。',carryFrom:'web40-rescue-06'});
 b.add({title:'キーと画面の矢印で動かし、テストする',goal:'方向の値を同じ移動処理へ渡し、PCとタッチで作品を確かめる。',edits:[edit('html','<section id="extra">','<nav class="actions" aria-label="恐竜を動かす"><button id="up" type="button">↑ 上</button><button id="down" type="button">↓ 下</button><button id="left" type="button">← 左</button><button id="right" type="button">右 →</button></nav>\n<section id="extra">'),edit('js','\nmakeBoard();','\nfunction move(dx, dy) {\n  const x = position % 5 + dx, y = Math.floor(position / 5) + dy;\n  if (x < 0 || x >= 5 || y < 0 || y >= 3) return;\n  tryStep(y * 5 + x);\n}\ndocument.getElementById("up").onclick = function () { move(0, -1); };\ndocument.getElementById("down").onclick = function () { move(0, 1); };\ndocument.getElementById("left").onclick = function () { move(-1, 0); };\ndocument.getElementById("right").onclick = function () { move(1, 0); };\ndocument.addEventListener("keydown", function (event) {\n  if (event.target.matches("input, select, textarea")) return;\n  const keys = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };\n  const delta = keys[event.key];\n  if (delta) { event.preventDefault(); move(delta[0], delta[1]); }\n});\nmakeBoard();')],terms:[['方向のデータ','右は[1,0]、上は[0,-1]のように横と縦の変化を組にします。'],['共通の処理','足場のクリックも方向操作も、最後にtryStepで水と星を調べます。'],['端末で確かめる','キー・タッチ・狭い画面・保存したHTMLを使って実際に試します。']],reading:'方向のボタンからも移動できるようにします。横の位置は余り、縦の位置は割り算と切り捨てで求めます。行の右端から次の行へ勝手に飛ばないよう、横と縦を別々に確かめます。PCでは矢印キー、スマホでは足場や矢印ボタンで動かし、水へ入れないこととクリア後に止まることを試します。',experiment:{tab:'js',from:'ArrowRight: [1, 0]',to:'ArrowRight: [-1, 0]',predict:'右キーへ左向きのデータを渡すと、どちらへ進もうとするかな？',result:'左へ進もうとします。キーの名前と渡す方向をそろえます。'},debug:{tab:'js',from:'tryStep(y * 5 + x);',to:'tryStep(x * 5 + y);',symptom:'横と縦を取り違え、押した向きと違う足場を調べます。',fix:'行y×5に列xを足した番号へ戻します。'},question:'配列・オブジェクト・for・乱数はそれぞれ何を担当したかな？ 水・星の重複・コース変更・クリア後を試し、作品を保存して発表しよう。',carryFrom:'web40-rescue-07'});
 return b.lessons;
}
