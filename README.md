# 7DBuilder ERP

Bun-workspaces monorepo: one deployable app plus five resource packages.

## Layout

```
apps/
  web/                  # @7dbuilder/web — Vite + Vue shell (App.vue, router, Home/About)
packages/
  users/                # @7dbuilder/users — User model, service, store, list/form, /users
  customers/            # @7dbuilder/customers — Customer model, service, store, list/form, /customers
  workspaces/           # @7dbuilder/workspaces — Workspace model, service, store, list/form, /workspaces
  canvas/               # @7dbuilder/canvas — headless canvas state (useCanvas) + SVG CanvasBoard
  editor/               # @7dbuilder/editor — document store (undo/redo) on canvas, toolbar/properties, /editor
```

Each resource package follows the same shape: `types.ts` → `service.ts` (in-memory
repository, async signatures ready to swap for HTTP) → `store.ts` (Pinia) →
`components/` → `views/` → `routes.ts`, all exposed through `src/index.ts`.
Packages export TypeScript source (`exports: ./src/index.ts`); the web app resolves
them through Vite aliases and the workspace link, so there is no per-package build step.
`editor` depends on `canvas`; `users`, `customers`, and `workspaces` are independent.

## Commands (from repo root)

```sh
bun install
bun run dev          # apps/web dev server
bun run build        # type-check + production build of apps/web
bun run type-check   # vue-tsc --build across app and packages
bun run test:unit    # vitest projects: web + all packages
bun run test:e2e     # playwright (apps/web)
bun run lint
```
