import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'src/popup/popup.ts'),
        content: resolve(__dirname, 'src/content/content.ts'),
        'service-worker': resolve(
          __dirname,
          'src/background/service-worker.ts'
        ),
        sidepanel: resolve(__dirname, 'src/sidepanel/sidepanel.ts'),
      },
      output: {
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'service-worker') {
            return 'background/[name].js';
          }
          if (chunkInfo.name === 'content') {
            return 'content/[name].js';
          }
          if (chunkInfo.name === 'popup') {
            return 'popup/[name].js';
          }
          if (chunkInfo.name === 'sidepanel') {
            return 'sidepanel/[name].js';
          }
          return '[name].js';
        },
        chunkFileNames: '[name].js',
        assetFileNames: '[name].[ext]',
      },
    },
    target: 'es2020',
    minify: false,
    sourcemap: false,
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
});
