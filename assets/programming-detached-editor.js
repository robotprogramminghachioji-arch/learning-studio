import {validCode,readCode,EDITOR_PROTOCOL} from './programming-editor-session.js?v=6b77791ca002';
export function mountDetachedEditor({openButton,inlineButton,getState,onCode,onApply,onStatus,onOpen=()=>{}}){
 let popup=null,session='',poll=null,boundKey='',unsaved=null;
 let windowName;try{windowName=sessionStorage.getItem('learning-studio-editor-owner');if(!windowName){windowName=crypto.randomUUID();sessionStorage.setItem('learning-studio-editor-owner',windowName);}}catch{windowName=crypto.randomUUID();}
 const alive=()=>popup&&!popup.closed;
 function readCurrent(){const state=getState();if(!alive()||boundKey!==state?.key)return null;return unsaved?.key===state.key?{...unsaved.code}:readCode(state.key);}
 function pull(){const latest=readCurrent();if(latest)onCode(latest);}
 function send(type,extra={}){if(alive())popup.postMessage({protocol:EDITOR_PROTOCOL,session,type,...extra},location.origin);}
 function sync(){const state=getState();if(!state||!alive())return;boundKey=state.key;send('context',{context:state});}
 function stop(){pull();if(alive())popup.close();popup=null;clearInterval(poll);poll=null;boundKey='';unsaved=null;openButton.textContent='↗ エディタを別ウィンドウで開く';}
 function open(){
  if(alive()){pull();onOpen();popup.focus();onStatus('別ウィンドウのエディタを表示しました。別のモニターへ移動できます。');return;}
  let state=getState();if(!state)return;
  if(!state.inlineActive){const latest=unsaved?.key===state.key?unsaved.code:readCode(state.key);if(latest){onCode(latest);state=getState();}}
  session=crypto.randomUUID();boundKey=state.key;
  const params=new URLSearchParams({lesson:state.id,session});if(state.project)params.set('project',state.project);if(state.legacy)params.set('edition','1');
  popup=window.open('editor.html?'+params,'learning-studio-editor-'+windowName,'popup=yes,width=1100,height=850,resizable=yes,scrollbars=yes');
  if(!popup){boundKey='';onStatus('別ウィンドウを開けませんでした。ブラウザでポップアップを許可して押し直すか、「画面内で開く」を使ってください。');return;}
  onOpen();openButton.textContent='↗ 別ウィンドウのエディタを表示';onStatus('エディタを別ウィンドウで開きました。窓をドラッグすると別のモニターへ移せます。スマホでは別タブになることがあります。');
  poll=setInterval(()=>{if(popup?.closed){const state=getState(),latest=unsaved?.key===state?.key?unsaved.code:state&&boundKey===state.key?readCode(state.key):null;if(latest)onCode(latest);popup=null;boundKey='';clearInterval(poll);poll=null;openButton.textContent='↗ エディタを別ウィンドウで開く';onStatus('別ウィンドウを閉じました。続けるときはエディタを開き直してください。');}},500);
 }
 const onMessage=event=>{
  const data=event.data;if(event.origin!==location.origin||event.source!==popup||data?.protocol!==EDITOR_PROTOCOL||data.session!==session)return;
  if(data.type==='ready'){sync();return;}
  const state=getState();if(!state||data.key!==state.key)return;
  if(data.type==='changed'&&validCode(data.code)){unsaved=data.saved===false?{key:state.key,code:{...data.code}}:null;onCode(data.code);}
  if(data.type==='apply'&&validCode(data.code)){unsaved=data.saved===false?{key:state.key,code:{...data.code}}:null;onCode(data.code);onApply(data.code);}
  if(data.type==='inline')inlineButton.click();
  if(data.type==='focus-course'){window.top.focus();document.getElementById('lessonArticle').scrollIntoView({block:'start'});}
 };
 openButton.addEventListener('click',open);inlineButton.addEventListener('click',stop);window.addEventListener('message',onMessage);
 window.addEventListener('storage',event=>{const state=getState();if(!state||state.inlineActive||event.key!==state.key||!event.newValue)return;try{const latest=JSON.parse(event.newValue);if(validCode(latest))onCode(latest);}catch{}});
 window.addEventListener('pagehide',()=>{send('host-left');clearInterval(poll);});
 return {readCurrent,sync,pull,stop,isOpen:alive};
}
