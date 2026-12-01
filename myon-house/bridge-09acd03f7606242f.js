function makeHouseLifeAdapter() {
  const owner = window.myonVerifiedOwner;
  const generation = myonState.generation;
  const tables = {letter:'familyNotes',memory:'journal',dream:'journal',qt:'qt',money:'ledger',meeting:'meetings',guide:'files'};
  const types = Object.keys(tables);
  const mediaCache = new Map();
  const frames = ['child','teens','twenties','thirties','forties','fifties','sixties','seventies','beyond'];
  const roomNames = new Map(Object.entries(familyRooms));
  const houseNames = new Map([...roomNames].map(([id,name])=>[name,id]));
  const string = v => typeof v==='string'?v:'';
  const revision = r => string(r.updated)||string(r.createdAt)||string(r.date)+'T00:00:00+09:00';
  const brief = (s,fallback) => Array.from(string(s).trim().split(/\r?\n/)[0] || fallback).slice(0,88).join('');
  const conflict = () => {throw new Error('다른 화면에서 바뀌었거나 삭제된 기록이에요. 다시 열어 주세요.');};
  function checkOwner() {
    if(!owner || window.myonVerifiedOwner!==owner || myonState.owner!==owner || generation!==myonState.generation) throw new Error('계정을 다시 열고 기록을 확인해 주세요.');
  }
  function read() {checkOwner();return readForWrite();}
  function relevant(type,r) {
    if(type==='letter')return r.kind==='편지' && roomNames.has(r.room);
    if(type==='memory')return isMilestone(r);
    if(type==='dream')return isDream(r);
    if(type==='qt')return ['QT','기도','감사'].includes(r.kind) || !!r.dailyReading && !!(r.verse || r.reflection || r.practice || r.prayer || r.review);
    if(type==='money')return !r.archived;
    if(type==='guide')return r.houseLifeType==='guide';
    return true;
  }
  function familyAccess(r) {
    const when=['now','later'].includes(r.houseWhen)?r.houseWhen:'private';
    return {when,to:when==='private'?[]:string(r.houseRecipients).split(',').filter(id=>id!=='me'&&roomNames.has(id)).map(id=>roomNames.get(id))};
  }
  function applyFamily(out,row) {
    out.houseWhen=['now','later'].includes(row.when)?row.when:'private';
    const names=Array.isArray(row.to)?row.to:[];
    const keys=names.map(name=>houseNames.get(name)).filter(id=>id&&id!=='me');
    if(out.houseWhen!=='private'&&(!keys.length||keys.length!==names.length))throw new Error('보여줄 가족을 다시 골라 주세요.');
    out.houseRecipients=out.houseWhen==='private'?'':[...new Set(keys)].join(',');
  }
  function toHouse(type,r,state) {
    const base={type,id:r.id,date:string(r.date),updated:revision(r)};
    if(type==='letter')return {...base,who:roomNames.get(r.room),body:string(r.body),created:r.createdAt||base.updated,place:['table','later'].includes(r.housePlace)?r.housePlace:'drawer',dreamId:string(r.houseDreamId),files:[],photoBacks:{}};
    if(type==='memory'){
      const age=timelinePeriod(r),frame=string(r.houseFrame)||(age<0?'before':frames[Math.min(8,Math.floor(age/10))]||'before');
      return {...base,frame,beginsEra:!!r.houseBeginsEra,body:string(r.body)||string(r.milestone)||string(r.title),files:[],...familyAccess(r)};
    }
    if(type==='dream')return {...base,year:futureHorizons.includes(r.futureHorizon)?parseInt(r.futureHorizon,10):0,body:string(r.body)||string(r.title),created:r.createdAt||base.updated,files:[]};
    if(type==='qt')return {...base,nativeKind:r.kind,dailyReading:!!r.dailyReading,ref:string(r.verse)||string(r.readingRange)||string(r.title),thought:string(r.reflection),promise:string(r.practice),act:string(r.review),thanks:string(r.prayer)};
    if(type==='money')return {...base,kind:r.kind,title:string(r.title),price:Number(r.amount)};
    if(type==='guide')return {...base,kind:string(r.houseGuideKind)||'기타',title:string(r.title),body:string(r.description),...familyAccess(r)};
    const person=state.people.find(p=>p.id===r.person);
    if(!person)return null;
    return {...base,personId:r.person,name:person.name,said:string(r.houseConversation),nativeFacts:string(r.facts),nativeTitle:string(r.title),promise:string(r.promise)};
  }
  const isFamilyImage = type => /^(image\/(?:jpeg|png|gif|webp))$/i.test(type);
  function mediaType(encoded){return /^data:([^;,]+);base64,/.exec(encoded||'')?.[1]||'application/octet-stream';}
  function attachmentFile(a){
    if(!a)return null;
    if(a.type==='text'&&typeof a.text==='string')return new File([a.text],a.name||'기록.txt',{type:a.mime||'text/plain',lastModified:a.at||0});
    if(typeof a.data!=='string'||!/^data:[^,]*;base64,/i.test(a.data))return null;
    const b64=a.data.slice(a.data.indexOf(',')+1);
    return new File([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],a.name||'첨부',{type:mediaType(a.data),lastModified:a.at||0});
  }
  async function asAttachment(file) {
    if(!file || typeof file.size!=='number'||typeof file.slice!=='function')throw new Error('첨부 원본을 다시 불러와 주세요.');
    const data=await new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(String(fr.result));fr.onerror=()=>rej(new Error('첨부를 읽지 못했어요.'));fr.readAsDataURL(file);});
    return {name:file.name||'첨부',at:file.lastModified||0,data};
  }
  async function primaryKey(a) {
    const bytes=new TextEncoder().encode(string(a.name)+'\n'+string(a.data));
    const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    return Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('');
  }
  function savedMedia(r) {
    if(!r.houseLifeMedia)return {items:[],backs:{}};
    const m=JSON.parse(r.houseLifeMedia);
    if(!m||!Array.isArray(m.items))throw new Error('첨부 목록을 다시 확인해 주세요.');
    return m;
  }
  async function unpack(row,r) {
    if(!['letter','memory','dream'].includes(row.type))return row;
    const native=row.type==='letter'?r.attachment:null;
    if(!r.houseLifeMedia&&!native)return row;
    const key=row.type+'~'+r.id, prior=mediaCache.get(key);
    if(prior && prior.manifest===r.houseLifeMedia && prior.name===native?.name && prior.data===native?.data && prior.text===native?.text)return {...row,...prior.media};
    const m=savedMedia(r),items=m.items.slice(),hasNative=items.some(a=>a.primary);
    const files=[],backs={};let nativeHash;
    for(const [i,slot] of items.entries()){
      const f=attachmentFile(slot.primary&&native?{...native,at:slot.at}:slot.primary?null:slot);if(!f)continue;
      const index=files.push(f)-1,old=m.backs?.[i];
      if(!old)continue;
      if(slot.primary && slot.hash){nativeHash=nativeHash||await primaryKey(native);if(nativeHash!==slot.hash)continue;}
      backs[index]={caption:string(old.caption),audio:attachmentFile(old.audio)};
    }
    if(native&&!hasNative){const f=attachmentFile(native);if(f)files.push(f);}
    const media={files,...(row.type==='letter'?{photoBacks:backs}:{})};
    mediaCache.set(key,{manifest:r.houseLifeMedia,name:native?.name,data:native?.data,text:native?.text,media});
    return {...row,...media};
  }
  async function pack(out,row) {
    if(!Array.isArray(row.files)||!['letter','memory','dream'].includes(row.type))return;
    if(row.mediaPending)throw new Error('첨부를 불러온 후 기록을 수정해 주세요.');
    const items=await Promise.all(row.files.map(asAttachment)),backs={};
    for(const [i,b] of Object.entries(row.photoBacks||{})){
      if(!/^(0|[1-9]\d*)$/.test(i)||Number(i)>=items.length||!b)continue;
      backs[i]={caption:string(b.caption),audio:b.audio?await asAttachment(b.audio):null};
    }
    if(row.type==='letter'){
      const i=items.findIndex(a=>isFamilyImage(mediaType(a.data)));
      if(i>=0){const {name,data}=items[i];out.attachment={type:'image',name,data};items[i]={primary:true,at:items[i].at,...(backs[i]?{hash:await primaryKey(out.attachment)}:{})};}
      else delete out.attachment;
    }
    if(items.length)out.houseLifeMedia=JSON.stringify({items,backs});else delete out.houseLifeMedia;
  }
  async function list(options={}) {
    const state=read(),out=[],present=new Set();
    for(const type of types)for(const raw of state[tables[type]]){
      if(!relevant(type,raw))continue;
      const row=toHouse(type,raw,state);if(!row)continue;
      if(raw.attachment||raw.houseLifeMedia)present.add(type+'~'+raw.id);
      out.push(options.metadataOnly?{...row,mediaPending:!!(raw.attachment||raw.houseLifeMedia)}:await unpack(row,raw));
    }
    for(const key of mediaCache.keys())if(!present.has(key))mediaCache.delete(key);
    checkOwner();return out;
  }
  async function hydrate(row){
    const state=read(),raw=state[tables[row.type]]?.find(r=>r.id===row.id&&relevant(row.type,r));
    if(!raw)conflict();const found=toHouse(row.type,raw,state);if(!found)conflict();
    const result=await unpack(found,raw);checkOwner();return result;
  }
  function matchPerson(row,old,state) {
    const current=state.people.find(p=>p.id===(row.personId||old?.person));
    const normalizeName=name=>string(name).trim().normalize('NFC');
    const name=normalizeName(row.name);
    if(current&&[current.name,current.alias].some(n=>normalizeName(n)===name))return current.id;
    if(row.personId || old?.person&&!current)throw new Error('선택한 인물 정보가 달라졌어요. 나의 사람들에서 다시 확인해 주세요.');
    const matches=state.people.filter(p=>name&&[p.name,p.alias].some(n=>normalizeName(n)===name));
    if(matches.length!==1)throw new Error(matches.length?'같은 이름이 여럿이에요. 나의 사람들에서 해당 인물을 열어 만남을 기록해 주세요.':'나의 사람들에 등록된 이름이나 별명을 선택해 주세요.');
    return matches[0].id;
  }
  function assign(type,row,old,state){
    const out={...old,id:row.id,date:row.date||old?.date||koreaDay()};
    if(type==='letter'){
      const room=houseNames.get(row.who);if(!room)throw new Error('편지를 받을 사람을 다시 골라 주세요.');
      Object.assign(out,{kind:'편지',room,body:string(row.body),housePlace:room==='me'?'drawer':row.place||'drawer',createdAt:old?.createdAt||row.created||new Date().toISOString()});
      if(row.dreamId)out.houseDreamId=row.dreamId;
    }else if(type==='memory'){
      Object.assign(out,{kind:old?.kind||'삶의 기록',title:old?.title||brief(row.body,'연대기 장면'),milestone:old?.milestone||brief(row.body,'기억에 담은 장면'),body:string(row.body),houseFrame:String(row.frame),houseBeginsEra:!!row.beginsEra});
      applyFamily(out,row);
    }else if(type==='dream'){
      const horizon=row.year?Number(row.year)+'년 후':'';
      if(horizon&&!futureHorizons.includes(horizon))throw new Error('미래의 시기를 다시 선택해 주세요.');
      Object.assign(out,{kind:'꿈',title:old?.title||brief(row.body,'내가 그리는 삶'),body:string(row.body),futureKind:old?.futureKind||futureKinds[0],futureHorizon:horizon,createdAt:old?.createdAt||row.created||new Date().toISOString()});
      if(old&&((old.body||'')!==out.body||(old.futureHorizon||'')!==horizon))out.futureVersions=[...(old.futureVersions||[]),{at:revision(old),title:old.title||'',body:old.body||'',futureKind:futureKind(old),futureHorizon:old.futureHorizon||'',nextWeek:old.nextWeek||''}];
    }else if(type==='qt'){
      const sourceRef=old&&(string(old.verse)||string(old.readingRange)||string(old.title));
      Object.assign(out,{kind:old?.kind||'QT',title:old?.title||string(row.ref)||'오늘의 QT',reflection:string(row.thought),practice:string(row.promise),review:string(row.act),prayer:string(row.thanks)});
      if(!old || row.ref!==sourceRef){
        out.verse=string(row.ref);
        if(old?.dailyReading){
          const passage=lookupBibleVerse(out.verse);
          out.verse=passage?.reference||out.verse;out.bibleText=passage?.text||'';
          if(!old.readingRange||old.readingRange===old.verse)out.readingRange=out.verse;
          delete out.bibleUrl;
        }
      }
    }else if(type==='money'){
      const amount=Number(row.price);
      if(!ledgerKinds.includes(row.kind)||!Number.isSafeInteger(amount)||amount<1||amount>999999999999)throw new Error('거래 구분과 금액을 확인해 주세요.');
      Object.assign(out,{kind:row.kind,amount,title:string(row.title),category:ledgerCategories[row.kind].includes(old?.category)?old.category:ledgerCategories[row.kind].slice(-1)[0]});
    }else if(type==='meeting'){
      Object.assign(out,{person:matchPerson(row,old,state),title:old?.title||brief(row.said,row.name+' 만남'),houseConversation:string(row.said),promise:string(row.promise),status:old?.status||'예정'});
    }else if(type==='guide'){
      Object.assign(out,{kind:'문서',folder:old?.folder||'나의가족',houseLifeType:'guide',houseGuideKind:string(row.kind),title:string(row.title),description:string(row.body)});
      applyFamily(out,row);
    }
    return out;
  }
  async function save(row,expected) {
    if(!types.includes(row?.type)||typeof row.id!=='string'||!row.id)throw new Error('기록을 다시 열어 주세요.');
    const state=read(),collection=tables[row.type],raw=state[collection].find(r=>r.id===row.id);
    if(raw ? !relevant(row.type,raw)||revision(raw)!==expected : Boolean(expected))conflict();
    const entry=assign(row.type,row,raw,state);await pack(entry,row);
    const current=read(),latest=current[collection].find(r=>r.id===row.id);
    if((raw&&!latest)||(!raw&&latest))conflict();
    if(raw)checkRevision(latest,raw);
    const saved=persist(collection,entry,raw),model=toHouse(row.type,saved,read());
    return unpack(model,saved);
  }
  function native(type,id=''){
    const state=read(),raw=state[tables[type]]?.find(r=>r.id===id);
    if(id&&(!raw||!relevant(type,raw)))return '';
    if(type==='letter')return familyLetterUrl(raw?.room||'me',id);
    if(type==='memory'||type==='dream')return routeUrl('journal',id,type==='dream'?'dreams':'timeline');
    if(type==='guide')return routeUrl('files',id);
    if(type==='qt')return routeUrl('qt',id);
    if(type==='meeting')return routeUrl('meetings',id);
    if(type==='money')return routeUrl('home',id);
    return '';
  }
  return {types,list,hydrate,save,native,people:()=>read().people.map(({id,name,alias})=>({id,name,alias:alias||''}))};
}

