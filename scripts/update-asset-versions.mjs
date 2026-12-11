import {PROGRAMMING_COURSE,PREVIOUS_PROGRAMMING_COURSE,allProgrammingVariants} from '../assets/programming-course.js';
import {readFile,writeFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const check=process.argv.includes('--check');
const hash=content=>createHash('sha256').update(content).digest('hex').slice(0,12);
function imageDimensions(bytes){
  if(bytes.readUInt32BE(0)===0x89504e47)return {width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20)};
  if(bytes[0]===0xff&&bytes[1]===0xd8){
    const frameMarkers=new Set([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf]);
    let offset=2;
    while(offset+9<bytes.length){
      if(bytes[offset]!==0xff){offset++;continue;}
      const marker=bytes[offset+1];offset+=2;
      if(marker===0xd8||marker===0xd9||marker===0x01||(marker>=0xd0&&marker<=0xd7))continue;
      if(offset+2>bytes.length)break;
      const length=bytes.readUInt16BE(offset);
      if(length<2||offset+length>bytes.length)break;
      if(frameMarkers.has(marker))return {width:bytes.readUInt16BE(offset+5),height:bytes.readUInt16BE(offset+3)};
      offset+=length;
    }
  }
  throw Error('Unsupported screenshot image format');
}
const outputs=new Map(),completed=new Map();
const versions={};
const programmingManifest=JSON.parse(await readFile(path.join(root,'assets/programming-media/manifest.json'),'utf8'));
async function checkProgrammingImages(lessons,manifest){
 for(const lesson of lessons){
  const id=lesson.mediaId||lesson.id,meta=manifest.lessons[id],file=path.join(root,'assets/programming-media',id+'.webp');
  if(!meta||meta.sourceHash!==hash(JSON.stringify(lesson.solution))||meta.sha256!==createHash('sha256').update(await readFile(file)).digest('hex'))throw Error('Programming preview needs regeneration: '+id);
 }
}
await checkProgrammingImages(allProgrammingVariants(),programmingManifest);
await checkProgrammingImages(PREVIOUS_PROGRAMMING_COURSE.lessons,JSON.parse(await readFile(path.join(root,'assets/programming-media/manifest-v1.json'),'utf8')));
for(const lesson of PROGRAMMING_COURSE.lessons){
 const meta=programmingManifest.thumbnails?.[lesson.id],file=path.join(root,'assets/programming-media','thumb-'+lesson.id+'.webp');
 if(!meta||meta.sourceHash!==hash(JSON.stringify(lesson.solution))||meta.sha256!==createHash('sha256').update(await readFile(file)).digest('hex'))throw Error('Programming thumbnail needs regeneration: '+lesson.id);
}


