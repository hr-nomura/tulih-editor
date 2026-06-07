import type { Plugin, PluginContext } from '../types';
import * as H from '../core/helpers';

const iframe: Plugin = {
  name: 'iframe',
  order: 53,
  toolbarHTML: '<button type="button" class="btn btn-sm btn-light" title="Iframe" data-cmd="insertIframe"><i class="ti ti-video"></i></button>',
  modalHTML: '' +
    '<div class="te-iframe-modal te-modal" aria-hidden="true">' +
    '  <div class="te-modal-backdrop" data-te-close></div>' +
    '  <div class="te-modal-dialog">' +
    '    <div class="te-modal-header">' +
    '      <h5 class="te-modal-title m-0">Insert Iframe</h5>' +
    '      <button type="button" class="btn-close" data-te-close aria-label="Close"></button>' +
    '    </div>' +
    '    <form class="te-iframe-form">' +
    '      <div class="te-modal-body">' +
    '        <div class="mb-3">' +
    '          <label class="form-label">Src URL</label>' +
    '          <input type="url" class="te-iframe-src form-control" placeholder="https://..." required>' +
    '        </div>' +
    '        <div class="row g-2 mb-3">' +
    '          <div class="col">' +
    '            <label class="form-label">Width (px)</label>' +
    '            <input type="number" min="0" class="te-iframe-width form-control" placeholder="640">' +
    '          </div>' +
    '          <div class="col">' +
    '            <label class="form-label">Height (px)</label>' +
    '            <input type="number" min="0" class="te-iframe-height form-control" placeholder="360">' +
    '          </div>' +
    '        </div>' +
    '        <div class="mb-3">' +
    '          <label class="form-label">Allow (optional)</label>' +
    '          <input type="text" class="te-iframe-allow form-control" placeholder="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share">' +
    '        </div>' +
    '        <div class="form-check mb-2">' +
    '          <input class="te-iframe-allowfullscreen form-check-input" type="checkbox" checked>' +
    '          <label class="form-check-label">Allow Fullscreen</label>' +
    '        </div>' +
    '        <div class="mb-2">' +
    '          <label class="form-label">Title (accessibility, optional)</label>' +
    '          <input type="text" class="te-iframe-title form-control" placeholder="Embedded content description">' +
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
    if(!ctx.features.iframe) return;
    var btn = ctx.wrapper.querySelector('[data-cmd="insertIframe"]') as HTMLButtonElement | null;
    if(btn){
      btn.addEventListener('click', function(){
        ctx.saveSel();
        var m = ctx.wrapper.querySelector('.te-iframe-modal') as HTMLElement | null;
        if(m) m.classList.add('is-open');
      });
    }
    var form = ctx.wrapper.querySelector('.te-iframe-form') as HTMLFormElement | null;
    if(form){
      form.addEventListener('submit', function(e: Event){
        e.preventDefault();
        ctx.restoreSel();
        var src = ((ctx.wrapper.querySelector('.te-iframe-src') as HTMLInputElement).value || '').trim();
        var w = ((ctx.wrapper.querySelector('.te-iframe-width') as HTMLInputElement).value || '').trim();
        var h = ((ctx.wrapper.querySelector('.te-iframe-height') as HTMLInputElement).value || '').trim();
        if(!src) return;
        var allowOk = ctx.utils.isAllowedIframeUrl ? ctx.utils.isAllowedIframeUrl(src) : true;
        if(!allowOk) return;
        var attrs = ' src="' + src.replace(/"/g,'&quot;') + '"';
        if(w) attrs += ' width="' + w.replace(/"/g,'&quot;') + '"';
        if(h) attrs += ' height="' + h.replace(/"/g,'&quot;') + '"';
        var sandbox = (ctx.options && ctx.options.iframeSandbox) || '';
        var allow = (ctx.options && ctx.options.iframeAllow) || '';
        if(sandbox) attrs += ' sandbox="' + sandbox.replace(/"/g,'&quot;') + '"';
        if(allow) attrs += ' allow="' + allow.replace(/"/g,'&quot;') + '"';
        var html = '<iframe' + attrs + ' style="max-width:100%;border:0;"></iframe>';
        document.execCommand('insertHTML', false, html);
        (form!.closest('.te-modal') as HTMLElement).classList.remove('is-open');
      });
    }
  }
};

export default iframe;
