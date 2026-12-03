'use strict';
(() => {
 if (!window.frameElement?.myonHouse || !document.getElementById('mailboxDialog')) return;
const mailbox = el('mailboxDialog');
const mailboxCategories = {all:'전체', memo:'받은 메모', shared:'공유 자료', request:'확인 요청'};
function renderMailbox(category) {
 const received = house.mailboxItems;
 const items = el('mailboxItems');
 replaceContents(items);
 for (const filter of el('mailboxFilters').children) {
  filter.setAttribute('aria-pressed', String(filter.dataset.category === category));
 }
 if (!Array.isArray(received)) {
  items.append(txt('p','우편함 수신 연결 전이에요.'));
  return;
 }
 const matching = received.filter(item => item && (category === 'all' || item.category === category));
 if (!matching.length) items.append(txt('p','도착한 항목이 없어요.'));
 for (const item of matching) {
  const detail = make('details');
  const heading = [item.sender, item.title].filter(Boolean).join(' · ');
  detail.append(txt('summary',heading),txt('p',item.body));
  items.append(detail);
 }
}
for (const [category,label] of Object.entries(mailboxCategories)) {
 const filter = button(label, () => renderMailbox(category), 'mailbox-filter');
 filter.dataset.category = category;
 el('mailboxFilters').append(filter);
}
el('mailboxClose').onclick = () => mailbox.close();
function houseEntryCards() {
 const group = make('nav',{class:'house-entry-actions','aria-label':'마이온 메인과 우편함'});
 const main = button('', () => openOriginal('#today'), 'house-work-entry');
 const words = make('span',{class:'house-entry-words'});
 words.append(txt('strong','마이온 메인'),txt('small','일정 · 할 일 · 업무일지'));
 main.append(make('img',{class:'house-entry-arch',src:'/myon-house/entry-door-b233d880b47b76e4.webp',alt:''}),words,make('span',{class:'house-entry-arrow','aria-hidden':'true'},'→'));
 const mail = button('', () => {renderMailbox('all'); mailbox.showModal();}, 'house-mail-entry');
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
