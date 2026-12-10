// Current Web course: authored lessons. Legacy Firestore templates stay in web-course.json.
const copy=value=>JSON.parse(JSON.stringify(value));
export const COURSE_LEVELS=[
 {level:1,title:'HTML・画像・CSSと、初めてのJavaScript',project:'画像付きのおやつ集めゲーム',goal:'タグとidを理解し、変数・関数・クリック処理・条件分岐を自分で書く。',sprite:0},
 {level:2,title:'条件とイベントで、ゲームのルールを作る',project:'ルールと難易度を選べるゲーム',goal:'得点・残り回数・引数・入力検証・キーボードとタッチ操作を組み合わせる。',sprite:2},
 {level:3,title:'配列と繰り返しで、画像クイズとカードを作る',project:'画像クイズ・カードゲーム',goal:'配列・オブジェクト・繰り返し・乱数から画面を組み立てる。',sprite:4},
 {level:4,title:'時間と座標で、キャラクターを動かす',project:'キャラクターを動かすアクションゲーム',goal:'タイマー・速さ・アニメーション・当たり判定・休憩と再開を実装する。',sprite:15},
 {level:5,title:'企画からテスト・公開まで、自分の作品を仕上げる',project:'自分で考えたオリジナルゲーム',goal:'遊ぶ人と仕様を決め、機能を組み合わせ、不具合を直して保存・公開・改善する。',sprite:3}
];
export const PROGRAMMING_COURSE={title:'Web開発コース①：ゲームで学ぶWeb制作の基礎',duration:'全40回・40〜60時間（各レベル8回・8〜12時間／1回60〜90分）',revision:1,levels:COURSE_LEVELS,lessons:[]};
const css=`* { box-sizing: border-box; }
body { margin: 0; padding: 16px; background: #fff8eb; color: #24364b; font-family: system-ui, sans-serif; }
main { max-width: 720px; margin: auto; }
h1 { font-size: 26px; }
p { line-height: 1.8; }
button, input, select { font: inherit; }
button { min-width: 44px; min-height: 44px; padding: 10px 16px; border: 0; border-radius: 12px; background: #ec7659; color: #fff; cursor: pointer; }
button:disabled { opacity: .55; cursor: default; }
button:focus-visible, input:focus-visible, select:focus-visible { outline: 4px solid #2466aa; outline-offset: 3px; }
input, select { max-width: 100%; padding: 10px; }
.stage { position: relative; height: 260px; border-radius: 20px; overflow: hidden; background: #a9e5eb; }
.scene { width: 100%; height: 100%; object-fit: cover; }
.sprite { display: inline-block; width: 80px; height: 80px; background-image: url('assets/picture-games/sprites.png'); background-size: 400% 400%; background-position: 0% 0%; }
.hero { position: absolute; bottom: 8px; left: 12%; }
.snack { position: absolute; right: 16%; top: 35%; background-position: 0% 66.6667%; }
.hud { padding: 12px; border-radius: 12px; background: #fff; font-weight: bold; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0; }
#message { min-height: 2em; }
#score { font-size: 26px; }
#choices { display: flex; flex-wrap: wrap; gap: 10px; }
.card { background: #fff; color: #24364b; border: 2px solid #d6d5c9; }
.runner, .falling { position: absolute; width: 60px; height: 60px; transform: translate(-50%, -50%); }
.runner { top: 82%; left: 50%; }
.falling { top: 10%; left: 50%; background-position: 0% 66.6667%; }
@media (max-width: 400px) { body { padding: 10px; }  .stage { height: 220px; } }
`;
const header=(title,description)=>`<main>
<h1 id="title">${title}</h1>
<p id="instructions">${description}</p>
`;
const scene=`<div class="stage" id="stage">
  <img class="scene" src="assets/picture-games/park.png" alt="木と草のある公園">
  <span class="sprite hero" role="img" aria-label="おやつを待つねこ"></span>
  <span class="sprite snack" role="img" aria-label="おやつ"></span>
</div>
`;
const scoreHtml='<p class="hud">得点：<output id="score" aria-live="polite">0</output> / <span id="goal">5</span></p>\n<p id="message" role="status">作った機能を、ここで確かめよう。</p>\n';
const initial=header('ねこのおやつランド','ねこと一緒に、おやつを集めるゲームを作ろう。')+scene+scoreHtml+'<div class="actions" id="controls"></div>\n<section id="extra"></section>\n</main>';
const work={};
const change=(tab,before,after,why='変更する行を探し、入力前と入力後を見比べます。')=>({tab,before,after,why});
function add(level,title,goal,edits,terms,reading,experiment,debug,question,options={}){
 const number=PROGRAMMING_COURSE.lessons.filter(l=>l.level===level).length+1;
 const starter=copy(work[level]),solution=copy(starter);
 for(const e of edits){if(!solution[e.tab].includes(e.before))throw Error(`Missing edit anchor L${level}-${number}: ${e.before}`);solution[e.tab]=solution[e.tab].replace(e.before,e.after);}
 const id=`web40-l${level}-${String(number).padStart(2,'0')}`;
 PROGRAMMING_COURSE.lessons.push({id,level,number,title,goal,project:COURSE_LEVELS[level-1].project,prerequisite:number===1?(level===1?'初めてコードを書く人':`レベル${level-1}の作品と振り返り`):`このレベルの第${number-1}回`,starter,solution,edits,terms:terms.map(([word,meaning])=>({word,meaning})),reading,experiment,debug,question,...options});
 work[level]=solution;
}
// Each patch is the small section the learner writes. No full game engine is injected into the editor.
work[1]={html:initial,css,js:'// JavaScriptは第4回から、自分で書き始めます。\n'};
add(1,'完成ゲームで遊び、HTMLで作品名と説明を作る','開始・終了タグを使い、作品名と新しい説明の段落を自分で書く。',[
 change('html','<h1 id="title">ねこのおやつランド</h1>','<h1 id="title">わたしのおやつランド</h1>\n<p>ねこにおやつを届けよう。遊び方をこれから作ります。</p>','h1の文字を変え、pを1組追加します。動きの実装は後の回です。')
],[['HTML','画面に載せる内容と、見出し・段落などの役割を書く言語。'],['タグ','<p>文章</p>のように、始まりと終わりで文章を囲む印。'],['h1とp','h1は作品の大きな見出し、pは文章のひとまとまり。'],['id（アイディー）','要素を見つける名札。id="instructions"は遊び方の段落の名前で、表示文章そのものではありません。後でJavaScriptやページ内リンクから要素を指定するときの目印です。今回は名札を残し、同じidを2つ付けません。']],
 '画面上の「完成ゲームを見る」は遊ぶための完成見本です。「自分で作る画面」は別で、最初は画像と文章だけです。完成見本を1分遊び、何を集めるか説明してから、自分の作品名と遊び方を書きます。全部を一度に作らず、1回に1つずつ仕組みを足します。',
 {tab:'html',from:'わたしのおやつランド',to:'ロボットのおやつランド',predict:'作品名だけを変えると、画像や得点も変わるでしょうか。',result:'変わるのは見出しの文章です。HTMLの文字の変更だけでは、得点を増やす処理は増えません。'},
 {tab:'html',from:'</h1>',to:'</h2>',symptom:'開始タグと終了タグの名前が違います。ブラウザが補って表示しても、正しい対応になっていません。',fix:'<h1>で始めた見出しを</h1>で閉じます。追加した段落も<p>と</p>を対応させます。'},
 '自分で書いたh1と、追加したpを示そう。文章だけを変えたとき、変わるところ・変わらないところは何かな？',{sampleGame:'catch'});
add(1,'画像を追加し、タグ・属性・idを理解する','img・src・altを使い、画像を追加して、idという名札の役割を説明する。',[
 change('html','<section id="extra"></section>','<section id="extra">\n  <img class="intro-picture" src="assets/picture-games/forest.png" alt="木と岩がある森">\n</section>','空のextraの中へimgを1行書きます。imgには終了タグを付けません。'),
 change('css','main { max-width: 720px; margin: auto; }','main { max-width: 720px; margin: auto; }\n.intro-picture { display: block; width: 240px; max-width: 100%; border-radius: 14px; }','追加画像の大きさだけを整える見本の指定です。CSSは次回詳しく学びます。')
],[['属性','開始タグの中の追加指定。srcやaltやidも属性です。'],['srcとalt','srcは画像の場所、altは画像の内容を言葉で伝える説明。'],['id（アイディー）','1つの要素を見つけるための名札。p id="instructions"なら段落の名札はinstructionsです。同じHTMLで同じidを2つ付けません。']],
 '<p id="instructions">遊び方</p>では、pが段落という役割、id="instructions"が名札、タグの間の「遊び方」が表示文章です。instructionsは手順・説明という意味です。この段落をJavaScriptから探すならdocument.getElementById("instructions")と、同じ名札を指定します。名前を変えると参照するコードやリンクもそろえる必要があるため、今回は文章だけを変えてidは残します。新しい段落には同じidをコピーしません。imgは画像を載せるタグで、画像ファイル名と内容に合うaltをセットで書きます。',
 {tab:'html',from:'src="assets/picture-games/forest.png" alt="木と岩がある森"',to:'src="assets/picture-games/park.png" alt="木と草のある公園"',predict:'srcとaltを変えると、どこが変わるでしょうか。',result:'紹介画像が公園に変わり、画像の説明も公園に合います。元からあるゲームの背景は別の要素なので残ります。'},
 {tab:'html',from:'forest.png',to:'forets.png',symptom:'追加画像が出ず、画像の説明だけが見えます。',fix:'srcをassets/picture-games/forest.pngへ戻します。英字の並び、/、.pngを見比べます。'},
 '追加したimgでsrcとaltを指さそう。idは画面に出す文章と何が違い、instructionsを残すのはなぜかな？');
add(1,'CSSで色・大きさ・配置を変える','セレクター・項目・値を読み、ボタンの色と見出しの大きさを指定する。',[
 change('css','h1 { font-size: 26px; }','h1 { font-size: 30px; color: #175d50; }','h1を選び、font-sizeとcolorを指定します。'),
 change('css','background: #ec7659;','background: #2676aa;','buttonのまとまりの背景色だけを変えます。'),
 change('html','<div class="actions" id="controls"></div>','<div class="actions" id="controls">\n<button id="collect" type="button">おやつを集める</button>\n</div>','次の回で動かすボタンを、HTMLのbuttonタグで追加します。今は押しても得点は増えません。')
],[['CSS','文字の色・大きさ・配置など、見た目のルールを書く言語。'],['セレクター','h1やbuttonのように、どの要素へ指定するかを選ぶ部分。'],['項目と値','color: #175d50;ではcolorが文字色という項目、後ろが色の値。pxは大きさの単位。']],
 'CSSは「どこを { 何を: どの値に; }」と書きます。指定は{と}で囲み、値の後ろに;を付けます。classは複数の要素に同じ見た目を付ける名札で、CSSでは.を付けて選びます。idは1つを特定する名札です。好きな色だけでなく、文字が読めるか、押す場所が分かるかを比べます。',
 {tab:'css',from:'font-size: 30px;',to:'font-size: 36px;',predict:'見出しの大きさを変えると、狭い画面でどう折り返すでしょうか。',result:'見出しが大きくなります。横にはみ出さず読めるか、ブラウザを細くして確かめます。'},
 {tab:'css',from:'color: #175d50;',to:'colour: #175d50;',symptom:'文字色の指定が反映されません。',fix:'CSSで使う項目名はcolorです。つづりを直し、「ゲームに反映」を押します。'},
 'h1を選ぶ部分・文字色の項目・色の値はどれかな？ 文字と背景の組み合わせを選んだ理由を説明しよう。');
