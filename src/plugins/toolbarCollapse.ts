import type { Plugin, PluginContext } from '../types';

const toolbarCollapse: Plugin = {
  name: 'toolbarCollapse',
  order: 1000,
  css: '' +
    '.te-toolbar .btn svg, .te-toolbar .btn i {' +
    '  width: 14px !important; height: 14px !important;' +
    '  vertical-align: middle;' +
    '}',
  init(ctx: PluginContext): void {}
};

export default toolbarCollapse;
