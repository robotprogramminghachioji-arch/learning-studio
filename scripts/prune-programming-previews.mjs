// Only generated lesson previews are eligible; archive and directly referenced files stay.
import {readFile,readdir,stat,unlink,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {PROGRAMMING_COURSE,PREVIOUS_PROGRAMMING_COURSE,allProgrammingVariants,PROJECT_CHOICES} from '../assets/programming-course.js';
const root=fileURLToPath(new URL('../',import.meta.url)),relative='assets/programming-media',directory=path.join(root,relative);
const write=process.argv.includes('--write'),check=process.argv.includes('--check');
if(write&&check)throw Error('Choose --write or --check');
const used=new Set([...allProgrammingVariants(),...PREVIOUS_PROGRAMMING_COURSE.lessons].map(l=>(l.mediaId||l.id)+'.webp'));
for(const l of PROGRAMMING_COURSE.lessons)used.add('thumb-'+l.id+'.webp');
for(const choice of PROJECT_CHOICES)used.add(choice.image+'.webp');
for(const file of used)await stat(path.join(directory,file));
const textExtensions=new Set(['.js','.mjs','.cjs','.html','.css','.md','.mdx','.json','.txt','.svg','.yml','.yaml','.ts','.tsx','.jsx']);
async function sources(dir){const parts=[];for(const item of await readdir(dir,{withFileTypes:true})){
 if(item.isSymbolicLink()||['.git','node_modules'].includes(item.name))continue;
 const full=path.join(dir,item.name),name=path.relative(root,full).split(path.sep).join('/');
 if(item.isDirectory())parts.push(...await sources(full));
 else if(textExtensions.has(path.extname(item.name))&&name!=='assets/asset-versions.js'&&!name.startsWith(relative+'/manifest'))parts.push(await readFile(full,'utf8'));
}return parts;}
const referenced=(await sources(root)).join('\n');
const tracked=new Set(execFileSync('git',['ls-files','-z','--',relative],{cwd:root,encoding:'utf8'}).split('\0'));
const unused=[];for(const file of await readdir(directory)){
 if(!file.endsWith('.webp')||used.has(file)||referenced.includes(file)||!tracked.has(relative+'/'+file))continue;
 unused.push({file:relative+'/'+file,bytes:(await stat(path.join(directory,file))).size});
}
if(write&&unused.length){
 const manifestFile=path.join(directory,'manifest.json'),manifest=JSON.parse(await readFile(manifestFile,'utf8'));
 for(const item of unused){const name=path.basename(item.file,'.webp');await unlink(path.join(root,item.file));if(name.startsWith('thumb-'))delete manifest.thumbnails?.[name.slice(6)];else delete manifest.lessons[name];}
 await writeFile(manifestFile,JSON.stringify(manifest,null,2)+'\n');
}
console.log(JSON.stringify({mode:write?'removed':check?'check':'preview',files:unused,bytes:unused.reduce((sum,item)=>sum+item.bytes,0),requiredPreviews:used.size},null,2));
if(check&&unused.length)process.exitCode=1;
