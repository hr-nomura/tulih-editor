import type { Plugin, PluginContext } from '../types';

const colors: Plugin = {
  name: 'colors',
  order: 30,
  css: '' +
    '.te-color-btn {' +
    '  position: relative; padding: .15rem .35rem !important;' +
    '  min-width: 28px; text-align: center;' +
    '}' +
    '.te-color-preview {' +
    '  display: block; font-size: 1rem; line-height: 1;' +
    '}' +
    '.te-color-preview::after {' +
    '  content: ""; display: block;' +
    '  height: 3px; border-radius: 1px;' +
    '  margin-top: 2px;' +
    '}' +
    '.te-fore-btn .te-color-preview::after {' +
    '  background: currentColor;' +
    '}' +
    '.te-back-btn .te-color-preview::after {' +
    '  background: var(--te-back-color, #ffff00);' +
    '}' +
    '.te-color-input {' +
    '  position: absolute; top: 0; left: 0;' +
    '  width: 100%; height: 100%;' +
    '  opacity: 0; cursor: pointer;' +
    '  border: none; padding: 0;' +
    '}',
  toolbarHTML: '' +
    '<button type="button" class="btn btn-sm btn-light te-color-btn te-fore-btn" title="Text color">' +
      '<span class="te-color-preview" style="color:#000000">A</span>' +
      '<input type="color" class="te-color-input te-fore-color" value="#000000">' +
    '</button>' +
    '<button type="button" class="btn btn-sm btn-light te-color-btn te-back-btn" title="Background color">' +
      '<span class="te-color-preview" style="--te-back-color:#ffff00;color:#000">A</span>' +
      '<input type="color" class="te-color-input te-back-color" value="#ffff00">' +
    '</button>',
  init(ctx: PluginContext): void {
    if(!ctx.features.colors) return;

    var foreInput = ctx.wrapper.querySelector('.te-fore-color') as HTMLInputElement | null;
    var foreBtn = ctx.wrapper.querySelector('.te-fore-btn') as HTMLElement | null;
    if(foreBtn && foreInput){
      foreInput.addEventListener('change', function(){
        var preview = foreBtn!.querySelector('.te-color-preview') as HTMLElement;
        preview.style.color = foreInput!.value;
        document.execCommand('foreColor', false, foreInput!.value);
        ctx.editor.focus();
      });
    }

    var backInput = ctx.wrapper.querySelector('.te-back-color') as HTMLInputElement | null;
    var backBtn = ctx.wrapper.querySelector('.te-back-btn') as HTMLElement | null;
    if(backBtn && backInput){
      backInput.addEventListener('change', function(){
        var preview = backBtn!.querySelector('.te-color-preview') as HTMLElement;
        preview.style.setProperty('--te-back-color', backInput!.value);
        try{ document.execCommand('hiliteColor', false, backInput!.value); }
        catch(_){ document.execCommand('backColor', false, backInput!.value); }
        ctx.editor.focus();
      });
    }
  }
};

export default colors;