add(1,'変数を使い、得点を画面に表示する','letとconst、要素の取得、textContentを使って数字を画面へ表示する。',[
 change('js','// JavaScriptは第4回から、自分で書き始めます。','let score = 0;\nconst scoreLabel = document.getElementById("score");\nscoreLabel.textContent = score;','JavaScriptタブに3行を書きます。HTMLのid="score"を探して、その中身をscoreの数字にします。')
],[['変数とlet','値に名前を付けて覚える入れ物。let score = 0;でscoreに0を入れ、後で変更できます。'],['const','同じ名前へ別の値を代入し直さない変数。ここでは表示先の要素を覚えます。'],['getElementByIdとtextContent','idの名札で要素を探し、その要素に出す文字をtextContentで設定します。']],
 'JavaScriptは動きを担当する言語です。=は数学の「等しい」ではなく、右の値を左の名前へ入れる代入です。数字の0は数値、"score"は名札を探すための文字列なので引用符で囲みます。変数を変えただけでは画面が自動で変わるわけではありません。表示する行も実行します。',
 {tab:'js',from:'let score = 0;',to:'let score = 3;',predict:'最初に入れる値を3にすると、反映後の得点はどうなるでしょうか。',result:'得点表示が3になります。ボタンのクリック処理はまだ作っていないので、押しても増えません。'},
 {tab:'js',from:'getElementById("score")',to:'getElementById("scroe")',symptom:'得点を表示できず、「コードを確認しよう」というエラーが出ます。',fix:'HTMLのid="score"とJavaScriptの"score"を同じつづりにします。'},
 'scoreという変数と、scoreというidは何が違うかな？ 数字を変える行と、その数字を画面に出す行を示そう。');
add(1,'クリックされたら得点を増やす処理を書く','関数に処理をまとめ、クリックイベントへ登録して、押すたびに1点増やす。',[
 change('js','scoreLabel.textContent = score;','scoreLabel.textContent = score;\n\nfunction collectSnack() {\n  score = score + 1;\n  scoreLabel.textContent = score;\n}\n\ndocument.getElementById("collect").addEventListener("click", collectSnack);','初期表示の行の下へ、関数とイベント登録を自分で書き足します。')
],[['関数','名前を付けた処理のまとまり。function collectSnack() { ... }で作ります。'],['イベント','クリックなど、起きた操作のこと。addEventListenerで起きたときに動かす関数を登録します。'],['score + 1','今のscoreに1を足した値。score = score + 1;で新しい値を覚えます。']],
 '関数を作るだけでは、中の処理はまだ動きません。クリックされたときに動くよう、ボタンへ登録します。登録するcollectSnackには()を付けず、関数そのものを渡します。先にcollectSnack()と書くと、その場で実行してしまいます。得点の計算と画面の更新を、上から順に追いましょう。',
 {tab:'js',from:'score = score + 1;',to:'score = score + 2;',predict:'1回押したとき、3回押したときの得点を先に予想しましょう。',result:'最初が0なら、1回で2、3回で6になります。最後は+1へ戻し、次回のルールとそろえます。'},
 {tab:'js',from:'"click", collectSnack)',to:'"click", collectSnack())',symptom:'反映した直後に1点入り、その後クリックしても増えません。',fix:'イベント登録ではcollectSnackの後ろの()を外します。登録と、今すぐ呼ぶ操作を区別します。'},
 'ボタンを3回押すと、どの関数が何回動くかな？ scoreの更新と画面の更新を、それぞれコードで示そう。');
add(1,'条件分岐でクリア判定とやり直しを作る','ifで目標到達を判定し、得点・ボタン・メッセージを初期状態へ戻す。',[
 change('html','<button id="collect" type="button">おやつを集める</button>','<button id="collect" type="button">おやつを集める</button>\n<button id="reset" type="button">やり直す</button>','2つ目のボタンには、別のidを付けます。'),
 change('js','function collectSnack() {\n  score = score + 1;\n  scoreLabel.textContent = score;\n}',`const goal = 5;
const collectButton = document.getElementById("collect");
const message = document.getElementById("message");
function render() {
  scoreLabel.textContent = score;
  document.getElementById("goal").textContent = goal;
  if (score >= goal) {
    message.textContent = "クリア！";
    collectButton.disabled = true;
  } else {
    message.textContent = "目標は" + goal + "点";
    collectButton.disabled = false;
  }
}
function collectSnack() {
  score = score + 1;
  render();
}
function resetGame() {
  score = 0;
  render();
}
document.getElementById("reset").addEventListener("click", resetGame);
render();`,'表示をrender関数にまとめます。ifの条件と、やり直す関数を追加します。')
],[['ifとelse','条件が成り立つ場合と、それ以外の場合で処理を分けます。'],['>=','左が右以上か比べる記号。score >= goalなら、目標ちょうどでもクリアします。'],['disabled','ボタンを押せない状態にする指定。trueはオン、falseはオフです。']],
 '今の得点が目標以上ならクリア、そうでなければ続けます。やり直しでは数字だけでなく、表示とボタンも戻します。renderは、今の値を画面へそろえる関数です。条件の手前・ちょうど・その後の3つを試すと、境目の間違いを見つけやすくなります。',
 {tab:'js',from:'const goal = 5;',to:'const goal = 3;',predict:'2点、3点、クリア後で、文章とボタンはどうなるでしょうか。',result:'2点では続けられ、3点でクリアしてボタンが無効になります。やり直すと0点で押せる状態へ戻ります。'},
 {tab:'js',from:'score >= goal',to:'score > goal',symptom:'目標5点ちょうどでクリアせず、6点まで押せます。',fix:'以上を表す>=へ戻し、4点・5点・その後を試します。'},
 '目標を3にした場合の2点・3点・やり直し後を説明しよう。数字以外に、どの状態を戻す必要があるかな？');
add(1,'学んだ処理を組み合わせ、自分の作品にする','作品名・説明・配色・目標を選び、コードと画面を対応させて改造する。',[
 change('html','<section id="extra">','<section id="extra">\n  <h2>作った人からのヒント</h2>\n  <p>おやつを5こ集めたらクリア。やり直しも試してね。</p>','自分の言葉で、クリア条件と再開の方法を書き足します。'),
 change('css','background: #2676aa;','background: #7c4db4;','読める文字色との組み合わせを比べます。')
],[['仕様','作品をどう動かしたいか、先に決めた約束。'],['組み合わせ','これまで作った表示・計算・クリック・判定を、一つの作品として使うこと。'],['比較','変えた場所を1つずつ確かめ、予想と実際の違いを見ること。']],
 '誰に遊んでほしいかを決め、作品名・文章・色・目標のうち3つを選んで自分らしくします。今日の例は追加のヒント欄です。自分の作品の目標を変えたら、この説明の数字もそろえます。最初から動く長いゲームを書き換えるのではなく、自分で書いた短い得点処理を作品として仕上げます。',
 {tab:'js',from:'const goal = 5;',to:'const goal = 8;',predict:'目標を8に変えるとき、コード以外に直す文章はどこでしょうか。',result:'クリアする点数が変わります。遊び方とヒント欄の「5こ」も自分で直し、説明と動作を一致させます。'},
 {tab:'js',from:'score = 0;\n  render();',to:'score = 0;',symptom:'やり直しても画面の点数や押せる状態が戻りません。',fix:'resetGameの最後にrender();を戻します。値を変えた後に画面へ反映する必要があります。'},
 '誰に遊んでほしいかな？ 改造した3か所について、コード・画面・選んだ理由を示そう。',{carryFrom:'web40-l1-06'});
add(1,'友だちのテストから直し、保存・発表する','テスト結果を記録し、説明とキーボードの見やすさを改善して作品を保存する。',[
 change('html','<section id="extra">','<section id="extra">\n  <p class="test-note">遊んだ人へ：分かりにくいところを1つ教えてください。</p>','テストする人へ伝える文章を追加し、感想をメモします。'),
 change('css','outline: 4px solid #2466aa;','outline: 4px solid #a33e00;','Tabキーでボタンへ移動したときの枠を、見やすい色に調整します。')
],[['テスト','操作・予想する結果・実際の結果を組にして確かめること。'],['フォーカス','キーボードで今操作する場所。Tabで移動し、Enterでボタンを押せます。'],['改善','感想や不具合の結果をもとに、理由を持って直すこと。']],
 '0点から開始、目標の1つ手前、クリアちょうど、その後、やり直しを試します。PCではTabとEnter、スマホでは指でも操作します。友だちの感想から説明・配色・目標を1つ改善し、もう一度同じテストをします。保存したHTMLを開き、画像と得点処理が動くかも確認します。',
 {tab:'css',from:'min-height: 44px;',to:'min-height: 52px;',predict:'ボタンを大きくすると、指の押しやすさと狭い画面の並びはどうなるでしょうか。',result:'押す面積が大きくなります。折り返しても文字と操作が隠れないか確かめ、使う大きさを選びます。'},
 {tab:'html',from:'id="reset"',to:'id="restart"',symptom:'やり直しボタンの登録先が見つからず、動作しません。',fix:'HTMLのidをresetへ戻すか、JavaScriptの取得先も同じ名前へそろえます。今回はresetへ戻します。'},
 'どの感想から、何をどう改善したかな？ 変えたコードとテスト結果を示し、HTMLと振り返りを先生へ見せよう。',{carryFrom:'web40-l1-07'});
work[2]=copy(PROGRAMMING_COURSE.lessons.find(l=>l.id==='web40-l1-06').solution);
add(2,'スタートを押すまで待つ、ゲームの状態を作る','true・falseで待機とプレイ中を区別し、開始とやり直しを実装する。',[
 change('html','<button id="collect"','<button id="start" type="button">スタート</button>\n<button id="collect"','スタート専用のボタンを、集めるボタンの前へ追加します。'),
 change('js','const goal = 5;','let goal = 5;\nlet playing = false;','後で目標を変えるためgoalをletにし、playingで動作中かを覚えます。'),
 change('js','message.textContent = "目標は" + goal + "点";\n    collectButton.disabled = false;','message.textContent = playing ? "目標は" + goal + "点" : "スタートを押してね";\n    collectButton.disabled = !playing;','? :は条件により選ぶ短い書き方です。!はtrueとfalseを反転します。'),
 change('js','message.textContent = \"クリア！\";','playing = false;\n    message.textContent = \"クリア！\";','クリアした後は、加点する関数も止めます。'),
 change('js','function collectSnack() {\n  score =','function collectSnack() {\n  if (!playing) return;\n  score =','待機中はreturnで関数を終えます。'),
 change('js','function resetGame() {\n  score = 0;','function resetGame() {\n  playing = false;\n  score = 0;','やり直しは待機へ戻します。'),
 change('js','document.getElementById("reset").addEventListener','function startGame() {\n  score = 0;\n  playing = true;\n  render();\n}\ndocument.getElementById("start").addEventListener("click", startGame);\ndocument.getElementById("reset").addEventListener','開始する関数を新しく書き、スタートへ登録します。')
],[['状態','待機中・プレイ中など、今どう動くかを決める値。'],['真偽値','trueは成り立つ、falseは成り立たないことを表す値。引用符を付けません。'],['return','今動いている関数を、その場所で終了します。']],
 'レベル1第6回の完成形を整理した土台を使います。ここからは、押したときだけ開始する状態を足します。値がfalseならおやつを集められず、スタートでtrueにすると集められます。ボタンを無効にする見た目と、関数の最初で受け付けない処理を両方用意します。',
 {tab:'js',from:'let playing = false;',to:'let playing = true;',predict:'最初の値をtrueにしたら、反映直後のボタンはどうなるでしょうか。',result:'スタート前でも集められます。待機させる仕様に合わせ、falseへ戻します。'},
 {tab:'js',from:'playing = true;',to:'playing = false;',symptom:'スタートを押しても集めるボタンが無効のままです。',fix:'startGameの中をtrueに戻します。最初の待機のfalseとは場所が違います。'},
 '待機→開始→やり直しでplayingはどう変わるかな？ 値を変える行と、値を調べる行を示そう。');
