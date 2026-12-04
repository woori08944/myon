'use strict';
const house=window.frameElement?.myonHouse;
if(!house){
 document.body.innerHTML='<main style="max-width:36rem;margin:12vh auto;padding:2rem;font:18px/1.7 sans-serif"><h1>마이온의 집</h1><a href="/" target="_top">마이온에 로그인해서 집 열기</a></main>';
 throw Error('마이온에서 집을 열어주세요.');
}
const assets={"collab":"/myon-house/collab-206e0064c37f388c.webp","oniOriginal":"/myon-house/oni-leaf-14206659272be648.webp","gateE":"/myon-house/gateE-afa2ced02fdabba2.webp","pathE":"/myon-house/pathE-666f01b7d516b08f.webp","doorE":"/myon-house/doorE-ee9c147e1580a63a.webp","bedE":"/myon-house/bedE-3b40e7e19fe7f885.webp","gateD":"/myon-house/gateD-b5c872c51ab0bcf2.webp","pathD":"/myon-house/pathD-4a6e4f60016310e3.webp","doorD":"/myon-house/doorD-38f52ee04fd01a7a.webp","bedD":"/myon-house/bedD-f7572fe8746e5b0a.webp","house":"/myon-house/house-e18bf47c07a76533.webp","work":"/myon-house/work-7c80860a0bbbfba4.webp","prayer":"/myon-house/prayer-8f35d08a451fd5be.webp","study":"/myon-house/study-9cbed39feebea388.webp","living":"/myon-house/living-32c8e4e9f0b00b70.webp","table":"/myon-house/table-97f99033a36742e1.webp","bag":"/myon-house/bag-8e4a9000a535c0df.webp","seatD":"/myon-house/seatD-52be91b61581134f.webp","seatE":"/myon-house/seatE-98bcff19bbf2f883.webp","cover0":"/myon-house/cover0-8ee81ad2c7582bf6.webp","cover1":"/myon-house/cover1-95648bef86391a4a.webp","cover2":"/myon-house/cover2-82814794f5ac048b.webp","cover3":"/myon-house/cover3-bfc7c98f9e1077b3.webp","cover4":"/myon-house/cover4-934d41340ee9e6f2.webp","cover5":"/myon-house/cover5-269bf8ad6056a39b.webp","cover6":"/myon-house/cover6-090a782cfb21c685.webp","cover7":"/myon-house/cover7-cfe33b6bb9813695.webp","cover8":"/myon-house/cover8-04727a211781601e.webp","flower":"/myon-house/flower-da72a57df2cfa8be.webp","toolsDesk":"/myon-house/toolsDesk-812b326eae5c581f.webp","turnSound":"/myon-house/turnSound-4684387efec02c45.wav"};
document.documentElement.style.setProperty('--oni-art','url("'+assets.oniOriginal+'")');
function replaceContents(parent,...children){parent.textContent='';if(children.length)parent.append(...children)}
const el=id=>document.getElementById(id);
const roomLabels={gate:'대문',path:'추억의 정원',door:'현관문',home:'집 안',bag:'현관 가방걸이',work:'사무실',collab:'협업방',prayer:'기도의 다락방',study:'서재',living:'거실',table:'가족 식탁',bed:'침실'};
const scenes=Object.keys(roomLabels);
const memories=[];
const recipients=house.recipients, family=recipients.slice(1);
const ownerUrl='https://myon.wdwave.kr/#';
const target={prayer:[50,23],study:[28,40],bed:[72,40],living:[28,59],work:[71,59],collab:[50,49],bag:[23,83],table:[66,83]};
const descriptions={gate:['마이온의 집','다녀왔어요',''],path:['정원','내가 걸어온 길','액자를 골라 그 시절 이야기를 이어 쓰세요.'],door:['현관 앞','다녀왔어요','문을 열면 오늘 내가 머물 방들이 펼쳐져요.'],home:['','집 안',''],work:['나의 회사','사무실','오늘 한 일과 다음에 이어갈 일을 같은 노트에 남겨요.'],collab:['','협업방',''],bag:['현관','가방걸이','업무노트의 다음 할 일을 가방에 두고 쉬어요.'],prayer:['말씀과 기도','기도의 다락방','말씀 앞에 머물고, 오늘 살아낸 일을 하나님께 올려드려요.'],study:['혼자 머무는 곳','서재','편지를 쓰거나, 오늘 쓴 돈과 가족에게 남길 자료를 정리해요.'],living:['함께 머무는 곳','거실','소파에 앉아 즐겨 보던 방송을 보거나, 만날 사람을 떠올려요.'],table:['가족에게','가족 식탁','서재에서 이곳에 올려둔 편지를 펼쳐요.'],bed:['쉬어 가는 곳','침실','듣고 싶은 노래와 말씀, 설교를 고르고 편히 쉬세요.']};
function make(tag,attrs={},label=''){const n=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(v!=null)n.setAttribute(k,String(v))}if(label)n.textContent=label;return n}
function button(label,fn,cls='primary'){const n=make('button',{class:cls,type:'button'},label);n.onclick=fn;return n}
function ext(label,url){return make('a',{href:url,target:'_blank',rel:'noopener noreferrer',class:'out'},label+' ↗')}
function myon(label,key){const a=make('a',{href:ownerUrl+key,class:'out'},label);a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();house.navigate('#'+key)};return a}
function add(p,...nodes){p.append(...nodes.filter(Boolean));return p}
function txt(tag,words,cls){return make(tag,cls?{class:cls}:{},words)}
function uid(){return globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)}
function today(){return new Date(Date.now()+9*3600000).toISOString().slice(0,10)}
function stamp(d){return d?d.slice(0,10).split('-').join('. '):''}
function moment(d){return new Date(d).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}
const pen=el('oniFab'),roomBox=el('dynamic'),actions=el('controls'),extra=el('extra'),dialog=el('editor'),body=el('dialogBody'),toast=el('notice');
let scene='gate',tab='',person='나에게',personPreview=family[0],db=null,rows=[],temporary=false,currentMode='',urls=[],modalUrls=[],rec=null,requestMic=0,dirty=false,unlockDialog=false,saving=false,roomToken=0,moveTimer=0,notifyTimer=0;
const defaults={study:'책장',prayer:'오늘의 QT',work:'업무노트',living:'TV',bed:'내 노래',path:'액자',table:'음식 바구니'};
const tabs={study:['책장','나의 살림','가족이 알아둘 것'],prayer:['오늘의 QT','말씀 책갈피'],work:['업무노트','회사와 도구'],living:['TV','사람과 만남','내가 그리는 삶'],bed:['내 노래','듣는 성경','다시 듣는 설교'],table:['음식 바구니','식사 쪽지','식탁 위 편지','가족별 미리보기']};
function all(type){return rows.filter(r=>r.type===type).sort((a,b)=>b.updated.localeCompare(a.updated))}
function one(id){return rows.find(r=>r.id===id)}
function notice(s){toast.textContent=s;toast.hidden=false;clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>toast.hidden=true,3600)}
function txDone(tx){return new Promise((res,rej)=>{tx.oncomplete=res;tx.onabort=tx.onerror=()=>rej(tx.error||Error('저장 실패'))})}
let snapshotNo=0;
let lastFrameClosed=false;
let stopWatch=()=>{};
function privateSetting(k){return 'myon.house.'+house.owner+'.'+k}
async function load(){
 await house.ready();
 const req=indexedDB.open(privateSetting('drafts.v1'),1);
 db=await new Promise((resolve,reject)=>{req.onupgradeneeded=()=>req.result.createObjectStore('items',{keyPath:'id'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
 await reload();
 stopWatch=house.subscribe(updateFromOriginal);
}
function updatedScreen(){if(dialog.open||oni.open||document.activeElement?.matches('input,textarea,select')||!player.paused)return;render()}
async function updateFromOriginal(){try{if(!lastFrameClosed && await reload()){updatedScreen()}}catch{el('storageHint').textContent='원본 기록을 새로 읽지 못했어요. 마이온 연결을 확인해 주세요.'}}
async function reload(){
 const ticket=++snapshotNo;
 const drafts=new Promise((resolve,reject)=>{const q=db.transaction('items').objectStore('items').getAll();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
 const [canonical,local]=await Promise.all([house.list(),drafts]);if(ticket!==snapshotNo)return false;
 const next=await cloneRecords(canonical);if(ticket!==snapshotNo)return false;rows=next.concat(local);return true;
}
async function cloneRecords(value){
 if(typeof structuredClone==='function')return structuredClone(value);
 // Message ports apply the same native structured-clone algorithm in older Chromium,
 // retaining File bytes and names even across iframe realms.
 return new Promise((resolve,reject)=>{
  const {port1,port2}=new MessageChannel();
  function finish(){port1.close();port2.close()}
  port1.onmessage=e=>{finish();resolve(e.data)};
  port1.onmessageerror=()=>{finish();reject(Error('첨부파일을 읽을 수 없어요. 원본을 다시 열어 주세요.'))};
  try{port2.postMessage(value)}catch(e){finish();reject(e)}
 });
}
async function write(row,expected){
 if(row.type==='letterDraft'){
  const tx=db.transaction('items','readwrite'),st=tx.objectStore('items'),done=txDone(tx),req=st.get(row.id);
  const saved={...row,updated:new Date().toISOString()};
  req.onsuccess=()=>{if((req.result?.updated||'')!==(expected||''))tx.abort();else st.put(saved)};
  await done;snapshotNo++;rows=rows.filter(r=>r.id!==saved.id).concat(saved);return saved;
 }
 const result=await house.save(row,expected);
 const [saved]=await cloneRecords([result]);snapshotNo++;rows=rows.filter(r=>r.id!==saved.id||r.type!==saved.type).concat(saved);
 return saved;
}
function resultSaved(){return '마이온에 기록했어요.'}

let pendingDraftWrites=0;
let clearMemoOnLeave=false;
window.myonHouseMayLeave=()=>{
 if(!db)return true;
 if(saving||writingMemo||rec){notice('저장이나 녹음을 마친 뒤 이동해 주세요.');return false}
 if(dialog.open && flushLetterDraft)flushLetterDraft();
 if(pendingDraftWrites){notice('편지 초안을 저장하고 있어요. 잠시 뒤 이동해 주세요.');return false}
 if([...draftSessions.values()].some(session=>session.failed)){
  notice('편지 초안을 저장하지 못했어요. 열어 둔 편지를 확인해 주세요.');return false
 }
 const memoChanged=memoDraft.trim()!==String(editingMemo?.body||'').trim();
 const formChanged=dialog.open && dirty && !flushLetterDraft;
 if((formChanged||memoChanged) && !window.confirm('보관하지 않은 입력을 닫고 이동할까요?'))return false;
 clearMemoOnLeave=memoChanged;return true;
};
window.myonHouseSuspend=()=>{
 if(flushLetterDraft)flushLetterDraft();
 requestMic++;
 if(rec?.state==='recording')rec.stop();
 if(listeningForOni)stopListening();
 if(window.speechSynthesis)window.speechSynthesis.cancel();
 restOff();turnAudio.pause();
 for(const media of document.querySelectorAll('audio,video'))media.pause();
 if(oni.open)hideOni();
 if(dialog.open&&!saving)closeForm();
 if(clearMemoOnLeave){editingMemo=null;memoDraft='';clearMemoOnLeave=false}
};

function route(name,section=''){return '#'+name+(section?'/'+encodeURIComponent(section):'')}
function pathData(){let parts=location.hash.slice(1).split('/');if(parts[0]==='worktools')return ['work','회사와 도구'];let a='';try{a=decodeURIComponent(parts[1]||'')}catch{}return [scenes.includes(parts[0])?parts[0]:'gate',a]}
function revoke(list){list.splice(0).forEach(u=>URL.revokeObjectURL(u))}
function fileUrl(blob,list=urls){const u=URL.createObjectURL(blob);list.push(u);return u}
function openForm(title,build,hint=''){if(dialog.open)closeForm();dialog.dataset.paper=String(/편지|답장|기도|업무노트/.test(title));replaceContents(body);el('dialogTitle').textContent=title;el('dialogHint').textContent=hint;el('dialogAlert').textContent='';currentMode=title;dirty=false;body.onsubmit=null;body.oninput=()=>dirty=true;body.onchange=()=>dirty=true;build(body);dialog.showModal();el('modalClose').focus()}
function closeForm(){if(flushLetterDraft){flushLetterDraft();unhookLetterDraft?.();unhookLetterDraft=null}requestMic++;if(rec?.state==='recording')rec.stop();rec=null;dirty=false;unlockDialog=true;dialog.close();unlockDialog=false;revoke(modalUrls)}
function askClose(){if(saving)return;if(dirty&&!window.confirm('작성 중인 내용을 닫을까요? 저장한 기록은 그대로 있어요.'))return;closeForm()}
el('modalClose').onclick=askClose;dialog.addEventListener('cancel',e=>{e.preventDefault();askClose()});
function field(p,label,tag='input',value='',opts={}){const id='f-'+uid();const n=make(tag,{id,...opts});if(tag!=='select')n.value=value;const l=make('label',{class:'field',for:id});add(l,txt('span',label),n);p.append(l);return n}
function select(p,label,values,val){const n=field(p,label,'select');for(const x of values){let v=Array.isArray(x)?x:[x,x];n.append(make('option',{value:v[0]},v[1]))}n.value=val??n.options[0]?.value;return n}
function submit(p,label,fn,afterSave){const b=make('button',{type:'submit',class:'primary'},label);p.append(b);p.onsubmit=async e=>{e.preventDefault();if(saving)return;if(rec){el('dialogAlert').textContent='녹음을 마친 뒤 저장해 주세요.';return}saving=true;b.disabled=true;try{await fn();closeForm();if(afterSave)afterSave();else render();notice(resultSaved())}catch(err){el('dialogAlert').textContent=err.name==='QuotaExceededError'?'저장 공간이 부족해요. 첨부 크기를 줄인 뒤 다시 저장해 주세요.':err.name==='AbortError'?'다른 창에서 바뀐 기록이에요. 창을 닫고 다시 열어 주세요.':err.message||'이 브라우저에서 저장할 수 없어요.'}finally{saving=false;b.disabled=false}}}
function attachments(p,{voice=false,existing=[],accept,oneAudio=false,reusePhotos=false}={}){let files=existing.slice();const wrap=make('div',{class:'attachments'}),list=make('div',{class:'files'});p.append(wrap);const f=field(wrap,oneAudio?'목소리 파일 고르기':'사진·음성·자료 첨부','input','',{type:'file',...(oneAudio?{}:{multiple:''}),...(accept?{accept}:{})});wrap.append(list);
 function draw(){replaceContents(list,...files.map(x=>txt('small',x.name||'첨부 파일')))}
 function appendFile(file){if(oneAudio){if(!file.type.startsWith('audio/')&&!/\.(webm|wav|m4a|mp3|ogg|aac|flac|opus|amr|3gp)$/i.test(file.name||'')){el('dialogAlert').textContent='음성 파일을 골라주세요.';return}files=[file]}else files.push(file);el('dialogAlert').textContent='';draw()}
 draw();f.onchange=()=>{Array.from(f.files).forEach(appendFile);f.value='';dirty=true};
 if(reusePhotos)reusePicker(wrap,appendFile);
 if(voice){const b=button('내 목소리 녹음',async()=>{if(rec?.state==='recording'){b.disabled=true;rec.stop();return}if(listeningForOni)stopListening('녹음하는 동안 음성 호출을 쉬어요.');const gen=++requestMic;let stream;try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error();b.disabled=true;rec={state:'awaiting'};stream=await navigator.mediaDevices.getUserMedia({audio:true});if(gen!==requestMic||!dialog.open){stream.getTracks().forEach(t=>t.stop());return}const mr=new MediaRecorder(stream);rec=mr;const chunks=[];mr.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(gen!==requestMic||!dialog.open)return;const mime=mr.mimeType||'audio/webm';const suffix=mime.includes('mp4')?'m4a':mime.includes('ogg')?'ogg':'webm';appendFile(new File(chunks,'내 목소리-'+today()+'.'+suffix,{type:mime}));rec=null;dirty=true;draw();p.dispatchEvent(new Event('change'));b.textContent='다시 녹음';b.disabled=false};mr.start();b.textContent='녹음 마치기';b.disabled=false}catch{stream?.getTracks().forEach(t=>t.stop());if(gen===requestMic){rec=null;b.disabled=false;el('dialogAlert').textContent='마이크를 열 수 없어요. 휴대폰에 녹음한 파일도 첨부할 수 있어요.'}}},'soft');wrap.append(b)}return ()=>files}
function media(p,files=[],list=urls){for(const f of files){if(!(f instanceof Blob))continue;const url=fileUrl(f,list),item=make('div',{class:'media'});if(f.type.startsWith('image/')&&!f.type.includes('svg')){item.append(make('img',{src:url,alt:f.name,loading:'lazy'}))}else if(f.type.startsWith('audio/')){item.append(make('audio',{src:url,controls:'',preload:'metadata','aria-label':f.name}))}item.append(make('a',{href:url,download:f.name},f.name||'첨부 받기'));p.append(item)}}
function logEntry(parent,title,subtitle,handler){const b=button('',handler,'entry');add(b,txt('strong',title),txt('small',subtitle));parent.append(b);return b}
function note(text){return txt('p',text,'hint')}
function card(parent,title,sub){const n=make('section',{class:'record'});if(title)n.append(txt('h3',title));if(sub)n.append(note(sub));parent.append(n);return n}
function readable(title,row,lines){openForm(title,p=>{p.append(note(moment(row.updated)));for(const [l,v] of lines)if(v)add(p,txt('h3',l),txt('p',v,'prose'));media(p,row.files,modalUrls)})}
const eras=[
 ['before','태어나기 전','부모님께 전해 들은 이야기'],['child','어린 시절','처음 기억나는 풍경'],['teens','10대','학교를 오가던 날들'],
 ['twenties','20대','새로운 곳에 첫발을 디디던 때'],['thirties','30대','사람과 일상을 가꾸던 때'],['forties','40대','걸어온 길에서 만난 풍경'],
 ['fifties','50대','내 곁에 오래 머문 것들'],['sixties','60대','천천히 펼쳐보는 날들'],['later','70대 이후','오래 간직하고 싶은 순간']
];
const frameList=eras.map(([id,name,hint],i)=>({id,name,hint,art:'cover'+i})).concat([{id:'seventies',name:'70대',hint:'살아가는 중',art:'cover8'},{id:'beyond',name:'80대 이후',hint:'살아가는 중',art:'cover8'}]);
const oldFrames=memories.map((m,i)=>({id:'old'+i,name:m[1],hint:m[2],art:'old'+i}));
const allFrames=frameList.concat(oldFrames);
function frameKey(value){return typeof value==='number'||/^\d+$/.test(value)?'old'+value:String(value)}
function frameInfo(id){return allFrames.find(x=>x.id===frameKey(id))}
function memoriesFor(id){return all('memory').filter(r=>frameKey(r.frame)===id)}
function pictureFile(r){return (r.files||[]).find(f=>f instanceof Blob&&f.type.startsWith('image/')&&!f.type.includes('svg'))}
function frameCover(f){const r=memoriesFor(f.id).find(pictureFile);return r?fileUrl(pictureFile(r)):assets[f.art]}
const nextEras=['fifties','sixties','seventies','beyond'];
function presentEra(){
 const reached=nextEras.filter(id=>all('memory').some(r=>r.beginsEra===true&&r.frame===id));
 return reached[reached.length-1]||'fifties'
}
function displayFrame(f){
 return !['sixties','later','seventies','beyond'].includes(f.id)||memoriesFor(f.id).length>0;
}
function eraTitle(f){return nextEras.includes(f.id)?'나의 '+f.name:f.name}
function trailScene(origin){
 const src=['walk','seat','study'].includes(origin)?origin:'walk';
 go('path','trail~'+src);
}
function flowerTrail(from){
 document.body.dataset.garden='trail';el('kicker').textContent='정원 길 끝에서';el('title').textContent='앞으로 써 갈 이야기';el('desc').textContent='';
 el('back').textContent=from==='study'?'‹ 서재 앨범으로':from==='seat'?'‹ 그네로 돌아가기':'‹ 정원으로 돌아가기';el('back').onclick=()=>closeAlbum(from);
 actions.append(button('그네에서 내가 그리는 삶 펼치기',()=>goFuture('seat')));
 const next=nextEras[nextEras.indexOf(presentEra())+1];
 if(next){const box=make('details',{class:'new-era'});box.append(make('summary',{},'새로운 시절의 첫 장면 남기기'));
  box.append(button(eraTitle(frameInfo(next))+' 첫 장면 쓰기',()=>rememberCompose(next,true,from),'soft'));roomBox.append(box)}
}

let carouselId='fifties',welcomed=false;
function gardenState(section){
 const [mode='walk',source='walk',id='before']=String(section||'').split('~');
 if(mode==='album'&&frameInfo(id))return {mode,source:['walk','seat','study'].includes(source)?source:'walk',id:frameKey(id)};
 if(mode==='trail')return {mode:'trail',source:['walk','seat','study'].includes(source)?source:'walk'};
 if(mode==='future')return {mode:'future',source:'seat'};
 return {mode:mode==='seat'?'seat':'walk',source:mode==='seat'?'seat':'walk'};
}
function albumLink(id,source){return 'album~'+source+'~'+frameKey(id)}
function openAlbum(id,source){const f=frameInfo(id);if(!f)return;carouselId=f.id;go('path',albumLink(f.id,source||'walk'))}
function closeAlbum(source){if(source==='study')go('study','연대기');else go('path',source==='seat'?'seat':'walk')}
function rememberCompose(id,beginsEra=false,origin='walk'){
 const f=frameInfo(id);if(!f)return;
 openForm('이야기 이어쓰기',p=>{
  const entry=field(p,'어떤 이야기가 떠오르세요?','textarea','',{placeholder:'한 줄을 쓰거나 사진만 담아도 좋아요.'});
  const files=attachments(p,{voice:true}),share=sharing(p);
  submit(p,'액자에 담기',async()=>{
   if(!entry.value.trim()&&!files().length)throw Error('글이나 사진, 음성, 자료를 하나 담아주세요.');
   await write({id:uid(),type:'memory',frame:f.id,beginsEra,body:entry.value.trim(),files:files(),date:today(),...share()});
  },beginsEra?()=>openAlbum(f.id,origin):null)
 },f.name)
}
function pictureZoom(file){
 openForm('사진 크게 보기',p=>{p.append(make('img',{class:'zoom-image',src:fileUrl(file,modalUrls),alt:file.name||'액자 속 사진'}))});
}
function album(box,f){
 const rows=memoriesFor(f.id);
 if(!rows.length&&oldFrames.includes(f))box.append(note(f.hint));
 if(!rows.length&&!oldFrames.includes(f))box.append(note('여기에 두고 싶은 사진이나 이야기가 있나요?'));
 for(const r of rows){
  const c=make('article',{class:'album-entry',id:'memory-'+r.id});if(r.body)c.append(txt('p',r.body,'prose'));
  for(const a of r.files||[]){
   if(a instanceof Blob&&a.type.startsWith('image/')&&!a.type.includes('svg')){
    const b=button('',()=>pictureZoom(a),'album-photo');b.setAttribute('aria-label','사진 크게 보기');b.append(make('img',{src:fileUrl(a),alt:a.name||'액자 속 사진'}));c.append(b);
   }else media(c,[a])
  }
  box.append(c)
 }
}
function timeline(box,source='study'){
 const section=make('section',{class:'gallery'}),heading=make('div',{class:'shelf-head'});
 const prev=button('‹',()=>step(-1),'shelf-arrow'),next=button('›',()=>step(1),'shelf-arrow');
 prev.setAttribute('aria-label','이전 액자');next.setAttribute('aria-label','다음 액자');
 const arrows=make('div',{class:'shelf-arrows'});add(arrows,prev,next);add(heading,txt('h2','추억의 액자'),arrows);
 const strip=make('div',{class:'frame-strip','aria-label':'시절별 액자'});
 const nodes=frameList.filter(displayFrame).map(f=>{
  const tile=button('',()=>openAlbum(f.id,source),'frame-tile');tile.dataset.key=f.id;tile.setAttribute('aria-label',eraTitle(f)+' 액자 열기');
  add(tile,make('img',{src:frameCover(f),alt:'',loading:'lazy'}),txt('span',eraTitle(f)));if(f.id===presentEra())tile.append(txt('small','살아가는 중','era-state'));strip.append(tile);return tile
 });
 const onward=button('',()=>trailScene(source),'trail-tile path-sign');onward.style.backgroundImage='url('+assets.flower+')';onward.append(txt('span','앞으로 써 갈 이야기'));strip.append(onward);nodes.push(onward);
 function nearest(){const x=strip.getBoundingClientRect().left;return nodes.reduce((best,n)=>Math.abs(n.getBoundingClientRect().left-x)<Math.abs(best.getBoundingClientRect().left-x)?n:best,nodes[0])}
 function update(){const max=strip.scrollWidth-strip.clientWidth;prev.disabled=strip.scrollLeft<2;next.disabled=strip.scrollLeft>=max-2}
 function step(dir){const idx=nodes.indexOf(nearest());const n=nodes[Math.max(0,Math.min(idx+dir,nodes.length-1))];strip.scrollLeft+=n.getBoundingClientRect().left-strip.getBoundingClientRect().left;update()}
 strip.onscroll=update;add(section,heading,strip);box.append(section);
 const sel=nodes.find(n=>n.dataset.key===carouselId);
 requestAnimationFrame(()=>{if(!strip.isConnected)return;if(sel)strip.scrollLeft+=sel.getBoundingClientRect().left-strip.getBoundingClientRect().left;update()});
 if(source==='study'){
  const cabinet=make('details',{class:'old-albums'});cabinet.append(make('summary',{},'장면으로 찾기'));
  for(const f of oldFrames)cabinet.append(button(f.name,()=>openAlbum(f.id,'study'),'soft'));
  section.append(cabinet)
 }
}
function gardenView(){
 const s=gardenState(tab),f=frameInfo(s.id);document.body.dataset.garden=s.mode;
 if(s.mode==='trail')return flowerTrail(s.source);
 if(s.mode==='future')return futureBook('seat');
 if(s.mode==='album'){
  el('kicker').textContent='추억의 액자';el('title').textContent=eraTitle(f);el('desc').textContent=f.id===presentEra()?'살아가는 중':'';
  el('back').textContent=s.source==='seat'?'‹ 그네로 돌아가기':s.source==='study'?'‹ 서재로 돌아가기':'‹ 정원으로 돌아가기';
  el('back').onclick=()=>closeAlbum(s.source);
  album(roomBox,f);actions.append(button(f.id===presentEra()?'오늘의 한 장면 남기기':'이야기 이어쓰기',()=>rememberCompose(f.id)));return
 }
 const rest=s.mode==='seat';
 el('kicker').textContent=rest?'정원의 그늘 아래':'';
 el('title').textContent=rest?'잠시, 그네에서':'나의 정원';
 el('desc').textContent=rest?'차 한 잔 곁에 두고 쉬어가세요.':'그네에 앉거나 마음 가는 액자를 펼쳐보세요.';
 if(rest){el('back').textContent='‹ 그네에서 일어나기';el('back').onclick=()=>go('path','walk')}
 const way=make('div',{class:'garden-ways'});if(rest)way.append(button('내가 그리는 삶 펼치기',()=>goFuture('seat')));if(!rest)way.append(button('그네에 앉기',()=>go('path','seat')));
 way.append(button('현관으로 걷기',()=>go('door','',true),'soft'));roomBox.append(way);
 timeline(roomBox,rest?'seat':'walk');
}
function gardenPicture(){
 const s=gardenState(tab),pic=el('picture'),objs=el('objects');
 if(s.mode==='trail'){for(const key of ['dayArt','duskArt'])el(key).style.backgroundImage='url('+assets.flower+')';objs.append(txt('span','앞으로 써 갈 이야기','trail-plaque'));pic.setAttribute('aria-label','수국 사이로 이어지는 정원 꽃길');return}
 if(s.mode==='album'){
  const f=frameInfo(s.id),img=frameCover(f);for(const key of ['dayArt','duskArt'])el(key).style.backgroundImage='url("'+img+'")';
  pic.setAttribute('aria-label',f.name+' 액자');return;
 }
 const rest=s.mode==='seat'||s.mode==='future',img=rest?'seat':'path';
 el('dayArt').style.backgroundImage='url('+assets[img+'D']+')';el('duskArt').style.backgroundImage='url('+assets[img+'E']+')';
 if(s.mode==='future')return;
 if(rest){const book=button('내가 그리는 삶',()=>goFuture('seat'),'tea-book');book.setAttribute('aria-label','찻잔 곁의 미래의 책 펼치기');objs.append(book)}
 const choice=button('',()=>openAlbum('child',rest?'seat':'walk'),'photo-target');choice.setAttribute('aria-label','정원 그림 속 어린 시절 액자 열기');objs.append(choice);
 if(!rest){const sit=button('',()=>go('path','seat'),'swing-target');sit.setAttribute('aria-label','그림 속 그네에 앉기');objs.append(sit)}
 pic.setAttribute('aria-label',rest?'그네에서 바라본 찻잔과 정원':'나무 그늘 아래 두 사람용 그네와 찻자리')
}
function notebook(r){const now=r?{...r}:{id:uid(),type:'work',date:today()};openForm(r?'업무노트 이어 쓰기':'업무노트 쓰기',p=>{const title=field(p,'업무 이름','input',r?.title||'',{required:'',maxlength:220}),source=select(p,'어디서 한 일인가요?',['마이온','WAVE ONE 본진','업무센터','설계사허브','강의센터','닷츠','Work'],r?.source);const done=field(p,'오늘 한 일','textarea',r?.done||''),progress=field(p,'어디까지 했는지','textarea',r?.inProgress||''),next=field(p,'다음에 이어갈 일','input',r?.next||'');submit(p,'업무노트 저장',()=>write({...now,title:title.value.trim(),source:source.value,done:done.value.trim(),inProgress:progress.value.trim(),next:next.value.trim()},r?.updated||''))})}
const officeSites=house.officeSites;
function workCenterLink(){const target=officeSites.find(([label])=>label.startsWith('업무센터'));return target?ext('업무센터에서 원래 메모 보기',target[1]):button('마이온 메모함 열기',()=>house.quick(),'soft')}

function officeDirectory(){return house.officeDirectory||{channels:[],systems:house.officeSites.map(([label,url])=>({label,url})),shortcuts:[]}}
function directoryLinks(key){
 const panel=make('nav',{class:'office-list'}),entries=officeDirectory()[key]||[];
 for(const {label,url} of entries){const a=url.startsWith('#')?myon(label,url.slice(1)):ext(label,url);panel.append(a)}
 return panel
}
function officePocket(title,key){const fold=make('details',{class:'office-pocket'});fold.append(make('summary',{},title),directoryLinks(key));return fold}
function monitor(){
 openForm('업무 모니터',p=>{
  const programs=make('nav',{class:'screen-programs','aria-label':'회사와 업무센터'});
  for(const [i,[name,url]] of officeSites.entries()){
   const a=ext(name,url);a.className='work-program';replaceContents(a);
   const glyph=txt('span',(['W','▤','▥','▰','✦'][i]||'▤'),'program-icon');glyph.setAttribute('aria-hidden','true');
   add(a,glyph,txt('strong',name),txt('small','↗'));programs.append(a)
  }
  p.append(programs)
 })
}
const myonCollabSources = Object.freeze({
  testRoom: 'https://docs.google.com/document/d/1fR--WKRIssomM2quzv2hKa4Iwse-XrZNRrGR2pWzkEQ/edit',
  drive: 'https://drive.google.com/drive/folders/173BfJ47LalawZZCc9X2jdyAUjnarrqjx'
});

function collabSourceLink(label, detail, href) {
  const link = make('a', {href, target:'_blank', rel:'noopener noreferrer', class:'myon-collab-door'});
  const labelGroup = make('span');
  labelGroup.append(txt('strong', label), txt('small', detail));
  link.append(labelGroup, make('span', {'aria-hidden':'true'}, '↗'));
  link.setAttribute('aria-label', label + ' · 새 창');
  return link;
}

function collabRoom() {
  const room = make('div', {class:'myon-collab'});
  const note = make('article', {class:'myon-collab-note', 'aria-labelledby':'myon-collab-task'});
  const title = make('h2', {id:'myon-collab-task'}, '마이온 집 고도화');
  const list = make('dl');
  list.append(
    txt('dt', '결정한 것'),
    txt('dd', '시간대 디자인, 공간 빠른 이동, 온이의 테스트방 링크를 운영에 반영했어요.'),
    txt('dt', '이어서 할 일'),
    txt('dd', '갤럭시에서 Google 로그인과 가족 식탁 사진·편지 저장 및 검색을 확인해요.')
  );
  note.append(make('time', {datetime:'2026-12-02', class:'myon-collab-date'}, '12월 2일 작업 기록'), title, list);

  const links = make('nav', {class:'myon-collab-links', 'aria-label':'협업 원본 열기'});
  links.append(
    collabSourceLink('최신 테스트 확인', '마이온 테스트방', myonCollabSources.testRoom),
    collabSourceLink('협업 원본 열기', '노아·하라 Drive 협업방', myonCollabSources.drive)
  );
  room.append(note, links);
  roomBox.append(room);
}

function office(){
 const toolsOpen=tab==='회사와 도구';document.body.dataset.office=toolsOpen?'tools':'notes';
 el('desc').textContent='';
 if(toolsOpen){
  const stage=make('section',{class:'tools-desk','aria-label':'사무실 책상'});stage.style.backgroundImage='url('+assets.toolsDesk+')';
  const screen=button('업무 모니터 켜기',monitor,'desk-object monitor-switch');
  const board=ext('밴드 업무공지',house.band);board.className='desk-object pinboard-note';board.setAttribute('aria-label','네이버 밴드 업무공지 · 새 창');
  const caseLink=button('메일·카톡 문구함',()=>openForm('메일·문구와 바로가기',p=>p.append(directoryLinks('shortcuts'))),'desk-object brass-label');
  add(stage,screen,board,caseLink);roomBox.append(stage,officePocket('채널·공지','channels'),officePocket('업무 시스템','systems'),officePocket('메일·문구와 바로가기','shortcuts'),button('협업방 열기',()=>go('collab'),'soft'));return
 }
 const journal=make('article',{class:'office-journal'});
 const heading=make('div',{class:'journal-label'});
 add(heading,txt('small',humanDate(today())),txt('h2','업무노트'));journal.append(heading);
 const tasks=all('work');
 const writeButton=button('',()=>notebook(),'journal-write');
 add(writeButton,txt('span','✎','pen-glyph'),txt('strong','업무노트 쓰기'));journal.append(writeButton);
 if(tasks.length){
  const logs=make('div',{class:'work-lines'});
  for(const r of tasks)logEntry(logs,r.title,stamp(r.date)+' · '+r.source+(r.next?' · 다음 '+r.next:''),()=>notebook(r));
  journal.append(logs)
 }
 const tabsRow=make('nav',{class:'ribbon-tabs','aria-label':'마이온 업무 기록'});
  tabsRow.append(button('빠른 메모',e=>callOni('memo',e.currentTarget),'note-ribbon'));
 for(const [name,dest] of [['업무일지','worknotes'],['작업노트','workshop']]){const link=myon(name,dest);link.className='note-ribbon';tabsRow.append(link)}
 tabsRow.append(button('협업방 열기',()=>go('collab'),'note-ribbon'));
 add(roomBox,journal,tabsRow)
}

function bagPage(){const parked=one('bag'),current=parked&&one(parked.workId),available=all('work').filter(r=>r.next);
 if(current&&parked.hung){const c=card(roomBox,'걸어둔 가방',current.title);c.append(txt('p',current.next||'다음 할 일을 모두 마쳤어요.'));c.append(button('가방 들고 일 이어가기',async()=>{try{await write({...parked,hung:false},parked.updated);go('work');notebook(one(current.id))}catch{notice('가방 상태를 바꿀 수 없어요.')}}));return}
 if(!available.length){add(roomBox,note('업무노트에 다음 할 일을 남기면 그대로 가방에 넣을 수 있어요.'),button('업무노트 쓰기',()=>notebook(),'soft'));return}
 for(const r of available){const c=card(roomBox,r.title,r.next);c.append(button('이 일로 가방 걸기',async()=>{try{await write({type:'bag',id:'bag',workId:r.id,hung:true},parked?.updated||'');render();notice('가방을 걸었어요. 오늘은 편히 쉬세요.')}catch{notice('가방을 걸지 못했어요. 다시 열어주세요.')}},'soft'))}}
function sharing(p,row){const group=make('fieldset',{class:'share'});group.append(txt('legend','누구에게 남길까요?'));p.append(group);const when=select(group,'보관 방식',[['private','나만 간직하기'],['now','지금 가족에게 보여줄 기록'],['later','나중에 전할 기록']],row?.when||'private');const names=make('div',{class:'checks'});group.append(names);const inputs=family.map(name=>{const l=make('label'),n=make('input',{type:'checkbox',value:name});n.checked=!!row?.to?.includes(name);add(l,n,document.createTextNode(name));names.append(l);return n});const adjust=()=>{names.hidden=when.value==='private'};when.onchange=adjust;adjust();return ()=>{const to=when.value==='private'?[]:inputs.filter(x=>x.checked).map(x=>x.value);if(when.value!=='private'&&!to.length)throw Error('보여줄 가족을 골라주세요.');return {when:when.value,to}}}
function qtForm(existing,evening=false){const r=existing||{id:'qt-'+today(),type:'qt',date:today()};openForm(evening?'적용과 감사기도':'말씀과 오늘의 결단',p=>{
 let ref,thought,promise,act,thanks;
 if(!evening){ref=field(p,'말씀 장·절','input',r.ref||'',{required:'',placeholder:'예. 창세기 33:1–11'});thought=field(p,'마음에 남은 말씀과 묵상','textarea',r.thought||'');promise=field(p,'오늘의 결단','input',r.promise||'',{placeholder:'오늘 내가 살아낼 한 가지'})}else{if(r.promise)add(p,note('이날의 결단'),txt('p',r.promise,'quote'));act=field(p,'실제로 어떻게 살아냈나요?','textarea',r.act||'');thanks=field(p,'하나님께 올려드리는 기도','textarea',r.thanks||'')}
 submit(p,evening?'적용·기도 남기기':'말씀과 결단 남기기',()=>{if(evening&&!act.value.trim()&&!thanks.value.trim())throw Error('오늘의 적용이나 기도를 한 줄 남겨주세요.');return write({...r,...(evening?{act:act.value.trim(),thanks:thanks.value.trim()}:{ref:ref.value.trim(),thought:thought.value.trim(),promise:promise.value.trim()})},existing?.updated||'')})},stamp(r.date)+' · 개인 기도 기록')}
function prayer(){const allQt=all('qt'),r=one('qt-'+today())||allQt.find(x=>x.date===today()&&(x.nativeKind==='QT'||x.dailyReading));
 if(tab==='말씀 책갈피'){if(!allQt.length)roomBox.append(note('QT를 남긴 구절에 책갈피가 꽂혀요.'));const groups=new Map();allQt.forEach(q=>{const key=q.ref.replace(/\s+/g,'').replace(/[–—]/g,'-');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(q)});for(const items of groups.values()){const c=card(roomBox,items[0].ref);for(const q of items){logEntry(c,stamp(q.date),q.promise||q.thought||q.ref,()=>qtForm(q));if(q.act||q.thanks)c.append(txt('p',[q.act,q.thanks].filter(Boolean).join('\n'),'prose'));c.append(button('이날의 적용·기도 이어 쓰기',()=>qtForm(q,true),'soft'))}}return}
 if(r){const c=card(roomBox,r.ref,stamp(r.date));for(const [l,v] of [['묵상',r.thought],['결단',r.promise],['적용',r.act],['기도',r.thanks]])if(v)add(c,txt('small',l),txt('p',v,'prose'));add(actions,button('적용·감사기도 이어 쓰기',()=>qtForm(r,true)),button('아침 기록 열기',()=>qtForm(r),'soft'))}else actions.append(button('오늘의 QT 쓰기',()=>qtForm()));add(extra,myon('성경 읽기','qt//read'),myon('온라인 예배실','qt//online'))}
function furnishRoom(){
 const furniture=scene==='prayer'?'devotional':scene==='bed'?'radio-cabinet':scene==='bag'?'bag-ticket':scene==='table'?'letter-tray':scene==='study'&&tab==='나의 살림'?'ledger-book':scene==='study'&&tab==='가족이 알아둘 것'?'family-folder':scene==='living'&&tab==='사람과 만남'?'visitors-book':'';
 if(!furniture)return;
 const surface=make('section',{class:'furnishing '+furniture});
 const labels={'devotional':tab==='말씀 책갈피'?'말씀 책갈피':'오늘의 말씀과 기도','radio-cabinet':'침대 곁 라디오','bag-ticket':'내일의 가방','letter-tray':tab==='가족별 미리보기'?'가족에게 남긴 것':'식탁 위 편지','ledger-book':'나의 살림장','family-folder':'가족 보관함','visitors-book':'만남 수첩'};
 surface.append(txt('h2',labels[furniture],'object-title'));
 while(roomBox.firstChild)surface.append(roomBox.firstChild);
 if(actions.childElementCount){const tools=make('div',{class:'object-actions'});while(actions.firstChild)tools.append(actions.firstChild);surface.append(tools)}
 roomBox.append(surface);
}
function tvSet(){
 const set=make('section',{class:'television'}),display=make('div',{class:'tv-glass'});
 const play=ext('내 YouTube 구독 보기','https://www.youtube.com/feed/subscriptions');play.className='tv-play';
 add(display,txt('span','거실 TV'),play);set.append(display);roomBox.append(set)
}
el('houseMainExit').onclick=()=>openOriginal('#today');el('myonNativeOniMenu').onclick=()=>{houseMenu.close();openOriginal('#oni')};
function thresholdWays(){
 if(scene!=='door'&&scene!=='home')return;
 const atDoor=scene==='door';el('back').hidden=true;
 const row=make('nav',{class:'garden-doors','aria-label':'정원과 현관으로 가는 길'});roomBox.prepend(row);
 function view(name,art,where,section){
  const b=button('',()=>go(where,section),'little-view');if(section==='seat')b.classList.add('swing-view');b.append(make('img',{src:assets[art],alt:''}),txt('span',name));row.append(b)
 }
 if(atDoor){
  el('kicker').textContent='';el('title').textContent='우리 집 현관';el('desc').textContent='';
  const todayLinks=make('nav',{class:'object-actions','aria-label':'나의 오늘'});
  todayLinks.append(myon('나의 오늘','today'),myon('일정 보기','today//schedule'));
  roomBox.prepend(todayLinks);
  const forward=actions.querySelector('button');if(forward){forward.classList.add('threshold-key');roomBox.prepend(forward)}
 }else view('현관으로', 'doorD','door','');
 view('정원 산책길','pathD','path','walk');view('그네로 가기','pathD','path','seat')
}

const horizons=[1,3,5,10,20,30];
function chronological(list){
 const key=r=>[r.date||'',r.created||r.updated||'',r.id].join('|');
 return list.slice().sort((a,b)=>key(a).localeCompare(key(b)));
}
function bookRoute(who,id=''){return 'book~'+recipients.indexOf(who)+'~'+id}
function openBook(who,id=''){go('study',bookRoute(who,id))}
function bookRecords(who){return chronological(all('letter').filter(r=>r.who===who))}
function futureRoute(year,id='',reply=''){return ['future',year,id,reply].join('~')}
function goFuture(source,year=1,id='',reply=''){go(source==='living'?'living':'path',futureRoute(year,id,reply))}
function futureState(section){
 const [,raw,id='',reply='']=section.split('~');
 return {year:horizons.includes(Number(raw))?Number(raw):1,id,reply};
}
function imageFile(file){return file instanceof Blob&&file.type.startsWith('image/')&&!file.type.includes('svg')}
function rowLabel(r){return (r.body||'').trim().split('\n')[0].slice(0,48)||'사진과 목소리로 남긴 편지'}
function goAfterSave(row,source){
 if(source==='future'&&row.dreamId){const dream=one(row.dreamId);if(dream){goFuture(scene,dream.year,dream.id,row.id);return}}
 openBook(row.who,row.id);
}
function letterForm(r,opts={}){
 const recipient=opts.who||r?.who||person;const draftable=!opts.dream&&!r?.dreamId;const old=draftable?currentDraft(draftKey(recipient,r?.id)):null;
 const dream=opts.dream||one(r?.dreamId),id=r?.id||old?.letterId||uid();
 let saved;
 openForm(dream?'지금의 내가 답장하기':r?'편지 다듬기':'편지 쓰기',p=>{
  const who=select(p,'받는 사람',recipients,dream?'나에게':r?.who||opts.who||person);
  if(draftable)who.disabled=true;
  if(dream){who.disabled=true;const excerpt=card(p,dream.year+'년 후의 나에게 썼던 글');excerpt.append(txt('p',dream.body,'prose'))}
  const date=field(p,'편지 날짜','input',old?.date||r?.date||today(),{type:'date',required:''});
  const v=field(p,dream?'오늘의 답장':'편지','textarea',old?.body??r?.body??'',{placeholder:dream?'지금 돌아보니…':'오늘 네게 전하고 싶은 말은…'});
  const files=attachments(p,{voice:true,existing:old?.files||r?.files||[],reusePhotos:true});
  const place=select(p,'편지를 둘 곳',[['drawer','내 서랍 · 나만 간직하기'],['table','가족 식탁에 놓기'],['later','나중에 전할 편지']],old?.place||r?.place||'drawer');
  const fix=()=>{place.disabled=who.value==='나에게';if(place.disabled)place.value='drawer'};
  if(r&&Object.keys(r.photoBacks||{}).length)who.disabled=true;
  who.onchange=fix;fix();
  const draft=draftable?trackLetterDraft(p,who.value,r?.id,()=>({letterId:id,body:v.value,files:files(),date:date.value,place:place.value})):null;if(draft){unhookLetterDraft=draft.unbind;}
  submit(p,dream?'답장 간직하기':'편지 보관하기',async()=>{
   if(!v.value.trim()&&!files().length)throw Error('글을 쓰거나 사진·음성을 담아주세요.');
   saved=await writeLetterWithDraft({...r,id,type:'letter',who:who.value,body:v.value.trim(),files:files(),date:date.value,created:r?.created||r?.updated||new Date().toISOString(),place:place.value,...(dream?{dreamId:dream.id}:{})},r?.updated||'',draft);
  },()=>goAfterSave(saved,opts.source))
 },dream?'답장은 나에게 쓴 편지책에서도 읽을 수 있어요.':'식탁에 둔 편지는 내 집에서 다시 펼칠 수 있어요.');
}
function reusePicker(wrap,attach){
 const photos=[];
 for(const r of rows.filter(r=>['memory','letter','dream'].includes(r.type))){
  (r.files||[]).forEach(f=>{if(imageFile(f))photos.push({file:f,group:r.type==='memory'?(frameInfo(r.frame)?.name||'정원 액자'):r.type==='dream'?r.year+'년 후의 나':r.who+' 쓴 편지'})})
 }
 if(!photos.length)return;
 const details=make('details',{class:'kept-photos'}),grid=make('div',{class:'photo-picks'});
 details.append(make('summary',{},'간직한 사진에서 고르기'),grid);wrap.append(details);
 for(const {file,group} of photos){
  const b=button('',()=>{attach(file);details.open=false;dirty=true;notice('사진을 담았어요.')},'photo-pick');
  add(b,make('img',{src:fileUrl(file,modalUrls),alt:'',loading:'lazy'}),txt('span',group),txt('small',file.name||'사진'));grid.append(b)
 }
}
function photoBackEditor(row,index,after){
 const previous=row.photoBacks?.[index]||{};
 openForm('사진 뒷면에 남기기',p=>{
  const f=row.files[index];
  add(p,make('img',{class:'photo-thumb',src:fileUrl(f,modalUrls),alt:f.name||'선택한 사진'}));
  const caption=field(p,'사진 뒤에 쓸 한마디','textarea',previous.caption||'',{placeholder:row.who+' 들려주고 싶은 이야기'});
  const voice=attachments(p,{voice:true,oneAudio:true,accept:'audio/*',existing:previous.audio?[previous.audio]:[]});
  submit(p,'이 사진에 간직하기',async()=>{
   if(!caption.value.trim()&&!voice().length)throw Error('한마디를 적거나 목소리를 담아주세요.');
   const photoBacks={...row.photoBacks,[index]:{caption:caption.value.trim(),audio:voice()[0]||null}};
   await write({...row,created:row.created||row.updated,photoBacks},row.updated);
  },after)
 },row.who+' · '+(row.files[index].name||'사진'));
}
let revealPhoto='';
function mountPhoto(parent,row,index,editable,scope){
 const file=row.files[index],back=row.photoBacks?.[index]||{},key=row.id+'~'+index;
 const card=make('figure',{class:'letter-photo'});parent.append(card);
 const url=fileUrl(file,scope),voiceUrl=back.audio instanceof Blob?fileUrl(back.audio,scope):'';
 let flipped=revealPhoto===key;
 function draw(restoreFocus=false){
  card.querySelector('audio')?.pause();replaceContents(card);card.dataset.side=flipped?'back':'front';
  const toggle=button(flipped?'사진 앞면 보기':voiceUrl?'사진 뒤집어 목소리 듣기':'사진 뒤집기',()=>{flipped=!flipped;revealPhoto=flipped?key:'';draw(true)},'turn-photo');
  toggle.setAttribute('aria-expanded',String(flipped));
  if(!flipped){
   const face=button('',()=>toggle.click(),'photo-face');face.setAttribute('aria-label',(file.name||'사진')+' 뒤집기');face.append(make('img',{src:url,alt:file.name||'편지에 담은 사진',loading:'lazy'}));card.append(face)
  }else{
   card.append(txt('small',row.who+' · 사진 뒷면','imprint'));
   if(back.caption)card.append(txt('p',back.caption,'hand-note'));
   if(voiceUrl)card.append(make('audio',{controls:'',preload:'metadata',src:voiceUrl,'aria-label':row.who+' 남긴 사진 뒷면 목소리'}));
   if(!back.caption&&!voiceUrl)card.append(note('아직 사진 뒷면이 비어 있어요.'));
   if(editable)card.append(button(back.caption||voiceUrl?'한마디·목소리 다듬기':'한마디·목소리 남기기',()=>photoBackEditor(row,index,()=>{revealPhoto=key;render()}),'soft'));
  }
  card.append(toggle);if(restoreFocus)toggle.focus({preventScroll:true})
 }
 draw()
}
function pageContents(parent,row,editable=true,scope=urls){
 if(row.body)parent.append(txt('p',row.body,'page-text'));
 (row.files||[]).forEach((f,i)=>{if(imageFile(f))mountPhoto(parent,row,i,editable,scope);else media(parent,[f],scope)});
}
function letterRead(r){openForm(r.who+' 쓴 편지',p=>{p.append(note(stamp(r.date)));pageContents(p,r,false,modalUrls)})}
let pageSounds=true;
try{pageSounds=localStorage.getItem(privateSetting('page-sound'))!=='off'}catch{}
const turnAudio=new Audio();
turnAudio.preload='none';turnAudio.volume=.42;
function brushPaper(){
 if(!pageSounds)return;
 try{if(!turnAudio.getAttribute('src'))turnAudio.src=assets.turnSound;turnAudio.currentTime=0;const started=turnAudio.play();if(started)started.catch(()=>{})}catch{}
}
function paperSwitch(){
 const toggle=button('',()=>{pageSounds=!pageSounds;if(!pageSounds)turnAudio.pause();try{localStorage.setItem(privateSetting('page-sound'),pageSounds?'on':'off')}catch{}draw()},'sound-pin');
 function draw(){toggle.textContent='종이 소리 '+(pageSounds?'켬':'끔');toggle.setAttribute('aria-label','종이 소리');toggle.setAttribute('aria-pressed',String(pageSounds))}
 draw();return toggle
}
function humanDate(value){
 const [y,m,d]=String(value||'').split('-').map(Number);
 return y&&m&&d?y+'년 '+m+'월 '+d+'일':'날짜 없는 편지'
}
function reducedMotion(){return matchMedia('(prefers-reduced-motion: reduce)').matches}
function pageFx(node,cls){
 if(!node||reducedMotion())return;
 node.classList.add(cls);
 node.addEventListener('animationend',e=>{if(e.target===node||e.pseudoElement)node.classList.remove(cls)},{once:true});
}
function bookshelf(){
 const station=make('section',{class:'study-station','aria-label':'서재 책장'}),shelf=make('div',{class:'bound-shelf'});station.append(shelf);
 const books=make('div',{class:'standing-books'});shelf.append(books);
 for(const [i,name] of [...recipients,'내가 걸어온 길'].entries()){
  const isAlbum=i===recipients.length;
  const spine=button('',()=>{
   if(books.dataset.moving)return;books.dataset.moving='true';spine.classList.add('pull-volume');
   const pick=()=>{if(!spine.isConnected)return;if(isAlbum){go('study','연대기');return}brushPaper();openBook(name,openVolume?.who===name?openVolume.id:'');pageFx(roomBox.querySelector('.bound-reader'),'cover-lifts')};
   if(reducedMotion())pick();else setTimeout(pick,230)
  },'book-spine');
  if(openVolume?.who===name){spine.classList.add('ribbon-mark');spine.title='펼쳐 둔 페이지로 돌아가기'}
  spine.dataset.tone=String(i);spine.setAttribute('aria-label',name+(isAlbum?' 앨범 펼치기':' 편지책 열기'));
  spine.append(txt('span',name,'spine-title'));books.append(spine)
 }
 const foot=make('div',{class:'cabinet-base'});
 const drawer=myon('나의 자료실','files');drawer.className='archive-drawer';drawer.setAttribute('aria-label','나의 자료실 서랍 열기 · 새 창');
 const plaque=myon('마이온 도서관','book-library');plaque.className='library-plaque';plaque.setAttribute('aria-label','마이온 도서관 열기 · 새 창');
 add(foot,drawer,plaque);station.append(foot);roomBox.append(station)
}
function letters(){
 const parts=tab.split('~'),who=parts[0]==='book'?recipients[Number(parts[1])]:null;
 if(!who){bookshelf();return}
 person=who;document.body.dataset.reading='letter';el('title').textContent=who+' 쓴 편지';el('kicker').textContent='서재 · 편지책';el('desc').textContent='';
 el('back').textContent='‹ 책장에 꽂기';el('back').onclick=()=>{markVolume(null);go('study','책장')};
 const list=bookRecords(who),found=list.findIndex(r=>r.id===parts[2]),index=found<0?list.length-1:found,row=list[index];
 markVolume(who,row?.id||'');
 const flip=(newIndex)=>{
  if(newIndex<0||newIndex>=list.length||newIndex===index||!book.isConnected||dialog.open||oni.open)return;
  const dir=newIndex>index?'leaf-forward':'leaf-back';brushPaper();openBook(who,list[newIndex].id);
  pageFx(roomBox.querySelector('.bound-reader'),dir);
  const nextPage=roomBox.querySelector('.page-heading');if(nextPage)nextPage.focus({preventScroll:true})
 };
 const book=make('article',{class:'bound-reader','data-tone':recipients.indexOf(who),'aria-label':who+' 편지책'});roomBox.append(book);
 const left=make('div',{class:'endpaper'}),paper=make('div',{class:'hand-page'});add(book,left,paper);
 add(left,txt('small','서재','bookplate-top'),txt('strong',who,'inside-title'),txt('span','편지책','inside-subtitle'));
 const date=row?.date||today();const title=txt('h2',humanDate(date),'page-heading');title.tabIndex=-1;
 add(paper,title);
 if(row){
  pageContents(paper,row);const opt=make('div',{class:'margin-notes'});
  if(row.dreamId&&one(row.dreamId)){const d=one(row.dreamId);opt.append(button('그때 그린 미래와 함께 읽기',()=>goFuture('seat',d.year,d.id,row.id),'textBtn'))}
  add(opt,button('편지 다듬기',()=>letterForm(row),'textBtn'));opt.append(button('가족에게에서 이 편지 열기',()=>house.native('letter',row.id),'textBtn'));paper.append(opt)
 }else paper.append(note('오늘의 마음을 첫 장에 담아보세요.'));
 const compose=button('오늘 편지 쓰기',()=>letterForm(null,{who}),'ink-tab');paper.append(compose);
 if(list.length){const turns=make('nav',{class:'page-turn','aria-label':'편지 페이지'});
  const prev=button('‹ 이전 장',()=>flip(index-1),'turn-tab'),next=button('다음 장 ›',()=>flip(index+1),'turn-tab');
  prev.setAttribute('aria-label','이전 편지');next.setAttribute('aria-label','다음 편지');prev.disabled=index===0;next.disabled=index===list.length-1;
  add(turns,prev,txt('small',(index+1)+' / '+list.length+'쪽'),next);paper.append(turns)
 }
 const toolbar=make('div',{class:'desk-edge'});roomBox.append(toolbar);
 if(list.length>1){
  const pick=select(toolbar,'날짜별 편지 목차',list.map((r,i)=>[r.id,humanDate(r.date)+' · '+(i+1)+'쪽 · '+rowLabel(r)]),row.id);
  pick.onchange=()=>flip(list.findIndex(r=>r.id===pick.value))
 }
 toolbar.append(paperSwitch());
 const interactive='button, a, audio, input, textarea, select, summary, label, [contenteditable=true]';
 let start=null;
 paper.addEventListener('touchstart',e=>{start=e.touches.length===1&&!e.target.closest(interactive)?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
 paper.addEventListener('touchcancel',()=>{start=null});
 paper.addEventListener('touchend',e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];start=null;if(Math.abs(dx)>55&&Math.abs(dx)>1.7*Math.abs(dy))flip(index+(dx<0?1:-1))},{passive:true});
 book.tabIndex=0;book.onkeydown=e=>{if(e.target.closest(interactive)||e.altKey||e.ctrlKey||e.metaKey)return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();flip(index+(e.key==='ArrowRight'?1:-1))}}
}

function futureForm(year,source){
 let saved;
 openForm(year+'년 후의 나',p=>{
  const v=field(p,'그때 어떤 모습으로 살고 싶으세요?','textarea','',{placeholder:'마음에 그려지는 장면을 한 줄 남겨보세요.'});
  const files=attachments(p,{reusePhotos:true});
  submit(p,'미래의 책에 담기',async()=>{
   if(!v.value.trim()&&!files().length)throw Error('글을 쓰거나 사진·자료를 담아주세요.');
   saved=await write({id:uid(),type:'dream',year,body:v.value.trim(),files:files(),date:today(),created:new Date().toISOString()},'');
  },()=>goFuture(source,year,saved.id))
 });
}
function futureBook(source){
 const state=futureState(tab),year=state.year;
 document.body.dataset.reading='future';el('title').textContent='내가 그리는 삶';el('kicker').textContent=source==='seat'?'정원의 그네 · 미래의 책':'거실 창가 · 미래의 책';el('desc').textContent='';
 const back=el('back');back.textContent=source==='seat'?'‹ 그네로 돌아가기':'‹ 거실로 돌아가기';back.onclick=()=>source==='seat'?go('path','seat'):go('living','TV');
 const nav=make('nav',{class:'future-index','aria-label':'미래의 책 목차'});roomBox.append(nav);
 for(const y of horizons){const b=button(y+'년 후',()=>goFuture(source,y),'period');b.setAttribute('aria-pressed',String(y===year));nav.append(b)}
 const other=all('dream').filter(r=>!r.year);if(other.length){const more=make('details');more.append(make('summary',{},'시기를 정하지 않은 글'));for(const r of other)more.append(button((r.body||'미래의 글').slice(0,40),()=>house.native('dream',r.id),'soft'));roomBox.append(more)}const group=chronological(all('dream').filter(r=>r.year===year)),dream=group.find(r=>r.id===state.id)||group[group.length-1];
 if(group.length>1){const pick=select(roomBox,'이 시기에 쓴 글',group.map(r=>[r.id,stamp(r.date)+' · '+(r.body.split('\n')[0].slice(0,40)||'사진으로 그린 미래')]),dream.id);pick.onchange=()=>goFuture(source,year,pick.value)}
 const spread=make('div',{class:'future-spread'}),left=make('article',{class:'book-sheet'});add(roomBox,spread);spread.append(left);
 left.append(txt('h2',year+'년 후의 나'));
 if(!dream){left.append(note('그때의 하루를 상상하며, 떠오르는 것부터 적어보세요.'));left.append(button('이 시기의 나 쓰기',()=>futureForm(year,source)))}
 else{
  left.append(txt('small',stamp(dream.date)+'에 그린 미래','imprint'));if(dream.body)left.append(txt('p',dream.body,'page-text'));media(left,dream.files);
  left.append(button('기존 기록에서 이 글 열기',()=>house.native('dream',dream.id),'textBtn'));left.append(button('이 시기의 새 글 쓰기',()=>futureForm(year,source),'textBtn'));
  const replies=chronological(all('letter').filter(r=>r.dreamId===dream.id&&r.who==='나에게'));
  const reply=replies.find(r=>r.id===state.reply)||replies[replies.length-1];
  const right=make('article',{class:'book-sheet reply-sheet'});spread.append(right);right.append(txt('h2','지금의 내가 쓰는 답장'));
  if(reply){
   if(replies.length>1){const pick=select(right,'답장 고르기',replies.map((r,i)=>[r.id,(i+1)+'. '+rowLabel(r)]),reply.id);pick.onchange=()=>goFuture(source,year,dream.id,pick.value)}
   right.append(txt('small',stamp(reply.date),'imprint'));pageContents(right,reply);
   right.append(button('나에게 쓴 편지책에서 읽기',()=>openBook('나에게',reply.id),'soft'))
  }else right.append(note('이 글을 다시 만난 오늘, 그때의 나에게 들려주고 싶은 말이 있나요?'));
  right.append(button('지금의 내가 답장하기',()=>letterForm(null,{dream,source:'future'})))
 }
 extra.append(myon('마이온에서 내가 그리는 삶 열기','journal//dreams'));
}

function recipientPills(p,list,current,selectFn){const nav=make('div',{class:'pills'});for(const name of list){const b=button(name,()=>selectFn(name),'pill');b.setAttribute('aria-pressed',String(name===current));nav.append(b)}p.append(nav)}
let ledgerMonth=today().slice(0,7);
function moneyForm(r){openForm(r?'살림 기록 수정':'살림 한 줄 기록',p=>{const kind=select(p,'구분',['지출','수입'],r?.kind),date=field(p,'날짜','input',r?.date||today(),{type:'date',required:''}),name=field(p,'무엇에 썼나요?','input',r?.title||'',{required:'',placeholder:'예. 장보기'}),price=field(p,'금액 (원)','input',r?.price||'',{type:'number',inputmode:'numeric',min:1,max:999999999999,step:1,required:''});submit(p,'장부에 저장',()=>{const amount=Number(price.value);if(!Number.isSafeInteger(amount)||amount<=0)throw Error('금액을 확인해 주세요.');ledgerMonth=date.value.slice(0,7);return write({id:r?.id||uid(),type:'money',kind:kind.value,date:date.value,title:name.value.trim(),price:amount},r?.updated||'')})})}
function ledger(){const list=all('money').filter(r=>r.date.startsWith(ledgerMonth)).sort((a,b)=>b.date.localeCompare(a.date)),month=field(roomBox,'장부 월','input',ledgerMonth,{type:'month'});month.onchange=()=>{if(month.value){ledgerMonth=month.value;render()}};const total=k=>list.filter(r=>r.kind===k).reduce((sum,r)=>sum+r.price,0).toLocaleString('ko-KR');const c=card(roomBox,'이달 지출 '+total('지출')+'원','수입 '+total('수입')+'원');if(!list.length)c.append(note('아직 이달에 적은 내역이 없어요.'));list.forEach(r=>logEntry(c,r.title,stamp(r.date)+' · '+r.kind+' '+r.price.toLocaleString('ko-KR')+'원',()=>moneyForm(r)));actions.append(button('수입·지출 적기',()=>moneyForm()));extra.append(myon('나의 살림 열기','home'))}
function guideForm(r){openForm('가족이 알아둘 것',p=>{const kind=select(p,'종류',['개인 보험','재산·서류','연락할 곳','기타'],r?.kind),title=field(p,'어떤 자료인가요?','input',r?.title||'',{required:'',placeholder:'예. 보험증권 보관 위치'}),body=field(p,'원본 위치 · 연락할 곳 · 남길 말','textarea',r?.body||'',{required:'',placeholder:'예. 서재 둘째 서랍의 초록 파일'});const share=sharing(p,r);submit(p,'안내 보관하기',()=>write({id:r?.id||uid(),type:'guide',kind:kind.value,title:title.value.trim(),body:body.value.trim(),...share()},r?.updated||''))},'가족이 찾을 수 있도록 서류의 보관 위치를 적어두세요.')}
function study(){if(tab==='연대기'){timeline(roomBox);extra.append(myon('마이온에서 내가 걸어온 길 열기','journal//timeline'));actions.append(button('책장으로',()=>go('study','책장'),'soft'));return}if(['책장','편지'].includes(tab)||tab.startsWith('book~'))return letters();if(tab==='나의 살림')return ledger();if(tab==='가족이 알아둘 것'){actions.append(button('가족 안내 쓰기',()=>guideForm()));for(const r of all('guide'))logEntry(roomBox,r.title,r.kind+' · '+({private:'나만 간직하기',now:'지금 보여줄 기록',later:'나중에 전할 기록'})[r.when],()=>guideForm(r));if(!all('guide').length)roomBox.append(note('보험·재산 서류의 원본이 어디 있는지, 누구에게 알려줄지 남겨요.'));return}bookshelf()}

let familyTableQuery = '';
const tableKinds = ['집밥 수첩','배달·외식'];
const foodSearchWords = new Set('온이야 그 그때 거 것 이거 저거 지난 지난번 지난번에 어제 오늘 전에 같이 함께 먹은 먹었던 먹은거 먹었던거 어디 어디야 어디였지 어디였는지 어디더라 찾아 찾아줘 보여 보여줘 보여주세요 열어 열어줘 꺼내 꺼내줘 사진 기록 쪽지 음식 식사 메뉴 가게 식당 식탁 줘 줘요 주세요 좀 뭐였지'.split(' '));

function familyTableKey(text) {
  return String(text??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
}

function searchFamilyTable(query) {
  const mealOnly=/쪽지|식사\s*기록|해\s*먹/.test(query);
  const foodOnly=!mealOnly&&/사진|어디|가게|식당|메뉴/.test(query);
  const terms=(query.normalize('NFKC').toLowerCase().replace(/쌀\s+국수/g,'쌀국수').match(/[\p{L}\p{N}]+/gu)||[])
    .map(word=>foodSearchWords.has(word)?'':word.replace(/(?:이랑|에서|으로|를|을|랑|의|은|는|이|가|에)$/u,''))
    .filter(word=>word&&!foodSearchWords.has(word));
  const records=[
    ...(!mealOnly?all('table-food'):[]),
    ...(!foodOnly?all('table-meal'):[])
  ];
  if(!terms.length)return /지난번|최근|마지막/.test(query)?records.slice(0,8):[];
  return records.filter(row=>{
    const linked=row.type==='table-meal'?all('table-food').find(food=>food.id===row.foodId):null;
    const fields=[row.title,row.memo,row.menu,row.area,linked?.title,linked?.menu].map(familyTableKey);
    return terms.every(term=>fields.some(field=>field.includes(familyTableKey(term))));
  }).slice(0,8);
}

function familyTableRequest(query, compact) {
  if(!/찾아|어디|보여|꺼내|기억|열어|뭐였지/.test(compact)||/찾지마|보여주지마|열지마/.test(compact))return false;
  if(/편지|기도|말씀|일정/.test(compact)&&!/음식사진|식사쪽지/.test(compact))return false;
  if(!/음식사진|식탁기록|식사쪽지|식사기록/.test(compact)&&!searchFamilyTable(query).length)return false;
  familyTableQuery=query;
  leaveFor(()=>go('table','음식 바구니'));
  return true;
}

async function familyTablePhoto(file) {
  const src=URL.createObjectURL(file);
  try {
    const image=new Image();
    image.src=src;
    await image.decode();
    const canvas=document.createElement('canvas');
    const context=canvas.getContext('2d');
    for(const edge of [960,720,480]) {
      const ratio=Math.min(1,edge/Math.max(image.naturalWidth,image.naturalHeight));
      canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));
      canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));
      context.drawImage(image,0,0,canvas.width,canvas.height);
      const data=canvas.toDataURL('image/webp',0.72);
      if(/^data:image\/(?:webp|png);base64,/.test(data)&&data.length<=135000)return data;
    }
    throw Error('사진을 줄여서 다시 담아 주세요.');
  } finally {
    URL.revokeObjectURL(src);
  }
}

