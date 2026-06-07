import type { Plugin, PluginContext } from '../types';

const imageProps: Plugin = {
  name: 'imageProps',
  order: 52,
  deps: ['image'],
  modalHTML: '' +
    '<div class="te-image-props-modal te-modal" aria-hidden="true">' +
    '  <div class="te-modal-backdrop" data-te-close></div>' +
    '  <div class="te-modal-dialog">' +
    '    <div class="te-modal-header">' +
    '      <h5 class="te-modal-title m-0">Image Properties</h5>' +
    '      <button type="button" class="btn-close" data-te-close aria-label="Close"></button>' +
    '    </div>' +
    '    <form class="te-image-props-form">' +
    '      <div class="te-modal-body">' +
    '        <div class="row g-2 mb-3">' +
    '          <div class="col">' +
    '            <label class="form-label">Width</label>' +
    '            <input type="number" min="0" class="te-image-props-width form-control" placeholder="e.g. 800">' +
    '          </div>' +
    '          <div class="col">' +
    '            <label class="form-label">Height</label>' +
    '            <input type="number" min="0" class="te-image-props-height form-control" placeholder="e.g. 600">' +
    '          </div>' +
    '        </div>' +
    '        <div class="mb-3">' +
    '          <label class="form-label">Alt</label>' +
    '          <input type="text" class="te-image-props-alt form-control" placeholder="Alternative text">' +
    '        </div>' +
    '        <div class="row g-2">' +
    '          <div class="col">' +
    '            <label class="form-label">Class</label>' +
    '            <input type="text" class="te-image-props-class form-control" placeholder="class-1 class-2">' +
    '          </div>' +
    '          <div class="col">' +
    '            <label class="form-label">ID</label>' +
    '            <input type="text" class="te-image-props-id form-control" placeholder="optional-id">' +
    '          </div>' +
    '        </div>' +
    '        <div class="mb-3 mt-3">' +
    '          <label class="form-label">Style (inline CSS)</label>' +
    '          <input type="text" class="te-image-props-style form-control" placeholder="max-width:100%; height:auto;">' +
    '        </div>' +
    '      </div>' +
    '      <div class="te-modal-footer">' +
    '        <button type="button" class="btn btn-outline-secondary" data-te-close>Cancel</button>' +
    '        <button type="submit" class="btn btn-primary">Apply</button>' +
    '      </div>' +
    '    </form>' +
    '  </div>' +
    '</div>',
  init(ctx: PluginContext): void {
    if(!ctx.features.image || !ctx.features.imageProps) return;
    var modal = ctx.wrapper.querySelector('.te-image-props-modal') as HTMLElement | null;
    var form = ctx.wrapper.querySelector('.te-image-props-form') as HTMLFormElement | null;
    var altInp = ctx.wrapper.querySelector('.te-image-props-alt') as HTMLInputElement | null;
    var wInp = ctx.wrapper.querySelector('.te-image-props-width') as HTMLInputElement | null;
    var hInp = ctx.wrapper.querySelector('.te-image-props-height') as HTMLInputElement | null;
    var clsInp = ctx.wrapper.querySelector('.te-image-props-class') as HTMLInputElement | null;
    var idInp = ctx.wrapper.querySelector('.te-image-props-id') as HTMLInputElement | null;
    var styleInp = ctx.wrapper.querySelector('.te-image-props-style') as HTMLInputElement | null;
    var currentImg: HTMLImageElement | null = null;

    ctx.editor.addEventListener('dblclick', function(e: MouseEvent){
      var img = e.target && ((e.target as Element).closest && (e.target as Element).closest('img')) as HTMLImageElement | null;
      if(img && ctx.wrapper.contains(img) && modal){
        currentImg = img;
        if(altInp) altInp.value = img.getAttribute('alt') || '';
        if(wInp) wInp.value = img.getAttribute('width') || '';
        if(hInp) hInp.value = img.getAttribute('height') || '';
        if(clsInp) clsInp.value = img.getAttribute('class') || '';
        if(idInp) idInp.value = img.getAttribute('id') || '';
        if(styleInp) styleInp.value = img.getAttribute('style') || '';
        modal.classList.add('is-open');
      }
    });

    if(form){
      form.addEventListener('submit', function(e: Event){
        e.preventDefault();
        if(!currentImg){
          if(modal) modal.classList.remove('is-open');
          return;
        }
        var alt = (altInp && altInp.value) || '';
        var w = (wInp && wInp.value) || '';
        var h = (hInp && hInp.value) || '';
        var cls = (clsInp && clsInp.value) || '';
        var idv = (idInp && idInp.value) || '';
        var style = (styleInp && styleInp.value) || '';
        if(style){
          var safeCss: string[] = [];
          style.split(';').forEach(function(decl){
            var idx = decl.indexOf(':');
            if(idx === -1) return;
            var prop = decl.slice(0, idx).trim().toLowerCase();
            var val = decl.slice(idx + 1).trim();
            var SAFE = ['color','background-color','font-family','font-size','font-style','font-weight','text-align','text-decoration','line-height','letter-spacing','word-spacing','margin','margin-top','margin-right','margin-bottom','margin-left','padding','padding-top','padding-right','padding-bottom','padding-left','border','border-collapse','border-color','border-style','border-width','border-radius','width','height','max-width','max-height','min-width','min-height','float','clear','vertical-align','direction','white-space'];
            if(SAFE.indexOf(prop) !== -1) safeCss.push(prop + ':' + val);
          });
          style = safeCss.join(';');
        }

        if(alt) currentImg.setAttribute('alt', alt); else currentImg.removeAttribute('alt');
        if(w) currentImg.setAttribute('width', w); else currentImg.removeAttribute('width');
        if(h) currentImg.setAttribute('height', h); else currentImg.removeAttribute('height');
        if(cls) currentImg.setAttribute('class', cls); else currentImg.removeAttribute('class');
        if(idv) currentImg.setAttribute('id', idv); else currentImg.removeAttribute('id');
        if(style) currentImg.setAttribute('style', style); else currentImg.removeAttribute('style');

        if(modal) modal.classList.remove('is-open');
        currentImg = null;
      });
    }
  }
};

export default imageProps;
