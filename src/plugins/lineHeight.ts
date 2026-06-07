import type { Plugin, PluginContext } from '../types';

const lineHeight: Plugin = {
  name: 'lineHeight',
  order: 26,
  css: '' +
    '.te-lh-select { width: auto; }',
  toolbarHTML: '' +
    '<select class="te-lh form-select form-select-sm te-lh-select" title="Line height">' +
    '  <option value="" disabled selected>Line Height</option>' +
    '  <option value="1">1</option>' +
    '  <option value="1.15">1.15</option>' +
    '  <option value="1.5">1.5</option>' +
    '  <option value="1.8">1.8</option>' +
    '  <option value="2">2</option>' +
    '  <option value="2.5">2.5</option>' +
    '  <option value="3">3</option>' +
    '</select>',
  init(ctx: PluginContext): void {
    if(!ctx.features.lineHeight) return;
    var sel = ctx.wrapper.querySelector('.te-lh') as HTMLSelectElement | null;
    if(!sel) return;
    sel.addEventListener('change', function(){
      var v = sel!.value;
      if(!v) return;
      document.execCommand('formatBlock', false, 'p');
      var s = window.getSelection();
      if(!s || !s.rangeCount) return;
      var node: Node | null = s.anchorNode;
      if(node && node.nodeType === 3) node = node.parentNode;
      var block = node && (node as Element).closest && (node as Element).closest('p,h1,h2,h3,h4,h5,h6,div,li,blockquote');
      if(block && ctx.wrapper.contains(block)){
        (block as HTMLElement).style.lineHeight = v;
      }
      ctx.editor.focus();
    });
  }
};

export default lineHeight;