function editFamilyFood(row) {
  openForm(row?'음식 기록 수정':'음식 기록 담기',p=>{
    const title=field(p,'음식 또는 가게 이름','input',row?.title||'',{required:'',maxlength:120});
    const menu=field(p,'메뉴','input',row?.menu||'',{maxlength:160});
    const area=field(p,'동네 또는 장소','input',row?.area||'',{maxlength:160});
    const memo=field(p,'기억할 말','textarea',row?.memo||'',{maxlength:800});
    const photo=field(p,'음식 사진','input','',{type:'file',accept:'image/*'});
    submit(p,'음식 바구니에 저장',async()=>{
      if(!title.value.trim())throw Error('음식 또는 가게 이름을 적어 주세요.');
      const picture=photo.files[0]?await familyTablePhoto(photo.files[0]):row?.picture||'';
      return write({id:row?.id||uid(),type:'table-food',date:row?.date||today(),title:title.value.trim(),
        menu:menu.value.trim(),area:area.value.trim(),memo:memo.value.trim(),picture},row?.updated||'');
    });
  });
}

function editFamilyMeal(row, food) {
  openForm(row?'식사 쪽지 수정':'식사 쪽지 남기기',p=>{
    const title=field(p,'오늘 먹은 메뉴','input',row?.title||food?.menu||'',{required:'',maxlength:120});
    const kind=select(p,'구분',tableKinds,row?.kind||tableKinds[0]);
    const memo=field(p,'나중에 기억할 한 줄','textarea',row?.memo||'',{maxlength:800});
    const linked=select(p,'연결할 음식 기록',[['','선택 안 함'],...all('table-food').map(item=>[item.id,item.title])],row?.foodId||food?.id||'');
    submit(p,'식사 쪽지 저장',()=>{
      if(!title.value.trim())throw Error('오늘 먹은 메뉴를 적어 주세요.');
      return write({id:row?.id||uid(),type:'table-meal',date:row?.date||today(),title:title.value.trim(),
        kind:kind.value,memo:memo.value.trim(),foodId:linked.value},row?.updated||'');
    });
  });
}

