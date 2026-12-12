import {assembleDocument} from './programming-document.js?v=6416e6803dfc';
import {assetUrl} from './asset-versions.js?v=a85b2151c9f9';
let imagePromise;
export async function courseDocument(source){
 if(!imagePromise){imagePromise=Promise.all(['sprites','park','forest'].map(async name=>{
  const response=await fetch(assetUrl(`assets/picture-games/${name}.png`));if(!response.ok)throw Error('画像を読み込めませんでした');
  const blob=await response.blob();
  const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob);});
  return [name,data];
 }));imagePromise.catch(()=>{imagePromise=undefined;});}
 const entries=await imagePromise,images=Object.fromEntries(entries);
 return documentWithImages(source,images);
}
export function documentWithImages(source,images){
 const csp="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'";
 const css=source.css.replace(/url\(['"]?assets\/picture-games\/(sprites|park|forest)\.png['"]?\)/g,(_,name)=>`var(--picture-${name})`).replace(/<\/style/gi,'<\\/style');
 const js=source.js.replace(/(['"])assets\/picture-games\/(sprites|park|forest)\.png\1/g,(_,quote,name)=>`window.pictureImages.${name}`).replace(/<\/script/gi,'<\\/script');
 const html=source.html.replace(/\bsrc=(['"])assets\/picture-games\/(sprites|park|forest)\.png\1/g,(_,quote,name)=>`data-picture-src="${name}"`);
 const runtime=`Object.defineProperty(window,'pictureImages',{value:Object.freeze(${JSON.stringify(images)})});for(const [name,data] of Object.entries(pictureImages))document.documentElement.style.setProperty('--picture-'+name,'url("'+data+'")');document.querySelectorAll('[data-picture-src]').forEach(function(img){img.src=pictureImages[img.dataset.pictureSrc]||''});window.addEventListener('error',function(e){const p=document.createElement('p');p.id='runError';p.setAttribute('role','alert');p.textContent='コードを確認しよう：'+e.message;document.body.append(p)});new ResizeObserver(function(){parent.postMessage({type:'course-preview-height',height:Math.ceil(document.body.getBoundingClientRect().height)+2},'*')}).observe(document.body);`;
 return assembleDocument({html,css,js},{headExtra:`    <!-- 教材が追加する、実行画面の安全な設定 -->
    <meta http-equiv="Content-Security-Policy" content="${csp}">`,beforeScript:`    <!-- 教材が追加する、画像・エラー表示・高さ調整の処理 -->
    <script>${runtime}</script>`});
}
