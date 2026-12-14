// Enhance the existing composer. Authentication, room access and TALK stay in their original documents.
(() => {
  'use strict';
  if(window!==window.top){
    try{if(window.parent!==window.top||parent.location.origin!==location.origin||parent.location.pathname!=='/myon-village.html'||window.frameElement?.id!=='service47'||location.search!=='?entry=today')return}catch{return}
  }
  const styleText = "#oniDock[data-companion] {background:transparent!important;border:0!important;box-shadow:none!important}\n#oniDock[data-companion] #oniFab {touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}\n#oniDock[data-companion] #oniFab:active {cursor:grabbing}\n#oniDock[data-companion] #oniFab img {pointer-events:none;-webkit-user-drag:none}\n#oniDock[data-companion][data-placed] {left:var(--oni-left)!important;top:var(--oni-top)!important;right:auto!important;bottom:auto!important;transform:none!important;transition:none!important}\n#oniDock[data-companion] .centers,#oniDock[data-companion] .answer {max-height:min(415px,var(--oni-space,50dvh))!important;overflow:auto;overscroll-behavior:contain}\n#oniDock[data-companion][data-below] .centers,#oniDock[data-companion][data-below] .answer {top:calc(100% + 4px)!important;bottom:auto!important}\n#oniDock[data-companion] .centers {display:grid;gap:5px;background:#fffffaf5;box-shadow:0 6px 18px #23352f24;padding:6px!important}\n#oniDock[data-companion] [hidden] {display:none!important}\n#oniDock[data-companion] .centers .row {display:grid;grid-template-columns:minmax(0,1fr) 43px;gap:6px;background:transparent;padding:0;align-items:center}\n#oniDock[data-companion] .center-task {display:flex;flex-direction:column;background:#fffffc;border:1px solid #d3dfd3;border-radius:13px;overflow:hidden}\n#oniDock[data-companion] .center-task button {min-height:25px!important;line-height:1.25;text-align:left;padding:4px 10px!important;color:#234535;width:100%;background:transparent;border:0;font:600 15px/1.25 system-ui,sans-serif}\n#oniDock[data-companion] .center-task .oni-job {padding-top:0!important;color:#506858;font-size:13px;font-weight:400}\n#oniDock[data-companion] .centers .row a {border:1px solid #c6d6c7;border-radius:50%;width:42px;height:42px;background:#f1f5eb;color:#355c42;display:grid;place-items:center;text-decoration:none}\n#oniDock[data-companion] .centers .row:nth-child(1){order:2}#oniDock[data-companion] .centers .row:nth-child(2){order:1}#oniDock[data-companion] .centers .row:nth-child(n+3){order:3}\n#oniDock[data-companion] .oni-float {order:4;min-height:39px;border:0;border-radius:12px;background:#eaf1e7;color:#294c37;font:600 14px system-ui;cursor:pointer}\n@media(prefers-reduced-motion:no-preference){#oniDock[data-companion] .centers:not([hidden]) .row{animation:oniSpread .19s ease-out both}@keyframes oniSpread{from{opacity:.25;transform:translateY(8px)}to{opacity:1;transform:none}}}\nbody.oni-desktop {margin:0;background:#fffef8;color:#234535;font:15px/1.4 system-ui,sans-serif}\n.oni-desktop #oniDock[data-companion] {position:fixed!important;top:auto!important;bottom:8px!important;left:50%!important;right:auto!important;transform:translateX(-50%)!important;width:min(292px,calc(100% - 16px))!important;display:flex;align-items:center;flex-direction:column;gap:4px}\n.oni-desktop #oniFab {position:static;display:block;border:0;background:none;padding:0;width:62px;height:78px}\n.oni-desktop #oniFab img {height:100%;width:100%;object-fit:contain}\n.oni-desktop .talk-trigger {position:absolute;top:40px;left:calc(50% + 45px);height:33px;background:#fffffc;border:1px solid #c4d3c4;border-radius:22px;color:#244932}\n.oni-desktop form {display:flex;align-items:center;width:100%;gap:3px;border:1px solid #c8d6c6;border-radius:28px;padding:4px;background:white;box-sizing:border-box}\n.oni-desktop input {min-width:0;width:0;flex:1;height:36px;font:16px system-ui;border:0;background:white}\n.oni-desktop form button {border:0;background:#edf2e9;border-radius:50%;width:37px;height:37px;color:#34583e;font:20px system-ui}\n.oni-desktop form .send {background:#45684e;color:white}.oni-desktop .send:disabled{opacity:.5}\n.oni-desktop .chip,.oni-desktop .answer,.oni-desktop .centers {background:#fffef7;border:1px solid #cbd7c6;border-radius:13px;padding:7px 9px;color:#244932}\n.oni-desktop .answer,.oni-desktop .centers {position:absolute;left:0;right:0;bottom:calc(100% + 3px);margin:0;box-sizing:border-box}\n.oni-desktop .answer button,.oni-desktop .answer a {display:block;min-height:28px;border:0;background:transparent;color:#355e40;text-decoration:underline}\n";
  const houseSelector = 'iframe[title="마이온의 집"]';
  const attached = new WeakSet(), observed = new WeakSet(), frames = new WeakSet();
  let floating = null, placement = null;

  function styles(doc) {
    if (doc.getElementById('oni-companion-style')) return;
    const style = doc.createElement('style');
    style.id = 'oni-companion-style'; style.textContent = styleText + "#oniDock[data-companion] .centers{left:auto!important;right:0!important;width:min(210px,100%)!important;box-sizing:border-box;align-items:end;gap:6px;border:0!important;background:transparent!important;box-shadow:none!important;padding:5px!important}\n#oniDock[data-companion] .centers .row{width:100%;box-sizing:border-box;display:flex;gap:0;min-height:42px;border-radius:24px;border:1px solid #e1dfd4;background:#fffdf7;box-shadow:0 2px 6px #253a2a15;overflow:hidden}\n#oniDock[data-companion] .centers .row button,#oniDock[data-companion] .centers .row a{display:flex;align-items:center;box-sizing:border-box;height:42px;min-height:42px;line-height:1.25;background:transparent;border:0;border-radius:0;cursor:pointer;text-decoration:none}\n#oniDock[data-companion] .centers .row button{justify-content:center;width:44px;flex:0 0 44px;padding:0!important;color:var(--center-ink)}\n#oniDock[data-companion] .centers .row a{justify-content:flex-start;flex:1;width:auto;padding:0 12px 0 1px;color:#20362c;font:650 15px/1.25 system-ui,sans-serif}\n#oniDock[data-companion] .centers .row :focus-visible{outline:2px solid #23674f;outline-offset:-3px}\n#oniDock[data-companion] .oni-float{border-radius:20px;padding:4px 12px}\n@media(pointer:coarse){#oniDock[data-companion] .oni-float{display:none}}\n#oniDock[data-companion] .talk-trigger{display:grid;place-items:center;box-sizing:border-box;min-width:42px!important;width:42px!important;min-height:42px;height:42px;padding:0!important;border-radius:50%;background:#477356;color:#fff;border:1px solid #ffffffa6;box-shadow:0 2px 7px #162e2026}\n#oniDock[data-companion] .answer{box-sizing:border-box;left:auto!important;right:0!important;width:max-content;max-width:100%;margin:0;transform:none!important;border:1px solid #e1ddcf;border-radius:26px 26px 26px 9px;background:#fffcf3;box-shadow:0 3px 12px #3d412519;color:#263c31;font:500 15px/1.48 system-ui,sans-serif;padding:10px 16px;overflow-wrap:anywhere}\n#oniDock[data-companion]:has(.answer:not([hidden]))::after{position:absolute;content:'';pointer-events:none;bottom:calc(100% - 3px);right:44%;width:12px;height:12px;transform:rotate(45deg);background:#fffcf3;border:solid #e1ddcf;border-width:0 1px 1px 0}\n#oniDock[data-companion][data-below]:has(.answer:not([hidden]))::after{bottom:auto;top:calc(100% - 3px);transform:rotate(225deg)}\n#oniDock[data-companion] .answer a,#oniDock[data-companion] .answer button{display:block;margin:6px 0 0;padding:5px 11px;border:0;border-radius:18px;background:#e8f1e5;color:#254b39;text-align:left;text-decoration:none;font:600 14px/1.35 system-ui,sans-serif;min-height:34px}\n#staffTalk[data-oni-talk]{position:fixed;inset:auto;left:var(--talk-left)!important;top:var(--talk-top)!important;margin:0;padding:0;width:var(--talk-width)!important;height:var(--talk-height)!important;max-width:100%;max-height:100%;border:1px solid #c6d5c6;border-radius:18px;background:#fff;box-shadow:0 4px 20px #19312430;box-sizing:border-box;overflow:hidden}\n#staffTalk[data-oni-talk]::backdrop{background:transparent}\n#staffTalk[data-oni-talk][open]{display:flex;flex-direction:column}\n#staffTalk[data-oni-talk] .talk-head{display:flex;flex:none;align-items:center;justify-content:flex-end;gap:5px;height:34px;padding:0 6px;background:#f5f7f0}\n#staffTalk[data-oni-talk] .talk-head strong{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}\n#staffTalk[data-oni-talk] .talk-head :is(button,a){display:grid;place-items:center;text-decoration:none;border-radius:12px;box-sizing:border-box;width:34px;min-height:32px;padding:0;border:0;background:transparent;color:#35583e}\n#staffTalk[data-oni-talk] iframe{flex:1;min-height:0;display:block;width:100%;height:0;border:0}\n#staffTalk[data-oni-talk][data-connected] .talk-head button[aria-label=\"직원 TALK 닫기\"]{display:none}\n";
    style.textContent += "#oniDock[data-desk]{width:72px!important;max-width:72px!important;align-items:center!important}\n#oniDock[data-desk]>:not(#oniFab):not(dialog){display:none!important}\n#oniDock[data-desk]::after{display:none!important}\n#oniDock[data-desk] #oniFab{position:relative!important;inset:auto!important;overflow:visible!important;background:transparent!important;box-shadow:none!important;border:0!important;min-height:56px;pointer-events:auto}\n#oniFab .od-count,.od-count{font:700 12px/20px system-ui;text-align:center;color:white;background:#cf3e39;border-radius:12px;min-width:20px;padding:0 4px;box-sizing:border-box}\n#oniFab .od-count{position:absolute;right:1px;top:2px;pointer-events:none}\n#oniDock[data-desk] .od-sheet,.od-thread{padding:0;color:#203c30;font:15px/1.45 Pretendard,system-ui,sans-serif;border:1px solid #cbd6c8;background:#fffdf8;box-shadow:0 14px 60px #19372832;box-sizing:border-box;pointer-events:auto}\n#oniDock[data-desk] .od-sheet{position:fixed;inset:auto 20px 20px auto;margin:0;width:min(396px,calc(100vw - 24px));max-height:calc(100dvh - 36px);overflow:auto;overscroll-behavior:contain;border-radius:22px;padding:16px;scrollbar-width:thin}\n.od-sheet::backdrop,.od-thread::backdrop{background:#182e2526}\n#oniDock[data-desk] .od-sheet [hidden],#oniDock[data-desk] .od-count[hidden]{display:none!important}\n#oniDock[data-desk] .od-sheet :is(button,a){font:inherit;min-height:40px;box-sizing:border-box;text-decoration:none;cursor:pointer;color:inherit}\n#oniDock[data-desk] .od-sheet button{border:0;background:transparent}\n.od-head,.od-section,.od-suggestions,.od-segment,.od-tools,.od-person,.od-links,.od-foot{display:flex;align-items:center}\n.od-head{gap:8px;margin-bottom:10px}.od-head img{width:38px;height:44px;object-fit:contain}.od-head strong{font-size:20px}.od-head button{margin-left:auto;font-size:21px!important;width:42px}\n#oniDock[data-desk] .od-sheet form{position:static!important;display:flex!important;inset:auto!important;width:100%!important;max-width:none;box-sizing:border-box;height:auto!important;min-height:46px;padding:3px 5px!important;margin:0!important;gap:4px;align-items:center;background:white;border:1px solid #c8d4c9;border-radius:24px;box-shadow:none;transform:none}\n#oniDock[data-desk] .od-sheet form input{min-width:0;flex:1;background:none;border:0;color:#233b2c;min-height:38px;font:inherit}\n#oniDock[data-desk] .od-sheet form button{min-height:36px;min-width:36px;border-radius:50%;padding:0;background:#eaf0e7}\n#oniDock[data-desk] .od-sheet .send{color:white;background:#345f48}\n#oniDock[data-desk] .od-sheet .answer{position:static!important;box-sizing:border-box;max-width:100%;max-height:220px!important;overflow:auto;margin:10px 0 4px!important;padding:10px 12px!important;background:#f0f5eb;border:0;border-radius:16px 16px 16px 5px;box-shadow:none}\n#oniDock[data-desk] .od-sheet .answer:empty{display:none!important}\n.od-suggestions,.od-tools,.od-foot,.od-links{gap:6px;flex-wrap:wrap}\n#oniDock[data-desk] .od-suggestions button,#oniDock[data-desk] .od-tools button,#oniDock[data-desk] .od-foot button,#oniDock[data-desk] .od-learn button{border-radius:18px;padding:5px 10px;background:#f1f4ee;font-size:13px}\n.od-suggestions,.od-tools{margin-top:6px}\n.od-section{justify-content:space-between;gap:8px;border-top:1px solid #e3e6dc;padding-top:10px;margin-top:11px}.od-section strong{font-size:16px}.od-section button{font-size:13px!important;padding:2px 6px}\n#oniDock[data-desk] .od-person{width:100%;min-height:52px;text-align:left;gap:10px;border-bottom:1px solid #edf0e8;padding:5px 3px}\n.od-avatar{display:grid;place-items:center;width:38px;height:38px;border-radius:14px;background:#e4efdf;color:#2d513c;font-weight:700;flex:none}.od-person:nth-child(even) .od-avatar{background:#eae5f5;color:#614a7a}\n.od-desc{flex:1;min-width:0;display:grid}.od-desc small,.od-person time,.od-message{font-size:12px;color:#54655a}.od-person time{align-self:center}.od-me{font-size:14px;color:#405749;white-space:pre-wrap;margin:8px 0 0;text-align:right}\n.od-segment{background:#edf0e8;border-radius:12px;padding:3px;margin:7px 0}.od-segment button{border-radius:10px;flex:1;min-height:34px!important}.od-segment button[aria-pressed=true]{color:white!important;background:#315e47!important}\n.od-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(45px,1fr));align-items:start}\n#oniDock[data-desk] a.od-link{display:grid;justify-items:center;gap:5px;text-align:center;font-size:12px;font-weight:650;padding:5px 0;line-height:1.3;word-break:keep-all}\n.od-link svg{padding:7px;border-radius:12px;background:var(--tint);color:var(--ink);box-sizing:content-box}\n.od-foot{border-top:1px solid #e3e6dc;margin-top:11px;padding-top:9px}.od-msg{margin:5px 0;font-size:13px}\n.od-learn{margin:10px 0}.od-learn textarea{width:100%;box-sizing:border-box;padding:8px;border-radius:8px;font:inherit}.od-learn article{border-top:1px solid #dde4da;padding:8px 0}.od-learn p{white-space:pre-wrap;overflow-wrap:anywhere}\n.od-thread{border-radius:18px;width:min(510px,calc(100vw - 16px));height:min(630px,calc(100dvh - 20px));inset:0;margin:auto;max-height:none;max-width:none}\n.od-thread[open]{display:flex;flex-direction:column}.od-thread header{display:flex;align-items:center;justify-content:space-between;padding:5px 12px;background:#f3f5ee}.od-thread button{padding:6px 12px;border:0;background:#e3ebe1;color:#2b493a;border-radius:9px;cursor:pointer}.od-thread iframe{width:100%;flex:1;min-height:0;border:0}\n@media(max-width:600px){#oniDock[data-desk] .od-sheet{inset:auto 0 0 0;margin:0 auto;width:100%;max-width:100%;border-radius:22px 22px 0 0;max-height:calc(95dvh - env(safe-area-inset-top));padding:14px 15px max(16px,env(safe-area-inset-bottom))}}\n@media(prefers-reduced-motion:no-preference){#oniDock[data-desk] #oniFab img{animation:od-hover 3.2s ease-in-out infinite}@keyframes od-hover{50%{transform:translateY(-3px)}}}\n";
    style.textContent += ".od-talk-list{height:auto;max-height:65dvh;width:min(390px,calc(100vw - 24px));padding:14px;overflow:auto}.od-talk-list .od-person{width:100%;gap:10px;text-align:left;background:transparent;min-height:52px}.od-talk-list [hidden]{display:none!important}.od-talk-list .od-count{color:white;background:#b82131}.od-connections{padding:16px;margin:16px 0;background:#f4f6ef;border-radius:14px}.od-connections summary{cursor:pointer;font-weight:700}";
    style.textContent += "/* The approved Oni sheet: quiet controls, one staff list, one workspace menu. */\n#oniDock[data-desk] .od-sheet{width:min(398px,calc(100vw - 24px));padding:20px 20px 12px;background:#fffdf7;border-color:#e4dfd2;border-radius:26px;color:#183e2e;box-shadow:0 12px 44px #213b2d24}\n#oniDock[data-desk] .od-sheet:before{content:'';display:block;width:42px;height:4px;border-radius:4px;background:#d7d7cd;margin:-7px auto 10px}\n.od-head{margin-bottom:12px;gap:9px}.od-head img{width:43px;height:50px}.od-head strong{font-size:21px;letter-spacing:-.4px}\n#oniDock[data-desk] .od-head button{background:transparent;width:40px;color:#304d3e}\n#oniDock[data-desk] .od-suggestions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:9px 0 15px}\n#oniDock[data-desk] .od-suggestions button{min-height:36px;padding:6px 8px;background:#f2f0e8;border-radius:20px;font-size:13px}\n#oniDock[data-desk] .od-section{border-top:1px solid #e6e1d5;padding-top:12px;margin-top:10px;min-height:37px}\n#oniDock[data-desk] .od-section strong{font-size:16px;letter-spacing:-.3px}\n#oniDock[data-desk] .od-section button{color:#315b44;font-size:12px;min-height:36px}\n#oniDock[data-desk] .od-section button:disabled{opacity:.5;cursor:default}\n#oniDock[data-desk] .od-person{min-height:67px;padding:8px 1px;gap:10px;border-bottom:1px solid #ece7db;cursor:pointer}\n#oniDock[data-desk] .od-person:last-child{border:0}\n#oniDock[data-desk] .od-person:hover,#oniDock[data-desk] .od-person:focus-visible{background:#f0f3e9;border-radius:12px}\n.od-avatar{width:41px;height:41px;border-radius:50%;font-size:18px;background:#e4ecdf}\n.od-avatar[data-style=flower]{background:#dde9ce}.od-avatar[data-style=lavender]{background:#e7dcf3;color:#78599e}\n.od-desc strong{font-size:15px;color:#23382c}.od-desc small{font-size:12px;color:#6c7168;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:220px}\n.od-person time{font-size:11px;color:#81867c;white-space:nowrap}.od-chevron{color:#8d9a8c;font-size:21px}\n#oniDock[data-desk] .od-links{grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;margin:9px 0}\n#oniDock[data-desk] a.od-link{min-height:72px;border:1px solid #eee8dd;border-radius:14px;background:#fdfbf6;padding:9px 1px 7px;font-size:10.5px;white-space:nowrap;box-shadow:0 2px 4px #18372808}\n.od-link svg{width:22px;height:22px;border-radius:11px;padding:6px}\n#oniDock[data-desk] .od-links[data-mode=test]{grid-template-columns:1fr 1fr}\n#oniDock[data-desk] .od-links[data-mode=test] a{font-size:13px;min-height:76px}\n#oniDock[data-desk] .od-segment{border:1px solid #e3dfd4;border-radius:22px;padding:3px;background:#f2f0e9;margin:6px 0}\n#oniDock[data-desk] .od-segment button{border-radius:20px;min-height:32px!important;font-size:13px}\n#oniDock[data-desk] .od-segment button[aria-pressed=true]{background:#23563d!important}\n#oniDock[data-desk] .od-foot{justify-content:center;padding-top:8px;margin-top:12px}\n#oniDock[data-desk] .od-foot button{font-weight:650;background:transparent;font-size:14px;padding:7px 12px}\n#oniDock[data-desk] .od-foot button:after{content:' ›';margin-left:8px}\n#oniDock[data-desk] .od-tools{margin:8px 0;padding:9px;border:1px solid #e6e1d5;background:#fffef9;border-radius:18px 18px 18px 5px;box-shadow:0 3px 10px #173b2010}\n#oniDock[data-desk] .od-tools button{padding:8px 12px;background:#f3f3ea;font-size:13px}\n.od-live-thread{background:#fffdf7;color:#183e2e;border-color:#e4dfd2;width:min(440px,calc(100vw - 20px));height:min(650px,calc(100dvh - 32px));box-shadow:0 14px 50px #19372826}\n.od-live-thread header{min-height:44px;border-bottom:1px solid #e6e1d5;background:#fffdf7;padding:4px 10px}\n.od-live-thread header strong{font-size:14px}.od-live-thread header button{font-size:12px;background:#eef2e8;border-radius:18px;min-height:36px}\n.od-message{font-size:12px;color:#647461;margin:10px 0}\n@media(max-width:600px){#oniDock[data-desk] .od-sheet{inset:auto 0 0;margin:0 auto;max-width:100%;width:100%;padding:16px 18px max(12px,env(safe-area-inset-bottom));border-radius:25px 25px 0 0;max-height:calc(93dvh - env(safe-area-inset-top))}.od-live-thread{inset:auto 0 0;margin:0 auto;width:100%;height:calc(93dvh - env(safe-area-inset-top));border-radius:24px 24px 0 0}.od-desc small{max-width:190px}}\n";
    style.textContent += "/* The same quiet palette as the chapters, without changing TALK routes or state. */\n#oniDock[data-desk] .od-sheet{width:min(370px,calc(100vw - 24px));padding:17px 18px 10px;border-radius:23px;background:#fffdf8;color:#263e34;box-shadow:0 10px 32px #233c2d20}\n#oniDock[data-desk] .od-head{margin-bottom:10px;gap:8px}\n#oniDock[data-desk] .od-head img{width:32px;height:40px}\n#oniDock[data-desk] .od-head strong{font-size:19px}\n#oniDock[data-desk] .od-suggestions{margin:8px 0 12px;gap:6px}\n#oniDock[data-desk] .od-suggestions button{background:#f0f3eb;font-size:12px;min-height:36px}\n#oniDock[data-desk] .od-section{padding-top:10px;margin-top:8px}\n#oniDock[data-desk] .od-section strong{font-size:14px}\n#oniDock[data-desk] .od-person{min-height:58px;padding:6px 1px;gap:10px}\n#oniDock[data-desk] .od-avatar{width:36px;height:36px;font-size:17px}\n#oniDock[data-desk] .od-desc strong{font-size:14px}\n#oniDock[data-desk] .od-desc small{max-width:195px}\n#oniDock[data-desk] .od-links{gap:4px;margin:9px 0}\n#oniDock[data-desk] a.od-link{border:0;background:transparent;box-shadow:none;min-height:64px;font-size:10.5px;padding:6px 0}\n#oniDock[data-desk] a.od-link:is(:hover,:focus-visible){background:#f0f3eb}\n#oniDock[data-desk] .od-link svg{padding:6px;width:20px;height:20px;border-radius:11px}\n#oniDock[data-desk] .od-segment{background:#eef1e7;border-color:#e3e6db}\n#oniDock[data-desk] .od-foot{margin-top:8px;padding-top:6px}\n#oniDock[data-desk] .od-foot button{font-size:13px}\n.od-live-thread{background:#fffdf8;box-shadow:0 10px 32px #233c2d20}\n@media(max-width:600px){#oniDock[data-desk] .od-sheet{width:calc(100% - 16px);max-width:390px;inset:auto 0 max(8px,env(safe-area-inset-bottom));margin-inline:auto;border-radius:23px;padding:15px 15px 10px;max-height:calc(94dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom))}}\n";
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


function oniPhrase(raw) {
  return String(raw).normalize('NFKC').trim().toLowerCase()
    .replace(/^온이(?:야|님)?[\s,，!！]*/u,'').replace(/[\s“”‘’"'?!.~,，？！]+/gu,'');
}

function oniMeaning(raw) {
  const compact = oniPhrase(raw);
  if (!compact) return null;
  if (/(?:무슨뜻|어떤뜻|뭐야|무슨말|무엇을의미|어떻게알아들|어떻게이해)/u.test(compact)) {
    const guides = data.files.filter(row => row.title === '온이 학습센터 · 내 자연어 모음' && row.folder === '프롬프트 서랍');
    const lines = guides.length === 1 ? String(guides[0].description || '').split(/\r?\n/u) : [];
    if (/^(?:내가말한)?꿀떡(?:이|은|란)?(?:무슨뜻|뭐야|어떤뜻)/u.test(compact)) {
      const rule = lines.find(line => line.startsWith('온이의 행동'));
      return {text:rule?.replace(/^온이의 행동\s*/u,'') || '지금 보시는 일에서 바로 쓸 수 있는 결과를 챙겨 드리는 거예요. 찾으신 자료면 원본을, 답장이면 초안을 드려요. 어느 건지 두 가지로 보이면 한 번 여쭤봐요.'};
    }
    const everyday = [
      '다음 → 방금 끝낸 일에서 이어갈 행동 하나를 찾는 말이에요.',
      '검수 → 직접 열어 보고, 필요하면 다시 조회해 결과를 확인하는 일이에요.',
      '복붙 → 그대로 복사해서 붙여 넣을 수 있는 완성 문장을 달라는 말이에요.',
      '이어가 → 마지막으로 확인한 일과 남은 일에서 계속하자는 말이에요.',
      '원본 찾아 → 지금 열 수 있는 자료에서 실제 원본을 찾아 달라는 뜻이에요.'
    ];
    for (const line of [...lines,...everyday]) {
      const parts = line.split(' → ');
      if (parts.length !== 2 || !parts[1].trim()) continue;
      for (const alias of parts[0].split(' / ')) {
        const word = oniPhrase(alias);
        if (!word) continue;
        const matched = ['', '내가','내말','여기서','내가말한'].some(prefix => {
          if (!compact.startsWith(prefix+word)) return false;
          return /^(?:(?:은|는|이|가|란|라고|이라고|라는말은|이란말은|라고하면|이라고하면))?(?:무슨뜻|어떤뜻|뭐야|무슨말|무엇을의미|어떻게알아들|어떻게이해)/u.test(compact.slice(prefix.length+word.length));
        });
        if (matched) return {text:parts[1]};
      }
    }
  }
  return null;
}

function oniWantsPreviousOriginal(raw) {
  return /^(?:(?:아까|방금|지금)(?:본|고른|찾은|찾았던|열어본)?(?:그)?(?:거|것|자료|파일|문서)?|[이그저](?:거|것|자료|파일|문서))(?:의|에|는|은|를)?(?:원본|링크|주소)(?:을|를)?(?:줘|보여줘|열어줘|찾아줘|부탁해|보여주세요|주세요)?$/u.test(oniPhrase(raw));
}

function oniFileOriginal(href) {
  if(typeof href!=='string' || !href.startsWith('#files/'))return null;
  const fileRoute=href.split('/').slice(0,2).join('/');
  const file=data.files.find(row=>row.id && routeUrl('files',row.id)===fileRoute);
  if (!file) return null;
  let url;
  try { url = new URL(file.url); } catch {}
  return {title:file.title, href, url:url && ['https:','http:'].includes(url.protocol) && !url.username && !url.password ? url.href : null};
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
    const avatar47=handle.querySelector('img');if(avatar47)avatar47.src='/myon-house/oni-leaf-14206659272be648.webp';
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
    const glyphs={
      chat:'M20 11a8 8 0 0 1-8 8H9l-5 3 1-6a8 8 0 1 1 15-5Z',
      work:'M3 8h18v12H3z M8 8V5h8v3 M3 12h18 M11 12v2h2v-2',
      shield:'M12 2 3.5 6v6c0 5 4 8 8.5 10 4.5-2 8.5-5 8.5-10V6z M8.5 12l2.3 2.3 4.7-5',
      home:'M2.5 11 12 3l9.5 8v10H15v-7H9v7H2.5z',
      teach:'M3 5h18v12H3z M12 17v4 M8 22l4-4 4 4 M7 13l3-3 3 2 4-4',
      pen:'M3 21l1-6L16 3q1-1 2 0l3 3q1 1 0 2L9 20z M14 5l5 5'
    };
    function icon(key){
      const ns='http://www.w3.org/2000/svg', svg=doc.createElementNS(ns,'svg'), path=doc.createElementNS(ns,'path');
      svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','22');svg.setAttribute('height','22');
      svg.setAttribute('aria-hidden','true');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');
      svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('stroke-linecap','round');
      path.setAttribute('d',glyphs[key]);svg.append(path);return svg;
    }
    plus.addEventListener('click',()=>{if(!menu.hidden)resetReference();},{signal});
    talk.addEventListener('click',resetReference,{signal});
    talk.replaceChildren(icon('chat'));talk.title='직원 TALK';
    const names={
      '업무센터':['업무센터','work','#ad7708'], '설계사허브':['설계사허브','shield','#2373af'],
      'WAVE ONE 본진':['웨이브온','home','#28734f'], '강의센터':['강의센터','teach','#ac5626'],
      '퍼스널 브랜딩센터':['브랜딩센터','pen','#8054a3']
    };
    for(const row of menu.querySelectorAll('.row')){
      const select=row.querySelector('.center-task button'),link=row.querySelector('a'),job=row.querySelector('.oni-job');
      if(!select||!link||!job)continue;
      const [label,symbol,color]=names[select.textContent.trim()];
      select.setAttribute('aria-label',label+'에 대해 온이에게 묻기');select.title=select.getAttribute('aria-label');
      select.replaceChildren(icon(symbol));link.textContent=label;link.setAttribute('aria-label',label+' 열기');
      row.style.setProperty('--center-ink',color);row.replaceChildren(select,link);
      select.addEventListener('click',()=>{
        const chip=dock.querySelector('.chip');
        if(chip&&!chip.hidden)chip.textContent=label+' ×';
        status(label+'에서 무엇을 할까요?');answer.append(job);
      },{signal});
      link.addEventListener('click',closeMenu,{signal});
    }

    // The embedded room list belongs to the staff app. Keep its account, unread counts and reply composer intact.
    const staff=doc.getElementById('staffTalk');
    let layoutTalk=()=>{};
    if(staff){
      staff.dataset.oniTalk='';
      const head=staff.querySelector('.talk-head'),external=head.querySelector('a'),dismiss=head.querySelector('button');
      external.textContent='↗';external.title='웨이브온에서 직원 TALK 열기';external.setAttribute('aria-label',external.title);
      dismiss.textContent='×';dismiss.title='직원 TALK 닫기';
      const expand=doc.createElement('button');expand.type='button';head.append(expand);
      let large=false;
      layoutTalk=()=>{
        if(!staff.open)return;
        const r=talk.getBoundingClientRect(),vv=win.visualViewport;
        const w=vv?.width||win.innerWidth,h=vv?.height||win.innerHeight,x=vv?.offsetLeft||0,y=vv?.offsetTop||0;
        const width=Math.max(1,Math.min(w-16,large?510:285));
        const above=r.top-y-10,below=y+h-r.bottom-10;
        const height=Math.max(1,Math.min(h-16,large?590:Math.min(252,Math.max(183,above,below))));
        const left=Math.max(x+8,Math.min(x+w-width-8,large?x+(w-width)/2:r.right-width+12));
        const top=Math.max(y+8,Math.min(y+h-height-8,large?y+(h-height)/2:above>=height||above>=below?r.top-height-5:r.bottom+5));
        for(const [k,v] of Object.entries({left,top,width,height}))staff.style.setProperty('--talk-'+k,v+'px');
        expand.textContent=large?'↙':'⤢';expand.setAttribute('aria-label',large?'대화창 줄이기':'대화창 크게 보기'); expand.title=expand.getAttribute('aria-label');expand.setAttribute('aria-expanded',String(large));
      };
      expand.onclick=()=>{large=!large;layoutTalk();};
      talk.addEventListener('click',()=>{closeMenu();answer.hidden=true;large=false;layoutTalk();},{signal});
      staff.addEventListener('close',()=>{delete staff.dataset.connected;large=false;talk.setAttribute('aria-expanded','false');},{signal});
      talk.addEventListener('click',()=>talk.setAttribute('aria-expanded',String(staff.open)),{signal});
      win.addEventListener('message',e=>{
        const frame=staff.querySelector('iframe');
        if(frame&&e.source===frame.contentWindow&&e.origin===new URL(frame.src).origin&&e.data==='wd-talk-ready')staff.dataset.connected='';
      },{signal});
      staff.addEventListener('click',e=>{
        if(e.target!==staff)return;
        const r=staff.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss.click();
      },{signal});
      for(const type of ['resize','scroll'])win.visualViewport?.addEventListener(type,layoutTalk,{signal});
      win.addEventListener('resize',layoutTalk,{signal});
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
    // Share the authenticated main app's dictionary and search with both composers.
    let reference = null, lessonClue = null, requestNumber = 0;
    function resetReference(){requestNumber++;reference=null;lessonClue=null;}
    function scope(){
      return [location.hash, inHouse ? win.location.hash : '', inHouse ? doc.body?.dataset.scene : ''].join('|');
    }
    function languageSubmit(event) {
      const panel = inHouse && event.target.matches('#oniDialog[open] #oniPanel form.chat-composer');
      if (event.target !== form && !panel) return;
      const box = panel ? event.target.querySelector('input') : input;
      if (!box || !box.value.trim() || event.isComposing || !active()) return;
      const id = ++requestNumber, author = owner, screen = scope();
      const previous = reference?.screen === screen && reference.author === author ? reference.items : null;
      reference = null;
      if (typeof myonState === 'undefined' || myonState.owner !== author || typeof data === 'undefined' ||
          !Array.isArray(data.files) || typeof oniLookupIntent !== 'function' || typeof oniOriginals !== 'function') return;
      const session = myonState.generation;
      const valid = () => active() && owner === author && myonState.owner === author &&
        myonState.generation === session && scope() === screen && id === requestNumber;
      const raw = box.value.trim(), compact = oniPhrase(raw);
      const meaning = oniMeaning(raw);
      const wantsFile = oniWantsPreviousOriginal(raw);
      const resume = /^(?:이어가|이어서해줘|이어서보자)$/u.test(compact);
      const next = compact === '다음';
      const question = raw.replace(/^온이(?:야|님)?[\s,，!！]*/u,'').trim();
      const pending=lessonClue;lessonClue=null;
      const clue=pending?.author===author && pending.screen===screen && pending.panel===!!panel &&
        !meaning&&!wantsFile&&!resume&&!next&&question.length<=65&&
        !/가자|열어|찾아|검색|보여|해줘|써줘|우편함|우체통|퇴근보고|토크|TALK|그만|취소|다음|고마|안녕|원본 줘|센터|무슨 뜻/i.test(question);
      const lookup = clue ? {kind:'find',query:question+' 교안'} : resume ? {kind:'resume'} : oniLookupIntent(question);
      if (!meaning && !wantsFile && !next && !resume &&
          (!lookup || (inHouse && !clue && !/자료|교안|사진|파일|문서|자연어|꿀떡|작업|업무일지|콘텐츠/.test(compact)))) return;
      event.preventDefault();event.stopImmediatePropagation();
      closeMenu();box.value='';box.dispatchEvent(new win.Event('input',{bubbles:true}));
      const withinChat = panel && typeof win.speakLine === 'function' && typeof win.paintOni === 'function';
      if (withinChat) win.speakLine('me',raw);
      function reply(message,actions=[]) {
        if (!valid()) return;
        if (withinChat) {
          win.speakLine('oni',message,actions.map(({label,run,url})=>({label,run(){
            if(valid()){if(url)win.open(url,'_blank','noopener,noreferrer');else run();}
          }})));
          win.paintOni();return;
        }
        status(message);
        for(const {label,run,url} of actions){
          const control=doc.createElement(url?'a':'button');
          if(url){control.href=url;control.target='_blank';control.rel='noopener noreferrer';}
          else control.type='button';
          control.textContent=label;
          control.addEventListener('click',e=>{if(!valid()){e.preventDefault();return;}if(run)run();});
          answer.append(control);
        }
        fit();
      }
      function visit(href){
        if(!valid()||typeof href!=='string'||!/^#[a-z0-9-]+(?:\/[^\r\n]*)?$/u.test(href))return;
        backToApp();
        if(inHouse){if(withinChat && typeof win.leaveFor==='function')win.leaveFor(()=>win.frameElement.myonHouse.navigate(href));else win.frameElement.myonHouse.navigate(href);}
        else location.hash=href;
      }
      function original(item) {
        if(!valid())return;
        const file=oniFileOriginal(item.href);
        if(file?.url) reply('등록해 둔 원본이에요.',[{label:file.title+' · 원본 열기',url:file.url}]);
        else reply(file?'등록한 외부 원본 주소가 없어요.':'마이온에 보관한 기록이에요.',[{label:item.title,run:()=>visit(item.href)}]);
      }
      if(meaning){reply(meaning.text);return;}
      const here=!inHouse && oniFileOriginal(location.hash);
      if(wantsFile){
        if(previous?.length>1)reply('어느 자료의 원본을 드릴까요?',previous.map(i=>({label:i.title,run:()=>original(i)})));
        else if(previous?.length===1)original(previous[0]);
        else if(here)original(here);
        else reply('어떤 자료일까요? 제목에서 기억나는 말 하나만 알려주세요.');
        return;
      }
      if(next||resume){
        if(here){reply('지금 보고 있는 자료는 “'+here.title+'”예요.',[{label:'원본 보기',run:()=>original(here)}]);return;}
        if(previous?.length){reference={author,screen,items:previous};reply('이어서 볼 기록을 골라주세요.',previous.map(i=>({label:i.title,run:()=>visit(i.href)})));return;}
        if(next){reply('어느 일의 다음 단계일까요? 하던 일이나 자료 이름 하나만 말씀해 주세요.');return;}
      }
      const lesson=!!clue || /교안/.test(lookup?.query||'');
      const asked=clue?pending.question:raw;
      function offerAi(message){
        const enabled=typeof oniOptions==='function' && oniOptions().ai && typeof myonHouseAnswer==='function';
        const prompt=clue?asked+'\n추가 단서: '+raw:raw;
        reply(message,enabled?[{label:'AI와 이어서 묻기',run:async()=>{
          if(!valid())return;
          reply('AI의 답을 기다리고 있어요.');
          try{const result=await myonHouseAnswer(prompt);reply(result.answer);}
          catch{reply('지금 AI 답변을 받지 못했어요. 단서를 바꿔 다시 찾아볼까요?');}
        }}]:[]);
      }
      reply('마이온에 등록한 기록을 찾고 있어요.');
      Promise.resolve().then(()=>valid()?oniOriginals(lookup,raw):null).then(result=>{
        if(!valid()||!result)return;
        const items=result.items.slice(0,5).map(({title,href})=>({title,href}));
        reference={author,screen,items};
        if(lesson){
          if(items.length===1){
            const item=items[0], file=oniFileOriginal(item.href);
            reply('“'+item.title+'”을 찾았어요.',[file?.url?{label:'교안 열기 ↗',url:file.url}:{label:'교안 열기',run:()=>visit(item.href)}]);return;
          }
          if(items.length>1 || (!result.partial && !clue && /^(?:지난번|최근|그|강의)?교안$/.test(oniPhrase(lookup.query)))){
            lessonClue={author,screen,question:asked,panel:!!panel};
            reply('어떤 강의였나요? 주제 한 단어도 좋아요.',items.map(i=>({label:i.title,run:()=>original(i)})));return;
          }
          offerAi(result.partial?'일부 기록을 조회하지 못했어요.':'이 단서로는 교안을 찾지 못했어요.');return;
        }
        reply(items.length?'이어서 볼 기록을 골라주세요.':result.partial?'일부 기록을 조회하지 못했어요.':'이 말로 찾은 기록이 없어요.',
          items.map(i=>({label:i.title,run:()=>visit(i.href)})));
      }).catch(()=>lesson?offerAi('자료를 조회하지 못했어요.'):reply('자료를 조회하지 못했어요. 잠시 뒤 다시 찾아볼까요?'));
    }
    form.addEventListener('submit',languageSubmit,{capture:true,signal});
    if(inHouse)doc.addEventListener('submit',e=>{if(e.target.matches('#oniPanel form.chat-composer'))languageSubmit(e);},{capture:true,signal});
    win.addEventListener('hashchange',resetReference,{signal});
    win.addEventListener('popstate',resetReference,{signal});
    window.addEventListener('myon-leaving-account',()=>{resetReference();answer.replaceChildren();answer.hidden=true;},{signal});
    form.addEventListener('submit',e=>{
      if(e.isComposing || !active())return;
      const words=input.value.trim().replace(/^온이(?:야|님)?[ ,!]*/u,'').replace(/[\s?!.~,]/gu,'');
      const travel=words.toLowerCase().match(/^(?:그럼|이제|지금|우리)*(본진|웨이브온|waveone(?:본진)?|(?:wd)?업무센터|설계사허브(?:test|테스트)?|내허브|강의센터|(?:퍼스널)?브랜딩센터)(?:으로|로|에|을|를)?(?:좀)?(?:가자|가요|가줘|가주세요|갈래|열자|열어(?:줘|주세요)?|데려(?:다)?(?:줘|주세요)|이동(?:해줘|하자))$/u);
      if(travel){
        const word=travel[1];
        const label=/허브/.test(word)?'설계사허브':/본진|웨이브온|waveone/.test(word)?'WAVE ONE 본진':/브랜딩/.test(word)?'퍼스널 브랜딩센터':word.replace(/^wd/,'');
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
    // One launcher for both the house and the main workspace; reuse the original composer and room.
    dock.dataset.desk='';
    const sheet=doc.createElement('dialog');sheet.className='od-sheet';sheet.id='oniDeskSheet';
    sheet.setAttribute('aria-label','온이와 업무');dock.append(sheet);
    function node(tag,cls,text,parent){
      const el=doc.createElement(tag);if(cls)el.className=cls;
      if(text)el.textContent=text;if(parent)parent.append(el);return el;
    }
    function button(label,parent,fn){
      const b=node('button','',label,parent);b.type='button';b.addEventListener('click',fn,{signal});return b;
    }
    const head=node('header','od-head','',sheet);
    head.append(handle.querySelector('img').cloneNode());
    node('strong','','온이',head);
    const closeSheet=()=>{if(sheet.open)sheet.close();};
    button('×',head,closeSheet).setAttribute('aria-label','온이 닫기');
    const lastWords=node('p','od-me','',sheet);lastWords.hidden=true;
    sheet.append(form);
    const extra=node('div','od-tools','',sheet);extra.hidden=true;extra.id='oniExtraTools';
    sheet.append(answer);
    const suggestions=node('div','od-suggestions','',sheet);
    const submitWords=words=>{
      if(!active())return;input.value=words;input.dispatchEvent(new win.Event('input',{bubbles:true}));form.requestSubmit();
    };
    button('업무일지 쓰자',suggestions,()=>submitWords('업무일지 쓰자'));
    button('자료 찾아줘',suggestions,()=>{input.value='';input.placeholder='자료 이름이나 기억나는 말을 적어주세요';input.focus();});
    const talkSheet=sheet;
    const showTalk=()=>{
      if(!active())return;
      if(!sheet.open)sheet.showModal();
      handle.setAttribute('aria-expanded','true');
      syncRooms();pollRooms();paintPeople();
    };
    sheet.dataset.approvedLayout='20261204';
    const talkHead=node('div','od-section','',talkSheet);node('strong','','직원 TALK',talkHead);
    talkHead.setAttribute('aria-label','직원 TALK');
    const roomsBox=node('div','od-people','',talkSheet);
    const selectPeople=button('✎ 새 대화',talkHead,()=>openThread(null,'','new'));
    selectPeople.setAttribute('aria-label','새 대화');
    const reportButton=doc.querySelector('#oniDock .oni-report-notice');
    let reportAction=null;
    if(reportButton){
      const openReport=()=>{const peer=peers.find(p=>p.report);if(peer)openThread(peer,'');else showTalk();};
      reportAction=button('퇴근보고 읽기',roomsBox,openReport);
      reportButton.addEventListener('click',e=>{if(active()){e.preventDefault();e.stopImmediatePropagation();openReport();}},{capture:true,signal});
    }
    const people=node('div','','',roomsBox);
    const fallback=button('직원 TALK 다시 연결',roomsBox,reconnectTalk);
    function reconnectTalk(){
      if(!active())return;
      clearInterval(timer);clearTimeout(deadline);receiver?.remove();receiver=null;
      talkStatus='확인 중';
      connection='대화 목록을 다시 확인하고 있어요.';
      paintPeople();
      syncRooms();
      pollRooms();
    }
    const message=node('p','od-message','대화 목록을 확인하고 있어요.',roomsBox);
    const roomDocument=document;
    const connections=node('details','od-connections','',null);
    function mountConnections(){
      if(!active()){connections.remove();return;}
      const room=roomDocument.querySelector('.oni-page');
      if(room && connections.parentElement!==room)room.append(connections);
    }
    const roomObserver=new MutationObserver(mountConnections);
    roomObserver.observe(roomDocument.body,{childList:true,subtree:true});
    signal.addEventListener('abort',()=>{roomObserver.disconnect();connections.remove();},{once:true});
    const connectionHint=button('온이의 방에서 연결 확인',roomsBox,()=>{
      talkSheet.close();connections.open=true;visitNative('#oni');
    });
    connectionHint.hidden=true;
    node('summary','','연결 관리',connections);
    const myonStatus=node('p','','마이온 · 로그인됨',connections);
    const googleStatus=node('p','','Google 일정·할 일·Drive · 상태 확인 중',connections);
    const staffStatus=node('p','','직원 TALK · 상태 확인 중',connections);
    button('연결 상태 다시 확인',connections,reconnectTalk);
    function paintConnections(){
      let connected=false;
      try {
        connected=typeof myonHasGoogleAccess==='function' &&
          typeof myonState!=='undefined' && myonHasGoogleAccess(owner,myonState.driveToken);
      } catch {}
      myonStatus.textContent='마이온 · '+(active()?'로그인됨':'로그인 필요');
      googleStatus.textContent='Google 일정·할 일·Drive · '+(connected?'기존 Google 연결 확인':'Google 연결 확인 필요');
      staffStatus.textContent='직원 TALK · '+talkStatus;
    }
    connections.addEventListener('toggle',paintConnections,{signal});
    const workHeader=node('div','od-section','',sheet);node('strong','','업무 바로가기',workHeader);
    const segment=node('div','od-segment','',sheet);
    const links=node('div','od-links','',sheet);
    const production=[
      ['업무센터','work','#946400','#fff1bd','https://admin.wdwave.kr/wd-work-center.html'],
      ['설계사허브','shield','#24699a','#deeffc','https://pro.wdwave.kr/'],
      ['웨이브온','home','#326c49','#dfefdf','https://admin.wdwave.kr/'],
      ['강의센터','teach','#a25324','#fae6d5','https://admin.wdwave.kr/lecture_center.html'],
      ['브랜딩센터','pen','#744799','#f0e4f7','https://admin.wdwave.kr/consulting_center_app.html']
    ];
    const tests=[
      ['업무센터 TEST',...production[0].slice(1,4),'https://admin.wdwave.kr/wd-work-center-test.html'],
      ['설계사허브 TEST',...production[1].slice(1,4),'https://admin.wdwave.kr/wd-insurance-hub-test.html'],
      ['강의센터 TEST',...production[3].slice(1,4),'https://admin.wdwave.kr/wd-lecture-center-test.html'],
      ['브랜딩센터 TEST',...production[4].slice(1,4),'https://admin.wdwave.kr/wd-personal-branding-center-test.html']
    ];
    const liveTab=button('운영본',segment,()=>showLinks(false));
    const testTab=button('TEST 작업실',segment,()=>showLinks(true));
    function showLinks(test){
      links.replaceChildren();
      liveTab.setAttribute('aria-pressed',String(!test));testTab.setAttribute('aria-pressed',String(test));
      links.dataset.mode=test?'test':'live';
      for(const [label,glyph,ink,tint,href] of test?tests.slice(0,2):production){
        const a=node('a','od-link','',links);a.href=href;a.target='_blank';a.rel='noopener noreferrer';
        a.style.setProperty('--ink',ink);a.style.setProperty('--tint',tint);a.append(icon(glyph),doc.createTextNode(label));
      }
    }
    showLinks(false);
    function visitNative(href){
      closeSheet();backToApp();if(!active())return;
      if(inHouse)win.frameElement.myonHouse.navigate(href);else window.location.hash=href;
    }
    const foot=node('div','od-foot','',sheet);
    button('온이의 방',foot,()=>visitNative('#oni'));
    button('현관 우편함',extra,()=>{closeSheet();backToApp();window.dispatchEvent(new CustomEvent('myon-house-native-destination',{detail:'mailbox'}));});
    if('documentPictureInPicture' in window){
      button('PC 위에 띄우기',extra,()=>{closeSheet();floatButton.click();});
    }
    button('자료실에서 고르기',extra,()=>visitNative('#files'));
    button('업무 공간 고르기',extra,()=>{extra.hidden=true;plus.textContent='+';plus.setAttribute('aria-expanded','false');workHeader.scrollIntoView({block:'nearest'});liveTab.focus();});
    plus.setAttribute('aria-controls',extra.id);
    plus.onclick=()=>{extra.hidden=!extra.hidden;plus.setAttribute('aria-expanded',String(!extra.hidden));plus.textContent=extra.hidden?'+':'×';};
    const badge=node('span','od-count','',handle);badge.hidden=true;
    const host=win.location.origin;
    const endpoint='/myon-house/home-9db6af4c5a1c49c4.html?surface=';
    let talkStatus='확인 중';
    let receiver=null, peers=[], displayed='', timer=0, deadline=0, connection='직원 대화를 확인하고 있어요.',thread=null, threadFrame=null, threadPeer='',threadDraft='', closeTimer=0,threadReady=false,threadView='',threadGroup=false;
    const cap=n=>n>99?'99+':String(n);
    function paintPeople(){
      if(reportAction)reportAction.hidden=reportButton.hidden;
      const count=peers.reduce((n,p)=>n+p.unread,0);
      badge.hidden=count===0&&(!reportButton||reportButton.hidden);
      badge.textContent=count?cap(count):'•';
      handle.setAttribute('aria-label',count?'온이 열기 · 안 읽은 톡 '+cap(count)+'개':badge.hidden?'온이 열기':'온이 열기 · 안 읽은 퇴근보고');
      fallback.hidden=talkStatus!=='연결 확인 필요';connectionHint.hidden=fallback.hidden;selectPeople.disabled=talkStatus!=='연결됨';
      message.textContent=connection;message.hidden=!connection;
      paintConnections();
      const signature=JSON.stringify(peers);if(signature===displayed)return;
      displayed=signature;people.replaceChildren();
      for(const p of peers){
        const b=button('',people,()=>openThread(p,''));b.className='od-person';
        const avatar=node('span','od-avatar',p.group?'👥':p.name==='박수진'?'🌼':p.name==='김민아'?'민':Array.from(p.name)[0],b);
        avatar.dataset.style=p.group?'group':p.name==='박수진'?'flower':p.name==='김민아'?'lavender':'default';
        const desc=node('span','od-desc','',b);node('strong','',p.name,desc);
        node('small','',p.group?'단체 대화 · '+p.members+'명':p.report?'퇴근보고를 올렸어요.':p.unread?'새 메시지가 있어요.':'1:1 대화',desc);
        if(p.time && Number.isFinite(Date.parse(p.time))){
          node('time','',new Date(p.time).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Seoul'}),b);
        }
        if(p.unread)node('span','od-count',cap(p.unread),b);
        node('span','od-chevron','›',b).setAttribute('aria-hidden','true');
      }
    }
    function endThread(reopen=true){
      clearTimeout(closeTimer);
      if(thread){thread.close();thread.remove();}
      thread=null;threadFrame=null;threadReady=false;threadPeer='';threadDraft='';threadView='';threadGroup=false;if(active()){pollRooms();if(reopen)showTalk();}
    }
    function openThread(peer,draft,view=''){
      if(thread||!active()||(peer&&!peers.some(p=>p.peer===peer.peer))||(!peer&&!['new','list'].includes(view)))return;
      backToApp();
      closeSheet();styles(document);
      thread=node('dialog','od-thread od-live-thread','',document.body);thread.setAttribute('aria-label',peer?peer.name+'와의 TALK':'직원 TALK 새 대화');
      const bar=node('header','','',thread);node('strong','','직원 TALK',bar);
      const leave=()=>{
        if(!threadFrame||!threadReady){endThread();return;}
        threadFrame.contentWindow.postMessage({type:'myon-oni-talk',kind:'close'},host);
      };
      const exit=button('온이로 돌아가기',bar,leave);
      thread.addEventListener('cancel',e=>{e.preventDefault();leave();});
      threadPeer=peer?.peer||'';threadDraft=draft;threadView=view;threadGroup=!!peer?.group;
      threadFrame=node('iframe','','',thread);threadFrame.title=peer?peer.name+'와의 기존 대화':'직원 TALK와 새 대화';threadFrame.referrerPolicy='no-referrer';
      thread.showModal();threadFrame.src=endpoint+'oni-thread';
      closeTimer=setTimeout(()=>{if(thread&&!threadReady){exit.textContent='연결 닫기';}},16000);
    }
    function pollRooms(){
      if(!active()||document.hidden||thread||!receiver)return;
      receiver.contentWindow.postMessage({type:'myon-oni-talk',kind:'poll'},host);
    }
    function syncRooms(){
      if(!active()||document.hidden){
        clearInterval(timer);clearTimeout(deadline);receiver?.remove();receiver=null;talkStatus='확인 중';peers=[];displayed='';people.replaceChildren();connection='';paintPeople();
        if(!active()){endThread(false);closeSheet();connections.remove();}return;
      }
      if(receiver)return;
      receiver=node('iframe','','',document.body);receiver.title='직원 TALK 안 읽은 수 확인';receiver.hidden=true;receiver.referrerPolicy='no-referrer';
      receiver.dataset.oniRoster='';receiver.onload=pollRooms;receiver.src=endpoint+'oni-roster';timer=setInterval(pollRooms,60000);
      deadline=setTimeout(()=>{if(!peers.length){talkStatus='연결 확인 필요';connection='대화 목록이 아직 연결되지 않았어요.';paintPeople();}},16000);
    }
    window.addEventListener('message',e=>{
      const data=e.data;
      if(e.origin!==host||data?.type!=='myon-oni-talk'||!active())return;
      if(threadFrame && e.source===threadFrame.contentWindow){
        if(data.kind==='ready'){threadReady=true;threadFrame.contentWindow.postMessage({type:'myon-oni-talk',kind:'open',peer:threadPeer,draft:threadDraft,view:threadView,group:threadGroup},host);}
        if(data.kind==='opened'){clearTimeout(closeTimer);threadDraft='';} if(data.kind==='unavailable')threadReady=false;
        if(data.kind==='back')endThread();
        return;
      }
      if(!receiver||e.source!==receiver.contentWindow)return;
      if(data.kind==='ready')pollRooms();
      if(data.kind==='rooms' && Array.isArray(data.peers)){
        clearTimeout(deadline);
        peers=data.peers.filter(p=>p && /^[a-f\d-]{36}$/i.test(p.peer)&&typeof p.name==='string'&&p.name.length<=100&&Number.isSafeInteger(p.unread)&&p.unread>=0&&(!p.group||(Number.isSafeInteger(p.members)&&p.members>=2)))
          .sort((a,b)=>Number(b.unread>0)-Number(a.unread>0)||a.name.localeCompare(b.name,'ko'));
        talkStatus='연결됨';
        connection=data.partial===true?'단톡 목록을 불러오지 못했어요. 잠시 뒤 다시 확인할게요.':peers.length?'':'대화할 직원이 아직 없어요.';paintPeople();
      }else if(data.kind==='unavailable'){
        clearTimeout(deadline);peers=[];talkStatus='연결 확인 필요';connection='직원 TALK를 연결하지 못했어요.';paintPeople();
      }
    },{signal});
    const observeNotice=new MutationObserver(paintPeople);
    if(reportButton)observeNotice.observe(reportButton,{attributes:true,attributeFilter:['hidden']});
    const observePage=new MutationObserver(()=>{syncRooms();mountConnections();});
    observePage.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    observePage.observe(inHouse?doc.body:parent,{attributes:true,attributeFilter:['data-scene','hidden','inert']});
    document.addEventListener('visibilitychange',syncRooms,{signal});
    win.addEventListener('pageshow',syncRooms,{signal});
    const resetDesk=()=>{
      clearInterval(timer);clearTimeout(deadline);endThread(false);receiver?.remove();receiver=null;
      peers=[];displayed='';people.replaceChildren();badge.hidden=true;input.value='';lastWords.textContent='';closeSheet();clearStudy();
    };
    window.addEventListener('myon-leaving-account',resetDesk,{signal});
    signal.addEventListener('abort',()=>{observeNotice.disconnect();observePage.disconnect();resetDesk();},{once:true});
    function openOni(e){
      e.preventDefault();if(!active())return;
      if(sheet.open){closeSheet();return;}
      form.hidden=false;extra.hidden=true;plus.textContent='+';plus.setAttribute('aria-expanded','false');
      handle.setAttribute('aria-expanded','true');sheet.showModal();sheet.querySelector('.od-head button').focus({preventScroll:true});
      syncRooms();pollRooms();paintPeople();
    }
    handle.onclick=openOni;
    talk.onclick=showTalk;
    talk.setAttribute('aria-controls',sheet.id);
    handle.setAttribute('aria-haspopup','dialog');handle.setAttribute('aria-controls',sheet.id);handle.setAttribute('aria-expanded','false');handle.title='온이 열기 · 끌어서 위치 이동';
    sheet.addEventListener('close',()=>{handle.setAttribute('aria-expanded','false');extra.hidden=true;},{signal});
    sheet.addEventListener('click',e=>{if(e.target===sheet){const b=sheet.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeSheet();}},{signal});
    win.addEventListener('hashchange',()=>{closeSheet();talkSheet.close();mountConnections();},{signal});
    const study=node('section','od-learn','',sheet);study.hidden=true;
    button('학습할 질문',extra,()=>{if(study.hidden)drawStudy();else study.hidden=true;});
    const tag='온이 학습 질문';
    const questions=()=>{
      if(!active() || typeof myonState==='undefined'||myonState.owner!==owner||typeof readForWrite!=='function')return [];
      return readForWrite().files.filter(row=>row.oniStudy===tag).sort((a,b)=>(b.updated||'').localeCompare(a.updated||''));
    };
    function clearStudy(){study.hidden=true;study.replaceChildren();}
    function saveQuestion(raw){
      const q=raw.trim();if(!q || !active()||myonState.owner!==owner)return;
      try{
        const found=questions().find(r=>oniPhrase(r.title)===oniPhrase(q));
        if(!found){
          persist('files',{id:crypto.randomUUID(),date:new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date()),
            kind:'문서',folder:'프롬프트 서랍',title:q,description:'',oniStudy:tag,oniStage:'검토 대기'},null);
        }
        status(found?'이미 학습함에 있는 질문이에요.':'온이의 방에 학습할 질문을 담았어요.');drawStudy();
      }catch{status('학습함에 저장하지 못했어요. 다시 확인해 주세요.');}
    }
    function drawStudy(){
      if(!active())return;
      study.hidden=false;study.replaceChildren();node('strong','','온이의 방 · 학습할 질문',study);
      let rows;
      try{rows=questions();}catch{node('p','','저장된 질문을 다시 열어 주세요.',study);return;}
      if(!rows.length)node('p','','아직 모아 둔 질문이 없어요.',study);
      for(const row of rows){
        const item=node('article','','',study);node('strong','',row.title,item);
        node('p','',row.oniStage||'검토 대기',item);
        const reply=node('textarea','','',item);reply.placeholder='협업방에서 검토한 답변';reply.value=row.description||'';reply.maxLength=2000;
        reply.setAttribute('aria-label',row.title+'에 대한 답변');
        const output=node('p','od-msg','',item);let tested='';
        button('답변 시험',item,()=>{tested=reply.value.trim();output.textContent=tested||'시험할 답변을 입력해 주세요.';});
        button('승인 후 반영',item,()=>{
          if(!active()||!tested||tested!==reply.value.trim()){output.textContent='현재 답변을 먼저 시험해 주세요.';return;}
          try{persist('files',{...row,description:tested,oniStage:'반영 완료'},row);drawStudy();}
          catch{output.textContent='기록이 바뀌었어요. 학습함을 다시 열어 주세요.';}
        });
      }
      button('협업방에서 검토',study,()=>{closeSheet();backToApp();window.dispatchEvent(new CustomEvent('myon-house-native-destination',{detail:'collab'}));});
      study.scrollIntoView({block:'nearest'});
    }
    let lastQuestion='';
    const studyOffer=button('학습할 질문에 담기',suggestions,()=>saveQuestion(lastQuestion));studyOffer.hidden=true;
    const watchAnswer=new MutationObserver(()=>{
      const text=answer.textContent;
      studyOffer.hidden=!(lastQuestion&&!answer.hidden&&/찾지 못|찾은 기록이 없|못 찾|확인하지 못|어느 기록|다시 찾아|더 들려|단서|말씀해 주세요|질문만 AI|어떤 자료|모르겠/.test(text));
    });
    watchAnswer.observe(answer,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
    signal.addEventListener('abort',()=>watchAnswer.disconnect(),{once:true});
    function showShare(file,peer){
      if(!file?.url||!peer)return;
      status(peer.name+'에게 보낼 자료예요. '+file.title);
      button('기존 TALK에서 확인하고 보내기',answer,()=>openThread(peer,file.title+'\n'+file.url));
    }
    sheet.addEventListener('submit',ev=>{
      if(ev.target!==form||ev.isComposing||!active()||!input.value.trim())return;
      const words=input.value.trim(), compact=oniPhrase(words);
      lastQuestion=words;lastWords.textContent=words;lastWords.hidden=false;clearStudy();studyOffer.hidden=true;
      const matches=peers.filter(p=>compact.includes(p.name)||(p.name.length>2 && compact.includes(Array.from(p.name).slice(1).join(''))));
      const picked=matches.length===1?matches[0]:null;
      const share=/보내줘|공유해줘|전달해줘/.test(compact);
      const travel=compact.match(/^(?:이제|그럼|지금|우리)*(업무센터|설계사허브|웨이브온|본진|강의센터|브랜딩센터)(테스트|test)?(?:으로|로|에)?(?:가자|열어줘|데려가줘)$/);
      const stop=()=>{ev.preventDefault();ev.stopImmediatePropagation();input.value='';input.dispatchEvent(new win.Event('input',{bubbles:true}));};
      if(travel){
        stop();showLinks(!!travel[2]);const list=travel[2]?tests:production;
        const dest=list.find(c=>c[0].split(' ')[0]===(travel[1]==='본진'?'웨이브온':travel[1]));
        if(dest){status(dest[0]+'를 열까요?');const a=node('a','',dest[0]+' 열기 ↗',answer);a.href=dest[4];a.target='_blank';a.rel='noopener noreferrer';}else status('이 공간의 TEST 입구를 확인해 주세요.');
        return;
      }
      if(share && matches.length>1){stop();status('받는 사람 한 명의 이름을 다시 말씀해 주세요.');return;}
      if(share && picked){
        stop();
        const items=reference?.author===owner&&reference.screen===scope()?reference.items:[];
        const files=items.map(i=>oniFileOriginal(i.href)).filter(f=>f?.url);
        if(files.length===1)showShare(files[0],picked);
        else if(files.length){status('어느 자료를 보낼까요?');for(const f of files)button(f.title,answer,()=>showShare(f,picked));}
        else status('먼저 공유할 자료를 찾아주세요. 받는 사람과 원본 링크를 확인하고 보내요.');
        return;
      }
      if(/^(?:온이의방|학습함|학습할질문)(?:을|에)?(?:열어줘|가자|보여줘)?$/.test(compact)){stop();drawStudy();return;}
      let learned;try{learned=questions().find(r=>r.oniStage==='반영 완료'&&oniPhrase(r.title)===compact);}catch{}
      if(learned){stop();status(learned.description);return;}
      if(/업무일지(?:를)?(?:쓰자|써줘|작성하자|적자)$/.test(compact))closeSheet();
    },{capture:true,signal});
    const roomRoot=!inHouse&&document.getElementById('view');
    if(roomRoot){
      const installStudy=()=>{
        const group=roomRoot.querySelector('.myon-room-links');
        if(!group||group.querySelector('[data-open-study]')||!active())return;
        const b=button('학습할 질문',group,()=>{handle.click();if(sheet.open)drawStudy();});
        b.className='myon-test-room-link';b.dataset.openStudy='';
      };
      const roomObserver=new MutationObserver(installStudy);roomObserver.observe(roomRoot,{childList:true,subtree:true});installStudy();
      signal.addEventListener('abort',()=>roomObserver.disconnect(),{once:true});
    }

    mountConnections();syncRooms();paintPeople();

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
