import type { Plugin, PluginContext } from '../types';

var URL_RE = /(?:https?:\/\/|www\.)[^\s<>"'()]+(?:\.[^\s<>"'()]+)*/gi;

const autoLinkify: Plugin = {
  name: 'autoLinkify',
  order: 1,
  init(ctx: PluginContext): void {
    if (ctx.features.autoLinkify === false) return;
    var editor = ctx.editor;

    editor.addEventListener('paste', function (e: ClipboardEvent) {
      var text = (e.clipboardData && e.clipboardData.getData('text/plain')) || '';
      if (!text) return;

      text = text.trim();

      if (URL_RE.test(text)) {
        URL_RE.lastIndex = 0;
        var url = text.match(URL_RE)![0];
        var fullUrl = url.indexOf('://') === -1 ? 'https://' + url : url;
        var isOk = ctx.utils.isSafeUrl ? ctx.utils.isSafeUrl(fullUrl, ctx.options.urlSchemes || ['http', 'https', 'mailto', 'tel']) : true;
        if (isOk) {
          e.preventDefault();
          e.stopImmediatePropagation();
          var html = '<p><a href="' + fullUrl.replace(/"/g, '&quot;') + '" target="_blank" rel="noopener noreferrer">' + url.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</a></p>';
          document.execCommand('insertHTML', false, html);
        }
      }
    }, true);
  }
};

export default autoLinkify;
