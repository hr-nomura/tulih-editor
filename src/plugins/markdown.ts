import type { Plugin, PluginContext } from '../types';

var RULES: Array<{ re: RegExp; cmd: string; val: string | null }> = [
  { re: /^#{6}\s$/, cmd: 'formatBlock', val: 'h6' },
  { re: /^#{5}\s$/, cmd: 'formatBlock', val: 'h5' },
  { re: /^#{4}\s$/, cmd: 'formatBlock', val: 'h4' },
  { re: /^#{3}\s$/, cmd: 'formatBlock', val: 'h3' },
  { re: /^#{2}\s$/, cmd: 'formatBlock', val: 'h2' },
  { re: /^#{1}\s$/, cmd: 'formatBlock', val: 'h1' },
  { re: /^>\s$/,   cmd: 'formatBlock', val: 'blockquote' },
  { re: /^[-*]\s$/, cmd: 'insertUnorderedList', val: null },
  { re: /^1[.)]\s$/, cmd: 'insertOrderedList', val: null },
];

const markdown: Plugin = {
  name: 'markdown',
  order: 5,
  init(ctx: PluginContext): void {
    if(!ctx.features.markdown) return;

    ctx.editor.addEventListener('keydown', function(e: KeyboardEvent){
      if(e.key !== ' ' && e.key !== 'Enter') return;

      var sel = window.getSelection();
      if(!sel || sel.rangeCount === 0 || !sel.isCollapsed) return;
      var node = sel.anchorNode;
      if(!node || node.nodeType !== 3) return;
      var text = node.textContent || '';

      for(var i = 0; i < RULES.length; i++){
        var rule = RULES[i];
        if(!rule.re.test(text)) continue;

        e.preventDefault();

        if(e.key === 'Enter'){
          node.textContent = text.slice(0, -1);
          setTimeout(function(){
            document.execCommand(rule.cmd, false, rule.val || undefined);
          }, 0);
          return;
        }

        node.textContent = '';
        document.execCommand(rule.cmd, false, rule.val || undefined);
        ctx.editor.focus();
        return;
      }

      if(e.key === 'Enter' && text.trim() === ''){
        var parent = node.parentNode as HTMLElement | null;
        if(parent && (parent.tagName === 'BLOCKQUOTE' || parent.tagName === 'PRE')){
          e.preventDefault();
          document.execCommand('formatBlock', false, 'p');
        }
      }
    });
  }
};

export default markdown;
