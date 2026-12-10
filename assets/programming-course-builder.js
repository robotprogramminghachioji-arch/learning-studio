export const cloneCode=source=>({html:source.html,css:source.css,js:source.js});
export const edit=(tab,before,after,why='示した場所を探し、変更前と変更後を見比べます。')=>({tab,before,after,why});
export function lessonBuilder({level,prefix,project,starter}){
 let current=cloneCode(starter);const lessons=[];
 return {lessons,add({title,goal,edits,terms,reading,experiment,debug,question,...options}){
  const number=lessons.length+1,base=cloneCode(current),solution=cloneCode(base);
  for(const e of edits){if(!solution[e.tab].includes(e.before))throw Error(`${prefix}-${number}: missing ${e.before}`);solution[e.tab]=solution[e.tab].replace(e.before,e.after);}
  const id=`${prefix}-${String(number).padStart(2,'0')}`;
  const lesson={id,level,number,title,goal,project,prerequisite:number===1?`レベル${level-1}の作品と振り返り`:`このレベルの第${number-1}回`,starter:base,solution,edits,terms:terms.map(([word,meaning])=>({word,meaning})),reading,experiment,debug,question,...options};lessons.push(lesson);current=solution;return lesson;
 }};
}
