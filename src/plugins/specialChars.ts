import type { Plugin, PluginContext } from '../types';

var CHARS = '©®™§±•·†‡•¶′″←↑→↓↔↕⇒⇔∞≈≠≤≥√∛∜÷×∑∏∫∂∇∅∈∉∋∧∨∩∪⊂⊃⊆⊇¬∧∨⇒⇔∀∃∄∵∴∷∠∟∡∥∦∼≅≜≛≝≟≠≡≢≤≥≦≧≨≩≪≫≬≭≮≯≰≱≲≳≴≵≶≷≸≹≺≻≼≽≾≿⊀⊁⊂⊃⊄⊅⊆⊇⊈⊉⊊⊋⊌⊍⊎⊏⊐⊑⊒⊓⊔⊕⊖⊗⊘⊙⊚⊛⊜⊝⊞⊟⊠⊡⊢⊣⊤⊥⊦⊧⊨⊩⊪⊫⊬⊭⊮⊯⊰⊱⊲⊳⊴⊵⊶⊷⊸⊹⊺⊻⊼⊽⊾⊿⋀⋁⋂⋃⋄⋅⋆⋇⋈⋉⋊⋋⋌⋍⋎⋏⋐⋑⋒⋓⋔⋕⋖⋗⋘⋙⋚⋛⋜⋝⋞⋟€£¥₩₽₨₪₫₭₮₰₱₲₳₴₵₶₷₸₹₺₻₼₽₾₿'.split('');

const specialChars: Plugin = {
  name: 'specialChars',
  order: 29,
  css: '' +
    '.te-sc-popup {' +
    '  position: absolute; z-index: 3000;' +
    '  display: grid; grid-template-columns: repeat(10, 1fr); gap: 2px;' +
    '  background: #fff; border: 1px solid #dee2e6;' +
    '  border-radius: .5rem; box-shadow: 0 6px 20px rgba(0,0,0,.15);' +
    '  padding: .5rem; max-width: 320px; max-height: 200px; overflow-y: auto;' +
    '}' +
    '.te-sc-popup button {' +
    '  background: none; border: none; font-size: 1rem;' +
    '  padding: .25rem; cursor: pointer; border-radius: .25rem; text-align: center;' +
    '}' +
    '.te-sc-popup button:hover { background: #f0f0f0; }',
  toolbarHTML: '<button type="button" class="btn btn-sm btn-light" title="Special characters" data-cmd="specialChars"><i class="ti ti-hash"></i></button>',
  init(ctx: PluginContext): void {
    if(!ctx.features.specialChars) return;

    var popup = document.createElement('div');
    popup.className = 'te-sc-popup';
    popup.style.display = 'none';
    CHARS.forEach(function(ch){
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = ch;
      btn.setAttribute('data-sc', ch);
      popup.appendChild(btn);
    });
    document.body.appendChild(popup);

    var btn = ctx.wrapper.querySelector('[data-cmd="specialChars"]') as HTMLElement | null;
    if(btn){
      btn.addEventListener('click', function(e: MouseEvent){
        var rect = (btn as HTMLElement).getBoundingClientRect();
        popup.style.left = (window.scrollX + rect.left) + 'px';
        popup.style.top = (window.scrollY + rect.bottom + 4) + 'px';
        popup.style.display = popup.style.display === 'none' ? 'grid' : 'none';
      });
    }

    popup.addEventListener('click', function(e: MouseEvent){
      var ch = (e.target as HTMLElement) && (e.target as HTMLElement).getAttribute('data-sc');
      if(!ch) return;
      document.execCommand('insertHTML', false, ch);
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

export default specialChars;
