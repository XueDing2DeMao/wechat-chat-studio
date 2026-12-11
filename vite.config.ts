import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createShareParserMiddleware } from './src/server/shareLinkParser';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'wechat-share-link-parser',
      configureServer(server) {
        server.middlewares.use(createShareParserMiddleware());
      },
      configurePreviewServer(server) {
        server.middlewares.use(createShareParserMiddleware());
      },
    },
  ],
  server: {
    port: 5173,
    host: '127.0.0.1',
  },
});
