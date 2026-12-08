import type { RouteRecordRaw } from 'vue-router'

export const workspacesRoutes: RouteRecordRaw[] = [
  {
    path: '/workspaces',
    name: 'workspaces',
    component: () => import('./views/WorkspacesView.vue'),
    meta: { title: 'Workspaces', requiresAuth: true },
  },
]
