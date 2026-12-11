import {practiceFor} from './programming-practice.js?v=f17b6e57ee40';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const list=items=>'<ul>'+items.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>';
const outer=`<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8">
    <title>ブラウザのタブに出す作品名</title>
    <style>/* CSSタブで書いた見た目 */</style>
  </head>
  <body>
    <!-- HTMLタブで書く作品の中身 -->
    <script>/* JavaScriptタブで書いた動き */</script>
  </body>
</html>`;
export function practiceHtml(lesson,source){
 const p=practiceFor(lesson),first=lesson.level===1&&lesson.number===1;
 const miniParams=new URLSearchParams({lesson:lesson.id,work:'mini'});if(lesson.projectKey)miniParams.set('project',lesson.projectKey);
 const roles=[['main','作品全体を囲む'],['h1','ページで一番大きい見出し'],['h2','内容ごとの見出し'],['p','文章の段落'],['div','部品をまとめる囲み'],['section','見出しを持つ内容のまとまり'],['img','画像。srcが場所、altが説明'],['span','文章中や絵の小さな部品'],['output','得点などの結果を出す場所'],['button','押して操作する部品'],['ul','箇条書きの囲み'],['li','箇条書きの1項目']];
 const found=roles.filter(([tag])=>new RegExp('<'+tag+'(?:\\s|>)','i').test(source.html));
 return `<section class="after-building"><h3>本編が動いたら、全体を読もう</h3><p>3ページ目の機能を動かし、いったんHTMLを保存してから読みます。ここからは、短い変更の答え合わせを終え、自分で作る実習へ進みます。</p><details class="structure-guide" ${first?'open':''}><summary>HTML全体のしくみと、今の自分のHTMLを読む</summary><div class="document-map" aria-label="保存するHTML全体の構造"><div class="document-root"><strong>html：ページ全体</strong><div><section><strong>head：ページの情報</strong><span>文字コード・タブの作品名・CSS</span></section><section><strong>body：画面に出す中身</strong><span>HTMLタブの作品＋JavaScriptの動き</span></section></div></div></div><p><strong>このエディタのHTMLタブは、bodyの中身を書く場所です。</strong>「HTMLを保存」すると、外側のhtml・head・bodyと、CSS・JavaScriptも付いた1枚のファイルになります。下は構造を読むための省略図です。保存ファイルには画像と実行に必要な処理も入ります。</p><pre><code>${esc(outer)}</code></pre><h4>今の作品で使っているタグ</h4><div class="tag-map">${found.map(([tag,role])=>`<div><code>&lt;${tag}&gt;</code><span>${esc(role)}</span></div>`).join('')}</div><p>要素は「開始タグ＋中身＋終了タグ」で作ります。属性は開始タグの中に書く追加情報です。idは1つの要素を探す名札、classは同じ見た目をまとめて付ける名札です。imgのように終了タグを書かない要素もあります。</p><h4>本編の自分のHTML全体（bodyの中身）</h4><p>外側の囲みから内側へ読み、見出し・説明・画像・操作の場所を探します。字下げをそろえると、どの囲みの中かを追いやすくなります。</p><pre><code id="structureSource">${esc(source.html)}</code></pre><button id="refreshStructure" type="button">本編のHTMLを読み直す</button></details></section>
 <section class="practice-basic"><span class="practice-badge">基本実習｜自分で作る</span><h3>${esc(p.title)}</h3><p><strong>作る場所：</strong>${p.where==='mini'?'別ウィンドウの「白紙からミニ作品を作る」。本編とは別に保存します。':'本編の作品。変更前のHTMLを先に保存しておきます。'}</p><ol>${p.actions.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol>${p.where==='mini'?`<p><a class="mini-tab-link" href="editor.html?${esc(miniParams.toString())}" target="_blank" rel="noopener noreferrer">別タブでミニ作品を作る ↗</a></p><p>別ウィンドウを開けない場合はこちらを使えます。本編のコードはそのまま残します。</p>`:''}<h4>できあがりの条件</h4>${list(p.checks)}<details><summary>手が止まったら、ヒントを読む</summary><p class="practice-hint">${esc(p.hint)}</p></details></section>
 <section class="practice-stretch"><span class="practice-badge">発展課題｜早くできた人へ</span><h3>例を見ずに、さらに作ろう</h3><p>${esc(p.stretch)}</p><h4>確かめる条件</h4>${list(p.stretchChecks)}<p>最初に「何をしたら、どうなるか」を3例決めてから作ります。完成コードの答えは載せていません。調べたことと、自分で考えた部分を分けて説明しましょう。</p></section>
 <section class="practice-record"><label for="practiceNotes">実習メモ：作った機能／試した操作／期待した結果／実際の結果／直したこと<textarea id="practiceNotes" maxlength="10000"></textarea></label><p id="practiceNotesStatus" role="status"></p><p>早くできたら発展課題へ進みます。時間は授業計画の目安です。終わったら待たずに、先生と次に作る機能を選びましょう。</p></section>`;
}
