# TulihEditor

A lightweight, **zero-runtime-dependency** WYSIWYG rich text editor for the browser,
built on `contenteditable` and `document.execCommand()`. Written in **TypeScript**, it
ships a modular plugin system with **47 built-in plugins** and ships its own CSS — no
Bootstrap or CSS framework required on your page.

- 🧩 **Plugin architecture** — every feature is a self-contained plugin
- 🪶 **Tiny & dependency-free** — ~36 KB gzipped, no runtime dependencies
- 🎨 **Self-contained styling** — works without Bootstrap; icons via Tabler Icons (auto-loaded)
- 🔒 **Built-in HTML sanitizer** — configurable allowed tags/attributes, URL scheme allow-lists, iframe domain allow-list
- 📦 **ESM + UMD builds** — `import` it or drop a `<script>` tag
- ⌨️ **TypeScript-first** — full type definitions for the API and the plugin contract

> Ported to a standalone package from the original implementation that lived inside a
> Laravel app. The runtime behavior is identical; this repo is the framework-agnostic,
> open-source distribution.

## Installation

```bash
npm install tulih-editor
```

```js
import TulihEditor from 'tulih-editor';
import 'tulih-editor/style.css';
```

Or via a `<script>` tag (UMD global `TulihEditor`):

```html
<link rel="stylesheet" href="https://unpkg.com/tulih-editor/dist/tulih-editor.css">
<script src="https://unpkg.com/tulih-editor/dist/tulih-editor.umd.js"></script>
```

The toolbar icons use [Tabler Icons](https://tabler.io/icons); the webfont (pinned to the
`v3` line) is loaded automatically from jsDelivr on first use, only if a `tabler-icons`
stylesheet is not already present on the page. To self-host instead, add your own
`tabler-icons` stylesheet to the page before TulihEditor loads — the auto-loader will
detect it and skip the CDN request.

## Basic usage

```html
<textarea data-tulih-editor>Initial content here</textarea>
```

The editor auto-attaches to every `<textarea data-tulih-editor>` on `DOMContentLoaded`.

### Manual initialization

```ts
const editor = TulihEditor.attach('#my-textarea', {
  height: 500,
  features: {
    table: false,
    source: false,
  },
});

editor.getContent();    // get HTML
editor.setContent('<p>New content</p>');
editor.getText();       // get plain text
editor.getWordCount();  // number of words
editor.getCharCount();  // number of characters
editor.setReadOnly(true);
editor.isReadOnly();
editor.destroy();       // remove editor, restore the textarea
```

## Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `features` | `object` | all `true` | Enable/disable individual features (plugins) |
| `minimal` | `boolean` | `false` | Hide the classic toolbar; floating toolbar only |
| `toolbar` | `string[][]` | auto | Custom toolbar layout (groups of plugin names) |
| `height` | `number \| string` | `300px` | Editor body height (a number = pixels) |
| `sanitize` | `object` | — | Custom HTML sanitization rules |
| `allowedUrlSchemes` | `string[]` | `http, https, mailto, tel` | Allowed URL schemes for links |
| `allowedImageSchemes` | `string[]` | `http, https, data` | Allowed URL schemes for images |
| `iframeAllowlist` | `string[]` | youtube.com, vimeo.com, … | Allowed iframe domains |
| `iframeSandbox` | `string` | `allow-scripts allow-same-origin allow-presentation` | `sandbox` attr for embeds |
| `iframeAllow` | `string` | `accelerometer; autoplay; …` | `allow` attr for embeds |
| `readOnly` | `boolean` | `false` | Start in read-only mode |

### Custom toolbar layout

```ts
TulihEditor.attach('textarea', {
  toolbar: [
    ['inline', 'inlineCode', 'subSuper', 'removeFormat'],
    ['block', 'align', 'colors', 'tableBg'],
    ['link', 'image', 'iframe', 'table', 'hr', 'emoji'],
    ['pastePlain', 'findReplace', 'indent', 'direction', 'unlink'],
    ['source', 'history', 'fullscreen', 'readOnly'],
  ],
});
```

Each inner array is one toolbar group (separated by a divider). Plugin names not listed
are hidden.

### Image upload handler

```ts
TulihEditor.onUploadImage = (file, callback) => {
  const formData = new FormData();
  formData.append('image', file);
  fetch('/upload', { method: 'POST', body: formData })
    .then((r) => r.json())
    .then((data) => callback(data.url));
};
```