function viewFamilyTableRecord(row) {
  const isFood=row.type==='table-food';
  openForm(row.title,p=>{
    p.append(note([stamp(row.date),isFood?row.menu:row.kind,isFood?row.area:''].filter(Boolean).join(' · ')));
    if(row.picture) {
      const img=make('img',{src:row.picture,alt:row.title,style:'display:block;width:100%;max-height:60vh;object-fit:contain'});
      p.append(img);
    }
    if(row.memo)p.append(txt('p',row.memo));
    if(isFood){
      p.append(button('기록 수정',()=>editFamilyFood(row),'soft'),button('식사 쪽지 남기기',()=>editFamilyMeal(null,row)));
    }else{
      p.append(button('쪽지 수정',()=>editFamilyMeal(row),'soft'));
      const food=all('table-food').find(item=>item.id===row.foodId);
      if(food)p.append(button('연결된 음식 사진 열기',()=>viewFamilyTableRecord(food),'soft'));
    }
  });
}

function renderFamilyFood() {
  actions.append(button('음식 사진·기록 담기',()=>editFamilyFood()));
  const search=make('form'), input=field(search,'기억나는 말로 찾기','input',familyTableQuery,{type:'search',maxlength:150});
  const result=make('div',{'aria-live':'polite'});
  function draw(){
    result.replaceChildren();
    const list=familyTableQuery?searchFamilyTable(familyTableQuery):all('table-food');
    if(!list.length)result.append(note(familyTableQuery?'찾은 식탁 기록이 없어요. 다른 메뉴나 동네 이름으로 찾아보세요.':'먹은 음식의 사진이나 한 줄부터 남겨 보세요.'));
    for(const row of list)logEntry(result,row.title,[row.menu,row.area,row.kind,stamp(row.date)].filter(Boolean).join(' · '),()=>viewFamilyTableRecord(row));
  }
  search.append(make('button',{type:'submit',class:'primary'},'찾기'));
  search.onsubmit=event=>{event.preventDefault();familyTableQuery=input.value.trim();draw()};
  roomBox.append(search,result);
  draw();
}

