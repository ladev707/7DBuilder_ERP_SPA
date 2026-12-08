<script setup lang="ts">
import type { Component } from 'vue'
import { computed, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import {
  Bell,
  Building,
  ChartColumn,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleQuestionMark,
  Info,
  Layers,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  PenTool,
  Plus,
  Briefcase,
  Search,
  Settings,
  ShoppingCart,
  Users,
  Wallet,
} from '@lucide/vue'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { authSession } from '@7dbuilder/api'

interface NavItem {
  to: string
  label: string
  icon: Component
  badge?: string
}

interface NavGroup {
  label: string
  items: NavItem[]
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ to: '/', label: 'Dashboard', icon: LayoutGrid }],
  },
  {
    label: 'Resources',
    items: [
      { to: '/customers', label: 'Customers', icon: Building },
      { to: '/users', label: 'Users', icon: Users },
      { to: '/workspaces', label: 'Workspaces', icon: Layers },
      { to: '/inventory', label: 'Inventory', icon: Package, badge: '12' },
      { to: '/orders', label: 'Orders', icon: ShoppingCart, badge: '8' },
      { to: '/projects', label: 'Projects', icon: Briefcase },
    ],
  },
  {
    label: 'Workspace',
    items: [
      { to: '/editor', label: 'Editor', icon: PenTool },
      { to: '/finance', label: 'Finance', icon: Wallet },
      { to: '/reports', label: 'Reports', icon: ChartColumn },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/settings', label: 'Settings', icon: Settings },
      { to: '/about', label: 'About', icon: Info },
    ],
  },
]

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items)

const route = useRoute()
const router = useRouter()

const sidebarOpen = ref(false)
const collapsed = ref(false)
const searchQuery = ref('')

const principal = authSession.principal
const displayName = computed(() => principal.value?.username ?? 'Guest')
const displayEmail = computed(() => principal.value?.email ?? 'Not signed in')
const displayRole = computed(() => principal.value?.roles[0] ?? 'Signed out')
const initials = computed(() => displayName.value.slice(0, 2).toUpperCase())

async function signOut(): Promise<void> {
  await authSession.logout()
  await router.push({ name: 'login' })
}

const pageTitle = computed(() => {
  const metaTitle = route.meta.title
  if (typeof metaTitle === 'string') return metaTitle
  return ALL_ITEMS.find((item) => item.to === route.path)?.label ?? 'Dashboard'
})

const searchMatches = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return []
  return ALL_ITEMS.filter((item) => item.label.toLowerCase().includes(q)).slice(0, 5)
})

function isActive(item: NavItem): boolean {
  return route.path === item.to
}

function goToFirstMatch(): void {
  const first = searchMatches.value[0]
  if (first) {
    void router.push(first.to)
    searchQuery.value = ''
  }
}

watch(
  () => route.fullPath,
  () => {
    sidebarOpen.value = false
  },
)
</script>

