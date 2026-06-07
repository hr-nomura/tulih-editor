import type { Plugin, PluginContext } from '../types';

const hr: Plugin = {
  name: 'hr',
  order: 55,
  toolbarHTML: '<button type="button" class="btn btn-sm btn-light" title="Horizontal rule" data-cmd="insertHR"><i class="ti ti-minus"></i></button>',
  css: '' +
    '.te-hr-popup {' +
    '  position: fixed; display: none; z-index: 3000;' +
    '  background: #fff; border: 1px solid #dee2e6;' +
    '  border-radius: .375rem; box-shadow: 0 6px 20px rgba(0,0,0,.15);' +
    '  padding: .5rem; white-space: nowrap;' +
    '}' +
    '.te-hr-popup .btn {' +
    '  padding: .15rem .4rem !important; font-size: 1rem !important; line-height: 1 !important;' +
    '  margin-right: 2px;' +
    '}' +
    '.te-hr-popup .btn.active { background: #e7f1ff; border-color: #b6d4fe; }' +
    '.te-hr-popup input[type="color"] {' +
    '  width: 26px; height: 22px; padding: 1px; border: 1px solid #dee2e6;' +
    '  border-radius: 3px; cursor: pointer; vertical-align: middle;' +
    '}',
  init(ctx: PluginContext): void {
    if(!ctx.features.hr) return;
    var btn = ctx.wrapper.querySelector('[data-cmd="insertHR"]');
    if(!btn) return;

    var popup = document.createElement('div');
    popup.className = 'te-hr-popup';
    popup.innerHTML = '' +
      '<button type="button" class="btn btn-sm btn-light active" data-te-hr="solid" title="Solid">━</button>' +
      '<button type="button" class="btn btn-sm btn-light" data-te-hr="dashed" title="Dashed">┅</button>' +
      '<button type="button" class="btn btn-sm btn-light" data-te-hr="dotted" title="Dotted">┈</button>' +
      '<input type="color" class="te-hr-color" value="#cccccc" title="HR color" />';
    document.body.appendChild(popup);

    var currentStyle = 'solid';
    var currentColor = '#cccccc';
    var savedRange: Range | null = null;

    function saveEditorRange(): void{
      var sel = window.getSelection();
      if(sel && sel.rangeCount > 0) savedRange = sel.getRangeAt(0).cloneRange();
      else savedRange = null;
    }

    function restoreEditorRange(): void{
      if(!savedRange) return;
      var sel = window.getSelection();
      sel!.removeAllRanges();
      sel!.addRange(savedRange);
    }

    function posPopup(): void{
      var br = (btn as HTMLElement).getBoundingClientRect();
      var pw = popup.offsetWidth || 200;
      var left = br.left + (br.width / 2) - (pw / 2);
      if(left < 4) left = 4;
      if(left + pw > window.innerWidth - 4) left = window.innerWidth - pw - 4;
      popup.style.left = left + 'px';
      popup.style.top = (br.bottom + 4) + 'px';
    }

    function insertHR(): void{
      ctx.editor.focus();
      restoreEditorRange();
      var style = 'border: none; border-top: 2px ' + currentStyle + ' ' + currentColor + '; margin: 1em 0;';
      document.execCommand('insertHTML', false, '<hr style="' + style + '">');
      hidePopup();
    }

    function hidePopup(): void{ popup.style.display = 'none'; }
    function showPopup(): void{
      saveEditorRange();
      popup.style.display = 'block';
      posPopup();
    }

    btn.addEventListener('click', function(e: Event){
      (e as MouseEvent).preventDefault();
      (e as MouseEvent).stopPropagation();
      if(popup.style.display === 'block'){ hidePopup(); return; }
      showPopup();
    });

    popup.addEventListener('mousedown', function(e: MouseEvent){
      var opt = (e.target as HTMLElement).closest('[data-te-hr]');
      if(opt){
        e.preventDefault();
        currentStyle = opt.getAttribute('data-te-hr')!;
        popup.querySelectorAll('[data-te-hr]').forEach(function(b){ b.classList.remove('active'); });
        opt.classList.add('active');
        insertHR();
        return;
      }
    });

    popup.addEventListener('change', function(e: Event){
      var inp = (e.target as HTMLElement).closest('.te-hr-color');
      if(inp){
        currentColor = (inp as HTMLInputElement).value;
        insertHR();
      }
    });

    document.addEventListener('click', function(e: MouseEvent){
      if(popup.style.display !== 'block') return;
      if(!popup.contains(e.target as Node) && e.target !== btn && !(btn as HTMLElement).contains(e.target as Node)){
        hidePopup();
      }
    });

    window.addEventListener('scroll', function(){ if(popup.style.display === 'block') posPopup(); });
    window.addEventListener('resize', function(){ if(popup.style.display === 'block') posPopup(); });
  }
};

export default hr;
