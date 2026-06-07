import type { Plugin, PluginContext } from '../types';

const dragDrop: Plugin = {
  name: 'dragDrop',
  order: 3,
  css: '' +
    '.te-editor.te-dragover {' +
    '  outline: 3px dashed rgba(13,110,253,.5);' +
    '  outline-offset: -6px;' +
    '  background: rgba(13,110,253,.03);' +
    '}',
  init(ctx: PluginContext): void {
    if(ctx.features.dragDrop === false) return;
    var editor = ctx.editor;

    function isImageFile(file: File): boolean {
      return file && /^image\/(png|jpe?g|gif|webp|svg\+xml|bmp)$/i.test(file.type);
    }

    function readFile(file: File | Blob, cb: (url: string) => void): void {
      var reader = new FileReader();
      reader.onload = function(){ cb(reader.result as string); };
      reader.readAsDataURL(file);
    }

    editor.addEventListener('dragenter', function(e: DragEvent){
      e.preventDefault();
      e.stopPropagation();
      editor.classList.add('te-dragover');
    });

    editor.addEventListener('dragover', function(e: DragEvent){
      e.preventDefault();
      e.stopPropagation();
    });

    editor.addEventListener('dragleave', function(e: DragEvent){
      e.preventDefault();
      e.stopPropagation();
      if(!editor.contains(e.relatedTarget as Node)){
        editor.classList.remove('te-dragover');
      }
    });

    editor.addEventListener('drop', function(e: DragEvent){
      e.preventDefault();
      e.stopPropagation();
      editor.classList.remove('te-dragover');

      var files = e.dataTransfer && e.dataTransfer.files;
      if(!files || files.length === 0) return;

      for(var i = 0; i < files.length; i++){
        var file = files[i];
        if(!isImageFile(file)) continue;

        var handler = (ctx.TulihEditor && ctx.TulihEditor.onUploadImage) || readFile;
        handler(file, function(url: string){
          if(!url) return;
          var html = '<img src="' + url.replace(/"/g,'&quot;') + '" alt="' + (file.name || '').replace(/"/g,'&quot;') + '" style="max-width:100%;" />';
          document.execCommand('insertHTML', false, html);
        });
      }
    });
  }
};

export default dragDrop;