add(2,'引数で、1点と2点のおやつを作る','引数で渡す値を変え、同じ関数を複数のボタンから使う。',[
 change('html','<button id="reset"','<button id="bonus" type="button">金のおやつ（2点）</button>\n<button id="reset"','点数が違うボタンを追加します。'),
 change('js','function collectSnack() {\n  if (!playing) return;\n  score = score + 1;\n  render();\n}','function addPoints(amount) {\n  if (!playing) return;\n  score = score + amount;\n  render();\n}\nfunction collectSnack() {\n  addPoints(1);\n}\ndocument.getElementById("bonus").addEventListener("click", function () { addPoints(2); });','amountに受け取った数を足します。2つのボタンから同じ計算を呼びます。')
],[['引数','関数を呼ぶときに渡す値。addPoints(2)なら2を渡します。'],['仮引数','関数の中で受け取る名前。ここではamountが渡された点数を表します。'],['再利用','同じ処理をコピーせず、同じ関数を呼んで使います。']],
 '毎回1点を足す関数を、渡された数を足す関数へ変えます。呼び出し元の1と2だけが違い、計算と表示は共通です。目標を超えた場合も、レベル1で使った>=が役立ちます。クリア後に金のおやつを押したらどうなるかも確かめます。',
 {tab:'js',from:'addPoints(2);',to:'addPoints(3);',predict:'普通のおやつ1回と金のおやつ1回で、何点になるでしょうか。',result:'0点からなら合計4点です。渡す数だけで増え方が変わり、共通関数はそのまま使えます。'},
 {tab:'js',from:'score + amount',to:'score + 1',symptom:'金のおやつでも1点しか増えません。',fix:'受け取ったamountを足すよう戻し、普通と金を1回ずつ比べます。'},
 'addPointsを2つのボタンからどう呼んでいるかな？ 関数を共通にすると、どこを直すだけで済むかな？');
add(2,'残り回数とゲームオーバーを作る','残り回数を減らし、0以下で操作を止める条件を追加する。',[
 change('html','<p class="hud">','<p>残り回数：<output id="lives">3</output></p>\n<p class="hud">','得点と別の表示先を作ります。'),
 change('html','<button id="bonus"','<button id="cloud" type="button">雨ぐもに当たる</button>\n<button id="bonus"','テストしやすい雨ぐもボタンです。後のレベルで動く障害物へ広げます。'),
 change('js','let playing = false;','let playing = false;\nlet lives = 3;','残り回数は得点と別の変数で覚えます。'),
 change('js','  if (score >= goal) {','  document.getElementById("lives").textContent = lives;\n  if (lives <= 0) {\n    playing = false;\n    message.textContent = "ゲームオーバー。やり直してね";\n    collectButton.disabled = true;\n  } else if (score >= goal) {','残り0を先に判定します。else ifで次の条件へ進みます。'),
 change('js','function startGame() {\n  score = 0;','function startGame() {\n  lives = 3;\n  score = 0;','新しいゲームでは残りも戻します。'),
 change('js','function resetGame() {\n  playing = false;','function resetGame() {\n  lives = 3;\n  playing = false;','やり直しでも残りを戻します。'),
 change('js','document.getElementById("start").addEventListener','document.getElementById("cloud").addEventListener("click", function () {\n  if (!playing) return;\n  lives = Math.max(0, lives - 1);\n  render();\n});\ndocument.getElementById("start").addEventListener','Math.maxで0より小さくしない処理を足します。')
],[['else if','最初の条件に当てはまらないとき、別の条件を調べる書き方。'],['<=','左が右以下か比べる記号。0ちょうども含みます。'],['Math.max','複数の値で一番大きいものを選びます。0との比較でマイナスを防ぎます。']],
 '残り回数はlives、集めた数はscoreです。雨ぐもで変える値を分けると、得点を失わず挑戦回数だけ減らせます。0回になったら処理を止め、やり直せるようにします。ゲームオーバー後に操作を繰り返しても、数字がマイナスにならないかを調べます。',
 {tab:'js',from:'lives = 3;',to:'lives = 5;',predict:'最初の表示だけを5にしたら、スタート後も5のままでしょうか。',result:'初期値だけでなく、startGameとresetGameの初期化も同じ仕様にそろえる必要があります。3つの場所を探します。'},
 {tab:'js',from:'lives <= 0',to:'lives < 0',symptom:'残り0回でゲームが止まりません。',fix:'0ちょうどを含む<=に戻し、残り1→0→その後を試します。'},
 'scoreとlivesを分ける理由は何かな？ 残り1回・0回・やり直した後の動作を説明しよう。');
add(2,'難易度を選び、設定後はスタートを待つ','選んだ文字列から目標を決め、設定変更で待機へ戻す。',[
 change('html','<div class="actions" id="controls">','<label>難易度<select id="difficulty"><option value="easy">練習・3点</option><option value="hard">挑戦・5点</option></select></label>\n<div class="actions" id="controls">','optionのvalueはプログラムが読む値、タグの間は画面に出す文字です。'),
 change('js','function startGame() {\n  lives = 3;','function startGame() {\n  const mode = document.getElementById("difficulty").value;\n  goal = mode === "easy" ? 3 : 5;\n  lives = 3;','===で文字列が同じかを調べ、目標を選びます。'),
 change('js','document.getElementById("start").addEventListener','document.getElementById("difficulty").addEventListener("change", resetGame);\ndocument.getElementById("start").addEventListener','選択を変えただけでは開始せず、待機へ戻します。')
],[['value','入力欄や選択肢から、プログラムが受け取る値。'],['===','左右の値が同じか調べます。代入の=とは役割が違います。'],['changeイベント','選択や入力が変更されたときに起きるイベント。']],
 '難易度は文字列のeasyかhardで受け取ります。名前だけで決めるのではなく、valueとプログラムのつづりを一致させます。設定変更中にゲームが始まると遊ぶ人が困るため、変更時は待機に戻し、スタートを押したときに新しい目標を読みます。',
 {tab:'js',from:'mode === "easy" ? 3 : 5',to:'mode === "easy" ? 4 : 8',predict:'練習と挑戦で、それぞれ何点になるでしょうか。選択肢の文章も合わせましょう。',result:'練習4点・挑戦8点です。画面の選択肢の説明と実際の目標が一致するか確かめます。'},
 {tab:'js',from:'"change", resetGame',to:'"change", startGame',symptom:'難易度を変更すると、勝手にプレイ中になります。',fix:'変更時の登録先をresetGameへ戻します。操作の意図と呼ぶ関数をそろえます。'},
 '画面の「練習」とプログラムのeasyはどこで結び付くかな？ 設定変更と開始を分ける理由も説明しよう。');
add(2,'キーボードでキャラクターを動かす','座標の値を変え、矢印キーのイベントから同じ移動関数を使う。',[
 change('html','class="sprite hero"','id="player" class="sprite hero"','動かすねこに、探すためのidを付けます。'),
 change('js','let lives = 3;','let lives = 3;\nlet x = 12;','横位置を百分率で覚えます。'),
 change('js','function startGame() {','function move(amount) {\n  if (!playing) return;\n  x = Math.min(65, Math.max(0, x + amount));\n  document.getElementById("player").style.left = x + "%";\n}\ndocument.addEventListener("keydown", function (event) {\n  if (event.key === "ArrowRight") { event.preventDefault(); move(10); }\n  if (event.key === "ArrowLeft") { event.preventDefault(); move(-10); }\n});\nfunction startGame() {','左右のキーから、引数だけを変えてmoveを呼びます。')
],[['座標','画面上の位置を表す値。ここでは左からの位置xを%で指定します。'],['keydown','キーが押されたときのイベント。event.keyで押されたキーを読みます。'],['範囲の制限','Math.minとMath.maxで、キャラクターが画面外へ出る値を防ぎます。']],
 '移動は「位置を覚える→値を変える→見た目へ反映」の順です。得点を表示したときと同じ考え方が使えます。右は+10、左は-10です。この回のねこは幅があるため、狭い画面でも全体が入るよう、横位置を0〜65%に制限します。矢印キーではページ自体がスクロールしないようpreventDefaultを使います。ゲーム画面を一度押してからキー操作を試します。',
 {tab:'js',from:'move(10);',to:'move(5);',predict:'右だけ5にしたら、左右で何が違うでしょうか。',result:'右への1回の移動量が半分になります。使いやすい値を考え、左右をそろえます。'},
 {tab:'js',from:'x + "%"',to:'x',symptom:'位置の単位がなく、意図した移動になりません。',fix:'CSSの長さとして使えるよう、%を付けた文字列へ戻します。'},
 '右キーが押されてから画像が動くまで、値はどの順番で変わるかな？ 端で止める理由も説明しよう。');
add(2,'画面の矢印とタッチ操作を追加する','画面のボタンとキーボードから同じ関数を呼び、操作方法を増やす。',[
 change('html','<section id="extra">','<div class="actions"><button id="left" type="button" aria-label="左へ移動">← 左</button><button id="right" type="button" aria-label="右へ移動">右 →</button></div>\n<section id="extra">','指で押せる矢印をHTMLで書きます。'),
 change('js','document.addEventListener("keydown"','document.getElementById("left").addEventListener("click", function () { move(-10); });\ndocument.getElementById("right").addEventListener("click", function () { move(10); });\ndocument.addEventListener("keydown"','既に作ったmoveを呼ぶだけで、別の操作方法を追加できます。')
],[['操作の共通化','異なる入力から同じ移動関数を呼ぶこと。計算を2か所にコピーしません。'],['タッチ操作','スマホでは画面のボタンを指で押します。clickイベントは指でも使えます。'],['aria-label','見た目の記号だけで伝わりにくい操作に、説明する名前を付ける属性。']],
 '画面の矢印とキー操作は、同じmoveを使うので端で止まるルールも共通です。スマホではボタンを押し、PCではクリック・キーの両方を試します。長押しで動かし続ける処理はまだ付けず、1回押すと1回動く仕様を説明します。',
 {tab:'js',from:'function () { move(10); }',to:'function () { move(20); }',predict:'右ボタンだけ20にしたら、右キーと同じ動きになるでしょうか。',result:'画面の右ボタンだけ移動量が増えます。入力ごとの違いを確認し、同じ仕様へ戻します。'},
 {tab:'js',from:'getElementById("left").addEventListener',to:'getElementById("right").addEventListener',symptom:'右ボタンに左右両方の処理が付き、左が動きません。',fix:'左用の登録先をleftへ戻します。関数だけでなく、登録する要素も見比べます。'},
 'キーと画面のボタンで共通に使っている部分はどこかな？ 一方だけ直したとき、どのテストが必要かな？');
add(2,'入力を確かめ、読みやすい画面にする','ニックネームの長さを検証し、余白と大きさで操作しやすくする。',[
 change('html','<label>難易度','<label>ニックネーム（1〜12文字）<input id="name" maxlength="12" value="ねこ"></label>\n<label>難易度','本名ではなく、作品で使うニックネームを入力します。'),
 change('js','function startGame() {\n  const mode','function startGame() {\n  const name = document.getElementById("name").value.trim();\n  if (name.length < 1 || name.length > 12) {\n    message.textContent = "1〜12文字で入力してね";\n    return;\n  }\n  document.getElementById("title").textContent = name + "のおやつランド";\n  const mode','不正な入力では、開始する前にreturnで止めます。'),
 change('css','gap: 8px; margin: 12px 0;','gap: 12px; margin: 16px 0;','ボタン同士が近すぎないよう、余白を調整します。')
],[['入力検証','受け取った値が、決めた条件に合うか調べること。'],['trimとlength','trimは前後の空白を取り、lengthは文字列の長さを調べます。'],['||','どちらかの条件が成り立てばtrueになる「または」。']],
 '入力欄のmaxlengthだけに頼らず、JavaScriptでも長さを確かめます。空白だけの入力はtrimで空になります。条件に合わなければ理由を伝えて待機します。入力した文字はtextContentで表示し、HTMLとして実行しません。画面幅を細くし、ボタンと入力欄が読めるかも比べます。',
 {tab:'js',from:'name.length > 12',to:'name.length > 6',predict:'上限を6にしたら、6文字と7文字ではどうなるでしょうか。',result:'6文字は開始でき、7文字は案内が出ます。入力欄の説明とmaxlengthも6へそろえます。'},
 {tab:'js',from:'.value.trim()',to:'.value',symptom:'空白だけの名前で開始できてしまいます。',fix:'trim()で前後の空白を取ってから、長さを検証します。'},
 '空文字・空白だけ・上限ちょうど・上限超えをどう試したかな？ 説明と検証の条件は一致しているかな？');
