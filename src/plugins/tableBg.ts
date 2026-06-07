import type { Plugin, PluginContext } from '../types';

const tableBg: Plugin = {
  name: 'tableBg',
  order: 56,
  init(ctx: PluginContext): void {
    // tableBg moved to tableTools floating bar
  },
};

export default tableBg;
