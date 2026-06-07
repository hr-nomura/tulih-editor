import type { Plugin, PluginContext } from '../types';

var FONTS = [
  'Arial',
  'Arial Black',
  'Comic Sans MS',
  'Courier New',
  'Georgia',
  'Impact',
  'Lucida Console',
  'Tahoma',
  'Times New Roman',
  'Trebuchet MS',
  'Verdana'
];

const fontFamily: Plugin = {
  name: 'fontFamily',
  order: 28,
  css: '' +
    '.te-fontfamily-select { width: auto; }',
  toolbarHTML: '' +
    '<span class="te-dropdown-icon"><i class="ti ti-typography"></i></span>' +
    '<select class="te-fontfamily form-select form-select-sm te-fontfamily-select" title="Font family">' +
    '  <option value="">Normal</option>' +
        FONTS.map(function(f){ return '<option value="' + f + '">' + f + '</option>'; }).join('') +
    '</select>',
  init(ctx: PluginContext): void {
    if(!ctx.features.fontFamily) return;
    var sel = ctx.wrapper.querySelector('.te-fontfamily') as HTMLSelectElement | null;
    if(!sel) return;
    sel.addEventListener('change', function(){
      var v = sel!.value;
      if(!v) return;
      document.execCommand('fontName', false, v);
      ctx.editor.focus();
    });
  }
};

export default fontFamily;
