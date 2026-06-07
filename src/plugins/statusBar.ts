import type { Plugin, PluginContext } from '../types';

const statusBar: Plugin = {
  name: 'statusBar',
  order: 100,
  css: '' +
    '.te-statusbar {' +
    '  display: flex; justify-content: space-between; gap: 1rem;' +
    '  padding: 4px 8px; font-size: .75rem; color: #6c757d;' +
    '  background: #f8f9fa; border: 1px solid #dee2e6;' +
    '  border-top: none; border-radius: 0 0 .375rem .375rem;' +
    '}' +
    '.te-statusbar .te-status-tag {' +
    '  font-weight: 600;' +
    '  font-family: monospace;' +
    '}',
  init(ctx: PluginContext): void {
    if(ctx.features.statusBar === false) return;
    var editor = ctx.editor;

    var bar = document.createElement('div');
    bar.className = 'te-statusbar';
    bar.innerHTML = '<span class="te-status-tag"></span><span class="te-status-right"><span class="te-status-words">0 words</span><span class="te-status-chars">0 characters</span></span>';
    editor.parentNode!.insertBefore(bar, editor.nextSibling);

    function getActiveTag(): string {
      var sel = window.getSelection();
      if(!sel || sel.rangeCount === 0) return '';
      var n: Node | null = sel.anchorNode;
      if(n && n.nodeType === 3) n = n.parentNode;
      if(!n || !editor.contains(n)) return '';
      var tag = '';
      var el: HTMLElement | null = n as HTMLElement;
      while(el && el !== editor){
        var t = el.tagName ? el.tagName.toLowerCase() : '';
        if(['p','h1','h2','h3','h4','h5','h6','div','blockquote','pre','li','td','th','ol','ul','table','thead','tbody','tfoot','tr'].indexOf(t) !== -1){
          tag = t;
          break;
        }
        el = el.parentElement;
      }
      return tag;
    }

    function update(): void {
      var sel = window.getSelection();
      var hasSel = sel && !sel.isCollapsed && editor.contains(sel.anchorNode) && editor.contains(sel.focusNode);
      var text = editor.textContent || '';
      var words = text.trim() ? text.trim().split(/\s+/).length : 0;
      var chars = text.length;
      var tagEl = bar.querySelector('.te-status-tag') as HTMLElement | null;
      var rightEl = bar.querySelector('.te-status-right') as HTMLElement | null;
      if(tagEl) tagEl.textContent = getActiveTag();
      if(rightEl){
        var wEl = rightEl.querySelector('.te-status-words') as HTMLElement | null;
        var cEl = rightEl.querySelector('.te-status-chars') as HTMLElement | null;
        if(!wEl || !cEl){
          rightEl.innerHTML = '<span class="te-status-words"></span><span class="te-status-chars"></span>';
          wEl = rightEl.querySelector('.te-status-words') as HTMLElement | null;
          cEl = rightEl.querySelector('.te-status-chars') as HTMLElement | null;
        }
        if(wEl) wEl.textContent = words + ' word' + (words !== 1 ? 's' : '');
        if(cEl) cEl.textContent = chars + ' character' + (chars !== 1 ? 's' : '');
        if(hasSel){
          var selText = sel!.toString();
          var selWords = selText.trim() ? selText.trim().split(/\s+/).length : 0;
          var txt = selWords + ' word' + (selWords !== 1 ? 's' : '') + ', ' + selText.length + ' char selected  |  ' + words + ' word' + (words !== 1 ? 's' : '') + ', ' + chars + ' characters';
          if(wEl) wEl.style.display = 'none';
          if(cEl) cEl.textContent = txt;
        } else {
          if(wEl) wEl.style.display = '';
        }
      }
    }

    editor.addEventListener('input', update);
    editor.addEventListener('paste', function(){ setTimeout(update, 100); });
    document.addEventListener('selectionchange', function(){
      if(document.activeElement === editor || editor.contains(document.activeElement)) update();
    });
    update();
  }
};

export default statusBar;
