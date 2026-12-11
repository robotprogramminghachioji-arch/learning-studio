// Draft keys stay compatible with the first release and isolate graduation genres.
export const validCode=value=>['html','css','js'].every(k=>typeof value?.[k]==='string');
export const copyCode=value=>({html:value.html,css:value.css,js:value.js});
export const draftKey=(id,project='',legacy=false)=>'learning-studio-web40:r1:'+id+(!legacy&&id.startsWith('web40-project-')&&project?':'+project:'');
export function readCode(key){try{const value=JSON.parse(localStorage.getItem(key));return validCode(value)?copyCode(value):null;}catch{return null;}}
export function writeCode(key,value){try{localStorage.setItem(key,JSON.stringify(copyCode(value)));return true;}catch{return false;}}
export const EDITOR_PROTOCOL='learning-studio-editor-v1';
