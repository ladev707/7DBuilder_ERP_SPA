import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: ['apps/web', 'packages/users', 'packages/customers', 'packages/canvas', 'packages/editor'],
  },
})