function makeHouseWorkAdapter() {
  const kinds = ['내 노래','듣는 성경','다시 듣는 설교'];
  const sources = ['마이온','WAVE ONE 본진','업무센터','설계사허브','강의센터','닷츠','Work'];
  const types = ['work','quick','track','bed-link','bag','verse'];
  const changed = () => Error('다른 화면에서 기록을 바꿨어요. 최신 기록을 다시 열어 주세요.');
  const text = value => typeof value === 'string' ? value.trim() : '';
  const checkText = (value,max,hint) => {
    if (typeof value !== 'string' || value.length>max) throw Error(hint);
    return value.trim();
  };
  function revision(row) {
    return row ? text(row.updated)||text(row.recorded)||text(row.created)||(row.date ? row.date+'T00:00:00.000Z' : '1970-01-01T00:00:00.000Z') : '';
  }
  function check(row,expected) {
    if (revision(row)!==(expected||'')) throw changed();
  }
  function asWork(r) {
    return {id:r.id,type:'work',date:r.date,title:r.title||r.headline||workNoteFirstSentence(workNoteText(r))||'업무일지',
      source:sources.includes(r.houseWorkSource)?r.houseWorkSource:'마이온',done:text(r.done),inProgress:text(r.inProgress),next:text(r.nextAction),updated:revision(r)};
  }
  function asMemo(r,wd=false) {
    const id=wd?r.id:'sticky:'+r.id;
    return {id,type:'quick',date:r.date,body:r.body,created:r.created||'',updated:revision(r),readOnly:wd,source:wd?'wd':'마이온'};
  }
  function fromAttachment(a,role) {
    if (!a || a.type!==role || typeof a.data!=='string') return null;
    const m=/^data:((?:audio\/(?:wav|mpeg|ogg|mp4|webm))|(?:image\/(?:png|jpeg|webp|gif)));base64,([A-Za-z0-9+/=]+)$/i.exec(a.data);
    if (!m||!m[1].startsWith(role+'/')) return null;
    try {
      const bytes=Uint8Array.from(atob(m[2]),ch=>ch.charCodeAt(0));
      return new File([bytes],text(a.name)||'첨부',{type:m[1]});
    } catch { return null; }
  }
  function trackFrom(r,song) {
    const id=(song?'song:':'audio:')+r.id;
    const nativeUrl=song?routeUrl('journal',r.id,'songs'):routeUrl('files',r.id);
    const audio=fromAttachment(r.attachment,'audio');
    let files=[];
    try { files=JSON.parse(r.houseTrackPhotos||'[]').map(a=>fromAttachment(a,'image')).filter(Boolean); } catch {}
    return {id,type:'track',kind:song?'내 노래':r.houseTrackKind,title:r.title,date:r.date,body:song?r.moment||r.lyrics||'':r.description||'',
      frame:r.houseTrackFrame||'',files,audio,updated:revision(r),nativeUrl,externalUrl:song?sunoSongLink(r.url):'',nativeOnly:!audio};
  }
  function videoAddress(raw) {
    try {
      const u=new URL(text(raw));
      return u.protocol==='https:' && !u.port && !u.username && !u.password &&
        ['youtu.be','youtube.com','www.youtube.com','m.youtube.com','music.youtube.com'].includes(u.hostname) ? u.href : '';
    } catch { return ''; }
  }
  function bedLink(r) {
    return {type:'bed-link',id:'bed-link:'+r.id,date:r.date,kind:r.houseBedLinkKind,title:r.title,url:videoAddress(r.url),updated:revision(r)};
  }
  function preference(snapshot,name) {
    const p=(snapshot.preferences||[]).find(r=>r.id==='house-'+name);
    if(!p)return null;
    let value;try{value=JSON.parse(p.value)}catch{return null}
    if(!value||typeof value!=='object')return null;
    return name==='bag'?{type:'bag',id:'bag',hung:value.hung===true,workId:text(value.workId),updated:revision(p)}:
      {type:'verse',id:'bed-verse',text:text(value.text),updated:revision(p)};
  }
  function setPreference(row,expected) {
    const snapshot=readForWrite(), prefs=snapshot.preferences||[], id='house-'+row.type;
    const old=prefs.find(p=>p.id===id);
    const projected=preference(snapshot,row.type);
    if (old&&!projected) throw Error('기존 설정을 읽지 못했어요. 원본을 확인해 주세요.');
    if(row.type==='bag') {
      if(row.id!=='bag'||typeof row.hung!=='boolean'||!snapshot.workDiaryDrafts.some(r=>r.id===row.workId))throw Error('연결한 업무일지를 다시 열어 주세요.');
    } else if(row.id!=='bed-verse') throw Error('말씀 보관 위치를 다시 확인해 주세요.');
    check(old,expected);
    const value=row.type==='bag'?{workId:row.workId,hung:row.hung}:{text:checkText(row.text,4000,'말씀은 4,000자까지 보관할 수 있어요.')};
    const p={id,value:JSON.stringify(value),updated:new Date().toISOString()};
    const next={...snapshot,preferences:[...prefs.filter(item=>item.id!==id),p]};
    writeStore(next);return preference(next,row.type);
  }
  async function save(row,expected) {
    if (!row || !types.includes(row.type) || typeof row.id!=='string' || !row.id || row.id.length>256)throw Error('기록을 다시 열어 주세요.');
    if(row.type==='verse'||row.type==='bag')return setPreference(row,expected);
    const snapshot=readForWrite();
    if(!exactCreativeDate(row.date))throw Error('기록 날짜를 확인해 주세요.');
    if(row.type==='bed-link') {
      const id=row.id.startsWith('bed-link:')?row.id.slice(9):row.id;
      if(!id || !kinds.includes(row.kind))throw Error('침실 분류와 링크를 확인해 주세요.');
      const old=snapshot.files.find(f=>f.id===id);
      if(old&&!kinds.includes(old.houseBedLinkKind))throw changed();
      check(old,expected);
      const title=checkText(row.title,220,'제목을 220자 안으로 적어 주세요.');
      const url=videoAddress(checkText(row.url,4000,'링크를 4,000자 안으로 적어 주세요.'));
      if(!title||!url)throw Error('제목과 YouTube에서 복사한 https 링크를 확인해 주세요.');
      return bedLink(persist('files',{kind:'영상',folder:'나의삶',description:'',person:'',...old,id,
        date:row.date,title,url,houseBedLinkKind:row.kind},old));
    }
    if(row.type==='work') {
      const existing=snapshot.workDiaryDrafts.find(x=>x.id===row.id);
      const id=existing||row.id.startsWith('work-note:')||row.id.startsWith('work-diary:')?row.id:'work-note:'+row.id;
      const old=existing||snapshot.workDiaryDrafts.find(x=>x.id===id);
      if(!old&&!/^work-note:[a-z0-9-]+$/i.test(id))throw Error('새 업무일지의 번호를 확인해 주세요.');
      check(old,expected);
      const title=checkText(row.title,220,'제목을 220자 안으로 적어 주세요.');
      const done=checkText(row.done||'',4000,'오늘 한 일을 4,000자 안으로 적어 주세요.');
      const nextAction=checkText(row.next||'',4000,'다음에 할 일을 4,000자 안으로 적어 주세요.');
      const inProgress=checkText(row.inProgress??old?.inProgress??'',4000,'진행 내용을 4,000자 안으로 적어 주세요.');
      if(!title||!(done||nextAction||inProgress))throw Error('업무 제목과 한 일, 진행 내용 또는 다음 할 일을 적어 주세요.');
      const source=text(row.source)||'마이온';
      if(!sources.includes(source))throw Error('업무 출처를 선택해 주세요.');
      const now=new Date().toISOString();
      const record={...old,id,date:row.date,title,done,inProgress,nextAction,houseWorkSource:source,category:old?.category??workNoteDraftCategory([title,done,nextAction].join(' ')),recorded:old?.recorded||now};
      return asWork(persist('workDiaryDrafts',record,old));
    }
    if(row.type==='quick') {
      if(row.id.startsWith('wd:')||row.source==='wd'||row.readOnly)throw Error('이 스티커는 본진·업무센터에서 수정할 수 있어요.');
      const id=row.id.startsWith('sticky:')?row.id.slice(7):row.id;
      const old=snapshot.stickyNotes.find(n=>n.id===id);check(old,expected);
      const body=checkText(row.body,4000,'빠른 메모는 4,000자까지 담을 수 있어요.');
      if(!body)throw Error('메모 내용을 적어 주세요.');
      const record={...old,id,date:old?.date||row.date,created:old?.created||(old?old.updated:new Date().toISOString()),body,originHash:old?.originHash||''};
      return asMemo(persist('stickyNotes',record,old));
    }
    if(!kinds.includes(row.kind))throw Error('침실 분류를 선택해 주세요.');
    const song=row.kind==='내 노래',collection=song?'lifeSongs':'files',prefix=song?'song:':'audio:';
    if(/^(song|audio):/.test(row.id)&&!row.id.startsWith(prefix))throw Error('곡의 원래 분류를 다시 확인해 주세요.');
    const id=row.id.startsWith(prefix)?row.id.slice(prefix.length):row.id;
    const old=snapshot[collection].find(n=>n.id===id);
    if(!song&&old&&!kinds.slice(1).includes(old.houseTrackKind))throw Error('침실에서 담은 음원만 바꿀 수 있어요.');
    check(old,expected);
    const title=checkText(row.title,220,'제목을 220자 안으로 적어 주세요.'), body=checkText(row.body||'',4000,'이야기를 4,000자 안으로 적어 주세요.');
    if(!title)throw Error('음원 제목을 적어 주세요.');
    const owner=myonState.owner, generation=myonState.generation;
    let attachment=old?.attachment;
    if(row.audio) {
      attachment=await readAttachment(row.audio);
      if(attachment.type!=='audio')throw Error('재생할 음성 파일을 선택해 주세요.');
    }
    if(!old&&!attachment)throw Error('재생할 음성 파일을 선택해 주세요.');
    let photos=old?.houseTrackPhotos||'[]';
    if(Array.isArray(row.files)){
      const items=[];
      for(const f of row.files){
        const a=await readAttachment(f);
        if(a.type!=='image')throw Error('사진으로 사용할 이미지 파일을 선택해 주세요.');
        items.push(a);
      }
      photos=JSON.stringify(items);
    }
    if(owner!==myonState.owner||generation!==myonState.generation)throw Error('계정이 바뀌었어요. 다시 열어 주세요.');
    const now=readForWrite(),latest=now[collection].find(r=>r.id===id);check(latest,expected);
    const common={...latest,id,date:row.date,title,houseTrackFrame:text(row.frame),houseTrackPhotos:photos};
    if(attachment)common.attachment=attachment;
    const record=song?{hook:'',lyrics:'',style:'',url:'',...common,moment:body}:
      {...common,kind:'녹음',folder:latest?.folder||'나의삶',description:body,person:latest?.person||'',url:latest?.url||'',houseTrackKind:row.kind};
    return trackFrom(persist(collection,record,latest),song);
  }
  function native(type,id='') {
    if(type==='work')return id?workNoteLink(id):routeUrl('worknotes');
    if(type==='quick')return routeUrl('workshop','','memos');
    if(type==='bed-link')return routeUrl('files',id.startsWith('bed-link:')?id.slice(9):id);
    if(type==='track')return id.startsWith('audio:')?routeUrl('files',id.slice(6)):routeUrl('journal',id.startsWith('song:')?id.slice(5):'','songs');
    if(type==='bag')return routeUrl('worknotes');
    return routeUrl('qt','','read');
  }
  return {types,save,native,async list(){
    const s=readForWrite();
    return [...s.workDiaryDrafts.map(asWork),...s.stickyNotes.map(r=>asMemo(r)),...quickMemoWdRows().map(r=>asMemo(r,true)),
      ...s.lifeSongs.map(r=>trackFrom(r,true)),...s.files.filter(r=>kinds.slice(1).includes(r.houseTrackKind)).map(r=>trackFrom(r,false)),
      ...s.files.filter(r=>kinds.includes(r.houseBedLinkKind)&&videoAddress(r.url)).map(bedLink),
      ...['bag','verse'].map(key=>preference(s,key)).filter(Boolean)];
  }};
}

