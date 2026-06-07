import type { Plugin, PluginContext } from '../types';

const history: Plugin = {
  name: 'history',
  order: 70,
  toolbarHTML: '' +
    '<button type="button" class="btn btn-sm btn-light" title="Undo" data-cmd="undo"><i class="ti ti-arrow-back-up"></i></button>' +
    '<button type="button" class="btn btn-sm btn-light" title="Redo" data-cmd="redo"><i class="ti ti-arrow-forward-up"></i></button>' +
    '<button type="button" class="btn btn-sm btn-light" title="Clear formatting" data-cmd="removeFormat"><i class="ti ti-trash"></i></button>',
  init(ctx: PluginContext): void {
  },
};

export default history;
