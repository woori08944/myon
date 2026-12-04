'use strict';
(() => {
 if (!window.frameElement?.myonHouse || !document.getElementById('mailboxDialog')) return;
const mailbox = el('mailboxDialog');
const mailboxCategories = {all:'전체', memo:'받은 메모', shared:'공유 자료', request:'확인 요청'};
const reportHost = 'https://admin.wdwave.kr';
let reportFrame = null, reportTimer, reportHint, pendingLeave;
function afterReport(next) {
 if(!reportFrame||reportFrame.hidden){next();return;}
 pendingLeave=next;
 reportFrame.contentWindow.postMessage('myon-mailbox-leave',reportHost);
}
mailbox.addEventListener('cancel',e=>{e.preventDefault();afterReport(()=>mailbox.close());});
function removeReportFrame() {
 clearTimeout(reportTimer); reportFrame?.remove(); reportHint?.remove();
 reportFrame = null; reportHint = null; pendingLeave = null;
}
function connectReports() {
 if (reportFrame) return;
 reportHint = txt('p','업무센터 퇴근보고를 확인하고 있어요.');
 const pane = make('iframe', {title:'퇴근보고와 기존 직원 TALK',referrerpolicy:'no-referrer'});
 reportFrame = pane;
 pane.hidden = true;
 pane.style.cssText = 'width:100%;height:min(58dvh,540px);border:0';
 pane.onload = () => { if(reportFrame===pane)pane.contentWindow.postMessage('myon-mailbox-start',reportHost); };
 pane.src = reportHost+'/wd-work-center-test.html?view=myon-mailbox';
 mailbox.append(reportHint,pane);
 reportTimer = setTimeout(()=>{
  if(reportFrame!==pane||!pane.hidden)return;
  reportHint.textContent='우편함 수신 연결 전이에요.';
  const retry=button('다시 확인',()=>{removeReportFrame();connectReports();},'mailbox-filter');
  reportHint.append(' ',retry);
 },7000);
}
window.addEventListener('message',e=>{
 if(!reportFrame || e.source!==reportFrame.contentWindow || e.origin!==reportHost)return;
 if(e.data==='wd-mailbox-left'){const next=pendingLeave;pendingLeave=null;next?.();return;}
 if(e.data==='wd-mailbox-ready'){
  clearTimeout(reportTimer); reportHint.hidden=true; reportFrame.hidden=false;
 }
});
mailbox.addEventListener('close',removeReportFrame);
window.addEventListener('pagehide',removeReportFrame);
window.myonOpenMailbox = function () {
 if(!mailbox.open){renderMailbox('all'); mailbox.showModal();}
};

function renderMailbox(category) {
 const withReports = category === 'all' || category === 'request';
 if(withReports)connectReports(); else removeReportFrame();
 const received = house.mailboxItems;
 const items = el('mailboxItems');
 replaceContents(items);
 for (const filter of el('mailboxFilters').children) {
  filter.setAttribute('aria-pressed', String(filter.dataset.category === category));
 }
 if (!Array.isArray(received)) {
  if(!withReports)items.append(txt('p','우편함 수신 연결 전이에요.'));
  return;
 }
 const matching = received.filter(item => item && (category === 'all' || item.category === category));
 if (!matching.length && !withReports) items.append(txt('p','도착한 항목이 없어요.'));
 for (const item of matching) {
  const detail = make('details');
  const heading = [item.sender, item.title].filter(Boolean).join(' · ');
  detail.append(txt('summary',heading),txt('p',item.body));
  items.append(detail);
 }
}
for (const [category,label] of Object.entries(mailboxCategories)) {
 const filter = button(label, () => {if(category==='all'||category==='request')renderMailbox(category);else afterReport(()=>renderMailbox(category));}, 'mailbox-filter');
 filter.dataset.category = category;
 el('mailboxFilters').append(filter);
}
el('mailboxClose').onclick = () => afterReport(()=>mailbox.close());
function houseEntryCards() {
 const group = make('nav',{class:'house-entry-actions','aria-label':'마이온 메인과 우편함'});
 const main = button('', () => openOriginal('#today'), 'house-work-entry');
 const words = make('span',{class:'house-entry-words'});
 words.append(txt('strong','마이온 메인'),txt('small','일정 · 할 일 · 업무일지'));
 main.append(make('img',{class:'house-entry-arch',src:'/myon-house/entry-door-b233d880b47b76e4.webp',alt:''}),words,make('span',{class:'house-entry-arrow','aria-hidden':'true'},'→'));
 const mail = button('', () => window.myonOpenMailbox(), 'house-mail-entry');
 mail.setAttribute('aria-haspopup','dialog');
 mail.setAttribute('aria-controls','mailboxDialog');
 mail.append(make('img',{src:'/myon-house/entry-mail-e51a9a094dba851c.webp',alt:''}),txt('strong','우편함'));
 group.append(main,mail);
 return group;
}

 const previousThresholdWays = window.thresholdWays;
 function updateHomeCards(){
  if (scene !== 'home' || roomBox.querySelector('.house-entry-actions')) return;
  const routes = roomBox.querySelector('.garden-doors');
  if (!routes) return;
  routes.before(houseEntryCards());
  const swing = routes.querySelector('.swing-view');
  if (swing) {
   swing.querySelector('img').src = assets.seatD;
   swing.querySelector('span').textContent = '그네로';
  }
  // Both destinations are already reachable through the room map and the main card.
  extra.querySelector('.today-journal')?.remove();
  for (const control of actions.querySelectorAll('button')) {
   if (control.textContent === '가족 식탁') control.remove();
  }
 }
 window.thresholdWays = function thresholdWaysWithCards(){
  previousThresholdWays();
  updateHomeCards();
 };
 updateHomeCards();
})();
