import type { RouteRecordRaw } from 'vue-router'

export const editorRoutes: RouteRecordRaw[] = [
  {
    path: '/editor',
    name: 'editor',
    component: () => import('./views/EditorView.vue'),
  },
]