add(2,'ステージを進め、ルールをまとめてテストする','次のステージを始める関数を作り、値の初期化と引き継ぎを分ける。',[
 change('html','<div class="actions" id="controls">','<p>ステージ：<output id="round">1</output></p>\n<div class="actions" id="controls">\n<button id="nextRound" type="button">次のステージ</button>','ステージ番号と、明示的に次へ進むボタンを追加します。'),
 change('js','let x = 12;','let x = 12;\nlet round = 1;','次へ進んでも残す値を別に覚えます。'),
 change('js','function move(amount) {','function nextRound() {\n  if (score < goal || lives <= 0) return;\n  round = round + 1;\n  goal = goal + 2;\n  score = 0;\n  lives = 3;\n  playing = true;\n  document.getElementById("round").textContent = round;\n  render();\n}\ndocument.getElementById("nextRound").addEventListener("click", nextRound);\nfunction move(amount) {','クリアしたときだけ受け付けます。点数を戻し、ステージと目標を増やします。'),
 change('js','function startGame() {','function startGame() {\n  round = 1;\n  document.getElementById("round").textContent = round;','新しくスタートするときも、ステージ番号を戻します。'),
 change('js','function resetGame() {\n  lives = 3;','function resetGame() {\n  round = 1;\n  document.getElementById("round").textContent = round;\n  lives = 3;','全体のやり直しではステージも1へ戻します。')
],[['初期化','ゲームを始めるときの値へ戻すこと。'],['引き継ぎ','次の場面で使う値を残すこと。ステージ番号は増やし、得点は戻します。'],['境目のテスト','クリア前・クリア直後・やり直し後など、状態が変わる場所を試すこと。']],
 'ステージを進める操作は、難易度を変える操作と違います。「次のステージ」を押したときだけ新しいゲームを始めます。クリア前やゲームオーバー後は次へ進めない条件を書きます。次へ進んだときと、全体をやり直したときに戻す値を表にして確かめます。',
 {tab:'js',from:'goal = goal + 2;',to:'goal = goal + 1;',predict:'目標を増やす幅が1と2では、3ステージ目の目標はどう違うでしょうか。',result:'開始時の目標に、1または2を2回足した値になります。ステージごとの表で予想と比べます。'},
 {tab:'js',from:'score = 0;\n  lives = 3;\n  playing = true;',to:'lives = 3;\n  playing = true;',symptom:'次のステージで前の得点が残り、すぐクリアになります。',fix:'nextRoundでscoreを0へ戻してからrenderします。残す値と戻す値を分けます。'},
 '次へ進むときに残す値・戻す値は何かな？ 開始、設定変更、クリア、次ステージ、全体のやり直しを表にして報告しよう。');
const quizHtml=header('モンスター図鑑クイズ','絵とヒントを見て、仲間の名前を当てよう。')+`<div class="stage"><img class="scene" src="assets/picture-games/forest.png" alt="木と岩がある森"><span id="portrait" class="sprite hero" role="img" aria-label="クイズのモンスター"></span></div>
<p id="question">問題を準備中</p><div id="choices"></div>
<p class="hud">正解：<output id="score">0</output></p>
<p id="message" role="status"></p><button id="next" type="button">次の仲間</button>
</main>`;
work[3]={html:quizHtml,css,js:'// ここに仲間のデータと表示を書く\n'};
add(3,'配列に画像の仲間の名前を並べる','配列と添字を使い、順番に別のデータを表示する。',[
 change('js','// ここに仲間のデータと表示を書く',`const monsters = ["みどり", "あお", "ピンク"];
let index = 0;
function showMonster() {
  document.getElementById("question").textContent = monsters[index];
}
document.getElementById("next").addEventListener("click", function () {
  index = (index + 1) % monsters.length;
  showMonster();
});
showMonster();`,'配列を作り、何番目を出すかをindexで覚えます。')
],[['配列','複数の値を順番に並べて持つ入れ物。[ ]の中へ,で区切って書きます。'],['添字','配列の何番目かを指定する数字。最初は0です。'],['lengthと%','lengthは個数、%は割った余り。最後まで進んだ次を0へ戻すために使います。']],
 '名前を3つの別変数にする代わりに、monstersという配列へまとめます。monsters[0]が最初、monsters[2]が3つ目です。indexを増やすたびに表示を更新します。まだ正解判定は付けず、まずデータを取り出して表示する機能を作ります。',
 {tab:'js',from:'"みどり", "あお", "ピンク"',to:'"みどり", "あお", "ピンク", "きいろ"',predict:'仲間を1つ増やしたら、次のボタンの処理も書き直す必要があるでしょうか。',result:'lengthを使っているので、4つの名前を順に表示して最初へ戻れます。'},
 {tab:'js',from:'monsters[index]',to:'monsters[3]',symptom:'3つしかない配列の4つ目を読み、undefinedと表示されます。',fix:'存在する添字0〜2、または変数indexで取り出します。'},
 '配列の1番目と3番目を取り出す添字は何かな？ 個数を増やしても使える処理になっている理由を説明しよう。');
add(3,'オブジェクトで、画像・名前・ヒントをまとめる','1人分の情報をオブジェクトにまとめ、データに合わせて画像と文章を変える。',[
 change('js','const monsters = ["みどり", "あお", "ピンク"];',`const monsters = [
  { name: "みどり", hint: "葉っぱと同じ色", position: "0% 33.3333%" },
  { name: "あお", hint: "空と同じ色", position: "33.3333% 33.3333%" },
  { name: "ピンク", hint: "花のような色", position: "66.6667% 33.3333%" }
];`,'1つの{ }が1人分。name・hint・positionを同じ仲間の情報としてまとめます。'),
 change('js','  document.getElementById("question").textContent = monsters[index];','  const monster = monsters[index];\n  document.getElementById("question").textContent = monster.name + "：" + monster.hint;\n  document.getElementById("portrait").style.backgroundPosition = monster.position;','配列から選び、.で必要な項目を取り出します。')
],[['オブジェクト','名前付きの項目をまとめる入れ物。{ name: "みどり", ... }の形で書きます。'],['プロパティ','nameやhintなど、オブジェクトにある項目。monster.nameで読みます。'],['画像シート','複数の絵を1枚に並べた素材。positionの値で見せるマスを選びます。']],
 '画像シートは4列×4行です。positionの前の値が横、後ろが縦の位置です。この回では図の対応表の値を使い、位置の計算より「同じ仲間の情報をまとめて使う」ことを学びます。名前だけ変えて画像を変え忘れる問題を、データのまとまりで防ぎます。',
 {tab:'js',from:'hint: "葉っぱと同じ色"',to:'hint: "森でかくれんぼが得意"',predict:'1人分のhintだけ変えたら、他の仲間も変わるでしょうか。',result:'みどりの仲間を表示したときだけ、新しいヒントになります。'},
 {tab:'js',from:'monster.hint',to:'monster.hints',symptom:'ヒントの代わりにundefinedが出ます。',fix:'データにある項目名hintと、読み出す名前を一致させます。'},
 '仲間を追加するなら、どの3項目を用意するかな？ 配列とオブジェクトをどう組み合わせているか説明しよう。');
add(3,'繰り返しで、選択肢のボタンを作る','forとcreateElementで、データの個数だけボタンを作る。',[
 change('js','function showMonster() {',`function makeChoices() {
  const choices = document.getElementById("choices");
  choices.replaceChildren();
  for (let i = 0; i < monsters.length; i = i + 1) {
    const button = document.createElement("button");
    button.textContent = monsters[i].name;
    button.addEventListener("click", function () {
      document.getElementById("message").textContent = monsters[i].name + "を選んだよ";
    });
    choices.append(button);
  }
}
function showMonster() {`,'ボタンを1つ作る処理を、配列の個数だけ繰り返します。'),
 change('js','showMonster();\n','showMonster();\n  makeChoices();\n','次の仲間を表示するとき、選択肢も作り直します。'),
 change('js','\nshowMonster();','\nmakeChoices();\nshowMonster();','最初の表示でも選択肢を作ります。')
],[['for','最初の値・続ける条件・1回後の更新を指定して、処理を繰り返します。'],['createElement','HTML要素をJavaScriptから作ります。作っただけでは画面に載りません。'],['appendとreplaceChildren','appendは子要素を追加し、replaceChildrenは前の子要素を取り除きます。']],
 'HTMLに3つのボタンを手で並べる代わりに、データから作ります。iが0、1、2と変わると、別の名前のボタンになります。繰り返しの中でletを使うので、その回のiを各ボタンが覚えます。作り直す前に中を空にし、ボタンが増え続けないようにします。',
 {tab:'js',from:'i < monsters.length',to:'i < 2',predict:'繰り返す条件を2未満にすると、ボタンはいくつ出るでしょうか。',result:'iが0と1の2回だけ動き、選択肢は2つになります。最後はlengthへ戻します。'},
 {tab:'js',from:'  choices.replaceChildren();',to:'  // choices.replaceChildren();',symptom:'次の仲間を押すたびに選択肢が増え続けます。',fix:'作り直す前にchoices.replaceChildren()を戻します。'},
 '3つ目のボタンを作るとき、iはいくつかな？ ボタンを作る・文字を入れる・画面へ追加する行を示そう。');
add(3,'選んだ答えを比べ、二重得点を防ぐ','正しい添字と回答を比較し、1問につき1回だけ得点する。',[
 change('js','let index = 0;','let index = 0;\nlet score = 0;\nlet answered = false;'),
 change('js','document.getElementById("message").textContent = monsters[i].name + "を選んだよ";','checkAnswer(i);','押した選択肢の番号を、判定する関数へ渡します。'),
 change('js','function showMonster() {','function checkAnswer(choice) {\n  if (answered) return;\n  answered = true;\n  if (choice === index) {\n    score = score + 1;\n    document.getElementById("message").textContent = "正解！";\n  } else {\n    document.getElementById("message").textContent = "答えは" + monsters[index].name;\n  }\n  document.getElementById("score").textContent = score;\n}\nfunction showMonster() {\n  answered = false;\n  document.getElementById("message").textContent = "名前を選ぼう";','答えたかどうかを先に調べ、同じ問題で何度も点が入るのを防ぎます。'),
 change('js','monster.name + "：" + monster.hint','"ヒント：" + monster.hint','名前を隠し、画像とヒントから答える問題にします。')
],[['比較','選んだ番号choiceと、正解の番号indexが同じかを===で調べます。'],['回答済みの状態','answeredで、その問題に既に答えたかを覚えます。'],['二重処理の防止','同じ操作が繰り返されても、1回だけ受け付ける処理。']],
 '正解したときだけ得点を増やします。間違えた後に同じ問題で正解を押しても得点しない、一問一回答の仕様です。「次の仲間」でansweredをfalseへ戻します。画面のボタンを隠すだけでなく、判定関数の先頭にも状態の確認を置きます。',
 {tab:'js',from:'score = score + 1;',to:'score = score + 2;',predict:'正解1問の点数を2にしたら、2回続けて正解したとき何点でしょうか。',result:'2問正解で4点です。同じ問題を2回押しても2点のままであることも確かめます。'},
 {tab:'js',from:'  if (answered) return;',to:'  // if (answered) return;',symptom:'同じ正解を何度も押すと、そのたびに得点が増えます。',fix:'回答済みなら終了する行を戻し、2回押して比べます。'},
 '正解・不正解・同じ選択肢を2回押す場合を比べよう。answeredは、どのタイミングでtrueとfalseになるかな？');
