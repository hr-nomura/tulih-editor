import type { Plugin, PluginContext } from '../types';

const block: Plugin = {
  name: 'block',
  order: 10,
  toolbarHTML: '' +
    '<select class="te-block form-select form-select-sm">' +
    '  <option value="p">Paragraph</option>' +
    '  <option value="h1">Heading 1</option>' +
    '  <option value="h2">Heading 2</option>' +
    '  <option value="h3">Heading 3</option>' +
    '  <option value="h4">Heading 4</option>' +
    '  <option value="h5">Heading 5</option>' +
    '  <option value="h6">Heading 6</option>' +
    '  <option value="blockquote">Quote</option>' +
    '  <option value="pre">Code</option>' +
    '</select>',
  init(ctx: PluginContext): void {
    if (!ctx.features.block) return;
    const sel = ctx.wrapper.querySelector('.te-block') as HTMLSelectElement | null;
    if (!sel) return;
    sel.addEventListener('change', () => {
      const v = sel.value;
      if (!v) return;
      document.execCommand('formatBlock', false, v);
      ctx.editor.focus();
      ctx.updateActiveStates();
    });
  },
};

export default block;
