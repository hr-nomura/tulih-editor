import type { Plugin, PluginContext } from '../types';

const pre: Plugin = {
  name: 'pre',
  order: 21,
  toolbarHTML: '<button type="button" class="btn btn-sm btn-light" title="Preformatted" data-cmd="formatBlock" data-val="pre"><i class="ti ti-code"></i></button>',
  init(ctx: PluginContext): void {
  }
};

export default pre;
