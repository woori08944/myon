// Reuse the existing gate and both approved room bridges. This release only changes the house page.
'use strict';
let release;
async function readPreviousRelease() {
  const response = await fetch("/myon-house/entry-240b6f178519b959.js", {credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
  if (!response.ok) throw Error('previous release unavailable');
  const bytes = await response.arrayBuffer();
  if (await sha256(bytes) !== "240b6f178519b9592a4dd05674d67fdd37cb3420386a938a12e206d29e4ce2e9") throw Error('previous release changed');
  const source = new TextDecoder('utf-8',{fatal:true}).decode(bytes);
  const line = source.split('\n').find(line => line.startsWith('const release=') && line.endsWith(';'));
  if (!line) throw Error('release manifest unavailable');
  const config = JSON.parse(line.slice('const release='.length,-1));
  if (config.config.page !== "/myon-house/home-112113902255f995.html" || !config.loader.includes("/myon-house/home-112113902255f995.html") || !config.loader.includes("112113902255f995c6d95b6d0a58a4b6a9fe014c6df17b248e64c7869ab245f6")) throw Error('house release changed');
  config.config.page = "/myon-house/home-76fd81c12a505659.html";
  config.loader = config.loader.replace("/myon-house/home-112113902255f995.html","/myon-house/home-76fd81c12a505659.html").replace("112113902255f995c6d95b6d0a58a4b6a9fe014c6df17b248e64c7869ab245f6","76fd81c12a50565985245bbc33841f9fad51c23532d74bc0fec055179811983e");
  // Both entry routes use the same content-verified page in their authenticated frame.
  config.garden.push(["const code=roomBridge.replace('__HOUSE_PLAQUE_LITERAL__',()=>plaque);","const code=roomBridge.replace(\"/myon-house/home-112113902255f995.html\",()=>config.page).replace('__HOUSE_PLAQUE_LITERAL__',()=>plaque);"]);
  config.finalHash = "26d405f14987743fc2d7d3dcfde20feca11461e92de3a2057c2c701f2338e3b3";
  return config;
}
async function sha256(bytes) {
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(hash),byte=>byte.toString(16).padStart(2,'0')).join('');
}
async function openMyon() {
  release = await readPreviousRelease();
  const response=await fetch(release.base,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw Error('base unavailable');
  const bytes=await response.arrayBuffer();
  if(await sha256(bytes)!==release.baseHash)throw Error('base changed');
  const lines=new TextDecoder('utf-8',{fatal:true}).decode(bytes).split('\r\n');
  const configLine=lines.findIndex(line=>line.trimStart().startsWith('const config={"page":'));
  if(configLine<0)throw Error('missing configuration');
  const before=JSON.parse(lines[configLine].trim().slice('const config='.length,-1));
  const edits=release.operations.map(item=>Number.isInteger(item)?before.edits[item]:item);
  lines[configLine]='    const config='+JSON.stringify({...release.config,edits}).replace(/</g, () => String.fromCharCode(92)+'u003c')+';';
  const loader=lines.findIndex(line=>line.trimStart().startsWith('const [code,housePage]=await Promise.all([readLibraryScript('));
  const session=lines.indexOf('  let session, providerToken, grantUser;');
  const historyLine=lines.indexOf("    if(!fromDrive) history.replaceState(null,'',location.pathname+route);");
  if(loader<0||session<0||historyLine<0||lines[session+1]!=='  try {')throw Error('missing entry');
  lines[loader]='      '+release.loader;
  lines[historyLine]='    '+release.historyAfter;
  lines.splice(session+2,0,'    '+release.historyBefore);
  let shell=lines.join('\r\n');
  function replaceGate(before,after) {
    const at=shell.indexOf(before);
    if(at<0||shell.indexOf(before,at+before.length)>=0)throw Error('gate markup changed');
    shell=shell.slice(0,at)+after+shell.slice(at+before.length);
  }
  for(const [key,edit] of Object.entries(release.entrance)) {
    if(key==='entrance-image'||key==='entry-button') {
      const marker=key==='entrance-image'?'<img class="myone-entrance-photo"':'<button class="myone-google-button" id="signin"';
      const end=key==='entrance-image'?'>':'</button>';
      const start=shell.indexOf(marker);
      const boundary=shell.indexOf(end,start);
      if(start<0||boundary<0)throw Error('gate artwork or button missing');
      replaceGate(shell.slice(start,boundary+end.length),edit);
    } else replaceGate(edit[0],edit[1]);
  }
  for(const [before,after] of release.garden) replaceGate(before,after);
  if(await sha256(new TextEncoder().encode(shell))!==release.finalHash)throw Error('version mismatch');
  document.open();document.write(shell);document.close();
}
openMyon().catch(()=>{
  const root=document.getElementById('myon-garden-opening');
  if(!root)return;
  root.dataset.phase='error';
  root.querySelector('.myon-welcome-title').textContent='대문을 아직 열지 못했어요';
  root.querySelector('.myon-welcome-detail').textContent='연결을 확인한 뒤 다시 열어 주세요.';
  const retry=root.querySelector('.myon-welcome-retry');
  retry.hidden=false;
  retry.onclick=()=>location.reload();
});