Used for both **drag & drop** and **paste image** from the clipboard. If no handler is set,
images are inlined as `data:` URLs.

### Image browse handler

```ts
TulihEditor.setBrowseImage((context, callback) => {
  FileManager.open((url) => callback(url));
});
```

## Feature toggles

Each plugin can be disabled via `features`. In **normal mode** all features are enabled by
default. Set `minimal: true` to hide the classic toolbar — in minimal mode only the
floating toolbar is active and other features are off by default:

```ts
TulihEditor.attach('textarea', { minimal: true });
// opt specific features back in:
TulihEditor.attach('textarea', { minimal: true, features: { statusBar: true } });
```

```ts
TulihEditor.attach('textarea', {
  features: {
    block: false,    // hide heading/block select
    link: false,     // hide link button
    emoji: false,    // hide emoji picker
    darkMode: false, // hide dark-mode toggle
  },
});
```

## All plugins

| Plugin | Order | Toolbar | Description |
|--------|-------|---------|-------------|
| `autoLinkify` | 1 | — | Auto-convert typed/pasted URLs into clickable links |
| `mediaEmbed` | 2 | — | Auto-convert YouTube/Vimeo URL to embed |
| `dragDrop` | 3 | — | Drag & drop image files into the editor |
| `linkTooltip` | 4 | — | Hover tooltip showing link URL |
| `keyboardShortcuts` | 5 | — | Customizable Ctrl+B/I/U/Z/Y/S/K shortcuts |
| `markdown` | 5 | — | Markdown shortcuts (`# `, `- `, `> `, `1. `) |
| `emojiAutocomplete` | 6 | — | Type `:` then letters for emoji suggestions |
| `shortcutCustomizer` | 6 | Button | Modal UI to customize keyboard shortcuts |
| `block` | 10 | Select | Block format: Paragraph, H1–H6, Quote, Code |
| `inline` | 20 | Buttons | Bold, Italic, Underline, Strikethrough, quote |
| `pre` | 21 | Button | Insert preformatted text |
| `inlineCode` | 22 | Button | Wrap selection in `<code>` |
| `codeBlock` | 23 | Button | Insert code block (16 languages) |
| `pastePlain` | 24 | Button | Toggle paste-as-plain-text |
| `indent` | 25 | Buttons | Indent / Outdent |
| `list` | 25 | Selects | Ordered/unordered list styles |
| `subSuper` | 26 | Buttons | Subscript / Superscript |
| `lineHeight` | 26 | Select | Line height 1–3 |
| `fontSize` | 27 | Select | Font size 8px–72px |
| `fontFamily` | 28 | Select | Font family (11 fonts) |
| `specialChars` | 29 | Button | Special characters popup (~280 symbols) |
| `colors` | 30 | Color inputs | Text color / Background color |
| `findReplace` | 31 | Button | Find & replace popup |
| `caseTransform` | 31 | Button | UPPER / lower / Title / Sentence case |
| `align` | 40 | Buttons | Left, Center, Right, Justify |
| `link` | 50 | Button + Modal | Link insertion; inline edit on click |
| `image` | 51 | Button + Modal | Image insertion with URL or browse |
| `imageProps` | 52 | Modal (dblclick) | Image properties: size, alt, class, CSS |
| `iframe` | 53 | Button + Modal | Iframe embed with sandbox/allow |
| `table` | 54 | Button + Grid | Table insertion (10×10 grid) + properties |
| `hr` | 55 | Button | Horizontal rule with style popup |
| `tableTools` | 55 | Floating bar | Rows/cols, merge, header, caption, cell bg, valign |
| `tableBg` | 56 | Color input | Table cell background color |
| `imageTools` | 56 | Floating bar | Resize handles, border, rounded corners |
| `unlink` | 58 | Button | Remove link from selection |
| `floatingToolbar` | 58 | — | Mini toolbar near a text selection |
| `darkMode` | 59 | Button | Toggle dark mode |
| `emoji` | 60 | Button + Popup | Emoji picker grid with search |
| `direction` | 61 | Buttons | LTR / RTL text direction |
| `source` | 65 | Button | Toggle source (HTML) mode |
| `history` | 70 | Buttons | Undo / Redo |
| `readOnly` | 75 | Button | Toggle read-only mode |
| `fullscreen` | 75 | Button | Toggle fullscreen |
| `shortcutsHelp` | 90 | Button | Keyboard shortcuts reference |
| `statusBar` | 100 | Status bar | Live tag indicator, word/char count, autosave badge |
| `autosave` | 210 | — | Auto-save to localStorage with Saved/Unsaved badge |
| `toolbarCollapse` | 1000 | Button | Collapse/expand the toolbar |

