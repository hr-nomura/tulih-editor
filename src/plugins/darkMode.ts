import type { Plugin, PluginContext } from '../types';

const darkMode: Plugin = {
  name: 'darkMode',
  order: 59,
  toolbarHTML: '<button type="button" class="btn btn-sm btn-light" title="Toggle dark mode" data-cmd="toggleDark"><i class="ti ti-moon"></i></button>',
  css: '' +
    '.te-container.te-dark {' +
    '  color-scheme: dark;' +
    '}' +
    '.te-container.te-dark .te-toolbar {' +
    '  background: #1e1e1e; border-color: #444;' +
    '}' +
    '.te-container.te-dark .te-toolbar .btn {' +
    '  color: #ccc; border-color: #555; background: #2a2a2a;' +
    '}' +
    '.te-container.te-dark .te-toolbar .btn:hover {' +
    '  background: #333; color: #fff;' +
    '}' +
    '.te-container.te-dark .te-toolbar .btn.active {' +
    '  background: #0d6efd; color: #fff; border-color: #0d6efd;' +
    '}' +
    '.te-container.te-dark .te-editor {' +
    '  background: #121212; border-color: #444; color: #e0e0e0;' +
    '}' +
    '.te-container.te-dark .te-editor:focus {' +
    '  box-shadow: inset 0 0 0 2px rgba(13,110,253,.5);' +
    '}' +
    '.te-container.te-dark .te-editor[placeholder]:empty:before {' +
    '  color: #666;' +
    '}' +
    '.te-container.te-dark .te-divider {' +
    '  background: #444;' +
    '}' +
    '.te-container.te-dark .te-status {' +
    '  color: #999;' +
    '}' +
    '.te-container.te-dark .te-modal-dialog {' +
    '  background: #1e1e1e; color: #e0e0e0; box-shadow: 0 20px 60px rgba(0,0,0,.5);' +
    '}' +
    '.te-container.te-dark .te-modal-header,' +
    '.te-container.te-dark .te-modal-footer {' +
    '  background: #2a2a2a; border-color: #444;' +
    '}' +
    '.te-container.te-dark .te-modal-header .te-modal-title {' +
    '  color: #e0e0e0;' +
    '}' +
    '.te-container.te-dark .te-modal-body {' +
    '  color: #e0e0e0;' +
    '}' +
    '.te-container.te-dark .btn-close {' +
    '  filter: invert(1);' +
    '}' +
    '.te-container.te-dark .te-modal .btn-primary {' +
    '  background: #555; border-color: #555; color: #fff;' +
    '}' +
    '.te-container.te-dark .te-modal .btn-primary:hover {' +
    '  background: #777; border-color: #777;' +
    '}' +
    '.te-container.te-dark .te-modal .btn-outline-secondary {' +
    '  color: #ccc; border-color: #555;' +
    '}' +
    '.te-container.te-dark .te-modal .btn-outline-secondary:hover {' +
    '  background: #333; border-color: #777;' +
    '}' +
    '.te-container.te-dark .te-modal .btn-outline-danger {' +
    '  color: #e57373; border-color: #e57373;' +
    '}' +
    '.te-container.te-dark .te-modal .btn-outline-danger:hover {' +
    '  background: #C1272D; border-color: #C1272D; color: #fff;' +
    '}' +
    '.te-container.te-dark .form-control {' +
    '  background: #2a2a2a; border-color: #555; color: #e0e0e0;' +
    '}' +
    '.te-container.te-dark .form-select {' +
    '  background: #2a2a2a; border-color: #555; color: #e0e0e0;' +
    '}' +
    '.te-container.te-dark .te-table-tools {' +
    '  background: #1e1e1e; border-color: #444;' +
    '}' +
    '.te-container.te-dark .te-table-tools .btn {' +
    '  color: #ccc; border-color: #555; background: #2a2a2a;' +
    '}' +
    '.te-container.te-dark .te-table-tools .tt-label {' +
    '  color: #999;' +
    '}' +
    '.te-container.te-dark .te-image-tools {' +
    '  background: #1e1e1e; border-color: #444;' +
    '}' +
    '.te-container.te-dark .te-image-tools .btn {' +
    '  color: #ccc; border-color: #555; background: #2a2a2a;' +
    '}' +
    '.te-container.te-dark .te-float-toolbar {' +
    '  background: #1e1e1e; border-color: #444;' +
    '}' +
    '.te-container.te-dark .te-float-toolbar .btn {' +
    '  color: #ccc; border-color: #555; background: #2a2a2a;' +
    '}' +
    '.te-container.te-dark .te-hr-popup {' +
    '  background: #1e1e1e; border-color: #444;' +
    '}' +
    '.te-container.te-dark .te-hr-popup .btn {' +
    '  color: #ccc; border-color: #555; background: #2a2a2a;' +
    '}',
  init(ctx: PluginContext): void {
    if(!ctx.features.darkMode) return;
    var btn = ctx.wrapper.querySelector('[data-cmd="toggleDark"]');
    if(!btn) return;

    btn.addEventListener('click', function(){
      var container = ctx.wrapper.querySelector('.te-container');
      if(!container) return;
      var isDark = container.classList.toggle('te-dark');
      var icon = btn!.querySelector('.ti');
      if(icon){
        icon.className = 'ti ' + (isDark ? 'ti-sun' : 'ti-moon');
      }
      (btn as HTMLElement).classList.toggle('active', isDark);
    });
  }
};

export default darkMode;
