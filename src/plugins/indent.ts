import type { Plugin, PluginContext } from '../types';

const indent: Plugin = {
  name: 'indent',
  order: 25,
  toolbarHTML: '' +
    '<button type="button" class="btn btn-sm btn-light" title="Indent" data-cmd="indent"><i class="ti ti-indent-increase"></i></button>' +
    '<button type="button" class="btn btn-sm btn-light" title="Outdent" data-cmd="outdent"><i class="ti ti-indent-decrease"></i></button>',
  init(ctx: PluginContext): void {
    if (!ctx.features.indent) return;
    // Buttons may be absent when a custom `toolbar` layout omits this group.
    const indentBtn = ctx.wrapper.querySelector('[data-cmd="indent"]');
    if (indentBtn) {
      indentBtn.addEventListener('click', function () {
        document.execCommand('indent', false, undefined);
        ctx.editor.focus();
      });
    }
    const outdentBtn = ctx.wrapper.querySelector('[data-cmd="outdent"]');
    if (outdentBtn) {
      outdentBtn.addEventListener('click', function () {
        document.execCommand('outdent', false, undefined);
        ctx.editor.focus();
      });
    }
  }
};

export default indent;