const modelSource=await readFile(path.join(root,'assets/workbook-model.js'),'utf8');
const {validateWorkbook,prepareRevision}=await import('data:text/javascript;base64,'+Buffer.from(modelSource).toString('base64'));
const workbookSource=await readFile(path.join(root,'assets/html-level1-workbook.json'),'utf8');
let workbook=validateWorkbook(JSON.parse(workbookSource));
try{
  const oldSource=await readFile(path.join(root,'assets/workbook-defaults.js'),'utf8');
  const previous=validateWorkbook(JSON.parse(oldSource.slice(oldSource.indexOf('export const DEFAULT_WORKBOOK=')+'export const DEFAULT_WORKBOOK='.length).trim().replace(/;$/,'')));
  if(JSON.stringify(workbook)!==JSON.stringify(previous))workbook=prepareRevision(workbook,previous);
}catch(err){if(err.code!=='ENOENT')throw err;}
outputs.set('assets/html-level1-workbook.json',JSON.stringify(workbook,null,2)+'\n');
outputs.set('assets/workbook-defaults.js','// Generated from html-level1-workbook.json. Edit the JSON source.\nexport const DEFAULT_WORKBOOK='+JSON.stringify(workbook,null,2)+';\n');
// Course source is editable JSON; the generated module participates in import hashing.
const course=JSON.parse(await readFile(path.join(root,'assets/web-course.json'),'utf8'));
const courseIds=new Set();
if(course.levels.length!==5||course.roadmap.length!==3)throw Error('Web course needs five levels and three roadmap courses');
for(const lesson of course.lessons){
  if(courseIds.has(lesson.id)||lesson.course!=='web'||!Number.isInteger(lesson.level)||lesson.level<1||lesson.level>5)throw Error('Invalid Web course lesson: '+lesson.id);
  courseIds.add(lesson.id);
  for(const field of ['title','goal','explanation','practice','question','starterHtml','starterCss','starterJs','teacherGuide'])if(typeof lesson[field]!=='string'||!lesson[field].trim())throw Error('Missing '+field+': '+lesson.id);
  if(lesson.published!==false||lesson.options.length)throw Error('Course templates must be draft, teacher-graded lessons');
}
outputs.set('assets/web-course-data.js','// Generated from web-course.json. Edit the JSON source.\nexport const WEB_COURSE='+JSON.stringify(course,null,2)+';\n');
const beginnerGuides=JSON.parse(await readFile(path.join(root,'assets/web-course-guides.json'),'utf8'));
const previousText=JSON.parse(await readFile(path.join(root,'assets/web-course-legacy-text.json'),'utf8'));
for(const lesson of course.lessons){
  const guide=beginnerGuides[lesson.id],previous=previousText[lesson.id];
  if(!guide||!previous||guide.terms.length<4||guide.steps.length<4||!guide.experiments.length)throw Error('Missing beginner guidance: '+lesson.id);
  for(const field of ['start','locate','reason','report'])if(!guide[field]?.trim())throw Error('Missing beginner '+field+': '+lesson.id);
  for(const term of guide.terms)if(!term.word?.trim()||!term.meaning?.trim())throw Error('Missing term explanation: '+lesson.id);
  for(const experiment of guide.experiments)if(!experiment.title?.trim()||!experiment.predict?.trim()||experiment.steps.length<2||!experiment.result?.trim())throw Error('Incomplete experiment: '+lesson.id);
  if(!guide.trouble?.symptom?.trim()||!guide.trouble?.check?.trim())throw Error('Missing troubleshooting: '+lesson.id);
  if(!guide.steps.every(step=>lesson.practice.includes(step)))throw Error('Lesson and beginner steps differ: '+lesson.id);
}
outputs.set('assets/web-course-guide-data.js','// Generated from web-course-guides.json and web-course-legacy-text.json.\nexport const WEB_GUIDES='+JSON.stringify(beginnerGuides,null,2)+';\nexport const PREVIOUS_WEB_TEXT='+JSON.stringify(previousText,null,2)+';\n');
const roblox=JSON.parse(await readFile(path.join(root,'assets/roblox-course.json'),'utf8'));
const officialRobloxMedia=JSON.parse(await readFile(path.join(root,'assets/roblox-media.json'),'utf8'));
const studioRobloxMedia=JSON.parse(await readFile(path.join(root,'assets/roblox-studio-media.json'),'utf8'));
if(Object.keys(studioRobloxMedia).some(id=>officialRobloxMedia[id]))throw Error('Studio screenshot IDs must be unique');
const robloxMedia={...officialRobloxMedia,...studioRobloxMedia};
if(roblox.lessons.length!==8)throw Error('Roblox LEVEL1 needs eight lessons');
const robloxIds=new Set(),usedRobloxMedia=new Set(),usedStudioMedia=new Set();
const previousRobloxText=JSON.parse(await readFile(path.join(root,'assets/roblox-course-legacy-text.json'),'utf8'));
for(const lesson of roblox.lessons){
  if(robloxIds.has(lesson.id)||lesson.course!=='roblox'||lesson.level!==1||lesson.duration!=='75分'||lesson.published!==false||lesson.options.length||lesson.revision!==2||lesson.pages.length<4)throw Error('Invalid Roblox lesson: '+lesson.id);
  robloxIds.add(lesson.id);
  if(!previousRobloxText[lesson.id])throw Error('Missing prior standard manuscript: '+lesson.id);
  for(const field of ['title','goal','explanation','practice','question','teacherGuide','startFile','project'])if(!lesson[field]?.trim())throw Error('Missing Roblox '+field+': '+lesson.id);
  if(lesson.pages.reduce((sum,page)=>sum+page.minutes,0)!==75)throw Error('Invalid class duration: '+lesson.id);
  for(const page of lesson.pages){
    if(!page.title?.trim()||!page.goal?.trim()||!page.reading?.trim()||!page.record?.trim()||page.tasks.length<2||new URL(page.source.url).hostname!=='create.roblox.com')throw Error('Incomplete working page: '+lesson.id);
    for(const task of page.tasks){
      if(!task.title?.trim()||task.actions.length<3||!task.expected?.trim()||!task.actions.every(action=>lesson.explanation.includes(action)))throw Error('Incomplete Studio task: '+lesson.id);
      for(const media of task.media){
        if(!robloxMedia[media.id]||!media.look?.trim())throw Error('Missing image or viewing guide: '+media.id);
        if(usedRobloxMedia.has(media.id))throw Error('Repeated media in Roblox lessons: '+media.id);
        usedRobloxMedia.add(media.id);
        if(studioRobloxMedia[media.id])usedStudioMedia.add(media.id);
      }
    }
    if(page.table?.rows.some(row=>row.length!==page.table.headers.length))throw Error('Invalid observation table: '+lesson.id);
    if(page.compare&&(!page.compare.predict?.trim()||page.compare.actions.length<2||!page.compare.result?.trim()))throw Error('Incomplete comparison: '+lesson.id);
  }
}
const mediaHashes=new Set();
for(const [id,media] of Object.entries(officialRobloxMedia)){
  const file=path.posix.normalize(media.file);
  if(!usedRobloxMedia.has(id)||!file.startsWith('assets/roblox-level1-media/')||media.file!==file||new URL(media.originalUrl).hostname!=='prod.docsiteassets.roblox.com'||new URL(media.sourceUrl).hostname!=='create.roblox.com'||!/^[a-f0-9]{40}$/.test(media.sourceRevision))throw Error('Invalid official Roblox source: '+media.file);
  if(media.viewWidth&&(!(media.viewWidth>0)||media.viewWidth>media.width||!(media.focusX>=0&&media.focusX<=1)))throw Error('Invalid initial image focus: '+file);
  const bytes=await readFile(path.join(root,file));
  if(bytes.length!==media.bytes||createHash('sha256').update(bytes).digest('hex')!==media.sha256)throw Error('Official media differs from its recorded original: '+file);
  if(mediaHashes.has(media.sha256))throw Error('Same original stored twice: '+file);
  mediaHashes.add(media.sha256);
}
for(const [id,media] of Object.entries(studioRobloxMedia)){
  const file=path.posix.normalize(media.file);
  if(!usedStudioMedia.has(id)||media.kind!=='studio'||!file.startsWith('assets/roblox-studio-media/')||media.file!==file||!media.caption?.trim())throw Error('Invalid Studio screenshot source: '+media.file);
  const bytes=await readFile(path.join(root,file));
  const sha256=createHash('sha256').update(bytes).digest('hex');
  const dimensions=imageDimensions(bytes);
  if(bytes.length!==media.bytes||sha256!==media.sha256||dimensions.width!==media.width||dimensions.height!==media.height)throw Error('Studio screenshot differs from its recorded image: '+file);
  if(mediaHashes.has(sha256))throw Error('Repeated image in Roblox lessons: '+file);
  mediaHashes.add(sha256);
}
outputs.set('assets/roblox-course-data.js','// Generated from roblox-course.json, roblox-media.json and previous standard text.\nexport const ROBLOX_COURSE='+JSON.stringify(roblox,null,2)+';\nexport const ROBLOX_MEDIA='+JSON.stringify(robloxMedia,null,2)+';\nexport const ROBLOX_PREVIOUS_TEXT='+JSON.stringify(previousRobloxText,null,2)+';\n');
const visualPlans=JSON.parse(await readFile(path.join(root,'assets/web-course-visuals.json'),'utf8'));
const visualManifest=JSON.parse(await readFile(path.join(root,'assets/web-visual-manifest.json'),'utf8'));
const visualData={};
for(const lesson of course.lessons){
  const plan=visualPlans[lesson.id],meta=visualManifest[lesson.id];
  if(!plan||!meta||meta.format!=='png'||meta.density!==4||meta.sourceHash!==hash(JSON.stringify([lesson.starterHtml,lesson.starterCss,lesson.starterJs,plan])))throw Error('Visual assets need regeneration: '+lesson.id+'. Run npm run visuals:assets');
  visualData[lesson.id]={...plan,...meta,poster:`assets/web-course-visuals/${lesson.id}-preview.png`,diagram:`assets/web-course-visuals/${lesson.id}-diagram.svg`,code:`assets/web-course-visuals/${lesson.id}-code.svg`};
}
outputs.set('assets/web-visual-data.js','// Generated from web-course-visuals.json and web-visual-manifest.json.\nexport const WEB_VISUALS='+JSON.stringify(visualData,null,2)+';\n');
for(const dir of ['assets/pdf-pages','assets/pdfs','assets/vendor','assets/fonts','assets/web-course-visuals','assets/roblox-level1-media','assets/roblox-studio-media','assets/picture-games','assets/programming-media']){
  for(const name of (await readdir(path.join(root,dir))).sort()){
    if(!/\.(pdf|png|jpe?g|mp4|webp|svg|js|ttf|otf)$/.test(name))continue;
    const file=`${dir}/${name}`;versions[file]=hash(await readFile(path.join(root,file)));
  }
}
outputs.set('assets/asset-versions.js',`// Generated by npm run version:assets. Do not edit by hand.\nconst versions=${JSON.stringify(versions,null,2)};\n\nexport function assetUrl(value){\n  const url=new URL(value,document.baseURI);\n  if(url.origin!==location.origin)return value;\n  for(const [file,version] of Object.entries(versions)){\n    if(url.pathname===new URL(file,document.baseURI).pathname){\n      url.searchParams.set('v',version);return url.href;\n    }\n  }\n  return value;\n}\n`);
async function moduleVersion(file,stack=[]){
  if(completed.has(file))return completed.get(file);
  if(stack.includes(file))throw Error(`Local module cycle: ${[...stack,file].join(' -> ')}`);
  let source=outputs.get(file)??await readFile(path.join(root,file),'utf8');
  const imports=[...source.matchAll(/\bfrom\s*(['"])(\.[^'"]+)\1/g)];
  for(const match of imports){
    const bare=match[2].split('?')[0];
    const child=path.posix.normalize(path.posix.join(path.posix.dirname(file),bare));
    if(!child.startsWith('assets/')||!child.endsWith('.js'))throw Error(`Unsupported local module: ${child}`);
    const version=await moduleVersion(child,[...stack,file]);
    source=source.replace(match[0],`from ${match[1]}${bare}?v=${version}${match[1]}`);
  }
  outputs.set(file,source);const version=hash(source);completed.set(file,version);return version;
}
for(const htmlFile of ['index.html','help.html','games.html','course.html','editor.html']){
let html=await readFile(path.join(root,htmlFile),'utf8');
for(const match of [...html.matchAll(/(src|href)="(assets\/[^"?]+)(?:\?[^"\s]*)?"/g)]){
  const file=match[2];
  const version=file.endsWith('.js')?await moduleVersion(file):hash(await readFile(path.join(root,file)));
  html=html.replace(match[0],`${match[1]}="${file}?v=${version}"`);
}
outputs.set(htmlFile,html);
}
const changed=[];
for(const [file,content] of outputs){
  let current;try{current=await readFile(path.join(root,file),'utf8');}catch(err){if(err.code!=='ENOENT')throw err;}
  if(current===content)continue;
  changed.push(file);if(!check)await writeFile(path.join(root,file),content);
}
if(check&&changed.length){
  process.stderr.write(`Asset versions need updating: ${changed.join(', ')}\nRun npm run version:assets.\n`);process.exitCode=1;
}else console.log(check?'Asset versions are current.':`Updated asset versions in ${changed.length} files.`);
