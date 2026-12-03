// Enhance the existing composer. Authentication, room access and TALK stay in their original documents.
(() => {
  'use strict';
  if (window !== window.top) return;
  const styleText = "#oniDock[data-companion] {background:transparent!important;border:0!important;box-shadow:none!important}\n#oniDock[data-companion] #oniFab {touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}\n#oniDock[data-companion] #oniFab:active {cursor:grabbing}\n#oniDock[data-companion] #oniFab img {pointer-events:none;-webkit-user-drag:none}\n#oniDock[data-companion][data-placed] {left:var(--oni-left)!important;top:var(--oni-top)!important;right:auto!important;bottom:auto!important;transform:none!important;transition:none!important}\n#oniDock[data-companion] .centers,#oniDock[data-companion] .answer {max-height:min(415px,var(--oni-space,50dvh))!important;overflow:auto;overscroll-behavior:contain}\n#oniDock[data-companion][data-below] .centers,#oniDock[data-companion][data-below] .answer {top:calc(100% + 4px)!important;bottom:auto!important}\n#oniDock[data-companion] .centers {display:grid;gap:5px;background:#fffffaf5;box-shadow:0 6px 18px #23352f24;padding:6px!important}\n#oniDock[data-companion] [hidden] {display:none!important}\n#oniDock[data-companion] .centers .row {display:grid;grid-template-columns:minmax(0,1fr) 43px;gap:6px;background:transparent;padding:0;align-items:center}\n#oniDock[data-companion] .center-task {display:flex;flex-direction:column;background:#fffffc;border:1px solid #d3dfd3;border-radius:13px;overflow:hidden}\n#oniDock[data-companion] .center-task button {min-height:25px!important;line-height:1.25;text-align:left;padding:4px 10px!important;color:#234535;width:100%;background:transparent;border:0;font:600 15px/1.25 system-ui,sans-serif}\n#oniDock[data-companion] .center-task .oni-job {padding-top:0!important;color:#506858;font-size:13px;font-weight:400}\n#oniDock[data-companion] .centers .row a {border:1px solid #c6d6c7;border-radius:50%;width:42px;height:42px;background:#f1f5eb;color:#355c42;display:grid;place-items:center;text-decoration:none}\n#oniDock[data-companion] .centers .row:nth-child(1){order:2}#oniDock[data-companion] .centers .row:nth-child(2){order:1}#oniDock[data-companion] .centers .row:nth-child(n+3){order:3}\n#oniDock[data-companion] .oni-float {order:4;min-height:39px;border:0;border-radius:12px;background:#eaf1e7;color:#294c37;font:600 14px system-ui;cursor:pointer}\n@media(prefers-reduced-motion:no-preference){#oniDock[data-companion] .centers:not([hidden]) .row{animation:oniSpread .19s ease-out both}@keyframes oniSpread{from{opacity:.25;transform:translateY(8px)}to{opacity:1;transform:none}}}\nbody.oni-desktop {margin:0;background:#fffef8;color:#234535;font:15px/1.4 system-ui,sans-serif}\n.oni-desktop #oniDock[data-companion] {position:fixed!important;top:auto!important;bottom:8px!important;left:50%!important;right:auto!important;transform:translateX(-50%)!important;width:min(292px,calc(100% - 16px))!important;display:flex;align-items:center;flex-direction:column;gap:4px}\n.oni-desktop #oniFab {position:static;display:block;border:0;background:none;padding:0;width:62px;height:78px}\n.oni-desktop #oniFab img {height:100%;width:100%;object-fit:contain}\n.oni-desktop .talk-trigger {position:absolute;top:40px;left:calc(50% + 45px);height:33px;background:#fffffc;border:1px solid #c4d3c4;border-radius:22px;color:#244932}\n.oni-desktop form {display:flex;align-items:center;width:100%;gap:3px;border:1px solid #c8d6c6;border-radius:28px;padding:4px;background:white;box-sizing:border-box}\n.oni-desktop input {min-width:0;width:0;flex:1;height:36px;font:16px system-ui;border:0;background:white}\n.oni-desktop form button {border:0;background:#edf2e9;border-radius:50%;width:37px;height:37px;color:#34583e;font:20px system-ui}\n.oni-desktop form .send {background:#45684e;color:white}.oni-desktop .send:disabled{opacity:.5}\n.oni-desktop .chip,.oni-desktop .answer,.oni-desktop .centers {background:#fffef7;border:1px solid #cbd7c6;border-radius:13px;padding:7px 9px;color:#244932}\n.oni-desktop .answer,.oni-desktop .centers {position:absolute;left:0;right:0;bottom:calc(100% + 3px);margin:0;box-sizing:border-box}\n.oni-desktop .answer button,.oni-desktop .answer a {display:block;min-height:28px;border:0;background:transparent;color:#355e40;text-decoration:underline}\n";
  const houseSelector = 'iframe[title="마이온의 집"]';
  const attached = new WeakSet(), observed = new WeakSet(), frames = new WeakSet();
  let floating = null, placement = null;

  function styles(doc) {
    if (doc.getElementById('oni-companion-style')) return;
    const style = doc.createElement('style');
    style.id = 'oni-companion-style'; style.textContent = styleText;
    doc.head.append(style);
  }
  function closeDesktop() { if (floating) floating.restore(true); }
  function officeFrame() {
    return document.getElementById('myon-house-stage')?.querySelector(houseSelector);
  }
  async function saveJournal(owner, row, expected) {
    const check = () => {if (!owner || owner !== window.myonVerifiedOwner) throw Error('계정을 다시 확인해 주세요.');};
    check();
    if (!document.documentElement.classList.contains('myon-at-home') || !officeFrame()) {
      window.dispatchEvent(new CustomEvent('myon-house-native-destination',{detail:'room-9'}));
    }
    const frame = officeFrame(), bridge = frame?.myonHouse;
    if (!bridge || bridge.owner !== owner || !document.documentElement.classList.contains('myon-at-home')) throw Error('사무실을 열어 주세요.');
    await bridge.ready(); check();
    const saved = await bridge.save(row,expected);
    check();return saved;
  }

function openOniJournal(doc, check, save, navigate) {
  check();
  const existing = doc.getElementById('oni-journal');
  if (existing) { existing.querySelector('textarea').focus(); return; }
  const dialog = doc.createElement('dialog');
  dialog.id = 'oni-journal';
  dialog.setAttribute('aria-labelledby','oni-journal-heading');
  dialog.style.cssText = 'box-sizing:border-box;width:min(470px,calc(100% - 24px));max-height:86dvh;overflow:auto;padding:20px;border:1px solid #bdcdbf;border-radius:20px;color:#233e32;background:#fffef9';
  const element = (tag,label,parent=dialog) => {
    const node=doc.createElement(tag); node.textContent=label; parent.append(node); return node;
  };
  element('h2','오늘의 업무일지').id='oni-journal-heading';
  function field(label,rows) {
    const wrapper=element('label',label);
    const input=element('textarea','',wrapper); input.rows=rows; input.maxLength=3500;
    input.style.cssText='box-sizing:border-box;display:block;width:100%;padding:9px;margin:5px 0 12px;border:1px solid #bdcdbf;border-radius:9px;font:inherit';
    return input;
  }
  const notes=field('오늘 어떤 일을 하셨어요? 기억나는 대로 들려주세요.',4);
  const next=field('내일 이어갈 일이나 확인받을 일이 있나요? (선택)',2);
  const actions=element('div','');
  actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
  const feedback=element('p',''); feedback.setAttribute('role','status');
  function action(label,fn,parent=actions) {
    const b=element('button',label,parent); b.type='button';
    b.style.cssText='min-height:40px;border:1px solid #bbcdbf;border-radius:10px;padding:7px 12px;background:#edf4ec;color:#254738;font:inherit';
    b.onclick=async()=>{ try {check(); await fn();} catch {feedback.textContent='진행 상태를 확인하지 못했어요. 입력한 내용을 확인해 주세요.';} };
    return b;
  }
  const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date());
  const id='work-note:'+crypto.randomUUID();
  let saving=false, saved=null, promptBox=null;
  function ready() {
    if (notes.value.trim()) return true;
    feedback.textContent='오늘 하신 일을 한 줄만 말씀해 주세요.';notes.focus();return false;
  }
  action('노아에게 가져갈 문장',()=>{
    if(!ready()) return;
    if(!promptBox) {
      promptBox=field('노아에게 가져갈 문장 · 내용을 확인하고 복사하세요.',6);
      promptBox.maxLength=12000;
      action('문장 복사',async()=>{
        try {await doc.defaultView.navigator.clipboard.writeText(promptBox.value);feedback.textContent='노아에게 가져갈 문장을 복사했어요.';}
        catch {promptBox.focus();promptBox.select();feedback.textContent='문장을 선택했어요. 복사해서 가져가세요.';}
      },dialog);
    }
    promptBox.value='노아야, '+date+' 업무 메모를 바탕으로 대표 업무일지를 써줘. 오늘 끝낸 일, 진행 중인 일, 대표 확인이 필요한 일, 결과물 링크를 구분해 줘. 기록에 없는 사실이나 링크는 만들어 넣지 말고, 내일 첫 행동을 하나만 제안해 줘.\n\n오늘의 메모\n'+notes.value.trim()+(next.value.trim()?'\n\n이어갈 일과 확인사항\n'+next.value.trim():'');
    promptBox.focus();
  });
  const saveButton=action('업무일지에 저장',async()=>{
    if(saving||saved||!ready())return;
    saving=true;saveButton.disabled=true;notes.readOnly=next.readOnly=true;
    try {
      const text=notes.value.trim();
      saved=await save({type:'work',id,date,title:Array.from(text.split('\n')[0]).slice(0,50).join(''),source:'마이온',done:'',inProgress:text,next:next.value.trim()},'');
      check();
      feedback.textContent='업무노트의 업무일지에 저장했어요.';
      action('저장한 일지 열기',()=>{navigate(saved.id);dialog.close();});
    } finally {saving=false;if(!saved){saveButton.disabled=false;notes.readOnly=next.readOnly=false;}}
  });
  action('닫기',()=>{if(!saving)dialog.close();});
  dialog.addEventListener('cancel',event=>{if(saving)event.preventDefault();});
  const dismiss=()=>{dialog.close();dialog.remove();};
  window.addEventListener('myon-leaving-account',dismiss,{once:true});
  dialog.addEventListener('close',()=>{window.removeEventListener('myon-leaving-account',dismiss);dialog.remove();},{once:true});
  doc.body.append(dialog);dialog.showModal();notes.focus();
}


  function mount(dock) {
    if (attached.has(dock)) return;
    const doc=dock.ownerDocument, win=doc.defaultView, inHouse=win!==window;
    const handle=dock.querySelector('#oniFab'), plus=dock.querySelector('button.plus');
    const menu=dock.querySelector('.centers'), answer=dock.querySelector('.answer'), form=dock.querySelector('form');
    const input=form?.querySelector('input'), talk=dock.querySelector('.talk-trigger');
    if (!handle || !menu || !plus || !input || !answer || !talk) return;
    const parent=dock.parentElement;
    let owner=window.myonVerifiedOwner;
    if (!owner || (inHouse && win.frameElement?.myonHouse?.owner!==owner)) return;
    attached.add(dock); styles(doc); dock.dataset.companion='';
    const lifetime=new AbortController(), signal=lifetime.signal;
    let pointer=null, suppressClick=false, pin=null, point=null;
    function active() {
      const account=window.myonVerifiedOwner;
      if(!account||!parent.isConnected || (inHouse && win.frameElement?.myonHouse?.owner!==account))return false;
      if (!owner)owner=account;
      if (account!==owner) return false;
      if (inHouse) return officeFrame()===win.frameElement && document.documentElement.classList.contains('myon-at-home') && !!doc.body?.dataset.scene && doc.body.dataset.scene!=='gate';
      return !parent.closest('[hidden],[inert]') && !document.documentElement.classList.contains('myon-at-home');
    }
    function closeMenu(){if(!menu.hidden)plus.click();}
    function status(message){closeMenu();answer.replaceChildren(doc.createTextNode(message));answer.hidden=false;fit();}
    function viewport(){return dock.ownerDocument.defaultView;}
    function applyPosition() {
      if(pin||!point)return;
      const w=viewport(),maxX=Math.max(0,w.innerWidth-dock.offsetWidth-12),maxY=Math.max(0,w.innerHeight-dock.offsetHeight-12);
      dock.style.setProperty('--oni-left',(6+maxX*point.x)+'px');
      dock.style.setProperty('--oni-top',(6+maxY*point.y)+'px');
      dock.dataset.placed='';
    }
    function fit(){
      if(!dock.isConnected)return;
      applyPosition();
      const rect=dock.getBoundingClientRect(),above=Math.max(0,rect.top-10),below=Math.max(0,viewport().innerHeight-rect.bottom-10);
      const down=!pin && above<240 && below>above;
      dock.toggleAttribute('data-below',down);
      dock.style.setProperty('--oni-space',Math.max(42,down?below:above)+'px');
    }
    function move(left,top) {
      const clamp=n=>Math.max(0,Math.min(1,n));
      point={x:clamp((left-6)/Math.max(1,win.innerWidth-dock.offsetWidth-12)),y:clamp((top-6)/Math.max(1,win.innerHeight-dock.offsetHeight-12))};
      placement={owner,point};fit();
    }
    handle.querySelector('img')?.setAttribute('draggable','false');
    handle.title='온이를 끌어서 옮기세요';
    handle.addEventListener('pointerdown',e=>{
      suppressClick=false;
      if(!e.isPrimary||e.button!==0||pin||!active())return;
      const b=dock.getBoundingClientRect();pointer={id:e.pointerId,x:e.clientX,y:e.clientY,b,moved:false};
      handle.setPointerCapture(e.pointerId);
    },{signal});
    handle.addEventListener('pointermove',e=>{
      if(!pointer||e.pointerId!==pointer.id)return;
      const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
      if(!pointer.moved&&Math.hypot(dx,dy)<5)return;
      pointer.moved=true;move(pointer.b.left+dx,pointer.b.top+dy);
    },{signal});
    function release(e){
      if(!pointer||pointer.id!==e.pointerId)return;
      suppressClick=pointer.moved;pointer=null;
      if(handle.hasPointerCapture(e.pointerId))handle.releasePointerCapture(e.pointerId);
    }
    for(const name of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(name,release,{signal});
    handle.addEventListener('click',e=>{if(suppressClick&&e.detail){suppressClick=false;e.stopImmediatePropagation();e.preventDefault();}},{capture:true,signal});
    handle.addEventListener('keydown',e=>{
      const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(!direction||pin||!active())return;
      e.preventDefault();const b=dock.getBoundingClientRect();move(b.left+20*direction[0],b.top+20*direction[1]);
    },{signal});

    function backToApp(){
      if(!pin)return;
      try{win.top.focus();}catch{}
      pin.restore(true);
    }
    function sendSearch(words){
      backToApp();closeMenu();
      if(inHouse){
        win.frameElement.myonHouse.navigate('#today');
        if(document.documentElement.classList.contains('myon-at-home'))return;
      }
      const f=document.querySelector('#shell #oniDock form'),box=f?.querySelector('input');
      if(!box || window.myonVerifiedOwner!==owner || f.closest('[hidden],[inert]'))return;
      box.value=words;box.dispatchEvent(new Event('input',{bubbles:true}));f.requestSubmit();
    }
    const centerLinks=new Map();
    const work={
      '업무센터':['퇴근보고 대화 보기',()=>{backToApp();closeMenu();talk.click();}],
      '설계사허브':['내 상담의 다음 행동',null],
      'WAVE ONE 본진':['진행 중인 업무 확인',null],
      '강의센터':['지난번 교안 찾기',()=>sendSearch('교안 찾아줘')],
      '퍼스널 브랜딩센터':['쓰던 콘텐츠 찾기',()=>sendSearch('콘텐츠 찾아줘')]
    };
    for(const row of menu.querySelectorAll('.row')){
      const select=row.querySelector('button'),link=row.querySelector('a');
      const item=select && work[select.textContent.trim()];
      if(!item||!link)continue;
      centerLinks.set(select.textContent.trim(),link);
      const wrapper=doc.createElement('div');wrapper.className='center-task';
      row.insertBefore(wrapper,select);wrapper.append(select);
      const job=doc.createElement('button');job.type='button';job.className='oni-job';job.textContent=item[0];
      wrapper.append(job);
      if(select.textContent.trim()==='설계사허브' && new URL(link.href).pathname==='/wd-insurance-hub-test.html'){
        const pending=()=>status('대표 전용 설계사허브 TEST 입구를 다시 확인해야 해요.');
        job.onclick=pending;link.addEventListener('click',e=>{e.preventDefault();pending();},{signal});
        link.removeAttribute('href');link.tabIndex=0;link.setAttribute('role','button');
        link.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pending();}},{signal});
      } else job.onclick=item[1]||(()=>{closeMenu();link.click();});
    }
    const floatButton=doc.createElement('button');floatButton.type='button';floatButton.className='oni-float';floatButton.textContent='PC 위에 띄우기';
    menu.append(floatButton);
    let requesting=false;
    floatButton.onclick=async()=>{
      if(pin){backToApp();return;}
      if(!active()||requesting)return;
      const api=window.documentPictureInPicture;
      if(!api?.requestWindow){status('다른 앱 위에 띄우려면 PC용 Chrome에서 마이온을 열어 주세요. 여기서는 온이를 끌어서 옮길 수 있어요.');return;}
      const opener=owner;closeDesktop();closeMenu();requesting=true;
      let other=null;
      try {
        other=await api.requestWindow({width:334,height:270});
        if(!active()||owner!==opener||!dock.isConnected){other.close();return;}
        const marker=doc.createElement('span');marker.id=dock.id;marker.hidden=true;
        const od=other.document;od.documentElement.lang='ko';od.title='마이온 온이';styles(od);od.body.className='oni-desktop';
        dock.replaceWith(marker);dock.removeAttribute('data-placed');od.body.append(dock);
        floatButton.textContent='마이온으로 돌아가기';handle.title='작은 창의 위쪽을 끌어서 옮기세요';
        // Keep the source mount occupied so app renders do not create a second composer.
        const session={active,restore(close){
          if(pin!==session)return;
          pin=null;floating=null;
          if(marker.isConnected)marker.replaceWith(dock);else dock.remove();
          if(!active()){input.value='';answer.replaceChildren();answer.hidden=true;}
          floatButton.textContent='PC 위에 띄우기';handle.title='온이를 끌어서 옮기세요';
          closeMenu();fit();
          if(close&&!other.closed)other.close();
        }};
        floating=pin=session;
        od.addEventListener('pointerdown',e=>{if(!dock.contains(e.target))closeMenu();});
        other.addEventListener('resize',fit);other.addEventListener('pagehide',()=>session.restore(false),{once:true});
        fit();
      }catch{if(pin)pin.restore(true);else other?.close();if(active())status('작은 창을 열지 못했어요. 여기서 온이를 끌어서 옮길 수 있어요.');}
      finally{requesting=false;}
    };
    // TALK and journal dialogs belong to the source app, which owns their session and routing.
    talk.addEventListener('click',()=>{if(pin)backToApp();},{capture:true,signal});
    form.addEventListener('submit',e=>{
      if(e.isComposing || !active())return;
      const words=input.value.trim().replace(/^온이(?:야|님)?[ ,!]*/u,'').replace(/[\s?!.~,]/gu,'');
      const travel=words.toLowerCase().match(/^(?:그럼|이제|지금|우리)*(본진|waveone(?:본진)?|(?:wd)?업무센터|설계사허브(?:test|테스트)?|내허브|강의센터|(?:퍼스널)?브랜딩센터)(?:으로|로|에|을|를)?(?:좀)?(?:가자|가요|가줘|가주세요|갈래|열자|열어(?:줘|주세요)?|데려(?:다)?(?:줘|주세요)|이동(?:해줘|하자))$/u);
      if(travel){
        const word=travel[1];
        const label=/허브/.test(word)?'설계사허브':/본진|waveone/.test(word)?'WAVE ONE 본진':/브랜딩/.test(word)?'퍼스널 브랜딩센터':word.replace(/^wd/,'');
        const link=centerLinks.get(label);
        if(link){e.preventDefault();e.stopImmediatePropagation();closeMenu();input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));link.click();return;}
      }
      if(!/^(?:오늘|내|대표)?업무일지(?:를)?(?:쓰자|써줘|쓸래|작성하자|작성해줘|적자)$/u.test(words))return;
      e.preventDefault();e.stopImmediatePropagation();backToApp();closeMenu();input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));
      const author=owner;const check=()=>{if(!author||author!==window.myonVerifiedOwner)throw Error('계정을 다시 확인해 주세요.');};
      openOniJournal(document,check,(row,revision)=>saveJournal(author,row,revision),id=>{check();officeFrame()?.myonHouse?.native('work',id);});
    },{capture:true,signal});
    const menuState=new MutationObserver(()=>{plus.textContent=menu.hidden?'+':'×';fit();});
    menuState.observe(menu,{attributes:true,attributeFilter:['hidden']});
    const resize=new ResizeObserver(fit);resize.observe(dock);
    function validView(){
      if(pin&&!active())pin.restore(true);
      if(active()&&placement?.owner===owner){point=placement.point;fit();}
    }
    const visibility=new MutationObserver(validView);
    visibility.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    if(!inHouse)visibility.observe(parent,{attributes:true,attributeFilter:['inert','hidden']});
    function dispose(){
      if(pin)pin.restore(true);
      menuState.disconnect();resize.disconnect();visibility.disconnect();lifetime.abort();
    }
    win.addEventListener('resize',fit,{signal});
    win.addEventListener('pagehide',e=>{if(!e.persisted)dispose();else if(pin)pin.restore(true);},{signal});
    window.addEventListener('myon-leaving-account',()=>{placement=null;if(pin)pin.restore(true);owner=null;point=null;delete dock.dataset.placed;},{signal});
    validView();fit();
  }

  function watch(doc) {
    if(!doc || observed.has(doc))return;
    observed.add(doc);
    function scan(){
      if(floating&&!floating.active())closeDesktop();
      const dock=doc.getElementById('oniDock');
      if(dock?.tagName==='SECTION')mount(dock);
      if(doc!==document)return;
      const frame=officeFrame();
      if(!frame||frames.has(frame))return;
      frames.add(frame);
      function attach(){
        try {
          const u=new URL(frame.contentWindow.location.href);
          if(u.origin===location.origin && /^\/myon-house\/home-[a-f0-9]+\.html$/.test(u.pathname) && !u.search)watch(frame.contentDocument);
        }catch{}
      }
      frame.addEventListener('load',attach);attach();
    }
    const observer=new MutationObserver(scan);
    observer.observe(doc,{childList:true,subtree:true});
    scan();
  }
  watch(document);
})();
