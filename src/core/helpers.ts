/**
 * Shared DOM utilities used by the editor core and plugins.
 */

const blockSelector = 'p,h1,h2,h3,blockquote,pre,ul,ol,li,table,hr,iframe,.te-embed';
const inlineTags = ['A', 'B', 'I', 'U', 'S', 'STRONG', 'EM', 'SPAN', 'SMALL', 'MARK', 'CODE', 'KBD', 'SUB', 'SUP'];

function qs(selector: string, root?: Document | Element | null): Element | null {
  return (root || document).querySelector(selector);
}

function qsa(selector: string, root?: Document | Element | null): Element[] {
  return Array.prototype.slice.call((root || document).querySelectorAll(selector));
}

function exec(command: string, value?: string): void {
  document.execCommand(command, false, value);
}

function getSelectionHtml(): string {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return '';
  const range = selection.getRangeAt(0).cloneRange();
  const div = document.createElement('div');
  div.appendChild(range.cloneContents());
  return div.innerHTML;
}

function hasBlockDescendant(el: Element): boolean {
  return !!el.querySelector(blockSelector);
}

function isInlineElement(el: Node): boolean {
  if (el.nodeType !== 1) return false;
  const tag = (el as Element).tagName;
  if (tag === 'IMG' || tag === 'BR' || tag === 'IFRAME') return true;
  return inlineTags.indexOf(tag) !== -1;
}

function wrapNodeInP(node: Node): HTMLParagraphElement {
  const p = document.createElement('p');
  node.parentNode!.insertBefore(p, node);
  p.appendChild(node);
  return p;
}

function wrapIframe(node: Element | null): HTMLDivElement | undefined {
  if (!node || node.tagName !== 'IFRAME') return;
  const wrapper = document.createElement('div');
  wrapper.className = 'te-embed';
  wrapper.setAttribute('contenteditable', 'false');
  node.setAttribute('contenteditable', 'false');
  node.setAttribute('draggable', 'false');
  node.setAttribute('tabindex', '-1');
  node.parentNode!.insertBefore(wrapper, node);
  wrapper.appendChild(node);
  return wrapper;
}

function normalizeParagraphs(root: Element | null): void {
  if (!root) return;
  let child = root.firstChild;
  while (child) {
    const next = child.nextSibling;
    if (child.nodeType === 3) {
      if ((child.textContent || '').trim() === '') {
        root.removeChild(child);
      } else {
        wrapNodeInP(child);
      }
    } else if (child.nodeType === 1) {
      const el = child as Element;
      const tag = el.tagName;
      if (tag === 'DIV') {
        if (el.classList.contains('te-embed') || el.querySelector('iframe,video,audio,.te-embed')) {
          // keep embed wrappers intact
        } else if (!hasBlockDescendant(el)) {
          const p = document.createElement('p');
          while (el.firstChild) {
            p.appendChild(el.firstChild);
          }
          root.replaceChild(p, el);
        }
      } else if (tag === 'IFRAME') {
        wrapIframe(el);
      } else if (isInlineElement(el)) {
        wrapNodeInP(el);
      }
    }
    child = next;
  }
}

function ensureInitialParagraph(root: Element | null): void {
  if (!root) return;
  if (root.querySelector(blockSelector)) return;
  if (!root.firstChild) {
    const p0 = document.createElement('p');
    p0.innerHTML = '<br>';
    root.appendChild(p0);
    return;
  }
  const p = document.createElement('p');
  while (root.firstChild) {
    p.appendChild(root.firstChild);
  }
  root.appendChild(p);
}

function isInsideEditor(editor: Element, node: Node | null): boolean {
  if (!node) return false;
  if (node === editor) return true;
  return editor.contains(node);
}

function getBlockElement(editor: Element): Element | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  let node: Node | null = sel.anchorNode;
  if (node && node.nodeType === 3) node = node.parentNode;
  if (!isInsideEditor(editor, node)) return null;
  if (node && (node as Element).closest) {
    return (node as Element).closest('p,h1,h2,h3,blockquote,pre,li,div');
  }
  return null;
}

function setBtnActive(toolbar: Element | null, selector: string, active: boolean): void {
  if (!toolbar) return;
  const btn = toolbar.querySelector(selector);
  if (!btn) return;
  if (active) btn.classList.add('active');
  else btn.classList.remove('active');
}

function updateToolbarState(
  editor: HTMLElement,
  blockSelect: HTMLSelectElement | null,
  alignSelect: HTMLSelectElement | null,
  toolbar: HTMLElement | null,
): void {
  const blockEl = getBlockElement(editor);
  if (blockSelect) {
    let tag = '';
    if (blockEl) {
      let t = blockEl.tagName.toLowerCase();
      if (t === 'div' || t === 'li') t = 'p';
      if (['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'pre'].indexOf(t) !== -1) {
        tag = t;
      }
    }
    blockSelect.value = tag || 'p';
  }
  if (alignSelect) {
    let align = '';
    if (blockEl) {
      try {
        const cs = window.getComputedStyle(blockEl);
        let ta = cs && cs.textAlign ? cs.textAlign.toLowerCase() : '';
        if (ta === 'start') ta = 'left';
        if (ta === 'left' || ta === 'center' || ta === 'right' || ta === 'justify') {
          align = ta;
        }
      } catch (_) { /* ignore */ }
    }
    alignSelect.value = align || '';
  }
  try {
    setBtnActive(toolbar, '[data-cmd="bold"]', document.queryCommandState('bold'));
    setBtnActive(toolbar, '[data-cmd="italic"]', document.queryCommandState('italic'));
    setBtnActive(toolbar, '[data-cmd="underline"]', document.queryCommandState('underline'));
    setBtnActive(toolbar, '[data-cmd="strikeThrough"]', document.queryCommandState('strikeThrough'));
  } catch (_) { /* ignore */ }
  let inOL = false;
  let inUL = false;
  if (blockEl && blockEl.closest) {
    inOL = !!blockEl.closest('ol');
    inUL = !!blockEl.closest('ul');
  }
  setBtnActive(toolbar, '[data-cmd="insertOrderedList"]', inOL);
  setBtnActive(toolbar, '[data-cmd="insertUnorderedList"]', inUL);
  const isQuote = blockEl && blockEl.tagName === 'BLOCKQUOTE';
  const isPre = blockEl && blockEl.tagName === 'PRE';
  setBtnActive(toolbar, '[data-cmd="formatBlock"][data-val="blockquote"]', !!isQuote);
  setBtnActive(toolbar, '[data-cmd="formatBlock"][data-val="pre"]', !!isPre);
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function removeNode(node: Node | null): void {
  if (node && node.parentNode) {
    node.parentNode.removeChild(node);
  }
}

export {
  qs, qsa, exec, getSelectionHtml,
  blockSelector, inlineTags, hasBlockDescendant, isInlineElement,
  wrapNodeInP, wrapIframe, normalizeParagraphs, ensureInitialParagraph,
  isInsideEditor, getBlockElement, setBtnActive, updateToolbarState,
  escapeHtml, removeNode,
};
