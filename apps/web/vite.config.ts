import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  // The backend sends no CORS headers, so the dev/preview server forwards /api to it.
  const apiProxy = {
    '/api': {
      target: env.VITE_API_PROXY_TARGET || 'http://localhost:8080',
      changeOrigin: true,
    },
  }

  return {
    plugins: [vue(), vueDevTools(), tailwindcss()],
    server: { proxy: apiProxy },
    preview: { proxy: apiProxy },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '@7dbuilder/api': fileURLToPath(
          new URL('../../packages/api/src/index.ts', import.meta.url),
        ),
        '@7dbuilder/users': fileURLToPath(
          new URL('../../packages/users/src/index.ts', import.meta.url),
        ),
        '@7dbuilder/customers': fileURLToPath(
          new URL('../../packages/customers/src/index.ts', import.meta.url),
        ),
        '@7dbuilder/workspaces': fileURLToPath(
          new URL('../../packages/workspaces/src/index.ts', import.meta.url),
        ),
        '@7dbuilder/canvas': fileURLToPath(
          new URL('../../packages/canvas/src/index.ts', import.meta.url),
        ),
        '@7dbuilder/editor': fileURLToPath(
          new URL('../../packages/editor/src/index.ts', import.meta.url),
        ),
      },
    },
  }
})
