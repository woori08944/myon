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

function myonHouseOfficeDirectory() {
  const native=document.createElement('template');
  native.innerHTML=workToolsPage();
  const groups=[...native.content.querySelectorAll('.work-tools-section')].map(section=>
    [...section.querySelectorAll('a')].map(a=>({label:a.querySelector('span').textContent,url:a.getAttribute('href')})));
  const [channels,systems,shortcuts]=groups;
  return {channels,systems,shortcuts};
}
function myonHousePickRecording() {
  const people=[...data.people].filter(p=>activePerson(p.id)).sort((a,b)=>a.name.localeCompare(b.name,'ko'));
  showRoutineDialog('PLAUD 기록 가져오기',
    '<p>녹음이나 전사 파일을 남길 사람을 골라 주세요.</p>'+
    '<a class="btn subtle" href="'+escape(serviceLinks.plaud.url)+'" target="_blank" rel="noopener noreferrer">PLAUD 열기 ↗</a>'+
    (people.length?'<label>나의 사람들<select id="house-recording-person"><option value="">사람 선택</option>'+people.map(p=>'<option value="'+escape(p.id)+'">'+escape(p.name)+'</option>').join('')+'</select></label>':'<p>등록한 사람이 아직 없어요.</p><a class="btn subtle" data-action="close-routine" href="#people">나의 사람들 열기</a>'),
    people.length?'<button type="button" id="house-recording-start" class="btn primary" disabled>녹음·전사 파일 고르기</button>':'');
  const selector=document.getElementById('house-recording-person');
  if(!selector)return;
  const proceed=document.getElementById('house-recording-start');
  selector.onchange=()=>{proceed.disabled=!selector.value};
  proceed.onclick=()=>{if(activePerson(selector.value))myonImportPersonTranscript(selector.value,null,null,true)};
}
function myonHousePlaudRecords() {
  return data.files.filter(row=>row.librarySource==='Plaud' || row.housePlaud===true)
    .map(row=>({id:row.id,title:String(row.title || 'PLAUD 기록'),date:String(row.date || '')}))
    .sort((a,b)=>b.date.localeCompare(a.date));
}
async function myonHouseAnswer(question) {
  if(typeof question!=='string'||!question.trim()||question.length>2000)throw Error('질문을 2,000자 이내로 적어 주세요.');
  if(myonSensitiveText(question))throw Error('민감한 정보가 들어 있어요. 해당 내용을 빼고 다시 질문해 주세요.');
  const paths=['추억의 정원 · 연대기 액자, 그네와 미래의 책','기도의 다락방 · QT와 기도','서재 · 편지책과 살림','거실 · TV와 만남','사무실 · 업무노트와 회사 도구','침실 · 음악과 듣는 성경','현관 가방걸이 · 다음 할 일','가족 식탁 · 가족 편지'];
  const result=await myonAI('workflow',{request:'마이온 안내와 일상 질문에 한국어로 간결하게 답하세요. 저장이나 실행을 했다고 말하지 마세요. 집 공간은 다음과 같습니다. '+paths.join(', ')+'. 질문: '+question.trim(),candidates:[],today:koreaDay()},AbortSignal.timeout(35000));
  const answer=String(result?.answer||'').trim().slice(0,4000);
  if(!answer)throw Error('응답을 받지 못했어요. 다시 시도해 주세요.');
  return {answer,provider:({openai:'GPT',anthropic:'Claude',GPT:'GPT',Claude:'Claude'})[result.provider] || oniOptions().workflow};
}
function isMailboxCommand(words) {
 const text=String(words).normalize('NFKC').replace(/[\s?.!,~]+/gu,'');
 return /^(?:온이(?:야|님)?|그럼|이제|우리|지금)*(?:집안)?(?:우체통|우편함)(?:(?:으?로|에|을|를|좀|한번)*(?:가자|가줘|가요|갈래|보자|열어(?:줘|주세요)?|열자|보여(?:줘|주세요)|데려(?:다)?줘|이동(?:해줘|하자))?)?(?:우리|우리는)?$/u.test(text);
}
function myonHouseNativePortal(open, closeHub, frameNow) {
  let request=0,returnRoute='#today';
  const roomPaths={tools:'#work/'+encodeURIComponent('회사와 도구'),collab:'#collab',...{"room-0": "#path/seat", "room-1": "#path/walk", "room-2": "#bag", "room-3": "#table", "room-4": "#prayer", "room-5": "#study/%EC%B1%85%EC%9E%A5", "room-6": "#study/%EB%82%98%EC%9D%98%20%EC%82%B4%EB%A6%BC", "room-7": "#bed", "room-8": "#work/%ED%9A%8C%EC%82%AC%EC%99%80%20%EB%8F%84%EA%B5%AC", "room-9": "#work", "room-10": "#living/TV", "room-11": "#living/%EC%82%AC%EB%9E%8C%EA%B3%BC%20%EB%A7%8C%EB%82%A8", "room-12": "#door", "room-13": "#home", "room-14": "#gate"}};
  async function show(place) {
    if(!myonState.owner||myonState.owner!==window.myonVerifiedOwner)return;
    if(!document.getElementById('myon-house-stage')?.querySelector('iframe')||!document.documentElement.classList.contains('myon-at-home')){
      const hash=location.hash;
      returnRoute=hash==='#my-house'?(history.state?.myonHubReturn||'#today'):hash==='#worktools'?'#today':(hash||'#today');
    }
    const ticket=++request;
    open('house',true);
    const frame=frameNow();if(!frame)return;
    const state={...history.state,myonHubReturn:returnRoute,myonHousePlace:place};
    history.replaceState(state,'',location.href);
    for(let i=0;i<100;i++){
      if(request!==ticket||!document.documentElement.classList.contains('myon-at-home'))return;
      const w=frame.contentWindow;
      if(w?.document.body?.dataset.scene&&typeof w.myonHouseCallOni==='function'){
        if(place==='mailbox'){
          if(typeof w.myonOpenMailbox==='function'){w.myonOpenMailbox();return;}
        } else if(roomPaths[place]){if(w.location.hash!==roomPaths[place])w.location.hash=roomPaths[place];return;}
        if(place==='mailbox'){await new Promise(r=>setTimeout(r,60));continue;}
        const pane=w.document.getElementById('oniDialog');
        const initialPath=w.location.hash;
        w.myonHouseCallOni(place==='memo'?'memo':'ask');
        if(!pane?.open)return;
        pane.addEventListener('close',()=>setTimeout(()=>{
          if(request!==ticket||!document.documentElement.classList.contains('myon-at-home')||pane.open||w.document.querySelector('dialog[open]')||initialPath!==w.location.hash)return;
          closeHub();
        },0),{once:true});
        return;
      }
      await new Promise(r=>setTimeout(r,60));
    }
    if(request===ticket)toast('집을 준비하고 있어요. 잠시 뒤 다시 열어 주세요.');
  }
  window.addEventListener('myon-house-native-destination',e=>{if(Object.hasOwn(roomPaths,e.detail)||['ask','memo','mailbox'].includes(e.detail))void show(e.detail)});
  window.addEventListener('myon-leaving-account',()=>{request++});
  return show;
}

