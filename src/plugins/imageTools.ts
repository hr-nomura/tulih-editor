import type { Plugin, PluginContext } from '../types';

const imageTools: Plugin = {
  name: 'imageTools',
  order: 56,
  deps: ['image', 'imageProps'],
  css: '' +
    '.te-image-tools {' +
    '  position: absolute; display: none; z-index: 2000;' +
    '  background: #fff; border: 1px solid #dee2e6;' +
    '  border-radius: .375rem; box-shadow: 0 6px 20px rgba(0,0,0,.15);' +
    '  padding: .375rem; gap: .25rem; align-items: center;' +
    '}' +
    '.te-image-tools .btn { padding: .2rem .4rem; font-size: .8rem; }' +
    '.te-image-tools svg, .te-image-tools i { pointer-events: none; }' +
    '.te-image-tools .te-image-tools-alt {' +
    '  width: 130px; height: 26px; font-size: .8rem;' +
    '  padding: 0 .35rem; border: 1px solid #dee2e6; border-radius: .25rem;' +
    '}' +
    '.te-image-tools .te-image-tools-alt:focus { outline: none; border-color: #86b7fe; box-shadow: 0 0 0 2px rgba(13,110,253,.25); }' +
    '.te-image-tools .te-divider-v {' +
    '  width: 1px; height: 20px; background: #dee2e6;' +
    '}' +
    '.te-image-tools .active { background: #e7f1ff; border-color: #b6d4fe; }' +
    '.te-editor img.te-focused {' +
    '  outline: 3px solid rgba(13,110,253,.4);' +
    '  outline-offset: 1px;' +
    '}' +
    '.te-image-resize {' +
    '  position: absolute; display: none; z-index: 2001;' +
    '  width: 10px; height: 10px;' +
    '  background: #0d6efd; border: 2px solid #fff;' +
    '  border-radius: 50%; cursor: nwse-resize;' +
    '  box-shadow: 0 1px 4px rgba(0,0,0,.3);' +
    '}' +
    '.te-image-resize:hover { transform: scale(1.2); }' +
    '.te-figure {' +
    '  display: inline-block; margin: .5rem 0;' +
    '  text-align: center; max-width: 100%;' +
    '}' +
    '.te-figure figcaption {' +
    '  font-size: .85rem; color: #6c757d;' +
    '  padding: .25rem .5rem; font-style: italic;' +
    '}',
  init(ctx: PluginContext): void {
    if(!ctx.features.image || !ctx.features.imageTools) return;

    var wrapper = ctx.wrapper;
    var editor = ctx.editor;
    var currentImage: HTMLImageElement | null = null;

    var tools = document.createElement('div');
    tools.className = 'te-image-tools';
    tools.innerHTML = '' +
      '<input type="text" class="te-image-tools-alt" placeholder="Alt text" title="Alt text (Enter to apply)" />' +
      '<div class="te-divider-v"></div>' +
      '<button type="button" class="btn btn-sm btn-light" data-te-image="align-default" title="Inline"><i class="ti ti-align-left"></i></button>' +
      '<button type="button" class="btn btn-sm btn-light" data-te-image="align-left" title="Float left"><i class="ti ti-align-left"></i></button>' +
      '<button type="button" class="btn btn-sm btn-light" data-te-image="align-center" title="Center"><i class="ti ti-align-center"></i></button>' +
      '<button type="button" class="btn btn-sm btn-light" data-te-image="align-right" title="Float right"><i class="ti ti-align-right"></i></button>' +
      '<button type="button" class="btn btn-sm btn-light" data-te-image="caption" title="Caption (toggle)"><i class="ti ti-typography"></i></button>' +
      '<div class="te-divider-v"></div>' +
      '<button type="button" class="btn btn-sm btn-light" data-te-image="width-100" title="Width 100%">100%</button>' +
      '<button type="button" class="btn btn-sm btn-light" data-te-image="width-75" title="Width 75%">75%</button>' +
      '<button type="button" class="btn btn-sm btn-light" data-te-image="width-50" title="Width 50%">50%</button>' +
      '<button type="button" class="btn btn-sm btn-light" data-te-image="width-orig" title="Original size">Orig</button>' +
      '<div class="te-divider-v"></div>' +
      '<button type="button" class="btn btn-sm btn-light" data-te-image="border" title="Toggle border">Brdr</button>' +
      '<button type="button" class="btn btn-sm btn-light" data-te-image="rounded" title="Toggle rounded corners">Rnd</button>' +
      '<div class="te-divider-v"></div>' +
      '<button type="button" class="btn btn-sm btn-outline-secondary" data-te-image="props" title="Image Properties"><i class="ti ti-settings"></i></button>' +
      '<button type="button" class="btn btn-sm btn-outline-danger" data-te-image="delete" title="Delete image"><i class="ti ti-x"></i></button>';
    document.body.appendChild(tools);

    var resizeHandle = document.createElement('div');
    resizeHandle.className = 'te-image-resize';
    document.body.appendChild(resizeHandle);

    function getAlign(img: HTMLImageElement): string {
      var st = img.style;
      if(st.float === 'left') return 'left';
      if(st.float === 'right') return 'right';
      if(st.display === 'block' && st.marginLeft === 'auto' && st.marginRight === 'auto') return 'center';
      return 'default';
    }

    function setAlign(img: HTMLImageElement, align: string): void {
      if(align === 'default'){
        img.style.float = '';
        img.style.display = '';
        img.style.marginLeft = '';
        img.style.marginRight = '';
      } else if(align === 'left'){
        img.style.float = 'left';
        img.style.display = '';
        img.style.marginLeft = '0';
        img.style.marginRight = '1em';
      } else if(align === 'right'){
        img.style.float = 'right';
        img.style.display = '';
        img.style.marginLeft = '1em';
        img.style.marginRight = '0';
      } else if(align === 'center'){
        img.style.float = '';
        img.style.display = 'block';
        img.style.marginLeft = 'auto';
        img.style.marginRight = 'auto';
      }
    }

    function clearImageFocus(): void {
      if(!editor) return;
      var prev = editor.querySelector('.te-focused') as HTMLElement | null;
      if(prev) prev.classList.remove('te-focused');
    }

    function showResizeHandle(img: HTMLImageElement): void {
      var rect = img.getBoundingClientRect();
      resizeHandle.style.left = (window.scrollX + rect.right - 5) + 'px';
      resizeHandle.style.top = (window.scrollY + rect.bottom - 5) + 'px';
      resizeHandle.style.display = 'block';
    }

    function updateAlignBtns(img: HTMLImageElement): void {
      var align = getAlign(img);
      tools.querySelectorAll('[data-te-image^="align-"]').forEach(function(b){
        b.classList.toggle('active', b.getAttribute('data-te-image') === 'align-' + align);
      });
    }

    function posTools(img: HTMLImageElement): void {
      var rect = img.getBoundingClientRect();
      var altInp = tools.querySelector('.te-image-tools-alt') as HTMLInputElement | null;
      if(altInp) altInp.value = img.getAttribute('alt') || '';
      tools.style.display = 'flex';
      tools.style.left = (window.scrollX + rect.left) + 'px';
      tools.style.visibility = 'hidden';
      var toolsH = tools.offsetHeight;
      var editorRect = wrapper.getBoundingClientRect();
      var below = rect.bottom + 6 + toolsH;
      var above = rect.top - 6 - toolsH;
      if(below > editorRect.bottom && above > editorRect.top){
        tools.style.top = (window.scrollY + rect.top - 6 - toolsH) + 'px';
      } else {
        tools.style.top = (window.scrollY + rect.bottom + 6) + 'px';
      }
      tools.style.visibility = '';
      showResizeHandle(img);
      updateAlignBtns(img);
      var capBtn = tools.querySelector('[data-te-image="caption"]');
      if(capBtn) capBtn.classList.toggle('active', !!(img.parentNode && (img.parentNode as Element).tagName === 'FIGURE'));
      var brdrBtn = tools.querySelector('[data-te-image="border"]');
      if(brdrBtn){
        var b = img.style.border || '';
        brdrBtn.classList.toggle('active', !!(b && b !== 'none'));
      }
      var rndBtn = tools.querySelector('[data-te-image="rounded"]');
      if(rndBtn){
        var r = img.style.borderRadius || '';
        rndBtn.classList.toggle('active', !!(r && r !== '0px' && r !== ''));
      }
    }

    function hideTools(): void {
      tools.style.display = 'none';
      resizeHandle.style.display = 'none';
      clearImageFocus();
      currentImage = null;
    }

    editor.addEventListener('click', function(e: MouseEvent){
      var img = e.target && ((e.target as Element).closest ? (e.target as Element).closest('img') : null) as HTMLImageElement | null;
      if(img && wrapper.contains(img)){
        e.stopPropagation();
        currentImage = img;
        clearImageFocus();
        img.classList.add('te-focused');
        img.setAttribute('tabindex', '-1');
        try { img.focus({preventScroll: true}); } catch(_){ }
        posTools(img);
      } else {
        if(!tools.contains(e.target as Node) && e.target !== resizeHandle){
          hideTools();
        }
      }
    });

    editor.addEventListener('dblclick', function(){
      hideTools();
    });

    document.addEventListener('selectionchange', function(){
      if(!currentImage) return;
      if(document.activeElement !== currentImage &&
         !tools.contains(document.activeElement)){
        var sel = window.getSelection();
        if(!sel || sel.isCollapsed){
          hideTools();
        }
      }
    });

    tools.addEventListener('click', function(e: MouseEvent){
      var actionBtn = e.target && (e.target as Element).closest('[data-te-image]') as HTMLElement | null;
      var action = actionBtn && actionBtn.getAttribute('data-te-image');
      if(!action || !currentImage) return;
      e.preventDefault();
      e.stopPropagation();

      if(action === 'width-100'){
        currentImage.setAttribute('width', '100%');
        if(currentImage.style) currentImage.style.maxWidth = '100%';
        posTools(currentImage);
      }
      else if(action === 'width-75'){
        currentImage.setAttribute('width', '75%');
        posTools(currentImage);
      }
      else if(action === 'width-50'){
        currentImage.setAttribute('width', '50%');
        posTools(currentImage);
      }
      else if(action === 'width-orig'){
        currentImage.removeAttribute('width');
        currentImage.removeAttribute('height');
        if(currentImage.style) currentImage.style.maxWidth = '';
        posTools(currentImage);
      }
      else if(action === 'delete'){
        var parent = currentImage.parentNode;
        if(parent) parent.removeChild(currentImage);
        hideTools();
      }
      else if(action === 'props'){
        var dblClick = new MouseEvent('dblclick', { bubbles: true });
        currentImage.dispatchEvent(dblClick);
        hideTools();
      }
      else if(action.indexOf('align-') === 0){
        var a = action.replace('align-', '');
        setAlign(currentImage, a);
        updateAlignBtns(currentImage);
        posTools(currentImage);
      }
      else if(action === 'border'){
        var curBorder = currentImage.style.border || '';
        if(curBorder && curBorder !== 'none'){
          currentImage.style.border = '';
          currentImage.removeAttribute('border');
        } else {
          currentImage.style.border = '2px solid #dee2e6';
        }
        posTools(currentImage);
      }
      else if(action === 'rounded'){
        var curRadius = currentImage.style.borderRadius || '';
        if(curRadius && curRadius !== '0px'){
          currentImage.style.borderRadius = '';
        } else {
          currentImage.style.borderRadius = '8px';
        }
        posTools(currentImage);
      }
      else if(action === 'caption'){
        var fig = currentImage.parentNode as Element | null;
        if(fig && fig.tagName === 'FIGURE' && fig.classList.contains('te-figure')){
          var parent = fig.parentNode;
          var img = fig.querySelector('img') || fig.querySelector('figcaption');
          if(img){
            parent!.insertBefore(img, fig);
            parent!.removeChild(fig);
          }
        } else {
          var figure = document.createElement('figure');
          figure.className = 'te-figure';
          var caption = document.createElement('figcaption');
          caption.textContent = 'Caption';
          currentImage.parentNode!.insertBefore(figure, currentImage);
          figure.appendChild(currentImage);
          figure.appendChild(caption);
          caption.contentEditable = 'true';
        }
        posTools(currentImage);
      }
    });

    tools.addEventListener('keydown', function(e: KeyboardEvent){
      if(e.key === 'Enter' && currentImage){
        var altInp = tools.querySelector('.te-image-tools-alt') as HTMLInputElement | null;
        if(altInp){
          var val = altInp.value.trim();
          if(val) currentImage.setAttribute('alt', val);
          else currentImage.removeAttribute('alt');
        }
      }
    });

    var resizeData: { startX: number; parentW: number; startPct: number; startH: number } | null = null;
    resizeHandle.addEventListener('mousedown', function(e: MouseEvent){
      e.preventDefault();
      e.stopPropagation();
      if(!currentImage) return;
      var parentW = currentImage.parentNode ? (currentImage.parentNode as HTMLElement).clientWidth : currentImage.clientWidth;
      var currentPct = ((currentImage.clientWidth / parentW) * 100);
      var rect = currentImage.getBoundingClientRect();
      resizeData = {
        startX: e.clientX,
        parentW: parentW,
        startPct: currentPct,
        startH: rect.height
      };
      document.addEventListener('mousemove', onResize);
      document.addEventListener('mouseup', onResizeEnd);
    });

    function onResize(e: MouseEvent): void {
      if(!resizeData || !currentImage) return;
      var dx = e.clientX - resizeData.startX;
      var pctDelta = (dx / resizeData.parentW) * 100;
      var newPct = Math.max(5, resizeData.startPct + pctDelta);
      currentImage.style.width = newPct + '%';
      currentImage.style.height = 'auto';
      currentImage.removeAttribute('width');
      currentImage.removeAttribute('height');
      showResizeHandle(currentImage);
    }

    function onResizeEnd(): void {
      document.removeEventListener('mousemove', onResize);
      document.removeEventListener('mouseup', onResizeEnd);
      resizeData = null;
      if(currentImage) posTools(currentImage);
    }

    window.addEventListener('scroll', function(){
      if(currentImage && tools.style.display !== 'none') posTools(currentImage);
    });
    window.addEventListener('resize', function(){
      if(currentImage && tools.style.display !== 'none') posTools(currentImage);
    });
  }
};

export default imageTools;
