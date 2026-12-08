import type { RouteRecordRaw } from 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    /** Redirects to the login page when there is no back-office session. */
    requiresAuth?: boolean
    /** `blank` renders the route without the app shell. */
    layout?: 'blank'
  }
}

export const authRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('./views/LoginView.vue'),
    meta: { title: 'Sign in', layout: 'blank' },
  },
]
