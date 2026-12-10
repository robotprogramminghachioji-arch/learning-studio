import {PICTURE_LEVEL1} from './picture-level1-course.js?v=fa1be050978f';
import {assetUrl} from './asset-versions.js?v=886e7109657b';
import {WEB_COURSE} from './web-course-data.js?v=c445684c502a';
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
  return `<section class="panel web-roadmap-intro"><span class="pill">①から順番に学ぶ / 各コースはレベル1〜5</span><h1>Web開発コース①〜③</h1><p>まず<strong>Web開発コース①のレベル1</strong>から始めます。画像入りの完成ゲームを少しずつ改造し、Web制作の基礎を身に付けます。</p><ol class="web-course-overview">${WEB_COURSE.roadmap.map((c,i)=>`<li><a href="#web-course-${i+1}"><strong>Web開発コース${esc(c.number)}</strong><span>${esc(c.title)}</span></a><small>${i===0?'ここから始める / レベル1は全6回':'①②③の順に進む / 今後の学習予定'}</small></li>`).join('')}</ol><div class="actions"><button type="button" data-web-start>①のレベル1の教材一覧を開く</button></div><p>Web開発コース①は${esc(WEB_COURSE.duration)}。レベル1は下記の新しい6回、レベル2〜5は各6回の登録教材です。②・③の教材は今後追加します。</p></section>`+
    WEB_COURSE.roadmap.map((c,i)=>`<section id="web-course-${i+1}" class="panel web-roadmap-course"><span class="pill">${esc(c.status)}</span><h2>Web開発コース${esc(c.number)}：${esc(c.title)}</h2><p><strong>対象：</strong>${esc(c.audience)}</p><p><strong>できるようになること：</strong>${esc(c.outcome)}</p><ol class="web-roadmap-levels">${c.levels.map(l=>`<li><h3>レベル${l.level}｜${esc(l.title)}</h3><p>${esc(l.content)}</p>${c.number==='①'&&l.level===1?`<p><strong>${esc(PICTURE_LEVEL1.duration)} / 各回5ページ</strong></p><ol class="picture-roadmap-lessons">${PICTURE_LEVEL1.lessons.map(lesson=>`<li><strong>第${lesson.number}回｜${esc(lesson.title)}</strong><p>${esc(lesson.goal)}</p></li>`).join('')}</ol>`:''}${c.number==='①'?`<button type="button" class="${l.level===1?'':'ghost'}" data-web-level="${l.level}">レベル${l.level}の教材一覧を開く</button>${l.level>1?'<p class="muted tiny">先生が確認して公開した教材から学びます。</p>':''}`:''}</li>`).join('')}</ol>${c.number!=='①'?'<p class="muted">今は学習内容の紹介です。受講用の教材は今後追加します。</p>':''}</section>`).join('');
}
export function levelIntro(level){
  const info=WEB_COURSE.levels.find(l=>l.level===Number(level));
  return info?`<div class="web-level-intro"><span class="pill">${WEB_COURSE.lessons.filter(l=>l.level===info.level).length}教材 / 目安${esc(info.duration)}</span><h2>${esc(info.title)}</h2><p>${esc(info.goal)}</p><p><strong>前提：</strong>${esc(info.prerequisite)}<br><strong>完成する作品：</strong>${esc(info.project)}</p></div>`:'';
}
export function pictureLevelOneHtml(legacyHtml){
 return `<section class="panel picture-level-one"><span class="pill">画像ゲームを改造する / 全6回・各5ページ</span><h1>${esc(PICTURE_LEVEL1.title)} / レベル1</h1><p>${esc(PICTURE_LEVEL1.goal)}</p><p><strong>目安：</strong>${esc(PICTURE_LEVEL1.duration)}</p><section class="picture-course-start" aria-labelledby="pictureStartTitle"><h2 id="pictureStartTitle">初めての人は、第1回から始めよう</h2><p>下のボタンを押すと、第1回の学習テキストとゲームが開きます。</p><button type="button" data-picture-lesson="picture-l1-lesson01">第1回「おやつキャッチ」から始める</button><ol><li>学習テキストを読み、書かれた手順を1つずつ試す。</li><li>「次のページ」で、今の回の5ページを順番に読む。</li><li>5ページ目で作品とメモを保存し、「第2回の学習を始める」で次の教材へ進む。</li></ol></section><h2>レベル1の教材一覧 — 第1回から順番に</h2><p>続きから学ぶときは、下の教材カードを選びます。各ゲームの前回の下書きを開けます。</p><div class="picture-lesson-grid">${PICTURE_LEVEL1.lessons.map(l=>{const sprite={catch:0,hide:4,rescue:2,maze:15}[l.game];return `<button type="button" class="picture-lesson-card" data-picture-lesson="${l.id}"><span class="picture-lesson-art" style="background-image:url('${esc(assetUrl('assets/picture-games/sprites.png'))}');background-position:${sprite%4/3*100}% ${Math.floor(sprite/4)/3*100}%" aria-hidden="true"></span><span><small>第${l.number}回 / 60〜90分 / 5ページ</small><strong>${esc(l.title)}</strong><span>${esc(l.goal)}</span></span></button>`;}).join('')}</div><p class="muted tiny">作品はこのブラウザに下書き保存できます。完成したHTMLと各回のふり返りメモを保存して、先生に見せましょう。</p><details class="web-course-reference"><summary>Web開発コース①〜③の全体を確認したいとき</summary><p>①の先に、実用アプリを作る②、開発者として実践する③が続きます。</p><button type="button" class="ghost" data-web-roadmap>Web開発コース①〜③を見る</button></details><details id="legacyWebLevel1" class="web-legacy-lessons"><summary>以前の教材・補助教材（旧版）</summary><p>初めて学ぶ人は、上の第1〜6回を進めてください。ここは以前の教材で学習していた人が使う場所です。保存した作品・回答・学習履歴は引き続き使えます。</p><div class="lesson-list">${legacyHtml}</div></details></section>`;
}
export function lessonIntro(lesson){
  const source=foundationLesson(lesson.id);if(!source)return '';
  return `<div class="web-lesson-meta"><p><strong>目安時間：</strong>${esc(lesson.duration||source.duration)} ／ <strong>前提：</strong>${esc(lesson.prerequisite||source.prerequisite)}</p><p>見本を見る → 言葉としくみを知る → 1か所ずつ変える → 動きを確かめる → 結果を振り返る、の順に進めます。</p>${lesson._template?'<p class="notice">先生用の教材見本です。生徒が受講するには「先生用管理」から教材を登録し、確認後に公開してください。</p>':''}<div class="actions"><button type="button" data-course-practice>フローティングエディターを開く</button><button class="ghost" type="button" data-course-check>確認問題へ</button><button class="ghost" type="button" data-web-roadmap>Web開発コース①〜③を見る</button></div></div>`;
}
