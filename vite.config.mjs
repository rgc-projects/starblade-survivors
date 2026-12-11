import { defineConfig } from 'vite';
import { rgcGameVitePlugin } from '@rgc/game-kit/vite';
import rgcConfig from './rgc.config.mjs';

/**
 * Injects `@rgc/game-kit` virtual SDK bootstrap into bundled HTML while keeping
 * vanilla `node server.js` & `node --test` zero-dependency execution 100% intact.
 */
function injectRgcBootstrap() {
  return {
    name: 'starblade-inject-rgc-sdk',
    transformIndexHtml() {
      return [
        {
          tag: 'script',
          attrs: { type: 'module' },
          children: `import { sdk } from 'virtual:rgc-sdk'; globalThis.__RGC_SDK__ = sdk; void sdk.init().then(() => sdk.platform.signalGameReady());`,
          injectTo: 'head',
        },
      ];
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [rgcGameVitePlugin(rgcConfig), injectRgcBootstrap()],
  build: {
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: true,
  },
});
