/* Applied to the authenticated application's source after its approved menu release.
   All replacements are exact and atomic; an unfamiliar source keeps its original UI. */
function applyApprovedChapterLayouts(html) {
  const replaceOnce = (source, before, after) => {
    if (source.split(before).length !== 2) throw new Error('Chapter source anchor changed');
    return source.replace(before, () => after);
  };
  const replaceFunction = (source, name, nextName, implementation) => {
    const start = source.indexOf('function '+name+'(');
    const end = source.indexOf('function '+nextName+'(', start);
    if (start < 0 || end <= start || source.indexOf('function '+name+'(',start+1) !== -1) {
      throw new Error('Chapter function anchor changed');
    }
    return source.slice(0,start)+implementation.toString()+'\n\n'+source.slice(end);
  };
  function chapterMonthBounds(date) {
    const year=Number(date.slice(0,4)), month=Number(date.slice(5,7));
    const first=date.slice(0,7)+'-01';
    const last=new Date(Date.UTC(year,month,0)).getUTCDate();
    const weekday=new Date(Date.UTC(year,month-1,1)).getUTCDay();
    const start=shiftPlanDay(first,-weekday);
    const cells=Math.ceil((weekday+last)/7)*7;
    const monthDate=offset=>{
      const value=new Date(Date.UTC(year,month-1+offset,1));
      return value.getUTCFullYear()+'-'+String(value.getUTCMonth()+1).padStart(2,'0')+'-01';
    };
    return {first,start,end:shiftPlanDay(start,cells-1),cells,previous:monthDate(-1),next:monthDate(1),label:year+'년 '+month+'월'};
  }
  function chapterScheduleAgenda(date,today) {
    const plans=plansForDay(date);
    return '<section id="today-plans" class="card pad today-plans schedule-list">'+
      sectionTitle((date===today?'오늘 · ':'')+formatDay(date),'calendar',button('일정 추가','plus','new-task','data-id="'+date+'"','subtle myon-schedule-add'))+
      '<div data-myon-calendar-rows>'+list(plans.filter(row=>row.time).map(row=>todayPlanRow(row,true)),'이날 예정된 일정이 없어요.')+'</div>'+
      (date===today?myonScheduleChecks(date):'')+
      '<section class="myon-schedule-tasks" aria-label="Google 할 일">'+sectionTitle('할 일','tasks','<button class="btn subtle myon-schedule-add" type="button" data-myon-agenda="add-task" aria-haspopup="dialog">'+icon('plus')+'할 일</button>')+
      '<div data-myon-task-rows></div><p data-myon-task-status role="status"></p></section>'+
      '<div class="schedule-foot"><div class="today-tool-links">'+planCalendarLinks()+'</div></div></section>';
  }
  function chapterWeekCalendar(date,today) {
    const weekday=(new Date(date+'T12:00:00Z').getUTCDay()+6)%7;
    const start=shiftPlanDay(date,-weekday);
    const cells=[...'월화수목금토일'].map((name,index)=>{
      const day=shiftPlanDay(start,index);
      const count=plansForDay(day).filter(row=>!row.done).length;
      const holiday=koreaHolidays[day];
      const label=formatDay(day,true)+(day===today?', 오늘':'')+(holiday?', '+holiday:'');
      return '<a class="week-day '+koreaDateTone(day)+'" href="'+scheduleRoute(day)+'"'+
        (day===date?' aria-current="date"':'')+' data-myon-week-day="'+day+'" data-myon-day-label="'+escape(label)+'" aria-label="'+escape(label)+(count?', 남은 일정과 할 일 '+count+'건':'')+'">'+
        '<span>'+name+'</span><strong>'+Number(day.slice(-2))+'</strong>'+
        (holiday?'<small class="week-holiday-name">'+escape(holiday)+'</small>':'')+
        (count?'<span class="week-dot" aria-hidden="true"></span>':'')+'</a>';
    }).join('');
    const art=typeof sceneArt86==='function'?sceneArt86('calendar'):'';
    const title=typeof sceneHeading86==='function'?sceneHeading86('일정과 할 일','오늘에 마음을 담는 시간'):heading('일정과 할 일','오늘에 마음을 담는 시간');
    return '<div class="schedule-page chapter-schedule chapter-schedule-desktop">'+
      '<div class="calendar-desk scene86">'+art+title+
      '<section class="card pad week-card room-calendar chapter-week" data-range-start="'+start+'" data-range-end="'+shiftPlanDay(start,6)+'" aria-label="주간 일정">'+
      '<div class="week-controls"><a href="'+scheduleRoute(shiftPlanDay(date,-7))+'" class="icon-btn" aria-label="지난주">'+icon('back')+'</a>'+
      '<label class="week-picker"><span class="sr-only">날짜 고르기</span><input type="date" id="schedule-date" value="'+date+'"></label>'+
      '<a href="'+scheduleRoute(shiftPlanDay(date,7))+'" class="icon-btn" aria-label="다음 주">'+icon('arrow')+'</a></div>'+
      '<nav class="week-days" aria-label="이번 주 날짜">'+cells+'</nav></section></div>'+
      chapterScheduleAgenda(date,today)+'</div>';
  }
  function schedulePage(id) {
    const today=koreaDay(), date=scheduleDay(id);
    if(typeof matchMedia==='function'&&!matchMedia('(max-width:900px)').matches) {
      return chapterWeekCalendar(date,today);
    }
    const month=chapterMonthBounds(date);
    const cells=Array.from({length:month.cells},(_,i)=>{
      const day=shiftPlanDay(month.start,i);
      const count=plansForDay(day).filter(row=>!row.done).length;
      const label=formatDay(day,true)+(day===today?', 오늘':'')+(koreaHolidays[day]?', '+koreaHolidays[day]:'');
      return '<a class="week-day chapter-month-day '+koreaDateTone(day)+(day.slice(0,7)!==date.slice(0,7)?' other-month':'')+'" href="'+scheduleRoute(day)+'"'+
        (day===date?' aria-current="date"':'')+' data-myon-week-day="'+day+'" data-myon-day-label="'+escape(label)+'" aria-label="'+escape(label)+(count?', 남은 일정과 할 일 '+count+'건':'')+'">'+
        '<strong>'+Number(day.slice(-2))+'</strong><span class="week-dot" aria-hidden="true"'+(count?'':' hidden')+'></span></a>';
    }).join('');
    return '<div class="schedule-page chapter-schedule">'+heading('일정','')+'<div class="chapter-calendar-layout">'+
      '<section class="card pad chapter-month" data-range-start="'+month.start+'" data-range-end="'+month.end+'" aria-label="월간 일정">'+
      '<div class="chapter-month-controls"><a class="icon-btn" href="'+scheduleRoute(month.previous)+'" aria-label="지난달">'+icon('back')+'</a><h2>'+month.label+'</h2>'+ 
      '<a class="icon-btn" href="'+scheduleRoute(month.next)+'" aria-label="다음 달">'+icon('arrow')+'</a><a class="btn subtle" href="'+scheduleRoute(today)+'">오늘</a></div>'+
      '<label class="chapter-date-picker"><span>날짜 선택</span><input type="date" id="schedule-date" value="'+date+'"></label>'+
      '<div class="chapter-weekdays" aria-hidden="true">'+[...'일월화수목금토'].map(day=>'<span>'+day+'</span>').join('')+'</div>'+
      '<nav class="chapter-month-grid" aria-label="'+month.label+' 날짜">'+cells+'</nav></section>'+
      chapterScheduleAgenda(date,today)+'</div></div>';
  }
  function wordLanding() {
    const day=koreaDay(), marks=readingRecords(day), row=dailyBibleEntry(day,marks);
    const grace=gracePassages(row).length;
    const summary=readingRangeLabel(day)||row?.readingRange||'아직 읽은 기록이 없어요.';
    const records=dateList(data.qt.filter(item=>item.date&&item.date<day)).slice(0,5);
    const meditation=data.qt.find(item=>item.date===day&&item.reflection);
    return '<div class="word-home chapter-word" data-date="'+day+'">'+heading('말씀','')+
      '<nav class="chapter-word-nav" aria-label="말씀 둘러보기">'+
      wordLink('성경 읽기','book',bibleEntrance)+wordLink('오늘 읽은 말씀','checked',routeUrl('qt',day,'word-day'))+
      wordLink('예배·묵상','note',routeUrl('qt','','worship'))+wordLink('기도·찬양','music',routeUrl('qt','','prayer'))+'</nav>'+
      '<section class="card pad chapter-word-today"><h2>오늘의 묵상</h2>'+wordLink(summary,'book',routeUrl('qt',day,'word-day'))+
      wordLink(grace?'은혜 구절 '+grace+'개':'은혜 구절','heart',routeUrl('qt','','grace'))+
      (meditation?'<p class="chapter-reflection">'+escape(meditation.reflection)+'</p>':'<p class="form-note">오늘 마음에 남은 말씀을 기록해 보세요.</p>')+
      '<div class="actions">'+button('기록 남기기','note','new-qt','','primary')+'</div></section>'+
      '<section class="card pad chapter-word-records"><div class="section-head"><h2>지난 기록</h2><a href="'+routeUrl('qt','','archive')+'">전체 보기 ›</a></div>'+
      (records.length?list(records.map(item=>'<a class="line-item" href="'+routeUrl('qt',item.id)+'">'+listBody(item.title||item.verse||item.kind||'말씀 기록',formatDay(item.date))+icon('arrow')+'</a>'),''):'<p class="empty">남긴 말씀 기록이 여기에 쌓여요.</p>')+
      '<nav class="chapter-word-more" aria-label="말씀 기록">'+wordLink('날짜별 읽은 기록','calendar',routeUrl('qt','','progress'))+wordLink('지난 은혜','heart',routeUrl('qt','','review'))+'</nav></section></div>';
  }
  try {
    let next=replaceFunction(html,'schedulePage','quickTodayLink',schedulePage);
    const scheduleHelpers=[chapterMonthBounds,chapterScheduleAgenda,chapterWeekCalendar].map(fn=>fn.toString()).join('\n\n');
    next=replaceOnce(next,'function schedulePage(',scheduleHelpers+'\n\nfunction schedulePage(');
    next=replaceFunction(next,'wordLanding','wordDayPage',wordLanding);
    next=replaceOnce(next,
      'const calendar=myonLocal ? null : myonReadCalendarRange(weekStart,shiftPlanDay(weekStart,6),force);',
      "const scheduleGrid=schedule ? view.querySelector('.chapter-month,.chapter-week') : null;\n  const calendar=myonLocal ? null : myonReadCalendarRange(scheduleGrid?.dataset.rangeStart || weekStart,scheduleGrid?.dataset.rangeEnd || shiftPlanDay(weekStart,6),force);");
    next=replaceOnce(next,'const limit = daytime ? 1 : 2;','const limit = 4;');
    next=replaceOnce(next,"const homeLimit=homePhase==='day'?1:2;",'const homeLimit=4;');
    return next;
  } catch (error) {
    console.warn('MYON chapter layout kept the original source:',error.message);
    return html;
  }
}
