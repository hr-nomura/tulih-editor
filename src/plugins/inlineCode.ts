import type { Plugin, PluginContext } from '../types';
import * as H from '../core/helpers';

const inlineCode: Plugin = {
  name: 'inlineCode',
  order: 22,
  toolbarHTML: '<button type="button" class="btn btn-sm btn-light" title="Inline code" data-cmd="inlineCode"><i class="ti ti-code-circle"></i></button>',
  init(ctx: PluginContext): void {
    if (!ctx.features.inlineCode) return;
    var btn = ctx.wrapper.querySelector('[data-cmd="inlineCode"]') as HTMLElement | null;
    if (!btn) return;
    btn.addEventListener('click', function () {
      var txt = H.escapeHtml(window.getSelection()!.toString() || 'code');
      var html = '<code>' + txt + '</code>';
      document.execCommand('insertHTML', false, html);
      ctx.editor.focus();
    });
  }
};

export default inlineCode;
