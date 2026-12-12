import {foundationsHtml} from './programming-foundations.js?v=d92256da2bf1';
import {practiceFor} from './programming-practice.js?v=156dd2373980';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const list=items=>'<ul>'+items.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>';
export function practiceHtml(lesson,source){
 const p=practiceFor(lesson),first=lesson.level===1&&lesson.number===1;
 const miniParams=new URLSearchParams({lesson:lesson.id,work:'mini'});if(lesson.projectKey)miniParams.set('project',lesson.projectKey);
 return `${foundationsHtml(source,{review:true,first})}
 <section class="practice-basic"><span class="practice-badge">基本実習｜部品を使って自分で作る</span><h3>${esc(p.title)}</h3><p><strong>作る場所：</strong>${p.where==='mini'?'別ウィンドウの「ひな形でミニ作品を作る」。開いた窓にも課題・手順・完成条件が表示され、HTMLタブにひな形が入ります。本編とは別に保存します。':'本編の作品。変更前のHTMLを先に保存しておきます。'}</p><ol>${p.actions.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol>${p.where==='mini'?`<p><a class="mini-tab-link" href="editor.html?${esc(miniParams.toString())}" target="_blank" rel="noopener noreferrer">別タブでミニ作品を作る ↗</a></p><p>別ウィンドウを開けない場合はこちらを使えます。本編のコードはそのまま残します。</p>`:''}<h4>できあがりの条件</h4>${list(p.checks)}<details><summary>手が止まったら、ヒントを読む</summary><p class="practice-hint">${esc(p.hint)}</p></details></section>
 <section class="practice-stretch"><span class="practice-badge">発展課題｜早くできた人へ</span><h3>例を見ずに、さらに作ろう</h3><p>${esc(p.stretch)}</p><h4>確かめる条件</h4>${list(p.stretchChecks)}<p>最初に「何をしたら、どうなるか」を3例決めてから作ります。完成コードの答えは載せていません。調べたことと、自分で考えた部分を分けて説明しましょう。</p></section>
 <section class="practice-record"><label for="practiceNotes">実習メモ：作った機能／試した操作／期待した結果／実際の結果／直したこと<textarea id="practiceNotes" maxlength="10000"></textarea></label><p id="practiceNotesStatus" role="status"></p><p>早くできたら発展課題へ進みます。時間は授業計画の目安です。終わったら待たずに、先生と次に作る機能を選びましょう。</p></section>`;
}
