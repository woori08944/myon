import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const sha=(s,encoding='hex')=>createHash('sha256').update(s).digest(encoding);
const index=read('index.html');
const bootPath=index.match(/<script src="([^"]+)" integrity/)[1];
let gateway;
vm.runInNewContext(read(bootPath.slice(1)),{document:{open(){},write(s){gateway=s},close(){}}});
const config=JSON.parse(gateway.match(/function joinMyonHouseRelease\([^)]*\)\s*\{\s*const config=(\{[^\n]+\});/)[1]);
const home=read(config.page.slice(1));
const cardsPath=home.match(/src="([^\"]*home-cards[^\"]+\.js)"/)[1];
const cards=read(cardsPath.slice(1));

test('Oni roster and thread use the house route allowed by the current frame policy',()=>{
  const path=index.match(/src="([^\"]*oni-companion[^\"]+\.js)"/)[1];
  const source=read(path.slice(1));
  const endpoint=source.match(/const endpoint='([^']+)';/)[1];
  assert.equal(endpoint,config.page+'?surface=');
});

test('Entry, popup, house and changed house assets match actual bytes and SRI',()=>{
  for(const html of [index,home]) for(const tag of html.matchAll(/<(?:script|link)\b[^>]*>/g)){
    const path=tag[0].match(/(?:src|href)="([^\"]+)"/)?.[1];
    const integrity=tag[0].match(/integrity="sha256-([^\"]+)"/)?.[1];
    if(!path||!integrity)continue;
    if(!existsSync(new URL('..'+path,import.meta.url)))continue; // unchanged production assets
    const bytes=read(path.slice(1));
    assert.equal(sha(bytes,'base64'),integrity,path);
    const suffix=path.match(/-([a-f\d]{16})\./)?.[1];
    if(suffix)assert.equal(sha(bytes).slice(0,16),suffix,path);
  }
  assert.ok(gateway.includes(JSON.stringify(config.page)+','+JSON.stringify(sha(home))));
});

test('Theme runs after authenticated menu verification and keeps original application markup',()=>{
  const source=gateway.match(/function attachApprovedChapterTheme\(html\) \{[\s\S]*?\n  \}/)[0];
  const ctx={console:{warn(){}}};
  vm.runInNewContext(read('myon-chapter-layout.js'),ctx);
  vm.runInNewContext(source,ctx);
  const original='<html><head><title>Original</title></head><body><main id="view"><button id="save">Save</button></main></body></html>';
  const themed=ctx.attachApprovedChapterTheme(original);
  const style=themed.match(/<style id="myon-chapter-theme">[\s\S]*?<\/style>/)[0];
  const script=themed.match(/<script>[\s\S]*?<\/script>/)[0];
  assert.equal(themed.replace(style,'').replace(script,''),original);
  new vm.Script(script.slice(8,-9));
  assert.doesNotMatch(script,/__MYON_CHAPTER_SHADOW_CSS__/);
  assert.ok(gateway.indexOf('const appHtml=attachApprovedChapterTheme(')>gateway.indexOf('const approvedApplication = await applyWorkMenuRelease(application)'));
});

test('Mailbox height messages reject another origin or frame and clamp tall content',()=>{
  const listener=cards.match(/window\.addEventListener\('message',e=>\{[\s\S]*?\n\}\);/)[0];
  const source={};const frame={contentWindow:source,style:{},hidden:true};let onMessage;
  const ctx={reportFrame:frame,reportHost:'https://admin.wdwave.kr',innerHeight:800,reportHint:{hidden:false},clearTimeout(){},window:{addEventListener(type,fn){onMessage=fn}}};
  vm.runInNewContext(listener,ctx);
  onMessage({origin:'https://example.com',source,data:{type:'wd-mailbox-size',height:200}});
  onMessage({origin:ctx.reportHost,source:{},data:{type:'wd-mailbox-size',height:200}});
  assert.deepEqual(frame.style,{});
  for(const invalid of [NaN,Infinity,'200'])onMessage({origin:ctx.reportHost,source,data:{type:'wd-mailbox-size',height:invalid}});
  assert.deepEqual(frame.style,{});
  onMessage({origin:ctx.reportHost,source,data:{type:'wd-mailbox-size',height:2000}});
  assert.equal(frame.style.height,'520px');
  onMessage({origin:ctx.reportHost,source,data:{type:'wd-mailbox-size',height:125}});
  assert.equal(frame.style.height,'125px');
  onMessage({origin:ctx.reportHost,source,data:{type:'wd-mailbox-size',height:-10}});
  assert.equal(frame.style.height,'92px');
});

test('Mailbox category/close continue waiting for draft approval in the original TALK',()=>{
  const source=cards.match(/function afterReport\(next\) \{[\s\S]*?\n\}/)[0];
  const sent=[];let closed=false;
  const ctx={reportFrame:{hidden:false,contentWindow:{postMessage:(...args)=>sent.push(args)}},reportHost:'https://admin.wdwave.kr',pendingLeave:null};
  vm.runInNewContext(source,ctx);ctx.afterReport(()=>{closed=true});
  assert.equal(closed,false);assert.deepEqual(sent,[['myon-mailbox-leave',ctx.reportHost]]);
  ctx.pendingLeave();assert.equal(closed,true);
  assert.match(cards,/e\.source!==reportFrame\.contentWindow \|\| e\.origin!==reportHost/);
});
