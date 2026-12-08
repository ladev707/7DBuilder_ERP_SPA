import { createRouter, createWebHistory } from 'vue-router'
import { usersRoutes } from '@7dbuilder/users'
import { customersRoutes } from '@7dbuilder/customers'
import { workspacesRoutes } from '@7dbuilder/workspaces'
import { editorRoutes } from '@7dbuilder/editor'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { title: 'Dashboard' },
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),
      meta: { title: 'About' },
    },
    {
      path: '/inventory',
      name: 'inventory',
      component: () => import('../views/ModuleView.vue'),
      meta: {
        title: 'Inventory',
        icon: 'inventory',
        description: 'Track stock levels, warehouses and low-stock alerts.',
      },
    },
    {
      path: '/orders',
      name: 'orders',
      component: () => import('../views/ModuleView.vue'),
      meta: {
        title: 'Orders',
        icon: 'orders',
        description: 'Review, fulfil and track customer orders.',
      },
    },
    {
      path: '/projects',
      name: 'projects',
      component: () => import('../views/ModuleView.vue'),
      meta: {
        title: 'Projects',
        icon: 'projects',
        description: 'Plan builds, assign work and monitor progress.',
      },
    },
    {
      path: '/finance',
      name: 'finance',
      component: () => import('../views/ModuleView.vue'),
      meta: {
        title: 'Finance',
        icon: 'finance',
        description: 'Invoices, payments and cash-flow at a glance.',
      },
    },
    {
      path: '/reports',
      name: 'reports',
      component: () => import('../views/ModuleView.vue'),
      meta: {
        title: 'Reports',
        icon: 'reports',
        description: 'Sales, inventory and performance reporting.',
      },
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('../views/ModuleView.vue'),
      meta: {
        title: 'Settings',
        icon: 'settings',
        description: 'Workspace, account and application preferences.',
      },
    },
    ...usersRoutes,
    ...customersRoutes,
    ...workspacesRoutes,
    ...editorRoutes,
  ],
})

export default router
