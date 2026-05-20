import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// Library-mode build: produces ESM + UMD bundles that can be imported
// by any React application or loaded as a standalone script tag.
export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.js'),
      name: 'ChatWidget',             // Global name for UMD/IIFE builds
      fileName: 'chat-widget',         // Outputs chat-widget.js + chat-widget.umd.cjs
    },
    rollupOptions: {
      // Peer dependencies — do NOT bundle React; the host app provides it.
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      output: {
        exports: 'named',  // Suppresses the mixed named+default export warning
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react/jsx-runtime': 'jsxRuntime',
        },
      },
    },
  },
});
