import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { vercelApiDevPlugin } from './scripts/devApiPlugin.mjs';

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), vercelApiDevPlugin()],
  build: {
    outDir: 'dist',
    rollupOptions: isSsrBuild
      ? {}
      : {
          output: {
            manualChunks: {
              vendor: ['react', 'react-dom', 'react-router-dom'],
              icons: ['lucide-react'],
            },
          },
        },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.js'],
    include: ['tests/unit/**/*.test.{js,jsx}', 'tests/integration/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary'],
      include: ['api/_lib/**/*.js', 'src/utils/**/*.js', 'src/context/**/*.jsx'],
      exclude: ['api/_lib/db.js', 'api/_lib/seedData.js'],
    },
  },
}));