function installOniRoomLinks() {
  const view = document.getElementById('view');
  if (!view) return;
  function syncLinks() {
    const dialogue = view.querySelector('.oni-page .oni-dialogue');
    if (!dialogue) return;
    const existing = dialogue.querySelector('.myon-room-links');
    if (!myonState.owner || myonState.owner !== window.myonVerifiedOwner) {
      existing?.remove();
      return;
    }
    if (existing) return;
    const shortcuts = document.createElement('div');
    shortcuts.className = 'myon-room-links';
    const link = document.createElement('a');
    link.className = 'myon-test-room-link';
    link.textContent = '테스트방 열기';
    link.href = 'https://docs.google.com/document/d/1fR--WKRIssomM2quzv2hKa4Iwse-XrZNRrGR2pWzkEQ/edit';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const room = document.createElement('button');
    room.type = 'button';
    room.className = 'myon-test-room-link';
    room.textContent = '협업방 열기';
    room.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('myon-house-native-destination', { detail:'collab' }));
    });
    shortcuts.append(room,link);
    const composer = dialogue.querySelector('.oni-composer');
    if (composer) composer.after(shortcuts);
    else dialogue.prepend(shortcuts);
  }
  const observer = new MutationObserver(syncLinks);
  observer.observe(view, {childList:true,subtree:true});
  window.addEventListener('myon-leaving-account', () => {
    observer.disconnect();
    view.querySelector('.myon-room-links')?.remove();
  }, {once:true});
  syncLinks();
}


