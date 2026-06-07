import type { Plugin, PluginContext } from '../types';

const pasteImage: Plugin = {
  name: 'pasteImage',
  order: 1,
  init(ctx: PluginContext): void {
    if(ctx.features.pasteImage === false) return;
    var editor = ctx.editor;

    function getImageFiles(e: ClipboardEvent): File[] {
      var files: File[] = [];
      var items = e.clipboardData && e.clipboardData.items;
      if(items){
        for(var i = 0; i < items.length; i++){
          if(items[i].kind === 'file'){
            var f = items[i].getAsFile();
            if(f && /^image\//i.test(f.type)) files.push(f);
          }
        }
      }
      var rawFiles = e.clipboardData && e.clipboardData.files;
      if(rawFiles){
        for(var j = 0; j < rawFiles.length; j++){
          if(/^image\//i.test(rawFiles[j].type)){
            var dup = false;
            for(var k = 0; k < files.length; k++){
              if(files[k] === rawFiles[j] || files[k].name === rawFiles[j].name && files[k].size === rawFiles[j].size && files[k].lastModified === rawFiles[j].lastModified){
                dup = true; break;
              }
            }
            if(!dup) files.push(rawFiles[j]);
          }
        }
      }
      return files;
    }

    editor.addEventListener('paste', function(e: ClipboardEvent){
      var imageFiles = getImageFiles(e);
      if(imageFiles.length === 0) return;

      e.preventDefault();
      e.stopImmediatePropagation();

      imageFiles.forEach(function(file){
        var handler = (ctx.TulihEditor && ctx.TulihEditor.onUploadImage) || function(f: File | Blob, cb: (url: string) => void){
          var r = new FileReader();
          r.onload = function(){ cb(r.result as string); };
          r.readAsDataURL(f);
        };
        handler(file, function(url: string){
          if(!url) return;
          var html = '<img src="' + url.replace(/"/g,'&quot;') + '" alt="' + ((file as File).name || '').replace(/"/g,'&quot;') + '" style="max-width:100%;" />';
          document.execCommand('insertHTML', false, html);
        });
      });
    }, true);
  }
};

export default pasteImage;
