import type { Plugin, PluginContext } from '../types';

const shortcutsHelp: Plugin = {
  name: 'shortcutsHelp',
  order: 90,
  css: '' +
    '.te-shortcuts-table { width: 100%; border-collapse: collapse; font-size: .875rem; }' +
    '.te-shortcuts-table th, .te-shortcuts-table td { padding: .4rem .75rem; border-bottom: 1px solid #e9ecef; text-align: left; color: #000; }' +
    '.te-shortcuts-table th { background: #f8f9fa; font-weight: 600; }' +
    '.te-shortcuts-table kbd { display: inline-block; padding: 2px 6px; font-size: .75rem; font-family: monospace; background: #f0f0f0; border: 1px solid #d0d0d0; border-radius: 3px; color: #000; }',
  toolbarHTML: '<button type="button" class="btn btn-sm btn-light" title="Keyboard shortcuts" data-cmd="shortcutsHelp"><i class="ti ti-help-circle"></i></button>',
  modalHTML: '' +
    '<div class="te-shortcuts-modal te-modal" aria-hidden="true">' +
    '  <div class="te-modal-backdrop" data-te-close></div>' +
    '  <div class="te-modal-dialog">' +
    '    <div class="te-modal-header">' +
    '      <h5 class="te-modal-title m-0">Keyboard Shortcuts</h5>' +
    '      <button type="button" class="btn-close" data-te-close aria-label="Close"></button>' +
    '    </div>' +
    '    <div class="te-modal-body">' +
    '      <table class="te-shortcuts-table">' +
    '        <thead><tr><th>Shortcut</th><th>Action</th></tr></thead>' +
    '        <tbody>' +
    '          <tr><td><kbd>Ctrl</kbd> + <kbd>B</kbd></td><td>Bold</td></tr>' +
    '          <tr><td><kbd>Ctrl</kbd> + <kbd>I</kbd></td><td>Italic</td></tr>' +
    '          <tr><td><kbd>Ctrl</kbd> + <kbd>U</kbd></td><td>Underline</td></tr>' +
    '          <tr><td><kbd>Ctrl</kbd> + <kbd>S</kbd></td><td>Strikethrough</td></tr>' +
    '          <tr><td><kbd>Ctrl</kbd> + <kbd>Z</kbd></td><td>Undo</td></tr>' +
    '          <tr><td><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd></td><td>Redo</td></tr>' +
    '          <tr><td><kbd>Ctrl</kbd> + <kbd>Y</kbd></td><td>Redo</td></tr>' +
    '          <tr><td><kbd>Ctrl</kbd> + <kbd>K</kbd></td><td>Insert link</td></tr>' +
    '          <tr><td><kbd>Tab</kbd></td><td>Indent list item</td></tr>' +
    '          <tr><td><kbd>Shift</kbd> + <kbd>Tab</kbd></td><td>Outdent list item</td></tr>' +
    '        </tbody>' +
    '      </table>' +
    '    </div>' +
    '  </div>' +
    '</div>',
  init(ctx: PluginContext): void {
    if(ctx.features.shortcutsHelp === false) return;
    var btn = ctx.wrapper.querySelector('[data-cmd="shortcutsHelp"]');
    if(btn){
      btn.addEventListener('click', function(){
        var m = ctx.wrapper.querySelector('.te-shortcuts-modal');
        if(m) m.classList.add('is-open');
      });
    }
  }
};

export default shortcutsHelp;