function renderFamilyMeals() {
  actions.append(button('식사 쪽지 남기기',()=>editFamilyMeal()));
  const list=all('table-meal');
  if(!list.length)roomBox.append(note('아직 남긴 식사 쪽지가 없어요.'));
  for(const row of list){
    logEntry(roomBox,row.title,[stamp(row.date),row.kind,row.memo].filter(Boolean).join(' · '),()=>viewFamilyTableRecord(row));
  }
}

function tablePage(){if(tab==='음식 바구니')return renderFamilyFood();if(tab==='식사 쪽지')return renderFamilyMeals();if(tab==='식탁 위 편지'){const list=all('letter').filter(r=>r.place==='table');if(!list.length)roomBox.append(note('서재에서 편지를 쓴 뒤 ‘가족 식탁’을 고르면 이곳에 놓여요.'));list.forEach(r=>logEntry(roomBox,r.who+' 놓은 편지',stamp(r.date),()=>letterRead(r)));actions.append(button('서재에서 편지 쓰기',()=>go('study','편지'),'soft'));return}
 roomBox.append(note('내가 가족별로 남긴 기록을 모아보는 곳이에요. 전송은 별도로 선택해요.'));recipientPills(roomBox,family,personPreview,n=>{personPreview=n;render()});const filter=select(roomBox,'미리볼 시점',[['now','지금 보여줄 것'],['later','나중에 전할 것']],previewWhen);filter.onchange=()=>{previewWhen=filter.value;render()};
 const selected=rows.filter(r=>r.type==='letter'?(r.who===personPreview&&r.place===(previewWhen==='now'?'table':'later')):(['guide','memory'].includes(r.type)&&r.to?.includes(personPreview)&&r.when===previewWhen)).sort((a,b)=>b.updated.localeCompare(a.updated));if(!selected.length)roomBox.append(note('이 사람과 시점으로 지정한 기록이 없어요.'));for(const r of selected){if(r.type==='letter')logEntry(roomBox,'편지 · '+(r.body.slice(0,38)||'목소리'),stamp(r.date),()=>letterRead(r));else if(r.type==='guide')logEntry(roomBox,r.title,r.kind,()=>readable(r.title,r,[['안내',r.body]]));else logEntry(roomBox,(frameInfo(r.frame)?.name||'정원 액자'),'정원에 남긴 이야기',()=>readable('그다음 이야기',r,[['이어 쓴 글',r.body]]))}}
let previewWhen='now';
function meetingForm(r){openForm('만남 기록',p=>{const people=house.people();if(!people.length){p.append(myon('나의 사람들에서 먼저 등록하기','people'));return}const name=select(p,'만날 사람',[...(r?.imported?[['','인물 선택']]:[]),...people.map(v=>[v.id,v.name+(v.alias?' · '+v.alias:'')])],r?.imported?(r.personId||''):(r?.personId||people[0].id)),date=field(p,'만난 날','input',r?.date||today(),{type:'date',required:''}),said=field(p,'나눈 이야기','textarea',r?.said||''),promise=field(p,'기억할 약속 · 다음에 물어볼 말','input',r?.promise||'');if(r?.imported)name.required=true;submit(p,'만남 남기기',()=>write({id:r?.id||uid(),type:'meeting',personId:name.value,name:people.find(v=>v.id===name.value)?.name||'',date:date.value,said:said.value.trim(),promise:promise.value.trim()},r?.updated||''))})}
function living(){if(tab==='TV'){tvSet();return}if(tab==='내가 그리는 삶'||tab.startsWith('future~'))return futureBook('living');const people=[...new Set(all('meeting').map(r=>r.name))];if(people.length){const selected=people.includes(selectedPerson)?selectedPerson:people[0];const opt=select(roomBox,'누구를 만날까요?',people,selected);opt.onchange=()=>{selectedPerson=opt.value;render()};all('meeting').filter(r=>r.name===selected).sort((a,b)=>b.date.localeCompare(a.date)).forEach(r=>logEntry(roomBox,r.said||r.name,stamp(r.date)+(r.promise?' · 약속 '+r.promise:''),()=>meetingForm(r)))}else roomBox.append(note('한 번 남긴 만남과 약속은 다음에 그 사람을 고르면 다시 볼 수 있어요.'));actions.append(button('만남 기록하기',()=>meetingForm()),button('플라우드 녹음·전사 가져오기',openPlaudPane,'soft'));extra.append(myon('마이온 나의 사람들','people'))}
let selectedPerson='';
const player=new Audio();player.controls=true;player.loop=true;player.preload='none';let playingId='',trackUrl='',sleepDeadline=0,sleepTimer=0,sleepMinutes=0,speech=null;
function stopSpeech(){if(speech&&window.speechSynthesis)window.speechSynthesis.cancel();speech=null}
function resetSleep(){sleepMinutes=0;sleepDeadline=0;clearTimeout(sleepTimer);if(el('sleepClock'))el('sleepClock').value='0'}
function checkSleep(){if(sleepDeadline&&Date.now()>=sleepDeadline){resetSleep();player.pause();stopSpeech();notice('예약한 시간이 되어 재생을 멈췄어요.')}}
document.addEventListener('visibilitychange',checkSleep);player.addEventListener('timeupdate',checkSleep);
function restOff(){player.pause();stopSpeech();resetSleep();player.removeAttribute('src');player.load();playingId='';if(trackUrl){URL.revokeObjectURL(trackUrl);trackUrl=''}}
function trackForm(kind){openForm('침실에 담기',p=>{const title=field(p,'제목','input','',{required:''}),file=field(p,'재생할 음성 파일','input','',{type:'file',accept:'audio/*',required:''}),body=field(p,'이 곡이나 말씀에 남은 이야기','textarea'),frame=select(p,'연결할 연대기 액자',[['','연결 안 함'],...allFrames.filter(displayFrame).map(f=>[f.id,f.name])]),photos=field(p,'그날의 사진 (선택)','input','',{type:'file',accept:'image/*',multiple:''});submit(p,'침실에 보관',()=>{if(!file.files[0])throw Error('재생할 음성 파일을 골라주세요.');return write({id:uid(),type:'track',kind,title:title.value.trim(),audio:file.files[0],body:body.value.trim(),frame:frame.value,files:[...photos.files],date:today()})})},'내가 보유한 파일을 이 브라우저에서 재생해요.')}
let samplePianoUrl='';
function pianoSample(){
 if(samplePianoUrl)return samplePianoUrl;
 const rate=11025;
 // An original five-note phrase, synthesized on this device when the sample is selected.
 const notes=[[0,60],[.54,64],[1.08,67],[1.72,69],[2.42,65]];
 const frames=Math.ceil(4.6*rate),samples=new Float32Array(frames);
 for(const [at,midi] of notes){
  const offset=Math.round(at*rate),omega=2*Math.PI*440*2**((midi-69)/12);
  for(let i=0;i<rate*2.1&&offset+i<frames;i++){
   const t=i/rate,attack=Math.min(1,t/.012),tail=Math.min(1,(2.1-t)/.14);
   samples[offset+i]+=attack*tail*Math.exp(-2.55*t)*(.56*Math.sin(omega*t)+.2*Math.exp(-2*t)*Math.sin(2*omega*t)+.065*Math.exp(-4*t)*Math.sin(3*omega*t));
  }
 }
 const data=new ArrayBuffer(44+2*frames),view=new DataView(data);
 function tag(at,s){for(let i=0;i<s.length;i++)view.setUint8(at+i,s.charCodeAt(i))}
 tag(0,'RIFF');view.setUint32(4,36+frames*2,true);tag(8,'WAVE');tag(12,'fmt ');
 view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);
 view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);
 tag(36,'data');view.setUint32(40,frames*2,true);
 for(let i=0;i<frames;i++)view.setInt16(44+i*2,Math.round(24500*Math.max(-1,Math.min(1,samples[i]))),true);
 samplePianoUrl=URL.createObjectURL(new Blob([data],{type:'audio/wav'}));return samplePianoUrl;
}
window.addEventListener('pagehide',()=>{if(samplePianoUrl){URL.revokeObjectURL(samplePianoUrl);samplePianoUrl=''}});
const builtin={id:'builtin',title:'침실 피아노 · 짧은 연주',body:'침실에서 들을 수 있는 다섯 음의 짧은 연주예요.',files:[],frame:''};
function mountPlayer(r){if(r.nativeOnly){if(playingId!==r.id){restOff();playingId=r.id}if(r.externalUrl)roomBox.append(ext('수노에서 듣기',r.externalUrl));roomBox.append(myon('마이온에서 곡 열기',r.nativeUrl.slice(1)));return}if(playingId!==r.id){player.pause();stopSpeech();if(trackUrl)URL.revokeObjectURL(trackUrl);trackUrl=r.audio?URL.createObjectURL(r.audio):'';if(trackUrl)player.src=trackUrl;else if(r.id==='builtin')player.src=pianoSample();else player.removeAttribute('src');player.volume=.5;playingId=r.id}roomBox.append(player);player.setAttribute('aria-label',r.title)}
function timerUI(){const l=select(roomBox,'재생 종료',[[0,'직접 끄기'],[15,'15분 뒤'],[30,'30분 뒤'],[60,'60분 뒤']],String(sleepMinutes));l.id='sleepClock';l.previousElementSibling?.parentElement?.setAttribute('for','sleepClock');l.onchange=()=>{const m=Number(l.value);resetSleep();if(m){sleepMinutes=m;l.value=String(m);sleepDeadline=Date.now()+m*60000;sleepTimer=setTimeout(checkSleep,m*60000+50);notice(m+'분 뒤 이 방의 재생을 멈춰요.')}}}
function bookSpeech(){const t=field(roomBox,'내가 들을 말씀','textarea',one('bed-verse')?.text||'',{placeholder:'듣고 싶은 말씀을 붙여 넣으세요.'});const b=button('말씀 읽어주기',()=>{if(!t.value.trim()){notice('들을 말씀을 먼저 적어주세요.');return}if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){notice('이 기기는 음성 읽기를 지원하지 않아요. 녹음 파일을 담아 들을 수 있어요.');return}stopSpeech();player.pause();speech=new SpeechSynthesisUtterance(t.value);speech.lang='ko-KR';speech.rate=.88;speech.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))notice('한국어 음성 재생을 확인해 주세요. 보유한 성경 음성 파일로도 들을 수 있어요.')};speechSynthesis.speak(speech)},'soft');add(roomBox,b,button('읽기 멈춤',stopSpeech,'soft'),button('이 말씀 보관',async()=>{try{await write({type:'verse',id:'bed-verse',text:t.value.trim()},one('bed-verse')?.updated||'');notice(resultSaved())}catch{notice('저장하지 못했어요.')}},'textBtn'))}
function linkToListen(kind){
 const label=kind==='다시 듣는 설교'?'설교':kind==='듣는 성경'?'말씀':'음악';
 const links=all('bed-link').filter(r=>r.kind===kind);
 for(const r of links){const href=videoAddress(r.url);if(href){const a=ext(r.title,href);a.className='radio-link';a.setAttribute('aria-label',r.title+' · YouTube에서 열기');roomBox.append(a)}}
 actions.append(button('YouTube 링크 담기',()=>openForm(label+' 링크 담기',p=>{
  const name=field(p,'제목','input','',{required:'',placeholder:label+' 제목'});
  const url=field(p,'YouTube 링크','input','',{required:'',type:'url',placeholder:'https://youtu.be/…'});
  submit(p,'라디오에 보관',()=>{const href=videoAddress(url.value);if(!href)throw Error('YouTube에서 복사한 https 링크를 붙여 주세요.');return write({type:'bed-link',id:uid(),kind,title:name.value.trim(),url:href,date:today()})})
 },'보관한 제목을 누르면 YouTube가 열려요.'),'soft'));
}
function videoAddress(raw){
 try{const u=new URL(String(raw).trim());const h=u.hostname.toLowerCase();return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&['youtu.be','youtube.com','www.youtube.com','m.youtube.com','music.youtube.com'].includes(h)?u.href:''}catch{return ''}
}
function bedroom(){let list=all('track').filter(r=>r.kind===tab);if(tab==='내 노래')list=[builtin,...list];if(tab==='듣는 성경')bookSpeech();if(list.length){const cur=list.find(r=>r.id===playingId)||list[0],s=select(roomBox,'들을 곡·녹음',list.map(r=>[r.id,r.title]),cur.id);mountPlayer(cur);s.onchange=()=>{const r=list.find(v=>v.id===s.value);mountPlayer(r);render();if(!r.nativeOnly)player.play().catch(()=>notice('재생 버튼을 눌러 주세요.'))};if(cur.body||cur.files.length||cur.frame!==''){const c=make('details',{class:'record'});c.append(make('summary',{},'이 소리에 담긴 이야기'),txt('p',cur.body,'prose'));media(c,cur.files);if(cur.frame!==''&&frameInfo(cur.frame))c.append(button(frameInfo(cur.frame).name+' 액자 열기',()=>openAlbum(cur.frame,'walk'),'soft'));roomBox.append(c)}}else if(tab==='다시 듣는 설교'){roomBox.append(note('기억해 두고 싶은 설교를 링크나 음성 파일로 담아두세요.'))}
 timerUI();linkToListen(tab);actions.append(button(tab+' 파일 담기',()=>trackForm(tab),'soft'));if(tab==='다시 듣는 설교')add(extra,myon('온라인 예배실에서 설교 찾기','qt//online'),note('새 창에서 재생하는 영상은 그 창에서 종료해요.'));else if(tab==='내 노래')extra.append(myon('마이온 나의 노래','journal//songs'))}
