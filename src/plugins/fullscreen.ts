import type { Plugin, PluginContext } from '../types';

const fullscreen: Plugin = {
  name: 'fullscreen',
  order: 75,
  css: '' +
    '.te-fullscreen {' +
    '  position: fixed; inset: 0; z-index: 9999;' +
    '}' +
    '.te-fullscreen .te-container {' +
    '  max-width: none; display: flex; flex-direction: column; height: 100%;' +
    '}' +
    '.te-fullscreen .te-container .te-editor {' +
    '  flex: 1; height: auto !important; min-height: 300px;' +
    '}' +
    '.te-fullscreen .te-container .te-toolbar {' +
    '  border-radius: 0;' +
    '}' +
    '.te-fullscreen .te-btn-fullscreen {' +
    '  background: #e7f1ff; border-color: #b6d4fe;' +
    '}',
  toolbarHTML: '<button type="button" class="btn btn-sm btn-light te-btn-fullscreen" title="Fullscreen" data-cmd="fullscreen"><i class="ti ti-maximize"></i></button>',
  init(ctx: PluginContext): void {
    if (!ctx.features.fullscreen) return;
    var btn = ctx.wrapper.querySelector('[data-cmd="fullscreen"]') as HTMLElement | null;
    if (!btn) return;
    btn.addEventListener('click', function () {
      var isFull = ctx.wrapper.classList.toggle('te-fullscreen');
      btn!.innerHTML = isFull ? '<i class="ti ti-minimize"></i>' : '<i class="ti ti-maximize"></i>';

      ctx.editor.focus();
    });
  }
};

export default fullscreen;
