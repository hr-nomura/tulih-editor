import type { Plugin, PluginContext } from '../types';

var STORAGE_PREFIX = 'te-autosave-';

function getStorageKey(textarea: HTMLTextAreaElement): string {
  var id = textarea.id || textarea.name || textarea.className || '';
  return STORAGE_PREFIX + (id || Math.random().toString(36).slice(2, 8));
}

const autosave: Plugin = {
  name: 'autosave',
  order: 210,
  css: '' +
    '.te-autosave-badge {' +
    '  font-size: .7rem; padding: 1px 6px; border-radius: 8px;' +
    '  line-height: 1.4; opacity: .6; margin-left: auto;' +
    '}' +
    '.te-autosave-badge.saved { background: #d1e7dd; color: #0f5132; }' +
    '.te-autosave-badge.unsaved { background: #fff3cd; color: #664d03; }',
  init(ctx: PluginContext): void {
    if(!ctx.features.autosave) return;

    var key = getStorageKey(ctx.textarea);

    try {
      var saved = localStorage.getItem(key);
      if(saved && saved !== ctx.editor.innerHTML){
        ctx.editor.innerHTML = saved;
      }
    } catch(_){}

    var badge = document.createElement('span');
    badge.className = 'te-autosave-badge saved';
    badge.textContent = 'Saved';
    var rightEl = ctx.wrapper.querySelector('.te-status-right') as HTMLElement | null;
    if(rightEl){
      rightEl.style.display = 'inline-flex';
      rightEl.style.alignItems = 'center';
      rightEl.style.gap = '8px';
      rightEl.appendChild(badge);
    }

    function setStatus(saved: boolean): void {
      badge.textContent = saved ? 'Saved' : 'Unsaved';
      badge.className = 'te-autosave-badge ' + (saved ? 'saved' : 'unsaved');
    }

    var saveTimer: ReturnType<typeof setTimeout> | null = null;
    function save(): void {
      setStatus(false);
      if(saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(function(){
        try {
          localStorage.setItem(key, ctx.editor.innerHTML);
          setStatus(true);
        } catch(_){}
      }, 500);
    }

    ctx.editor.addEventListener('input', save);
    ctx.editor.addEventListener('paste', save);

    ctx.editor.addEventListener('blur', function(){
      try { localStorage.removeItem(key); } catch(_){}
    });
  }
};

export default autosave;
