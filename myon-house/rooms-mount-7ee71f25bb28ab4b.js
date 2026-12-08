// Match only the signed-in house. TALK and report relays keep their own surface.
(()=>{
 'use strict';
 if(window!==window.top)return;
 const seen=new WeakSet();
 function scan(){
  if(location.hash==='#qt//read'&&window.myonVerifiedOwner&&document.querySelector('#shell .scripture-home')&&!document.querySelector('script[data-reader27]')){
   const s=document.createElement('script');s.dataset.reader27='';s.integrity='sha256-Y3n1W0yKME/zWyI7hX0xgQqreIzeRJh+T/8FztP+oLI=';s.src='/myon-house/rooms-plus-6379f55b4c8a304f.js';document.body.appendChild(s)
  }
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
    s.dataset.rooms26='';s.integrity='sha256-Y3n1W0yKME/zWyI7hX0xgQqreIzeRJh+T/8FztP+oLI=';s.src='/myon-house/rooms-plus-6379f55b4c8a304f.js';
    doc.body.appendChild(s);
   }catch{/* Keep the existing house available if the frame has changed. */}
  }
  frame.addEventListener('load',attach);
  if(frame.contentDocument?.readyState==='complete')attach();
 }
 new MutationObserver(scan).observe(document,{subtree:true,childList:true});
 window.addEventListener('hashchange',scan);scan();
})();
