import {practiceFor} from './programming-practice.js?v=156dd2373980';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const list=(values,tag='ol')=>`<${tag}>${values.map(value=>'<li>'+esc(value)+'</li>').join('')}</${tag}>`;
export function miniAssignmentHtml(lesson,{legacy=false}={}){
 const practice=legacy?null:practiceFor(lesson),assigned=practice?.where==='mini';
 const title=assigned?practice.title:'部品を使って、別の小さな作品を作る';
 const actions=assigned?practice.actions.map(value=>value.replace('本編を保存し、「ひな形でミニ作品を作る」を選びます。','')):[
  'HTMLタブのひな形で、h1の作品名とpの説明を自分の言葉に変えます。',
  '「タグの部品を使う」を開き、HTMLの追加したい場所をクリックしてから部品を挿入します。',
  '「ゲームに反映」で表示を確認し、できたら「HTMLを保存」でファイルへ残します。'
 ];
 const checks=assigned?practice.checks:['作品名と説明が表示される','追加した部品が画面に出る','本編のコードを変えず、別の作品として保存できる'];
 const hint=assigned?practice.hint:'HTMLタブへ書くのはbodyの中身です。mainの閉じタグより前に部品を入れます。タグの文章は自分の言葉に直します。';
 return `<details open class="mini-assignment"><summary>ミニ作品で作るもの・手順</summary>${!assigned?`<aside class="mini-main-notice"><strong>${legacy?'旧版の別練習用の画面です。':'この回の基本実習は「本編の作品」で行います。'}</strong><p>ここは任意のミニ作品用です。基本実習を続けるときは、本編の作品へ戻ります。</p><button id="miniToMain" type="button">本編の作品に戻る</button></aside>`:''}<h2>${esc(title)}</h2><p>本編とは別の下書きです。まず下の手順を読み、ひな形の文字を1か所変えるところから始めましょう。</p><h3>作る手順</h3>${list(actions)}<h3>できあがりの条件</h3>${list(checks,'ul')}<details><summary>手が止まったら、ヒントを読む</summary><p>${esc(hint)}</p></details><p><button id="loadMiniScaffold" type="button">ひな形を読み直す</button></p><p class="mini-template-note">今のコードをひな形へ戻すときは、置き換える前に確認します。残したい作品は先に「HTMLを保存」でファイルへ残してください。</p><p>手順を確認したら、この説明を閉じて下のコードを編集できます。</p></details>`;
}
