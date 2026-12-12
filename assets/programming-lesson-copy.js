// Amend authored teaching copy without changing the mechanics or first-edition archives.
const clone=value=>JSON.parse(JSON.stringify(value));
const oldIntro='ねこにおやつを届けよう。遊び方をこれから作ります。';
const newIntro='ねこにおやつを届けるゲームです。';
const oldMessage='作った機能を、ここで確かめよう。';
const intro=html=>html.match(/<p id="instructions">([\s\S]*?)<\/p>/)?.[1]||'';
const paragraph=text=>'<p id="instructions">'+text+'</p>';
function clean(value){if(typeof value==='string')return value.replaceAll(oldIntro,newIntro).replaceAll(oldMessage,'');if(Array.isArray(value))return value.map(clean);if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,clean(v)]));return value;}
const instructions={
 1:[
  'ねこと一緒に、おやつを集めるゲームを作ろう。',
  'ねこと一緒に、おやつを集めるゲームを作ろう。',
  'ねこと一緒に、おやつを集めるゲームを作ろう。',
  'この回は、見出しとボタンの見た目を作ります。ボタンを押して得点を増やす処理は、第5回で追加します。',
  'この回は、変数の値を得点欄に表示します。ボタンを押して得点を増やす処理は、第5回で追加します。',
  '「おやつを集める」を押すと1点増えます。この回ではまだ終了しません。クリアとやり直しは第6回で追加します。',
  '「おやつを集める」を押すと1点増えます。5点でクリアです。「やり直す」で0点に戻ります。',
  '「おやつを集める」を押すと1点増えます。5点でクリアです。「やり直す」で0点に戻ります。',
  '「おやつを集める」を押すと1点増えます。5点でクリアです。「やり直す」で0点に戻ります。'
 ],
 2:[
  'この回では、スタートと場所1を開く処理を作ります。まだ場所を開くことはできません。',
  '「スタート」を押し、左上の場所1か「場所1をさがす」を押します。1ぴき見つけると、この回はクリアです。ほかの場所は次回に追加します。',
  '「スタート」を押し、角や耳を目印に9つの場所を押して3びきを探します。「場所1をさがす」は左上だけを開くボタンです。',
  '「スタート」を押し、9つの場所から3びきを探します。草だけの場所を開くとチャンスが1回減り、0で終了します。「場所1をさがす」は左上を開きます。',
  'むずかしさを選び、「スタート」を押します。9つの場所から3びきを探します。草だけならチャンスが減ります。「場所1をさがす」は左上を開きます。'
 ],
 3:[
  'この回では、配列で石の道をつなぎます。星の収集とたまごの救出判定は、第4回で追加します。',
  '「スタート」を押し、今いる場所の上下左右にある石を1歩ずつ押して進みます。水には入れません。この回では星は集められず、たまごに着いても終了しません。',
  '「スタート」を押し、上下左右の石を1歩ずつ押して進みます。名前と必要な星の数をデータから表示します。星の収集と救出判定は第4回で追加します。',
  '「スタート」を押し、上下左右の石を1歩ずつ押して進みます。足場はプログラムの繰り返しで並べています。星の収集と救出判定は、次回に追加します。'
 ],
 4:[
  'この回では、宇宙ねこの横と縦の位置を変える処理を作ります。',
  '「スタート」を押し、画面の矢印ボタンで宇宙ねこを1マスずつ動かします。壁で止まる処理は第3回、星を集める処理は第4回、ゴール判定は第5回で追加します。',
  '「スタート」を押し、画面のボタンか矢印キーで1マスずつ動かします。この回では壁を通り抜けます。壁の判定は次回、星の収集とゴール判定はその後に追加します。',
  '「スタート」を押し、画面のボタンか矢印キーで動かします。壁には入れません。星の収集は次回、ゴール判定は第5回で追加します。',
  '「スタート」を押し、壁を避けて星を3こ集めます。同じ星を2回数えません。この回ではロケットに着いても終了しません。ゴール判定は次回に追加します。'
 ]
};
const checks={
 1:[
  ['自分で入力した作品名が、画面の見出しに表示されることを確かめます。','追加したpの文章が、見出しの下で1つの段落として表示されることを確かめます。画像や得点は変わりません。'],
  ['追加した紹介画像が表示されることを確かめます。','追加した紹介画像とゲームの背景が別々に表示され、srcとaltが紹介画像の内容に合うことを確かめます。'],
  ['見出しの色と大きさ、ボタンの色を確かめます。','この回ではボタンを押しても得点は増えません。クリックの処理は第5回に作ります。'],
  ['「ゲームに反映」を押すと、scoreに入れた数字が得点欄へ出ることを確かめます。','0を3へ変えた場合も試します。この回ではボタンのクリックで加点しません。'],
  ['「おやつを集める」を1回押し、0点から1点になることを確かめます。','3回押して3点になることを確かめます。クリアとやり直しは、次回に作ります。'],
  ['5回押すとクリアし、その後はボタンを押せないことを確かめます。','「やり直す」で0点に戻り、もう一度加点できることを確かめます。'],
  ['自分で変えた作品名・説明・配色を画面で確認します。','公園のおやつを押すたびに、ねこが近づき、次のおやつが別の場所に現れることを確かめます。目標を変えた場合は、遊び方の数も一致させます。'],
  ['0点・目標の1つ手前・クリア・やり直しを順に試します。','保存したHTMLを別の画面で開き、画像と操作が動くことを確かめます。']
 ],
 2:[
  ['スタート前は場所を開けないことを確かめます。','スタート後に場所1を開き、1ぴきでクリアすることを確かめます。'],
  ['スタート後、異なる場所を押して、それぞれが開くことを確かめます。','同じ場所をもう一度押しても、発見数が増えないことを確かめます。'],
  ['草だけの場所ではチャンスが減り、発見した場所では減らないことを確かめます。','チャンスが0になった後は探せないことを確かめます。'],
  ['練習では5回、挑戦では3回のチャンスから始まることを確かめます。','設定を変えただけでは始まらず、スタートを待つことを確かめます。'],
  ['矢印キーで選択枠を動かし、Enterでその場所を開きます。','四隅から盤の外へ枠が出ないことを確かめます。'],
  ['画面の矢印で選択枠を動かし、「選んだ場所をさがす」で開きます。','キーと画面のボタンが、同じ移動の処理を使うことを確かめます。'],
  ['空白だけの名前では始められず、1〜12文字の名前なら始められることを確かめます。','名前の入力中に矢印キーでゲームの枠が動かないことを確かめます。'],
  ['クリア前に「次のステージ」を押しても進まないことを確かめます。','クリア後に次へ進み、発見数・チャンス・かくれ場所の配置が更新されることを確かめます。']
 ],
 3:[
  ['スタート後に石の道を1歩ずつ進み、水には入れないことを確かめます。','この回では星を取れず、たまごに着いても終了しません。道がつながるかを確認します。'],
  ['missionのnameを変えると、見出しが変わることを確かめます。','goalは必要数の表示です。星の収集と救出の処理は第4回に作ります。'],
  ['足場ボタンが15こ並び、表示は1〜15、コードの番号は0〜14であることを確かめます。','配列にある石だけを通れることを確かめます。星はまだ収集しません。'],
  ['同じ星の場所を往復しても、二重に加点されないことを確かめます。','星を3こ集め、たまごに着くとクリアすることを確かめます。'],
  ['スタートし直し、1この星が道の途中に置かれることを確かめます。','同じ場所へ続けて出る場合もあります。毎回別の場所になるとは限りません。'],
  ['3この星が重ならず、水にも置かれないことを確かめます。','3こ集めてたまごへ進み、クリアできることを確かめます。'],
  ['2つのコースを選び、それぞれの道と星の配置を確かめます。','設定だけでは動き出さず、スタートを待つことを確かめます。'],
  ['足場のクリック・矢印キー・画面の矢印で、同じ移動ができることを確かめます。','水・二重加点・設定変更・クリア後を試し、保存した作品でも確認します。']
 ],
 4:[
  ['スタート後に画面の矢印で上下左右へ1マスずつ動かします。','この回では壁を通り抜けます。星の収集とゴール判定も、まだありません。'],
  ['矢印キーと画面のボタンで、同じ方向へ1マス動くことを確かめます。','壁の判定は次回に追加します。この回は、移動の向きと範囲を確認します。'],
  ['右を2回押し、2番の壁で止まることを確かめます。','星の上を通っても、まだ得点は増えません。収集する処理は次回に作ります。'],
  ['星を1つ取って往復し、同じ星で加点されないことを確かめます。','この回ではロケットへ着いても終了しません。必要な星の収集を確認します。'],
  ['星が足りない到着と、3こ集めた到着を比べます。','クリア後は動けず、やり直すと最初の位置と0点へ戻ることを確かめます。'],
  ['開始前は時間が減らず、スタート後は1秒ずつ減ることを確かめます。','時間切れとクリア後に、時間と移動が止まることを確かめます。'],
  ['休憩中に時間と移動が止まり、再開すると同じ位置から続くことを確かめます。','別のタブへ移ると休憩し、戻っただけでは再開しないことを確かめます。'],
  ['ねこが動いて会う場合と、宇宙人が動いて会う場合を両方試します。','出会うとねこの位置だけが戻り、星は残ること、休憩と終了で宇宙人も止まることを確かめます。']
 ]
};
export function verificationFor(lesson){
 if(lesson.level!==5)return checks[lesson.level][lesson.number-1];
 const kind=lesson.projectKey;
 const feature={search:'ヒントを使う前・使った後・やり直した後を試し、1回だけ使えることを確かめます。',rescue:'次の足場のヒントが1回だけ出て、やり直すと枠と使用済みの状態が戻ることを確かめます。',maze:'開始前・プレイ中・休憩中・終了後で時間追加を試し、プレイ中に1回だけ5秒増えることを確かめます。',action:'開始前・プレイ中・休憩中・終了後でボーナスを試し、プレイ中に1回だけ2点増えることを確かめます。'};
 return [
 ['作品名と、遊ぶ人・操作・クリア条件が自分の文章で表示されることを確かめます。','ゲームのルールをまだ変えていない場合は、説明も元のルールと合わせます。'],
 ['変更した設定の値と、実際の表示・終了条件を照合します。','やり直した場合も、選んだ設定で始められることを確かめます。'],
 ['最初・途中・目標到達で、数字と棒の進み具合が一致することを確かめます。','やり直した場合に、棒も最初の状態へ戻ることを確かめます。'],
 [feature[kind], '基本実習で別の機能も作った場合は、その開始・終了・やり直しも確認します。'],
 ['整理する前と同じ操作を行い、判定結果が変わらないことを確かめます。','関数が受け取る値と返す値を、コードの行で示します。'],
 ['操作した後で「今の値を表示」を押し、その時点の値と画面を比べます。','確認欄は押した瞬間の値です。別の操作の後は、押し直して読みます。'],
 ['作品紹介と、遊び方へ戻るページ内リンクを確認します。','保存したHTMLを別の画面で開き、画像と操作を確かめます。公開は先生と行います。'],
 ['教材の隔離された画面では記録保存できない案内が出ても、ゲームを続けられることを確かめます。','再読み込み後の記録は、先生が確認した保存HTMLや公開先で確かめます。']
 ][lesson.number-1];
}
export function reviseSeries(rawLessons){
 let previous;return rawLessons.map(raw=>{
  const lesson=clean(clone(raw));
  if(raw.level===1){lesson.reading=lesson.reading.replaceAll('>遊び方</p>','>ゲームの紹介文</p>').replaceAll('「遊び方」が表示文章','「ゲームの紹介文」が表示文章');lesson.terms=clean(lesson.terms).map(t=>({...t,meaning:t.meaning.replace('遊び方の段落の名前','説明の段落の名前')}));}
  if(raw.level===2&&raw.number===1)lesson.reading=lesson.reading.replace('ここからは落ちるおやつではなく、','レベル1のおやつ集めに続き、ここからは');
  if(raw.level===2&&raw.number===2){lesson.experiment.predict='下の「場所1をさがす」の呼び出し先をinspect(4)へ変えると、どこを開くでしょうか。';lesson.experiment.result='中央の場所5（番号4）を開きます。実験中はボタン名と動きが一致しません。試した後はinspect(0)へ戻します。';}
  lesson.previousCode={starter:clone(raw.starter),solution:clone(raw.solution)};
  const before=previous?clone(previous.solution):clean(clone(raw.starter));
  const oldBefore=intro(raw.starter.html),oldAfter=intro(raw.solution.html),beforeIntro=intro(before.html);
  if(!previous){const first=instructions[raw.level]?.[0];if(first)before.html=before.html.replace(paragraph(beforeIntro),paragraph(first));}
  lesson.starter=before;const currentIntro=intro(before.html);
  const afterIntro=instructions[raw.level]?.[raw.number]??oldAfter;
  const candidate=clone(before),edits=[];
  for(const original of lesson.edits){
   const e={...original};if(e.tab==='html'){
    if(oldBefore&&e.before.includes(oldBefore))e.before=e.before.replaceAll(oldBefore,currentIntro);
    if(oldAfter&&e.after.includes(oldAfter))e.after=e.after.replaceAll(oldAfter,afterIntro);
   }
   if(!candidate[e.tab].includes(e.before))throw Error('Guidance patch missing: '+raw.id+' '+e.before);
   candidate[e.tab]=candidate[e.tab].replace(e.before,e.after);edits.push(e);
  }
  const current=paragraph(intro(candidate.html)),wanted=paragraph(afterIntro);
  if(current!==wanted){edits.push({tab:'html',before:current,after:wanted,why:'この回で動く操作に合わせて、説明の段落を整えます。id="instructions"の名札は残します。'});candidate.html=candidate.html.replace(current,wanted);}
  if(raw.level===2){
   const label=raw.number<=4?'場所1をさがす':'選んだ場所をさがす';
   const currentButton=candidate.html.match(/<button id="open"[^>]*>[\s\S]*?<\/button>/)?.[0];
   const wantedButton=currentButton?.replace(/>[^<]*<\/button>/,'>'+label+'</button>');
   if(currentButton&&currentButton!==wantedButton){edits.push({tab:'html',before:currentButton,after:wantedButton,why:'ボタンが開く場所に合わせて、ボタンの文字もそろえます。'});candidate.html=candidate.html.replace(currentButton,wantedButton);}
  }
  lesson.edits=edits;lesson.solution=candidate;
  if(JSON.stringify(raw.solution)!==JSON.stringify(candidate))lesson.mediaId=`web40-copy-l${raw.level}-${String(raw.number).padStart(2,'0')}`;
  lesson.verification=verificationFor(lesson);previous=lesson;return lesson;
 });
}
export function upgradeAuthoredDraft(source,lesson){
 const earlier=lesson.earlierRevisionCode;
 if(earlier)for(const phase of ['solution','starter'])if(['html','css','js'].every(k=>source[k]===earlier[phase][k]))return clone(lesson[phase]);
 const next=clone(source);next.html=next.html.replaceAll('<p>'+oldIntro+'</p>','<p>'+newIntro+'</p>').replaceAll(oldMessage,'');
 const originals=lesson.previousCode;
 if(originals){
  for(const phase of ['solution','starter']){
   const old=originals[phase],updated=lesson[phase];
   if(source.js===old.js&&intro(next.html)===intro(old.html)){
    const required=[...updated.html.matchAll(/<button[^>]+id="([^"]+)"/g)].map(m=>m[1]);
    if(required.every(id=>next.html.includes('id="'+id+'"'))){
     next.html=next.html.replace(paragraph(intro(old.html)),paragraph(intro(updated.html)));
     const oldButton=old.html.match(/<button id="open"[^>]*>[\s\S]*?<\/button>/)?.[0],newButton=updated.html.match(/<button id="open"[^>]*>[\s\S]*?<\/button>/)?.[0];
     if(oldButton&&newButton)next.html=next.html.replace(oldButton,newButton);
    }
    break;
   }
  }
 }
 return next;
}
