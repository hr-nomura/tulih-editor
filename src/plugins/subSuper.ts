import type { Plugin, PluginContext } from '../types';

const subSuper: Plugin = {
  name: 'subSuper',
  order: 26,
  toolbarHTML: '' +
    '<button type="button" class="btn btn-sm btn-light" title="Subscript" data-cmd="subscript">x₂</button>' +
    '<button type="button" class="btn btn-sm btn-light" title="Superscript" data-cmd="superscript">x²</button>',
  init(ctx: PluginContext): void {
    if (!ctx.features.subSuper) return;
    ctx.wrapper.querySelectorAll('[data-cmd="subscript"],[data-cmd="superscript"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.execCommand(btn.getAttribute('data-cmd')!, false, undefined);
        ctx.editor.focus();
      });
    });
  }
};

export default subSuper;
