import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../myon-chapter-layout.js',import.meta.url),'utf8');
const warnings=[];
const patch={console:{warn:(...args)=>warnings.push(args)}};
vm.runInNewContext(source,patch);
const fixture=`<html><head></head><body><script>
const unchangedAuth = 'KEEP';
function schedulePage(id) { return 'original calendar'; }
function quickTodayLink() { return 'KEEP'; }
function wordLanding() { return 'original word'; }
function wordDayPage() { return 'KEEP'; }
function compactToday() { const limit = daytime ? 1 : 2; }
function myonMountAgenda() {
 const calendar=myonLocal ? null : myonReadCalendarRange(weekStart,shiftPlanDay(weekStart,6),force);
 const homeLimit=homePhase==='day'?1:2;
}
function saveOriginal() { return 'KEEP'; }
</script></body></html>`;
const changed=patch.applyApprovedChapterLayouts(fixture);
const context={Date,Number,String,Math,Array,Boolean,console};
context.shiftPlanDay=(day,n)=>new Date(Date.parse(day+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
context.koreaDay=()=> '2026-12-04';
context.scheduleDay=id=>id||context.koreaDay();
context.plansForDay=()=>[];
context.formatDay=d=>d;
context.koreaHolidays={};
context.koreaDateTone=()=>'';
context.escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
context.scheduleRoute=d=>'#today/'+(d||'')+'/schedule';
context.icon=()=>'<svg></svg>';
context.heading=t=>'<h1>'+t+'</h1>';
context.sectionTitle=(t,icon,actions)=>'<h2>'+t+'</h2>'+actions;
context.button=(label,icon,action,attrs)=>'<button data-action="'+action+'" '+attrs+'>'+label+'</button>';
context.list=(rows,empty)=>rows.join('')||'<p>'+empty+'</p>';
context.todayPlanRow=()=>'';
context.myonScheduleChecks=()=>'<div id="original-checks"></div>';
context.planCalendarLinks=()=>'<a href="https://calendar.google.com/">Google</a>';
vm.runInNewContext(changed.match(/<script>([\s\S]*?)<\/script>/)[1],context);

test('unfamiliar or partially matching releases keep all original source atomically',()=>{
 assert.equal(patch.applyApprovedChapterLayouts('other release'),'other release');
 const partial=fixture.replace('const limit = daytime ? 1 : 2;','const limit = 8;');
 assert.equal(patch.applyApprovedChapterLayouts(partial),partial);
 assert.match(changed,/const unchangedAuth = 'KEEP'/);
 assert.match(changed,/function saveOriginal\(\) \{ return 'KEEP'; \}/);
});
test('month bounds handle leap day, year rollover and six-week months',()=>{
 for(const [day,start,end,cells,previous,next] of [
  ['2026-12-04','2026-11-29','2027-01-02',35,'2026-11-01','2027-01-01'],
  ['2028-02-29','2028-01-30','2028-03-04',35,'2028-01-01','2028-03-01'],
  ['2027-01-01','2026-12-27','2027-02-06',42,'2026-12-01','2027-02-01']
 ]) {
  const month=context.chapterMonthBounds(day);
  assert.equal(month.start,start);assert.equal(month.end,end);assert.equal(month.cells,cells);
  assert.equal(month.previous,previous);assert.equal(month.next,next);
 }
});
test('monthly calendar preserves date input, original actions and live agenda slots',()=>{
 const html=context.schedulePage('2028-02-29');
 assert.equal((html.match(/data-myon-week-day=/g)||[]).length,35);
 assert.equal((html.match(/aria-current="date"/g)||[]).length,1);
 assert.match(html,/href="#today\/2028-02-29\/schedule" aria-current="date"/);
 assert.match(html,/id="schedule-date" value="2028-02-29"/);
 assert.match(html,/data-action="new-task" data-id="2028-02-29"/);
 assert.match(html,/id="today-plans"/);assert.match(html,/data-myon-calendar-rows/);
 assert.match(html,/data-myon-task-rows/);assert.match(html,/data-myon-agenda="add-task"/);
 assert.match(html,/data-range-start="2028-01-30" data-range-end="2028-03-04"/);
});
test('Google read range follows visible month while Today keeps its original weekly read',()=>{
 const calls=[];
 Object.assign(context,{myonLocal:false,homePhase:'day',weekStart:'2026-11-30',force:false,
  myonReadCalendarRange:(...args)=>{calls.push(args);},
  view:{querySelector:()=>({dataset:{rangeStart:'2026-11-29',rangeEnd:'2027-01-02'}})}});
 context.schedule=true;context.myonMountAgenda();
 context.schedule=false;context.myonMountAgenda();
 assert.deepEqual(calls,[['2026-11-29','2027-01-02',false],['2026-11-30','2026-12-06',false]]);
});
