// Match only the signed-in house. TALK and report relays keep their own surface.
(()=>{
 'use strict';
 if(window!==window.top)return;
 const seen=new WeakSet();
 function scan(){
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
    s.dataset.rooms26='';s.integrity='sha256-vPedhgdbyPDW9IwJuRjCPJQl97/gpR+nctz3g+n8TeM=';s.src='/myon-house/rooms-plus-bcf79d86075bc8f0.js';
    doc.body.appendChild(s);
   }catch{/* Keep the existing house available if the frame has changed. */}
  }
  frame.addEventListener('load',attach);
  if(frame.contentDocument?.readyState==='complete')attach();
 }
 new MutationObserver(scan).observe(document,{subtree:true,childList:true});
 scan();
})();