add(3,'乱数で、出題する仲間を選ぶ','Math.randomとMath.floorを組み合わせ、配列の範囲内で番号を選ぶ。',[
 change('js','index = (index + 1) % monsters.length;','index = Math.floor(Math.random() * monsters.length);','0以上・個数未満の小数を作り、小数部分を切り捨てて添字にします。')
],[['乱数','実行するたびに変わる数。Math.random()は0以上1未満の小数を作ります。'],['Math.floor','小数部分を切り捨てます。配列の添字に使う整数を作れます。'],['範囲','個数が3なら、0・1・2のどれかを選びます。3は含めません。']],
 'ランダムは「毎回違う順番を保証する」という意味ではありません。同じ問題が続くこともあります。まずは毎回1つ選ぶ仕組みを作り、10回試した記録を取ります。全問題を重複なく出したい場合は、次回のシャッフルが役立ちます。',
 {tab:'js',from:'Math.random() * monsters.length',to:'Math.random() * 2',predict:'2を掛けると、3人目は選ばれるでしょうか。',result:'0か1だけになるため、添字2の仲間は出ません。個数に合わせてlengthを使います。'},
 {tab:'js',from:'Math.floor(Math.random() * monsters.length)',to:'Math.round(Math.random() * monsters.length)',symptom:'存在しない添字3が出て、画像やヒントが表示できないことがあります。',fix:'切り捨てるMath.floorに戻します。10回だけでなく、式の範囲も説明します。'},
 '3問から選ぶとき、出てよい添字は何かな？ 乱数で同じ問題が続くことと、不具合の違いを説明しよう。');
add(3,'シャッフルして、全問を1回ずつ出す','配列の要素を交換し、順番を混ぜても重複なく出題する。',[
 change('js','let answered = false;',`let answered = false;
const order = [0, 1, 2];
for (let i = order.length - 1; i > 0; i = i - 1) {
  const j = Math.floor(Math.random() * (i + 1));
  const saved = order[i];
  order[i] = order[j];
  order[j] = saved;
}
let turn = 0;
index = order[turn];`,'番号の配列を混ぜます。値を一時的に保存してから入れ替えます。'),
 change('js','index = Math.floor(Math.random() * monsters.length);','turn = turn + 1;\n  if (turn >= order.length) {\n    document.getElementById("message").textContent = "全問終了！ 正解は" + score + "問";\n    document.getElementById("next").disabled = true;\n    return;\n  }\n  index = order[turn];','混ぜた順番を1つずつ取り出し、最後は結果を表示します。')
],[['シャッフル','データを消したり増やしたりせず、順番だけ混ぜること。'],['交換','一時的な変数savedへ片方を保存し、2つの値を入れ替えること。'],['終了条件','最後の添字を超える前に、結果を出して処理を止める条件。']],
 '同じ問題を重複なく出すには、毎回引き直すより、番号を一度混ぜて順に使う方法が分かりやすくなります。i番目と、0〜i番目から選んだj番目を交換します。書く前に0・1・2の紙を並べ、実際に交換すると考えやすくなります。',
 {tab:'js',from:'const order = [0, 1, 2];',to:'const order = [2, 0, 1];',predict:'最初の並びを変えても、3人が1回ずつ出るでしょうか。',result:'混ぜる前の順番が違っても、0・1・2が一つずつ残るので全員が出ます。'},
 {tab:'js',from:'  order[j] = saved;',to:'  order[j] = order[i];',symptom:'同じ問題が重なり、出ない仲間ができます。',fix:'元の片方を覚えたsavedを戻します。3つの番号が1つずつ残るかを確認します。'},
 '乱数で毎回選ぶ方法と、番号を混ぜて順に出す方法は何が違うかな？ 全問終了の手前と最後を試そう。');
const cardsHtml=header('なかよしカード合わせ','カードを2枚開き、同じ絵のペアを探そう。')+'<div id="cards" class="actions"></div>\n<p class="hud">見つけたペア：<output id="score">0</output> / 2</p>\n<p id="message" role="status">カードを選ぼう</p>\n</main>';
work[3]={html:cardsHtml,css,js:'// カードのデータと、めくる処理を書きます。\n'};
add(3,'配列から、画像カードを並べてめくる','データからカードを作り、押された番号の画像を表示する。',[
 change('js','// カードのデータと、めくる処理を書きます。',`const cards = ["ねこ", "ねこ", "恐竜", "恐竜"];
const positions = { "ねこ": "0% 0%", "恐竜": "66.6667% 0%" };
function reveal(index) {
  const face = document.querySelector('[data-card="' + index + '"] .sprite');
  face.style.visibility = "visible";
}
for (let i = 0; i < cards.length; i = i + 1) {
  const button = document.createElement("button");
  button.className = "card";
  button.dataset.card = i;
  button.setAttribute("aria-label", "カード" + (i + 1));
  const face = document.createElement("span");
  face.className = "sprite";
  face.style.backgroundPosition = positions[cards[i]];
  face.style.visibility = "hidden";
  button.append(face);
  button.addEventListener("click", function () { reveal(i); });
  document.getElementById("cards").append(button);
}`,'クイズで使った配列と繰り返しを、カードの生成へ応用します。')
],[['dataset','data-cardのような独自の目印を、JavaScriptから読み書きする仕組み。'],['querySelector','CSSと同じ指定方法で、1つの要素を探します。'],['visibility','hiddenなら画像を見せず、visibleなら見せます。場所の大きさは残ります。']],
 'ここからはクイズとは別のカード作品です。練習コードを新しくし、既に学んだ配列・オブジェクト・繰り返しを使い直します。最初は、押したカードの画像を見せる機能だけ作ります。同じ絵は2枚ずつ並べます。ペア判定は次回に足します。',
 {tab:'js',from:'["ねこ", "ねこ", "恐竜", "恐竜"]',to:'["ねこ", "恐竜", "ねこ", "恐竜"]',predict:'並びを変えたら、同じ絵の場所はどう変わるでしょうか。',result:'番号と画像の対応が変わります。ボタンを作る処理は同じまま使えます。'},
 {tab:'js',from:'positions[cards[i]]',to:'positions[cards[0]]',symptom:'全部のカードがねこの画像になります。',fix:'その回の番号iで取り出すよう戻します。'},
 'カードを4枚作る処理は何回繰り返されるかな？ 3枚目を押したときの番号と表示する絵を説明しよう。');
add(3,'2枚を比べ、一致・不一致の状態を作る','1枚目を覚え、同じカードの二重選択を防いでペアを判定する。',[
 change('js','function reveal(index) {',`let first = null;
let locked = false;
const found = [];
function hide(index) {
  document.querySelector('[data-card="' + index + '"] .sprite').style.visibility = "hidden";
}
function chooseCard(index) {
  if (locked || found.includes(index) || first === index) return;
  reveal(index);
  if (first === null) { first = index; return; }
  if (cards[first] === cards[index]) {
    found.push(first, index);
    first = null;
    document.getElementById("score").textContent = found.length / 2;
    document.getElementById("message").textContent = found.length === cards.length ? "全部そろった！" : "ペアを発見！";
  } else {
    locked = true;
    const previous = first;
    setTimeout(function () {
      hide(previous); hide(index);
      first = null; locked = false;
    }, 800);
  }
}
function reveal(index) {`,'1枚目・操作待ち・見つけた番号を分けて覚えます。'),
 change('js','function () { reveal(i); }','function () { chooseCard(i); }','単に画像を見せる処理から、状態を調べる関数へ登録先を変えます。')
],[['null','まだ選んだものがないことを表す値。カード番号0と区別します。'],['includesとpush','includesは配列に含むかを調べ、pushは末尾へ値を追加します。'],['setTimeout','指定した時間の後に1回だけ処理を実行します。800は800ミリ秒、0.8秒です。']],
 '1枚目は番号を覚えて待ち、2枚目で絵の名前を比較します。不一致なら少し見せてから閉じます。その間の3枚目や同じカード2回押しを受け付けないよう、lockedとfirstを調べます。揃った番号はfoundへ残し、再び点を入れないようにします。',
 {tab:'js',from:'}, 800);',to:'}, 1500);',predict:'見せる時間を1.5秒にすると、遊び心地はどう変わるでしょうか。',result:'不一致の2枚を長く確認できます。その待ち時間に3枚目を押しても開かないことを確かめます。'},
 {tab:'js',from:' || first === index',to:'',symptom:'同じカードを2回押すだけで、ペアになってしまいます。',fix:'1枚目と同じ番号を受け付けない条件を戻します。'},
 '1枚目・2枚目・待ち時間で、どの値が変わるかな？ 一致・不一致・同じカード2回の3パターンを報告しよう。');
const actionHtml=header('ねこのおやつキャッチ','左右へ動き、おやつの落ちる場所を予想しよう。')+`<div class="stage" id="stage">
<img class="scene" src="assets/picture-games/park.png" alt="木と草のある公園">
<span id="player" class="sprite runner" role="img" aria-label="ねこ"></span>
<span id="item" class="sprite falling" role="img" aria-label="落ちるおやつ"></span>
</div>
<p class="hud">得点：<output id="score">0</output> / <span id="goal">5</span>　時間：<output id="time">15</output>秒</p>
<p id="message" role="status">最初は位置を動かす実験から始めます。</p>
<div class="actions"><button id="start" type="button" disabled>スタート</button><button id="left" type="button">← 左</button><button id="right" type="button">右 →</button><button id="pause" type="button" disabled>ひと休み</button><button id="reset" type="button" disabled>やり直す</button></div>
</main>`;
work[4]={html:actionHtml,css,js:'// 座標と移動を、自分で書きます。\n'};
add(4,'座標を使い、画像を左右に動かす','横位置を変数で持ち、画面内に収まる移動処理を作る。',[
 change('js','// 座標と移動を、自分で書きます。',`let x = 50;
function render() {
  document.getElementById("player").style.left = x + "%";
}
function move(amount) {
  x = Math.min(85, Math.max(15, x + amount));
  render();
}
document.getElementById("left").addEventListener("click", function () { move(-8); });
document.getElementById("right").addEventListener("click", function () { move(8); });
// アニメーションを後から追加
render();`,'位置を覚える・計算する・見た目へ出す、の順で書きます。')
],[['横位置x','左からの位置を表す値。50%が横の中央です。'],['相対的な長さ','%なら、画面の幅が変わっても同じ割合の位置になります。'],['中央を基準にした表示','transform: translate(-50%, -50%)で画像の中央を指定位置へ合わせます。']],
 'この回の自分の画面では、左右の位置だけを実装します。スタートと時間は第3回、落下は第4回に追加します。完成見本で遊んだ後、位置を変えるだけなら数行で作れることを確かめましょう。xの値と画像の位置を対応させて予想します。',
 {tab:'js',from:'let x = 50;',to:'let x = 20;',predict:'20%から始めたら、ねこは中央より左右どちらに出るでしょうか。',result:'左寄りに表示されます。値が大きいほど右へ、小さいほど左へ動きます。'},
 {tab:'js',from:'Math.min(85, Math.max(15, x + amount))',to:'x + amount',symptom:'右を繰り返し押すと、ねこが画面の外へ出ます。',fix:'15〜85の範囲に制限する計算を戻します。'},
 '位置の値と画面の位置はどう対応するかな？ 端で止める条件が必要な理由を説明しよう。',{sampleGame:'catch'});
