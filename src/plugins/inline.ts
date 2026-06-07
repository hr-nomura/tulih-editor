import type { Plugin, PluginContext } from '../types';

const inline: Plugin = {
  name: 'inline',
  order: 20,
  toolbarHTML: '' +
    '<button type="button" class="btn btn-sm btn-light" title="Bold" data-cmd="bold"><i class="ti ti-bold"></i></button>' +
    '<button type="button" class="btn btn-sm btn-light" title="Italic" data-cmd="italic"><i class="ti ti-italic"></i></button>' +
    '<button type="button" class="btn btn-sm btn-light" title="Underline" data-cmd="underline"><i class="ti ti-underline"></i></button>' +
    '<button type="button" class="btn btn-sm btn-light" title="Strikethrough" data-cmd="strikeThrough"><s>S</s></button>' +
    '<div class="te-divider"></div>' +
    '<button type="button" class="btn btn-sm btn-light" title="Quote" data-cmd="formatBlock" data-val="blockquote"><strong>"</strong></button>',
  init(ctx: PluginContext): void {
  }
};

export default inline;
