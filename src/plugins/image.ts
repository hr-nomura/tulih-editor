import type { Plugin, PluginContext } from '../types';

const image: Plugin = {
  name: 'image',
  order: 51,
  toolbarHTML: '<button type="button" class="btn btn-sm btn-light" title="Image" data-cmd="insertImage"><i class="ti ti-photo"></i></button>',
  modalHTML: '' +
    '<div class="te-image-modal te-modal" aria-hidden="true">' +
    '  <div class="te-modal-backdrop" data-te-close></div>' +
    '  <div class="te-modal-dialog">' +
    '    <div class="te-modal-header">' +
    '      <h5 class="te-modal-title m-0">Insert Image</h5>' +
    '      <button type="button" class="btn-close" data-te-close aria-label="Close"></button>' +
    '    </div>' +
    '    <form class="te-image-form">' +
    '      <div class="te-modal-body">' +
    '        <div class="mb-3">' +
    '          <label class="form-label">Image URL</label>' +
    '          <input type="text" class="te-image-url form-control" placeholder="/path/to/image.jpg or https://..." required>' +
    '          <div class="mt-2"><button type="button" class="te-image-browse btn btn-sm btn-outline-secondary"><i class="ti ti-folder"></i> Browse...</button></div>' +
    '        </div>' +
    '        <div class="mb-3">' +
    '          <label class="form-label">Alt text (optional)</label>' +
    '          <input type="text" class="te-image-alt form-control" placeholder="Description">' +
    '        </div>' +
    '      </div>' +
    '      <div class="te-modal-footer">' +
    '        <button type="button" class="btn btn-outline-secondary" data-te-close>Cancel</button>' +
    '        <button type="submit" class="btn btn-primary">Insert</button>' +
    '      </div>' +
    '    </form>' +
    '  </div>' +
    '</div>',
  init(ctx: PluginContext): void {
    if(!ctx.features.image) return;
    var btn = ctx.wrapper.querySelector('[data-cmd="insertImage"]');
    if(btn){
      btn.addEventListener('click', function(){
        ctx.saveSel();
        var m = ctx.wrapper.querySelector('.te-image-modal');
        if(m) m.classList.add('is-open');
      });
    }
    var inputUrl = ctx.wrapper.querySelector('.te-image-url') as HTMLInputElement | null;

    var browseBtn = ctx.wrapper.querySelector('.te-image-browse');
    if(browseBtn){
      browseBtn.addEventListener('click', function(e: Event){
        e.preventDefault();
        if(ctx.TulihEditor && typeof ctx.TulihEditor.onBrowseImage === 'function'){
          ctx.TulihEditor.onBrowseImage({ container: ctx.wrapper, editor: ctx.editor }, function(url: string){
            if(url && inputUrl){ inputUrl.value = url; inputUrl.focus(); }
          });
          return;
        }
        var fi = document.createElement('input');
        fi.type = 'file';
        fi.accept = 'image/*';
        fi.style.display = 'none';
        document.body.appendChild(fi);
        fi.addEventListener('change', function(){
          var file = fi.files && fi.files[0];
          if(!file){ document.body.removeChild(fi); return; }
          var r = new FileReader();
          r.onload = function(){
            if(inputUrl){
              inputUrl.value = r.result as string;
              inputUrl.focus();
            }
            document.body.removeChild(fi);
          };
          r.readAsDataURL(file);
        });
        fi.click();
      });
    }
    var form = ctx.wrapper.querySelector('.te-image-form') as HTMLFormElement | null;
    if(form){
      form.addEventListener('submit', function(e: Event){
        e.preventDefault();
        var src = ((ctx.wrapper.querySelector('.te-image-url') as HTMLInputElement).value || '').trim();
        var alt = ((ctx.wrapper.querySelector('.te-image-alt') as HTMLInputElement).value || '').trim();
        if(!src) return;
        var ok = ctx.utils.isSafeUrl ? ctx.utils.isSafeUrl(src, (ctx.options as any).imageSchemes || ['http','https','data']) : true;
        if(!ok) return;
        ctx.restoreSel();
        ctx.editor.focus();
        var img = document.createElement('img');
        img.src = src;
        if(alt) img.alt = alt;
        var sel = window.getSelection();
        if(sel && sel.rangeCount > 0){
          var range = sel.getRangeAt(0);
          range.deleteContents();
          range.insertNode(img);
          range.setStartAfter(img);
          range.collapse(true);
          sel.removeAllRanges();
          sel.addRange(range);
        }
        form!.closest('.te-modal')!.classList.remove('is-open');
      });
    }
  }
};

export default image;