add(4,'キーボードと画面ボタンを同じ移動へつなぐ','入力を分けても、位置と範囲の計算を共通にする。',[
 change('js','// アニメーションを後から追加',`document.addEventListener("keydown", function (event) {
  if (event.key === "ArrowLeft") { event.preventDefault(); move(-8); }
  if (event.key === "ArrowRight") { event.preventDefault(); move(8); }
});
// アニメーションを後から追加`,'既に作ったmoveを、キーからも呼びます。')
],[['入力と処理','どの操作を受け取るかと、何を計算するかを分ける考え方。'],['イベントの情報','関数のeventには、押されたキーなどの情報が入ります。'],['操作テスト','PCのキー・マウス、スマホの指で、同じルールが働くか比べます。']],
 '新しい操作方法を足すときも、座標計算をもう一度書く必要はありません。ゲーム画面を一度押してから、左右キーを試します。スマホでは既にある矢印ボタンを使います。長押しではPCのキーの繰り返しと、指の1回押しで違いがあることも記録します。',
 {tab:'js',from:'event.key === "ArrowRight"',to:'event.key === "d"',predict:'右の操作をdへ変えたら、画面ボタンの動きも変わるでしょうか。',result:'キーボードの登録だけが変わり、画面の右ボタンはそのまま動きます。'},
 {tab:'js',from:'event.preventDefault(); move(-8);',to:'event.preventDefault(); move(8);',symptom:'左キーを押すと右へ進みます。',fix:'左の移動量を-8に戻します。キー名と移動量の両方を見ます。'},
 '入力ごとの処理と共通の計算は、それぞれどこかな？ 右と左の符号を変えると何が変わるかな？');
add(4,'制限時間と、明示的なスタートを作る','setIntervalで時間を減らし、開始前と終了後は処理を止める。',[
 change('html','id="start" type="button" disabled','id="start" type="button"','開始機能を実装するので、スタートを有効にします。'),
 change('js','let x = 50;','let x = 50;\nlet playing = false;\nlet remaining = 15;'),
 change('js','function move(amount) {','function move(amount) {\n  if (!playing) return;'),
 change('js','  document.getElementById("player").style.left = x + "%";','  document.getElementById("player").style.left = x + "%";\n  document.getElementById("time").textContent = remaining;'),
 change('js','// アニメーションを後から追加',`function startGame() {
  remaining = 15;
  playing = true;
  document.getElementById("message").textContent = "おやつをねらおう";
  render();
}
document.getElementById("start").addEventListener("click", startGame);
setInterval(function () {
  if (!playing) return;
  remaining = remaining - 1;
  if (remaining <= 0) {
    playing = false;
    document.getElementById("message").textContent = "時間です。もう一度スタートできるよ";
  }
  render();
}, 1000);
// アニメーションを後から追加`,'1秒ごとの処理は1つだけ登録し、playingの間だけ時間を減らします。')
],[['setInterval','指定した間隔で処理を繰り返す関数。1000ミリ秒は1秒です。'],['開始と登録の違い','タイマーの登録を毎回増やさず、1つのタイマーが動く条件を変えます。'],['終了状態','時間が0になったらplayingをfalseにし、操作を受け付けなくします。']],
 'この回からスタートを押して開始します。開始前は数字を減らさず、何度スタートしてもタイマーを重ねて作らない構造にします。setIntervalの1000は、厳密な時計ではなくブラウザへ依頼する間隔です。裏のタブでは動作が遅くなることがあり、タブ移動への対応は第7回で足します。',
 {tab:'js',from:'remaining = 15;',to:'remaining = 5;',predict:'初期表示とスタート時の値を両方5にしたら、何秒で終了するでしょうか。',result:'約5秒で0になり、操作を受け付けなくなります。初期値と開始時の設定をそろえます。'},
 {tab:'js',from:'  if (!playing) return;\n  remaining',to:'  remaining',symptom:'開始前や終了後も時間が減り続けます。',fix:'タイマーの中でplayingを調べる行を戻します。'},
 'タイマーを登録するタイミングと、ゲームを始めるタイミングはどう違うかな？ 2回スタートしても時間が速く減らないか試そう。');
add(4,'時間差と速さで、おやつを落とす','requestAnimationFrameと経過秒を使い、画面の更新回数に依存しにくい動きを作る。',[
 change('js','let remaining = 15;','let remaining = 15;\nlet itemX = 50;\nlet itemY = 10;\nlet speed = 22;\nlet lastTime = 0;'),
 change('js','  document.getElementById("time").textContent = remaining;','  document.getElementById("time").textContent = remaining;\n  document.getElementById("item").style.left = itemX + "%";\n  document.getElementById("item").style.top = itemY + "%";'),
 change('js','function startGame() {\n  remaining = 15;','function startGame() {\n  itemY = 10;\n  remaining = 15;'),
 change('js','// アニメーションを後から追加',`function animate(time) {
  const dt = Math.min((time - lastTime) / 1000, 0.1);
  lastTime = time;
  if (playing) {
    itemY = itemY + speed * dt;
    if (itemY > 105) itemY = 0;
    // ここで当たり判定
    render();
  }
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);`,'1秒当たりの速さに、前回からの経過秒dtを掛けます。')
],[['requestAnimationFrame','次の画面更新に合わせて処理を呼んでもらう仕組み。'],['dt（時間差）','前の更新から何秒経ったか。ミリ秒の差を1000で割って秒にします。'],['速さ×時間','1秒に22%進む速さで0.1秒経つと、2.2%進みます。']],
 '1回の更新で同じ量を進めるだけだと、端末の更新回数で速さが変わります。経過時間を使って、同じ時間なら同じ程度進むようにします。Math.minで大きすぎる時間差を抑えます。最初は同じ場所から落ち、下を通り過ぎたら上へ戻るだけです。',
 {tab:'js',from:'let speed = 22;',to:'let speed = 11;',predict:'速さを半分にすると、同じ高さまで落ちる時間はどうなるでしょうか。',result:'およそ2倍の時間がかかります。実際に測り、動きを比較します。'},
 {tab:'js',from:'speed * dt',to:'speed',symptom:'1回の更新で大きく進み、一瞬で下へ落ちます。',fix:'1秒当たりの速さへdtを掛ける式を戻します。'},
 'speedとdtはそれぞれ何を表すかな？ 端末の更新回数が違っても速さをそろえるため、何を計算しているかな？');
add(4,'当たり判定で、おやつを取る','位置の差から接触を判定し、1つ取るたびに得点と次の位置を更新する。',[
 change('js','let lastTime = 0;','let lastTime = 0;\nlet score = 0;'),
 change('js','  document.getElementById("time").textContent = remaining;','  document.getElementById("time").textContent = remaining;\n  document.getElementById("score").textContent = score;'),
 change('js','function startGame() {\n  itemY = 10;','function startGame() {\n  score = 0;\n  itemY = 10;'),
 change('js','    // ここで当たり判定',`    if (Math.abs(x - itemX) < 11 && Math.abs(82 - itemY) < 11) {
      score = score + 1;
      itemY = 0;
      itemX = 15 + Math.random() * 70;
    }
    // ここでクリア判定`,'ねこは高さ82%です。横と縦の両方が近いときだけ、おやつを取ります。')
],[['当たり判定','2つのものが触れたかを、位置や大きさの条件で調べること。'],['Math.abs','差の符号を取り除いた大きさを返します。左右どちらから近づいても距離を比べられます。'],['&&','両方の条件が成り立つ場合だけtrueになる「かつ」。']],
 '横だけ近くても、まだ頭の上のおやつを取ったことにはしません。縦の差も調べ、両方が近いときに得点します。取った直後におやつを上へ戻すので、次の更新でも重ねて点が入りません。次に落ちる位置を15〜85%から選びます。',
 {tab:'js',from:'Math.abs(x - itemX) < 11',to:'Math.abs(x - itemX) < 18',predict:'横の許容範囲を広げると、取りやすさはどう変わるでしょうか。',result:'少し離れていても取れるようになります。見た目の接触と不自然にずれない値を選びます。'},
 {tab:'js',from:'      itemY = 0;',to:'      // itemY = 0;',symptom:'1つのおやつが触れている間、何点も入ることがあります。',fix:'取った直後にitemYを0へ戻し、同じおやつを二重に数えないようにします。'},
 '横と縦の条件を両方調べるのはなぜかな？ 1つで何点も入れないため、どの値を変更しているかな？');
add(4,'目標と終了を組み合わせ、境目を調べる','時間切れと目標達成を分け、クリア後に得点や位置が変わらないようにする。',[
 change('js','let score = 0;','let score = 0;\nlet goal = 5;'),
 change('js','  document.getElementById("score").textContent = score;','  document.getElementById("score").textContent = score;\n  document.getElementById("goal").textContent = goal;'),
 change('js','    // ここでクリア判定','    if (score >= goal) {\n      playing = false;\n      document.getElementById("message").textContent = "クリア！ おやつがそろったよ";\n    }','得点の直後に調べます。次の画面更新とタイマーはplayingを見て止まります。')
],[['終了理由','時間切れと目標達成では、同じ停止でも伝える結果が違います。'],['境界','目標の1つ手前・ちょうど・それ以降のような、結果が切り替わる場所。'],['状態の共有','移動・タイマー・アニメーションが同じplayingを見て動作をそろえます。']],
 '1つの処理だけ止めると、終了後も別の処理が動き続けます。移動・時間・落下がplayingを見ていることをたどります。クリアの文章と時間切れの文章を分け、何が起きたかが遊ぶ人に伝わるようにします。目標を一時的に1にすると、クリア後の確認が早くできます。',
 {tab:'js',from:'let goal = 5;',to:'let goal = 1;',predict:'1個取った直後、落下・矢印操作・残り時間はどうなるでしょうか。',result:'クリアして、すべてが止まります。最後は自分が選ぶ目標へ戻します。'},
 {tab:'js',from:'      playing = false;\n      document.getElementById("message").textContent = "クリア',to:'      document.getElementById("message").textContent = "クリア',symptom:'クリアの文章が出ても、おやつと時間が動き続けます。',fix:'目標達成時にplayingをfalseにする行を戻します。'},
 '時間切れとクリアで、同じ処理と違う表示は何かな？ 終了後に3つの動作が止まることを報告しよう。');
add(4,'休憩と再開、タブ移動への対応を作る','進行状況を残した停止と、最初からのやり直しを区別する。',[
 change('html','id="pause" type="button" disabled','id="pause" type="button"'),
 change('js','let playing = false;','let playing = false;\nlet paused = false;'),
 change('js','  if (!playing) return;','  if (!playing || paused) return;','移動の先頭で休憩も確認します。'),
 change('js','  if (!playing) return;\n  remaining','  if (!playing || paused) return;\n  remaining','タイマーも同じ状態を確認します。'),
 change('js','  if (playing) {','  if (playing && !paused) {','落下も止めます。'),
 change('js','function startGame() {\n  score = 0;','function startGame() {\n  paused = false;\n  document.getElementById("pause").textContent = "ひと休み";\n  score = 0;'),
 change('js','requestAnimationFrame(animate);\nrender();','requestAnimationFrame(animate);\ndocument.getElementById("pause").addEventListener("click", function () {\n  if (!playing) return;\n  paused = !paused;\n  this.textContent = paused ? "つづける" : "ひと休み";\n});\ndocument.addEventListener("visibilitychange", function () {\n  if (document.hidden && playing) {\n    paused = true;\n    document.getElementById("pause").textContent = "つづける";\n  }\n});\nrender();','別タブへ移ったときも自動で休憩し、戻っただけでは再開しません。')
],[['休憩','値を初期化せず、更新する処理だけを止めること。'],['!paused','pausedがfalseのときだけ進める条件。'],['visibilitychange','タブが見える・見えない状態へ変わったときのイベント。']],
 '休憩中も最後の時刻を更新しているので、再開時に長い時間が一度に進むことを防げます。得点・位置・残り時間は保持します。スタートは最初から、つづけるは同じ続きからという違いを、遊ぶ人にも説明します。',
 {tab:'js',from:'  if (playing && !paused) {',to:'  if (playing) {',predict:'落下だけ休憩の条件を外したら、何が止まり、何が動くでしょうか。',result:'時間と移動は止まっても、おやつだけ落ちます。同じ状態を各処理で見る必要があります。'},
 {tab:'js',from:'paused = !paused;',to:'paused = true;',symptom:'休憩はできても、つづけるを押して再開できません。',fix:'trueとfalseを切り替える!pausedに戻します。'},
 '休憩とスタートで、保持する値・戻す値は何かな？ 別タブから戻ったとき勝手に動かないか確かめよう。');
