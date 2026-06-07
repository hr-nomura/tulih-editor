import type { Plugin, PluginContext } from '../types';

var ALIGN_CMDS: Record<string, { exec: string; match: string }> = {
  alignLeft:    { exec: 'justifyLeft',   match: 'left' },
  alignCenter:  { exec: 'justifyCenter', match: 'center' },
  alignRight:   { exec: 'justifyRight',  match: 'right' },
  alignJustify: { exec: 'justifyFull',   match: 'justify' }
};

function getBlockAlignment(node: Node | null): string {
  if(!node || node.nodeType === 3) node = node ? node.parentNode : null;
  if(!node) return '';
  var el = (node as Element).closest ? (node as Element).closest('p,h1,h2,h3,h4,h5,h6,li,div,blockquote') : null;
  if(!el) return '';
  try {
    var cs = window.getComputedStyle(el);
    var ta = cs.textAlign.toLowerCase();
    if(ta === 'start') return 'left';
    return ta;
  } catch(_){ return ''; }
}

const align: Plugin = {
  name: 'align',
  order: 40,
  css: '',
  toolbarHTML: '' +
    '<button type="button" class="btn btn-sm btn-light te-align-btn" title="Align left" data-cmd="alignLeft"><i class="ti ti-align-left"></i></button>' +
    '<button type="button" class="btn btn-sm btn-light te-align-btn" title="Align center" data-cmd="alignCenter"><i class="ti ti-align-center"></i></button>' +
    '<button type="button" class="btn btn-sm btn-light te-align-btn" title="Align right" data-cmd="alignRight"><i class="ti ti-align-right"></i></button>' +
    '<button type="button" class="btn btn-sm btn-light te-align-btn" title="Justify" data-cmd="alignJustify"><i class="ti ti-align-justified"></i></button>',
  init(ctx: PluginContext): void {
    if(!ctx.features.align) return;
    var names = Object.keys(ALIGN_CMDS);

    names.forEach(function(name){
      var btn = ctx.wrapper.querySelector('[data-cmd="' + name + '"]') as HTMLElement | null;
      if(!btn) return;
      var cmd = ALIGN_CMDS[name];
      btn.addEventListener('click', function(){
        var align = getBlockAlignment(window.getSelection()!.anchorNode);

        if(align === cmd.match){
          document.execCommand('justifyLeft', false, undefined);
        } else {
          document.execCommand(cmd.exec, false, undefined);
        }
        ctx.editor.focus();
        updateActive();
      });
    });

    function updateActive(): void {
      var node = window.getSelection()!.anchorNode;
      if(!node || !ctx.wrapper.contains(node)) return;
      var align = getBlockAlignment(node);
      names.forEach(function(name){
        var btn = ctx.wrapper.querySelector('[data-cmd="' + name + '"]') as HTMLElement | null;
        if(!btn) return;
        btn.classList.toggle('active', align === ALIGN_CMDS[name].match);
      });
    }

    document.addEventListener('selectionchange', function(){
      if(document.activeElement === ctx.editor || ctx.editor.contains(document.activeElement)){
        updateActive();
      }
    });
  }
};

export default align;
