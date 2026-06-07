import type { Plugin, PluginContext } from '../types';
import * as H from '../core/helpers';

var EMBED_PROVIDERS: { match: RegExp; embed: (id: string) => string }[] = [
  {
    match: /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    embed: function(id){ return '<iframe src="https://www.youtube.com/embed/' + id + '" style="max-width:100%;border:0;aspect-ratio:16/9;" allowfullscreen></iframe>'; }
  },
  {
    match: /(?:https?:\/\/)?(?:www\.)?vimeo\.com\/(\d+)/,
    embed: function(id){ return '<iframe src="https://player.vimeo.com/video/' + id + '" style="max-width:100%;border:0;aspect-ratio:16/9;" allowfullscreen></iframe>'; }
  }
];

const mediaEmbed: Plugin = {
  name: 'mediaEmbed',
  order: 2,
  init(ctx: PluginContext): void {
    if(ctx.features.mediaEmbed === false) return;
    var editor = ctx.editor;

    editor.addEventListener('paste', function(e: ClipboardEvent){
      var text = (e.clipboardData && e.clipboardData.getData('text/plain')) || '';
      if(!text) return;
      text = text.trim();

      for(var i = 0; i < EMBED_PROVIDERS.length; i++){
        var m = text.match(EMBED_PROVIDERS[i].match);
        if(m && m[1]){
          e.preventDefault();
          e.stopImmediatePropagation();
          var html = EMBED_PROVIDERS[i].embed(m[1]);
          document.execCommand('insertHTML', false, html);
          setTimeout(function(){
            try { H.normalizeParagraphs(editor); H.ensureInitialParagraph(editor); } catch(_){ }
          }, 0);
          return;
        }
      }
    }, true);
  }
};

export default mediaEmbed;