let openVolume=null;
try{openVolume=JSON.parse(localStorage.getItem(privateSetting('open-volume')))}catch{}
function markVolume(who,id=''){
 openVolume=who?{who,id}:null;
 try{if(who)localStorage.setItem(privateSetting('open-volume'),JSON.stringify(openVolume));else localStorage.removeItem(privateSetting('open-volume'))}catch{}
}
function deskContext(box){
 if(dialog.open){box.append(note(el('dialogTitle').textContent+' 화면을 열어 두셨어요.'),button('쓰던 자리로',hideOni,'soft'));return}
 if(openVolume&&recipients.includes(openVolume.who)){
  const {who,id}=openVolume,letter=one(id),draft=currentDraft(draftKey(who,id))||currentDraft(draftKey(who));
  box.append(note(who+' 쓴 편지책을 펼쳐 두셨어요.'+(draft?' 쓰던 편지가 남아 있어요.':letter?' '+humanDate(letter.date)+' 편지를 보고 계셨어요.':'')));
  box.append(button(draft?'쓰던 편지 이어 쓰기':'펼쳐 둔 편지 보기',()=>leaveFor(()=>{openBook(who,id);if(draft)letterForm(draft.parentId?one(draft.parentId):null,{who})}),'soft'));return
 }
 const r=rows.filter(x=>['quick','memory','letter','work','qt','dream','meeting','money'].includes(x.type)).sort((a,b)=>b.updated.localeCompare(a.updated))[0];
 if(!r){box.append(note('마음에 걸리는 일이나 다시 보고 싶은 장면이 있나요?'));return}
 const actions={
 letter:[r.who+' 편지',()=>openBook(r.who,r.id)],memory:[(frameInfo(r.frame)?.name||'정원')+' 이야기',()=>openAlbum(r.frame,'walk')],
 work:[r.title||'업무노트',()=>{go('work');notebook(r)}],qt:[r.ref||'말씀 기록',()=>{go('prayer');qtForm(r)}],
 dream:[r.year+'년 후의 나',()=>goFuture('seat',r.year,r.id)],quick:['빠른 메모',()=>{callOni('memo');editMemo(r)}],
 meeting:[(r.name||'사람')+' 만남 기록',()=>{go('living','사람과 만남');meetingForm(r)}],money:[r.title||'살림 기록',()=>{go('study','나의 살림');moneyForm(r)}]};
 const [name,fn]=actions[r.type];box.append(note('마지막으로 남긴 기록은 ‘'+name+'’예요.'),button('지난 기록 열기',()=>leaveFor(fn),'soft'))
}
let listeningForOni=false,wakeWaiting=false,wakeRecognition=null,micMode='',micStatus='';
function updateMicState(){
 pen.classList.toggle('listening',listeningForOni);
 pen.setAttribute('aria-label',listeningForOni?'온이 부르기 · 마이크 켜짐':'온이 부르기');
 const state=el('wakeState');if(state)state.textContent=micStatus;
 for(const [id,mode,label] of [['micDictate','dictate','말 한 문장 입력'],['wakeSwitch','wake','“온이야” 음성 호출 켜기']]){
  const b=el(id);if(b){b.textContent=micMode===mode?'마이크 끄기':label;b.setAttribute('aria-pressed',String(listeningForOni&&micMode===mode))}
 }
}
function stopListening(message=''){
 listeningForOni=false;wakeWaiting=false;micMode='';const current=wakeRecognition;wakeRecognition=null;
 if(current){current.onend=null;try{current.abort()}catch{}}
 micStatus=message;updateMicState()
}
function startMicrophone(mode){
 if(listeningForOni&&micMode===mode){stopListening('마이크를 껐어요.');return}
 stopListening();
 const Recognizer=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Recognizer||!oni.open||oniMode!=='ask'||rec||document.hidden)return;
 let recognizer;try{recognizer=new Recognizer()}catch{stopListening('음성 인식을 시작할 수 없어요. 글로 입력할 수 있어요.');return}
 recognizer.lang='ko-KR';recognizer.continuous=mode==='wake';recognizer.interimResults=false;wakeRecognition=recognizer;listeningForOni=true;micMode=mode;
 recognizer.onstart=()=>{if(wakeRecognition!==recognizer)return;micStatus=mode==='wake'?'이 화면에서 “온이야”라고 부르면 들어요.':'지금 한 문장을 듣고 있어요.';updateMicState()};
 recognizer.onresult=e=>{
  if(wakeRecognition!==recognizer||document.hidden||rec)return;
  for(let j=e.resultIndex||0;j<e.results.length;j++){
   const phrase=e.results[j]?.[0]?.transcript?.trim();if(e.results[j].isFinal===false||!phrase)continue;
   if(mode==='dictate'){if(!oni.open||oniMode!=='ask')return;const input=oniPane.querySelector('.chat-composer input');if(input){chatDraft=input.value=phrase;input.focus()}stopListening('내용을 확인하고 보내기를 누르세요.');return}
   const addressed=/^(?:온\s*이\s*야|오니야)[ ,.!?~]*/.test(phrase);if(!addressed&&!wakeWaiting)continue;
   if(!oni.open||oniMode!=='ask')callOni('ask',dialog.open?el('editorOni'):pen);
   const query=phrase.replace(/^(?:온\s*이\s*야|오니야)[ ,.!?~]*/,'').trim();if(!query){wakeWaiting=true;micStatus='저 여기 있어요. 어떤 걸 도와드릴까요?';updateMicState();return}
   stopListening('말씀을 들었어요. 마이크를 껐어요.');requestReply(query);return
  }
 };
 recognizer.onerror=e=>{if(wakeRecognition!==recognizer)return;stopListening(e.error==='not-allowed'?'마이크가 허용되지 않았어요. 글로 입력할 수 있어요.':'음성 입력이 끝났어요. 다시 누르면 들을 수 있어요.')};
 recognizer.onend=()=>{if(wakeRecognition===recognizer)stopListening('음성 입력이 끝났어요. 다시 누르면 들을 수 있어요.')};
 micStatus='마이크를 연결하고 있어요.';updateMicState();
 try{recognizer.start()}catch{stopListening('이 브라우저에서 마이크를 시작할 수 없어요.')}
}
function voiceDoor(box){
 const fold=make('details',{class:'voice-door'});fold.append(make('summary',{},'마이크로 말하기'));box.append(fold);
 if(!window.SpeechRecognition&&!window.webkitSpeechRecognition){fold.append(note('이 브라우저에서는 글로 대화할 수 있어요.'));return}
 fold.append(note('내가 켰을 때만 듣고, 이 화면을 떠나면 꺼져요. 음성은 브라우저의 음성 인식 서비스가 처리할 수 있어요.'));
 const dict=button('말 한 문장 입력',()=>startMicrophone('dictate'),'soft'),wake=button('“온이야” 음성 호출 켜기',()=>startMicrophone('wake'),'soft');dict.id='micDictate';wake.id='wakeSwitch';
 add(fold,dict,wake,make('p',{id:'wakeState',role:'status',class:'hint'}));updateMicState()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&listeningForOni)stopListening('화면을 떠나 마이크를 껐어요.')});
window.addEventListener('pagehide',()=>{if(listeningForOni)stopListening()});

const draftSessions=new Map();
function draftKey(who,id=''){return 'letter-draft~'+who+'~'+(id||'')}
function currentDraft(key){return draftSessions.get(key)?.latest||one(key)}
function draftFingerprint(data){
 return JSON.stringify([data.letterId||'',data.body,data.date,data.place,(data.files||[]).map(f=>[f.name,f.size,f.type,f.lastModified])])
}
function trackLetterDraft(p,who,parentId,read){
 const key=draftKey(who,parentId),old=one(key);
 let shared=draftSessions.get(key);
 if(!shared){
  shared={latest:old,version:old?.updated||'',fingerprint:old?draftFingerprint(old):'',pending:Promise.resolve(),failed:false};
  draftSessions.set(key,shared)
 }
 function queue(){
  const data=read(),fingerprint=draftFingerprint(data);
  if(fingerprint===shared.fingerprint&&!shared.failed)return;
  if(!data.body.trim()&&!data.files.length&&!shared.latest)return;
  shared.latest={id:key,type:'letterDraft',who,parentId:parentId||'',...data};shared.fingerprint=fingerprint;
  const snapshot=shared.latest;
  pendingDraftWrites++;shared.pending=shared.pending.then(async()=>{const entry=await write(snapshot,shared.version);shared.version=entry.updated;shared.failed=false}).catch(()=>{
   shared.failed=true;
   if(dialog.open)el('dialogAlert').textContent='임시 저장을 확인하지 못했어요. 글을 닫기 전에 확인해 주세요.'
  }).finally(()=>{pendingDraftWrites--})
 }
 let timer=0,active=true;
 const delayed=()=>{clearTimeout(timer);timer=setTimeout(queue,240)};
 const flush=()=>{if(active){clearTimeout(timer);queue()}};
 p.addEventListener('change',queue);p.addEventListener('input',delayed);
 window.addEventListener('pagehide',flush);flushLetterDraft=flush;
 function unbind(){active=false;clearTimeout(timer);p.removeEventListener('change',queue);p.removeEventListener('input',delayed);window.removeEventListener('pagehide',flush);if(flushLetterDraft===flush)flushLetterDraft=null}
 return {unbind,async finish(){clearTimeout(timer);queue();await shared.pending;if(shared.failed)throw Error('다른 창의 수정 내용을 확인한 뒤 다시 보관해 주세요.');return {key,version:shared.version}},committed(){unbind();draftSessions.delete(key)}}
}
let flushLetterDraft=null,unhookLetterDraft=null;
async function getLetterDraft(key){
 return new Promise((resolve,reject)=>{
  const q=db.transaction('items').objectStore('items').get(key);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);
 });
}
async function sameDraftLetter(a,b){
 if(!a || a.type!=='letter')return false;
 for(const field of ['id','who','date','body','place','dreamId']){
  if((a[field]||'')!==(b[field]||''))return false;
 }
 const aa=a.files||[],bb=b.files||[];
 if(aa.length!==bb.length)return false;
 for(let i=0;i<aa.length;i++){
  if(aa[i].name!==bb[i].name || aa[i].size!==bb[i].size || aa[i].type!==bb[i].type)return false;
  const [left,right]=await Promise.all([aa[i],bb[i]].map(async f=>new Uint8Array(await f.arrayBuffer())));
  if(!left.every((v,i)=>v===right[i]))return false;
 }
 return true;
}
async function writeLetterWithDraft(row,expected,draft){
 if(!draft)return write(row,expected);
 const {key,version}=await draft.finish();
 const stored=await getLetterDraft(key);
 if(!stored || stored.updated!==version || (stored.letterId && stored.letterId!==row.id))throw Error('다른 창에서 편지 초안을 바꿨어요. 다시 열어 주세요.');
 // A previous native save may have succeeded before this browser could remove its draft.
 const original=one(row.id);
 let result;
 if(!expected&&original?.type==='letter'&&await sameDraftLetter(original,row))result=original;
 else result=await write(row,expected);
 let removed=false;
 try{
  const tx=db.transaction('items','readwrite'),st=tx.objectStore('items'),done=txDone(tx),req=st.get(key);
  req.onsuccess=()=>{if(req.result?.updated===version){st.delete(key);removed=true}};
  await done;
  if(removed){rows=rows.filter(r=>r.id!==key);snapshotNo++}
  else await reload();
 }catch{notice('편지는 보관했어요. 초안 정리 상태를 확인해 주세요.')}
 draft.committed();return result;
}

function oniAddress(){return house.name()}
function oniResponse(){return oniAddress()+', 저 여기 있어요.'}
function addressSettings(box){
 const fold=make('details',{class:'voice-door address-settings'});
 const form=make('form',{class:'oni-form'}),result=make('p',{role:'status','aria-live':'polite'});
 const input=field(form,'어떻게 불러드릴까요?','input',oniAddress(),{required:'',maxlength:'24',autocomplete:'off'});
 add(form,make('button',{type:'submit',class:'ink-tab'},'호칭 저장'),result);
 add(fold,make('summary',{},'온이 설정'),form);box.append(fold);
 form.onsubmit=e=>{
  e.preventDefault();const name=input.value.trim();if(!name){result.textContent='부르고 싶은 이름을 적어주세요.';input.focus();return}
  try{house.rename(name);tagLine.textContent=oniResponse();result.textContent='부를 호칭을 저장했어요.'}
  catch{result.textContent='이 브라우저에 호칭을 저장할 수 없어요.'}
 }
}
function footpaths(){
 const foot=el('steps');replaceContents(foot);
 if(['gate','door','home'].includes(scene)){foot.hidden=true;return}
 foot.hidden=false;foot.setAttribute('aria-label','가까운 곳으로 이동');
 function path(label,art,where,section){
  const b=button('',()=>go(where,section),'foot-path');
  if(section==='seat')b.classList.add('swing-view');
  b.append(make('img',{src:assets[art],alt:''}),txt('span',label));foot.append(b)
 }
 if(scene==='path'){
  path('현관으로','doorD','door','');
  if(gardenState(tab).mode==='seat')path('정원 산책길','pathD','path','walk');
  else path('그네로','pathD','path','seat');
 }else{path('집 안으로','house','home','');path('정원 그네로','pathD','path','seat')}
}

