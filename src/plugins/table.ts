import type { Plugin, PluginContext } from '../types';

var MAX_COLS = 10;
var MAX_ROWS = 10;

const table: Plugin = {
  name: 'table',
  order: 54,
  css: '' +
    '.te-table-grid {' +
    '  position: absolute; z-index: 3000;' +
    '  background: #fff; border: 1px solid #dee2e6;' +
    '  border-radius: .5rem; box-shadow: 0 6px 20px rgba(0,0,0,.15);' +
    '  padding: .75rem;' +
    '}' +
    '.te-table-grid .te-tg-label {' +
    '  font-size: .8rem; color: #6c757d; text-align: center;' +
    '  margin-bottom: .5rem;' +
    '}' +
    '.te-table-grid .te-tg-cells {' +
    '  display: grid; gap: 2px;' +
    '}' +
    '.te-table-grid .te-tg-cell {' +
    '  width: 18px; height: 18px;' +
    '  background: #f0f0f0; border: 1px solid #dee2e6;' +
    '  border-radius: 2px; cursor: pointer;' +
    '}' +
    '.te-table-grid .te-tg-cell.active {' +
    '  background: #86b7fe; border-color: #0d6efd;' +
    '}' +
    '.te-tg-header {' +
    '  display: flex; justify-content: space-between; align-items: center;' +
    '  margin-bottom: .5rem;' +
    '}' +
    '.te-toolbar [data-cmd="insertTable"] svg { pointer-events: none; }',
  toolbarHTML: '<button type="button" class="btn btn-sm btn-light" title="Table" data-cmd="insertTable"><i class="ti ti-table-plus"></i></button>',
  modalHTML: '' +
    '<div class="te-table-props-modal te-modal" aria-hidden="true">' +
    '  <div class="te-modal-backdrop" data-te-close></div>' +
    '  <div class="te-modal-dialog">' +
    '    <div class="te-modal-header">' +
    '      <h5 class="te-modal-title m-0">Table Properties</h5>' +
    '      <button type="button" class="btn-close" data-te-close aria-label="Close"></button>' +
    '    </div>' +
    '    <form class="te-table-props-form">' +
    '      <div class="te-modal-body">' +
    '        <div class="mb-3">' +
    '          <label class="form-label">Width (e.g. 100% or 800px)</label>' +
    '          <input type="text" class="te-table-props-width form-control" placeholder="100%">' +
    '        </div>' +
    '        <div class="mb-3">' +
    '          <label class="form-label">Caption</label>' +
    '          <input type="text" class="te-table-props-caption form-control" placeholder="Optional caption">' +
    '        </div>' +
    '      </div>' +
    '      <div class="te-modal-footer">' +
    '        <button type="button" class="btn btn-outline-secondary" data-te-close>Cancel</button>' +
    '        <button type="submit" class="btn btn-primary">Apply</button>' +
    '      </div>' +
    '    </form>' +
    '  </div>' +
    '</div>',
  init(ctx: PluginContext): void {
    if(!ctx.features.table) return;

    var popup = document.createElement('div');
    popup.className = 'te-table-grid';
    popup.style.display = 'none';
    popup.innerHTML = '' +
      '<div class="te-tg-header">' +
        '<span class="te-tg-label">0 &times; 0</span>' +
        '<button type="button" class="btn-close te-tg-close" aria-label="Close"></button>' +
      '</div>' +
      '<div class="te-tg-cells" style="grid-template-columns: repeat(' + MAX_COLS + ', 18px);"></div>';
    var cellsContainer = popup.querySelector('.te-tg-cells') as HTMLElement;
    var label = popup.querySelector('.te-tg-label') as HTMLElement;

    for(var r = 0; r < MAX_ROWS; r++){
      for(var c = 0; c < MAX_COLS; c++){
        var cell = document.createElement('div');
        cell.className = 'te-tg-cell';
        cell.setAttribute('data-r', r.toString());
        cell.setAttribute('data-c', c.toString());
        cellsContainer.appendChild(cell);
      }
    }

    function clearActive(){
      popup.querySelectorAll('.te-tg-cell.active').forEach(function(el){ el.classList.remove('active'); });
    }

    function highlight(r: number, c: number){
      clearActive();
      popup.querySelectorAll('.te-tg-cell').forEach(function(el){
        var er = parseInt(el.getAttribute('data-r')!, 10);
        var ec = parseInt(el.getAttribute('data-c')!, 10);
        if(er <= r && ec <= c) el.classList.add('active');
      });
      label.textContent = (c + 1) + ' × ' + (r + 1);
    }

    cellsContainer.addEventListener('mouseover', function(e: MouseEvent){
      var cell = (e.target as HTMLElement).closest('.te-tg-cell');
      if(!cell) return;
      var r = parseInt(cell.getAttribute('data-r')!, 10);
      var c = parseInt(cell.getAttribute('data-c')!, 10);
      highlight(r, c);
    });

    cellsContainer.addEventListener('mouseleave', function(){
      clearActive();
      label.textContent = '0 × 0';
    });

    function insertTable(cols: number, rows: number){
      ctx.restoreSel();
      var html = '<table class="te-table"><tbody>';
      for(var rr = 0; rr < rows; rr++){
        html += '<tr>';
        for(var cc = 0; cc < cols; cc++){
          html += '<td><br></td>';
        }
        html += '</tr>';
      }
      html += '</tbody></table>';
      document.execCommand('insertHTML', false, html);
    }

    cellsContainer.addEventListener('click', function(e: MouseEvent){
      var cell = (e.target as HTMLElement).closest('.te-tg-cell');
      if(!cell) return;
      var cols = parseInt(cell.getAttribute('data-c')!, 10) + 1;
      var rows = parseInt(cell.getAttribute('data-r')!, 10) + 1;
      popup.style.display = 'none';
      insertTable(cols, rows);
      ctx.editor.focus();
    });

    document.body.appendChild(popup);

    (popup.querySelector('.te-tg-close') as HTMLElement).addEventListener('click', function(){
      popup.style.display = 'none';
    });

    var btn = ctx.wrapper.querySelector('[data-cmd="insertTable"]') as HTMLElement | null;
    if(btn){
      btn.addEventListener('click', function(e: MouseEvent){
        e.stopPropagation();
        ctx.saveSel();
        var rect = btn!.getBoundingClientRect();
        popup.style.left = (window.scrollX + rect.left) + 'px';
        popup.style.top = (window.scrollY + rect.bottom + 4) + 'px';
        popup.style.display = popup.style.display === 'none' ? 'block' : 'none';
      });
    }

    document.addEventListener('click', function(e: MouseEvent){
      if(popup.style.display === 'none') return;
      if(!popup.contains(e.target as Node) && e.target !== btn){
        popup.style.display = 'none';
      }
    });
  }
};

export default table;
