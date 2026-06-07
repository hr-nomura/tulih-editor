import { defineConfig } from 'vite';

// Library build: produces ESM + UMD bundles and a single CSS file.
// esbuild strips the TypeScript types (no type-check here); `tsc` emits the
// .d.ts declarations separately via `npm run build:types`.
export default defineConfig({
  build: {
    cssCodeSplit: false,
    emptyOutDir: false,
    sourcemap: true,
    lib: {
      entry: 'src/index.ts',
      name: 'TulihEditor',
      formats: ['umd', 'es'],
      fileName: (format) => (format === 'umd' ? 'tulih-editor.umd.js' : 'tulih-editor.es.js'),
    },
    rollupOptions: {
      output: {
        assetFileNames: (asset) =>
          asset.name && asset.name.endsWith('.css') ? 'tulih-editor.css' : '[name][extname]',
      },
    },
  },
});