add(4,'難易度のデータを作り、やり直しを完成する','速さ・時間・目標をデータでまとめ、設定変更後は待機に戻す。',[
 change('html','<div class="actions"><button id="start"','<label>難易度<select id="difficulty"><option value="easy">練習</option><option value="hard">挑戦</option></select></label>\n<div class="actions"><button id="start"'),
 change('html','id="reset" type="button" disabled','id="reset" type="button"'),
 change('js','function startGame() {\n  paused = false;\n  document.getElementById("pause").textContent = "ひと休み";\n  score = 0;\n  itemY = 10;\n  remaining = 15;',`const modes = {
  easy: { speed: 18, seconds: 30, goal: 3 },
  hard: { speed: 30, seconds: 20, goal: 5 }
};
function prepareGame() {
  const mode = modes[document.getElementById("difficulty").value];
  speed = mode.speed; remaining = mode.seconds; goal = mode.goal;
  x = 50; itemX = 50; itemY = 10; score = 0;
  playing = false; paused = false;
  document.getElementById("pause").textContent = "ひと休み";
  document.getElementById("message").textContent = "スタートを押してね";
  render();
}
document.getElementById("difficulty").addEventListener("change", prepareGame);
document.getElementById("reset").addEventListener("click", prepareGame);
function startGame() {
  prepareGame();`,'準備する関数と、開始する関数を分けます。難易度変更では準備だけ呼びます。'),
 change('js','\nrender();','\nprepareGame();','初回も設定を読み込み、表示と値をそろえます。')
],[['設定のデータ','同じ難易度に属する速さ・時間・目標を、1つのオブジェクトへまとめます。'],['準備と開始','準備は値と表示をそろえる処理、開始は進行を許可する処理です。'],['回帰テスト','変更後、以前できていた操作も引き続き動くか確かめること。']],
 '難易度を変更しても勝手に始まらないようにします。設定値をまとめると、別々の場所で違う数字に変えてしまう問題を減らせます。初回にもprepareGameを呼び、最初の表示から練習の30秒・目標3こへそろえます。',
 {tab:'js',from:'speed: 18, seconds: 30, goal: 3',to:'speed: 12, seconds: 40, goal: 3',predict:'速さと時間を両方変えたら、どちらが遊びやすさに影響したか分かるでしょうか。',result:'原因を比べるには1つずつ変更する方が分かりやすくなります。速さだけ、時間だけを順に試します。'},
 {tab:'js',from:'"change", prepareGame',to:'"change", startGame',symptom:'難易度を変えるだけでゲームが始まります。',fix:'変更時はprepareGameを登録し、スタートだけstartGameへつなぎます。'},
 '練習と挑戦の値を表にしよう。設定変更・スタート・休憩・再開・クリア・時間切れ・やり直しを確かめて報告しよう。');
work[5]=copy(work[4]);
add(5,'遊ぶ人と仕様を決め、作品の入口を作る','作品の目的・操作・クリア条件を言葉にして、作品内へ掲載する。',[
 change('html','<h1 id="title">ねこのおやつキャッチ</h1>','<h1 id="title">森のごちそうレスキュー</h1>','名前は自分で考えます。誰に、どんな楽しさを届けたいかを決めます。'),
 change('html','</main>','<section id="plan"><h2>この作品の遊び方</h2>\n<p>対象：初めて遊ぶ友だち。左右で移動し、落ちるおやつを目標数だけ集めます。</p>\n<p>スタートで開始、ひと休みで停止、つづけるで再開します。</p></section>\n</main>','仕様を文章として書き足します。考えるだけでなく、作品へ実装します。'),
 change('html','src="assets/picture-games/park.png" alt="木と草のある公園"','src="assets/picture-games/forest.png" alt="木と岩がある森"','世界観と画像の説明をそろえます。')
],[['対象','誰に遊んでもらうか。相手によって説明や難しさを変えます。'],['仕様','操作したら何が起き、どうなればクリアするかの約束。'],['制作範囲','最初に完成させる機能を3つほど選び、追加したいものと分けます。']],
 'レベル4で作ったアクションを土台に、ここからは1つのオリジナル作品を8回かけて仕上げます。全く別の大きなゲームへ飛ばず、自分で理解している処理を使います。誰に遊んでほしいか、目標、操作、難しさ、今回完成させる範囲を決めて、作品の遊び方へ書き込みます。',
 {tab:'html',from:'初めて遊ぶ友だち',to:'小さい子と家族',predict:'遊ぶ相手を変えたら、説明・速さ・ボタンのどこを見直すでしょうか。',result:'文字や操作が伝わるか、押しやすいかを考え、必要な変更を制作メモへ加えます。'},
 {tab:'html',from:'id="instructions"',to:'id="title"',symptom:'同じidが2つになり、要素を特定できる名札の約束が崩れます。',fix:'説明の段落はinstructionsに戻し、見出しのtitleと区別します。'},
 '誰に何を楽しんでもらう作品かな？ 必ず完成させる機能3つと、後で追加する機能を分けて説明しよう。',{carryFrom:'web40-l4-08'});
add(5,'難しさの設定を、自分の作品に合わせて設計する','速さ・目標・時間を根拠を持って選び、表示とルールを一致させる。',[
 change('js','easy: { speed: 18, seconds: 30, goal: 3 }','easy: { speed: 14, seconds: 40, goal: 3 }','初めて遊ぶ人に合わせた試作値です。結果を見て自分で選びます。'),
 change('html','<option value="easy">練習</option>','<option value="easy">練習：ゆっくり・3こ</option>','valueは残し、表示する説明を具体的にします。'),
 change('js','let speed = 22;','let speed = 14;','初期値も選んだ設定とそろえます。開始時にはmodesの値を読みます。')
],[['調整の根拠','なんとなく変えるのではなく、遊んだ結果を理由に値を決めます。'],['設定と処理の分離','数値をmodesへまとめ、落下や判定の処理は共通にします。'],['比較条件','速さだけ、時間だけのように、変える条件を一つにすると原因を比べやすくなります。']],
 '同じ人に練習と挑戦を試してもらい、取れた数・残った時間・感想を記録します。数値の大小だけで難しさを決めず、説明や操作の分かりやすさも考えます。変数の初期値と、スタートで読み込む設定値の違いを追い、画面に出す説明もそろえます。',
 {tab:'js',from:'speed: 14, seconds: 40, goal: 3',to:'speed: 20, seconds: 40, goal: 3',predict:'速さだけ上げたら、取れた数や感想はどう変わるでしょうか。',result:'同じ時間・目標で速さの影響を比べられます。試した人の結果を根拠に、採用する値を選びます。'},
 {tab:'js',from:'goal = mode.goal;',to:'goal = 10;',symptom:'練習の説明は3こなのに、実際は10こ必要になります。',fix:'modesからgoalを読む形へ戻し、説明・HUD・クリア条件を一致させます。'},
 '採用する速さ・時間・目標と、その理由を説明しよう。1つずつ比べて分かったことは何かな？',{carryFrom:'web40-l5-01'});
add(5,'残りの目標を見える形で伝える','progress要素と説明文を使い、達成状況を数字以外でも表示する。',[
 change('html','<p id="message"','<label>集めた割合 <progress id="progress" max="5" value="0"></progress></label>\n<p id="message"','進み具合を表す専用のHTML要素を追加します。'),
 change('js','  document.getElementById("goal").textContent = goal;','  document.getElementById("goal").textContent = goal;\n  document.getElementById("progress").max = goal;\n  document.getElementById("progress").value = score;','目標をmax、現在の得点をvalueにそろえます。'),
 change('css','#score { font-size: 26px; }','#score { font-size: 26px; }\nprogress { display: block; width: 100%; height: 24px; accent-color: #267950; }','狭い画面でも横にはみ出さない幅にします。')
],[['progress','どこまで進んだかを表すHTML要素。'],['maxとvalue','maxは最大値、valueは現在の値。目標と得点に対応させます。'],['複数の伝え方','色や棒だけに頼らず、数字や言葉も一緒に使います。']],
 '遊ぶ人が残りの目標を見つけやすいよう、棒の表示を足します。目標を変えても同じ割合を示すには、maxも毎回更新する必要があります。0点・途中・クリアで棒の長さを比べ、やり直しで空へ戻るかを試します。',
 {tab:'js',from:'document.getElementById("progress").max = goal;',to:'document.getElementById("progress").max = 10;',predict:'練習の3こでクリアしたとき、棒はいっぱいになるでしょうか。',result:'最大値10のままだと3/10で止まります。目標を表すgoalへそろえます。'},
 {tab:'js',from:'document.getElementById("progress").value = score;',to:'document.getElementById("progress").value = goal;',symptom:'開始直後から棒がいっぱいです。',fix:'現在の得点scoreをvalueへ入れます。最大と現在の役割を区別します。'},
 'maxとvalueに、どの値を入れるかな？ 目標変更とやり直しで、数字と棒が一致するか説明しよう。',{carryFrom:'web40-l5-02'});
add(5,'自分で決めた追加機能を、1つ実装する','一度だけ使えるボーナスを作り、状態とルールを組み合わせる。',[
 change('html','<button id="pause"','<button id="bonus" type="button">一度だけ・ボーナス2点</button>\n<button id="pause"','遊ぶ人が自分で使う機能を追加します。'),
 change('js','let goal = 5;','let goal = 5;\nlet bonusUsed = false;'),
 change('js','function prepareGame() {','function useBonus() {\n  if (!playing || paused || bonusUsed) return;\n  score = score + 2;\n  bonusUsed = true;\n  document.getElementById("bonus").disabled = true;\n  render();\n}\ndocument.getElementById("bonus").addEventListener("click", useBonus);\nfunction prepareGame() {\n  bonusUsed = false;\n  document.getElementById("bonus").disabled = false;','使用済みを覚え、2回目と休憩中は受け付けません。準備で元に戻します。')
],[['機能の仕様','どの操作で、いつ、何回使え、何が起きるかを決めます。'],['複数のガード','開始前・休憩中・使用済みの条件を、関数の先頭で確かめます。'],['初期化する場所','新しく始めたときに、使用済み状態とボタン表示を一緒に戻します。']],
 '例は一度だけ2点を追加できるボーナスです。これまでの引数・条件分岐・状態を組み合わせて実装できます。自分で別の機能を考える場合も、操作・条件・結果・戻す値を書いてから始めます。目標へ達したかは次の画面更新で判定されるため、押した直後の表示も確かめます。',
 {tab:'js',from:'  score = score + 2;',to:'  score = score + 1;',predict:'ボーナスを1点にすると、使う場面や遊び心地はどう変わるでしょうか。',result:'助けの強さを比較できます。ボタンの「2点」という説明も採用した値へそろえます。'},
 {tab:'js',from:' || bonusUsed',to:'',symptom:'見た目だけを戻すなどしてボタンを呼び直すと、2回目も加点されます。',fix:'関数自身がbonusUsedを確認する条件を戻します。画面の無効化だけに頼りません。'},
 '追加機能は、いつ何回使えるかな？ 開始前・休憩中・使用後・やり直し後の結果を説明しよう。',{carryFrom:'web40-l5-03'});