const oni=el('oniDialog'),oniPane=el('oniPanel'),tagLine=el('oniGreeting');
let oniMode='ask',lastQuery='',memoDraft='',editingMemo=null,writingMemo=false,oniAnchor=null;
function callOni(mode='ask',trigger=pen){if(mode==='ask')lastQuery='';el('oniHello').hidden=true;
 oniAnchor=trigger;tagLine.textContent=oniResponse();oniMode=mode;
 paintOni();if(!oni.open)oni.showModal();el('oniClose').focus();
}
function hideOni(){if(writingMemo)return;if(listeningForOni&&micMode==='dictate')stopListening();wakeWaiting=false;oni.close();if(oniAnchor?.isConnected)oniAnchor.focus({preventScroll:true})}
function leaveFor(fn){
 if(writingMemo)return;
 if(dialog.open&&(saving||(dirty&&!window.confirm('작성 중인 화면을 닫고 이동할까요?'))))return;
 hideOni();if(dialog.open)closeForm();fn()
}
el('oniClose').onclick=hideOni;oni.addEventListener('cancel',e=>{e.preventDefault();hideOni()});
el('askTab').onclick=()=>{if(writingMemo)return;oniMode='ask';paintOni()};el('noteTab').onclick=()=>{if(writingMemo)return;oniMode='memo';paintOni()};
function paintOni(){
 replaceContents(oniPane);
 for(const [name,mode] of [['askTab','ask'],['noteTab','memo']])el(name).setAttribute('aria-pressed',String(oniMode===mode));
 if(oniMode==='memo'){if(listeningForOni)stopListening();showMemo()}else showAsk()
}
function showMemo(){
 if(editingMemo?.readOnly){oniPane.append(txt('h3','본진·업무센터 스티커'),txt('p',editingMemo.body,'prose'),workCenterLink(),button('내 빠른 메모로',()=>{editingMemo=null;memoDraft='';paintOni()},'soft'));return}

 const form=make('form',{class:'oni-form'}),v=field(form,'기억해 둘 한 줄','textarea',memoDraft,{placeholder:'지금 떠오른 말을 적어두세요.',required:''});
 v.oninput=()=>{memoDraft=v.value};const save=make('button',{class:'primary',type:'submit'},'메모 저장');form.append(save);
 const status=make('p',{class:'hint','aria-live':'polite'});form.append(status);oniPane.append(form);
 form.onsubmit=async e=>{
  e.preventDefault();if(writingMemo||!v.value.trim())return;writingMemo=true;save.disabled=true;
  try{const old=editingMemo;const newRow=old?{...old}:{id:uid(),type:'quick',date:today()};await write({...newRow,body:v.value.trim()},old?.updated||'');memoDraft='';editingMemo=null;paintOni();const msg=el('oniNoteStatus');if(msg)msg.textContent=resultSaved()}
  catch{status.textContent='저장하지 못했어요. 입력한 글은 이 창에 남아 있어요.'}
  finally{writingMemo=false;save.disabled=false}
 };
 const saved=make('div',{id:'oniNoteStatus',class:'hint','role':'status'});oniPane.append(saved);
 oniPane.append(button('마이온 메모함 · 본진 스티커 보기',()=>{hideOni();house.quick()},'soft'));const recent=all('quick');if(recent.length){oniPane.append(txt('h3','내 메모'));recent.forEach(r=>logEntry(oniPane,r.body,stamp(r.date),()=>editMemo(r)))}
 const shortcuts=make('details',{class:'old-albums'});shortcuts.append(make('summary',{},'다른 곳에 기록하기'));
 for(const [l,fn] of [['살림 지출',()=>moneyForm()],['업무 메모',()=>notebook()],['정원 액자',()=>go('path','walk')]])shortcuts.append(button(l,()=>leaveFor(fn),'soft'));oniPane.append(shortcuts)
}
function editMemo(r){if(memoDraft&&memoDraft!==editingMemo?.body&&!confirm('작성하던 메모 대신 이 메모를 열까요?'))return;editingMemo=r;memoDraft=r.body;oniMode='memo';paintOni()}
function normal(s){return String(s||'').toLowerCase().replace(/큐티/g,'qt').replace(/[^가-힣a-z0-9]/g,' ').trim()}
function catalogue(){
 const entries=[];const item=(name,place,words,run)=>entries.push({name,place,words:normal([name,place,words].join(' ')),run});
 const source=scene==='path'&&gardenState(tab).source==='seat'?'seat':scene==='study'?'study':'walk';
 for(const f of allFrames.filter(displayFrame)){item(f.name,'정원 액자',f.hint+' '+(f.id==='before'?'태어나기 이전 가족 부모님 엄마 아빠':''),()=>openAlbum(f.id,source))}
 for(const r of rows){
  if(r.type==='memory'){const f=frameInfo(r.frame);if(f)item(r.body?.slice(0,60)||f.name+' 사진',f.name+' 액자',[r.body,...(r.files||[]).map(x=>x.name)].join(' '),()=>{openAlbum(f.id,source);requestAnimationFrame(()=>document.getElementById('memory-'+r.id)?.scrollIntoView({block:'center'}))})}
  if(r.type==='quick')item(r.body.slice(0,70),'빠른 메모',r.body,()=>{callOni('memo');editMemo(r)});
  if(r.type==='letter')item(r.who+' 쓴 편지','서재',[r.who,r.body].join(' '),()=>openBook(r.who,r.id));
  if(r.type==='dream')item(r.year+'년 후의 나','미래의 책',[r.body,...(r.files||[]).map(f=>f.name)].join(' '),()=>goFuture('seat',r.year,r.id));
  if(r.type==='work')item(r.title,'사무실 업무노트',[r.source,r.done,r.next].join(' '),()=>{go('work');notebook(r)});
  if(r.type==='money')item(r.title,'나의 살림 가계부',r.kind+' '+r.date,()=>{go('study','나의 살림');moneyForm(r)});
  if(r.type==='qt')item(r.ref,'다락방 말씀 책갈피',[r.thought,r.promise,r.thanks,r.act].join(' '),()=>{go('prayer','말씀 책갈피');qtForm(r)});
  if(r.type==='guide')item(r.title,'가족이 알아둘 것',r.kind+' '+r.body,()=>{go('study','가족이 알아둘 것');guideForm(r)});
  if(r.type==='meeting')item(r.name,'거실 사람과 만남',r.said+' '+r.promise,()=>{go('living','사람과 만남');meetingForm(r)});
 }
 for(const [n,k,t,words] of [
  ['내가 그리는 삶','path','future~1~~','미래의 책 그네 답장 꿈'],['그네와 찻자리','path','seat','차 마시기 정원 쉬기 휴식'],['사무실','work','업무노트','일 업무노트 업무일지'],['회사와 도구','work','회사와 도구','본진 업무센터 설계사허브 밴드'],
  ['기도의 다락방','prayer','오늘의 QT','다락방 예배실 기도실 성경 큐티 말씀 기도 결단 적용 감사 예배'],['서재','study','편지','편지 쓰기 편지책'],['나의 살림','study','나의 살림','돈 지출 장부 가계부'],
  ['침실','bed','내 노래','안방 침실 수면 음악 노래 잠 휴식'],['거실 TV','living','TV','유튜브 구독 영상 텔레비전'],['현관 가방걸이','bag','','내일 할 일 가방 걸기'],
  ['가족 식탁','table','식탁 위 편지','가족 편지'],['책장','study','책장','자료실 도서관'],['빠른 메모','quick','','한 줄 기록 메모']]){
  item(n,'집 안',words,k==='quick'?()=>callOni('memo'):()=>go(k,t))
 }
 return entries
}
function findAnswers(q){
 const words=normal(q).split(/\s+/).map(w=>w.replace(/(한테|에서|에게|으로|까지|했던|하던|으로|이랑|에는|하고|좀|은|는|을|를|에|랑)$/,'')).filter(w=>w&&!['온이야','온이','어디','어디서','어디지','어딨지','있지','어딨어','있어','어떤','지난번','지난번에','그때','전에','내가','보여줘','찾아줘','열어줘','쓰던','했던','그','보고','싶어','다시','나의','내','이야기','기록'].includes(w));
 if(!words.length)return [];
 return catalogue().map((v,idx)=>({v,idx,score:words.reduce((n,w)=>n+(normal(v.name).includes(w)?4:v.words.includes(w)?2:0),0)})).filter(x=>x.score).sort((a,b)=>b.score-a.score||a.idx-b.idx).slice(0,6).map(x=>x.v)
}
/* Only actions that exist in this edition of the house are offered. */
function oniHouseHelp(raw) {
  const q=String(raw||'').normalize('NFKC').toLowerCase().replace(/[^가-힣a-z0-9]/g,'');
  const room=(label,scene,section='')=>({label,target:[scene,section]});
  const button=(label,action)=>({label,action});
  const answer=(answer,...actions)=>({answer,actions});
  if (/청소|집정리|집안정리/.test(q)) return answer(oniAddress()+'이 말씀하신 게 마이온 집 정리일까요, 실제 집안일일까요? 마이온에서는 쓰던 편지나 흩어진 메모부터 함께 살펴볼 수 있어요. 집안일이면 오늘 치울 곳을 한 줄 적어둘까요?',room('서재 책장 보기','study','책장'),button('빠른 메모 열기','memo'));
  if (/녹음기|마이크|음성호출|말로부|목소리로/.test(q)) return answer('초록 온이를 누른 뒤 ‘마이크로 말하기’에서 한 문장을 받아쓰거나 “온이야” 호출을 켤 수 있어요. 플라우드에 이미 있는 녹음과 전사본은 따로 가져올 수 있어요.',button('플라우드 기록 보기','plaud'));
  if (/플라우드|plaud|전사본|전사파일|녹음파일/.test(q)) return answer('플라우드에서 이미 만든 전사나 요약을 가져와 읽고, 선택한 사람의 만남 기록에 이어 쓸 수 있어요. 녹음 목록은 ‘내 플라우드 기록 열기’에서 보세요.',button('플라우드 기록 보기','plaud'));
  if (/백업|복원|기록옮기|기기바꾸/.test(q)) return answer('내 계정에 ‘기록 백업·복원’이 있어요. 백업 파일을 받을 수 있고, 불러올 때는 내용을 먼저 확인한 뒤 기존 기록과 합쳐요.',button('백업·복원 보기','backup'));
  if (/지피티|gpt|클로드|claude|ai연결/.test(q)) return answer('연결된 마이온에서는 온이 설정에서 글 다듬기와 업무에 쓸 AI를 선택해요. 이 집을 안내하는 일은 AI 연결 없이도 할 수 있어요.',button('온이의 방 보기','oni'));
  if (/유튜브|youtube|설교|듣는성경|말씀들|노래|음악|라디오|잠들/.test(q)) {
    if (/구독|거실|티비|tv/.test(q)) return answer('거실 TV에서 유튜브를 열 수 있어요. 구독 영상은 유튜브에서 로그인한 계정으로 보게 돼요.',room('거실 TV 보기','living','TV'));
    if (/설교/.test(q)) return answer('침실 라디오의 ‘다시 듣는 설교’에 음성 파일이나 유튜브 링크를 담아요. 유튜브 영상은 열린 유튜브 창에서 재생을 멈출 수 있어요.',room('침실 설교 라디오','bed','다시 듣는 설교'));
    if (/성경|말씀/.test(q)) return answer('침실 라디오에서 ‘듣는 성경’을 고르면 말씀을 읽어주거나 담아둔 파일과 링크를 들을 수 있어요.',room('침실에서 말씀 듣기','bed','듣는 성경'));
    return answer('침실 곁 라디오에 내 노래를 담아 들을 수 있어요. 노래와 연결된 사진이나 이야기도 함께 펼쳐볼 수 있어요.',room('침실 라디오','bed','내 노래'));
  }
  if (/태어나기|태어나기전|연대기|걸어온길|오래된액자|정원액자|옛날사진|추억사진|정원에사진/.test(q)) return answer('정원의 큰 액자를 누르면 태어나기 전부터 지금까지의 장면을 펼칠 수 있어요. 기억나는 시기에 글과 사진을 보태요. 정확한 연도를 먼저 정할 필요는 없어요.',room('정원 액자 펼치기','path','walk'));
  if (/그리는삶|미래의책|[0-9]+년후|미래의나|미래편지/.test(q)) return answer('정원 그네에서 ‘내가 그리는 삶’을 펼쳐요. 1년 후의 나부터 마음이 가는 시기를 골라 한 장씩 이어 쓸 수 있어요.',room('미래의 책 펼치기','path','future~1~~'));
  if (/성경|말씀|감사기도|묵상|큐티|qt|기도|예배/.test(q)) return answer('꼭대기 기도의 다락방에서 말씀을 읽고 묵상과 결단을 남겨요. 저녁에 같은 기록을 열어 오늘 어떻게 살아냈는지와 감사기도를 이어 쓸 수 있어요.',room('기도의 다락방','prayer','오늘의 QT'),room('말씀 책갈피','prayer','말씀 책갈피'));
  if (/살림|가계부|지출|수입|생활비/.test(q)) return answer('오늘 쓴 돈은 서재의 ‘나의 살림’에 남겨요. 저녁에 날짜와 금액을 보면서 그날의 지출이나 수입을 정리할 수 있어요.',room('나의 살림 열기','study','나의 살림'));
  if (/식탁|편지전달|가족에게남|보험자료|재산자료|알아둘것/.test(q)) {
    if (/보험|재산|알아둘/.test(q)) return answer('서재에 ‘가족이 알아둘 것’이라는 자리가 있어요. 가족이 나중에 찾을 자료의 위치와 전하고 싶은 설명을 남겨요.',room('가족이 알아둘 것','study','가족이 알아둘 것'));
    return answer('서재에서 쓴 편지를 가족 식탁에 놓아둘 수 있어요. 누구에게 어떤 편지를 놓았는지는 식탁에서 다시 펼쳐봐요.',room('가족 식탁','table','식탁 위 편지'),room('편지책 보기','study','편지'));
  }
  if (/편지/.test(q)) return answer('서재 책장에는 받는 사람마다 편지책이 있어요. 한 권을 고르면 날짜별 편지를 넘겨 읽고, 사진을 곁들여 새 편지를 쓸 수 있어요.',room('서재 편지책','study','편지'));
  if (/가방|퇴근|내일이어/.test(q)) return answer('현관 가방걸이에 다음에 이어갈 일을 걸어둘 수 있어요. 내일 가방을 들면 그 업무노트로 돌아가요.',room('현관 가방걸이','bag'));
  if (/업무센터|업무도구|회사와도구|업무공지|설계사허브|본진|강의센터|메일함|문구함/.test(q)) return answer('사무실 책상에서 모니터를 켜면 본진과 업무센터 같은 업무 시스템이 보여요. 공지는 게시판, 메일과 카톡 문구는 책상 위 문구함에 있어요.',room('사무실 책상','work','회사와 도구'));
  if (/사람과만남|만남기록|약속기록/.test(q)) return answer('거실의 ‘사람과 만남’에서 누구와 어떤 이야기를 했는지, 다음에 무엇을 물어볼지 함께 남길 수 있어요.',room('사람과 만남','living','사람과 만남'),button('전사 가져오기','plaud'));
  if (/여기가어디|여긴어디|지금어느방/.test(q)) return answer('지금은 '+roomLabels[scene]+'에 있어요. 가고 싶은 곳을 말씀해 주세요.',room('집 안 보기','home'),button('마이온 메인','main'));
  if (/너누구|넌누구|누구야|뭘할|뭘해|뭐할|뭐해줄|뭐하는|할수있|무슨일|누가안내|도움말|뭐가있|사용법/.test(q)) return answer('저 온이예요. “그네로 가자” 하면 같이 가고, “쓰던 편지 열어줘” 하면 편지책을 찾아요. 방금 떠오른 생각은 빠른 메모로 담아드려요.',room('정원 그네','path','seat'),room('서재 편지책','study','편지'),button('빠른 메모','memo'));
  return null;
}