const myonHousePage = '/myon-house/home-112113902255f995.html';
function installMainOni(fab) {
  if (document.getElementById('oniDock')) return;
  const shell = document.getElementById('shell');
  const dock = document.createElement('section');
  dock.id = 'oniDock';
  dock.setAttribute('aria-label','온이와 대화');
  dock.innerHTML = '<p class="answer" role="status" hidden></p><button type="button" class="chip" hidden></button><form aria-label="온이에게 말하기"><button type="button" class="plus" aria-label="업무 공간 선택" aria-expanded="false" aria-controls="oniCenters">+</button><input aria-label="온이에게 할 말" placeholder="온이에게 말하기…" maxlength="2000" enterkeyhint="send" autocomplete="off"><button type="submit" class="send" aria-label="보내기" disabled>↑</button></form><div class="centers" id="oniCenters" aria-label="업무 공간" hidden></div>';
  const pen = document.createElement('button');
  pen.type = 'button';
  pen.id = 'oniFab';
  pen.title = '온이에게 말하기';
  pen.setAttribute('aria-label',pen.title);
  const icon = new Image();
  icon.alt = '온이';
  icon.src = '/myon-house/oni-leaf-14206659272be648.webp';
  pen.append(icon);
  const find = q => dock.querySelector(q);
  const box = find('input'), form = find('form'), panel = find('.centers'), plus = find('.plus');
  const send = find('.send'), context = find('.chip'), answer = find('.answer');
  dock.insertBefore(pen, context);
  shell.append(dock);
  const style = document.createElement('style');
  style.textContent = "#oniDock{position:fixed;top:0;left:0;z-index:81;isolation:isolate;width:min(292px,calc(100vw - 28px));box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:4px;transform:translate3d(var(--dock-x,12px),var(--dock-y,60vh),0);transition:transform .64s cubic-bezier(.24,.74,.2,1);font:15px/1.35 Pretendard,\"Noto Sans KR\",system-ui,sans-serif;color:#263b32;pointer-events:none}\n#oniDock>*{pointer-events:auto}#oniDock[hidden],#oniDock [hidden]{display:none!important}#oniDock button,#oniDock input,#oniDock a{box-sizing:border-box;font:inherit;letter-spacing:0}\n#oniDock button,#oniDock a{cursor:pointer}#oniDock button:focus-visible,#oniDock a:focus-visible{outline:2px solid #407454;outline-offset:2px}\n#oniDock #oniFab{position:relative;inset:auto;display:block;margin:0;padding:0;border:0;background:none;box-shadow:none;width:75px;height:98px;animation:oniHover 3.3s ease-in-out infinite}\n#oniDock #oniFab img{display:block;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 4px 3px #2539273d)}\n#oniDock:focus-within #oniFab{animation-play-state:paused}\n@keyframes oniHover{50%{transform:translateY(-3px) rotate(-2deg)}}\n#oniDock form{display:flex;align-items:center;gap:4px;background:white;border:1px solid #d7dcd4;border-radius:25px;padding:4px 5px;box-shadow:0 5px 18px #2035262e;width:100%;box-sizing:border-box;min-height:45px;margin:0}\n#oniDock form:focus-within{border-color:#75967e}#oniDock form input{border:0;box-shadow:none;outline:none;flex:1 1 0%;width:0;min-width:0;height:36px;padding:0 2px;background:transparent;color:#1c3026;font-size:16px}\n#oniDock form button{display:grid;place-items:center;flex:0 0 36px;height:36px;border:0;padding:0;border-radius:50%;background:#eff1ec;color:#405346;font-size:21px}\n#oniDock form .send{background:#243f32;color:white}#oniDock form .send:disabled{opacity:.57;cursor:default}\n#oniDock .chip,#oniDock .answer{border:1px solid #cfdbce;background:#fffffa;box-shadow:0 3px 12px #23382422;color:#234332;border-radius:14px;padding:6px 11px;margin:0;max-width:100%;font-size:13px}\n#oniDock .answer{position:absolute;bottom:calc(100% + 4px);left:50%;transform:translateX(-50%);width:max-content;max-width:100%;line-height:1.45;max-height:130px;overflow:auto}\n#oniDock .answer button{display:block;text-align:left;min-height:30px;background:transparent;border:0;color:#285f40;text-decoration:underline}\n#oniDock .centers{position:absolute;left:0;bottom:calc(100% + 6px);width:100%;border:1px solid #d6ddd3;border-radius:18px;background:#fffefb;box-shadow:0 9px 26px #19301f33;overflow:auto;overscroll-behavior:contain;max-height:var(--panel-h,280px);padding:6px;box-sizing:border-box}\n#oniDock .row{display:flex;align-items:center;border-radius:9px}#oniDock .row:hover,#oniDock .row:focus-within{background:#edf3ea}#oniDock .row button,#oniDock .row a{border:0;text-decoration:none;color:#263e30;background:none;margin:0}\n#oniDock .row button{flex:1;min-height:42px;text-align:left;padding:6px 10px;font-size:15px}#oniDock .row a{display:grid;place-items:center;width:44px;min-height:42px;font-size:20px}\n#oniDock.closed{width:62px}#oniDock.offmotion{transition:none}\n@media(prefers-reduced-motion:reduce){#oniDock,#oniDock #oniFab{animation:none;transition:none}}\n\n#oniDock .talk-trigger{position:absolute;top:56px;left:calc(50% + 47px);min-width:52px;min-height:40px;border:1px solid #b6c7bc;background:#fffffa;color:#244831;font:700 14px/1 system-ui;border-radius:20px;padding:0 12px;box-shadow:0 2px 9px #18362724}\n#oniDock:has(form[hidden]) .talk-trigger{position:static;min-height:32px}\nbody[data-scene=\"gate\"] #oniDock{visibility:hidden}\n#staffTalk{padding:0;border:1px solid #c7d1c8;border-radius:18px;width:min(560px,calc(100vw - 20px));max-width:100%;background:#fff;color:#263e30;box-sizing:border-box;overflow:hidden}\n#staffTalk::backdrop{background:#10261c70}\n#staffTalk .talk-head{height:52px;display:flex;align-items:center;gap:10px;padding:0 12px}\n#staffTalk .talk-head strong{margin-right:auto}#staffTalk a,#staffTalk button{font:600 14px/1.2 system-ui;color:#29523b}#staffTalk button{min-height:38px;padding:6px 10px;border:0;border-radius:12px;background:#edf2eb}\n#staffTalk iframe{display:block;width:100%;height:min(70dvh,660px);border:none}\n\nhtml:has(#oniDock) .sticky-launch,html.myon-at-home #oniDock,#shell[hidden] #oniDock,#shell[inert] #oniDock{display:none!important}\n#shell #oniDock{left:auto;right:max(16px,env(safe-area-inset-right));top:auto;bottom:max(18px,env(safe-area-inset-bottom));transform:none;width:min(292px,calc(100% - 32px));max-width:none}\n#oniDock .answer{pointer-events:auto;max-height:min(220px,32dvh)}\n#oniDock .centers{max-height:min(278px,47dvh)}\n#oniDock .row{margin:0;padding:0}\n@media(max-width:1023px){#shell #oniDock{bottom:calc(76px + env(safe-area-inset-bottom,0px));right:10px;width:min(270px,calc(100vw - 24px))}#oniDock #oniFab{height:72px;width:57px}#oniDock .talk-trigger{top:26px}}\n@media print{#oniDock,#staffTalk{display:none!important}}\n";
  style.textContent += "#oniDock[data-desk] .od-sheet form input,#oniDock[data-desk] .od-sheet form .send{min-height:44px!important}#oniDock[data-desk] .od-sheet form .send{min-width:44px!important}#oniDock[data-desk] .od-sheet .answer.oni-free-reply{background:#e8f1eb;color:#1c352a;max-width:84%!important;word-break:keep-all;overflow-wrap:anywhere}#oniDock[data-desk] .od-sheet .od-me:not([hidden]){background:#265440;color:#fffdf8;border-radius:16px 16px 5px 16px;padding:10px 12px;max-width:84%;box-sizing:border-box;margin:8px 0 4px auto;word-break:keep-all;overflow-wrap:anywhere}";
  document.head.append(style);
  const centers = [
 ['설계사허브','wd-insurance-hub-test.html','고객수첩과 컨설팅 전후 제안서는 설계사허브에서 열 수 있어요.'],
 ['업무센터','wd-work-center.html','직원이 제출한 업무보고는 업무센터에서 확인할 수 있어요.'],
 ['WAVE ONE 본진','','다른 업무 공간으로 이동하거나 기존 WD TALK를 보려면 본진을 열어주세요.'],
 ['강의센터','lecture_center.html','강의 일정과 과정별 준비 자료는 강의센터에서 확인할 수 있어요.'],
 ['퍼스널 브랜딩센터','consulting_center_app.html','브랜딩 상담, 콘텐츠 제작과 납품 진행은 퍼스널 브랜딩센터에서 확인할 수 있어요.']
 ];
  const admin = 'https://admin.wdwave.kr/';
  let selected = null, composing = false, generation = 0;
  const owner = () => window.myonVerifiedOwner && myonState.owner === window.myonVerifiedOwner && !shell.hidden;
  const inMain = () => owner() && !shell.inert && !document.documentElement.classList.contains('myon-at-home');
  function status(words, actions = []) {
    answer.classList.remove('oni-free-reply');
    const last=form.parentElement?.querySelector('.od-me');if(last)last.hidden=true;
    answer.replaceChildren(document.createTextNode(words));
    for (const [label,run] of actions) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = label; b.onclick = run; answer.append(b);
    }
    answer.hidden = !words;
  }
  function menu(open) {
    panel.hidden = !open; plus.setAttribute('aria-expanded',String(open));
    if (open) { status(''); panel.querySelector('button').focus({preventScroll:true}); }
  }
  function choose(center) {
    selected = center;
    context.hidden = !center;
    context.textContent = center ? center[0]+' ×' : '';
    menu(false); box.focus({preventScroll:true});
  }
  for (const center of centers) {
    const row = document.createElement('div'), button = document.createElement('button'), link = document.createElement('a');
    row.className='row'; button.type='button'; button.textContent=center[0]; button.onclick=()=>choose(center);
    link.href=admin+center[1]; link.target='_blank'; link.rel='noopener noreferrer'; link.textContent='↗';
    link.setAttribute('aria-label',center[0]+' 바로 열기'); row.append(button,link); panel.append(row);
  }
  pen.onclick = () => { if (inMain()) { menu(false); box.focus({preventScroll:true}); } };
  fab.onclick = e => { e.preventDefault(); e.stopPropagation(); pen.click(); };
  plus.onclick = () => menu(panel.hidden); context.onclick=()=>choose(null);
  document.addEventListener('pointerdown',e => { if (!dock.contains(e.target)) menu(false); });
  dock.addEventListener('keydown',e => {
    if (e.key==='Escape') { menu(false); status(''); pen.focus({preventScroll:true}); }
  });
  box.oninput=()=>{send.disabled=!box.value.trim(); menu(false);};
  box.addEventListener('compositionstart',()=>{composing=true;});
  box.addEventListener('compositionend',()=>{composing=false;send.disabled=!box.value.trim();});
  box.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.isComposing||composing||e.keyCode===229))e.preventDefault();});
  function go(href) { if(inMain() && typeof href==='string' && href.startsWith('#')) location.hash=href; }
  const freeChatWait='잠시 연결을 확인하고 있어요. 조금 뒤에 다시 불러 주세요.';
  const freeChatLogin='온이와 이어서 이야기하려면 다시 로그인해 주세요.';
  let freeChatBusy=false;
  function freeChatStatus(message,words,actions=[]){
    status(message,actions);
    const last=form.parentElement?.querySelector('.od-me');
    if(last){last.textContent=words;last.hidden=false;}
    answer.classList.add('oni-free-reply');
  }
  async function askFreeChat(words){
    if(typeof words!=='string'||!words.trim()||words.length>2000||myonSensitiveText(words))return '민감한 정보는 빼고 다시 말씀해 주세요.';
    if(freeChatBusy)return freeChatWait;
    let token='';try{token=JSON.parse(sessionStorage.getItem('myon125.session')||'null')?.access_token||'';}catch{}
    if(!token)return freeChatLogin;
    freeChatBusy=true;
    try{
      const res=await fetch('https://rwzktbohidfjhmykqjjq.supabase.co/functions/v1/myon-ai-chat',{method:'POST',headers:{Authorization:'Bearer '+token,apikey:'sb_publishable_ahMFRBwmwVpKV6QqivsU7A_tu-Kw9bC','Content-Type':'application/json'},body:JSON.stringify({message:words}),signal:AbortSignal.timeout(60000)});
      if(res.status===401)return freeChatLogin;
      if(!res.ok)return freeChatWait;
      const body=await res.json();return typeof body.reply==='string'&&body.reply.trim()?body.reply.trim().slice(0,4000):freeChatWait;
    }catch{return freeChatWait;}
    finally{freeChatBusy=false;}
  }
  form.onsubmit = async e => {
    e.preventDefault();
    const words = box.value.trim();
    if (!inMain() || !words || composing) return;
    const ticket=++generation, currentOwner=myonState.owner;
    const active=()=>ticket===generation && inMain() && myonState.owner===currentOwner;
    menu(false); box.value=''; send.disabled=true;
    const q=words.replace(/^온이(?:야|님)?[ ,!]*(?=\S)/u,'').trim();
    const compact=q.replace(/\s+/g,'').toLowerCase();
    try {
      if(isMailboxCommand(words)){status('');window.dispatchEvent(new CustomEvent('myon-house-native-destination',{detail:'mailbox'}));return;}
      const lookup = oniLookupIntent(q);
      if (lookup) {
        status('원본을 찾고 있어요.');
        const result=await oniOriginals(lookup,words);
        if (active()) status(result.items.length?'어느 기록을 열까요?':result.partial?'일부 기록을 조회하지 못했어요.':'이 말로 찾은 기록이 없어요.',
          result.items.slice(0,5).map(item=>[item.title,()=>go(item.href)]));
        return;
      }
      const matched = centers.find(c=>compact.includes(c[0].replace(/\s+/g,'').toLowerCase()) || (c[0]==='WAVE ONE 본진'&&compact.includes('본진')));
      if (matched || selected) {
        const c=matched||selected; status(c[2],[[c[0]+' 열기 ↗',()=>window.open(admin+c[1],'_blank','noopener,noreferrer')]]); return;
      }
      const nav = /가자|가요|가줘|가고싶|데려|이동|열어|보여줘/.test(compact) && !/가지마|하지마|말고|안가|어떻게/.test(compact);
      if(nav && /마이온메인|나의오늘|메인화면/.test(compact)) {
        if(location.hash==='#today') status('지금 나의 오늘에 함께 있어요.'); else {status('');go('#today');}
        return;
      }
      const dest = nav && oniRoomDestination(q);
      if(dest) {status('');go(dest.href);return;}
      const room = nav && [["room-0",/그네|찻자리|차마시/],["room-1",/정원|산책길/],["room-2",/가방|가방걸이/],["room-3",/식탁|부엌|주방/],["room-4",/다락방|예배실|기도실|큐티|묵상/],["room-5",/서재|편지책|책장/],["room-6",/가계부|살림장|나의살림/],["room-7",/침실|안방|잠자리/],["room-8",/사무실책상|회사와도구|업무도구|업무모니터/],["room-9",/사무실|업무노트|업무일지/],["room-10",/거실|소파/],["room-11",/만남수첩|사람과만남/],["room-12",/현관/],["room-13",/집안|방배치/],["room-14",/대문/]].find(([,pattern])=>pattern.test(compact));
      if(room) {status('');window.dispatchEvent(new CustomEvent('myon-house-native-destination',{detail:room[0]}));return;}
      if(/안녕|고마|여기있|^온이야?$|어디야|여긴어디|지금어디/.test(compact) || !q) {
        status((document.getElementById('where')?.textContent.trim()||'마이온')+'에 함께 있어요.');return;
      }
      const options=[['온이의 방 열기',()=>go('#oni')]];
      if(oniOptions().ai) options.unshift(['이 질문만 AI에 묻기',async()=>{
        if(!active())return;status('답을 기다리고 있어요.');
        try {const result=await myonHouseAnswer(words);if(active())status(result.answer);}
        catch {if(active())status('지금 답을 받지 못했어요. 다시 말씀해 주세요.');}
      }]);
      if(oniOptions().ai){
        freeChatStatus('온이가 생각을 정리하고 있어요…',words);
        const result=await askFreeChat(words);
        if(active())freeChatStatus(result,words,options);
        return;
      }
      status('“지난번 교안 찾아줘”처럼 기록을 찾거나, “그네로 가자”처럼 가고 싶은 곳을 말씀해 주세요.',options);
    } catch {if(active()) status('지금 열지 못했어요. 한 번 더 말씀해 주세요.');}
  };
  (() => {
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
  const relayOrigin = location.origin;
  const dialog = document.createElement('dialog');
  dialog.id = 'staffTalk';
  dialog.setAttribute('aria-labelledby','staffTalkTitle');
  dialog.innerHTML = '<div class="talk-head"><strong id="staffTalkTitle">직원 TALK</strong><a target="_blank" rel="noopener noreferrer">본진에서 열기 ↗</a><button type="button" aria-label="직원 TALK 닫기">닫기</button></div>';
  dialog.querySelector('a').href = target;
  document.body.append(dialog);
  let frame;
  let connected = false;
  function openStaff(mode) {
    if (dialog.open) return;
    if (!frame) {
      frame = document.createElement('iframe');
      frame.title = 'WAVE ONE 직원 TALK';
      frame.referrerPolicy = 'no-referrer';
      frame.title = mode==='report'?'수진 퇴근보고와 직원 TALK':'WAVE ONE 직원 TALK';
      frame.src = myonHousePage + (mode==='report'?'?surface=report':'?surface=talk');
      dialog.append(frame);
    }
    dialog.showModal();
    if(mode==='report')requestAnimationFrame(()=>{
      const expand=dialog.querySelector('[aria-label="대화창 크게 보기"]');
      if(dialog.open && expand)expand.click();
    });
  }
  let nextStaffMode='talk';
  trigger.onclick=()=>{
    const mode=nextStaffMode;nextStaffMode='talk';openStaff(mode);
  };
  // Keep only the unread signal on Myon. Staff identity, report content and the read cursor stay in the Work Center.
  const noticeButton=document.createElement('button');
  noticeButton.type='button';
  noticeButton.className='oni-report-notice';
  noticeButton.textContent='수진이 퇴근보고 읽기';
  noticeButton.setAttribute('aria-haspopup','dialog');
  noticeButton.setAttribute('aria-controls','staffTalk');
  noticeButton.hidden=true;
  dock.prepend(noticeButton);
  style.textContent+='\n#oniDock .oni-report-notice{order:-2;align-self:center;min-height:44px;max-width:100%;border:1px solid #cad7c9;border-radius:22px;box-sizing:border-box;height:44px;white-space:nowrap;padding:6px 14px;color:#234633;background:#fffdf5;box-shadow:0 3px 10px #2346331a;font-size:14px;font-weight:650}#oniDock:not(:has(form[hidden])):has(.oni-report-notice:not([hidden])) .talk-trigger{margin-top:48px}#oniDock .oni-report-notice::before{content:"";display:inline-block;width:7px;height:7px;margin-right:7px;border-radius:50%;background:#aa491f;vertical-align:middle}';
  let monitor=null, monitorOwner='',interval,deadline;
  function eligible(){return dock.isConnected && inMain() && !document.hidden && !dialog.open && (!location.hash || location.hash.split('/')[0]==='#today');}
  function hideNotice(){noticeButton.hidden=true;}
  function stopMonitor(){
    clearInterval(interval); clearTimeout(deadline);
    monitor?.remove();monitor=null;monitorOwner='';hideNotice();
  }
  function poll(){
    if(!eligible()||monitorOwner!==window.myonVerifiedOwner){syncMonitor();return;}
    clearTimeout(deadline);deadline=setTimeout(hideNotice,15000);
    monitor?.contentWindow?.postMessage('myon-mailbox-signal',relayOrigin);
  }
  function syncMonitor(){
    if(!eligible()){stopMonitor();return;}
    if(monitor && monitorOwner===window.myonVerifiedOwner)return;
    stopMonitor();monitorOwner=window.myonVerifiedOwner;
    const relay=document.createElement('iframe');monitor=relay;
    relay.hidden=true;relay.title='퇴근보고 도착 확인';relay.referrerPolicy='no-referrer';
    relay.onload=()=>{if(monitor===relay)poll();};
    relay.src=myonHousePage+'?surface=report-signal';
    document.body.append(relay);interval=setInterval(poll,60000);
  }
  window.addEventListener('message',event=>{
    if(!monitor || event.source!==monitor.contentWindow || event.origin!==relayOrigin || !eligible() || monitorOwner!==window.myonVerifiedOwner)return;
    if(event.data?.type==='wd-mailbox-signal'){
      clearTimeout(deadline);noticeButton.hidden=event.data.flag!=='up';
    }
  });
  noticeButton.onclick=()=>{
    if(!noticeButton.hidden && eligible() && monitorOwner===window.myonVerifiedOwner){
      nextStaffMode='report';trigger.click();stopMonitor();
    }
  };
  new MutationObserver(syncMonitor).observe(shell,{attributes:true,attributeFilter:['inert','hidden']});
  new MutationObserver(syncMonitor).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  new MutationObserver(syncMonitor).observe(dialog,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',syncMonitor);
  window.addEventListener('hashchange',syncMonitor);
  window.addEventListener('pageshow',syncMonitor);
  window.addEventListener('myon-leaving-account',stopMonitor);
  window.addEventListener('pagehide',stopMonitor);
  syncMonitor();

  function close() {
    if (connected && frame?.contentWindow) {
      frame.contentWindow.postMessage('myon-close-talk', relayOrigin);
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
    if (!frame || event.origin !== relayOrigin || event.source !== frame.contentWindow) return;
    if (event.data === 'wd-talk-ready') connected = true;
    if (event.data === 'wd-talk-closed' && dialog.open) dialog.close();
  });
})();

  const talk = document.getElementById('staffTalk');
  const sync=()=>{if (!inMain()) { ++generation;status('');menu(false);if(talk.open)talk.close(); }};
  new MutationObserver(sync).observe(shell,{attributes:true,attributeFilter:['hidden','inert']});
  window.addEventListener('myon-leaving-account',()=>{++generation;box.value='';send.disabled=true;selected=null;context.hidden=true;sync();});
}

