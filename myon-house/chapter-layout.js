/* Move existing heading nodes only. Room navigation, forms and records are unchanged. */
(() => {
  'use strict';
  const frame=document.querySelector('.frame'), copy=frame?.querySelector('.copy');
  const title=document.getElementById('title'), back=document.getElementById('back');
  if (!frame || !copy || !title || !back) return;
  const heading=document.createElement('header');
  heading.className='chapter-room-heading';
  heading.hidden=true;
  frame.prepend(heading);
  const rooms=new Set(['study','prayer','work','collab','living','table','bed']);
  function sync() {
    const inside=rooms.has(document.body.dataset.scene);
    heading.hidden=!inside;
    if (inside && title.parentNode!==heading) heading.append(back,title);
    else if (!inside && title.parentNode===heading) {
      copy.prepend(back);
      const kicker=document.getElementById('kicker');
      if (kicker?.parentNode===copy) kicker.after(title); else copy.append(title);
    }
  }
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-scene']});
  sync();
})();