add(5,'処理を整理し、読める関数へ分ける','判定する関数へ引数を渡し、戻り値を条件として使う。',[
 change('js','function animate(time) {','function touches(ax, ay, bx, by, range) {\n  return Math.abs(ax - bx) < range && Math.abs(ay - by) < range;\n}\nfunction animate(time) {','計算の意味に名前を付け、trueかfalseを返します。'),
 change('js','Math.abs(x - itemX) < 11 && Math.abs(82 - itemY) < 11','touches(x, 82, itemX, itemY, 11)','何を判定しているか読みやすい呼び出しへ変えます。')
],[['戻り値','関数が呼び出し元へ返す値。returnの後ろに返す値を書きます。'],['責任を分ける','判定する関数は判定だけ、表示する関数は表示だけを担当させます。'],['整理と動作変更','コードを整理しただけなら、遊ぶ人から見た動きは同じになるはずです。']],
 '関数名を見て役割が分かるようにし、長い処理から取り出します。touchesは2つの位置と許容範囲を受け取り、接触していればtrueを返します。中で得点を増やさないので、別のものの判定にも使えます。整理前と同じ操作を試し、振る舞いが変わっていないか調べます。',
 {tab:'js',from:'touches(x, 82, itemX, itemY, 11)',to:'touches(x, 82, itemX, itemY, 16)',predict:'関数を整理した後は、どの値を変えると判定範囲を変えられるでしょうか。',result:'最後の引数だけで許容範囲が変わります。整理と難易度変更を分けて確かめます。'},
 {tab:'js',from:'return Math.abs(ax - bx)',to:'Math.abs(ax - bx)',symptom:'関数からtrueが返らず、おやつを取れません。',fix:'判定した結果をreturnで返す行へ戻します。'},
 '引数と戻り値は、それぞれどちら向きに渡る値かな？ 整理した後も同じ動きをするか、前と同じテストを示そう。',{carryFrom:'web40-l5-04'});
add(5,'不具合を再現し、端末と入力のテストをする','設定欄のキー操作とゲーム操作を分け、状態を見て原因を調べる。',[
 change('js','document.addEventListener("keydown", function (event) {','document.addEventListener("keydown", function (event) {\n  if (event.target.matches("input, select, textarea")) return;','設定欄で押した矢印キーを、ゲームの移動が横取りしないようにします。'),
 change('html','<section id="plan">','<details><summary>テストで見る状態</summary><output id="debugState"></output></details>\n<section id="plan">','開いたときに値を読める、小さな確認欄を作ります。'),
 change('js','function render() {','function render() {\n  document.getElementById("debugState").textContent = "進行=" + playing + " / 休憩=" + paused + " / 得点=" + score;','内部の値と見た目を対応させます。公開前は必要な説明だけを残します。')
],[['再現手順','何をどの順にすると不具合が起きるか、他の人も試せる形で書きます。'],['入力先','キーが押された要素。event.targetで分かります。'],['状態の観察','見えない値を一時的に表示すると、予想と違う場所を調べやすくなります。']],
 '不具合は、操作・期待する結果・実際の結果を分けて記録します。たとえば難易度の選択欄で左右キーを押したときに、ゲームまで動くなら入力の受け取り方を直します。PC・320〜375px程度の狭い画面・横向き・Tabキーの操作を試し、休憩ややり直しも再確認します。',
 {tab:'js',from:'"input, select, textarea"',to:'"input, textarea"',predict:'selectを除くと、難易度欄で矢印キーを押したとき何が起きるでしょうか。',result:'ゲームのキー処理が選択操作を横取りします。入力先の違いを確認し、selectを含めます。'},
 {tab:'js',from:'" / 休憩=" + paused',to:'" / 休憩=" + playing',symptom:'休憩の表示に進行中の値が出て、原因を誤解します。',fix:'表示する見出しと、読む変数の対応をpausedへ戻します。'},
 '見つけた不具合を、再現手順・予想・実際・原因・修正後の結果で説明しよう。別の操作も壊れていないかな？',{carryFrom:'web40-l5-05'});
add(5,'HTMLを保存し、先生と公開の手順を学ぶ','作品紹介を付け、単独HTMLの確認と公開前のチェックを行う。',[
 change('html','</main>','<footer><h2>作品紹介</h2><p>制作：ニックネーム／工夫：自分で書いた当たり判定とボーナス</p>\n<a href="#instructions">遊び方へ戻る</a></footer>\n</main>','作品の入口・作者の工夫・遊び方へのリンクを、自分の言葉で追加します。')
],[['HTMLファイル','画面とコードを持つ文書。今回の保存では画像もまとめた1つのファイルになります。'],['公開','URLで他の人が見られる場所へ置くこと。ファイルを保存しただけでは公開されません。'],['ページ内リンク','href="#instructions"なら、同じページのid="instructions"へ移動します。']],
 'まず「HTMLを保存」でファイルを保存し、別のブラウザ画面で開いて画像・操作・やり直しを確認します。公開は先生と行います。先生のGitHubリポジトリで別ブランチを作り、保存したファイルをindex.htmlとして追加→PRで確認→マージ→SettingsのPagesで公開元を設定→Actionsの完了と公開URLを確認、の順です。既に公開設定がある場合は先生の手順を優先します。GitHub公式の公開手順も画面のリンクから参照できます。',
 {tab:'html',from:'href="#instructions"',to:'href="#plan"',predict:'リンク先のidを変えたら、どこへ移動するでしょうか。',result:'作品の仕様と遊び方を書いたplanの場所へ移動します。リンクの表示文字も行き先に合わせます。'},
 {tab:'html',from:'href="#instructions"',to:'href="instructions"',symptom:'ページ内を移動せず、instructionsという別の場所を開こうとします。',fix:'同じページのidへ移るため、先頭の#を戻します。'},
 '端末への保存と公開は何が違うかな？ 保存したファイルで確かめた操作と、先生へ確認する公開手順を説明しよう。',{carryFrom:'web40-l5-06',source:{title:'GitHub Pagesサイトの作成（公式）',url:'https://docs.github.com/ja/pages/getting-started-with-github-pages/creating-a-github-pages-site'}});
add(5,'記録を残し、感想から改善して発表する','例外処理で記録保存に対応し、最終テストと改善内容を作品と一緒に説明する。',[
 change('html','<p class="hud">','<p>この端末のベスト：<output id="best">0</output></p><p id="saveState" role="status"></p>\n<p class="hud">','得点と、端末に残したベストを区別して表示します。'),
 change('js','let bonusUsed = false;','let bonusUsed = false;\nlet best = 0;\ntry {\n  best = Number(localStorage.getItem("my-snack-best") || 0);\n  if (!Number.isFinite(best)) best = 0;\n} catch (error) {\n  document.getElementById("saveState").textContent = "この画面では記録保存を使えません。作品のHTMLを保存して確認します。";\n}'),
 change('js','function render() {','function render() {\n  document.getElementById("best").textContent = best;'),
 change('js','      playing = false;\n      document.getElementById("message").textContent = "クリア',`      playing = false;
      best = Math.max(best, score);
      try { localStorage.setItem("my-snack-best", String(best)); }
      catch (error) { document.getElementById("saveState").textContent = "記録保存を使えません。ゲームは続けて遊べます。"; }
      document.getElementById("message").textContent = "クリア`,'保存に失敗しても、ゲーム全体を止めないようにします。')
],[['localStorage','同じサイト・同じブラウザに値を残す仕組み。他の端末とは共有しません。'],['tryとcatch','失敗する可能性のある処理と、失敗したときの処理を分けます。'],['最終版','テスト結果と改善した理由を残し、他の人へ見せられる状態にした作品。']],
 'この教材の実行画面は隔離されているため、端末への記録保存が使えません。例外を受け止めて遊べることを確認し、保存したHTMLを先生の確認した公開先の同じブラウザで開いて、ベストが再読み込み後も残るか試します。友だちの感想を1つ選んで説明・色・ルールを改善し、もう一度最終HTMLと振り返りを保存して発表します。',
 {tab:'js',from:'Math.max(best, score)',to:'score',predict:'前の記録が5点、今回3点なら、代入する値はどう違うでしょうか。',result:'scoreだけだとベストが下がります。Math.maxなら高い方を残せます。公開先で再読み込みも試します。'},
 {tab:'js',from:'  best = Number(localStorage.getItem("my-snack-best") || 0);',to:'  best = localStorage.getItem("my-snack-best");',symptom:'保存された文字を数値としてそろえる処理がなくなり、値の扱いを誤る原因になります。',fix:'Numberで数値に変換し、Number.isFiniteで使える数かを確かめます。'},
 '企画した楽しさは伝わったかな？ 自分で書いた機能、見つけた不具合、感想からの改善、テスト結果を示し、次に作りたい作品を発表しよう。',{carryFrom:'web40-l5-07'});

export const programmingLesson=id=>PROGRAMMING_COURSE.lessons.find(lesson=>lesson.id===id);
export function programmingPages(lesson){
 const tabName={html:'HTML',css:'CSS',js:'JavaScript'};
 return [
  {title:'今日作るものを見て、予想しよう',minutes:'10分',intro:lesson.goal,steps:[`今回の作品は「${lesson.project}」です。完成後の画像と、今の自分の画面を見比べます。`,lesson.carryFrom?'前回の自分の下書きがあれば引き継ぎます。なければ、この回の練習用の土台を開きます。':'この回までの標準の完成形を土台に用意しています。前の回の自分の下書きは、その回に残っています。',`今回追加する機能を指さし、${lesson.experiment.predict}`,'変える前に、操作したらどうなるか、数字か文章で予想をメモします。'],check:'今日作る機能で、何ができるようになるかな？ 追加する前と後の違いを予想して説明しよう。'},
  {title:'言葉と短いコードを理解しよう',minutes:'10〜15分',intro:lesson.reading,terms:lesson.terms,steps:['「エディターを開く」を押します。見出しをドラッグして移動でき、「最小化」でテキストへ戻れます。',`${[...new Set(lesson.edits.map(e=>tabName[e.tab]))].join('・')}タブの、下に示した「変更前」の箇所を探します。全部のコードを読み直す必要はありません。`,'用語の説明とコードの役割を1つずつ対応させます。分からない言葉は例の行を指さして先生へ聞きます。','入力する記号の半角・引用符・括弧・idのつづりを、例と見比べます。'],check:lesson.terms.map(t=>t.word).join('・')+'は、コードのどこで使われているかな？ その行がすることを、自分の言葉で説明しよう。'},
  {title:'自分で機能を書き足そう',minutes:'20〜25分',intro:lesson.goal,edits:lesson.edits,steps:['変更前のコードを探し、変更後の短いコードを自分で入力します。1か所ずつ反映し、エラーが出たら最後に変えた行を見ます。','「ゲームに反映」を押し、自分の画面で今日の機能を試します。完成見本のコードがエディターに入ることはありません。','変更する前と後の画面を比べ、今回自分で書いた部分が、予想した表示や動作に変わったかを1か所ずつ確かめます。','変更した行を見せ、どの値・どの要素が変わったかを先生か友だちへ説明します。'],check:'書いたコードを1か所示そう。何を入力すると、どの値や表示が変わるか、実際に動かして説明できるかな？'},
  {title:'条件を変えて比べ、不具合を直そう',minutes:'15〜25分',intro:lesson.experiment.predict,experiment:lesson.experiment,debug:lesson.debug,steps:[`${tabName[lesson.experiment.tab]}で、実験の「変更する行」を一度だけ変えます。結果を予想してから反映します。`,'実験結果を、予想・実際・理由の3つでメモします。実験後は実装したコードへ戻します。','不具合の練習は、動くコードをHTMLへ保存してから行います。示した1か所を一時的に壊し、症状を確かめます。','原因のヒントを読み、正しい行へ直して反映します。同じ操作をもう一度試し、他の機能も動くか確認します。'],check:'条件を変えたときと、不具合を直したときの結果を比べよう。原因をどの行で調べ、なぜその修正で直ると考えたかな？'},
  {title:'保存して、作った仕組みを説明しよう',minutes:'5〜15分',intro:'コードだけでなく、予想・テスト・修正した理由を残します。',steps:['実験で壊した箇所を戻し、最初から自分の画面で今日の機能を試します。','エディターの「HTMLを保存」で、画像付きの作品を1ファイルに保存します。ダウンロードしたHTMLを別のブラウザ画面で開いて確認します。','下の振り返りへ、書いたコード・比べた結果・直した不具合を記入し、「ふり返りメモを保存」で残します。','HTMLとメモを先生へ見せます。保存を終えてから、別枠の次の教材へ進みます。'],check:lesson.question}
 ];
}
if(PROGRAMMING_COURSE.lessons.length!==40||COURSE_LEVELS.some(l=>PROGRAMMING_COURSE.lessons.filter(x=>x.level===l.level).length!==8))throw Error('Course must have 5 levels of 8 lessons');
