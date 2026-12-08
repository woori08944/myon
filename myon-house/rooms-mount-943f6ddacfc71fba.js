// Match only the signed-in house. TALK and report relays keep their own surface.
(()=>{
 'use strict';
 if(window!==window.top)return;
function passage27(){
 const m=/^#qt\/(\d{1,2})-([1-9]\d{0,2})(?:(?:%3a|:)([1-9]\d{0,2}))?\/bible$/i.exec(location.hash);
 if(!m||+m[1]>=66)return null;
 return {book:+m[1],chapter:+m[2],verse:+m[3]||1}
}
 const seen=new WeakSet();
 function scan(){
  if(window.myonVerifiedOwner&&((location.hash==='#qt//read'&&document.querySelector('#shell .scripture-home'))||(passage27()&&document.querySelector('#shell .myone-bible .myone-bible-verses')))&&!document.querySelector('script[data-reader27]')){
   const s=document.createElement('script');s.dataset.reader27='';s.integrity='sha256-mYTuYcluUBdXuTrvzY4Dzym5+f5o9PX2OpRPSeffY+Y=';s.src='/myon-preview/rooms-plus-9984ee61c96e5017.js';document.body.appendChild(s)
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
    s.dataset.rooms26='';s.integrity='sha256-mYTuYcluUBdXuTrvzY4Dzym5+f5o9PX2OpRPSeffY+Y=';s.src='/myon-house/rooms-plus-9984ee61c96e5017.js';
    doc.body.appendChild(s);
   }catch{/* Keep the existing house available if the frame has changed. */}
  }
  frame.addEventListener('load',attach);
  if(frame.contentDocument?.readyState==='complete')attach();
 }
 new MutationObserver(scan).observe(document,{subtree:true,childList:true});
 window.addEventListener('hashchange',scan);scan();
})();
