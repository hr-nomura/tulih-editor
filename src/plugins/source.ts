import type { Plugin, PluginContext } from '../types';

const source: Plugin = {
  name: 'source',
  order: 65,
  css: '' +
    '.te-source-toggle.active { background: #e7f1ff; border-color: #b6d4fe; }' +
    '.te-editor.te-source-mode { display: none; }' +
    '.te-source-textarea {' +
    '  width: 100%; min-height: 200px; border: 1px solid #dee2e6;' +
    '  border-radius: .375rem; padding: .75rem; resize: vertical;' +
    '  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;' +
    '  font-size: .85rem; line-height: 1.6; display: none;' +
    '}',
  toolbarHTML: '<button type="button" class="btn btn-sm btn-outline-secondary" title="Toggle source" data-cmd="editSource"><i class="ti ti-source-code"></i></button>',
  init(ctx: PluginContext): void {
    if(!ctx.features.source) return;

    var btn = ctx.wrapper.querySelector('[data-cmd="editSource"]') as HTMLButtonElement | null;
    if(!btn) return;

    var ta = document.createElement('textarea');
    ta.className = 'te-source-textarea';
    ta.spellcheck = false;
    ctx.editor.parentNode!.insertBefore(ta, ctx.editor);

    var sourceMode = false;

    function formatSource(html: string): string {
      if(!html) return '';
      var out = String(html);
      var blockTags = ['p','h1','h2','h3','h4','h5','h6','blockquote','pre','li','tr','thead','tbody','tfoot','table','ul','ol'];
      blockTags.forEach(function(tag){
        var openRe = new RegExp('<' + tag + '(\\s[^>]*)?>', 'gi');
        var closeRe = new RegExp('</' + tag + '>', 'gi');
        out = out.replace(openRe, function(m){ return '\n' + m; });
        out = out.replace(closeRe, function(m){ return m + '\n'; });
      });
      out = out.replace(/\n{2,}/g, '\n');
      return out.trim();
    }

    function toggleSource(){
      sourceMode = !sourceMode;
      if(sourceMode){
        ta.value = formatSource(ctx.editor.innerHTML);
        ctx.editor.classList.add('te-source-mode');
        ta.style.display = 'block';
        ta.focus();
      } else {
        var safe = ctx.utils.sanitizeHTML ? ctx.utils.sanitizeHTML(ta.value, ctx.options.sanitize || {}) : ta.value;
        ctx.editor.innerHTML = safe;
        ctx.editor.classList.remove('te-source-mode');
        ta.style.display = 'none';
        ctx.editor.focus();
      }
      btn!.classList.toggle('active', sourceMode);
      var allControls = ctx.toolbar.querySelectorAll('[data-cmd], select, input');
      for(var i = 0; i < allControls.length; i++){
        if(allControls[i] === btn) continue;
        if(sourceMode){
          (allControls[i] as HTMLElement).setAttribute('disabled', 'disabled');
          (allControls[i] as HTMLElement).style.opacity = '.4';
          (allControls[i] as HTMLElement).style.pointerEvents = 'none';
        } else {
          (allControls[i] as HTMLElement).removeAttribute('disabled');
          (allControls[i] as HTMLElement).style.opacity = '';
          (allControls[i] as HTMLElement).style.pointerEvents = '';
        }
      }
    }

    btn.addEventListener('click', toggleSource);
  }
};

export default source;
