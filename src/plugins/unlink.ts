import type { Plugin, PluginContext } from '../types';

const unlink: Plugin = {
  name: 'unlink',
  order: 58,
  toolbarHTML: '<button type="button" class="btn btn-sm btn-light" title="Remove link" data-cmd="unlink"><i class="ti ti-x"></i></button>',
  init(ctx: PluginContext): void {
    if(!ctx.features.unlink) return;
    var btn = ctx.wrapper.querySelector('[data-cmd="unlink"]');
    if(!btn) return;
    btn.addEventListener('click', function(){
      var sel = window.getSelection();
      if(!sel || sel.rangeCount === 0) return;
      var node: Node | null = sel.anchorNode;
      if(node && node.nodeType === 3) node = node.parentNode;
      var link = node && (node as HTMLElement).closest && (node as HTMLElement).closest('a') as HTMLAnchorElement | null;
      if(link){
        var parent = link.parentNode!;
        while(link.firstChild){ parent.insertBefore(link.firstChild, link); }
        parent.removeChild(link);
      } else {
        document.execCommand('unlink', false, undefined);
      }
      ctx.editor.focus();
    });
  }
};

export default unlink;
