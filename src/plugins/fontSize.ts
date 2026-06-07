import type { Plugin, PluginContext } from '../types';
import * as H from '../core/helpers';

var FONT_SIZES = ['8', '9', '10', '11', '12', '13', '14', '16', '18', '20', '22', '24', '26', '28', '36', '48', '72'];

const fontSize: Plugin = {
  name: 'fontSize',
  order: 27,
  css: '' +
    '.te-fontsize-select { width: auto; }',
  toolbarHTML: '' +
    '<span class="te-dropdown-icon te-dropdown-icon-text">Aa</span>' +
    '<select class="te-fontsize form-select form-select-sm te-fontsize-select" title="Font size">' +
    '  <option value="">Normal</option>' +
        FONT_SIZES.map(function (s) { return '<option value="' + s + '">' + s + '</option>'; }).join('') +
    '</select>',
  init(ctx: PluginContext): void {
    if (!ctx.features.fontSize) return;
    var sel = ctx.wrapper.querySelector('.te-fontsize') as HTMLSelectElement | null;
    if (!sel) return;
    sel.addEventListener('change', function () {
      var v = sel!.value;
      if (!v) return;
      var txt = H.escapeHtml(window.getSelection()!.toString() || 'text');
      var html = '<span style="font-size:' + v + 'px">' + txt + '</span>';
      document.execCommand('insertHTML', false, html);
      ctx.editor.focus();
    });
  }
};

export default fontSize;
