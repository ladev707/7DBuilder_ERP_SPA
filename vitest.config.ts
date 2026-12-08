import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: [
      'apps/web',
      'packages/api',
      'packages/users',
      'packages/customers',
      'packages/workspaces',
      'packages/canvas',
      'packages/editor',
    ],
  },
})
