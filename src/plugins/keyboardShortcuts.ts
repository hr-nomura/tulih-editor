import type { Plugin, PluginContext, TeEditorElement } from '../types';

var STORAGE_KEY = 'te-shortcut-map';
var DEFAULT_MAP = {
  'Bold':      {key:'b', ctrl:true, shift:false},
  'Italic':    {key:'i', ctrl:true, shift:false},
  'Underline': {key:'u', ctrl:true, shift:false},
  'Strike':    {key:'s', ctrl:true, shift:false},
  'Undo':      {key:'z', ctrl:true, shift:false},
  'Redo':      {key:'z', ctrl:true, shift:true},
  'RedoAlt':   {key:'y', ctrl:true, shift:false},
  'Link':      {key:'k', ctrl:true, shift:false}
};

function loadMap(){
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if(raw) return JSON.parse(raw);
  } catch(_){}
  return JSON.parse(JSON.stringify(DEFAULT_MAP));
}

const keyboardShortcuts: Plugin = {
  name: 'keyboardShortcuts',
  order: 5,
  init(ctx: PluginContext): void {
    if(ctx.features.keyboardShortcuts === false) return;
    var editor = ctx.editor as TeEditorElement;
    var map = loadMap();

    editor.addEventListener('keydown', function(e: KeyboardEvent){
      if(!e.ctrlKey && !e.metaKey) return;
      for(var name in map){
        var s = map[name];
        if(e.key.toLowerCase() === s.key && e.ctrlKey === s.ctrl && e.shiftKey === s.shift){
          e.preventDefault();
          if(name === 'Bold'){ document.execCommand('bold'); }
          else if(name === 'Italic'){ document.execCommand('italic'); }
          else if(name === 'Underline'){ document.execCommand('underline'); }
          else if(name === 'Strike'){ document.execCommand('strikeThrough'); }
          else if(name === 'Undo'){
            var h = editor._tableHist;
            if(h && h.undo.length){
              editor.querySelectorAll('.te-fr-match, .te-fr-active').forEach(function(el){
                var p = el.parentNode; if(!p) return;
                while(el.firstChild) p.insertBefore(el.firstChild, el);
                p.removeChild(el);
              });
              h.redo.push(editor.innerHTML);
              editor.contentEditable = 'false';
              editor.innerHTML = h.undo.pop()!;
              editor.contentEditable = 'true';
              editor.querySelectorAll('.te-fr-match, .te-fr-active').forEach(function(el){
                var p = el.parentNode; if(!p) return;
                while(el.firstChild) p.insertBefore(el.firstChild, el);
                p.removeChild(el);
              });
              editor.focus();
            } else { document.execCommand('undo'); editor.focus(); }
          }
          else if(name === 'Redo' || name === 'RedoAlt'){
            var h = editor._tableHist;
            if(h && h.redo.length){
              editor.querySelectorAll('.te-fr-match, .te-fr-active').forEach(function(el){
                var p = el.parentNode; if(!p) return;
                while(el.firstChild) p.insertBefore(el.firstChild, el);
                p.removeChild(el);
              });
              h.undo.push(editor.innerHTML);
              editor.contentEditable = 'false';
              editor.innerHTML = h.redo.pop()!;
              editor.contentEditable = 'true';
              editor.querySelectorAll('.te-fr-match, .te-fr-active').forEach(function(el){
                var p = el.parentNode; if(!p) return;
                while(el.firstChild) p.insertBefore(el.firstChild, el);
                p.removeChild(el);
              });
              editor.focus();
            } else { document.execCommand('redo'); editor.focus(); }
          }
          else if(name === 'Link'){
            var linkBtn = ctx.wrapper.querySelector('[data-cmd="createLink"]') as HTMLButtonElement | null;
            if(linkBtn) linkBtn.click();
          }
          return;
        }
      }
    });
  }
};

export default keyboardShortcuts;