## Keyboard shortcuts

| Shortcut | Action |
|----------|--------|
| Ctrl+B | Bold |
| Ctrl+I | Italic |
| Ctrl+U | Underline |
| Ctrl+S | Strikethrough |
| Ctrl+Z | Undo |
| Ctrl+Shift+Z / Ctrl+Y | Redo |
| Ctrl+K | Open link dialog |

Shortcuts can be rebound via the **shortcut customizer** button, or programmatically:

```js
localStorage.setItem('te-shortcut-bold', JSON.stringify({ key: 'b', ctrl: true, shift: false }));
```

Each key follows the format `te-shortcut-{action}`.

## Plugin system

Every feature is a plugin implementing the `Plugin` interface:

```ts
import type { Plugin, PluginContext } from 'tulih-editor';

const myPlugin: Plugin = {
  name: 'myPlugin',          // unique name (also the feature flag key)
  order: 45,                 // toolbar position (divider per 10-range)
  deps: ['link'],            // optional dependencies
  toolbarHTML: '<button type="button" class="btn btn-sm btn-light" data-cmd="myCmd">My</button>',
  modalHTML: '<div class="te-modal">…</div>',   // optional
  css: '.te-my { color: red; }',                // optional, injected once
  init(ctx: PluginContext) {
    const btn = ctx.wrapper.querySelector('[data-cmd="myCmd"]');
    btn?.addEventListener('click', () => { /* … */ });
  },
  destroy(ctx: PluginContext) { /* cleanup */ },
};

export default myPlugin;
```

### The plugin context (`ctx`)

| Property | Description |
|----------|-------------|
| `wrapper` | Wrapper element |
| `editor` | Contenteditable body (`.te-editor`) |
| `toolbar` | Toolbar element |
| `textarea` | Original textarea |
| `features` | Resolved feature flags |
| `options` | Resolved options |
| `utils` | `sanitizeHTML`, `isSafeUrl`, `isAllowedIframeUrl` |
| `TulihEditor` | The global TulihEditor object |
| `saveSel()` / `restoreSel()` | Save / restore the selection range |
| `updateActiveStates()` | Refresh toolbar active states |

### Registering a custom plugin

```ts
import TulihEditor from 'tulih-editor';
import myPlugin from './myPlugin';

TulihEditor.pluginManager.register('myPlugin', myPlugin);

TulihEditor.attach('textarea', { features: { myPlugin: true } });
```

## Project structure

```
tulih-editor/
├── src/
│   ├── index.ts              # entry point + public API
│   ├── types.ts              # public TypeScript types
│   ├── styles/
│   │   ├── base.css          # framework-free primitives (buttons/forms/grid)
│   │   ├── editor.css        # editor theme + layout
│   │   └── index.css         # stylesheet entry (imported by index.ts)
│   ├── core/
│   │   ├── Editor.ts         # editor instance (class)
│   │   ├── PluginManager.ts  # plugin registry & lifecycle
│   │   └── helpers.ts        # shared DOM utilities
│   └── plugins/
│       ├── index.ts          # registers the 47 default plugins
│       └── *.ts              # one file per plugin
├── test/                     # jsdom end-to-end tests
└── dist/                     # build output (gitignored)
```

## Development

```bash
npm install
npm run dev        # Vite dev server (see examples/)
npm run typecheck  # tsc --noEmit
npm run build      # ESM + UMD bundles, CSS, and .d.ts declarations
npm test           # jsdom end-to-end tests (run after build)
```

Build output (`dist/`):

```
tulih-editor.es.js     # ESM bundle
tulih-editor.umd.js    # UMD bundle (global: TulihEditor)
tulih-editor.css       # stylesheet (base + theme)
types/                 # .d.ts declarations
```

## Browser support

Modern evergreen browsers (Chrome, Firefox, Safari, Edge).

## Credits

- Toolbar icons: [Tabler Icons](https://tabler.io/icons) by Paweł Kuna — licensed under
  [MIT](https://github.com/tabler/tabler-icons/blob/main/LICENSE). The webfont is referenced
  from a CDN at runtime and is **not** bundled or redistributed by this package. If you
  choose to self-host/bundle the Tabler webfont, include its MIT license notice alongside it.

## Contributing

Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © Hendra Randy Nomura
