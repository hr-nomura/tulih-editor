// End-to-end smoke tests that run the built bundle against a jsdom DOM.
// Run with: npm test   (after npm run build)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
  url: 'http://localhost/',
  pretendToBeVisual: true,
});

// Expose the jsdom globals the bundle expects, before importing it.
global.window = dom.window;
global.document = dom.window.document;
global.NodeFilter = dom.window.NodeFilter;
global.Node = dom.window.Node;
global.URL = dom.window.URL;
global.FileReader = dom.window.FileReader;
// jsdom does not implement execCommand; stub it so editor operations are no-ops.
dom.window.document.execCommand = () => true;
dom.window.document.queryCommandState = () => false;
dom.window.document.queryCommandEnabled = () => false;

const { default: TulihEditor } = await import('../dist/tulih-editor.es.js');

test('registers the default plugin set', () => {
  const names = TulihEditor.pluginManager.getNames();
  assert.equal(names.length, 47);
  assert.ok(names.includes('inline'));
  assert.ok(names.includes('table'));
  assert.ok(names.includes('darkMode'));
});

test('attach() builds the editor and exposes the API', () => {
  const ta = document.createElement('textarea');
  ta.value = '<p>Hello <strong>world</strong></p>';
  document.body.appendChild(ta);

  const editor = TulihEditor.attach(ta);
  assert.ok(editor, 'attach returned an instance');
  assert.ok(editor.container, 'wrapper created');
  assert.ok(editor.editor, 'contenteditable body created');
  assert.equal(ta.style.display, 'none', 'original textarea hidden');

  // Content round-trips through the sanitizer.
  assert.match(editor.getContent(), /Hello/);
  assert.match(editor.getContent(), /<strong>world<\/strong>/);
  assert.equal(editor.getText().trim(), 'Hello world');
  assert.equal(editor.getWordCount(), 2);
  assert.ok(editor.getCharCount() >= 11);

  editor.setContent('<p>Replaced</p>');
  assert.match(editor.getContent(), /Replaced/);
});

test('sanitizer drops disallowed tags and on* attributes', () => {
  const ta = document.createElement('textarea');
  document.body.appendChild(ta);
  const editor = TulihEditor.attach(ta);

  editor.setContent('<p onclick="evil()">ok</p><script>bad()<\/script>');
  const html = editor.getContent();
  assert.doesNotMatch(html, /onclick/);
  assert.doesNotMatch(html, /<script/);
  assert.match(html, /ok/);
});

test('destroy() restores the textarea', () => {
  const ta = document.createElement('textarea');
  ta.value = '<p>start</p>';
  document.body.appendChild(ta);

  const editor = TulihEditor.attach(ta);
  const before = TulihEditor.instances.length;
  editor.destroy();

  assert.equal(editor.editor, null);
  assert.equal(ta.style.display, '', 'textarea shown again');
  assert.equal(TulihEditor.instances.length, before - 1);
});

test('custom toolbar omitting an enabled plugin does not crash', () => {
  // `indent` (and friends) stay enabled but are absent from this layout — their
  // init must no-op instead of throwing on a missing toolbar button.
  const ta = document.createElement('textarea');
  ta.value = '<p>hi</p>';
  document.body.appendChild(ta);

  let editor;
  assert.doesNotThrow(() => {
    editor = TulihEditor.attach(ta, {
      toolbar: [['block', 'inline'], ['link', 'image']],
    });
  });
  assert.ok(editor && editor.editor, 'editor still builds with a partial toolbar');
  assert.match(editor.getContent(), /hi/);
});

test('minimal mode disables the classic toolbar plugins by default', () => {
  const ta = document.createElement('textarea');
  document.body.appendChild(ta);
  const editor = TulihEditor.attach(ta, { minimal: true });
  assert.ok(editor.container.classList.contains('te-minimal'));
  assert.equal(editor.features.floatingToolbar, true);
  assert.equal(editor.features.block, false);
});
