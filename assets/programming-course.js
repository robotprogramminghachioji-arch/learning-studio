// Current course and preserved first edition use different IDs for changed game genres.
import {PROGRAMMING_COURSE as firstEdition,programmingLesson as firstLesson} from './programming-course-v1.js?v=1d5f851b236d';
import {makeSearchCourse} from './programming-search-course.js?v=aae92301c8d9';
import {makeRescueCourse} from './programming-rescue-course.js?v=ee13fcbe3032';
import {makeMazeCourse} from './programming-maze-course.js?v=ab0b87459a86';
import {reviseSeries,verificationFor} from './programming-lesson-copy.js?v=d3c150c9cb0c';
import {reviseLevelOneGame} from './programming-level-one.js?v=45191123ff39';
import {makeProjectCourses} from './programming-project-course.js?v=38aef18a820f';
const old=(level,n)=>firstEdition.lessons.find(l=>l.level===level&&l.number===n);
const search=reviseSeries(makeSearchCourse(old(1,1).starter.css)),rescue=reviseSeries(makeRescueCourse(old(1,1).starter.css)),maze=reviseSeries(makeMazeCourse(old(1,1).starter.css));
export const PROJECT_COURSES=makeProjectCourses({
 rescue:{source:rescue[7].solution,from:rescue[7].id},
 maze:{source:maze[7].solution,from:maze[7].id},
 search:{source:search[7].solution,from:search[7].id},
 action:{source:old(4,8).solution,from:old(4,8).id}
});
export const PROJECT_CHOICES=[
 {key:'action',title:'おやつキャッチ',description:'左右へ動かして、落ちるおやつをキャッチ。速さや助ける機能を工夫しよう。',image:'web40-l4-08'},
 {key:'search',title:'モンスターかくれんぼ',description:'森の場所を選び、かくれたモンスターを探す。回数とヒントを工夫しよう。',image:'web40-search-08'},
 {key:'rescue',title:'恐竜たまごレスキュー',description:'石の道を1歩ずつ進み、星を集めてたまごを助ける。水に入らず進もう。',image:'web40-rescue-08'},
 {key:'maze',title:'宇宙ねこ迷路',description:'壁と宇宙人を避け、星を集めてロケットへ。時間と道を工夫しよう。',image:'web40-maze-08'}
];
export const COURSE_LEVELS=[
 {level:1,title:'HTML・画像・CSSと、初めてのJavaScript',project:'画像付きのおやつ集めゲーム',goal:'タグとidを理解し、変数・関数・クリック処理・条件分岐を自分で書く。',flow:'1つのクリックゲームを8回で育てます。完成ゲームで遊ぶ＋作品名と説明 → 画像 → 色と配置 → 得点 → クリック → クリア → 自分の工夫 → 発表。',sprite:0},
 {level:2,title:'条件と操作で、かくれんぼを作る',project:'モンスターかくれんぼ',goal:'9つの場所を探し、残り回数・難易度・引数・入力チェック・キーとタッチ操作を組み合わせる。',flow:'場所を選んでモンスターを発見するゲームです。おやつをクリックする遊びから、探す場所と残り回数を考える遊びへ進みます。',sprite:4},
 {level:3,title:'配列と繰り返しで、たまごをレスキュー',project:'恐竜たまごレスキュー',goal:'足場の道・星・コースを、配列・オブジェクト・繰り返し・乱数で作る。',flow:'水に入らず、石を1歩ずつ進み、星を集めてたまごを助けます。配列で道を作り、重ならない星の置き方を学びます。',sprite:2},
 {level:4,title:'時間と座標で、宇宙ねこ迷路を作る',project:'宇宙ねこ迷路',goal:'座標・壁・星・ロケットの判定、タイマー・休憩・動く宇宙人を組み合わせる。',flow:'宇宙ねこを上下左右へ動かし、星をそろえてロケットへ。壁と宇宙人の判定、制限時間、休憩・再開を自分で作ります。',sprite:15},
 {level:5,title:'ゲームを選び、自分の作品を仕上げる',project:'おやつキャッチ・かくれんぼ・レスキュー・迷路から選ぶ卒業制作',goal:'遊ぶ人とルールを決め、機能を組み合わせ、不具合を直して保存・公開・改善する。',flow:'4種類から1つを選び、8回かけて自分の作品へ育てます。選んだ種類に合うコードと手順で進みます。全部を作る必要はありません。',sprite:3}
];
const projectGoals=[
 '4種類から作るゲームを1つ選び、遊ぶ人・操作・クリア条件を決める。',
 '選んだゲームの回数・星・時間・速さなどを調整し、説明とルールをそろえる。',
 '選んだゲームの進み具合を、数字と棒の両方で表示する。',
 'ヒント・時間の追加・ボーナスなど、遊ぶ人のための機能を1つ書く。',
 '判定を短い関数へ分け、引数と戻り値を使って整理する。',
 'PCとスマホで試し、値を表示して不具合の原因を調べる。',
 '作品紹介を付けてHTMLを保存し、先生と公開の手順を学ぶ。',
 '記録保存に対応し、感想から改善した作品を発表する。'
];
export const PROGRAMMING_COURSE={...firstEdition,revision:5,duration:'全40回・40〜60時間の授業枠（各回60〜90分：本編・全体解説・実習・発展）',levels:COURSE_LEVELS,lessons:[
 ...reviseLevelOneGame(reviseSeries(firstEdition.lessons.filter(l=>l.level===1))).map(l=>l.number===1?{...l,title:'完成例を見て、HTMLで作品名と説明を作る',reading:'この回の完成例は、作品名と説明文を書いた後の画面です。今日はh1で作品名、pで説明の段落を作ります。1ページ目はレベル1で作る完成ゲームで遊び、作品名と紹介文を見ます。2ページ目で基本構造・閉じタグ・コメントを知り、3ページ目から入力します。画像や得点の処理は、次の回から少しずつ追加します。'}:l),...search,
 ...rescue,...maze,...PROJECT_COURSES.search.lessons.map(l=>({...l,title:l.number===4?'遊ぶ人のための機能を1つ追加する':l.title,goal:projectGoals[l.number-1]}))
]};
export const PREVIOUS_PROGRAMMING_COURSE=firstEdition;
export const previousProgrammingLesson=firstLesson;
export const programmingLesson=(id,project)=>PROJECT_COURSES[project]?.lessons.find(l=>l.id===id)||PROGRAMMING_COURSE.lessons.find(l=>l.id===id);
export const allProgrammingVariants=()=>[...PROGRAMMING_COURSE.lessons.filter(l=>l.level!==5),...Object.values(PROJECT_COURSES).flatMap(p=>p.lessons)];
export const PAGE_PHASES=['見る','しくみ','作る','広げる','まとめ'];
export function programmingPages(lesson,{legacy=false}={}){
 const tabName={html:'HTML',css:'CSS',js:'JavaScript'},first=!legacy&&lesson.level===1&&lesson.number===1;
 return [
  {title:'完成例を見て、今日作るものを知ろう',minutes:'5分',now:first?'このページの完成例を動かしてみます。本編のコードはまだ入力しません。':'完成例を見る時間です。まだエディタを開かず、コードも入力しません。',intro:first?'今日は、ゲームの作品名とゲームの紹介文をHTMLで作ります。画像や得点の処理は、これからの回で少しずつ追加します。':lesson.goal,openingTask:first?'公園の中のおやつを見つけてクリックしてみよう。ねこがおやつへ近づき、1点増えると、次のおやつが別の場所に現れます。5点でクリアです。「やり直す」で、もう一度遊べます。':null,steps:first?['「完成例の画像」で作品名と、ゲームの紹介文がどこにあるか探します。','今日は作品名と説明文を作ることを確認し、「次のページ：しくみ」へ進みます。']:[`「${lesson.project}」の完成例の画像を見ます。`,`今回作ることを読み、完成例の中で「${lesson.goal}」に関係する場所を探します。`,'まだコードは入力しません。「次のページ：しくみ」で言葉とコードの場所を確認します。'],check:first?'作品名と紹介文の場所は見つかったかな？ 見つけたら次のページへ進もう。':'今日は何を作るかな？ 完成例の中で、その場所を確認してから次へ進もう。'},
  {title:legacy?'エディタを開き、コードの場所を探そう':'基本構造を知り、エディタでコードの場所を探そう',minutes:legacy?'5分':first?'10〜15分':'5分（必要なら構造を復習）',now:legacy?'エディタを開き、言葉とコードの場所を確認します。まだ書き換えません。':'先に基本構造・タグ・閉じタグ・コメントを読みます。その後でエディタを開き、コードの場所を確かめます。まだ書き換えません。',intro:lesson.reading,terms:lesson.terms,steps:[(legacy?'':'まず下の基本構造を読み、HTMLタブがbodyの中身を書く場所だと確認します。')+'「エディタを別ウィンドウで開く」を押します。別のモニターへ窓を移して使えます。開けない場合は「画面内で開く」を使います。',`${[...new Set(lesson.edits.map(e=>tabName[e.tab]))].join('・')}タブを開き、下に示したコードと同じ行を見つけます。`,'言葉の説明と、コードの行を見比べます。idは要素に付ける名札です。後の処理やページ内リンクから探す目印になるので、教材で指定されたidは残します。','このページでは入力しません。場所が分かったら「次のページ：作る」へ進みます。'],check:'使うタブと、これから書き換えるコードの場所を見つけられたかな？'},
  {title:'ここから入力！ 自分で機能を作ろう',minutes:'本編の目安10分（できたら次へ）',now:'ここからコードを入力します。1か所書く →「ゲームに反映」→ 自分の画面で確認、の順です。',intro:lesson.goal,edits:lesson.edits,verification:legacy?null:verificationFor(lesson),steps:['エディタを開き、「入力前」と同じコードを探します。「入力するコード」を1か所ずつ自分で書きます。','「ゲームに反映」を押します。「エディタを開き、実際に自分で作る画面」で、変わった表示や操作を確かめます。','動かないときは、最後に入力した行の半角記号・引用符・括弧・idのつづりを見比べます。','示した変更を全部書いたら、今日の機能を試します。完成例の画面を操作しても、自分の作品は変わりません。'],check:'今日書いた行を示し、何が変わったか、自分の画面を動かして説明しよう。'},
  {title:legacy?'条件を変えて比べよう':'構造を読み直し、ひな形と部品で広げよう',minutes:legacy?'15〜25分':first?'基本実習20〜30分＋発展0〜20分が目安':'基本実習30分＋発展0〜30分が目安',now:legacy?'条件を変えて試し、元へ戻します。':'いったん本編を保存します。全体のしくみを読み直し、ひな形と部品を使う基本実習へ。早くできたら発展課題へ進みます。',intro:legacy?'示した条件を変えて結果を比べます。':'ここからは、自分で構成を考えて書く時間です。制作前に学んだ構造の復習→ひな形と部品で基本実習→テスト→発展課題、の順に進めます。',practice:!legacy,experiment:lesson.experiment,debug:lesson.debug,steps:legacy?['動くHTMLを保存します。','条件を変えて試し、元へ戻します。','不具合の原因を調べ、直した結果を見せます。']:['3ページ目の機能が動いたら、いったん本編のHTMLを保存します。','下の「自分のHTML・CSS・JavaScriptを1つにしたファイルを読む」を開きます。エディタのHTML・CSS・JavaScriptは、コードの種類を切り替える3つのタブです。まず、HTMLタブに書いた作品名を、ファイルのbodyの中から探しましょう。','基本実習を自分で作り、3つの完成条件を実際に試します。早くできたら発展課題へ進みます。','書いた機能とテスト結果を実習メモへ残します。さらに条件変更や不具合の練習もできます。'],check:legacy?'条件を変えた結果と直した行を説明しよう。':'基本実習で自分が書いた行を示し、完成条件をどう確かめたか説明しよう。発展に取り組んだ場合は、次に試すことも残そう。'},
  {title:'保存して、作った仕組みを伝えよう',minutes:'10分',now:'作品とメモを保存します。先生に見せたら、緑色の「次の回へ進む」で新しい教材を始めます。',intro:'本編と実習で自分で作った機能・試した結果・直したことを残します。',steps:['実験で一時的に変えた行があれば戻します。本編と基本実習の確認手順を、もう一度試します。','本編のHTMLと、作ったミニ作品のHTMLをそれぞれ保存します。保存したファイルを別のブラウザ画面で開いて確かめます。','基本実習の完成条件を満たしたか、先生に作品で見せます。発展課題は取り組んだ内容も伝えます。下の振り返りに、書いたコード・試した結果・直したことを書き、「ふり返りメモを保存」を押します。','HTMLとメモを先生へ見せます。終わったら、この回の下の緑色のボタンで次の回へ進みます。'],check:lesson.question}
 ];
}
if(PROGRAMMING_COURSE.lessons.length!==40)throw Error('Course needs 40 lessons');
