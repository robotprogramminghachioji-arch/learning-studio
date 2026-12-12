// Build a static copy: printing must never advance the reader or replace a draft.
export function mountCoursePrint({button,status,beforePrint,getTitle,getPages,getNotes,includeSource=()=>false}){
 let printing=false;
 button.onclick=async()=>{
  if(printing)return;printing=true;button.disabled=true;status.textContent='印刷用の教材を準備しています…';
  let layer;
  const cleanup=()=>{layer?.remove();window.removeEventListener('afterprint',cleanup);printing=false;button.disabled=false;};
  try{
   beforePrint();const title=getTitle(),notes=getNotes();layer=document.createElement('div');layer.id='programmingPrintPages';
   for(const [index,html] of getPages().entries()){
    const sheet=document.createElement('section');sheet.className='programming-print-page';
    const heading=document.createElement('div');heading.className='print-heading';heading.textContent=title+' ／ 教材内 '+(index+1)+' / 5ページ';sheet.append(heading);
    const article=document.createElement('article');article.innerHTML=html;
    // Repeat the review directions, but print the long reference only once.
    if(index===3)article.querySelector('.html-foundations .structure-guide')?.remove();
    for(const source of article.querySelectorAll('.source-guide')){
     if(index===3||!includeSource()){
      const note=document.createElement('p');note.className='print-source-note';note.textContent=index===3?'HTMLファイルの組み立てと、HTML・CSS・JavaScriptが入る場所は、教材内2ページ目の説明を見返しましょう。':'自分のHTMLファイルの全文は、画面上で確認できます。全文も印刷するときは、印刷ボタンの横で「自分のHTMLファイルの全文も付ける」にチェックします。';source.replaceWith(note);
     }
    }
    article.querySelectorAll('textarea').forEach(input=>{const text=document.createElement('div');text.className='print-written-note';text.textContent=notes[input.id]||'（書き込み欄）';input.replaceWith(text);});
    article.querySelectorAll('button,iframe').forEach(el=>el.remove());
    article.querySelectorAll('details').forEach(el=>el.open=true);
    article.querySelectorAll('img').forEach(el=>el.loading='eager');
    article.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    const memo=document.createElement('div');memo.className='print-memo';memo.textContent='確認・修正メモ';
    const closing=document.createElement('div');closing.className='print-closing';const check=article.querySelector('.self-check');if(check)closing.append(check);closing.append(memo);sheet.append(article,closing);layer.append(sheet);
   }
   document.getElementById('programmingPrintPages')?.remove();document.body.append(layer);
   await Promise.all([...layer.querySelectorAll('img')].map(img=>img.decode()));
   window.addEventListener('afterprint',cleanup);
   status.textContent='印刷画面でA4・縦を選びます。PDFにする場合は、送信先から「PDFに保存」を選んでください。';
   window.print();
  }catch{cleanup();status.textContent='印刷用の教材を準備できませんでした。画像が表示されることを確認し、もう一度お試しください。';}
 };
}