function installHouseEntrance() {
  const style = document.createElement('style');
  style.textContent = `
    html.myon-at-home, html.myon-at-home body{overflow:hidden!important}
    html.myon-at-home #shell{visibility:hidden;pointer-events:none}
    #myon-house-stage[hidden]{display:none!important}
    #myon-house-stage{position:fixed;top:0;right:0;bottom:0;left:0;inset:0;z-index:1000;width:100%;height:100%;height:100dvh;margin:0;padding:0;overflow:hidden;background:#f7f5e9}
    #shell .workspace .sticky-launch{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:0;
      position:fixed;left:auto;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));
      z-index:12;width:70px;height:65px;padding:4px;border:1px solid #3c664d;
      border-radius:51% 53% 46% 50% / 53% 55% 45% 46%;background:radial-gradient(ellipse at 32% 15%,#609570,#417957 37%,#2e5d46 80%);
      color:#fff4d8;box-shadow:inset -3px -4px 7px #254a3555,inset 1px 2px 2px #acce9966,0 4px 9px #284e3033;font:650 13px/1.15 system-ui,sans-serif}
    #shell .workspace .sticky-launch:before{content:'';position:absolute;left:5px;bottom:-2px;width:14px;height:14px;border-radius:0 0 90% 0;background:#35684d;transform:skew(-24deg,-20deg) rotate(9deg);z-index:-1}
    #shell .workspace .sticky-launch:focus-visible{outline:3px solid #cfa564;outline-offset:3px}
    .myon-oni-eyes{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:22px;width:34px}
    .myon-oni-eyes i{height:8px;width:6px;display:block;border-radius:50%;background:currentColor;animation:myon-blink 7.6s ease-in-out infinite}
    .myon-oni-eyes:after{content:'';position:absolute;bottom:0;border-bottom:1.5px solid currentColor;border-radius:0 0 7px 7px;width:7px;height:4px}
    @keyframes myon-blink{0%,47%,50%,87%,90%,100%{transform:scaleY(1)}48%,88%{transform:scaleY(.1)}}
    @media(max-width:1023px){#shell .workspace .sticky-launch{right:16px;bottom:calc(84px + env(safe-area-inset-bottom,0px));height:61px;width:64px}}
    @media(prefers-reduced-motion:reduce){.myon-oni-eyes i{animation:none}}
    #myon-oni-door{box-sizing:border-box;position:fixed;top:auto;left:auto;right:16px;bottom:26px;inset:auto max(16px,env(safe-area-inset-right)) max(26px,env(safe-area-inset-bottom)) auto;margin:0;width:min(340px,calc(100% - 32px));border:1px solid #cecdbb;border-radius:23px;padding:22px;background:#fcfaef;color:#264638;box-shadow:0 12px 48px #1c3e3330;font-family:inherit}
    #myon-oni-door::backdrop{background:#203a302e}#myon-oni-door header{display:flex;align-items:center;justify-content:space-between}
    #myon-oni-door h2{font-size:22px;font-weight:650;line-height:1.5;margin:0;color:#294f3d}
    #myon-oni-door button{border:1px solid #cbd3c3;border-radius:13px;color:#28503a;background:#f2f3e7;min-height:46px;font:inherit;cursor:pointer}
    #myon-oni-door header button{min-width:42px;border:0;background:transparent;font-size:22px}
    #myon-oni-door nav{display:grid;gap:8px;margin-top:14px}#myon-oni-door nav button{padding:10px 13px;text-align:left}
    #myon-oni-door button[data-oni="memo"]{background:#315d46;color:#fffbed}
    @media print{#myon-house-stage,#myon-oni-door,#shell .workspace .sticky-launch{display:none!important}}`;
  document.head.append(style);
  const fab = document.querySelector('.sticky-launch');
  fab.innerHTML = '<span class="myon-oni-eyes" aria-hidden="true"><i></i><i></i></span><span>온이</span>';
  fab.title = '온이 부르기';
  fab.setAttribute('aria-label','온이 부르기 · 기록 찾기와 빠른 메모');
  const panel = document.createElement('dialog');
  panel.id = 'myon-oni-door';
  panel.setAttribute('aria-labelledby','myon-oni-door-name');
  panel.innerHTML = '<header><h2 id="myon-oni-door-name">온이</h2><button type="button" aria-label="온이 닫기" data-oni="close">×</button></header><p></p><nav><button type="button" data-oni="memo">빠른 메모 쓰기</button><button type="button" data-oni="find">지난 기록 찾기</button><button type="button" data-oni="ask">온이에게 묻기</button><button type="button" data-oni="work" hidden>업무일지 쓰기</button></nav>';
  document.body.append(panel);
  fab.setAttribute('aria-controls',panel.id);
  fab.onclick = event => {
    event.preventDefault();event.stopPropagation();
    panel.querySelector('p').textContent = oniName()+', 저 여기 있어요.';
    const state = route();
    panel.querySelector('[data-oni=work]').hidden = !(['worknotes','workshop','worktools'].includes(state.page) && state.mode !== 'memos');
    if (!panel.open) panel.showModal();
  };
  panel.addEventListener('click',event => {
    const key = event.target.closest('button[data-oni]')?.dataset.oni;
    if (!key && event.target !== panel) return;
    panel.close();
    if (key === 'memo') openStickyNotes();
    if (key === 'find') openFindHelp(false);
    if (key === 'work') openWorkNote();
    if (key === 'ask') { if (location.hash !== '#oni') location.hash='#oni'; else document.querySelector('#oni-composer textarea')?.focus(); }
  });
}

