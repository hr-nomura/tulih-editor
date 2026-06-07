# Contributing to TulihEditor

Thanks for your interest in improving TulihEditor! This guide covers the basics.

## Getting started

```bash
git clone https://github.com/hr-nomura/tulih-editor.git
cd tulih-editor
npm install
npm run build      # produce dist/ (tests run against the build)
npm test
```

Useful scripts:

| Script | What it does |
|--------|--------------|
| `npm run dev` | Vite dev server (open `examples/index.html`) |
| `npm run typecheck` | `tsc --noEmit` — must pass with zero errors |
| `npm run build` | ESM + UMD bundles, CSS, and `.d.ts` declarations |
| `npm test` | jsdom end-to-end tests (run **after** `npm run build`) |

Before opening a pull request, make sure `npm run typecheck`, `npm run build`, and
`npm test` all pass. CI runs the same three steps.

## Writing a plugin

Each feature is a self-contained plugin in `src/plugins/`. A plugin implements the
`Plugin` interface from `src/types.ts`:

```ts
import type { Plugin, PluginContext } from '../types';

const example: Plugin = {
  name: 'example',
  order: 45,
  toolbarHTML: '<button type="button" class="btn btn-sm btn-light" data-cmd="example">Ex</button>',
  init(ctx: PluginContext): void {
    const btn = ctx.wrapper.querySelector('[data-cmd="example"]');
    btn?.addEventListener('click', () => { /* … */ });
  },
};

export default example;
```

To make it a default plugin, import and register it in `src/plugins/index.ts`.

### Conventions

- **Prefix all CSS classes and DOM ids with `te-`** to avoid collisions on the host page.
- Toolbar/popup markup uses utility classes (`btn`, `btn-sm`, `form-control`, …) that are
  styled by `src/styles/base.css`. If you introduce a new class that floating popups need,
  add it to `base.css` under the appropriate scoped selector list.
- Keep plugins dependency-free; rely only on `ctx` and the helpers in `src/core/helpers.ts`.
- Add or update a test in `test/` when you change observable behavior.

## Reporting bugs

Open an issue with a minimal reproduction (ideally based on `examples/index.html`),
the browser/version, and what you expected vs. what happened.

## License

By contributing, you agree that your contributions are licensed under the
[MIT License](LICENSE).
