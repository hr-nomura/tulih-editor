import type { Plugin, PluginContext } from '../types';

const linkTooltip: Plugin = {
  name: 'linkTooltip',
  order: 4,
  css: '' +
    '.te-link-tooltip {' +
    '  position: fixed; z-index: 9999;' +
    '  background: #333; color: #fff;' +
    '  padding: 4px 8px; border-radius: 4px;' +
    '  font-size: .75rem; line-height: 1.4;' +
    '  max-width: 300px; overflow: hidden;' +
    '  text-overflow: ellipsis; white-space: nowrap;' +
    '  pointer-events: none; opacity: 0;' +
    '  transition: opacity .15s;' +
    '}' +
    '.te-link-tooltip.show { opacity: 1; }',
  init(ctx: PluginContext): void {
    if(ctx.features.linkTooltip === false) return;
    var editor = ctx.editor;

    var tooltip = document.createElement('div');
    tooltip.className = 'te-link-tooltip';
    document.body.appendChild(tooltip);
    var hideTimer: ReturnType<typeof setTimeout> | null = null;

    editor.addEventListener('mouseover', function(e: MouseEvent){
      var a = (e.target as HTMLElement) && (e.target as HTMLElement).closest && (e.target as HTMLElement).closest('a') as HTMLAnchorElement | null;
      if(!a || !editor.contains(a)){ hide(); return; }
      clearTimeout(hideTimer!);
      var href = a.getAttribute('href') || '';
      tooltip.textContent = href;
      position(e);
      tooltip.classList.add('show');
    });

    editor.addEventListener('mousemove', function(e: MouseEvent){
      if(!tooltip.classList.contains('show')) return;
      position(e);
    });

    editor.addEventListener('mouseout', function(e: MouseEvent){
      var a = (e.target as HTMLElement) && (e.target as HTMLElement).closest && (e.target as HTMLElement).closest('a');
      if(!a) return;
      hideTimer = setTimeout(hide, 200);
    });

    function position(e: MouseEvent): void {
      var x = e.clientX + 12;
      var y = e.clientY + 12;
      if(x + 310 > window.innerWidth) x = window.innerWidth - 310;
      if(y + 30 > window.innerHeight) y = e.clientY - 30;
      tooltip.style.left = x + 'px';
      tooltip.style.top = y + 'px';
    }

    function hide(): void {
      tooltip.classList.remove('show');
    }
  }
};

export default linkTooltip;
