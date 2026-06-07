import type { Plugin, PluginContext } from '../types';

function applyReadOnly(ctx: PluginContext, ro: boolean): void {
  var btn = ctx.wrapper.querySelector('[data-cmd="toggleReadOnly"]');
  if(ro){
    ctx.editor.contentEditable = 'false';
    ctx.wrapper.classList.add('te-readonly');
    if(btn) btn.innerHTML = '<i class="ti ti-lock-open"></i>';
  } else {
    ctx.editor.contentEditable = 'true';
    ctx.wrapper.classList.remove('te-readonly');
    if(btn) btn.innerHTML = '<i class="ti ti-lock"></i>';
  }
  if(btn) btn.classList.toggle('active', ro);
}

const readOnly: Plugin = {
  name: 'readOnly',
  order: 75,
  css: '' +
    '.te-readonly-btn.active { background: #fff3cd; border-color: #ffecb5; }' +
    '.te-readonly .te-toolbar select,' +
    '.te-readonly .te-toolbar input,' +
    '.te-readonly .te-toolbar .btn {' +
    '  opacity: .5; pointer-events: none;' +
    '}' +
    '.te-readonly .te-editor { background: #f8f9fa; cursor: default; }',
  toolbarHTML: '',
  init(ctx: PluginContext): void {
    if(ctx.features.readOnly === false) return;

    if(ctx.options.readOnly) {
      applyReadOnly(ctx, true);
    }

    var btn = ctx.wrapper.querySelector('[data-cmd="toggleReadOnly"]');
    if(!btn) return;

    btn.addEventListener('click', function(){
      var isRo = ctx.editor.contentEditable !== 'false';
      applyReadOnly(ctx, !isRo);
    });
  }
};

export default readOnly;
