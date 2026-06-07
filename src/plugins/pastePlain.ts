import type { Plugin, PluginContext } from '../types';
import * as H from '../core/helpers';

const pastePlain: Plugin = {
  name: 'pastePlain',
  order: 24,
  css: '' +
    '.te-pasteplain-btn.active { background: #e7f1ff; border-color: #b6d4fe; }',
  toolbarHTML: '<button type="button" class="btn btn-sm btn-light te-pasteplain-btn" title="Paste as plain text" data-cmd="togglePastePlain"><i class="ti ti-clipboard"></i></button>',
  init(ctx: PluginContext): void {
    if(!ctx.features.pastePlain) return;
    var editor = ctx.editor;
    ctx._pastePlain = false;

    var btn = ctx.wrapper.querySelector('[data-cmd="togglePastePlain"]');
    if(btn){
      btn.addEventListener('click', function(){
        ctx._pastePlain = !ctx._pastePlain;
        (btn as HTMLElement).classList.toggle('active', ctx._pastePlain as boolean);
      });
    }

    editor.addEventListener('paste', function(e: ClipboardEvent){
      if(!ctx._pastePlain) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      var text = (e.clipboardData && e.clipboardData.getData('text/plain')) || '';
      if(text){
        var safe = H.escapeHtml(text);
        var html = '<p>' + safe.replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>') + '</p>';
        document.execCommand('insertHTML', false, html);
      }
      setTimeout(function(){
        try {
          H.normalizeParagraphs(editor);
          H.ensureInitialParagraph(editor);
        } catch(_){}
      }, 0);
    }, true);
  }
};

export default pastePlain;
