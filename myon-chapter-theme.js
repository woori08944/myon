/* Style existing chapter roots only. No records, accounts, routes or permissions change. */
(() => {
  'use strict';
  const css = __MYON_CHAPTER_SHADOW_CSS__;
  const watched = new WeakSet();
  let scheduled = false;
  function install(root) {
    if (!root.querySelector('style[data-myon-chapter-theme]')) {
      const style = document.createElement('style');
      style.dataset.myonChapterTheme = '20261204';
      style.textContent = css;
      root.append(style);
    }
    if (!watched.has(root)) {
      watched.add(root);
      new MutationObserver(schedule).observe(root,{childList:true,subtree:true});
    }
    for (const node of root.querySelectorAll('*')) if (node.shadowRoot) install(node.shadowRoot);
  }
  function scan() {
    scheduled = false;
    const view = document.getElementById('view');
    if (!view) return;
    for (const node of view.querySelectorAll('*')) if (node.shadowRoot) install(node.shadowRoot);
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(scan);
  }
  const view = document.getElementById('view');
  if (view) new MutationObserver(schedule).observe(view,{childList:true,subtree:true});
  scan();
})();
