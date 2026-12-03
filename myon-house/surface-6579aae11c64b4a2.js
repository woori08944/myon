// The house and the main screen share the same authorized entry URL.
(() => {
  const scripts = document.getElementById('houseRuntime');
  if (location.search !== '?surface=talk' || window.parent === window) {
    for (const source of scripts.content.querySelectorAll('script')) {
      const script = document.createElement('script');
      script.async = false;
      script.integrity = source.integrity;
      script.src = source.src;
      document.body.append(script);
    }
    return;
  }
  const admin = 'https://admin.wdwave.kr';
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
