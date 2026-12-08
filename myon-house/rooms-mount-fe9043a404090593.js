// Match only the signed-in house. TALK and report relays keep their own surface.
(()=>{
 'use strict';
 if(window!==window.top)return;
function passage27(){
 const m=/^#qt\/(\d{1,2})-([1-9]\d{0,2})(?:(?:%3a|:)([1-9]\d{0,2}))?\/bible$/i.exec(location.hash);
 if(!m||+m[1]>=66)return null;
 return {book:+m[1],chapter:+m[2],verse:+m[3]||1}
}
 function style28(d,css){
  const s=d.createElement('style');s.dataset.myon28='';s.textContent=css;d.head.append(s)
 }
 const readers28=new WeakSet();
 function reader28(f){
  if(readers28.has(f)||!f.link26?.owner||f.link26.owner!==window.myonVerifiedOwner)return;
  readers28.add(f);
  const wrap=f.parentElement,row=f.previousElementSibling;
  if(!row||!wrap)return;
  const direct=!!f.link26.passage;
  function finish(){
   const d=f.contentDocument;
   if(!d?.getElementById('app')||d.querySelector('style[data-myon28]'))return;
   style28(d,`
    body>header,#app>.nav8,#app>.float7,#app>.persist9:has(#saved9[data-problem="false"])>span:first-child{display:none!important}
    body #app,body:has(.word14) #app{max-width:none;width:100%;margin:0 auto;padding:0 6px 20px;box-sizing:border-box}
    body:has(.word14){background:transparent}
    #app:has(.word14)>.persist9:has(#saved9[data-problem="false"]){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);padding:0;margin:0}
    #app .word14,#app .paper13{margin-top:0;padding-top:0}
    #app .word14>.nav14{display:none}
    #app .bar14{gap:2px;margin:0;padding:0}
    #app .util14{margin:0;padding:0 0 8px}
    #app .bar14 button,#app .util14 button{min-height:42px;padding:5px clamp(4px,1.2vw,13px)}
    @media(max-width:480px){#app .bar14 button{font-size:14px}#app .bar14 .name14{font-size:18px}#app .util14 button{font-size:14px;padding:4px 6px}}
   `);
   row.replaceChildren(...(direct?[]:[row.lastElementChild].filter(Boolean)));
   const chapel=document.createElement('button');
   chapel.type='button';chapel.className='btn subtle';chapel.textContent='은혜의 다락방 ›';
   chapel.onclick=()=>d.querySelector('.word14 .homeA14')?.click();
   const hint=document.createElement('span');hint.textContent='이 브라우저에 저장';hint.style.cssText='font-size:13px;color:inherit;margin-right:auto';
   row.prepend(hint);row.append(chapel);
   row.style.cssText='display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin:0 4px 2px;font-size:13px';
   for(const b of row.querySelectorAll('button'))b.style.cssText='padding:4px 8px;min-height:40px;font-size:14px';
   const sync=()=>{
    const inWord=!!d.querySelector('.word14');
    row.style.display=inWord&&!d.querySelector('.clean14')?'flex':'none';
   };
   new MutationObserver(sync).observe(d.getElementById('app'),{childList:true});sync();
   f.style.height='clamp(410px,77dvh,1300px)';
  }
  f.addEventListener('load',finish);finish()
 }
 function house28(d){
  if(d.querySelector('style[data-myon28]'))return;
  style28(d,`
   body:is([data-scene=door],[data-scene=home]) main.wrap{display:flex;flex-direction:column}
   body:is([data-scene=door],[data-scene=home]) .frame{order:-2;margin-block:14px 10px;align-items:center}
   body:is([data-scene=door],[data-scene=home]) footer{order:-1}body:is([data-scene=door],[data-scene=home]) footer #lightStatus{margin-left:0;margin-right:auto}
   body[data-scene=door] .porch-oni,body[data-scene=door] #place,body[data-scene=door] .copy :is(#tabs,#extra,#controls):empty{display:none!important}
   body[data-scene=door] .night{opacity:calc(var(--night) * .35)!important}
   body[data-scene=door] #duskArt{filter:brightness(1.13) saturate(1.08)}
   body[data-scene=door] .picture:after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 62% 26%,#ffcd6870,transparent 15%),radial-gradient(ellipse at 90% 40%,#ffdc9638,transparent 24%);opacity:calc(1 - var(--day));mix-blend-mode:screen}
   body[data-scene=door] .copy{align-self:stretch;background:linear-gradient(135deg,#fffcf5,#f6f2e5);justify-content:center;gap:12px}
   body[data-scene=door] #kicker{display:block;color:#806338;letter-spacing:.12em;font:600 14px/1.5 var(--house-type,system-ui);margin:0}
   body[data-scene=door] #title{font-size:clamp(25px,2.5vw,37px);line-height:1.32;margin:0;word-break:keep-all}
   body[data-scene=door] #desc{display:block;font-size:clamp(16px,1.28vw,19px);line-height:1.65;color:#526352;margin:0;word-break:keep-all}
   body[data-scene=door] #dynamic{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:14px 8px;width:100%;align-items:stretch;margin-top:7px}
   body[data-scene=door] #dynamic .object-actions{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:0}
   body[data-scene=door] #dynamic :is(.threshold-key,.object-actions button,.object-actions a){display:flex;align-items:center;justify-content:center;min-height:48px;padding:6px 3px;margin:0;width:100%;font:650 clamp(14px,1.2vw,17px)/1.45 var(--house-type,system-ui);border-radius:12px;white-space:nowrap}
   body[data-scene=door] .garden-doors{grid-column:1/-1;margin:4px 0 0}
   body[data-scene=door] .little-view{min-height:clamp(85px,9vw,132px);border-radius:14px}
   body:is([data-scene=door],[data-scene=home]) .garden-doors .swing-view img{object-position:18% 68%;transform:scale(1.95);transform-origin:19% 72%}
   body[data-scene=home] .copy{align-self:stretch;justify-content:center;gap:16px}
   body[data-scene=home] #dynamic{gap:16px}
   body[data-scene=home] #dynamic [data-plus26]{margin:0!important}
   body[data-scene=home] #dynamic [data-room26]{background:#fdfbf4!important;color:#244d3c!important;border:1px solid #d7dccc!important;border-radius:12px!important;font-size:16px!important;flex:1 1 0!important}
   body[data-scene=home] #dynamic [data-room26=mail]{display:none!important}
   .mail28{width:min(380px,90vw);border:1px solid #ddd6c2;border-radius:20px;padding:22px;background:#fffcf4;color:#244d3c}
   .mail28::backdrop{background:#112a2266}.mail28 h2{margin:0 0 14px}.mail28 button{display:block;width:100%;padding:13px;border-radius:12px;margin-top:8px;background:#edf1e7;color:#254937;font-size:16px;min-height:44px}
   @media(min-width:701px){body[data-scene=home] .frame{width:min(100%,max(690px,calc((100dvh - 112px)*1.73)));margin-inline:auto;grid-template-columns:minmax(0,1.34fr) minmax(310px,1fr)}body[data-scene=home] #picture{position:relative;align-self:center}body[data-scene=home] .copy{padding:clamp(16px,2vw,30px)}}
   @media(max-width:960px){body[data-scene=door] #dynamic{grid-template-columns:1fr;gap:8px}body[data-scene=door] .copy{padding:18px;gap:7px}body[data-scene=home] #dynamic{gap:10px}body[data-scene=home] .house-entry-actions button{min-height:100px}body[data-scene=home] .copy{gap:10px}}
   @media(max-width:700px){body:is([data-scene=door],[data-scene=home]) .frame{margin-top:8px}body[data-scene=door] #picture{min-height:0!important;aspect-ratio:1.62}body[data-scene=door] .copy{padding:16px}body[data-scene=door] #desc{font-size:16px}}
   @media(prefers-reduced-motion:no-preference){body[data-scene=door] #picture.enter28{transition:transform .32s ease,filter .32s;transform:scale(1.07);filter:brightness(1.25)}}
  `);
  const q=s=>d.querySelector(s),set=(e,t)=>{if(e&&e.textContent!==t)e.textContent=t};
  const pictures={door:'doorD-38f52ee04fd01a7a',path:'pathD-4a6e4f60016310e3',seat:'seatD-52be91b61581134f'};
  const night={door:'doorE-ee9c147e1580a63a',path:'pathE-666f01b7d516b08f',seat:'seatE-98bcff19bbf2f883'};
  let last;
  function sync(){
   const scene=d.body.dataset.scene,phase=d.documentElement.dataset.ambience;
   if(scene!==last){last=scene;if(scene==='home'||scene==='door')d.defaultView.scrollTo({top:0,behavior:'instant'})}
   if(scene!=='home'&&scene!=='door')return;
   const paths=phase==='night'||phase==='evening'?night:pictures;
   for(const b of d.querySelectorAll('.garden-doors .little-view')){
    const img=b.querySelector('img'),k=b.matches('.swing-view')?'path':b.textContent.includes('현관')?'door':'seat';
    const url='/myon-house/'+paths[k]+'.webp';if(img&&img.getAttribute('src')!==url)img.src=url
   }
   if(scene==='door'){
    const notes={morning:['좋은 아침이에요','오늘은 어떤 하루를 열어 볼까요?'],day:['어서 오세요','잠깐 쉬어 가셔도 좋아요.'],evening:['오늘도 수고 많으셨어요','따뜻한 불을 켜 두었어요.'],night:['오늘도 수고 많으셨어요','이제 편안히 쉬세요.']};
    const [title,line]=notes[phase]||notes.day;
    set(q('#kicker'),'우리 집 현관');set(q('#title'),title);set(q('#desc'),line);
    return
   }
   set(q('[data-room26=home]'),'공간 목록');set(q('[data-room26=table]'),'가족 식탁');
   const btn=q('.house-mail-entry'),local=q('[data-room26=mail]');
   if(!btn||!local||btn.dataset.choice28)return;
   btn.dataset.choice28='1';btn.removeAttribute('aria-controls');
   btn.addEventListener('click',e=>{
    e.stopImmediatePropagation();e.preventDefault();
    const box=d.createElement('dialog');box.className='mail28';box.setAttribute('aria-label','우편함');
    const title=d.createElement('h2');title.textContent='우편함';box.append(title);
    for(const [label,run] of [['업무보고 · 받은 메모',()=>d.defaultView.myonOpenMailbox()],['집 수첩에 담은 소식',()=>local.click()],['닫기',()=>{}]]){
     const b=d.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{box.close();run()};box.append(b)
    }
    box.onclose=()=>box.remove();d.body.append(box);box.showModal()
   },true)
  }
  let opening=false;
  d.addEventListener('click',e=>{
   if(d.body.dataset.scene!=='door'||!e.target.closest('#sceneTap,.threshold-key')||d.defaultView.matchMedia('(prefers-reduced-motion:reduce)').matches)return;
   if(!e.isTrusted)return;
   e.preventDefault();e.stopImmediatePropagation();if(opening)return;
   const b=e.target.closest('button'),pic=q('#picture');opening=true;pic.classList.add('enter28');
   setTimeout(()=>{opening=false;pic.classList.remove('enter28');if(b?.isConnected&&d.body.dataset.scene==='door')b.click()},320)
  },true);
  const ob=new MutationObserver(sync);ob.observe(q('#dynamic'),{childList:true,subtree:true});ob.observe(d.documentElement,{attributes:true,attributeFilter:['data-ambience']});ob.observe(d.body,{attributes:true,attributeFilter:['data-scene']});sync()
 }
 const seen=new WeakSet();
 function scan(){
  if(window.myonVerifiedOwner&&((location.hash==='#qt//read'&&document.querySelector('#shell .scripture-home'))||(passage27()&&document.querySelector('#shell .myone-bible .myone-bible-verses')))&&!document.querySelector('script[data-reader27]')){
   const s=document.createElement('script');s.dataset.reader27='';s.integrity='sha256-mYTuYcluUBdXuTrvzY4Dzym5+f5o9PX2OpRPSeffY+Y=';s.src='/myon-preview/rooms-plus-9984ee61c96e5017.js';document.body.appendChild(s)
  }
  const reader=document.querySelector('#shell iframe[title="말씀 읽기 · 은혜의 다락방"]');
  if(reader)reader28(reader);
  const frame=document.querySelector('#myon-house-stage iframe[title="마이온의 집"]');
  if(!frame||seen.has(frame))return;
  seen.add(frame);
  function attach(){
   try {
    const doc=frame.contentDocument,url=new URL(doc.URL);
    if(url.origin!==location.origin||!/^\/myon-house\/home-[0-9a-f]{16}\.html$/.test(url.pathname)||url.search||
       !frame.myonHouse?.owner||frame.myonHouse.owner!==window.myonVerifiedOwner||
       !doc.getElementById('houseRuntime')||doc.querySelector('script[data-rooms26]'))return;
    const s=doc.createElement('script');
    s.dataset.rooms26='';s.integrity='sha256-mYTuYcluUBdXuTrvzY4Dzym5+f5o9PX2OpRPSeffY+Y=';s.src='/myon-house/rooms-plus-9984ee61c96e5017.js';
    s.addEventListener('load',()=>{if(frame.isConnected&&frame.contentDocument===doc&&frame.myonHouse?.owner===window.myonVerifiedOwner)house28(doc)},{once:true});
    doc.body.appendChild(s);
   }catch{/* Keep the existing house available if the frame has changed. */}
  }
  frame.addEventListener('load',attach);
  if(frame.contentDocument?.readyState==='complete')attach();
 }
 new MutationObserver(scan).observe(document,{subtree:true,childList:true});
 window.addEventListener('hashchange',scan);scan();
})();
