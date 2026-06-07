import type { Plugin, PluginContext } from '../types';

const direction: Plugin = {
  name: 'direction',
  order: 61,
  toolbarHTML: '' +
    '<button type="button" class="btn btn-sm btn-light" title="Left to Right" data-cmd="ltr"><i class="ti ti-arrow-left"></i> LTR</button>' +
    '<button type="button" class="btn btn-sm btn-light" title="Right to Left" data-cmd="rtl">RTL <i class="ti ti-arrow-right"></i></button>',
  init(ctx: PluginContext): void {
    if (!ctx.features.direction) return;
    ctx.wrapper.querySelectorAll('[data-cmd="ltr"],[data-cmd="rtl"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dir = btn.getAttribute('data-cmd');
        document.execCommand('formatBlock', false, 'p');
        var sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
          var node: Node | null = sel.anchorNode;
          if (node && node.nodeType === 3) node = node.parentNode;
          var block = node && (node as Element).closest && (node as Element).closest('p,h1,h2,h3,h4,h5,h6,div');
          if (block && ctx.wrapper.contains(block)) {
            block.setAttribute('dir', dir!);
          }
        }
        ctx.editor.focus();
      });
    });
  }
};

export default direction;