function installHouseEntrance() {
  const style = document.createElement('style');
  style.textContent = `
    html.myon-at-home, html.myon-at-home body{overflow:hidden!important}
    html.myon-at-home #shell{visibility:hidden;pointer-events:none}
    #myon-house-stage[hidden]{display:none!important}
    #myon-house-stage{position:fixed;top:0;right:0;bottom:0;left:0;inset:0;z-index:1000;width:100%;height:100%;height:100dvh;margin:0;padding:0;overflow:hidden;background:#f7f5e9}
    #shell .workspace .sticky-launch{--oni-art:url('/myon-house/oni-original-ee669f640bb4a206.webp');position:fixed;inset:auto max(18px,env(safe-area-inset-right)) max(18px,env(safe-area-inset-bottom)) auto;z-index:12;width:76px;height:auto;min-height:64px;padding:0;display:grid;justify-items:center;align-content:end;gap:0;background:transparent;border:0;border-radius:20px;box-shadow:none;color:#314635;font:700 13px/1.1 system-ui,sans-serif}
    #shell .workspace .sticky-launch::before,#shell .workspace .sticky-launch::after{content:none}
    #shell .workspace .sticky-launch .oni-avatar-art{display:block;position:relative;width:68px;height:68px;background-image:var(--oni-art);background-size:300% auto;background-position:0 47%;mix-blend-mode:multiply}
    #shell .workspace .sticky-launch .oni-name{border-radius:9px;color:#354c36;background:#faf6e9;padding:1px 7px 2px;margin-top:-9px;position:relative}
    #shell .workspace .sticky-launch:focus-visible{outline:3px solid #b59452;outline-offset:3px}
    @media(max-width:1023px){#shell .workspace .sticky-launch{right:12px;bottom:calc(82px + env(safe-area-inset-bottom,0px));width:66px}#shell .workspace .sticky-launch .oni-avatar-art{width:60px;height:60px}}
    .myon-room-links{display:flex;flex-wrap:wrap;gap:8px;justify-self:start}
    .myon-test-room-link{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 14px;border-radius:10px;background:#285343;color:#fff;text-decoration:none;font-weight:700;justify-self:start}
    button.myon-test-room-link{color:#285343;background:#f4f3e8;border:1px solid #d0d9cd;cursor:pointer}
    .myon-test-room-link:focus-visible{outline:2px solid #6b5426;outline-offset:3px}
    @media print{#myon-house-stage,#shell .workspace .sticky-launch,.myon-room-links{display:none!important}}
    /* Native art is 1536 × 1024. These lids cover only the two eyes in the idle frame. */
.myon-original-oni,.oni-avatar-art{position:relative}
.myon-original-oni::before,.myon-original-oni::after,.oni-avatar-art::before,.oni-avatar-art::after{
  content:"";position:absolute;top:55.5%;width:8.6%;height:10.8%;border-radius:50%;
  background:linear-gradient(to bottom,#475534 0%,#465232 47%,#d6ca91 48%,#e5d8a8 54%,#424e2f 55%,#404c2e 100%);
  pointer-events:none;opacity:0;transform:translate(-50%,-50%) scaleY(.9);animation:myon-original-eye-blink 4.7s infinite;
}
.myon-original-oni::before,.oni-avatar-art::before{left:42%}
.myon-original-oni::after,.oni-avatar-art::after{left:59%}
@keyframes myon-original-eye-blink{0%,92%,98%,100%{opacity:0}94%,96%{opacity:1}}
.oni-page:is([data-oni-state="listening"],[data-oni-state="preparing"],[data-oni-state="searching"],[data-oni-state="answering"],[data-oni-state="saved"]) .oni-avatar-art::before,
.oni-page:is([data-oni-state="listening"],[data-oni-state="preparing"],[data-oni-state="searching"],[data-oni-state="answering"],[data-oni-state="saved"]) .oni-avatar-art::after{animation:none;opacity:0}
@media(prefers-reduced-motion:reduce){.myon-original-oni::before,.myon-original-oni::after,.oni-avatar-art::before,.oni-avatar-art::after{animation:none}}
`;
  document.head.append(style);
  installOniRoomLinks();
  const fab = document.querySelector('.sticky-launch');
  installMainOni(fab);
}

