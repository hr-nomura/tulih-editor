import type { Plugin, PluginContext } from '../types';

var LANGUAGES = [
  { id: 'none', label: 'Plain text' },
  { id: 'markup', label: 'HTML' },
  { id: 'css', label: 'CSS' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'php', label: 'PHP' },
  { id: 'python', label: 'Python' },
  { id: 'java', label: 'Java' },
  { id: 'c', label: 'C' },
  { id: 'cpp', label: 'C++' },
  { id: 'sql', label: 'SQL' },
  { id: 'bash', label: 'Bash' },
  { id: 'json', label: 'JSON' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'go', label: 'Go' },
  { id: 'rust', label: 'Rust' },
  { id: 'ruby', label: 'Ruby' }
];

const codeBlock: Plugin = {
  name: 'codeBlock',
  order: 23,
  css: '' +
    '.te-codeblock-popup {' +
    '  position: absolute; z-index: 3000;' +
    '  background: #fff; border: 1px solid #dee2e6;' +
    '  border-radius: .375rem; box-shadow: 0 6px 20px rgba(0,0,0,.15);' +
    '  padding: .5rem; min-width: 160px;' +
    '}' +
    '.te-codeblock-popup select {' +
    '  width: 100%; margin-bottom: .5rem;' +
    '}' +
    '.te-codeblock-popup .btn { width: 100%; }' +
    '.te-editor pre {' +
    '  background: #1e1e2e; border: 1px solid #45475a;' +
    '  border-left: 4px solid #89b4fa;' +
    '  border-radius: .375rem; padding: .75rem;' +
    '  overflow-x: auto; margin: .5rem 0;' +
    '  font-family: "JetBrains Mono", "Fira Code", "Cascadia Code", Consolas, monospace;' +
    '  font-size: .875rem; line-height: 1.6;' +
    '  color: #cdd6f4;' +
    '}' +
    '.te-editor pre code {' +
    '  background: none; padding: 0; font-size: inherit;' +
    '  line-height: inherit; color: inherit;' +
    '}',
  toolbarHTML: '<button type="button" class="btn btn-sm btn-light" title="Code block" data-cmd="codeBlock"><i class="ti ti-codeblock"></i></button>',
  init(ctx: PluginContext): void {
    if(ctx.features.codeBlock === false) return;
    var btn = ctx.wrapper.querySelector('[data-cmd="codeBlock"]') as HTMLButtonElement | null;
    if(!btn) return;

    var popup = document.createElement('div');
    popup.className = 'te-codeblock-popup';
    popup.style.display = 'none';
    popup.innerHTML = '' +
      '<select class="te-codeblock-lang form-select form-select-sm">' +
        LANGUAGES.map(function(l){ return '<option value="' + l.id + '">' + l.label + '</option>'; }).join('') +
      '</select>' +
      '<button type="button" class="btn btn-sm btn-primary te-codeblock-insert">Insert</button>';
    document.body.appendChild(popup);

    btn.addEventListener('click', function(e: MouseEvent){
      var rect = btn!.getBoundingClientRect();
      popup.style.left = (window.scrollX + rect.left) + 'px';
      popup.style.top = (window.scrollY + rect.bottom + 4) + 'px';
      popup.style.display = popup.style.display === 'none' ? 'block' : 'none';
    });

    (popup.querySelector('.te-codeblock-insert') as HTMLButtonElement).addEventListener('click', function(){
      var lang = (popup.querySelector('.te-codeblock-lang') as HTMLSelectElement).value;
      var sel = window.getSelection();
      var text = sel ? sel.toString() : '';
      if(!text) text = 'code';
      var cls = lang && lang !== 'none' ? ' class="language-' + lang + '"' : '';
      var html = '<pre><code' + cls + '>' + text.replace(/</g,'&lt;').replace(/>/g,'&gt;') + '</code></pre>';
      document.execCommand('insertHTML', false, html);
      popup.style.display = 'none';
      ctx.editor.focus();
    });

    document.addEventListener('click', function(e: MouseEvent){
      if(popup.style.display === 'none') return;
      if(!popup.contains(e.target as Node) && e.target !== btn){
        popup.style.display = 'none';
      }
    });
  }
};

export default codeBlock;
