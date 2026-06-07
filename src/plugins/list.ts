import type { Plugin, PluginContext } from '../types';

var CLS_RE = /\bte-list-\S+/g;

var OL_STYLES = [
  { val: 'decimal',     label: '1.',  cls: '' },
  { val: 'upper-alpha', label: 'A.',  cls: 'te-list-upper-alpha' },
  { val: 'lower-alpha', label: 'a.',  cls: 'te-list-lower-alpha' },
  { val: 'upper-roman', label: 'I.',  cls: 'te-list-upper-roman' },
  { val: 'lower-roman', label: 'i.',  cls: 'te-list-lower-roman' }
];

var UL_STYLES = [
  { val: 'disc',   label: '•', cls: '' },
  { val: 'circle', label: '○', cls: 'te-list-circle' },
  { val: 'square', label: '■', cls: 'te-list-square' }
];

function setListStyle(list: HTMLElement | null, val: string, cls: string){
  if(!list) return;
  list.className = (list.className || '').replace(CLS_RE, '').trim();
  if(cls) list.classList.add(cls);
  list.style.listStyleType = val || '';
}

function findAncestorList(node: Node | null): HTMLElement | null {
  while(node && (node as Element).nodeType === 1){
    if((node as Element).tagName === 'OL' || (node as Element).tagName === 'UL') return node as HTMLElement;
    node = (node as Element).parentElement;
  }
  return null;
}

function buildOptions(styles: { val: string; label: string; cls: string }[]){
  var html = '<option value="">—</option>';
  for(var i = 0; i < styles.length; i++){
    html += '<option value="' + styles[i].val + '">' + styles[i].label + '</option>';
  }
  return html;
}

function handleSelect(ctx: PluginContext, select: HTMLSelectElement, tag: string, styles: { val: string; label: string; cls: string }[]){
  var val = select.value;
  select.value = '';

  var sel = window.getSelection();
  if(!sel || !sel.anchorNode) return;
  var node: Node | null = sel.anchorNode;
  if(node.nodeType === 3) node = node.parentNode;

  var list = findAncestorList(node);
  var execCmd = tag === 'OL' ? 'insertOrderedList' : 'insertUnorderedList';

  if(!val){
    if(list && list.tagName === tag){
      document.execCommand(execCmd, false, undefined);
    }
    ctx.editor.focus();
    return;
  }

  var matched: { val: string; label: string; cls: string } | null = null;
  for(var i = 0; i < styles.length; i++){
    if(styles[i].val === val){ matched = styles[i]; break; }
  }
  if(!matched) return;

  if(list){
    if(list.tagName === tag){
      setListStyle(list, val, matched.cls);
    } else {
      document.execCommand(execCmd, false, undefined);
      var afterNode: Node | null = sel.focusNode;
      if(afterNode && afterNode.nodeType === 3) afterNode = afterNode.parentNode;
      var newList = findAncestorList(afterNode);
      if(newList && newList.tagName === tag) setListStyle(newList, val, matched.cls);
    }
  } else {
    document.execCommand(execCmd, false, undefined);
    var afterNode: Node | null = sel.focusNode;
    if(afterNode && afterNode.nodeType === 3) afterNode = afterNode.parentNode;
    var newList = findAncestorList(afterNode);
    if(newList) setListStyle(newList, val, matched.cls);
  }
  ctx.editor.focus();
}

const list: Plugin = {
  name: 'list',
  order: 25,
  css: '' +
    '.te-list-select { width: auto; }' +
    '.te-editor ol.te-list-upper-alpha { list-style-type: upper-alpha; }' +
    '.te-editor ol.te-list-lower-alpha { list-style-type: lower-alpha; }' +
    '.te-editor ol.te-list-upper-roman { list-style-type: upper-roman; }' +
    '.te-editor ol.te-list-lower-roman { list-style-type: lower-roman; }' +
    '.te-editor ul.te-list-circle { list-style-type: circle; }' +
    '.te-editor ul.te-list-square { list-style-type: square; }',
  toolbarHTML: '' +
    '<select class="te-list-ol form-select form-select-sm te-list-select" title="Ordered list style">' +
      buildOptions(OL_STYLES) +
    '</select>' +
    '<select class="te-list-ul form-select form-select-sm te-list-select" title="Unordered list style">' +
      buildOptions(UL_STYLES) +
    '</select>',
  init(ctx: PluginContext): void {
    if(ctx.features.list === false) return;

    var olSel = ctx.wrapper.querySelector('.te-list-ol') as HTMLSelectElement | null;
    var ulSel = ctx.wrapper.querySelector('.te-list-ul') as HTMLSelectElement | null;

    if(olSel){
      olSel.addEventListener('change', function(){
        handleSelect(ctx, olSel!, 'OL', OL_STYLES);
      });
    }

    if(ulSel){
      ulSel.addEventListener('change', function(){
        handleSelect(ctx, ulSel!, 'UL', UL_STYLES);
      });
    }

    ctx.editor.addEventListener('keydown', function(e: KeyboardEvent){
      if(e.key === 'Tab'){
        var sel = window.getSelection();
        if(!sel || !sel.anchorNode) return;
        var node: Node | null = sel.anchorNode;
        if(node.nodeType === 3) node = node.parentNode;
        var list = findAncestorList(node);
        if(list){
          e.preventDefault();
          document.execCommand(e.shiftKey ? 'outdent' : 'indent', false, undefined);
          ctx.editor.focus();
        }
      }
    });
  }
};

export default list;
