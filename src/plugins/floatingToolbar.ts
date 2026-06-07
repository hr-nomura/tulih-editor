import type { Plugin, PluginContext } from '../types';

const floatingToolbar: Plugin = {
  name: 'floatingToolbar',
  order: 58,
  css: '' +
    '.te-float-toolbar {' +
    '  position: fixed; display: none; z-index: 3100;' +
    '  background: #fff; border: 1px solid #dee2e6;' +
    '  border-radius: .375rem; box-shadow: 0 6px 20px rgba(0,0,0,.15);' +
    '  padding: .2rem; gap: 2px; align-items: center;' +
    '  white-space: nowrap;' +
    '}' +
    '.te-float-toolbar .btn {' +
    '  padding: .2rem .4rem !important; font-size: .75rem !important; line-height: 1 !important;' +
    '}' +
    '.te-float-toolbar .btn i,' +
    '.te-float-toolbar .btn svg {' +
    '  width: 13px !important; height: 13px !important;' +
    '  pointer-events: none;' +
    '}' +
    '.te-float-link-input {' +
    '  position: fixed; display: none; z-index: 3101;' +
    '  background: #fff; border: 1px solid #dee2e6;' +
    '  border-radius: .375rem; box-shadow: 0 6px 20px rgba(0,0,0,.15);' +
    '  padding: .35rem; gap: .25rem; align-items: center;' +
    '  white-space: nowrap;' +
    '}' +
    '.te-float-link-input input {' +
    '  width: 220px; padding: .2rem .4rem; font-size: .8rem;' +
    '  border: 1px solid #dee2e6; border-radius: .25rem; outline: none;' +
    '}' +
    '.te-float-link-input input:focus {' +
    '  border-color: #86b7fe; box-shadow: 0 0 0 2px rgba(13,110,253,.15);' +
    '}' +
    '.te-float-link-input .btn {' +
    '  padding: .2rem .5rem !important; font-size: .75rem !important; line-height: 1 !important;' +
    '}',
  init(ctx: PluginContext): void {
    if(!ctx.features.floatingToolbar) return;

    var editor = ctx.editor;
    var tools = document.createElement('div');
    tools.className = 'te-float-toolbar';
    tools.innerHTML = '' +
      '<button type="button" class="btn btn-sm btn-light" data-te-float="bold" title="Bold"><i class="ti ti-bold"></i></button>' +
      '<button type="button" class="btn btn-sm btn-light" data-te-float="italic" title="Italic"><i class="ti ti-italic"></i></button>' +
      '<button type="button" class="btn btn-sm btn-light" data-te-float="underline" title="Underline"><i class="ti ti-underline"></i></button>' +
      '<span class="te-divider-v" style="display:inline-block;width:1px;height:14px;background:#dee2e6;margin:0 2px;vertical-align:middle"></span>' +
      '<button type="button" class="btn btn-sm btn-light te-float-fore" title="Text color" style="position:relative;padding:.15rem .35rem!important;min-width:22px;text-align:center"><span class="te-float-cp" style="display:block;font-size:.8rem;line-height:1">A<span style="display:block;height:2px;border-radius:1px;margin-top:1px;background:#000"></span></span><input type="color" class="te-float-fore-input" value="#000000" style="position:absolute;top:0;left:0;width:100%;height:100%;opacity:0;cursor:pointer;border:none;padding:0"></button>' +
      '<button type="button" class="btn btn-sm btn-light te-float-back" title="Background color" style="position:relative;padding:.15rem .35rem!important;min-width:22px;text-align:center"><span class="te-float-cp" style="display:block;font-size:.8rem;line-height:1">A<span style="display:block;height:2px;border-radius:1px;margin-top:1px;background:#ffff00"></span></span><input type="color" class="te-float-back-input" value="#ffff00" style="position:absolute;top:0;left:0;width:100%;height:100%;opacity:0;cursor:pointer;border:none;padding:0"></button>' +
      '<span class="te-divider-v" style="display:inline-block;width:1px;height:14px;background:#dee2e6;margin:0 2px;vertical-align:middle"></span>' +
      '<button type="button" class="btn btn-sm btn-light" data-te-float="link" title="Insert link"><i class="ti ti-link"></i></button>' +
      '<span class="te-divider-v" style="display:inline-block;width:1px;height:14px;background:#dee2e6;margin:0 2px;vertical-align:middle"></span>' +
      '<button type="button" class="btn btn-sm btn-light" data-te-float="removeFormat" title="Clear formatting"><i class="ti ti-clear-formatting"></i></button>';
    document.body.appendChild(tools);

    var linkInput = document.createElement('div');
    linkInput.className = 'te-float-link-input';
    linkInput.innerHTML = '' +
      '<input type="url" class="te-float-link-url" placeholder="https://example.com" />' +
      '<button type="button" class="btn btn-sm btn-primary" data-te-float-link="apply">Apply</button>' +
      '<button type="button" class="btn btn-sm btn-light" data-te-float-link="cancel">Cancel</button>';
    document.body.appendChild(linkInput);

    var foreInput = tools.querySelector('.te-float-fore-input') as HTMLInputElement | null;
    var backInput = tools.querySelector('.te-float-back-input') as HTMLInputElement | null;

    if(foreInput){
      foreInput.addEventListener('change', function(){
        editor.focus();
        restoreRange();
        document.execCommand('foreColor', false, (foreInput as HTMLInputElement).value);
        var preview = tools.querySelector('.te-float-fore .te-float-cp') as HTMLElement | null;
        if(preview) preview.style.color = (foreInput as HTMLInputElement).value;
        hideTools();
      });
    }

    if(backInput){
      backInput.addEventListener('change', function(){
        editor.focus();
        restoreRange();
        try{ document.execCommand('hiliteColor', false, (backInput as HTMLInputElement).value); }
        catch(e){ document.execCommand('backColor', false, (backInput as HTMLInputElement).value); }
        var bar = tools.querySelector('.te-float-back .te-float-cp span:last-child') as HTMLElement | null;
        if(bar) bar.style.background = (backInput as HTMLInputElement).value;
        hideTools();
      });
    }

    var hideTimer: ReturnType<typeof setTimeout> | null = null;
    var isVisible = false;
    var savedRange: Range | null = null;

    function saveRange(){
      var sel = window.getSelection();
      if(sel && sel.rangeCount > 0) savedRange = sel.getRangeAt(0).cloneRange();
      else savedRange = null;
    }

    function restoreRange(){
      if(!savedRange) return;
      var sel = window.getSelection()!;
      sel.removeAllRanges();
      sel.addRange(savedRange);
    }

    function posTools(x: number, y: number, rect: DOMRect | null){
      var tw = tools.offsetWidth || 100;
      var th = tools.offsetHeight || 30;
      var er = editor.getBoundingClientRect();
      var left = x - tw / 2;
      if(left < er.left) left = er.left;
      if(left + tw > er.right) left = er.right - tw;
      var spaceAbove = rect ? rect.top - er.top : y - er.top;
      var spaceBelow = rect ? er.bottom - rect.bottom : er.bottom - y;
      var top;
      if(spaceAbove >= th + 8){
        top = (rect ? rect.top : y) - th - 8;
      } else if(spaceBelow >= th + 8){
        top = (rect ? rect.bottom : y) + 8;
      } else {
        top = spaceAbove > spaceBelow ? er.top + 2 : er.bottom - th - 2;
      }
      tools.style.left = left + 'px';
      tools.style.top = top + 'px';
    }

    function hideTools(){
      isVisible = false;
      linkInput.style.display = 'none';
      tools.style.display = 'none';
    }

    function showTools(x: number, y: number, rect: DOMRect | null){
      isVisible = true;
      tools.style.display = 'flex';
      posTools(x, y, rect);
      saveRange();
    }

    function showLinkInput(){
      saveRange();
      var er = editor.getBoundingClientRect();
      var toolsRect = tools.getBoundingClientRect();
      linkInput.style.display = 'flex';
      linkInput.style.visibility = 'hidden';
      var liw = linkInput.offsetWidth || 320;
      var lih = linkInput.offsetHeight || 32;
      var left = toolsRect.left + toolsRect.width / 2 - liw / 2;
      if(left < er.left) left = er.left;
      if(left + liw > er.right) left = er.right - liw;
      linkInput.style.left = left + 'px';
      var spaceBelow = window.innerHeight - toolsRect.bottom;
      linkInput.style.top = ((spaceBelow >= lih + 4) ? (toolsRect.bottom + 4) : (toolsRect.top - lih - 4)) + 'px';
      linkInput.style.visibility = '';
      (linkInput.querySelector('.te-float-link-url') as HTMLInputElement).value = '';
      (linkInput.querySelector('.te-float-link-url') as HTMLInputElement).focus();
    }

    editor.addEventListener('mouseup', function(e: MouseEvent){
      if(editor.contentEditable !== 'true') return;
      if(hideTimer) clearTimeout(hideTimer);
      var sel = window.getSelection();
      if(!sel || sel.isCollapsed || !sel.toString().trim()){
        hideTools();
        return;
      }
      if(!editor.contains(sel.anchorNode) || !editor.contains(sel.focusNode)){
        hideTools();
        return;
      }
      var range = sel.getRangeAt(0);
      var rect = range.getBoundingClientRect();
      var x = rect.left + rect.width / 2;
      showTools(x, 0, rect);
    });

    editor.addEventListener('mousedown', function(){
      if(hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(function(){ hideTools(); }, 200);
    });

    editor.addEventListener('keydown', function(){
      hideTools();
    });

    editor.addEventListener('scroll', function(){
      if(isVisible) hideTools();
    });

    tools.addEventListener('mousedown', function(e: MouseEvent){
      e.preventDefault();
      var actionBtn = (e.target as HTMLElement).closest('[data-te-float]');
      if(!actionBtn) return;
      var action = actionBtn.getAttribute('data-te-float');
      if(!action) return;

      if(action === 'link'){
        showLinkInput();
        return;
      }

      editor.focus();
      var sel = window.getSelection();
      if(!sel || sel.rangeCount === 0) return;
      document.execCommand(action, false, undefined);
      hideTools();
    });

    linkInput.addEventListener('mousedown', function(e: MouseEvent){
      e.preventDefault();
      var actionBtn = (e.target as HTMLElement).closest('[data-te-float-link]');
      if(!actionBtn) return;
      var action = actionBtn.getAttribute('data-te-float-link');

      if(action === 'cancel'){
        hideTools();
        return;
      }

      if(action === 'apply'){
        var url = (linkInput.querySelector('.te-float-link-url') as HTMLInputElement).value.trim();
        if(!url) return;
        editor.focus();
        restoreRange();
        if (!/^https?:\/\//i.test(url) && !/^mailto:/i.test(url) && !/^tel:/i.test(url)) url = 'https://' + url;
        document.execCommand('createLink', false, url);
        hideTools();
      }
    });

    linkInput.addEventListener('keydown', function(e: KeyboardEvent){
      if(e.key === 'Enter'){
        e.preventDefault();
        var url = (linkInput.querySelector('.te-float-link-url') as HTMLInputElement).value.trim();
        if(!url) return;
        editor.focus();
        restoreRange();
        if (!/^https?:\/\//i.test(url) && !/^mailto:/i.test(url) && !/^tel:/i.test(url)) url = 'https://' + url;
        document.execCommand('createLink', false, url);
        hideTools();
      }
      if(e.key === 'Escape'){
        hideTools();
      }
    });

    document.addEventListener('mousedown', function(e: MouseEvent){
      if(isVisible && !tools.contains(e.target as Node) && !linkInput.contains(e.target as Node) && e.target !== editor && !editor.contains(e.target as Node)){
        hideTools();
      }
    });
  }
};

export default floatingToolbar;
