import {practiceFor} from './programming-practice.js?v=e259fdd20526';
import {PROGRAMMING_COURSE,COURSE_LEVELS,PREVIOUS_PROGRAMMING_COURSE,PROJECT_CHOICES} from './programming-course.js?v=e7fcb599c4df';
import {PICTURE_LEVEL1} from './picture-level1-course.js?v=fa1be050978f';
import {assetUrl} from './asset-versions.js?v=35695601d0cf';
import {WEB_COURSE} from './web-course-data.js?v=02eb7bd964d1';
import {PREVIOUS_WEB_TEXT} from './web-course-guide-data.js?v=d3ba59d3cf5c';
export {WEB_COURSE};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const foundationLesson=id=>WEB_COURSE.lessons.find(l=>l.id===id);
export function courseLessonData(entry){
  const {teacherGuide,...lesson}=entry;
  return {...lesson,published:false};
}
export function withCourseTemplates(remote){
  const ids=new Set(remote.map(l=>l.id));
  return [...remote.map(refreshCourseText),...WEB_COURSE.lessons.filter(l=>!ids.has(l.id)).map(l=>({...courseLessonData(l),_template:true}))];
}
// Display revised stock text for already registered lessons. Exact equality
// preserves every teacher edit; this performs no Firestore writes.
export function refreshCourseText(lesson){
  const previous=PREVIOUS_WEB_TEXT[lesson.id],current=foundationLesson(lesson.id);
  if(!previous||!current)return lesson;
  const updated={...lesson};
  for(const field of ['explanation','practice'])if(lesson[field]===previous[field])updated[field]=current[field];
  return updated;
}
export function roadmapHtml(){
 return `<section class="panel web-roadmap-intro"><span class="pill">①から順番に学ぶ / 各コースはレベル1〜5</span><h1>Web開発コース①〜③</h1><p><strong>①で自分で仕組みを書く基礎、②で実用アプリ、③で開発・運用の実践</strong>へ進みます。初めての人は①のレベル1から始めます。</p><ol class="web-course-overview">${WEB_COURSE.roadmap.map((c,i)=>`<li><a href="#web-course-${i+1}"><strong>Web開発コース${esc(c.number)}</strong><span>${esc(c.title)}</span></a><small>${i===0?'全40回・40〜60時間 / 教材あり':'構成と到達目標の案内 / 教材は今後追加'}</small></li>`).join('')}</ol><div class="actions"><button type="button" data-web-start>①のレベル1の教材一覧を開く</button></div><p>①は<strong>5レベル×8回＝全40回</strong>。各回60〜90分の授業枠、各レベル8〜12時間、全体40〜60時間が目安です。画像付きの完成例を見て、本編を一度動かした後に全体を読み、白紙からの実習・発展課題・テストへ進みます。時間は学習の速さに合わせて調整します。②・③の所要時間と回数は教材作成時に設定します。</p></section>`+WEB_COURSE.roadmap.map((c,i)=>`<section id="web-course-${i+1}" class="panel web-roadmap-course"><span class="pill">${esc(c.status)}</span><h2>Web開発コース${esc(c.number)}：${esc(c.title)}</h2><p><strong>対象：</strong>${esc(c.audience)}</p><p><strong>できるようになること：</strong>${esc(c.outcome)}</p><ol class="web-roadmap-levels">${c.levels.map(l=>`<li><h3>レベル${l.level}｜${esc(l.title)}</h3><p>${esc(l.content)}</p>${c.number==='①'?`<p><strong>8回・8〜12時間 / 各回5ページ</strong></p><details class="programming-roadmap-detail" ${l.level===1?'open':''}><summary>このレベルの8回と到達目標を見る</summary><ol class="programming-roadmap-lessons">${PROGRAMMING_COURSE.lessons.filter(x=>x.level===l.level).map(x=>`<li><strong>第${x.number}回｜${esc(x.title)}</strong><p>${esc(x.goal)}</p><p class="programming-practice-overview">基本実習：${esc(practiceFor(x).title)}</p></li>`).join('')}</ol></details><button type="button" class="${l.level===1?'':'ghost'}" data-web-level="${l.level}">レベル${l.level}の教材一覧を開く</button>`:''}</li>`).join('')}</ol>${c.number!=='①'?'<p class="muted">今は構成と到達目標の案内です。受講用の教材は今後追加します。</p>':''}</section>`).join('');
}
export function levelIntro(level){
  const info=WEB_COURSE.levels.find(l=>l.level===Number(level));
  return info?`<div class="web-level-intro"><span class="pill">${WEB_COURSE.lessons.filter(l=>l.level===info.level).length}教材 / 目安${esc(info.duration)}</span><h2>${esc(info.title)}</h2><p>${esc(info.goal)}</p><p><strong>前提：</strong>${esc(info.prerequisite)}<br><strong>完成する作品：</strong>${esc(info.project)}</p></div>`:'';
}
export function programmingLevelHtml(level,legacyHtml){
 const info=COURSE_LEVELS.find(l=>l.level===Number(level)),lessons=PROGRAMMING_COURSE.lessons.filter(l=>l.level===info.level);
 const completed=id=>{try{return [id,...PROJECT_CHOICES.map(p=>id+':'+p.key)].some(key=>localStorage.getItem('learning-studio-web40:r1:'+key+':complete')==='true');}catch{return false;}};
 return `<section class="panel programming-level picture-level-one"><span class="pill">自分で仕組みを書く / このレベルは全8回・各5ページ</span><h1>${esc(PROGRAMMING_COURSE.title)} / レベル${level}</h1><h2>${esc(info.title)}</h2><p>${esc(info.goal)}</p><p><strong>作る作品：</strong>${esc(info.project)}</p><p class="programming-genre">${esc(info.flow)}</p><p><strong>コース①全体：</strong>40回・40〜60時間 ／ <strong>このレベル：</strong>8回・8〜12時間 ／ <strong>1回：</strong>60〜90分</p><section class="picture-course-start" aria-labelledby="pictureStartTitle"><h2 id="pictureStartTitle">レベル${level}は、第1回から始めよう</h2><p>画像付きの完成例を確認し、その回の短いコードを自分で書きます。各回に制作前の基本構造の解説・ひな形と部品で作る基本実習・早くできた人の発展課題があります。</p><button type="button" data-programming-lesson="${lessons[0].id}">レベル${level}・第1回から始める</button><ol><li>1ページ目で完成例を体験する。2ページ目で基本構造・タグ・コメントを読んでから、エディタで場所を探す。3ページ目から入力する。</li><li>3ページ目で本編を動かしたら、4ページ目で構造を読み直し、ひな形と部品を使う基本実習・発展課題へ進む。</li><li>5ページ目でHTMLと振り返りを保存し、緑色の「次の回へ進む」で新しい回を始める。</li></ol></section><h2>このレベルの8回 — 続きから学ぶときは選ぼう</h2><div class="picture-lesson-grid">${lessons.map(l=>`<button type="button" class="picture-lesson-card programming-lesson-card" data-programming-lesson="${l.id}"><img src="${esc(assetUrl('assets/programming-media/thumb-'+l.id+'.webp'))}" alt="${esc(l.title+'：この回で学ぶことの図')}" width="160" height="120" loading="lazy"><span><small>第${l.number}回 / 60〜90分 / 5ページ${completed(l.id)?' / 学習済み':''}</small><strong>${esc(l.title)}</strong><span>${esc(l.goal)}</span><small class="programming-practice-overview">基本実習：${esc(practiceFor(l).title)}</small></span></button>`).join('')}</div><p class="muted tiny">作品・振り返り・学習済みは、このブラウザに保存します。HTMLとメモをファイルで保存して先生に見せましょう。端末間の同期・クラウド提出は行いません。</p><div class="actions programming-level-links">${COURSE_LEVELS.filter(l=>l.level!==info.level).map(l=>`<button class="ghost small" data-web-level="${l.level}">レベル${l.level}の教材一覧</button>`).join('')}</div><details class="web-course-reference"><summary>Web開発コース①〜③の全体を確認する</summary><p>①の全40回から、実用アプリを作る②、開発・運用を実践する③へ進みます。</p><button type="button" class="ghost" data-web-roadmap>Web開発コース①〜③を見る</button></details><details id="legacyWebLevel${level}" class="web-legacy-lessons"><summary>以前の教材・補助教材（旧版）</summary><p>初めて学ぶ人は、上の新しい8回を進めてください。ここでは以前の作品・回答・学習履歴を使えます。</p><details class="previous-programming"><summary>改訂前の40回の教材と下書きを開く</summary><p>以前のレベル2〜5で作った作品を続ける場合はこちらです。以前のコードと説明を一緒に開きます。</p><div class="lesson-list">${PREVIOUS_PROGRAMMING_COURSE.lessons.filter(l=>l.level===info.level).map(l=>`<button type="button" class="ghost" data-programming-lesson="${l.id}" data-edition="1">以前の版・第${l.number}回｜${esc(l.title)}</button>`).join('')}</div></details><div class="lesson-list">${legacyHtml}</div>${info.level===1?`<details><summary>以前の画像ゲーム教材（全6回）</summary><div class="lesson-list">${PICTURE_LEVEL1.lessons.map(l=>`<button type="button" class="ghost" data-picture-lesson="${l.id}">旧版・第${l.number}回｜${esc(l.title)}</button>`).join('')}</div></details>`:''}</details></section>`;
}
export function lessonIntro(lesson){
  const source=foundationLesson(lesson.id);if(!source)return '';
  return `<div class="web-lesson-meta"><p><strong>目安時間：</strong>${esc(lesson.duration||source.duration)} ／ <strong>前提：</strong>${esc(lesson.prerequisite||source.prerequisite)}</p><p>見本を見る → 言葉としくみを知る → 1か所ずつ変える → 動きを確かめる → 結果を振り返る、の順に進めます。</p>${lesson._template?'<p class="notice">先生用の教材見本です。生徒が受講するには「先生用管理」から教材を登録し、確認後に公開してください。</p>':''}<div class="actions"><button type="button" data-course-practice>フローティングエディターを開く</button><button class="ghost" type="button" data-course-check>確認問題へ</button><button class="ghost" type="button" data-web-roadmap>Web開発コース①〜③を見る</button></div></div>`;
}
