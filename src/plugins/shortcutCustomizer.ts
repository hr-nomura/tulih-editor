import type { Plugin, PluginContext } from '../types';

var STORAGE_KEY = 'te-shortcut-map';

var DEFAULT_MAP: Record<string, {key: string; ctrl: boolean; shift: boolean}> = {
  'Bold':      {key:'b', ctrl:true, shift:false},
  'Italic':    {key:'i', ctrl:true, shift:false},
  'Underline': {key:'u', ctrl:true, shift:false},
  'Strike':    {key:'s', ctrl:true, shift:false},
  'Undo':      {key:'z', ctrl:true, shift:false},
  'Redo':      {key:'z', ctrl:true, shift:true},
  'RedoAlt':   {key:'y', ctrl:true, shift:false},
  'Link':      {key:'k', ctrl:true, shift:false}
};

function loadMap(): Record<string, {key: string; ctrl: boolean; shift: boolean}>{
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if(raw) return JSON.parse(raw);
  } catch(_){}
  return JSON.parse(JSON.stringify(DEFAULT_MAP));
}

function saveMap(map: Record<string, {key: string; ctrl: boolean; shift: boolean}>): void{
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(map)); } catch(_){}
}

function esc(s: string): string{ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

const shortcutCustomizer: Plugin = {
  name: 'shortcutCustomizer',
  order: 6,
  toolbarHTML: '<button type="button" class="btn btn-sm btn-light" title="Customize shortcuts" data-cmd="customizeShortcuts"><i class="ti ti-edit"></i></button>',
  modalHTML: '' +
    '<div class="te-modal" data-te-modal="shortcutCustomizer">' +
    '  <div class="te-modal-backdrop" data-te-close></div>' +
    '  <div class="te-modal-dialog" style="width:420px">' +
    '    <div class="te-modal-header"><strong>Customize Shortcuts</strong><button type="button" class="btn-close" data-te-close></button></div>' +
    '    <div class="te-modal-body te-shortcut-body"></div>' +
    '    <div class="te-modal-footer">' +
    '      <button type="button" class="btn btn-sm btn-secondary" data-te-sc-reset>Reset</button>' +
    '      <button type="button" class="btn btn-sm btn-secondary" data-te-close>Close</button>' +
    '      <button type="button" class="btn btn-sm btn-primary" data-te-shortcut-save>Save</button>' +
    '    </div>' +
    '  </div>' +
    '</div>',
  css: '' +
    '.te-shortcut-body table { width: 100%; border-collapse: collapse; }' +
    '.te-shortcut-body td, .te-shortcut-body th { padding: 4px 8px; border-bottom: 1px solid #dee2e6; text-align: left; font-size: .85rem; }' +
    '.te-shortcut-body th { font-weight: 600; color: #495057; }' +
    '.te-shortcut-body input[type="text"] { width: 40px; padding: 2px 6px; border: 1px solid #dee2e6; border-radius: 3px; font-size: .85rem; }' +
    '.te-shortcut-body input[type="text"]:focus { outline: none; border-color: #86b7fe; box-shadow: 0 0 0 2px rgba(13,110,253,.25); }' +
    '.te-shortcut-body label { font-size: .8rem; margin-left: 4px; }',
  init(ctx: PluginContext): void {
    if(!ctx.features.shortcutCustomizer) return;
    var btn = ctx.wrapper.querySelector('[data-cmd="customizeShortcuts"]');
    if(!btn) return;

    btn.addEventListener('click', function(){
      var modal = ctx.wrapper.querySelector('[data-te-modal="shortcutCustomizer"]');
      if(!modal) return;
      var body = modal.querySelector('.te-shortcut-body');
      if(!body) return;

      var map = loadMap();
      var names = ['Bold','Italic','Underline','Strike','Undo','Redo','RedoAlt','Link'];
      var html = '<table><tr><th>Action</th><th>Shortcut</th></tr>';
      for(var i = 0; i < names.length; i++){
        var n = names[i];
        var s = map[n] || {key:'', ctrl:true, shift:false};
        var label = n === 'RedoAlt' ? 'Redo (alt)' : n;
        html += '<tr><td>' + label + '</td><td>' +
          'Ctrl <input type="checkbox" data-ctrl="' + n + '" ' + (s.ctrl ? 'checked' : '') + ' />' +
          ' Shift <input type="checkbox" data-shift="' + n + '" ' + (s.shift ? 'checked' : '') + ' />' +
          ' <input type="text" class="te-sc-input" data-action="' + n + '" value="' + esc(s.key) + '" placeholder="key" maxlength="1" />' +
          '</td></tr>';
      }
      html += '</table>';
      body.innerHTML = html;
      modal.classList.add('is-open');
    });

    ctx.wrapper.addEventListener('click', function(e: MouseEvent){
      var saveBtn = (e.target as HTMLElement).closest('[data-te-shortcut-save]');
      if(!saveBtn) return;
      var modal = ctx.wrapper.querySelector('[data-te-modal="shortcutCustomizer"]');
      if(!modal) return;
      var map: Record<string, {key: string; ctrl: boolean; shift: boolean}> = {};
      modal.querySelectorAll('.te-sc-input').forEach(function(inp){
        var action = inp.getAttribute('data-action');
        var key = (inp as HTMLInputElement).value.trim().toLowerCase();
        var ctrl = (modal!.querySelector('[data-ctrl="' + action + '"]') as HTMLInputElement).checked;
        var shift = (modal!.querySelector('[data-shift="' + action + '"]') as HTMLInputElement).checked;
        if(key) map[action!] = {key:key, ctrl:ctrl, shift:shift};
      });
      saveMap(map);
      modal.classList.remove('is-open');
    });

    ctx.wrapper.addEventListener('click', function(e: MouseEvent){
      var resetBtn = (e.target as HTMLElement).closest('[data-te-sc-reset]');
      if(!resetBtn) return;
      var modal = ctx.wrapper.querySelector('[data-te-modal="shortcutCustomizer"]');
      if(!modal) return;
      saveMap(JSON.parse(JSON.stringify(DEFAULT_MAP)));
      var body = modal.querySelector('.te-shortcut-body');
      var names = ['Bold','Italic','Underline','Strike','Undo','Redo','RedoAlt','Link'];
      var html = '<table><tr><th>Action</th><th>Shortcut</th></tr>';
      for(var i = 0; i < names.length; i++){
        var n = names[i];
        var s = DEFAULT_MAP[n];
        var label = n === 'RedoAlt' ? 'Redo (alt)' : n;
        html += '<tr><td>' + label + '</td><td>' +
          'Ctrl <input type="checkbox" data-ctrl="' + n + '" ' + (s.ctrl ? 'checked' : '') + ' />' +
          ' Shift <input type="checkbox" data-shift="' + n + '" ' + (s.shift ? 'checked' : '') + ' />' +
          ' <input type="text" class="te-sc-input" data-action="' + n + '" value="' + esc(s.key) + '" placeholder="key" maxlength="1" />' +
          '</td></tr>';
      }
      html += '</table>';
      if(body) body.innerHTML = html;
    });
  }
};

export default shortcutCustomizer;
