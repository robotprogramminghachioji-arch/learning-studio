import {assetUrl} from './asset-versions.js?v=672505cc2a84';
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
 return `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${csp}"><title>わたしのWeb作品</title><style>${css}</style></head><body>${html}<script>Object.defineProperty(window,'pictureImages',{value:Object.freeze(${JSON.stringify(images)})});for(const [name,data] of Object.entries(pictureImages))document.documentElement.style.setProperty('--picture-'+name,'url("'+data+'")');document.querySelectorAll('[data-picture-src]').forEach(function(img){img.src=pictureImages[img.dataset.pictureSrc]||''});window.addEventListener('error',function(e){const p=document.createElement('p');p.id='runError';p.setAttribute('role','alert');p.textContent='コードを確認しよう：'+e.message;document.body.append(p)});new ResizeObserver(function(){parent.postMessage({type:'course-preview-height',height:Math.ceil(document.body.getBoundingClientRect().height)+2},'*')}).observe(document.body);</script><script>${js}</script></body></html>`;
}
