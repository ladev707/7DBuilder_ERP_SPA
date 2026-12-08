/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** API root used by the browser. Defaults to `/api/v1` (same origin / dev proxy). */
  readonly VITE_API_BASE_URL?: string
  /** Backend origin the dev/preview proxy forwards `/api` to. Defaults to `http://localhost:8080`. */
  readonly VITE_API_PROXY_TARGET?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
