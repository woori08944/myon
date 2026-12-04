// The house and the main screen share the same authorized entry URL.
(() => {
  const scripts = document.getElementById('houseRuntime');
  const surface=new URLSearchParams(location.search).get('surface');
  if (!['talk','report-signal','report','oni-roster','oni-thread'].includes(surface) || window.parent === window) {
    for (const source of scripts.content.querySelectorAll('script')) {
      const script = document.createElement('script');
      script.async = false;
      script.integrity = source.integrity;
      script.src = source.src;
      document.body.append(script);
    }
    return;
  }
  if(surface==='oni-roster'||surface==='oni-thread'){
    const target='https://admin.wdwave.kr', own=location.origin;
    const thread=surface==='oni-thread';
    function validParent(){
      try {
        if(parent===window || parent.location.origin!==own || top.location.origin!==own || !top.myonVerifiedOwner)return false;
        const slot=window.frameElement;
        if(parent!==top && parent.frameElement?.myonHouse?.owner!==top.myonVerifiedOwner)return false;
        return thread ? slot?.closest('dialog.od-thread')?.open===true : !!slot?.matches('iframe[data-oni-roster][hidden]');
      }catch{return false;}
    }
    if(!validParent())return;
    const account=top.myonVerifiedOwner, child=document.createElement('iframe');
    const active=()=>validParent() && top.myonVerifiedOwner===account;
    child.title=thread?'직원 대화':'TALK 안 읽은 수';
    child.referrerPolicy='no-referrer';
    child.src=target+'/wd-work-center-test.html?myon_ui=064a4edd&view=myon-oni'+(thread?'&mode=thread':'');
    child.hidden=!thread;
    document.body.replaceChildren(child);document.body.style.cssText='margin:0;overflow:hidden';
    child.style.cssText='border:0;width:100%;height:100dvh';
    window.addEventListener('message',e=>{
      const data=e.data;
      if(!active() || data?.type!=='myon-oni-talk')return;
      if(e.source===parent && e.origin===own && (thread?['open','close']:['poll']).includes(data.kind)){
        child.contentWindow.postMessage(data,target);
      }else if(e.source===child.contentWindow && e.origin===target && (thread?['ready','opened','unavailable','back']:['ready','rooms','unavailable']).includes(data.kind)){
        parent.postMessage(data,own);
      }
    });
    return;
  }

  const admin = 'https://admin.wdwave.kr';
  if(surface==='report-signal' || surface==='report'){
    try {
      if(parent.location.origin!==location.origin || !parent.myonVerifiedOwner)return;
      const staff=parent.document.getElementById('staffTalk');
      if(surface==='report' && (!staff?.open || window.frameElement?.parentElement!==staff))return;
    } catch { return; }
    const signal=surface==='report-signal';
    const receiver=document.createElement('iframe');
    receiver.title=signal?'퇴근보고 도착 확인':'수진 퇴근보고와 직원 TALK';
    receiver.referrerPolicy='no-referrer';
    if(signal)receiver.hidden=true;
    else {
      document.body.style.cssText='margin:0;overflow:hidden';
      receiver.style.cssText='display:block;width:100%;height:100dvh;border:0';
      receiver.onload=()=>receiver.contentWindow.postMessage('myon-mailbox-start',admin);
    }
    window.addEventListener('message',event=>{
      const data=event.data;
      if(event.source===parent && event.origin===location.origin){
        if(signal && data==='myon-mailbox-signal')receiver.contentWindow.postMessage(data,admin);
        if(!signal && data==='myon-close-talk')receiver.contentWindow.postMessage('myon-mailbox-leave',admin);
      } else if(event.source===receiver.contentWindow && event.origin===admin){
        if(signal && data?.type==='wd-mailbox-signal' && ['up','down','unknown'].includes(data.flag))
          parent.postMessage({type:'wd-mailbox-signal',flag:data.flag},location.origin);
        if(!signal && data==='wd-mailbox-ready')parent.postMessage('wd-talk-ready',location.origin);
        if(!signal && data==='wd-mailbox-left')parent.postMessage('wd-talk-closed',location.origin);
      }
    });
    receiver.src=admin+'/wd-work-center-test.html?myon_ui=064a4edd&view=myon-mailbox&'+(signal?'signal=1':'open=unread');
    document.body.replaceChildren(receiver);
    return;
  }
  const frame = document.createElement('iframe');
  frame.title = 'WAVE ONE 직원 TALK';
  frame.src = admin + '/?open=wd-talk';
  frame.referrerPolicy = 'no-referrer';
  document.body.replaceChildren(frame);
  document.body.style.cssText = 'margin:0;padding:0;overflow:hidden';
  frame.style.cssText = 'display:block;width:100%;height:100dvh;border:0';
  window.addEventListener('message', e => {
    if (e.origin === admin && e.source === frame.contentWindow &&
        ['wd-talk-ready','wd-talk-closed'].includes(e.data)) {
      window.parent.postMessage(e.data, location.origin);
    } else if (e.origin === location.origin && e.source === window.parent && e.data === 'myon-close-talk') {
      frame.contentWindow.postMessage(e.data, admin);
    }
  });
})();