<template>
  <RouterView v-if="route.meta.layout === 'blank'" />
  <div v-else class="min-h-screen bg-background text-foreground">
    <div
      v-if="sidebarOpen"
      class="fixed inset-0 z-35 bg-gray-950/55 lg:hidden"
      aria-hidden="true"
      @click="sidebarOpen = false"
    />

    <!-- ── Sidebar ─────────────────────────────────────────── -->
    <aside
      :class="
        cn(
          'fixed inset-y-0 left-0 z-40 flex w-66 flex-col bg-sidebar text-sidebar-foreground transition-all duration-200',
          collapsed && 'lg:w-19',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )
      "
      aria-label="ERP resources"
    >
      <RouterLink
        to="/"
        :class="
          cn(
            'flex min-h-16 items-center gap-3 border-b border-sidebar-border px-5',
            collapsed && 'lg:justify-center lg:px-2',
          )
        "
        aria-label="7DBuilder ERP — Dashboard"
      >
        <span
          class="grid size-10 flex-none place-items-center rounded-[10px] bg-primary text-base font-extrabold tracking-tight text-primary-foreground"
          >7D</span
        >
        <span :class="cn('grid leading-tight whitespace-nowrap', collapsed && 'lg:hidden')">
          <strong class="font-bold text-white">7DBuilder</strong>
          <small class="text-[0.72rem] tracking-[0.08em] text-gray-400 uppercase">ERP Admin</small>
        </span>
      </RouterLink>

      <nav class="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Primary">
        <section v-for="group in NAV_GROUPS" :key="group.label">
          <h2
            :class="
              cn(
                'px-3 pb-2 text-[0.68rem] font-bold tracking-[0.1em] whitespace-nowrap text-gray-500 uppercase',
                collapsed && 'lg:hidden',
              )
            "
          >
            {{ group.label }}
          </h2>
          <div class="space-y-0.5">
            <RouterLink
              v-for="item in group.items"
              :key="item.to"
              :to="item.to"
              :title="collapsed ? item.label : undefined"
              :class="
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.92rem] whitespace-nowrap transition-colors',
                  collapsed && 'lg:justify-center lg:px-0',
                  isActive(item)
                    ? 'bg-primary font-semibold text-primary-foreground shadow-sm'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                )
              "
            >
              <component :is="item.icon" class="size-5 flex-none" aria-hidden="true" />
              <span :class="cn('flex-1', collapsed && 'lg:hidden')">{{ item.label }}</span>
              <Badge
                v-if="item.badge"
                variant="secondary"
                :class="
                  cn(
                    'border-transparent',
                    collapsed && 'lg:hidden',
                    isActive(item)
                      ? 'bg-white/20 text-white hover:bg-white/20'
                      : 'bg-sidebar-accent text-sidebar-foreground hover:bg-sidebar-accent',
                  )
                "
              >
                {{ item.badge }}
              </Badge>
            </RouterLink>
          </div>
        </section>
      </nav>

      <Card
        :class="
          cn(
            'mx-3 mb-3 gap-2 border-sidebar-border bg-sidebar-accent p-4 text-sidebar-accent-foreground shadow-none',
            collapsed && 'lg:hidden',
          )
        "
      >
        <CircleQuestionMark class="size-5 text-orange-500" aria-hidden="true" />
        <div>
          <strong class="font-semibold text-white">Need help?</strong>
          <p class="text-[0.82rem] leading-snug text-gray-400">
            Check the docs or contact support.
          </p>
        </div>
        <RouterLink
          to="/about"
          class="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-500 hover:text-orange-200"
        >
          Get support
        </RouterLink>
      </Card>

      <Separator class="bg-sidebar-border" />

      <div
        :class="cn('flex items-center gap-3 px-5 py-3.5', collapsed && 'lg:justify-center lg:px-2')"
      >
        <Avatar class="size-9.5">
          <AvatarFallback class="bg-orange-100 text-[0.8rem] font-bold text-orange-700">{{
            initials
          }}</AvatarFallback>
        </Avatar>
        <span
          :class="
            cn(
              'grid flex-1 overflow-hidden leading-tight whitespace-nowrap',
              collapsed && 'lg:hidden',
            )
          "
        >
          <strong class="text-sm font-semibold text-white">{{ displayName }}</strong>
          <small class="truncate text-xs text-gray-400">{{ displayEmail }}</small>
        </span>
        <Button
          variant="ghost"
          size="icon"
          :class="
            cn('text-gray-400 hover:bg-sidebar-accent hover:text-white', collapsed && 'lg:hidden')
          "
          as-child
        >
          <RouterLink to="/settings" title="Settings">
            <Settings class="size-4.5" />
          </RouterLink>
        </Button>
      </div>
    </aside>

    <!-- ── Main column ─────────────────────────────────────── -->
    <div
      :class="
        cn(
          'flex min-h-screen flex-col transition-[margin] duration-200 lg:ml-66',
          collapsed && 'lg:ml-19',
        )
      "
    >
      <header
        class="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-4 border-b bg-card px-4 py-2 sm:px-6"
      >
        <div class="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            class="lg:hidden"
            aria-label="Open navigation"
            @click="sidebarOpen = true"
          >
            <Menu />
          </Button>
          <Button
            variant="outline"
            size="icon"
            class="max-lg:hidden"
            :aria-label="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
            @click="collapsed = !collapsed"
          >
            <ChevronRight v-if="collapsed" />
            <ChevronLeft v-else />
          </Button>
          <div class="leading-tight">
            <nav class="flex gap-1.5 text-xs text-muted-foreground" aria-label="Breadcrumb">
              <RouterLink to="/" class="hover:text-primary">Home</RouterLink>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{{ pageTitle }}</span>
            </nav>
            <p class="text-[1.15rem] font-bold text-foreground">{{ pageTitle }}</p>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <form class="relative max-md:hidden" role="search" @submit.prevent="goToFirstMatch">
            <Search
              class="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <Input
              v-model="searchQuery"
              type="search"
              placeholder="Search resources…"
              aria-label="Search resources"
              class="w-64 bg-gray-50 pl-9 focus-visible:bg-card xl:w-80"
            />
            <ul
              v-if="searchMatches.length"
              class="absolute inset-x-0 top-[calc(100%+0.5rem)] z-50 rounded-[10px] border bg-popover p-1.5 shadow-lg"
            >
              <li v-for="item in searchMatches" :key="item.to">
                <RouterLink
                  :to="item.to"
                  class="flex items-center gap-2 rounded-md px-2.5 py-2 text-sm text-gray-700 hover:bg-accent hover:text-accent-foreground"
                  @click="searchQuery = ''"
                >
                  <component :is="item.icon" class="size-4" aria-hidden="true" />
                  {{ item.label }}
                </RouterLink>
              </li>
            </ul>
          </form>

          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <Button>
                <Plus />
                <span class="max-sm:hidden">New</span>
                <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" class="w-52">
              <DropdownMenuItem as-child>
                <RouterLink to="/customers">New customer</RouterLink>
              </DropdownMenuItem>
              <DropdownMenuItem as-child>
                <RouterLink to="/users">New user</RouterLink>
              </DropdownMenuItem>
              <DropdownMenuItem as-child>
                <RouterLink to="/workspaces">New workspace</RouterLink>
              </DropdownMenuItem>
              <DropdownMenuItem as-child>
                <RouterLink to="/editor">Open editor</RouterLink>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <Button
                variant="outline"
                size="icon"
                class="relative"
                aria-label="Notifications, 3 unread"
              >
                <Bell />
                <span
                  class="absolute top-2 right-2 size-2 rounded-full bg-orange-500 ring-2 ring-white"
                  aria-hidden="true"
                />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" class="w-80">
              <DropdownMenuLabel>Notifications</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <span class="size-2 flex-none rounded-full bg-orange-500" aria-hidden="true" />
                8 new orders need review
              </DropdownMenuItem>
              <DropdownMenuItem>
                <span class="size-2 flex-none rounded-full bg-orange-500" aria-hidden="true" />
                12 inventory items are low on stock
              </DropdownMenuItem>
              <DropdownMenuItem>
                <span class="size-2 flex-none rounded-full bg-orange-500" aria-hidden="true" />
                Monthly finance report is ready
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <Button
                variant="ghost"
                class="h-auto gap-2.5 px-1.5 py-1 text-gray-500 hover:bg-gray-50"
              >
                <Avatar class="size-9.5">
                  <AvatarFallback class="bg-orange-100 text-[0.8rem] font-bold text-orange-700">{{
                    initials
                  }}</AvatarFallback>
                </Avatar>
                <span class="grid text-left leading-tight max-lg:hidden">
                  <strong class="text-sm font-semibold text-foreground">{{ displayName }}</strong>
                  <small class="text-xs text-muted-foreground capitalize">{{ displayRole }}</small>
                </span>
                <ChevronDown class="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" class="w-52">
              <DropdownMenuItem as-child>
                <RouterLink to="/settings">Profile &amp; settings</RouterLink>
              </DropdownMenuItem>
              <DropdownMenuItem as-child>
                <RouterLink to="/about">About 7DBuilder</RouterLink>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem v-if="principal" @select="signOut">
                <LogOut />
                Sign out
              </DropdownMenuItem>
              <DropdownMenuItem v-else as-child>
                <RouterLink to="/login">
                  <LogOut />
                  Sign in
                </RouterLink>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main class="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
        <RouterView />
      </main>

      <footer
        class="flex justify-between gap-4 border-t px-6 py-4 text-[0.8rem] text-muted-foreground"
      >
        <span>7DBuilder ERP</span>
        <span>Tailwind CSS · shadcn-vue · Orange / Gray / White</span>
      </footer>
    </div>
  </div>
</template>
