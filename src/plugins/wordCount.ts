import type { Plugin, PluginContext } from '../types';

const wordCount: Plugin = {
  name: 'wordCount',
  order: 200,
  css: '' +
    '.te-statusbar {' +
    '  display: flex; justify-content: flex-end; gap: 1rem;' +
    '  padding: .3rem .5rem; font-size: .75rem; color: #6c757d;' +
    '  border: 1px solid #dee2e6; border-top: none;' +
    '  border-radius: 0 0 .375rem .375rem;' +
    '  background: #f8f9fa;' +
    '}',
  init(ctx: PluginContext): void {
    if (!ctx.features.wordCount) return;

    var bar = document.createElement('div');
    bar.className = 'te-statusbar';
    ctx.wrapper.appendChild(bar);

    function update() {
      var text = ctx.editor.textContent || '';
      var chars = text.length;
      var words = text.trim() ? text.trim().split(/\s+/).length : 0;
      bar.innerHTML = '<span>Words: ' + words + '</span><span>Chars: ' + chars + '</span>';
    }

    ctx.editor.addEventListener('input', update);
    ctx.editor.addEventListener('paste', function () { setTimeout(update, 50); });
    setTimeout(update, 100);
  }
};

export default wordCount;
