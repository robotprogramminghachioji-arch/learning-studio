// Keep the current lesson, answers and floating workspace mounted underneath.
export function openPictureGames(game='catch',lessonId='',onHome=()=>{},reader='games.html'){
 const opener=document.activeElement,dialog=document.createElement('dialog');
 dialog.className='picture-games-dialog';
 const close=document.createElement('button');close.type='button';close.className='picture-games-close';close.textContent=reader==='course.html'?'← 開く前の画面に戻る':'← 教材に戻る';
 const frame=document.createElement('iframe');frame.title=reader==='course.html'?'Web開発コース①の教材':'画像であそぶ・つくる';frame.src=`${reader==='course.html'?'course.html':'games.html'}?game=${encodeURIComponent(game)}${lessonId?'&lesson='+encodeURIComponent(lessonId):''}&embedded=1`;
 dialog.append(close,frame);document.body.append(dialog);
 const onMessage=e=>{if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data?.type==='learning-studio-close-games'){dialog.close();if(e.data.destination==='home')onHome();}};
 window.addEventListener('message',onMessage);close.onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{window.removeEventListener('message',onMessage);dialog.remove();opener?.focus({preventScroll:true});},{once:true});
 dialog.showModal();close.focus();
}