function productionBridge(){try{return window.frameElement?.myonHouse||null}catch{return null}}
function openOriginal(route){
 const bridge=productionBridge();
 if(bridge){bridge.navigate(route);return}
 if(typeof window.myonOpenNativePreview==='function' && window.myonOpenNativePreview(route))return;
 window.location.assign('https://myon.wdwave.kr/'+route)
}
function openPlaudPane(){
 if(typeof window.myonOpenPlaudImport==='function')window.myonOpenPlaudImport();
 else notice('가져오기 화면을 다시 열어 주세요.')
}
window.myonApplyPlaudMeeting=({name='',text:words=''})=>{
 if(!String(words).trim())return false;
 if(saving||moveTimer||dialog.open&&(dirty||rec))return false;
 const bridge=productionBridge(),people=bridge?.people()||[];
 if(bridge&&!people.length)throw Error('나의 사람들에 먼저 인물을 등록해 주세요. 가져온 글은 여기에 열어두었어요.');
 if(oni.open)hideOni();go('living','사람과 만남');
 let personId='';
 const hit=people.filter(p=>name&&[p.name,p.alias].some(v=>v&&v.trim()===name.trim()));
 if(hit.length===1)personId=hit[0].id;
 meetingForm({name,said:words,imported:true,personId});return true
};
const chatKey='myon-oni-chat-04.'+(productionBridge()?.owner||'standalone');
let exchanges=[];try{const saved=JSON.parse(sessionStorage.getItem(chatKey)||'[]');if(Array.isArray(saved))exchanges=saved.filter(x=>x&&['me','oni'].includes(x.role)&&typeof x.words==='string').slice(-40)}catch{}
let chatDraft='',waitingForAnswer=false;
const chip=(label,run)=>({label,run});
function speakLine(role,words,actions=[]){
 exchanges.push({role,words:String(words),actions,time:new Date().toISOString()});exchanges=exchanges.slice(-40);
 try{sessionStorage.setItem(chatKey,JSON.stringify(exchanges.map(({role,words,time})=>({role,words,time}))))}catch{}
}
const goPlace=(label,key,sub='')=>({label,key,sub});
const places=[
 [goPlace('정원 그네','path','seat'),/그네|찻자리|차마시/],
 [goPlace('추억의 정원','path','walk'),/정원|산책길/],
 [goPlace('현관 가방걸이','bag'),/가방|가방걸이/],
 [goPlace('가족 식탁','table'),/식탁|부엌|주방/],
 [goPlace('기도의 다락방','prayer'),/다락방|예배실|기도실|큐티|묵상/],
 [goPlace('서재','study','책장'),/서재|편지책|책장/],
 [goPlace('나의 살림','study','나의 살림'),/가계부|살림장|나의살림/],
 [goPlace('침실','bed'),/침실|안방|잠자리/],
 [goPlace('사무실 책상','work','회사와 도구'),/사무실책상|회사와도구|업무도구|업무모니터/],
 [goPlace('사무실','work'),/사무실|업무노트|업무일지/],
 [goPlace('거실','living','TV'),/거실|소파/],
 [goPlace('사람과 만남','living','사람과 만남'),/만남수첩|사람과만남/],
 [goPlace('우리 집 현관','door'),/현관/],[goPlace('집 안','home'),/집안|방배치/],[goPlace('대문','gate'),/대문/]
];
function chatRoomActions(targets){return targets.map(p=>chip(p.label,()=>leaveFor(()=>go(p.key,p.sub))))}
function journeyTo(place){
 const arrive=()=>{speakLine('oni',place.label+'에 왔어요.');go(place.key,place.sub);notice(place.label+'에 왔어요.')};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||scene===place.key&&(!place.sub||tab===place.sub)){arrive();return}
 if(moveTimer)return;
 const syllable=place.label.charCodeAt(place.label.length-1),finalSound=syllable>=44032&&syllable<=55203?(syllable-44032)%28:0;
 const label=place.sub==='seat'?'그네로 가요':place.label+(finalSound&&finalSound!==8?'으로 가요':'로 가요');
 const key=place.key==='path'?(place.sub==='seat'?'seatD':'pathD'):place.key==='home'?'house':lightboxKey(place.key)?place.key+'D':place.key;
 const view=make('div',{class:'chat-journey',role:'status',id:'chatJourney'});view.style.backgroundImage='linear-gradient(0deg,#1d312eaa,transparent 68%),url('+assets[key]+')';
 view.append(txt('span',label));document.body.append(view);
 moveTimer=setTimeout(()=>{moveTimer=0;view.remove();arrive()},400)
}
window.addEventListener('popstate',()=>el('chatJourney')?.remove());
function gotoPlace(place){
 const action=()=>journeyTo(place);
 if(dialog.open&&(dirty||rec||saving)){speakLine('oni','쓰던 화면이 있어요. 이동할 준비가 되면 눌러주세요.',chatRoomActions([place]));return false}
 leaveFor(action);return true
}
function mostRecent(){
 if(openVolume?.who&&recipients.includes(openVolume.who)){
  const draft=currentDraft(draftKey(openVolume.who,openVolume.id))||currentDraft(draftKey(openVolume.who));
  return {label:openVolume.who+' 편지책',words:openVolume.who+' 편지책을 펼쳐 두셨어요.'+(draft?' 작성 중인 편지가 있어요.':''),go:()=>{openBook(openVolume.who,openVolume.id);if(draft)letterForm(draft.parentId?one(draft.parentId):null,{who:openVolume.who})}}
 }
 const r=rows.filter(r=>['quick','work','meeting','qt','money','letter','memory','dream'].includes(r.type)).sort((a,b)=>String(b.updated).localeCompare(String(a.updated)))[0];
 if(!r)return null;
 const title=r.title||r.ref||r.who&&r.who+' 편지'||r.name&&r.name+' 만남'||r.body||'최근 기록';
 const acts={quick:()=>{callOni('memo');editMemo(r)},work:()=>{go('work');notebook(r)},letter:()=>openBook(r.who,r.id),
  meeting:()=>{go('living','사람과 만남');meetingForm(r)},qt:()=>{go('prayer');qtForm(r)},money:()=>{go('study','나의 살림');moneyForm(r)},
  memory:()=>openAlbum(r.frame,'walk'),dream:()=>goFuture('seat',r.year,r.id)};
 return {label:'그 기록 열기',words:(r.date?humanDate(r.date)+'에 남긴 ':'')+'“'+String(title).slice(0,78)+'” 기록이 가장 최근이에요.',go:acts[r.type]}
}
function guideOptions(guide){
 return guide.actions.map(a=>{
  if(a.target)return chip(a.label,()=>leaveFor(()=>go(...a.target)));
  const actions={memo:()=>{oniMode='memo';paintOni()},plaud:()=>leaveFor(openPlaudPane),main:()=>leaveFor(()=>openOriginal('#today')),oni:()=>leaveFor(()=>openOriginal('#oni')),backup:()=>leaveFor(()=>openOriginal('#backup'))};
  return chip(a.label,actions[a.action])
 })
}
function savedRecordQuestion(compact){
 const named=recipients.find(who=>who!=='나에게'&&compact.includes(who.replace(/에게$/,'')))||(compact.includes('나에게')?'나에게':'');
 const wantsRecord=/찾|지난|어제|오늘쓴|아까쓴|썼|쓴|남긴|썼던|보여|언제|최근|기록된/.test(compact);
 if(!wantsRecord||/어떻게|사용법|하는법|쓰는법/.test(compact))return null;
 const type=/편지/.test(compact)?'letter':/(?:큐티|감사기도|기도|묵상)/.test(compact)?'qt':'';
 if(!type)return null;
 const previous=new Date(Date.now()-86400000).toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'}),date=/어제/.test(compact)?previous:/오늘/.test(compact)?today():'';
 const records=chronological(all(type).filter(r=>(!date||r.date===date)&&(!named||r.who===named))).reverse().slice(0,4);
 const label=type==='qt'?'기도·묵상':named?named+' 쓴 편지':'편지';
 if(!records.length)return {answer:'이 집에 남긴 기록에서 '+label+'를 찾지 못했어요.',options:type==='letter'&&named?[chip('새 편지 쓰기',()=>leaveFor(()=>{openBook(named);letterForm(null,{who:named})}))]:[]};
 return {answer:label+' 기록을 찾았어요. 어느 날의 글을 펼칠까요?',options:records.map(r=>chip((r.date||'날짜 미상')+' · '+String(type==='letter'?r.body||'편지':r.ref||r.thought||'묵상').slice(0,28),()=>leaveFor(()=>{if(type==='letter')openBook(r.who,r.id);else {go('prayer','말씀 책갈피');qtForm(r)}})))}
}
function isMailboxCommand(words) {
 const text=String(words).normalize('NFKC').replace(/[\s?.!,~]+/gu,'');
 return /^(?:온이(?:야|님)?|그럼|이제|우리|지금)*(?:집안)?(?:우체통|우편함)(?:(?:으?로|에|을|를|좀|한번)*(?:가자|가줘|가요|갈래|보자|열어(?:줘|주세요)?|열자|보여(?:줘|주세요)|데려(?:다)?줘|이동(?:해줘|하자))?)?(?:우리|우리는)?$/u.test(text);
}
function requestReply(raw){
 const words=String(raw).trim().slice(0,2000);if(!words||waitingForAnswer)return;
 const previousWords=[...exchanges].reverse().find(item=>item.role==='me')?.words||'';
 chatDraft='';speakLine('me',words);lastQuery=words;
 const compact=words.toLowerCase().replace(/[\s?!.,~♡~]/g,'');
 if(isMailboxCommand(words)){window.myonOpenMailbox();return;}
 if(familyTableRequest(words,compact))return;
 const nav=/데려|이동|가자|가줘|갈래|갈까|갈게|가볼|가고싶|가야겠|가야지|돌아가|가요|가세요|로가$|에가$|열어|열자|보내줘|들어가|쉬고싶|타고싶|눕고싶|보러가/.test(compact);
 const matches=places.filter(([p,re])=>re.test(compact));
 let included=matches.filter(([p])=>!matches.some(([q])=>q!==p&&q.label.includes(p.label)));
 if(!/(?:하고|아니면|또는|중에|둘중|또는|말고|아님|갈까.*갈까)/.test(compact)){
  if(included.some(([p])=>p.sub==='seat'))included=included.filter(([p])=>p.sub!=='walk');
  if(included.some(([p])=>p.key==='bag'))included=included.filter(([p])=>p.key!=='door');
 }
 const guide=oniHouseHelp(words),recordAnswer=savedRecordQuestion(compact);
 let reply='',options=[];
 const nativeDestinations=[['마이온 메인','#today',/마이온메인|메인화면|나의오늘/],['온이의 방','#oni',/온이의?방/],['일정','#today//schedule',/일정|달력|캘린더/],['말씀','#qt//read',/말씀(?:으로|화면|탭|열|보러|에가)/]].filter(([, ,match])=>match.test(compact));
 if(!/(?:가지마|하지마|말고|안갈|안가|어떻게)/.test(compact)&&nav&&nativeDestinations.length&&!included.length&&!recordAnswer){
  if(nativeDestinations.length===1){const [label,path]=nativeDestinations[0];speakLine('oni',label+' 화면을 열게요.');leaveFor(()=>openOriginal(path));return}
  speakLine('oni','어느 화면으로 갈까요?',nativeDestinations.map(([label,path])=>chip(label,()=>leaveFor(()=>openOriginal(path)))));paintOni();return
 }
 if(/(?:하지마|가지마|안갈|안가|말고|나중에갈)/.test(compact)&&nav){
  reply='지금 있는 곳에 머물게요. 어느 쪽으로 가고 싶으세요?'
 }else if(/편지/.test(compact)&&/(?:쓰던|마저|이어|다시쓰|계속쓰|이어서)/.test(compact)){
  const named=recipients.find(who=>compact.includes(who.replace(/에게$/,''))&&who!=='나에게')||(compact.includes('나에게')?'나에게':'');
  const candidates=rows.filter(r=>r.type==='letterDraft'&&(!named||r.who===named)).sort((a,b)=>String(b.updated).localeCompare(String(a.updated)));
  const held=(openVolume&&(!named||openVolume.who===named))?currentDraft(draftKey(openVolume.who,openVolume.id))||currentDraft(draftKey(openVolume.who)):null;
  const draft=held||candidates[0];const who=named||draft?.who||openVolume?.who||'';
  if(draft&&who){const open=()=>{openBook(who,draft.parentId||'');letterForm(draft.parentId?one(draft.parentId):null,{who})};speakLine('oni',who+' 쓰던 편지를 펼칠게요.');leaveFor(open);return}
  reply=who?who+' 쓰던 편지 초안은 지금 찾지 못했어요. 편지책을 펼쳐볼까요?':'쓰던 편지 초안을 찾지 못했어요. 어느 편지책을 펼칠까요?';
  options=(who?[who]:recipients).map(w=>chip(w+' 새 편지 쓰기',()=>leaveFor(()=>{openBook(w);letterForm(null,{who:w})})))
 }else if(/(?:메모해|메모남겨|기록해줘|저장해줘|적어둬|메모[:：])/.test(compact)){
  if(memoDraft.trim()&&memoDraft!==editingMemo?.body){reply='작성 중인 메모가 있어요. 먼저 이어서 확인할까요?'}
  else{const draft=words.replace(/^(?:온이야[,!\s]*)?(?:빠른\s*)?메모\s*[:：]\s*/u,'').replace(/(?:을|를)?\s*(?:메모해|메모\s*남겨|기록해|저장해|적어둬)\s*(?:줘요?|주세요)?[.!?~]*$/u,'').trim();memoDraft=/^(?:이거|이것|이걸|그걸|그거|그것|방금말한거|아까말한거|방금한말|이말)$/.test(draft.replace(/\s/g,''))?previousWords:draft===words&&/^(메모|기록|저장)/.test(words)?'':draft;editingMemo=null;reply='메모 초안을 열어둘게요. 내용을 확인하고 ‘메모 저장’을 누르면 보관해요.'}
  speakLine('oni',reply);oniMode='memo';paintOni();return
 }else if(!recordAnswer&&nav&&included.length===1&&!(compact.includes('어떻게')||compact.includes('어디에있'))){
  if(gotoPlace(included[0][0]))return;paintOni();return
 }else if(recordAnswer){reply=recordAnswer.answer;options=recordAnswer.options
 }else if(/지난번|마지막으로|아까뭐|어디까지|하던일|뭐했|어제뭐/.test(compact)){
  let recent=mostRecent();if(recent){reply=recent.words;options=[chip(recent.label,()=>leaveFor(recent.go))]}else reply='지금 이 집에서 확인되는 지난 기록이 없어요. 떠오르는 일이 있으면 빠른 메모에 남겨둘까요?'
 }else if(guide&&(!nav||!included.length)){reply=guide.answer;options=guideOptions(guide)
 }else if(/뭘할|뭐할|뭐해줄|무슨일|뭘해|뭐하는|도와줄|도와줘|사용법|할수있|할줄|집에는뭐|뭐가있/.test(compact)){
  reply='편지가 쓰고 싶으면 서재로, 잠들기 전 말씀을 듣고 싶으면 침실로 데려다드려요. 지난 기록을 찾거나 사무실에서 이어 할 일을 적는 것도 도와드려요.';
  options=chatRoomActions([places[5][0],places[7][0],places[9][0]])
 }else if(included.length&&(!/기록|찾|누가|언제|어제|지출|기도문/.test(compact)||nav)){
  reply=included.length>1?'어느 곳으로 갈까요?':included[0][0].label+'로 갈 수 있어요.';options=chatRoomActions(included.map(([p])=>p))
 }else if(/안녕|여기있|온이야$|고마워|잘있/.test(compact)){reply=oniAddress()+', 저 여기 있어요. 지금은 '+roomLabels[scene]+'에 함께 있어요.'}
 else{
  const hits=findAnswers(words).filter(x=>x.place!=='집 안').slice(0,3);
  if(hits.length){reply='관련된 항목을 찾았어요.';options=hits.map(h=>chip(h.name+' · '+h.place,()=>leaveFor(h.run)))}
  else if(/피곤|힘들|지쳤|쉬고|졸려|잠이/.test(compact)){reply='잠깐 쉬어갈까요? 정원 그네에 앉아도 좋고, 침실에서 좋아하는 소리를 들어도 좋아요.';options=chatRoomActions([places[0][0],places[7][0]])}
  else if(/검색|찾|기록|언제|편지|지난/.test(compact)){reply='지금 이 집에서 읽을 수 있는 기록 중에는 그 말과 맞는 항목을 찾지 못했어요. 이름이나 제목의 한 단어로 다시 찾아볼까요?'}
  else reply='그 이야기를 조금 더 들려주세요. 이 집에서 이어갈 일인지, 함께 생각을 정리하고 싶은 건지 알려주시면 좋겠어요.'
 }
 const bridge=productionBridge();
 if(typeof bridge?.assist==='function'){
  const configured=String(bridge.aiProvider||'');options.push(chip('이 질문만 '+(configured||'연결된 AI')+'에 묻기',()=>askLinkedAi(words)))
 }
 speakLine('oni',reply,options);paintOni()
}
async function askLinkedAi(words){
 const bridge=productionBridge();if(waitingForAnswer||typeof bridge?.assist!=='function')return;
 waitingForAnswer=true;paintOni();
 try{const result=await bridge.assist({question:words});const answer=String(result?.answer||'').trim();if(!answer)throw Error('답변을 받지 못했어요.');
  speakLine('oni',answer+(result.provider?' ('+String(result.provider)+')':''))}
 catch{ speakLine('oni','연결된 AI가 답하지 못했어요. 온이의 방에서 AI 연결과 설정을 확인해 주세요.',[chip('온이의 방 열기',()=>leaveFor(()=>openOriginal('#oni')))])}
 finally{waitingForAnswer=false;if(oni.open&&oniMode==='ask')paintOni()}
}
function showAsk(){
 const transcript=make('div',{class:'chat-log',role:'log','aria-label':'온이와 나눈 대화','aria-live':'polite'});
 function line(role,words,actions=[]){
  const row=make('div',{class:'chat-line '+role}),bubble=make('div',{class:'chat-bubble'});
  if(role==='oni')row.append(make('span',{class:'oni-avatar-art myon-original-oni chat-face','aria-hidden':'true'}));
  bubble.append(txt('p',words));if(actions.length){const choices=make('div',{class:'chat-actions'});for(const obj of actions)if(typeof obj.run==='function')choices.append(button(obj.label,obj.run,'chat-chip'));if(choices.childElementCount)bubble.append(choices)}
  row.append(bubble);transcript.append(row)
 }
 if(!exchanges.length)line('oni',oniResponse()+' 지금은 '+roomLabels[scene]+'에 있어요. 어디로 갈까요?');
 for(const item of exchanges)line(item.role,item.words,item.actions);
 if(waitingForAnswer)line('oni','연결된 AI의 답을 기다리고 있어요.');
 const form=make('form',{class:'chat-composer'}),q=make('input',{type:'text','aria-label':'온이에게 할 말',placeholder:'온이야, 그네로 가자',maxlength:'2000',autocomplete:'off'});
 q.value=chatDraft;q.oninput=()=>{chatDraft=q.value};const send=make('button',{type:'submit'},'보내기');send.disabled=waitingForAnswer;
 form.append(q,send);form.onsubmit=e=>{e.preventDefault();requestReply(q.value)};
 oniPane.append(transcript,form);
 const tools=make('div',{class:'chat-utility'});tools.append(button('온이의 방',()=>leaveFor(()=>openOriginal('#oni')),'chat-chip'),button('플라우드 녹음·전사 가져오기',()=>leaveFor(openPlaudPane),'chat-chip'));oniPane.append(tools);
 voiceDoor(oniPane);addressSettings(oniPane);
 requestAnimationFrame(()=>{transcript.scrollTop=transcript.scrollHeight})
}
window.myonHouseCallOni=mode=>{if(!document.body.dataset.scene)return false;callOni(mode==='memo'?'memo':'ask');return true};

pen.onclick=()=>callOni();el('editorOni').onclick=e=>callOni('ask',e.currentTarget);
const roomObjects={study:[['책장',47,23],['나의 살림',28,65],['가족이 알아둘 것',82,40]],living:[['TV',65,44],['사람과 만남',25,70]],work:[['업무노트',26,71],['회사와 도구',72,42]],prayer:[['오늘의 QT',52,51],['말씀 책갈피',61,67]]};
function lightboxKey(k){return ['gate','path','door','bed'].includes(k)}
function roomImage(){const isHome=scene==='home',pic=el('picture'),objects=el('objects'),cover=el('model');replaceContents(objects);replaceContents(cover);el('roomStage').hidden=!isHome;pic.classList.toggle('map-picture',isHome);pic.classList.toggle('interior',!lightboxKey(scene)&&!isHome);pic.dataset.scene=scene;
 for(const a of pic.children)if(a.classList.contains('art'))a.hidden=isHome;
 if(isHome){cover.style.setProperty('--houseImg','url('+assets.house+')');for(const [k,[x,y]] of Object.entries(target))hot(cover,roomLabels[k],x,y,()=>go(k,'',true));return}
 el('duskArt').style.backgroundImage='url('+assets[lightboxKey(scene)?scene+'E':scene]+')';el('dayArt').style.backgroundImage='url('+assets[lightboxKey(scene)?scene+'D':scene]+')';
 if(scene==='path')gardenPicture();else pic.removeAttribute('aria-label');
 if(scene==='gate')objects.append(txt('span',house.plaque(),'gate-plaque'));
 for(const [l,x,y] of roomObjects[scene]||[])hot(objects,l,x,y,()=>go(scene,l),tab===l);
}
/* A recording is opened only by explicit selection. Import previews are ephemeral. */
window.myonOpenPlaudImport = function openPlaudImport() {
  const existing = document.querySelector('#myon-plaud-import');
  if (existing) { if (!existing.open) existing.showModal(); return; }
  const bridge = window.frameElement?.myonHouse;
  const previouslyFocused = document.activeElement;
  const dialog = document.createElement('dialog');
  dialog.id = 'myon-plaud-import';
  dialog.setAttribute('aria-labelledby', 'plaud-import-title');
  dialog.style.cssText = 'position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(94vw,32rem);max-height:86dvh;overflow:auto;border:1px solid #bbc6ae;border-radius:20px;padding:clamp(17px,4vw,30px);background:#fffcf3;color:#254335';
  const create = (tag, words, parent = dialog) => {
    const node = document.createElement(tag);
    node.textContent = words;
    parent.append(node);
    return node;
  };
  const action = (words, run, parent = dialog) => {
    const button = create('button', words, parent);
    button.type = 'button'; button.className = 'soft'; button.addEventListener('click', run);
    return button;
  };
  const heading = create('header', '');
  heading.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:10px';
  create('h2','플라우드 기록', heading).id = 'plaud-import-title';
  action('닫기', () => dialog.close(), heading);
  create('p','이미 녹음한 대화에서 전사본이나 요약을 골라 만남 기록으로 이어가세요.');
  const link = create('a','내 플라우드 기록 열기 ↗');
  link.href = 'https://web.plaud.ai/'; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.className = 'out';
  if (bridge?.plaud) action('녹음 원본을 사람에게 연결', () => {
    try { bridge.plaud(); } catch { status.textContent = '마이온 메인에서 사람을 선택해 녹음 원본을 연결할 수 있어요.'; }
  });
  if (bridge?.plaudRecords && bridge.openPlaudRecord) {
    const used = create('details',''); create('summary','마이온에 이미 담은 플라우드 기록',used);
    used.addEventListener('toggle', () => {
      if (!used.open) return;
      used.querySelector('[data-list]')?.remove();
      const list = create('div','',used); list.dataset.list = '';
      try {
        const rows = bridge.plaudRecords();
        if (!rows.length) create('p','아직 이 계정에 연결한 녹음이나 전사본이 없어요.',list);
        rows.forEach(row => action([row.date,row.title].filter(Boolean).join(' · '), () => bridge.openPlaudRecord(row.id),list));
      } catch { create('p','마이온을 다시 열어 계정을 확인해 주세요.', list); }
    });
  }
  const sourceLabel = create('label', '전사본 또는 요약 파일');
  const file = create('input','',sourceLabel); file.type = 'file'; file.accept = '.txt,.srt,.vtt,.md,text/plain,text/vtt,text/markdown';
  const nameLabel = create('label','누구와 나눈 이야기인가요?');
  const name = create('input','',nameLabel); name.placeholder = '이름 (선택)'; name.maxLength = 100;
  const textLabel = create('label','가져올 내용 미리보기');
  const body = create('textarea','',textLabel); body.rows = 6; body.placeholder = '플라우드의 전사나 요약을 붙여 넣거나, 위에서 파일을 고르세요.';
  const status = create('p',''); status.setAttribute('role','status');
  const pass = action('만남 기록에 이어 쓰기', async () => {
    if (!body.value.trim() || pass.disabled) return;
    pass.disabled = true;
    try {
      if (typeof window.myonApplyPlaudMeeting !== 'function') throw Error('만남 기록을 열지 못했어요. 다시 시도해 주세요.');
      const value = window.myonApplyPlaudMeeting({name:name.value.trim(),text:body.value.trim()});
      if (await value === false) throw Error('작성하던 내용을 확인한 뒤 다시 선택해 주세요.');
      dialog.close();
    } catch (error) {
      status.textContent = error.message || '내용을 확인한 뒤 다시 시도해 주세요.';
      pass.disabled = false;
    }
  });
  pass.disabled = true;
  let changeVersion = 0;
  body.addEventListener('input', () => { ++changeVersion; pass.disabled = !body.value.trim(); status.textContent = ''; });
  file.addEventListener('change', async () => {
    const version = ++changeVersion;
    const picked = file.files[0];
    if (!picked) return;
    if (!/\.(txt|srt|vtt|md)$/i.test(picked.name) || !picked.size || picked.size > 256 * 1024) { status.textContent = '256KB 이하의 TXT, SRT, VTT 또는 MD 파일을 골라주세요.'; return; }
    try {
      const text = new TextDecoder('utf-8',{fatal:true}).decode(await picked.arrayBuffer()).replace(/^\uFEFF/,'').trim();
      if (!text || text.includes('\u0000')) throw Error();
      if (!dialog.open || version !== changeVersion) return;
      body.value = text; pass.disabled = false;
      status.textContent = '파일을 읽었어요. 남기고 싶은 내용을 확인한 뒤 이어 쓰세요.';
    } catch { if (dialog.open && version === changeVersion) status.textContent = '파일을 읽지 못했어요. 글을 직접 붙여 넣어주세요.'; }
  });
  for (const input of [file,name,body]) {
    input.parentNode.style.cssText = 'display:grid;gap:6px;margin:14px 0 8px;font-weight:600';
    input.style.cssText = 'box-sizing:border-box;width:100%;border:1px solid #bac6b2;border-radius:9px;padding:10px;background:#fffefa;font:inherit;color:inherit';
  }
  dialog.addEventListener('close', () => { ++changeVersion; dialog.remove(); if (previouslyFocused?.isConnected && !document.querySelector('dialog[open]')) previouslyFocused.focus(); },{once:true});
  document.body.append(dialog); dialog.showModal();
};

function roomEntrance(key){
 const picture=el('picture'),overlay=make('div',{class:'portal room-entry','aria-hidden':'true'});
 const passThrough=['living','table','bag','collab'].includes(key),[x,y]=target[key];
 overlay.classList.add(passThrough?'open-passage':'hinged-entry');
 if(key==='prayer')overlay.classList.add('attic-entry');
 const view=make('div',{class:'entry-glimpse'}),opening=make('div',{class:'entry-frame'});
 const imageKey=key==='bed'?(parseFloat(document.documentElement.style.getPropertyValue('--day'))>.48?'bedD':'bedE'):key;
 view.style.backgroundImage='url('+assets[imageKey]+')';
 opening.append(view);
 if(!passThrough)opening.append(make('div',{class:'entry-leaf'}));
 overlay.style.setProperty('--entry-x',x+'%');overlay.style.setProperty('--entry-y',y+'%');
 overlay.append(opening);picture.append(overlay)
}
const houseMenu=el('houseMenu'),menuTrigger=el('houseMenuButton');
menuTrigger.onclick=()=>{if(!moveTimer&&!houseMenu.open)houseMenu.showModal()};
el('menuClose').onclick=()=>houseMenu.close();
houseMenu.addEventListener('click',e=>{if(e.target!==houseMenu)return;const r=houseMenu.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)houseMenu.close()});
function menuSection(title,choices){
 const section=make('section',{class:'index-section'}),group=make('div');
 section.append(txt('h3',title),group);
 for(const [label,dest,sectionName] of choices){
  group.append(button(label,()=>{houseMenu.close();if(dest==='memo')callOni('memo',menuTrigger);else go(dest,sectionName||'',scene==='home'&&!!target[dest])},'index-choice'));
 }
 el('houseMenuItems').append(section)
}
menuSection('집과 정원',[['대문','gate'],['정원 산책길','path','walk'],['정원 그네','path','seat'],['현관문','door'],['집 안','home']]);
menuSection('머물 곳',Object.keys(target).map(key=>[roomLabels[key],key]));
menuSection('온이',[['빠른 메모','memo']]);
const lightModes = el('house-light-modes');
for (const [mode, label] of [['auto','자동'], ['morning','아침'], ['day','낮'], ['evening','저녁'], ['night','밤']]) {
  const control = button(label, () => {
    el('light').value = mode;
    lighting();
  }, 'house-nav-button');
  control.dataset.mode = mode;
  lightModes.append(control);
}

