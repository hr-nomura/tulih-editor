import type { Plugin, PluginContext, TeEditorElement } from '../types';

const findReplace: Plugin = {
  name: 'findReplace',
  order: 31,
  css: '' +
    '.te-fr-popup {' +
    '  position: absolute; z-index: 3000;' +
    '  background: #fff; border: 1px solid #dee2e6;' +
    '  border-radius: .5rem; box-shadow: 0 6px 20px rgba(0,0,0,.15);' +
    '  padding: .75rem; width: 320px;' +
    '}' +
    '.te-fr-popup .te-fr-row { display: flex; gap: .5rem; margin-bottom: .5rem; }' +
    '.te-fr-popup .te-fr-row:last-child { margin-bottom: 0; }' +
    '.te-fr-popup input { flex: 1; }' +
    '.te-fr-popup .btn { white-space: nowrap; }' +
    '.te-fr-count { font-size: .8rem; color: #6c757d; padding: .25rem .5rem; }' +
    '.te-fr-match { background: #fff3cd; outline: 2px solid #ffc107; }' +
    '.te-fr-active { background: #f0ad4e; outline: 2px solid #e68600; }',
  toolbarHTML: '<button type="button" class="btn btn-sm btn-light" title="Find & Replace" data-cmd="findReplace"><i class="ti ti-search"></i></button>',
  init(ctx: PluginContext): void {
    if(!ctx.features.findReplace) return;
    var editor = ctx.editor as TeEditorElement;
    var popup = document.createElement('div');
    popup.className = 'te-fr-popup';
    popup.style.display = 'none';
    popup.innerHTML = '' +
      '<div class="te-fr-row">' +
        '<input type="text" class="form-control form-control-sm te-fr-find" placeholder="Find..." />' +
        '<button type="button" class="btn btn-sm btn-outline-primary te-fr-prev" title="Previous">&uarr;</button>' +
        '<button type="button" class="btn btn-sm btn-primary te-fr-next" title="Next">&darr;</button>' +
      '</div>' +
      '<div class="te-fr-row">' +
        '<input type="text" class="form-control form-control-sm te-fr-replace" placeholder="Replace..." />' +
        '<button type="button" class="btn btn-sm btn-outline-secondary te-fr-replace-btn">Replace</button>' +
        '<button type="button" class="btn btn-sm btn-outline-secondary te-fr-replace-all">All</button>' +
      '</div>' +
      '<div class="te-fr-row">' +
        '<span class="te-fr-count"></span>' +
        '<button type="button" class="btn btn-sm btn-outline-secondary te-fr-close ms-auto" title="Close">&times;</button>' +
      '</div>';
    document.body.appendChild(popup);

    var findInp = popup.querySelector('.te-fr-find') as HTMLInputElement;
    var replaceInp = popup.querySelector('.te-fr-replace') as HTMLInputElement;
    var countEl = popup.querySelector('.te-fr-count') as HTMLElement;

    function escapeRe(s: string){
      return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function clearHighlights(){
      editor.querySelectorAll('.te-fr-match, .te-fr-active').forEach(function(el){
        var parent = el.parentNode;
        if(!parent) return;
        while(el.firstChild) parent.insertBefore(el.firstChild, el);
        parent.removeChild(el);
      });
      editor.normalize();
    }

    function selectMatch(el: Element | null){
      editor.querySelectorAll('.te-fr-active').forEach(function(a){ a.classList.remove('te-fr-active'); a.classList.add('te-fr-match'); });
      if(!el) return;
      el.classList.remove('te-fr-match');
      el.classList.add('te-fr-active');
      (el as HTMLElement).scrollIntoView({ block: 'nearest' });
      var range = document.createRange();
      range.selectNodeContents(el);
      var sel = window.getSelection()!;
      sel.removeAllRanges();
      sel.addRange(range);
    }

    var highlights: Element[] = [];
    var currentIdx = -1;

    function doFind(){
      clearHighlights();
      var text = findInp.value.trim();
      if(!text) return;
      var nodes: Node[] = [];
      var walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT, null);
      while(walker.nextNode()) nodes.push(walker.currentNode);
      highlights = [];
      nodes.forEach(function(node){
        var nodeText = node.textContent!;
        var re2 = new RegExp(escapeRe(text), 'gi');
        var matches: { idx: number; len: number }[] = [];
        var match: RegExpExecArray | null;
        while((match = re2.exec(nodeText)) !== null){
          matches.push({ idx: match.index, len: match[0].length });
        }
        // Process matches in reverse order to avoid index drift
        for(var i = matches.length - 1; i >= 0; i--){
          var m = matches[i];
          var span = document.createElement('span');
          span.className = 'te-fr-match';
          span.textContent = nodeText.substring(m.idx, m.idx + m.len);
          var after = (node as Text).splitText(m.idx + m.len);
          var mid = (node as Text).splitText(m.idx);
          mid.parentNode!.replaceChild(span, mid);
          highlights.push(span);
        }
      });
      countEl.textContent = highlights.length + ' matches';
    }

    function goNext(){
      if(!highlights.length){ doFind(); if(!highlights.length) return; currentIdx = 0; }
      else currentIdx = (currentIdx + 1) % highlights.length;
      selectMatch(highlights[currentIdx]);
    }
    function goPrev(){
      if(!highlights.length){ doFind(); if(!highlights.length) return; currentIdx = highlights.length - 1; }
      else currentIdx = (currentIdx - 1 + highlights.length) % highlights.length;
      selectMatch(highlights[currentIdx]);
    }
    function doFindAndSelect(dir: number){
      doFind();
      if(!highlights.length) return;
      currentIdx = dir === 1 ? 0 : highlights.length - 1;
      selectMatch(highlights[currentIdx]);
    }

    popup.querySelector('.te-fr-next')!.addEventListener('click', goNext);
    popup.querySelector('.te-fr-prev')!.addEventListener('click', goPrev);
    function closePopup(){
      popup.style.display = 'none';
      clearHighlights();
      editor.focus();
    }

    findInp.addEventListener('input', function(){ doFind(); });
    findInp.addEventListener('keydown', function(e: KeyboardEvent){
      if(e.key === 'Enter') { e.preventDefault(); doFindAndSelect(1); }
      if(e.key === 'Escape') { e.preventDefault(); closePopup(); }
    });
    replaceInp.addEventListener('keydown', function(e: KeyboardEvent){
      if(e.key === 'Enter') { e.preventDefault(); (popup.querySelector('.te-fr-replace-btn') as HTMLButtonElement).click(); }
      if(e.key === 'Escape') { e.preventDefault(); closePopup(); }
    });
    function saveUndoState(){
      clearHighlights();
      if(!editor._tableHist) editor._tableHist = {undo:[], redo:[]};
      editor._tableHist.undo.push(editor.innerHTML);
      if(editor._tableHist.undo.length > 50) editor._tableHist.undo.shift();
      editor._tableHist.redo = [];
    }

    function updateUndoRedoBtns(){
      var btn = ctx.wrapper.querySelector('[data-cmd="undo"]') as HTMLButtonElement | null;
      var rbtn = ctx.wrapper.querySelector('[data-cmd="redo"]') as HTMLButtonElement | null;
      var h = editor._tableHist;
      if(btn) btn.toggleAttribute('disabled', !h || !h.undo.length);
      if(rbtn) rbtn.toggleAttribute('disabled', !h || !h.redo.length);
    }

    popup.querySelector('.te-fr-replace-btn')!.addEventListener('click', function(){
      if(!highlights.length) return;
      var active = editor.querySelector('.te-fr-active');
      if(!active) return;
      saveUndoState();
      var text = replaceInp.value;
      var parent = active.parentNode;
      if(parent) parent.replaceChild(document.createTextNode(text), active);
      // Update highlights
      highlights.splice(currentIdx, 1);
      countEl.textContent = highlights.length + ' matches';
      if(highlights.length){
        currentIdx = Math.min(currentIdx, highlights.length - 1);
        selectMatch(highlights[currentIdx]);
      } else {
        countEl.textContent = '0 matches';
      }
      updateUndoRedoBtns();
    });
    popup.querySelector('.te-fr-replace-all')!.addEventListener('click', function(){
      var findText = findInp.value.trim();
      var replaceText = replaceInp.value;
      if(!findText) return;
      saveUndoState();
      clearHighlights();
      var re = new RegExp(escapeRe(findText), 'gi');
      var walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT, null);
      var nodes: Node[] = [];
      while(walker.nextNode()) nodes.push(walker.currentNode);
      var count = 0;
      nodes.forEach(function(node){
        var text = node.textContent!;
        if(!re.test(text)) return;
        re.lastIndex = 0;
        node.textContent = text.replace(re, function(){ count++; return replaceText; });
      });
      countEl.textContent = count + ' replaced';
      highlights = [];
      currentIdx = -1;
      updateUndoRedoBtns();
    });
    popup.querySelector('.te-fr-close')!.addEventListener('click', closePopup);

    var btn = ctx.wrapper.querySelector('[data-cmd="findReplace"]') as HTMLButtonElement | null;
    if(!btn) return;
    btn.addEventListener('click', function(e: MouseEvent){
      var rect = (btn as HTMLButtonElement).getBoundingClientRect();
      popup.style.left = (window.scrollX + rect.left) + 'px';
      popup.style.top = (window.scrollY + rect.bottom + 4) + 'px';
      popup.style.display = popup.style.display === 'none' ? 'block' : 'none';
      if(popup.style.display !== 'none'){
        findInp.value = '';
        replaceInp.value = '';
        countEl.textContent = '';
        clearHighlights();
        highlights = [];
        currentIdx = -1;
        findInp.focus();
      }
    });
    document.addEventListener('click', function(e: MouseEvent){
      if(popup.style.display === 'none') return;
      if(!popup.contains(e.target as Node) && e.target !== btn){
        popup.style.display = 'none';
        clearHighlights();
      }
    });
  }
};

export default findReplace;
