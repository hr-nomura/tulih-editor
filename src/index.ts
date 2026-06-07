import './styles/index.css';

import PluginManager from './core/PluginManager';
import Editor from './core/Editor';
import registerDefaultPlugins from './plugins/index';
import type {
  EditorOptions,
  EditorInstance,
  BrowseImageHandler,
  TulihEditorStatic,
} from './types';

const pm = new PluginManager();
registerDefaultPlugins(pm);
pm.injectAllCSS();

// Auto-load the Tabler Icons webfont (used by toolbar buttons) unless it is
// already present on the page. Tabler Icons is MIT licensed
// (https://github.com/tabler/tabler-icons). Pinned to the v3 line to avoid
// unexpected breaking changes from a future major release.
(function loadTablerIcons(): void {
  if (typeof document === 'undefined') return;
  if (document.querySelector('link[href*="tabler-icons"]')) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3/dist/tabler-icons.min.css';
  document.head.appendChild(l);
})();

const TulihEditor: TulihEditorStatic = {
  pluginManager: pm,
  instances: [],
  onBrowseImage: null,
  onUploadImage: null,

  setBrowseImage(handler: BrowseImageHandler): void {
    this.onBrowseImage = handler;
  },

  attach(target: string | Element, options?: EditorOptions): EditorInstance | undefined {
    const el = (typeof target === 'string' ? document.querySelector(target) : target) as HTMLElement | null;
    if (!el) return;
    if (String(el.tagName).toUpperCase() !== 'TEXTAREA' && !(el.matches && el.matches('textarea[data-tulih-editor]'))) return;
    const sibling = el.nextElementSibling;
    if (sibling && sibling.querySelector && sibling.querySelector('.te-editor')) return;

    return new Editor(el, options, TulihEditor);
  },

  create(target: string | Element, options?: EditorOptions): EditorInstance | undefined {
    return this.attach(target, options);
  },
};

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const allTA = document.querySelectorAll('textarea[data-tulih-editor]');
    allTA.forEach((ta) => { TulihEditor.attach(ta); });
  });
}

// Expose the classes on the default object for advanced/UMD consumers without
// adding runtime *named* exports (those would turn the UMD global into
// `TulihEditor.default`, breaking the documented `<script>` usage).
(TulihEditor as TulihEditorStatic & { Editor: typeof Editor; PluginManager: typeof PluginManager }).Editor = Editor;
(TulihEditor as TulihEditorStatic & { Editor: typeof Editor; PluginManager: typeof PluginManager }).PluginManager = PluginManager;

export default TulihEditor;
export type {
  Plugin,
  PluginContext,
  EditorOptions,
  EditorInstance,
  Features,
  SanitizeOptions,
  ResolvedOptions,
  EditorUtils,
  UploadImageHandler,
  BrowseImageHandler,
  TulihEditorStatic,
  PluginManagerInstance,
  HTMLProvider,
  CSSProvider,
  TeHistory,
  TeEditorElement,
  TeWrapperElement,
} from './types';
