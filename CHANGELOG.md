# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] — 2026-06-07

Initial open-source release.

### Added
- Standalone, framework-agnostic distribution of TulihEditor, ported to **TypeScript**
  from the original implementation that lived inside a Laravel app.
- Full plugin architecture with **47 built-in plugins** (formatting, lists, tables,
  images, links, emoji, find & replace, source view, dark mode, autosave, and more).
- **Self-contained styling** — a framework-free `base.css` provides the button/form/grid
  primitives so the editor renders correctly without Bootstrap on the page.
- Built-in, configurable HTML sanitizer (allowed tags/attributes, URL scheme allow-lists,
  iframe domain allow-list, `on*` attribute stripping).
- Public TypeScript types for the API and the plugin contract (`Plugin`, `PluginContext`,
  `EditorOptions`, `EditorInstance`, …), shipped as `.d.ts` declarations.
- ESM and UMD bundles plus a single CSS file.
- `getWordCount()` / `getCharCount()` instance methods.
- jsdom-based end-to-end test suite and GitHub Actions CI (typecheck + build + test).

[0.1.0]: https://github.com/hr-nomura/tulih-editor/releases/tag/v0.1.0
