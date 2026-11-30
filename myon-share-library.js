(() => {
  'use strict';

  // This script augments the existing authenticated app. Its records use the
  // current files collection, Google connection, and server sync.
  if (typeof myonState === 'undefined' || typeof readForWrite !== 'function' ||
      typeof myonDrive !== 'function' || typeof myonDriveFolder !== 'function' ||
      typeof persist !== 'function' || typeof libraryFolders === 'undefined') return;

  const pendingPath = '/myon-pending-share/';
  const shareRoute = /^#files\/\/share-files(?:%3a|:)([a-z0-9-]+)$/iu;
  const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu;
  const driveId = /^[\w-]{10,150}$/u;
  const maxBytes = 25 * 1024 * 1024;
  const faxDestination = 'workshop:fax';
  const errors = {
    files:'공유할 파일을 1개 이상, 12개 이하로 골라 주세요.',
    size:'파일은 각각 25MB, 한 번에 총 50MB까지 담을 수 있어요.',
    storage:'공유 파일을 임시로 보관하지 못했어요. 다시 공유해 주세요.',
  };
  const extensions = {
    pdf:'application/pdf', jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png',
    webp:'image/webp', gif:'image/gif', avif:'image/avif', mp4:'video/mp4',
    webm:'video/webm', m4a:'audio/mp4', mp3:'audio/mpeg', wav:'audio/wav',
    ogg:'audio/ogg', txt:'text/plain', md:'text/markdown', csv:'text/csv'
  };
  let activeRoute;
  let shareDialog;
  let shareSaving = false;
  let openPreview;
  let linkDetail;
  let checkedWorkshopHost;
  let sharePoll;
  let pdfRuntime;
  const node = (tag, text, className) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  };
  const button = (label, action, className = 'btn subtle') => {
    const el = node('button', label, className);
    el.type = 'button';
    el.addEventListener('click', action);
    return el;
  };
  const notify = (text) => typeof toast === 'function' && toast(text);
  const mimeFor = (value, name) => {
    const claimed = String(value || '').toLowerCase();
    const mime = /^[\w.+-]+\/[\w.+-]+$/u.test(claimed) ? claimed : '';
    if (mime === 'audio/x-m4a') return 'audio/mp4';
    if (mime === 'audio/x-wav') return 'audio/wav';
    return !mime || mime === 'application/octet-stream'
      ? extensions[name.split('.').at(-1).toLowerCase()] || 'application/octet-stream' : mime;
  };
  const kindFor = (mime) => ({image:'사진',video:'영상',audio:'녹음'})[mime.split('/')[0]] || '문서';
  const currentShare = () => shareRoute.exec(location.hash)?.[1] || '';
  const recordId = (share, index) => 'library-share:' + share + ':' + index;
  const pending = (id, index, method = 'GET') => fetch(pendingPath + id + (index === undefined ? '' : '/' + index), {
    method, headers:{'X-Myon-Share':'1'}, cache:'no-store'
  });
  const connected = () => myonHasGoogleAccess(myonState.owner, myonState.driveToken);
  const classify = () => {
    const select = node('select');
    select.append(new Option('업무공간 · 받은 팩스', faxDestination));
    const topics = node('optgroup');
    topics.label = '일 자료';
    for (const label of library144Topics) topics.append(new Option(label, 'topic:' + label));
    select.append(topics);
    const folders = node('optgroup');
    folders.label = '보관 폴더';
    for (const key of Object.keys(libraryFolders)) folders.append(new Option(driveDisplayName(key), 'folder:' + key));
    select.append(folders);
    return select;
  };
  const applicationReady = () => Boolean(myonState.owner && myonState.owner === window.myonVerifiedOwner);
  const safeOwner = (owner) => {
    if (!applicationReady() || owner !== myonState.owner) throw Error('마이온 계정이 바뀌었어요. 다시 접속해 주세요.');
  };

  const style = node('style', `
    #myon-share-dialog .share-body{display:grid;gap:.85rem;padding:1rem}
    #myon-share-dialog .share-body>:is(h2,p){margin:0}
    #myon-share-dialog .share-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
    #myon-share-dialog .share-flow{display:grid;gap:8px}
    #myon-share-dialog .share-item{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.6rem;align-items:center;padding:.75rem;border:1px solid #d5dfd5;border-radius:.8rem}
    #myon-share-dialog .share-item label{display:flex;align-items:center;gap:.5rem;min-height:44px;overflow-wrap:anywhere}
    #myon-share-dialog .share-item input{width:1rem;height:1rem;flex:none}
    #myon-share-dialog .share-footer{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between}
    #myon-share-dialog select{max-width:100%;min-height:44px}
    .myon-share-preview{padding:.75rem;border:1px solid #d5dfd5;border-radius:.8rem;display:grid;gap:.6rem}
    .myon-share-preview[hidden]{display:none!important}
    .myon-share-preview p,.myon-share-preview pre{margin:0;overflow-wrap:anywhere;white-space:pre-wrap}
    .myon-share-preview pre{max-height:20rem;overflow:auto}
    .myon-share-preview :is(img,video,canvas){max-width:100%;max-height:55dvh;margin-inline:auto;display:block;object-fit:contain}
    .myon-share-preview audio{width:100%}
    .myon-share-preview .actions{justify-content:center}
    .myon-share-status{min-height:1.4em}
    .myon-share-detail{margin:1rem 0}
    @media(max-width:560px){#myon-share-dialog .share-item .btn{padding-inline:.5rem}}
  `);
  document.head.append(style);

  async function fromDevice(files) {
    if (!files.length) return;
    if (files.length > 12 || files.some(file => !file.size)) return notify(errors.files);
    if (files.some(file => file.size > maxBytes) ||
        files.reduce((sum, file) => sum + file.size, 0) > 2 * maxBytes) return notify(errors.size);
    const id = uuid146();
    const indexed = files.map((file, index) => ({index,name:file.name,mime:file.type,size:file.size,file}));
    showImport(id,indexed,false);
  }

  function addDevicePicker() {
    const intake = document.querySelector('.library144-intake');
    if (!intake || intake.querySelector('[data-myon-share-picker]')) return;
    const input = node('input');
    input.type = 'file';
    input.multiple = true;
    input.hidden = true;
    input.addEventListener('change', () => {
      const files = Array.from(input.files || []);
      input.value = '';
      void fromDevice(files);
    });
    const add = button('기기 파일 · PC에서도 보기', () => input.click());
    add.dataset.myonSharePicker = 'true';
    intake.append(add,input);
    if (currentShare() && uuid.test(currentShare())) {
      const resume = button('공유한 파일 이어서 담기', () => {
        activeRoute = '';
        void readShared(currentShare());
      });
      resume.dataset.myonShareResume = 'true';
      intake.append(resume);
    }
  }

  async function readShared(id) {
    if (!id || activeRoute === id) return;
    if (!applicationReady()) return;
    activeRoute = id;
    if (!uuid.test(id)) {
      notify(errors[id] || '공유한 파일을 다시 골라 주세요.');
      history.replaceState(null,'',routeUrl('files'));
      return;
    }
    try {
      const response = await pending(id);
      if (!response.ok) throw Error('공유 파일이 만료되었어요. 모바일팩스나 내 파일에서 다시 공유해 주세요.');
      const manifest = await response.json();
      if (!Array.isArray(manifest) || !manifest.length || manifest.length > 12 ||
          manifest.some((file,index) => file.index !== index || !file.name || !(file.size > 0 && file.size <= maxBytes))) {
        throw Error('공유 파일 정보를 읽지 못했어요. 파일을 다시 공유해 주세요.');
      }
      if (currentShare() === id) showImport(id, manifest, true);
    } catch(error) {
      notify(error.message);
      if (currentShare() === id) history.replaceState(null,'',routeUrl('files'));
    }
  }

  async function sharedFile(id, entry) {
    if (entry.file) return entry.file;
    const response = await pending(id, entry.index);
    if (!response.ok) throw Error('공유 파일이 만료되었어요. 다시 공유해 주세요.');
    const blob = await response.blob();
    if (blob.size !== entry.size) throw Error('공유 파일을 다시 받아 주세요.');
    return new File([blob], entry.name, {type:mimeFor(entry.mime, entry.name)});
  }

  async function stageDeviceFiles(entries) {
    const form = new FormData();
    for (const entry of entries) form.append('files', entry.file);
    const response = await fetch('/myon-share-files?device=1', {method:'POST', body:form, cache:'no-store',
      headers:{'X-Myon-Share':'1'}});
    if (!response.ok) throw Error('기기 파일을 보관하지 못했어요. 다시 선택해 주세요.');
    const staged = await response.json();
    if (!uuid.test(staged.id)) throw Error('기기 파일을 다시 선택해 주세요.');
    location.hash = routeUrl('files','','share-files:' + staged.id);
    return staged.id;
  }

  function showImport(id, entries, fromShare) {
    if (shareDialog?.open) return;
    const dialog = node('dialog');
    dialog.id = 'myon-share-dialog';
    dialog.setAttribute('aria-labelledby','myon-share-title');
    shareDialog = dialog;
    const shell = node('div', '', 'share-body');
    const heading = node('h2', fromShare ? '마이온에 담기' : '기기 파일 가져오기');
    heading.id = 'myon-share-title';
    heading.tabIndex = -1;
    const top = node('div', '', 'share-top');
    const close = button('나중에', () => dialog.close());
    top.append(heading,close);
    const help = node('p','','form-note');
    const list = node('div','','share-flow');
    const preview = node('section','','myon-share-preview');
    preview.hidden = true;
    const status = node('p','','myon-share-status form-note');
    status.setAttribute('role','status');
    const group = classify();
    group.setAttribute('aria-label','자료실 분류');
    group.value = 'folder:' + defaultLibraryFolder[kindFor(mimeFor(entries[0].mime, entries[0].name))];
    const updateDestination = () => {
      help.textContent = group.value === faxDestination
        ? '받은 팩스는 업무공간의 업무노트에서 보입니다. 원본은 기존 Google Drive ‘나의 작업장’에 보관됩니다.'
        : '저장 위치에서 받은 팩스를 고르면 업무공간으로 보낼 수 있어요. 원본은 기존 Google Drive ‘나의 작업장’에 보관됩니다.';
    };
    group.addEventListener('change',updateDestination);
    const controls = entries.map(entry => {
      const row = node('div','','share-item');
      const selection = node('label');
      const checked = node('input');
      checked.type = 'checkbox';
      checked.checked = true;
      selection.append(checked, node('span',entry.name));
      const show = button('미리보기', async () => {
        if (preview.hidden === false && preview.dataset.index === String(entry.index)) {
          closePreview();
          return;
        }
        closePreview();
        preview.hidden = false;
        preview.dataset.index = String(entry.index);
        preview.textContent = '파일을 여는 중이에요…';
        const controller = new AbortController();
        openPreview = controller;
        try {
          const file = await sharedFile(id,entry);
          if (!controller.signal.aborted) await previewFile(file,preview,controller.signal);
        } catch(error) { if (!controller.signal.aborted) preview.textContent = error.message; }
      });
      row.append(selection,show);
      list.append(row);
      return {entry,checked,show};
    });
    function closePreview() {
      openPreview?.abort();
      openPreview = null;
      preview.hidden = true;
      preview.replaceChildren();
    }
    const footer = node('div','','share-footer');
    const cancel = button('가져오기 취소', async () => {
      if (fromShare) await pending(id,undefined,'DELETE').catch(() => {});
      if (currentShare() === id) location.hash = routeUrl('files');
      dialog.close();
    });
    const save = button('PC에서도 보이게 저장', async () => {
      if (shareSaving) return;
      const picked = controls.filter(control => control.checked.checked);
      if (!picked.length) { status.textContent = '담을 파일을 선택해 주세요.'; return; }
      if (!connected()) {
        status.textContent = 'Google 연결을 시작합니다.';
        try {
          if (!fromShare) {
            const staged = await stageDeviceFiles(entries);
            sessionStorage.setItem('myon-share-group:' + staged,group.value);
            sessionStorage.setItem('myon-share-checked:' + staged,JSON.stringify(picked.map(item => item.entry.index)));
          } else {
            sessionStorage.setItem('myon-share-group:' + id,group.value);
            sessionStorage.setItem('myon-share-checked:' + id,JSON.stringify(picked.map(item => item.entry.index)));
          }
          await myonStartGoogle(true);
        } catch(error) { status.textContent = error.message; }
        return;
      }
      shareSaving = true;
      const classification = group.value;
      save.disabled = close.disabled = cancel.disabled = group.disabled = true;
      for (const control of controls) control.checked.disabled = control.show.disabled = true;
      try {
        const owner = myonState.owner;
        const work = () => saveSelection(id,picked.map(item => item.entry),classification,status,owner);
        const last = navigator.locks ? await navigator.locks.request('myon-share:'+owner+':'+id,work) : await work();
        if (fromShare) {
          await pending(id,undefined,'DELETE').catch(() => {});
          sessionStorage.removeItem('myon-share-group:' + id);
          sessionStorage.removeItem('myon-share-checked:' + id);
        }
        dialog.close();
        const destination = classification === faxDestination ? 'workshop' : 'files';
        location.hash = routeUrl(destination,picked.length === 1 ? last : '');
        notify(classification === faxDestination
          ? '받은 팩스를 업무공간에 담았어요. PC에서도 업무노트에서 볼 수 있어요.'
          : '저장 확인 · 같은 계정의 PC에서도 열 수 있어요.');
      } catch(error) { status.textContent = error.message; }
      finally {
        shareSaving = false;
        save.disabled = close.disabled = cancel.disabled = group.disabled = false;
        for (const control of controls) control.checked.disabled = control.show.disabled = false;
      }
    },'btn primary');
    footer.append(cancel,save);
    shell.append(top,help,list,preview,group,status,footer);
    dialog.append(shell);
    dialog.addEventListener('cancel', event => { if (shareSaving) event.preventDefault(); });
    dialog.addEventListener('close', () => {
      closePreview();
      dialog.remove();
      shareDialog = null;
    }, {once:true});
    const previousGroup = sessionStorage.getItem('myon-share-group:' + id);
    if (previousGroup && [...group.options].some(option => option.value === previousGroup)) group.value = previousGroup;
    updateDestination();
    const previousSelection = sessionStorage.getItem('myon-share-checked:' + id);
    if (previousSelection) {
      const selected = new Set(JSON.parse(previousSelection));
      for (const control of controls) control.checked.checked = selected.has(control.entry.index);
    }
    document.body.append(dialog);
    dialog.showModal();
    heading.focus();
  }

  async function recoverDriveFile(id,key,folder) {
    try {
      const file = await myonDrive('/files/'+encodeURIComponent(id)+'?fields=id,webViewLink,parents,trashed,appProperties');
      if (file.trashed || !file.parents?.includes(folder) || file.appProperties?.myonLibraryShare !== key) {
        throw Error('Drive에서 이 파일을 확인할 수 없어요. 기존 자료를 확인해 주세요.');
      }
      return file;
    } catch(error) {
      if (error.status === 404) return null;
      throw error;
    }
  }
  async function upload(file, folder, key, owner) {
    const reservation = 'myon-share-drive:'+owner+':'+key;
    let id = localStorage.getItem(reservation);
    if (!driveId.test(id || '')) {
      const response = await myonDrive('/files/generateIds?count=1&space=drive&type=files');
      id = response.ids?.[0];
      if (!driveId.test(id || '')) throw Error('Drive 파일 번호를 준비하지 못했어요.');
      safeOwner(owner);
      localStorage.setItem(reservation,id);
    }
    const existing = await recoverDriveFile(id,key,folder);
    if (existing) return {file:existing,reservation};
    const boundary = 'myon_'+uuid146().replaceAll('-','');
    const mime = mimeFor(file.type,file.name);
    const metadata = {id,name:file.name,parents:[folder],appProperties:{myonLibraryShare:key}};
    const data = new Blob([
      '--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n',
      JSON.stringify(metadata),'\r\n--'+boundary+'\r\nContent-Type: '+mime+'\r\n\r\n',
      file,'\r\n--'+boundary+'--\r\n'
    ]);
    try {
      const saved = await myonDrive('/files?uploadType=multipart&fields=id,webViewLink',{
        method:'POST',type:'multipart/related; boundary='+boundary,body:data,upload:true
      });
      if (saved.id !== id) throw Error('Drive 저장 여부를 확인하지 못했어요.');
      return {file:saved,reservation};
    } catch(error) {
      if (error.status !== 409) throw error;
      const saved = await recoverDriveFile(id,key,folder);
      if (!saved) throw error;
      return {file:saved,reservation};
    }
  }
  async function confirmRecord(id, owner) {
    for (let attempt = 0; attempt < 2; attempt++) {
      await myonSync();
      safeOwner(owner);
      if (myonState.versions.has('files:'+id) && !myonState.queue.has('files:'+id)) return;
    }
    throw Error('Drive 파일은 보관됐어요. 자료실 동기화가 대기 중이니 다시 저장을 눌러 주세요.');
  }
  async function saveSelection(id, entries, classification, status, owner) {
    safeOwner(owner);
    if (classification === faxDestination) return saveFaxes(id,entries,status,owner);
    const separator = classification.indexOf(':');
    const value = classification.slice(separator + 1);
    const topic = classification.startsWith('topic:') ? value : '';
    const folderKey = topic ? '생활·사업 지식센터' : value;
    if (!Object.hasOwn(libraryFolders,folderKey) || (topic && !library144Topics.includes(topic))) {
      throw Error('자료실 분류를 선택해 주세요.');
    }
    let folder;
    let last;
    for (const entry of entries) {
      safeOwner(owner);
      last = recordId(id,entry.index);
      const existing = readForWrite().files.find(row => row.id === last);
      if (!existing) {
        status.textContent = entry.name + ' · Drive에 보관 중';
        if (!folder) folder = await myonDriveFolder(true,true);
        const content = await sharedFile(id,entry);
        const {file} = await upload(content,folder,last,owner);
        safeOwner(owner);
        const mime = mimeFor(content.type,content.name);
        persist('files',{
          id:last,date:koreaDay(),title:(entry.name.replace(/\.[^.]+$/u,'') || entry.name).slice(0,180),
          kind:kindFor(mime),folder:folderKey,libraryTopic:topic,librarySource:'휴대폰·기기에서 가져온 파일',
          url:'https://drive.google.com/open?id='+encodeURIComponent(file.id),
          myonSharedDriveId:file.id,myonSharedMime:mime,myonSharedName:entry.name
        },null);
      }
      status.textContent = entry.name + ' · 자료실 동기화 중';
      await confirmRecord(last,owner);
      localStorage.removeItem('myon-share-drive:'+owner+':'+last);
    }
    return last;
  }

  async function saveFaxes(id, entries, status, owner) {
    const projects = await workshopQuery('list');
    const known = new Map(projects.filter(project => project.myonFaxShareKey)
      .map(project => [project.myonFaxShareKey,project]));
    let folder;
    let last;
    for (const entry of entries) {
      safeOwner(owner);
      const key = recordId(id,entry.index);
      const stored = known.get(key);
      if (stored) {
        last = stored.id;
        continue;
      }
      status.textContent = entry.name + ' · Drive에 원본 보관 중';
      if (!folder) folder = await myonDriveFolder(true,true);
      const content = await sharedFile(id,entry);
      const {file,reservation} = await upload(content,folder,key,owner);
      safeOwner(owner);
      const card = myonDriveCard({...file,name:entry.name},true);
      status.textContent = entry.name + ' · 업무공간에 연결 중';
      const saved = await workshopQuery('one',card.id, existing => ({
        ...card,
        ...existing,
        topic:existing?.topic || '받은 팩스',
        myonFaxShareKey:key,
        myonSharedDriveId:file.id,
        myonSharedMime:mimeFor(content.type,content.name),
        myonSharedName:entry.name
      }));
      safeOwner(owner);
      if (!saved || saved.myonSharedDriveId !== file.id) throw Error('업무공간 연결을 확인하지 못했어요. 다시 저장해 주세요.');
      last = saved.id;
      localStorage.removeItem(reservation);
    }
    return last;
  }
  function loadPdfRuntime() {
    pdfRuntime ||= import('/myon-preview/pdf.min.mjs').then(runtime => {
      runtime.GlobalWorkerOptions.workerSrc = '/myon-preview/pdf.worker.min.mjs';
      return runtime;
    }).catch(error => { pdfRuntime = undefined; throw error; });
    return pdfRuntime;
  }

  const pdfParameters = data => ({data,isEvalSupported:false,useWasm:false,useSystemFonts:true,useWorkerFetch:false});

  async function renderPdf(file, panel, signal, initialPage = 1) {
    const pdf = await loadPdfRuntime();
    const data = new Uint8Array(await file.arrayBuffer());
    if (signal.aborted) return;
    const task = pdf.getDocument(pdfParameters(data));
    signal.addEventListener('abort', () => { void task.destroy().catch(() => {}); }, {once:true});
    const book = await task.promise;
    if (signal.aborted) return;
    const image = node('canvas');
    image.setAttribute('aria-label','PDF 페이지 미리보기');
    const actions = node('div','','actions');
    const count = node('span');
    count.setAttribute('role','status');
    const previous = button('이전', () => void display(page - 1));
    const next = button('다음', () => void display(page + 1));
    actions.append(previous,count,next);
    actions.hidden = book.numPages < 2;
    panel.replaceChildren(image,actions);
    let page = 1;
    async function display(number) {
      if (number < 1 || number > book.numPages) return;
      previous.disabled = next.disabled = true;
      try {
        const sheet = await book.getPage(number);
        if (signal.aborted) return;
        const original = sheet.getViewport({scale:1});
        const scale = Math.min(2, Math.max(panel.clientWidth,280) * Math.min(devicePixelRatio,2) / original.width);
        const viewport = sheet.getViewport({scale});
        image.width = Math.ceil(viewport.width);
        image.height = Math.ceil(viewport.height);
        await sheet.render({canvas:image,viewport}).promise;
        page = number;
        count.textContent = number + ' / ' + book.numPages + '쪽';
        previous.disabled = page === 1;
        next.disabled = page === book.numPages;
      } catch { if (!signal.aborted) panel.textContent = 'PDF를 미리 볼 수 없어요. 원본을 열어 주세요.'; }
    }
    await display(Math.min(initialPage,book.numPages));
  }
  function asImage(file) {
    return new Promise((resolve,reject) => {
      const reader = new FileReader();
      reader.addEventListener('load', () => resolve(reader.result), {once:true});
      reader.addEventListener('error', () => reject(Error('사진을 열지 못했어요.')), {once:true});
      reader.readAsDataURL(file);
    });
  }
  async function previewFile(file, panel, signal, row, initialTime) {
    const mime = mimeFor(file.type,file.name);
    if (mime === 'application/pdf') return renderPdf(file,panel,signal);
    if (/^text\/(plain|csv|markdown)$/u.test(mime)) {
      const content = await file.slice(0,256 * 1024).text();
      if (!signal.aborted) panel.replaceChildren(node('pre',content));
      return;
    }
    if (/^image\/(jpeg|png|webp|gif|avif)$/u.test(mime)) {
      const image = node('img');
      image.alt = file.name;
      image.src = await asImage(file.slice(0,file.size,mime));
      image.addEventListener('error', () => { if (!signal.aborted) panel.textContent = '이 사진은 Drive에서 열어 주세요.'; });
      if (!signal.aborted) panel.replaceChildren(image);
      return;
    }
    const mediaType = mime.split('/')[0];
    if (!['audio','video'].includes(mediaType)) {
      panel.textContent = '이 파일은 Drive 원본에서 열 수 있어요.';
      return;
    }
    const media = node(mediaType);
    media.controls = true;
    media.preload = 'metadata';
    media.playsInline = true;
    const source = URL.createObjectURL(file.slice(0,file.size,mime));
    signal.addEventListener('abort', () => { media.pause(); URL.revokeObjectURL(source); }, {once:true});
    media.addEventListener('error', () => { if (!signal.aborted) panel.textContent = '이 기기에서 재생할 수 없어요. Drive 원본에서 열어 주세요.'; });
    panel.replaceChildren(media);
    if (row && mediaType === 'audio') keepPosition(media,row,panel,signal,initialTime);
    else if (initialTime != null) media.addEventListener('loadedmetadata', () => seekTo(media,initialTime),{once:true});
    media.src = initialTime == null ? source : source+'#t='+initialTime;
    if (initialTime != null) void media.play().catch(() => {});
  }

  function seekTo(media,seconds) {
    if (Number.isFinite(media.duration) && seconds >= 0 && seconds < media.duration) media.currentTime = seconds;
  }

  function keepPosition(media,row,panel,signal,initialTime) {
    const owner = myonState.owner;
    const progress = node('p','','form-note');
    progress.hidden = true;
    panel.prepend(progress);
    let saved = Number(row.myonPlaybackSecond) || 0;
    let changed = false;
    let lastTick = Date.now();
    media.addEventListener('loadedmetadata', () => {
      const start = initialTime ?? saved;
      if (!(start > 0 && Number.isFinite(media.duration) && start < media.duration - .5)) return;
      seekTo(media,start);
      progress.textContent = Math.floor(start / 60) + ':' + String(Math.floor(start % 60)).padStart(2,'0') +
        (initialTime == null ? '부터 이어 듣기' : '부터 듣기');
      progress.hidden = false;
    },{once:true});
    media.addEventListener('play', () => { changed = true; });
    const remember = (finished = false) => {
      if (!changed || owner !== myonState.owner || media.readyState < 1) return;
      const seconds = finished ? 0 : Math.floor(media.currentTime);
      if (seconds === saved) return;
      try {
        const current = readForWrite().files.find(item => item.id === row.id);
        if (!current || current.myonSharedDriveId !== row.myonSharedDriveId) return;
        persist('files',{...current,myonPlaybackSecond:seconds},current);
        saved = seconds;
      } catch { /* A future pause can retry after the latest record loads. */ }
    };
    media.addEventListener('pause', () => remember(media.ended));
    media.addEventListener('ended', () => remember(true));
    media.addEventListener('timeupdate', () => {
      if (!media.paused && Date.now() - lastTick > 15000) {
        lastTick = Date.now();
        remember();
      }
    });
    const leave = () => remember(media.ended);
    window.addEventListener('pagehide',leave,{once:true});
    signal.addEventListener('abort', () => {
      window.removeEventListener('pagehide',leave);
      leave();
    },{once:true});
  }

  function addDetailPreview() {
    const {page,id} = route();
    const workshop = page === 'workshop';
    const host = document.querySelector(workshop ? '#view .workshop .notebook-results' : '#detail .detail');
    const key = page + ':' + id;
    if (linkDetail && (!host?.contains(linkDetail.section) || linkDetail.key !== key)) {
      linkDetail.controller?.abort();
      linkDetail.section.remove();
      linkDetail = null;
    }
    if (!id || !host || linkDetail) return;
    if (workshop) {
      if (checkedWorkshopHost === host) return;
      checkedWorkshopHost = host;
      void workshopQuery('one',id).then(project => {
        const current = route();
        if (host.isConnected && current.page === 'workshop' && current.id === id && project?.myonFaxShareKey) {
          mountStoredPreview(host,key,project,true);
        }
      }).catch(() => {});
    } else if (page === 'files') {
      mountStoredPreview(host,key,data.files.find(item => item.id === id),false);
    }
  }
  function mountStoredPreview(host,key,row,workshop) {
    if (!row || !driveId.test(row.myonSharedDriveId || '') || !row.myonSharedName) return;
    const section = node('section','','myon-share-detail');
    const preview = node('div','','myon-share-preview');
    preview.hidden = true;
    const state = node('p','','form-note');
    const current = {key,section,controller:null};
    linkDetail = current;
    const synced = () => workshop || myonState.versions.has('files:'+row.id) && !myonState.queue.has('files:'+row.id);
    state.textContent = synced() ? 'Drive 저장 확인 · 같은 계정의 PC에서도 열 수 있어요.' : '자료실 동기화 확인 중';
    const show = button('파일 미리보기', async () => {
      if (!preview.hidden) {
        current.controller?.abort();
        preview.replaceChildren();
        preview.hidden = true;
        show.setAttribute('aria-expanded','false');
        return;
      }
      preview.hidden = false;
      show.setAttribute('aria-expanded','true');
      if (!connected()) {
        preview.replaceChildren(node('p','마이온 안에서 미리 보려면 Google을 연결해 주세요.'),
          button('Google 연결', () => {
            void myonStartGoogle(true).catch(error => { preview.textContent = error.message; });
          }));
        return;
      }
      const controller = new AbortController();
      current.controller = controller;
      preview.textContent = 'Drive 파일을 여는 중이에요…';
      try {
        const content = await myonDrive('/files/'+encodeURIComponent(row.myonSharedDriveId)+'?alt=media',{asBlob:true});
        if (!controller.signal.aborted) {
          await previewFile(new File([content],row.myonSharedName,{type:row.myonSharedMime}),preview,controller.signal,workshop ? undefined : row);
        }
      } catch (error) {
        if (!controller.signal.aborted) preview.textContent = error.message || 'Drive 원본을 열어 주세요.';
      }
    });
    show.setAttribute('aria-expanded','false');
    section.append(state,show,preview);
    host.querySelector(workshop ? 'h2' : '.detail-header')?.after(section);
  }

  function refresh() {
    if (!applicationReady()) return;
    addDevicePicker();
    addDetailPreview();
    if (currentShare()) void readShared(currentShare());
    else activeRoute = '';
  }
  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => { scheduled = false; refresh(); });
  }
  if (typeof installLibraryContentSearch === 'function') {
    try {
      installLibraryContentSearch({
        node, button, maxBytes, driveId, mimeFor, connected, renderPdf, loadPdfRuntime,
        pdfParameters, previewFile, applicationReady, notify
      });
    } catch (error) {
      console.error('마이온 자료실 내용 검색을 연결하지 못했어요.',error);
    }
  }
  window.addEventListener('hashchange',schedule);
  const view = document.getElementById('view');
  if (view) new MutationObserver(schedule).observe(view,{childList:true,subtree:true});
  refresh();
  if (!applicationReady()) {
    let checks = 0;
    sharePoll = setInterval(() => {
      if (applicationReady() || ++checks > 100) {
        clearInterval(sharePoll);
        refresh();
      }
    },200);
  }
})();