function makeHouseTableAdapter() {
  const types=['table-food','table-meal'];
  const pattern=/^house-(table-food|table-meal):([A-Za-z0-9_-]{1,100})$/;
  const text=(value,max)=>{
    if(typeof value!=='string'||value.length>max)throw Error('입력한 내용을 확인해 주세요.');
    return value.trim();
  };
  function project(record){
    const match=record.id?.match(pattern);
    if(!match)return null;
    let row;
    try{row=JSON.parse(record.value)}catch{return null}
    if(!row||typeof row.title!=='string'||!exactCreativeDate(row.date))return null;
    return {...row,id:match[2],type:match[1],updated:record.updated||''};
  }
  function list(){
    return (readForWrite().preferences||[]).filter(row=>pattern.test(row.id)).map(project).filter(Boolean);
  }
  function save(row,expected){
    if(!types.includes(row?.type)||!(/^[A-Za-z0-9_-]{1,100}$/).test(row.id)||!exactCreativeDate(row.date))
      throw Error('식탁 기록을 다시 열어 주세요.');
    const id='house-'+row.type+':'+row.id;
    const state=readForWrite(), prefs=state.preferences||[];
    const old=prefs.find(record=>record.id===id);
    if(old&&!project(old))throw Error('기존 식탁 기록을 읽지 못했어요.');
    if((old?.updated||'')!==(expected||''))throw Error('다른 화면에서 바뀐 기록이에요. 다시 열어 주세요.');
    const value={date:row.date,title:text(row.title,120),memo:text(row.memo,800)};
    if(!value.title)throw Error('이름을 적어 주세요.');
    if(row.type==='table-food'){
      const picture=text(row.picture,135000);
      if(picture&&!/^data:image\/(?:webp|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(picture))throw Error('음식 사진을 다시 골라 주세요.');
      Object.assign(value,{menu:text(row.menu,160),area:text(row.area,160),picture});
    }else{
      if(!['집밥 수첩','배달·외식'].includes(row.kind))throw Error('식사 구분을 확인해 주세요.');
      const foodId=text(row.foodId,100);
      if(foodId&&!prefs.some(record=>record.id==='house-table-food:'+foodId))throw Error('연결할 음식 기록을 다시 선택해 주세요.');
      Object.assign(value,{kind:row.kind,foodId});
    }
    const pref={id,value:JSON.stringify(value),updated:new Date().toISOString()};
    writeStore({...state,preferences:[...prefs.filter(record=>record.id!==id),pref]});
    return project(pref);
  }
  return {types,list,save,native:()=>''};
}

function installMyonVeranda(frame, check) {
  const doc = frame.contentDocument;
  const controls = doc?.getElementById('controls');
  if (!controls) return () => {};

  const terrace = doc.createElement('dialog');
  terrace.id = 'myon-rear-terrace';
  terrace.setAttribute('aria-labelledby', 'myon-terrace-title');
  terrace.innerHTML = `
    <div class="terrace-header">
      <div><p>나의 집 · 서재 뒤</p><h1 id="myon-terrace-title">나만의 뒷테라스</h1></div>
      <form method="dialog"><button class="soft" type="submit">서재로 돌아가기</button></form>
    </div>
    <section class="terrace-card" aria-label="뒷테라스 풍경">
      <div class="terrace-stage">
        <div id="myon-terrace-outlook" aria-hidden="true">
          <img src="/myon-house/rear-terrace-039a65fe1b2c7c2f.webp" width="1774" height="887" alt="그네와 찻잔이 놓인 뒷테라스에서 코틀랜드 쪽 풍경, 불 꺼진 민아의 방과 마을 시계탑이 보입니다.">
        </div>
        <span class="terrace-curtain" aria-hidden="true"></span>
        <span class="terrace-curtain" aria-hidden="true"></span>
      </div>
      <div class="terrace-actions">
        <button class="primary" type="button" data-curtain aria-expanded="false" aria-controls="myon-terrace-outlook">커튼 열기</button>
        <div data-clock-tools hidden>
          <button class="soft" type="button" data-clock-toggle aria-expanded="false" aria-controls="myon-terrace-clock">시계탑 보기</button>
          <span>서울 <time data-time="Asia/Seoul"></time> · 코틀랜드 <time data-time="America/New_York"></time></span>
        </div>
        <section id="myon-terrace-clock" hidden aria-label="서울과 코틀랜드의 오늘">
          <p><strong>서울</strong> <span data-date="Asia/Seoul"></span></p>
          <p><strong>코틀랜드 · 뉴욕주</strong> <span data-date="America/New_York"></span></p>
        </section>
      </div>
    </section>
    <nav class="terrace-records" aria-label="뒷테라스의 개인 기록">
      <button class="soft" type="button" data-record="memory">추억의 액자 · 내가 걸어온 길</button>
      <button class="soft" type="button" data-record="dream">내가 그리는 삶 · 미래의 책</button>
      <button class="soft" type="button" data-record="garden">기존 추억의 정원 열기</button>
    </nav>
    <p class="terrace-note" data-terrace-status role="status"></p>`;

  const style = doc.createElement('style');
  style.textContent = `
    #myon-rear-terrace{box-sizing:border-box;width:min(calc(100% - 24px),900px);max-height:calc(100dvh - 24px);padding:clamp(12px,3vw,24px);border:1px solid #c8b594;border-radius:20px;overflow:auto;background:#f7f5ed;color:#123c30}
    #myon-rear-terrace::backdrop{background:#132b2399}
    #myon-rear-terrace [hidden]{display:none!important}
    #myon-rear-terrace .terrace-header{display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:8px;margin-bottom:14px}
    #myon-rear-terrace .terrace-header p{margin:0 0 4px;color:#665f4f;font-size:.875rem}
    #myon-rear-terrace .terrace-header h1{margin:0;font-size:clamp(1.25rem,5vw,2rem)}
    #myon-rear-terrace .terrace-card{overflow:hidden;border:1px solid #c8b594;border-radius:14px;background:#fffdf8}
    #myon-rear-terrace .terrace-stage{position:relative;overflow:hidden;background:#49341c}
    #myon-rear-terrace img{display:block;width:100%;height:auto}
    #myon-rear-terrace .terrace-curtain{position:absolute;inset:0 auto 0 0;width:calc(50% + 1px);background:linear-gradient(180deg,#462a1466,#fff2bd26 57%,#2417075c),repeating-linear-gradient(90deg,#92714e 0,#c8aa7e 7%,#e2c9a0 12%,#ad875d 18%,#8f6d4c 21%);transition:transform .55s ease}
    #myon-rear-terrace .terrace-curtain:last-child{inset:0 0 0 auto}
    #myon-rear-terrace[data-curtain-open="true"] .terrace-curtain{transform:translateX(-105%)}
    #myon-rear-terrace[data-curtain-open="true"] .terrace-curtain:last-child{transform:translateX(105%)}
    #myon-rear-terrace .terrace-actions,#myon-rear-terrace [data-clock-tools]{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px}
    #myon-rear-terrace .terrace-actions{padding:10px}
    #myon-terrace-clock{flex-basis:100%;background:#f1eee2;padding:10px 12px;border-radius:8px}
    #myon-terrace-clock p{margin:4px 0}
    #myon-rear-terrace .terrace-records{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}
    #myon-rear-terrace .terrace-records button{text-align:left;white-space:normal}
    #myon-rear-terrace .terrace-note:empty{display:none}
    @media(max-width:620px){#myon-rear-terrace .terrace-records{grid-template-columns:1fr}}
    @media(prefers-reduced-motion:reduce){#myon-rear-terrace .terrace-curtain{transition:none}}
  `;
  doc.head.append(style);
  doc.body.append(terrace);

  const curtain = terrace.querySelector('[data-curtain]');
  const outlook = terrace.querySelector('#myon-terrace-outlook');
  const clockTools = terrace.querySelector('[data-clock-tools]');
  const clockToggle = terrace.querySelector('[data-clock-toggle]');
  const clockPanel = terrace.querySelector('#myon-terrace-clock');
  const status = terrace.querySelector('[data-terrace-status]');
  const clockFormats = Array.from(terrace.querySelectorAll('[data-time]'), time => {
    const timeZone = time.dataset.time;
    return {
      time,
      date: terrace.querySelector('[data-date="' + timeZone + '"]'),
      clock: new Intl.DateTimeFormat('en-GB', {timeZone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),
      calendar: new Intl.DateTimeFormat('ko-KR', {timeZone,month:'long',day:'numeric',weekday:'long'})
    };
  });
  let timer;
  function readClocks(now = new Date()) {
    for (const {time,date,clock,calendar} of clockFormats) {
      time.textContent = clock.format(now);
      date.textContent = calendar.format(now);
    }
  }
  function showClock(open) {
    clockPanel.hidden = !open;
    clockToggle.setAttribute('aria-expanded', String(open));
    clockToggle.textContent = open ? '시계탑 닫기' : '시계탑 보기';
  }
  function setCurtain(open) {
    terrace.dataset.curtainOpen = String(open);
    curtain.setAttribute('aria-expanded', String(open));
    curtain.textContent = open ? '커튼 닫기' : '커튼 열기';
    outlook.setAttribute('aria-hidden', String(!open));
    clockTools.hidden = !open;
    if (open) readClocks();
    else showClock(false);
  }
  curtain.onclick = () => setCurtain(terrace.dataset.curtainOpen !== 'true');
  clockToggle.onclick = () => showClock(clockPanel.hidden);
  terrace.addEventListener('close', () => clearInterval(timer));
  for (const button of terrace.querySelectorAll('[data-record]')) {
    button.onclick = () => {
      try {
        check();
        if (button.dataset.record === 'garden') {
          terrace.close();
          frame.contentWindow.location.hash = '#path/seat';
          return;
        }
        frame.myonHouse.native(button.dataset.record);
        if (terrace.isConnected && terrace.open) terrace.close();
      } catch {
        status.textContent = '기록 화면을 열지 못했어요. 마이온 연결 상태를 확인해 주세요.';
      }
    };
  }

  function showEntry() {
    if (doc.body.dataset.scene !== 'study' || doc.getElementById('myon-study-terrace')) return;
    const entry = doc.createElement('button');
    entry.id = 'myon-study-terrace';
    entry.type = 'button';
    entry.className = 'soft';
    entry.textContent = '테라스 문 열기';
    entry.onclick = () => {
      check();
      status.textContent = '';
      setCurtain(false);
      terrace.showModal();
      curtain.focus();
      clearInterval(timer);
      timer = setInterval(readClocks, 15000);
    };
    controls.append(entry);
  }
  const observer = new MutationObserver(showEntry);
  observer.observe(controls, {childList:true});
  observer.observe(doc.body, {attributes:true,attributeFilter:['data-scene']});
  showEntry();
  return () => {
    clearInterval(timer);
    observer.disconnect();
    doc.getElementById('myon-study-terrace')?.remove();
    terrace.remove();
    style.remove();
  };
}

function mountMyonHouse(host, dock, exitHub) {
  const frame = document.createElement('iframe');
  frame.title = '마이온의 집';
  frame.setAttribute('allow', 'microphone; autoplay');
  frame.style.cssText = 'display:block;width:100%;height:100%;min-height:0;max-width:none;border:0;border-radius:0;background:#f6f4e9';
  const owner = window.myonVerifiedOwner;
  if (!owner) throw Error('계정을 먼저 확인해 주세요.');
  const generation = myonState.generation;
  const adapters = [makeHouseLifeAdapter(), makeHouseWorkAdapter(), makeHouseTableAdapter()];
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
  let titles;
  let disposeVeranda = () => {};
  function updateHouseTitle(){
    if(!frame.isConnected||host.hidden||dock.hidden||!document.documentElement.classList.contains('myon-at-home'))return;
    const scene=frame.contentDocument?.body?.dataset.scene;
    const rooms={path:'추억의 정원',door:'현관문',home:'집 안',prayer:'기도의 다락방',study:'서재',bed:'침실',living:'거실',work:'사무실',collab:'협업방',bag:'현관 가방걸이',table:'가족 식탁'};
    document.title=(rooms[scene]||frame.myonHouse.plaque())+' · 마이온';
  }
  frame.addEventListener('load',()=>{
    titles?.disconnect();
    const body=frame.contentDocument?.body;
    if(!body)return;
    titles=new MutationObserver(updateHouseTitle);
    titles.observe(body,{attributes:true,attributeFilter:['data-scene']});updateHouseTitle();
    disposeVeranda();
    disposeVeranda=installMyonVeranda(frame,check);
  });
  frame.updateHouseTitle=updateHouseTitle;
  frame.disposeHouse = () => {titles?.disconnect();disposeVeranda();dispose()};
  frame.canLeaveHouse = () => {
    const decide = frame.contentWindow?.myonHouseMayLeave;
    return typeof decide !== 'function' || decide();
  };
  frame.myonHouse = Object.freeze({
    owner,
    gardenEntranceSettled(){ if(startInGarden) window.myonFinishGardenOpening?.(); },
    recipients: Object.freeze(Object.values(familyRooms)),
    get officeSites() { check(); return workspaceDestinations().map(([label, , url]) => [label, url]); },
    get officeDirectory(){check();return myonHouseOfficeDirectory()},
    get aiProvider(){check();return oniOptions().ai?oniOptions().workflow:''},
    async assist(request){check();const out=await myonHouseAnswer(request?.question);check();return out},
    plaud(){check();if(exitHub()!==false)myonHousePickRecording()},
    plaudRecords(){check();return myonHousePlaudRecords()},
    openPlaudRecord(id){
      check();
      if(typeof id!=='string'||!myonHousePlaudRecords().some(row=>row.id===id))throw Error('선택한 PLAUD 기록을 찾지 못했어요.');
      navigate(routeUrl('files',id));
    },
    openAccount(){check();if(exitHub()!==false)document.getElementById('desktop-account-label')?.click()},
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
  const startInGarden = window.myonArriveInGarden === true;
  const startInLivingRoom = window.myonArriveInLivingRoom === true;
  delete window.myonArriveInGarden;
  delete window.myonArriveInLivingRoom;
  const startRoute = startInGarden ? '#path/seat' : (startInLivingRoom ? '#living' : '');
  frame.src = myonHousePage + startRoute;
  dock.append(frame);
  return frame;
}
