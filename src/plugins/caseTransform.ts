import type { Plugin, PluginContext } from '../types';

const caseTransform: Plugin = {
  name: 'caseTransform',
  order: 31,
  toolbarHTML: '' +
    '<select class="te-case form-select form-select-sm" title="Change case">' +
    '  <option value="">Case</option>' +
    '  <option value="upper">UPPERCASE</option>' +
    '  <option value="lower">lowercase</option>' +
    '  <option value="title">Title Case</option>' +
    '  <option value="sentence">Sentence case</option>' +
    '</select>',
  init(ctx: PluginContext): void {
    if(ctx.features.caseTransform === false) return;
    var sel = ctx.wrapper.querySelector('.te-case') as HTMLSelectElement | null;
    if(!sel) return;

    sel.addEventListener('mousedown', function(){
      ctx.saveSel();
    });

    sel.addEventListener('change', function(){
      var v = sel!.value;
      sel!.value = '';
      if(!v) return;

      ctx.restoreSel();

      var s = window.getSelection();
      if(!s || s.isCollapsed || !s.rangeCount) return;
      var text = s.toString();
      if(!text) return;

      var transformed: string;
      switch(v){
        case 'upper': transformed = text.toUpperCase(); break;
        case 'lower': transformed = text.toLowerCase(); break;
        case 'title':
          transformed = text.toLowerCase().replace(/\b\w/g, function(m){ return m.toUpperCase(); });
          break;
        case 'sentence':
          transformed = text.charAt(0).toUpperCase() + text.slice(1).toLowerCase().replace(/([.!?]\s+)(\w)/g, function(m){ return m.toUpperCase(); });
          break;
        default: return;
      }

      document.execCommand('insertText', false, transformed);
      ctx.editor.focus();
    });
  }
};

export default caseTransform;
