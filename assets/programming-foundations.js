import {assembleDocument,STRUCTURE_OUTLINE} from './programming-document.js?v=6416e6803dfc';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const block=text=>'<pre><code>'+esc(text)+'</code></pre>';
const tags=[
 ['html','ページ全体の外側。lang="ja"は日本語のページだと伝える指定。'],
 ['head','文字コード・タブの名前・見た目など、ページの情報をまとめる場所。'],
 ['meta','文字コードや画面幅などの情報。charset="utf-8"は日本語などの文字を正しく扱う指定。name="viewport"はスマホで画面幅に合わせて表示するための指定。'],
 ['title','ブラウザのタブに出る名前。この教材の保存ファイルでは「わたしのWeb作品」。画面の見出しh1とは別。'],
 ['style','CSSを書く場所。この教材ではCSSタブのコードが入る。'],
 ['body','画面の中身を入れる場所。この教材ではHTMLタブのコードと、動きを担当するscriptが入る。'],
 ['script','JavaScriptを書く場所。この教材ではJavaScriptタブのコードが入る。'],
 ['main','作品の中心となる内容を囲む。htmlやbodyの代わりではなく、bodyの中に置く。'],
 ['h1','ページの大きな見出し。ゲームの作品名などを表示する。'],
 ['h2','内容ごとの見出し。「遊び方」など、まとまりの名前を表示する。'],
 ['h3','h2で分けた内容を、さらに小さく分ける見出し。'],
 ['p','文章の1つの段落。新しい段落を増やすなら、pの組をもう1つ作る。'],
 ['img','画像を表示する。srcは画像の場所、altは画像の内容を伝える文章。'],
 ['div','部品をひとまとめにする囲み。classなどを付けて配置や見た目を整える。'],
 ['span','文章の一部や小さな部品を囲む。このゲームでは画像の一部分を表示する部品にも使う。'],
 ['section','見出しのある内容のまとまりを囲む。'],
 ['button','押して操作するボタン。置いただけでは得点は増えない。計算などはJavaScriptでつなぐ。'],
 ['output','得点など、計算や操作の結果を表示する場所。値の更新はJavaScriptで行う。'],
 ['ul','順番を表す番号がない箇条書きの囲み。中へliを並べる。'],
 ['ol','1、2、3のように順番のある一覧の囲み。中へliを並べる。'],
 ['li','一覧の1項目。ulやolの中へ入れ、項目ごとに開始・終了タグを付ける。'],
 ['details','押すと開閉できる囲み。中にsummaryと、開いたときの内容を入れる。HTMLだけで開閉できる。'],
 ['summary','detailsを開閉するために押す見出し。detailsの最初に入れる。'],
 ['label','入力欄や選択欄が何のためかを表す説明。対応する欄と結び付ける。'],
 ['input','名前などを入力する欄。typeで文字入力などの種類を指定する。'],
 ['select','選択肢から1つ選ぶ欄。中へoptionを並べる。'],
 ['option','selectの中の1つの選択肢。valueはプログラムへ渡す値。'],
 ['nav','移動や操作の案内をまとめる囲み。'],
 ['footer','作品紹介や最後の案内などをまとめる囲み。'],
 ['progress','進み具合を棒で表す。valueが現在の値、maxが最大値。'],
 ['a','リンク。hrefで移動先を指定し、ページ内のidへ移動することもできる。'],
 ['strong','文章の中で特に大切な内容を表す。'],
 ['br','段落を分けず、その場所で改行する。']
];
export const HTML_TAG_ROLES=Object.fromEntries(tags);
const voidTags=new Set(['meta','img','input','br']);
export function foundationsHtml(source,{review=false,first=false}={}){
 const used=new Set([...source.html.replace(/<!--[\s\S]*?-->/g,'').matchAll(/<([a-z][\w-]*)(?:\s|>)/gi)].map(m=>m[1].toLowerCase()));
 const visible=new Set(['html','head','meta','title','style','body','script','main','h1','p','details','summary',...used]);
 const roles=tags.filter(([tag])=>visible.has(tag));
 return `<section class="html-foundations"><h3>${review?'制作前に読んだ構造を、自分のコードで確かめよう':'作る前に知ろう：HTMLファイルの組み立てと、エディタの入力場所'}</h3><p>${review?'2ページ目で学んだ構造を、今の自分の作品で読み直します。これから基本実習へ進みます。':'まず、下の「1枚のHTMLファイルの組み立て」を見ます。ページの情報を書くheadと、画面に表示する中身を書くbodyの位置を確かめましょう。その後でエディタを開きます。まだコードは入力しません。'}</p>
 <details class="structure-guide" ${first?'open':''}><summary>基本構造・タグ・閉じタグ・コメントの説明</summary>
 <div class="document-map" aria-label="1枚のHTMLファイルの組み立て"><div class="document-root"><strong>html：1枚のページ全体</strong><div><section><strong>head：ページの情報</strong><span>meta・title・style</span><b>CSSタブ → styleの中</b></section><section><strong>body：作品の中身</strong><span>main・見出し・段落・画像・操作</span><b>HTMLタブのmain〜/main → bodyの中<br>JavaScriptタブ → scriptの中</b></section></div></div></div>
 <h4>エディタのHTMLタブには、どこを書くの？</h4><p>Learning Studioのエディタを開くと、上に<strong>「HTML」「CSS」「JavaScript」</strong>という3つのボタンがあります。これを「タブ」と呼びます。ボタンを押すと、書くコードを切り替えられます。</p><p><strong>この教材のHTMLタブのコードは、HTMLファイルの中から <code>&lt;main&gt;</code>〜<code>&lt;/main&gt;</code> の部分を取り出したものです。</strong>見出し・文章・画像・ボタンなど、作品の中身を書きます。次の短い例で、入る場所を見てみましょう。</p><div class="html-scope-example"><h4>① HTMLタブに書く部分</h4>${block('<main>\n  <h1>わたしのおやつランド</h1>\n  <p>ねこにおやつを届けるゲームです。</p>\n</main>')}<h4>② 「HTMLを保存」でできるファイル</h4>${block('<!doctype html>\n<html lang="ja">\n  <head>\n    <!-- ページの情報とCSSが入る場所 -->\n  </head>\n  <body>\n    <!-- ここからHTMLタブのコード -->\n    <main>\n      <h1>わたしのおやつランド</h1>\n      <p>ねこにおやつを届けるゲームです。</p>\n    </main>\n    <!-- ここまでHTMLタブのコード -->\n    <script>/* JavaScriptが入る場所 */</script>\n  </body>\n</html>')}<p>①と②の <code>&lt;main&gt;</code>〜<code>&lt;/main&gt;</code> は同じ内容です。②は入る位置を見るため、headの中を省略しています。保存時には、Learning Studioが外側のhtml・head・bodyなどを付けます。CSSタブのコードはstyleの中へ、JavaScriptタブのコードはscriptの中へ入ります。下の「共通の基本構造」には、headの中も載せています。</p></div><h4>共通の基本構造（中身を短く示した図）</h4>${block(STRUCTURE_OUTLINE)}
 <p>main・h1・pは、HTMLタブへ書く場所の例です。外側のdoctype・html・head・bodyやstyle・scriptの囲みは、教材が用意します。<strong>この外側全体をHTMLタブへ貼り付ける必要はありません。</strong></p>

 <h4>開始タグ・終了タグ（閉じタグ）・中身</h4>${block('<p>ありがとう！</p>')}<p><code>&lt;p&gt;</code>が開始タグ、<code>ありがとう！</code>が中身、<code>&lt;/p&gt;</code>が終了タグです。<strong>終了タグは / を付け、開始タグと同じ名前にします。</strong>pで始めたら/pで閉じます。img・meta・input・brには終了タグを書きません。</p>
 <h4>囲みの中へ入れるときは、内側から閉じる</h4>${block('<main>\n  <p>ねこにおやつを届けよう。</p>\n</main>')}<p>mainを開く → pを開く → pを閉じる → mainを閉じる、の順です。行の頭に空白を入れる「字下げ」で、どの囲みの中かを見やすくします。空白だけでタグが閉じることはありません。</p>
 <h4>属性：開始タグに付ける追加の指定</h4>${block('<p id="instructions" class="guide">ゲームの紹介文</p>')}<p>id="instructions"は1つの要素を探す名札、class="guide"は同じ見た目をまとめる名札です。<code>名前="値"</code>の形で、半角の引用符を使います。idは画面に出る文章ではありません。同じidを同じ作品に2つ付けません。</p>
 <h4>コメント：画面には出ない、人のためのメモ</h4>${block('<!-- HTMLのメモ：この囲みの中は画面に出ません -->\n\n/* CSSのメモ：色や配置の理由を書きます */\n\n// JavaScriptのメモ：この行の残りは実行しません\n/* JavaScriptでは複数行のメモも書けます */')}<p>HTMLは<code>&lt;!--</code>から<code>--&gt;</code>まで、CSSは<code>/*</code>から<code>*/</code>までがコメントです。JavaScriptの<code>//</code>はその行の終わりまでです。<strong>タブによってメモの書き方が違います。</strong>コードをコメントの囲みへ入れると、その部分は表示・実行されません。閉じ忘れると、続く内容までメモとして扱われることがあります。</p>
 <details class="tag-reference"><summary>図と今の作品に出てくるタグを調べる</summary><p>全部を暗記する必要はありません。今日使うタグを探し、役割と閉じ方を見返しましょう。</p><p><code>&lt;!doctype html&gt;</code>は「HTMLの文書です」という宣言です。タグではなく、閉じる記号も付けません。</p><div class="tag-map">${roles.map(([tag,meaning])=>`<div><code>&lt;${tag}&gt;${voidTags.has(tag)?'':` … &lt;/${tag}&gt;`}</code><span>${esc(meaning)}</span><small>${voidTags.has(tag)?'終了タグなし':'開始と終了の組で使う'}</small></div>`).join('')}</div></details>
 </details>
 <details class="source-guide"><summary>自分のHTML・CSS・JavaScriptを1つにしたファイルを読む</summary><p>ここには、エディタのHTMLタブ・CSSタブ・JavaScriptタブに今入っているコードを、1つのHTMLファイルにしたものを表示します。まず下の「HTMLタブに書くコードだけを見る」を開き、自分の作品名を探します。次に、このファイルのbodyの中にも同じ作品名があることを確かめましょう。</p><pre><code id="structureSource">${esc(assembleDocument(source))}</code></pre><details open class="html-tab-source"><summary>HTMLタブに書くコードだけを見る（bodyの中身）</summary><pre><code id="bodySource">${esc(source.html)}</code></pre></details><button id="refreshStructure" type="button">エディタの最新コードで表示を更新</button><p>「HTMLを保存」するファイルも、この基本構造を使います。保存時には、画像をファイルへ埋め込むための置き換えと、エラー表示・実行画面の高さ調整・安全な実行設定が追加されます。これらの補助処理は構造図では省略しています。基本のタグと、HTML・CSS・JavaScriptが入る場所は同じです。</p></details>
 </section>`;
}
