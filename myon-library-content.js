/* Integrated into the authenticated MyON app by its verified extension loader. */
'use strict';
function installLibraryContentSearch({
  node, button:makeButton, maxBytes, driveId, mimeFor, connected, renderPdf, loadPdfRuntime,
  pdfParameters, previewFile, applicationReady, notify
}) {
  if (typeof fileLibraryPage !== 'function' || typeof library144Items !== 'function' ||
      typeof workshopLibraryRows !== 'function' || typeof updateFileLibraryHits !== 'function') return;

  const attachmentPrefix = /^data:([\w.+-]+\/[\w.+-]+);base64,([a-z\d+/=]+)$/i;
  const pdfLimit = maxBytes;
  const maxTranscript = 256 * 1024;
  const pdfCache = new Map();
  const pdfQueue = [];
  const searches = new WeakMap();
  const originalFilePage = fileLibraryPage;
  const originalWorkRows = workshopLibraryRows;
  const originalFileDetail = fileDetail;
  let pdfInFlight = 0;
  let favorites = false;
  let activePreview;

  const style = node('style',`
    .myon-library-home{width:100%;max-width:1000px;margin-inline:auto;min-width:0}
    .myon-library-home .library-bar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:14px}
    .myon-library-home .library-bar h1{margin:0}
    .myon-library-home .file-toolbar{margin:0}
    .myon-library-home .file-options .library144-folders{max-height:17rem;overflow:auto;margin-top:10px;padding:8px}
    .myon-library-home .library144-intake[hidden]{display:none!important}
    .myon-library-home .library-locations{margin:15px 0 10px}
    .myon-library-home .library-locations h2{font-size:.85rem;margin:0 0 5px}
    .myon-library-home .library-location-links{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
    .myon-library-home .library-location-links a{display:flex;align-items:center;justify-content:center;gap:5px;min-width:0;min-height:44px;padding:5px;border:1px solid #d5dfd5;border-radius:11px;color:var(--ink);background:#fdfefa;text-decoration:none;font-size:clamp(.72rem,2.8vw,.94rem);font-weight:700}
    .myon-library-home .library-location-links svg{width:20px;height:20px;object-fit:contain}
    .myon-library-nav{display:flex;gap:6px;align-items:center;border-bottom:1px solid #d5dfd5;margin:4px 0 11px}
    .myon-library-nav button{background:none;border:0;border-bottom:3px solid transparent;min-height:46px;padding:5px 8px;color:var(--ink);font-weight:700}
    .myon-library-nav button[aria-pressed=true]{border-color:#214e3e;color:#214e3e}
    .myon-library-nav span{margin-left:auto;font-size:.84rem;white-space:nowrap}
    .myon-library-content{display:grid;gap:8px;margin-bottom:12px}
    .myon-library-content h2{font-size:1rem;margin:4px 0 0}
    .myon-library-match{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;padding:12px;border:1px solid #d5dfd5;border-radius:14px;background:#fdfefa}
    .myon-library-match>.library143-icon{align-self:start}
    .myon-library-match :is(h3,p){margin:0;overflow-wrap:anywhere}
    .myon-library-match h3{font-size:1rem}
    .myon-library-match p,.myon-library-cue p{font-size:.92rem}
    .myon-library-match small,.myon-library-cue strong{display:block;color:#214e3e;font-weight:750;margin:3px 0}
    .myon-library-match mark,.myon-library-cue mark{background:#f6ebc8;color:#183027;padding:0 2px;border-radius:3px}
    .myon-library-cue{padding:9px 12px;border-radius:9px;background:#e9f0e8;margin-bottom:9px}
    .myon-library-cue p{margin:3px 0}
    .myon-library-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
    .myon-library-transcript textarea{width:100%;min-height:7rem}
    @media(max-width:550px){
      .myon-library-match{grid-template-columns:auto minmax(0,1fr)}
      .myon-library-match>.btn{grid-column:2;justify-self:start}
      .myon-library-home .library-location-links a{gap:4px}
      .myon-library-home .library-location-links svg{width:16px;height:16px}
    }
  `);
  document.head.append(style);

  function attachmentBlob(attachment) {
    const parts = attachmentPrefix.exec(attachment?.data || '');
    if (!parts) return null;
    const bytes = Uint8Array.from(atob(parts[2]), chr => chr.charCodeAt(0));
    return new Blob([bytes],{type:parts[1]});
  }

  const driveBlob = id => myonDrive('/files/'+encodeURIComponent(id)+'?alt=media',{asBlob:true});
  const registeredRow = entry => entry.fileId ? library144File(entry.fileId) : null;
  const timeLabel = seconds => Math.floor(seconds / 60)+':'+String(Math.floor(seconds % 60)).padStart(2,'0');

  function previewType(row) {
    if (row.callAudio) return 'audio';
    if (driveId.test(row.myonSharedDriveId || '')) {
      return mimeFor(row.myonSharedMime,row.myonSharedName).split('/')[0];
    }
    return attachmentFor(row)?.type;
  }

  function audioIdentity(row) {
    if (row.callAudio) return 'call:'+row.callAudio.key;
    if (driveId.test(row.myonSharedDriveId || '')) return 'drive:'+row.myonSharedDriveId;
    const attachment = attachmentFor(row);
    const bytes = attachment?.data || '';
    return 'file:'+attachment?.name+':'+bytes.length+':'+bytes.slice(0,160)+':'+bytes.slice(-160);
  }

  function transcriptFor(row) {
    const saved = row.myonSearchTranscript;
    if (saved?.source === audioIdentity(row)) return saved.text;
    return row.callAudio && row.attachment?.type==='text' ? row.attachment.text : '';
  }

  function timeValue(part) {
    const values = part.replace(',','.').split(':').map(Number);
    return values.reduce((total,value) => total*60+value,0);
  }

  function transcriptParts(text) {
    const timed = [];
    const stamp = '(?:\\d{1,3}:)?\\d{1,3}:\\d{2}(?:[.,]\\d{1,3})?';
    const range = new RegExp('^('+stamp+')\\s+-->\\s+'+stamp,'u');
    const inline = new RegExp('^\\[?('+stamp+')\\]?\\s*(?:[-–|]\\s*)?(.*)$','u');
    let active;
    for (const raw of text.replace(/^\uFEFF/u,'').split(/\r?\n/u)) {
      const line = raw.trim();
      if (!line) {
        active = null;
        continue;
      }
      if (/^\d+$/u.test(line)) continue;
      const block = line.match(range);
      const one = block ? null : line.match(inline);
      if (block || one) {
        active = {seconds:timeValue((block || one)[1]),text:one?.[2] || ''};
        timed.push(active);
      } else if (active) {
        active.text += (active.text ? ' ' : '')+line.replace(/<[^>]+>/gu,'');
      }
    }
    return timed.filter(part => part.text);
  }

  function sourceFor(entry) {
    if (entry.contentPdf) return entry.contentPdf;
    const row = registeredRow(entry);
    if (!row) return null;
    const attachment = attachmentFor(row);
    if (attachment?.type==='pdf') {
      return {key:'file:'+row.id+':'+(row.updated || '')+':'+(attachment.data?.length || 0),
        name:attachment.name, read:() => attachmentBlob(attachment)};
    }
    if (driveId.test(row.myonSharedDriveId || '') && mimeFor(row.myonSharedMime,row.myonSharedName)==='application/pdf') {
      return {key:'drive:'+row.myonSharedDriveId+':'+(row.updated || ''),name:row.myonSharedName,remote:true,
        read:() => driveBlob(row.myonSharedDriveId)};
    }
    return null;
  }

  workshopLibraryRows = function(projects) {
    const blobs = new Map(projects.flatMap(project => project.files.map(file => [
      workshopRoute(project.id,'made:'+file.id),file
    ])));
    return originalWorkRows(projects).map(row => {
      const file = blobs.get(row.href);
      if (!file?.blob || mimeFor(file.blob.type,file.name)!=='application/pdf') return row;
      return {...row,contentPdf:{key:'work:'+row.href+':'+(file.created || '')+':'+file.blob.size,
        name:file.name,read:() => file.blob}};
    });
  };

  async function readPdfIndex(source) {
    const blob = await source.read();
    if (!blob || !blob.size || blob.size > pdfLimit) throw Error('읽을 수 없는 PDF');
    const pdf = await loadPdfRuntime();
    const task = pdf.getDocument(pdfParameters(new Uint8Array(await blob.arrayBuffer())));
    const pages = [];
    try {
      const book = await task.promise;
      for (let page = 1; page <= book.numPages; page++) {
        const sheet = await book.getPage(page);
        const content = await sheet.getTextContent();
        const text = content.items.map(item => item.str || '').filter(Boolean).join(' ').replace(/\s+/gu,' ').trim();
        if (text) pages.push({page,text});
        sheet.cleanup();
      }
      return pages;
    } finally {
      await task.destroy().catch(() => {});
    }
  }

  function pumpPdfQueue() {
    while (pdfQueue.length && pdfInFlight < 2) {
      const job = pdfQueue.shift();
      if (!job.wanted()) {
        job.resolve(null);
        continue;
      }
      pdfInFlight++;
      Promise.resolve().then(() => readPdfIndex(job.source)).then(job.resolve,() => job.resolve(null)).finally(() => {
        pdfInFlight--;
        pumpPdfQueue();
      });
    }
  }

  function getPdfIndex(source,wanted) {
    const key = (myonState.owner || 'local')+':'+source.key;
    const cached = pdfCache.get(key);
    if (cached) {
      cached.wanted = wanted;
      return cached.promise;
    }
    if (pdfCache.size >= 75) {
      const oldest = [...pdfCache].find(([,job]) => job.finished);
      if (oldest) pdfCache.delete(oldest[0]);
    }
    const job = {source,wanted,finished:false};
    job.promise = new Promise(resolve => { job.resolve = resolve; }).then(pages => {
      job.finished = true;
      if (!pages) pdfCache.delete(key);
      return pages;
    });
    pdfCache.set(key,job);
    pdfQueue.push(job);
    pumpPdfQueue();
    return job.promise;
  }

  const matchesTerms = (value,terms) => {
    const text = normalize(value);
    return terms.every(term => text.includes(term));
  };

  function findText(entry,terms) {
    const row = registeredRow(entry);
    if (!row) return null;
    const file = attachmentFor(row);
    const audio = previewType(row)==='audio';
    const text = audio ? transcriptFor(row) : file?.type==='text' ? file.text : '';
    if (!text) return null;
    if (audio) {
      const timed = transcriptParts(text).find(part => matchesTerms(part.text,terms));
      if (timed) return timed;
    }
    const plain = text.split(/\n+/u).find(line => matchesTerms(line,terms));
    if (plain) return {text:plain,transcript:audio};
    if (matchesTerms(text,terms)) return {text:text.replace(/\s+/gu,' '),transcript:audio};
    return null;
  }

  function quote(text,terms) {
    const lower = text.toLocaleLowerCase('ko-KR');
    const exact = terms.join(' ');
    const index = exact ? lower.indexOf(exact) : -1;
    const hit = index !== -1 ? exact : terms.find(term => lower.includes(term));
    const start = hit ? lower.indexOf(hit) : 0;
    const offset = Math.max(0,start-20);
    const end = Math.min(text.length,hit ? start+hit.length+62 : 110);
    const prefix = offset ? '…' : '';
    const suffix = end < text.length ? '…' : '';
    if (!hit) return escape(text.slice(0,end))+suffix;
    return prefix+escape(text.slice(offset,start))+'<mark>'+escape(text.slice(start,start+hit.length))+'</mark>'+
      escape(text.slice(start+hit.length,end))+suffix;
  }

  function matchUi(entry,match,terms) {
    const cue = match.page ? 'PDF · '+match.page+'쪽' : match.seconds != null ? '녹음 · '+timeLabel(match.seconds) :
      match.transcript ? '녹음 전사본' : '본문';
    const label = match.page ? match.page+'쪽 열기' : match.seconds != null ? timeLabel(match.seconds)+'부터 듣기' :
      match.transcript ? '전사본 열기' : '본문 열기';
    return '<article class="myon-library-match"><span class="library143-icon">'+icon(entry.symbol)+'</span>'+
      '<div><h3>'+escape(entry.title)+'</h3><small>'+cue+'</small><p>'+quote(match.text,terms)+'</p></div>'+
      '<button class="btn subtle" type="button" data-myon-library-match="'+escape(entry.target)+'">'+label+'</button></article>';
  }

  function drawHits(hits,entries,terms,task) {
    const matchList = entries.flatMap(entry => {
      const match = task?.matches.get(entry.target);
      return match ? [matchUi(entry,match,terms)] : [];
    });
    const metadata = entries.filter(entry => !task?.matches.has(entry.target) &&
      terms.every(term => contains([entry.title,entry.kind,entry.folder,entry.topic,entry.source,...entry.search],term)));
    const all = hits.dataset.showAll==='true';
    const short = !terms.length && !favorites && !filters.files.folder && !filters.files.kind && filters.files.sort==='newest';
    const visible = short && !all ? metadata.slice(0,libraryRecentCount) : metadata;
    const total = metadata.length+matchList.length;
    const navigation = '<div class="myon-library-nav" role="group" aria-label="자료 보기">'+
      '<button type="button" data-myon-library-tab="recent" aria-pressed="'+!favorites+'">'+(terms.length?'검색 결과':'최근 자료')+'</button>'+
      '<button type="button" data-myon-library-tab="favorites" aria-pressed="'+favorites+'">즐겨찾기</button>'+
      '<span aria-live="polite">'+(visible.length+matchList.length < total ? total+'건 중 '+visible.length+'건' : total+'건')+'</span></div>';
    const status = task?.pending ? 'PDF 본문을 확인하는 중이에요…' : task?.needsDrive ? 'Drive에 연결하면 보관된 PDF의 본문도 찾을 수 있어요.' :
      task?.failed ? '일부 PDF를 읽지 못했어요. 자료 상세에서 원본을 확인해 주세요.' : task?.unreadable ? '텍스트가 들어 있는 PDF에서 찾을 수 있어요. 스캔 이미지·잠긴 PDF는 원본을 확인해 주세요.' : '';
    const body = (matchList.length ? '<section class="myon-library-content" aria-label="파일 안에서 찾은 결과"><h2>파일 안에서 찾았어요</h2>'+matchList.join('')+'</section>' : '')+
      (visible.length ? '<ul class="library143-rows library144-list">'+visible.map(library144Row).join('')+'</ul>' :
        !matchList.length && !task?.pending ? empty(terms.length || filters.files.kind ? '검색 조건에 맞는 자료가 없어요.' :
          favorites ? '별표를 누르면 여기에 모여요.' : filters.files.folder===workshopLibraryFolder ?
            '업무노트의 파일이나 링크를 자료실에 연결하면 여기에서 볼 수 있어요.' : '등록한 자료가 없어요.') : '');
    const controls = short && metadata.length>libraryRecentCount ?
      '<div class="file-table-footer"><button class="btn subtle" type="button" data-action="toggle-library-all">'+
      (all?'최근 자료만 보기':'전체 자료 보기')+'</button></div>' : '';
    const focused = hits.contains(document.activeElement) && document.activeElement;
    const matchId = focused?.dataset?.myonLibraryMatch;
    const tab = focused?.dataset?.myonLibraryTab;
    const pin = focused?.dataset?.action==='library144-pin' && focused.dataset.id;
    hits.innerHTML = navigation+(status ? '<p class="form-note" role="status">'+status+'</p>' : '')+body+controls;
    if (matchId) hits.querySelector('[data-myon-library-match="'+CSS.escape(matchId)+'"]')?.focus({preventScroll:true});
    else if (tab) hits.querySelector('[data-myon-library-tab="'+tab+'"]')?.focus({preventScroll:true});
    else if (pin) hits.querySelector('[data-action="library144-pin"][data-id="'+CSS.escape(pin)+'"]')?.focus({preventScroll:true});
  }

  function updateHits(hits = $('#hits')) {
    if (!hits?.closest('.myon-library-home')) return;
    const {folder,kind,q,sort} = filters.files;
    const terms = normalize(q).split(/\s+/u).filter(Boolean);
    hits.parentElement.querySelector('.library-locations').hidden = Boolean(terms.length);
    const entries = library144Items(libraryWorkRows.get(hits)).filter(row =>
      (!folder || (library144Topics.includes(folder) ? row.topic===folder : row.folder===folder)) &&
      (!kind || row.kind===kind || kind==='녹음' && registeredRow(row)?.callAudio) &&
      (!favorites || library144IsPinned(row.target)));
    if (sort==='oldest') entries.reverse();
    if (sort==='title') entries.sort((a,b) => a.title.localeCompare(b.title,'ko'));

    clearTimeout(searches.get(hits)?.timer);
    const task = {entries,terms,matches:new Map(),pending:0,needsDrive:false,failed:false,unreadable:false};
    searches.set(hits,task);
    const queued = [];
    for (const entry of terms.length ? entries : []) {
      const match = findText(entry,terms);
      if (match) task.matches.set(entry.target,match);
      const source = match ? null : sourceFor(entry);
      if (!source) continue;
      if (source.remote && !connected()) task.needsDrive = true;
      else queued.push([entry,source]);
    }
    task.pending = queued.length;
    drawHits(hits,entries,terms,task);
    if (!queued.length) return;
    const owner = myonState.owner;
    const wanted = () => hits.isConnected && searches.get(hits)===task && owner===myonState.owner;
    task.timer = setTimeout(async () => {
      if (!wanted()) return;
      await Promise.all(queued.map(async ([entry,source]) => {
        const pages = await getPdfIndex(source,wanted);
        if (!wanted()) return;
        const match = pages?.find(part => matchesTerms(part.text,terms));
        if (match) task.matches.set(entry.target,match);
        if (!pages) task.failed = true;
        else if (!pages.length) task.unreadable = true;
      }));
      if (!wanted()) return;
      task.pending = 0;
      drawHits(hits,entries,terms,task);
    },250);
  }

  function locationLink(url,key) {
    const service = serviceLinks[key];
    return '<a href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+
      '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">'+service.icon+'</svg>'+escape(service.label)+'</a>';
  }

  fileLibraryPage = function(id) {
    if (id) return originalFilePage(id);
    queueMicrotask(() => updateHits());
    const {q,folder,sort,kind} = filters.files;
    const filter = '<details class="file-options"'+(kind || sort!=='newest'?' open':'')+'>'+
      '<summary class="btn">'+icon('filter')+'필터</summary><div class="file-options-fields">'+
      '<label>자료 유형<select id="category-field">'+choices(Object.keys(categories),kind,'전체 유형')+'</select></label>'+
      '<label>정렬<select id="sort-field">'+[['newest','최신순'],['oldest','오래된순'],['title','이름순']]
        .map(([value,label]) => library144Option(value,label,sort===value)).join('')+'</select></label>'+
      library144Folders(folder)+'</div></details>';
    return '<div class="myon-library-home library144"><div class="library-bar"><h1 tabindex="-1">나의 자료실</h1>'+
      '<button type="button" class="btn primary" data-myon-library-add>'+icon('plus')+'자료 추가</button></div>'+
      '<div class="file-toolbar"><label class="searchbox">'+icon('search')+'<input id="search-field" type="search" aria-label="자료실 검색" '+
      'placeholder="자료명·파일 내용 검색" value="'+escape(q)+'"></label>'+filter+'</div>'+
      '<div class="library144-intake" hidden></div>'+
      '<section class="library-locations" aria-label="보관함 바로가기"><h2>보관함 바로가기</h2><div class="library-location-links">'+
      locationLink(library144DriveDestination(folder) || personalDrive,'gdrive')+
      locationLink('https://mybox.naver.com/','mybox')+
      locationLink('https://photos.google.com/','gphoto')+'</div></section>'+
      (folder ? '<div class="myon-library-actions"><a class="btn subtle" href="'+routeUrl('files')+'">전체 자료</a><strong>'+
        escape(library144DisplayFolder(folder))+'</strong></div>' : '')+
      '<p id="library-work-status" class="form-note" role="status" hidden></p><section id="hits" aria-label="자료 목록"></section>'+
      '<div class="myon-library-actions">'+
      button('이 일에 쓸 자료 찾기','search','library144-purpose','','subtle')+
      '<a class="btn subtle" href="'+routeUrl('backup')+'">기록 백업·복원</a></div>'+
      '<details class="card pad library144-sources"><summary>마이온 Drive 폴더 지도</summary>'+driveFolderNavigator()+'</details>'+
      fileSourceLinks()+'</div>';
  };

  updateFileLibraryHits = updateHits;
  fileDetail = function(row) {
    const detail = originalFileDetail(row);
    if (attachmentFor(row)?.type==='pdf') {
      return detail+'<div class="actions"><button type="button" class="btn subtle" data-myon-library-pdf="'+
        escape(row.id)+'">PDF 미리보기</button></div>';
    }
    if (previewType(row)!=='audio') return detail;
    return detail+'<section class="card pad"><h3>녹음 속 말 찾기</h3><div class="myon-library-actions">'+
      '<button type="button" class="btn subtle" data-myon-library-transcript="'+escape(row.id)+'">'+
      (transcriptFor(row) ? '녹음 전사본 수정' : '녹음 전사본 연결')+'</button></div></section>';
  };

  function chooseRegistration() {
    const dialog = library144Modal('자료 추가','<div class="myon-library-actions">'+
      '<button type="button" class="btn primary" data-myon-library-register="file">파일 가져오기</button>'+
      '<button type="button" class="btn" data-myon-library-register="link">링크 등록</button>'+
      '<button type="button" class="btn" data-myon-library-register="text">직접 입력</button></div>');
    const resume = document.querySelector('[data-myon-share-resume]');
    if (resume) {
      const actions = dialog.querySelector('.myon-library-actions');
      const control = makeButton('공유한 파일 이어서 담기',() => { dialog.close(); resume.click(); });
      actions.append(control);
    }
  }

  function editTranscript(id) {
    const row = library144File(id);
    if (!row || previewType(row)!=='audio') return;
    const source = audioIdentity(row);
    const dialog = library144Modal('녹음 전사본 연결','<form class="myon-library-transcript library144-stack">'+
      '<p class="form-note">SRT·VTT나 시간 표시가 있는 전사본을 연결하면 검색 결과에서 그 구간부터 들을 수 있어요.</p>'+
      '<label>전사본 파일<input name="captions" type="file" accept=".srt,.vtt,.txt"></label>'+
      '<label>전사본 내용<textarea name="text" maxlength="'+maxTranscript+'" placeholder="[00:08] 여기서부터 말한 내용">'+
      escape(transcriptFor(row))+'</textarea></label><p role="alert" hidden></p>'+
      '<div><button type="submit" class="btn primary">저장</button></div></form>');
    const form = dialog.querySelector('form');
    const input = form.elements.captions, editor = form.elements.text, status = form.querySelector('[role="alert"]');
    const problem = message => {status.textContent = message; status.hidden = !message;};
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      if (file.size > maxTranscript) return problem('256KB 이하의 전사본을 선택해 주세요.');
      try {
        const text = await file.text();
        if (!dialog.open || !input.isConnected || input.files[0]!==file) return;
        if (/[\u0000\uFFFD]/u.test(text)) throw Error('읽을 수 있는 UTF-8 전사본을 선택해 주세요.');
        editor.value = text;
        problem('');
      } catch (error) { problem(error.message); }
    };
    form.onsubmit = event => {
      event.preventDefault();
      try {
        const current = readForWrite().files.find(file => file.id===id);
        if (!current || audioIdentity(current)!==source) throw Error('녹음이 바뀌었어요. 자료를 다시 열어 주세요.');
        const text = editor.value.trim();
        if (new Blob([text]).size>maxTranscript) throw Error('256KB 이하의 전사본을 넣어 주세요.');
        persist('files',{...current,myonSearchTranscript:{source,text}},current);
        dialog.close();
        renderDetail('files',id);
        notify(text ? '녹음 전사본을 저장했어요.' : '연결한 전사본을 비웠어요.');
      } catch (error) { problem(error.message); }
    };
  }

  async function openMatch(entry,match,terms) {
    const row = registeredRow(entry);
    const cue = match.page ? 'PDF · '+match.page+'쪽' : match.seconds!=null ? '녹음 · '+timeLabel(match.seconds) :
      match.transcript ? '녹음 전사본' : '본문';
    const excerpt = match.text ? '<div class="myon-library-cue"><strong>'+cue+'</strong><p>'+
      quote(match.text,terms)+'</p></div>' : '';
    const dialog = library144Modal(entry.title,excerpt+'<div class="myon-share-preview" id="myon-library-content-preview"></div>'+
      '<p class="myon-library-actions"><a class="btn subtle" href="'+escape(entry.href)+'">'+
      (row ? '자료 상세 열기' : '원래 작업 보기')+'</a></p>');
    const panel = dialog.querySelector('#myon-library-content-preview');
    const controller = new AbortController();
    activePreview?.abort();
    activePreview = controller;
    dialog.addEventListener('close',() => {
      if (!dialog.open || !panel.isConnected) controller.abort();
    },{once:true});
    dialog.querySelector('a').onclick = () => dialog.close();
    if (!match.page && match.seconds==null) {
      panel.append(node('pre',match.transcript ? transcriptFor(row) : attachmentFor(row)?.text || match.text));
      return;
    }

    panel.textContent = match.page ? 'PDF를 여는 중이에요…' : '녹음을 여는 중이에요…';
    try {
      if (match.page) {
        const file = await sourceFor(entry)?.read();
        if (!file) throw Error('PDF 원본을 불러오지 못했어요.');
        if (!controller.signal.aborted) await renderPdf(file,panel,controller.signal,match.page);
        return;
      }
      const isDrive = driveId.test(row?.myonSharedDriveId || '');
      const file = row?.callAudio ? await myonCallAudioStore('readonly',store => store.get(row.callAudio.key)) :
        isDrive ? await driveBlob(row.myonSharedDriveId) : attachmentBlob(attachmentFor(row));
      if (!file) throw Error('이 기기에 녹음 원본이 없어요.');
      if (controller.signal.aborted) return;
      const recording = new File([file],row.callAudio?.name || row.myonSharedName || attachmentFor(row)?.name || '녹음',
        {type:file.type || row.myonSharedMime});
      await previewFile(recording,panel,controller.signal,isDrive ? row : undefined,match.seconds);
    } catch (error) {
      if (!controller.signal.aborted) panel.textContent = error.message || '파일 원본을 열어 주세요.';
    }
  }

  document.addEventListener('click', event => {
    const target = event.target.closest('[data-myon-library-add],[data-myon-library-register],[data-myon-library-tab],'+
      '[data-myon-library-match],[data-myon-library-transcript],[data-myon-library-pdf]');
    if (!target) return;
    if (target.hasAttribute('data-myon-library-add')) chooseRegistration();
    else if (target.dataset.myonLibraryRegister) {
      const mode = target.dataset.myonLibraryRegister;
      $('#library144-dialog').close();
      if (mode==='file') {
        const picker = document.querySelector('[data-myon-share-picker]');
        if (picker) picker.click();
        else openFileRegistration(true);
      } else {
        openFileRegistration(false,mode==='text' ? 'library144-create' : '');
        if (mode==='link') $('#entry-form')?.elements.url?.focus();
      }
    } else if (target.dataset.myonLibraryTab) {
      favorites = target.dataset.myonLibraryTab==='favorites';
      updateHits();
    } else if (target.dataset.myonLibraryTranscript) editTranscript(target.dataset.myonLibraryTranscript);
    else if (target.dataset.myonLibraryPdf) {
      const entry = library144Items().find(file => file.fileId===target.dataset.myonLibraryPdf);
      if (entry) void openMatch(entry,{page:1},[]);
    } else {
      const task = searches.get($('#hits'));
      const id = target.dataset.myonLibraryMatch;
      const entry = task?.entries.find(record => record.target===id);
      const match = task?.matches.get(id);
      if (entry && match) void openMatch(entry,match,task.terms);
    }
  });
  if (route().page==='files' && !document.querySelector('dialog[open]') && applicationReady()) render();
}