function mountMyonHouse(host, dock, exitHub) {
  const frame = document.createElement('iframe');
  frame.title = '마이온의 집';
  frame.setAttribute('allow', 'microphone; autoplay');
  frame.style.cssText = 'display:block;width:100%;height:100%;min-height:0;max-width:none;border:0;border-radius:0;background:#f6f4e9';
  const owner = window.myonVerifiedOwner;
  if (!owner) throw Error('계정을 먼저 확인해 주세요.');
  const generation = myonState.generation;
  const adapters = [makeHouseLifeAdapter(), makeHouseWorkAdapter()];
  function check() {
    if (!frame.isConnected || host.hidden || dock.hidden || owner !== myonState.owner ||
        owner !== window.myonVerifiedOwner || myonState.generation !== generation) {
      throw Error('마이온의 집을 다시 열어 주세요.');
    }
  }
  function adapterFor(type) {
    const adapter = adapters.find(item => item.types.includes(type));
    if (!adapter) throw Error('기록의 종류를 확인해 주세요.');
    return adapter;
  }
  function navigate(path) {
    check();
    if (typeof path !== 'string' || !/^#[a-z0-9-]+(?:\/[^\r\n]*)?$/.test(path)) throw Error('이동할 화면을 찾지 못했어요.');
    if (exitHub() === false) return;
    openMenu(false);
    if (location.hash === path) render();
    else location.hash = path;
  }
  let dispose = () => {};
  frame.disposeHouse = () => dispose();
  frame.canLeaveHouse = () => {
    const decide = frame.contentWindow?.myonHouseMayLeave;
    return typeof decide !== 'function' || decide();
  };
  frame.myonHouse = Object.freeze({
    owner,
    recipients: Object.freeze(Object.values(familyRooms)),
    get officeSites() { return workspaceDestinations().map(([label, , url]) => [label, url]); },
    get band() { check(); return todayServices.workNoticeBand; },
    async ready() {
      for (let i = 0; i < 120 && !myonState.owner && frame.isConnected && window.myonVerifiedOwner === owner; i++) {
        await new Promise(resolve => setTimeout(resolve, 150));
      }
      check();
    },
    name() { check(); return oniName(); },
    plaque() { check(); return __HOUSE_PLAQUE_LITERAL__; },
    rename(value) {
      check();
      saveOniName(String(value).trim());
      window.dispatchEvent(new Event('myon-house-change'));
    },
    people() { check(); return adapters[0].people(); },
    menu() { check(); if (exitHub() !== false) openMenu(true); },
    quick() { check(); if (exitHub() !== false) openStickyNotes(); },
    async list() {
      check();
      const records = await Promise.all(adapters.map(adapter => adapter.list()));
      check();
      return records.flat();
    },
    async save(row, expected) {
      check();
      if (!row || !row.id) throw Error('기록 번호를 확인해 주세요.');
      const saved = await adapterFor(row.type).save(row, expected);
      check();
      return saved;
    },
    navigate,
    native(type, id) {
      check();
      const route = adapterFor(type).native(type, id);
      if (route) navigate(route);
    },
    subscribe(listener) {
      dispose();
      let timer, active = true, lastSync = Date.now();
      function signal() {
        if (!active || !frame.isConnected || host.hidden || dock.hidden) return;
        clearTimeout(timer);
        timer = setTimeout(() => {
          try { check(); listener(); } catch {}
        }, 120);
      }
      function sync() {
        if (!active || document.hidden || !navigator.onLine || Date.now() - lastSync < 55000) return;
        try { check(); } catch { return; }
        lastSync = Date.now();
        void myonSync();
      }
      function focus() { signal(); sync(); }
      function stored(e) {
        if (e.key === null || e.key === storageKey || e.key === oniNameKey || e.key?.startsWith(storageKey + '.')) signal();
      }
      const interval = setInterval(sync, 60000);
      window.addEventListener('myon-house-change', signal);
      window.addEventListener('storage', stored);
      window.addEventListener('focus', focus);
      document.addEventListener('visibilitychange', focus);
      dispose = () => {
        active = false;
        clearTimeout(timer);
        clearInterval(interval);
        window.removeEventListener('myon-house-change', signal);
        window.removeEventListener('storage', stored);
        window.removeEventListener('focus', focus);
        document.removeEventListener('visibilitychange', focus);
      };
      return dispose;
    }
  });
  frame.src = '/myon-house/home-4d611106b98721bd.html';
  dock.append(frame);
  return frame;
}