const roomDock = el('house-room-dock');
const entryRoute = ['gate', 'path', 'door', 'home'];
let farthestRoom = 1; // The authenticated house opens on the garden swing.
let dockMode = '';
function renderRoomDock() {
  const entryIndex = entryRoute.indexOf(scene);
  farthestRoom = Math.max(farthestRoom, entryIndex < 0 ? 3 : entryIndex);
  const inside = entryIndex === 3 || entryIndex < 0;
  const nextMode = inside ? 'rooms' : 'entrance';
  const focused = roomDock.contains(document.activeElement) ? document.activeElement?.dataset.room : null;
  if (dockMode !== nextMode) {
    dockMode = nextMode;
    roomDock.setAttribute('aria-label', inside ? '집 안 빠른 이동' : '집으로 들어가는 길');
    const rooms = inside ? ['path', 'home', ...Object.keys(target)] : entryRoute;
    replaceContents(roomDock, ...rooms.map(key => {
      const control = button(key === 'path' && inside ? '‹ 정원' : roomLabels[key], () => {
        if (key !== scene) go(key, '', true);
      }, 'house-nav-button');
      control.dataset.room = key;
      return control;
    }));
  }
  for (const control of roomDock.querySelectorAll('button')) {
    const key = control.dataset.room;
    control.disabled = !inside && entryRoute.indexOf(key) > farthestRoom;
    if (key === scene) control.setAttribute('aria-current', 'location');
    else control.removeAttribute('aria-current');
  }
  const active = roomDock.querySelector('[aria-current="location"]');
  if (active) {
    const left = active.offsetLeft - roomDock.offsetLeft;
    if (left < roomDock.scrollLeft || left + active.offsetWidth > roomDock.scrollLeft + roomDock.clientWidth) {
      roomDock.scrollLeft = left - (roomDock.clientWidth - active.offsetWidth) / 2;
    }
  }
  if (focused && !roomDock.contains(document.activeElement)) {
    (roomDock.querySelector('[data-room="' + focused + '"]') || active)?.focus({ preventScroll: true });
  }
}

function hot(parent,l,x,y,fn,selected=false){const b=button(l,fn,'room');b.style.left=x+'%';b.style.top=y+'%';if(selected)b.classList.add('sel');parent.append(b)}
function render(focus=false){document.body.dataset.scene=scene;delete document.body.dataset.garden;delete document.body.dataset.reading;delete document.body.dataset.office;revoke(urls);replaceContents(roomBox);replaceContents(actions);replaceContents(extra);replaceContents(el('tabs'));const [k,t,d]=descriptions[scene];el('kicker').textContent=k;el('title').textContent=t;el('desc').textContent=d;const isTravel=['gate','path','door','home'].includes(scene);document.body.classList.toggle('inside',!isTravel);el('place').textContent=roomLabels[scene];el('back').hidden=scene==='gate';el('quickHome').hidden=isTravel;pen.hidden=false;
 const prev=({path:'gate',door:'path',home:'door',collab:'work'})[scene]||'home';el('back').textContent='‹ '+roomLabels[prev];el('back').onclick=()=>go(prev);el('quickHome').onclick=()=>go('home');
 for(const l of tabs[scene]||[]){const b=button(l,()=>go(scene,l),'tab');b.setAttribute('aria-pressed',String(tab===l||(tab==='연대기'&&l==='책장')||(tab.startsWith('book~')&&l==='책장')||(tab.startsWith('future~')&&l==='내가 그리는 삶')));el('tabs').append(b)}
 roomImage();const sceneTap=el('sceneTap');const travelTo=({gate:'path',door:'home'})[scene];sceneTap.hidden=!travelTo;sceneTap.onclick=null;
 if(travelTo){const l=({gate:'대문 열기',path:'현관으로 걷기',door:'현관문 열기'})[scene];const f=()=>go(travelTo,'',true);sceneTap.onclick=f;sceneTap.setAttribute('aria-label',l);actions.append(button(l,f))}
 if(scene==='gate')extra.append(button('집 안 바로가기',()=>go('home'),'test-skip'));
  if(scene==='path')gardenView();
 else if(scene==='home'){actions.append(button('가족 식탁',()=>go('table','음식 바구니'),'soft'));const journal=myon('나의 오늘','today');journal.className='today-journal';extra.append(journal)}
 else if(scene==='work')office();else if(scene==='collab')collabRoom();else if(scene==='prayer')prayer();else if(scene==='bag')bagPage();else if(scene==='study')study();else if(scene==='table')tablePage();else if(scene==='living')living();else if(scene==='bed')bedroom();
 furnishRoom();thresholdWays();footpaths();renderRoomDock();if(focus){el('title').focus({preventScroll:true});if(matchMedia('(max-width:700px)').matches)scrollTo(0,0)}}
function activate(k,s){if(scene==='bed'&&(k!=='bed'||s!==tab))restOff();const from=scene;scene=k;tab=k==='path'?(s||'walk'):(tabs[k]?.includes(s)||k==='study'&&(s==='연대기'||/^book~[0-3]~/.test(s))||k==='living'&&s?.startsWith('future~'))?s:(defaults[k]||'');render(true);
 const hello=el('oniHello');hello.hidden=true;if(from==='door'&&k==='home'&&!welcomed){welcomed=true;hello.textContent='다녀오셨어요, '+oniAddress()+'.';hello.hidden=false;setTimeout(()=>hello.hidden=true,3900)}
}
function go(k,s='',animate=false){if(!scenes.includes(k)||moveTimer)return;const change=()=>{moveTimer=0;el('picture').querySelector('.portal')?.remove();el('picture').classList.remove('moving');const newHash=route(k,s);if(newHash!==location.hash)history.pushState({},'',newHash);activate(k,s)};
 if(animate&&scene==='home'&&target[k]&&!matchMedia('(prefers-reduced-motion:reduce)').matches){roomEntrance(k);moveTimer=setTimeout(change,650)}else if(['gate','door'].includes(scene)){change()}else if(animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches){el('picture').classList.add('moving');moveTimer=setTimeout(change,380)}else change()}
window.addEventListener('popstate',()=>{if(el('houseMenu').open)el('houseMenu').close();if(oni.open)hideOni();if(dialog.open&&(saving||dirty&&!window.confirm('작성 중인 내용을 닫을까요?'))){history.pushState({},'',route(scene,tab));return}clearTimeout(moveTimer);moveTimer=0;el('picture').querySelector('.portal')?.remove();el('picture').classList.remove('moving');if(dialog.open)closeForm();activate(...pathData())});window.addEventListener('pagehide',()=>{restOff();if(rec?.state==='recording')rec.stop()});

function lighting(){const ms=Date.now(),k=new Date(ms+9*3600000),h=k.getUTCHours()+k.getUTCMinutes()/60,year=k.getUTCFullYear(),d=(Date.UTC(year,k.getUTCMonth(),k.getUTCDate())-Date.UTC(year,0,1))/86400000+1;
 const rad=Math.PI/180,lat=37.57*rad,dec=.409*Math.sin(2*Math.PI*(d-81)/365),B=2*Math.PI*(d-81)/365,eq=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B),noon=12+(135-126.98)/15-eq/60,span=Math.acos((Math.sin(-.833*rad)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec)))/rad/15;
 const sunrise=noon-span,sunset=noon+span;
 const mode=el('light').value,t=({morning:sunrise+.65,day:noon,evening:sunset-.16,night:23})[mode]??h,clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const daylight=smooth((t-sunrise+.37)/1.25)*smooth((sunset+.16-t)/1.05);
 const darkness=.65*Math.max(smooth((sunrise-.12-t)/.95),smooth((t-sunset-.16)/.97));
 const morning=t>=sunrise-.45&&t<noon-1.2,evening=t>=sunset-1.2&&t<sunset+.65,phase=morning?'아침':evening?'저녁':t>=noon-1.2&&t<sunset-1.2?'낮':'밤';
 const root=document.documentElement.style;root.setProperty('--day',daylight.toFixed(3));root.setProperty('--night',darkness.toFixed(3));root.setProperty('--sun',morning?(.16+.35*(1-clamp((t-sunrise)/4))).toFixed(2):'.02');root.setProperty('--rise',Math.round(30-25*clamp((t-sunrise)/3))+'%');
 el('clock').textContent=String(k.getUTCHours()).padStart(2,'0')+':'+String(k.getUTCMinutes()).padStart(2,'0');el('clock').setAttribute('aria-label','한국 시간 '+el('clock').textContent);
 document.documentElement.dataset.ambience=({아침:'morning',낮:'day',저녁:'evening',밤:'night'})[phase];
 for(const button of lightModes.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
 el('lightStatus').textContent=mode==='auto'?'한국 시간 · '+phase:'빛 미리보기 · '+phase;
}
el('light').onchange=lighting;setInterval(lighting,15000);

function openPortal(from,to){
 const parent=el('picture'),port=make('div',{class:'portal','aria-hidden':'true'});
 const w=parent.clientWidth,h=parent.clientHeight,scale=Math.max(w/768,h/512),frame=make('div',{class:'portalFrame'});
 frame.style.width=768*scale+'px';frame.style.height=512*scale+'px';frame.style.left=(w-768*scale)/2+'px';frame.style.top=(h-512*scale)/2+'px';port.append(frame);
 function painted(node,sceneKey){if(sceneKey==='home'){node.style.background='center/cover url('+assets.house+')';return}for(const [cls,img] of [['','E'],[' day','D']]){const imgLayer=make('div',{class:'art'+cls});imgLayer.style.backgroundImage='url('+assets[sceneKey+img]+')';node.append(imgLayer)}node.append(make('div',{class:'art night'}))}
 const behind=make('div',{class:'art'});painted(behind,to);frame.append(behind);
 const gateLeft=[[25.1,48],[29,49],[39,45],[47,42.1],[50.5,42],[50.5,95.6],[25.1,95.6]];
 const gateRight=[[50.5,42],[54,42],[62,45],[70,48.9],[74.9,47.9],[74.9,95.6],[50.5,95.6]];
 const door=[[31.7,88.4],[31.7,31],[32.8,24],[35,19],[37.8,15.8],[41,13.6],[44.2,13],[47.5,13.8],[51,16],[54,20],[56.9,28],[56.9,88.4]];
 const leaves=from==='gate'?[gateLeft,gateRight]:[door], polygon=from==='gate'?[...gateLeft.slice(0,5),...gateRight.slice(1,-1),gateLeft[gateLeft.length-1]]:door;
 const pts=a=>a.map(q=>q[0]+'% '+q[1]+'%').join(',');
 const wall=make('div',{class:'art wall'});painted(wall,from);
 wall.style.clipPath='polygon(evenodd,0% 0%,100% 0%,100% 100%,0% 100%,0% 0%,'+pts(polygon)+','+pts([polygon[0]])+',0% 0%)';frame.append(wall);
 leaves.forEach((poly,i)=>{const leaf=make('div',{class:'art wing'});leaf.style.clipPath='polygon('+pts(poly)+')';leaf.style.transformOrigin=(from==='gate'?(i?'74.9%':'25.1%'):'31.7%')+' 60%';leaf.style.setProperty('--angle',(i?-75:75)+'deg');painted(leaf,from);frame.append(leaf)});
 parent.append(port)
}


(async()=>{
 const loading=make('p',{role:'status'},'집에 있는 기록을 불러오는 중이에요.');
 const shell=Array.from(document.body.children).filter(n=>!['SCRIPT','STYLE'].includes(n.tagName));
 const initialVisibility=shell.map(n=>n.hidden);for(const n of shell)n.hidden=true;
 document.body.append(loading);
 try{
  await load();
 }catch{
  if(db)db.close();db=null;
  const box=make('main',{class:'storage-retry'});
  box.append(txt('h1','집을 열지 못했어요.'),note('마이온 연결을 확인하고 다시 열어주세요.'),button('다시 열기',()=>location.reload()));
  replaceContents(document.body,box);house.gardenEntranceSettled?.();return
 }
 shell.forEach((n,i)=>{n.hidden=initialVisibility[i]});
 loading.remove();lighting();activate(...pathData());
 house.gardenEntranceSettled?.();
})();
window.addEventListener('pagehide',()=>{lastFrameClosed=true;stopWatch();if(db)db.close()});

el('nativeHouseMenu').addEventListener('click',()=>{houseMenu.close();house.menu()});

;const ONI_ART=assets.oniOriginal;
(()=>{
 const dock=document.createElement('section');
 dock.id='oniDock';dock.setAttribute('aria-label','온이와 대화');
 dock.innerHTML='<p class="answer" role="status" hidden></p><button type="button" class="chip" hidden></button><form aria-label="온이에게 말하기"><button type="button" class="plus" aria-label="업무 공간 선택" aria-expanded="false" aria-controls="oniCenters">+</button><input aria-label="온이에게 할 말" placeholder="온이에게 말하기…" maxlength="2000" enterkeyhint="send" autocomplete="off"><button type="submit" class="send" aria-label="보내기" disabled>↑</button></form><div class="centers" id="oniCenters" aria-label="업무 공간" hidden></div>';
 document.body.append(dock);
 const find=q=>dock.querySelector(q), box=find('input'), form=find('form'), panel=find('.centers'), plus=find('.plus'), submit=find('.send'), context=find('.chip'), answer=find('.answer');
 dock.insertBefore(pen,context);
 pen.replaceChildren();const icon=new Image();icon.alt='';icon.src=ONI_ART;pen.append(icon);
 const compactDock=matchMedia('(max-width: 820px)');
 let selected=null,expanded=!compactDock.matches,composing=false,delay=0;
 function syncDockControls(){
  form.hidden=!expanded;
  context.hidden=!expanded||!selected;
  pen.setAttribute('aria-expanded',String(expanded));
  pen.setAttribute('aria-label',expanded?'온이 입력칸 접기':'온이 입력칸 열기');
 }
 pen.removeAttribute('aria-haspopup');
 syncDockControls();
 const admin='https://admin.wdwave.kr/';
 const centers=[
 ['설계사허브','wd-insurance-hub-test.html','고객수첩과 컨설팅 전후 제안서는 설계사허브에서 열 수 있어요.'],
 ['업무센터','wd-work-center.html','직원이 제출한 업무보고는 업무센터에서 확인할 수 있어요.'],
 ['WAVE ONE 본진','','다른 업무 공간으로 이동하거나 기존 WD TALK를 보려면 본진을 열어주세요.'],
 ['강의센터','lecture_center.html','강의 일정과 과정별 준비 자료는 강의센터에서 확인할 수 있어요.'],
 ['퍼스널 브랜딩센터','consulting_center_app.html','브랜딩 상담, 콘텐츠 제작과 납품 진행은 퍼스널 브랜딩센터에서 확인할 수 있어요.']
 ];
 function status(words,actions=[]){answer.replaceChildren(document.createTextNode(words));for(const act of actions){const b=document.createElement('button');b.type='button';b.textContent=act.label;b.onclick=act.run;answer.append(b)}answer.hidden=!words||!expanded;clearTimeout(delay);if(words&&!actions.length)delay=setTimeout(()=>answer.hidden=true,6000)}
 function menu(open){panel.hidden=!open;plus.setAttribute('aria-expanded',String(open));if(open){answer.hidden=true;position();panel.querySelector('button').focus({preventScroll:true})}}
 function select(c){selected=c;context.hidden=!c;context.textContent=c?c[0]+'  ×':'';context.setAttribute('aria-label',c?c[0]+' 선택 해제':'업무 공간');menu(false);box.focus({preventScroll:true});position()}
 for(const c of centers){const row=document.createElement('div');row.className='row';const b=document.createElement('button');b.type='button';b.textContent=c[0];b.onclick=()=>select(c);const link=document.createElement('a');link.href=admin+c[1];link.target='_blank';link.rel='noopener noreferrer';link.textContent='↗';link.setAttribute('aria-label',c[0]+' 바로 열기');row.append(b,link);panel.append(row)}
 plus.onclick=()=>menu(panel.hidden);context.onclick=()=>select(null);
 const oldSpeak=speakLine;speakLine=function(role,words,actions=[]){oldSpeak(role,words,actions);if(role==='oni'&&!oni.open){status(words,actions)}};
 function position(){const v=window.visualViewport,W=v?.width||innerWidth,H=v?.height||innerHeight,L=v?.offsetLeft||0,T=v?.offsetTop||0;
  dock.style.width=expanded?Math.min(292,Math.max(140,W-24))+'px':'62px';
  const w=dock.offsetWidth,h=dock.offsetHeight,seat=scene==='path'&&tab==='seat';
  const leftSide=!compactDock.matches&&(seat||['table','prayer','living'].includes(scene));
  const x=L+(leftSide?12:Math.max(12,W-w-12));
  const preferredY=compactDock.matches?H-h-14:H*(leftSide?0.64:0.86)-h/2;
  const y=T+Math.max(12,Math.min(H-h-14,preferredY));
  dock.style.setProperty('--dock-x',x+'px');dock.style.setProperty('--dock-y',y+'px');dock.style.setProperty('--panel-h',Math.max(38,Math.min(278,y-T-14))+'px')}
 pen.onclick=()=>{expanded=!expanded;syncDockControls();answer.hidden=true;menu(false);if(expanded)box.focus({preventScroll:true});position()};
 document.documentElement.style.setProperty('--oni-art','url('+ONI_ART+')');
 const activateNative=activate;activate=function(k,s){const editing=document.activeElement===box;activateNative(k,s);position();if(editing&&expanded&&!document.querySelector('dialog[open]'))box.focus({preventScroll:true})};
 box.addEventListener('compositionstart',()=>composing=true);box.addEventListener('compositionend',()=>{composing=false;submit.disabled=!box.value.trim()});
 box.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.isComposing||composing||e.keyCode===229))e.preventDefault()});
 box.oninput=()=>{submit.disabled=!box.value.trim();icon.src=ONI_ART;menu(false)};
 form.onsubmit=e=>{e.preventDefault();const words=box.value.trim();if(!words||composing||waitingForAnswer||moveTimer)return;menu(false);box.value='';submit.disabled=true;
  const travel=/정원|그네|산책길|현관|식탁|사무실|대문|서재|다락방|침실|거실/.test(words)&&/가자|가요|갈래|가줘|가고|열어|이동|데려/.test(words);
  const normalized=words.toLowerCase().replace(/\s+/g,'');
  const matched=centers.filter(c=>normalized.includes(c[0].replace(/\s+/g,'').toLowerCase())||(c[0]==='WAVE ONE 본진'&&normalized.includes('본진')));
  const requested=matched.length===1?matched[0]:selected;
  if(isMailboxCommand(words)){window.myonOpenMailbox();return;}
  if(requested&&!travel){
   speakLine('me',words);
   speakLine('oni',requested[2],[{label:requested[0]+' 열기 ↗',run:()=>window.open(admin+requested[1],'_blank','noopener,noreferrer')}]);
  }
  else {requestReply(words);if(oniMode==='memo'&&!oni.open)callOni('memo',pen)}
  if(!document.querySelector('dialog[open]'))box.focus({preventScroll:true})};
 dock.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();menu(false);plus.focus()}});
 document.addEventListener('pointerdown',e=>{if(!dock.contains(e.target)&&!panel.hidden)menu(false)});
 const fit=()=>{dock.classList.add('offmotion');position();requestAnimationFrame(()=>requestAnimationFrame(()=>dock.classList.remove('offmotion')))};
 window.visualViewport?.addEventListener('resize',fit);window.visualViewport?.addEventListener('scroll',fit);window.addEventListener('resize',fit);new ResizeObserver(position).observe(dock);
 position();
})();

;(() => {
  const dock = document.getElementById('oniDock');
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'talk-trigger';
  trigger.textContent = 'TALK';
  trigger.setAttribute('aria-label', '직원 TALK 열기');
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', 'staffTalk');
  dock.append(trigger);

  const host = 'https://admin.wdwave.kr';
  const target = host + '/?open=wd-talk';
  const dialog = document.createElement('dialog');
  dialog.id = 'staffTalk';
  dialog.setAttribute('aria-labelledby','staffTalkTitle');
  dialog.innerHTML = '<div class="talk-head"><strong id="staffTalkTitle">직원 TALK</strong><a target="_blank" rel="noopener noreferrer">본진에서 열기 ↗</a><button type="button" aria-label="직원 TALK 닫기">닫기</button></div>';
  dialog.querySelector('a').href = target;
  document.body.append(dialog);
  let frame;
  let connected = false;
  trigger.onclick = () => {
    if (dialog.open) return;
    if (!frame) {
      frame = document.createElement('iframe');
      frame.title = 'WAVE ONE 직원 TALK';
      frame.referrerPolicy = 'no-referrer';
      frame.src = target;
      dialog.append(frame);
    }
    dialog.showModal();
  };
  function close() {
    if (connected && frame?.contentWindow) {
      frame.contentWindow.postMessage('myon-close-talk', host);
    } else {
      dialog.close();
    }
  }
  dialog.querySelector('button').onclick = close;
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('close', () => {
    frame?.remove();
    frame = null;
    connected = false;
    trigger.focus({preventScroll:true});
  });
  window.addEventListener('message', event => {
    if (!frame || event.origin !== host || event.source !== frame.contentWindow) return;
    if (event.data === 'wd-talk-ready') connected = true;
    if (event.data === 'wd-talk-closed' && dialog.open) dialog.close();
  });
})();
