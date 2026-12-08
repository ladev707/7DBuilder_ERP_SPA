# 7DBuilder ERP

Bun-workspaces monorepo: one deployable app plus six packages.

## Layout

```
apps/
  web/                  # @7dbuilder/web — Vite + Vue shell (App.vue, router, Home/About)
packages/
  api/                  # @7dbuilder/api — backend auth session, GraphQL client, /login
  users/                # @7dbuilder/users — User model, service, store, list/form, /users
  customers/            # @7dbuilder/customers — Customer model, service, store, list/form, /customers
  workspaces/           # @7dbuilder/workspaces — Workspace CRUD over GraphQL, /workspaces
  canvas/               # @7dbuilder/canvas — headless canvas state (useCanvas) + SVG CanvasBoard
  editor/               # @7dbuilder/editor — document store (undo/redo) on canvas, toolbar/properties, /editor
```

Each resource package follows the same shape: `types.ts` → `service.ts` → `store.ts` (Pinia) →
`components/` → `views/` → `routes.ts`, all exposed through `src/index.ts`.
Packages export TypeScript source (`exports: ./src/index.ts`); the web app resolves
them through Vite aliases and the workspace link, so there is no per-package build step.
`editor` depends on `canvas`; `workspaces` depends on `api`. `users` and `customers`
still use in-memory services with async signatures ready to swap for GraphQL.

## Backend (GraphQL)

`workspaces` talks to [3dbuilder-backend](../3dbuilder-backend) through `@7dbuilder/api`:

- **Auth:** `POST /api/v1/auth/user/login` (REST, the backend has no GraphQL login).
  Tokens persist in `localStorage` (`7dbuilder.auth`), the access token is refreshed
  through `/auth/user/refresh` before it expires or after a 401, and sign out calls
  `/auth/user/logout`. Routes with `meta.requiresAuth` redirect to `/login`.
- **GraphQL:** `POST /api/v1/graphql` with `Authorization: Bearer <token>`. Errors become
  `ApiError` with the backend's `extensions.code` (`FORBIDDEN`, `NOT_FOUND`, …).
- **Dev proxy:** the backend sends no CORS headers, so Vite forwards `/api` to
  `VITE_API_PROXY_TARGET` (default `http://localhost:8080`). See `apps/web/.env.example`.

Start the backend (see its README: `docker compose up -d`, `make migrate-up`, `make boot`,
`go run ./cmd/api`), then sign in with the bootstrapped back-office account
(`admin@example.com` / `BOOTSTRAP_PASSWORD`). The admin role needs the `workspaces.*`
permissions, and `customers.read` to list owners in the workspace form.

To add another GraphQL resource, write its operations with `gql` and call
`graphqlClient.request<Data>(QUERY, variables)` from the package's `service.ts`.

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
