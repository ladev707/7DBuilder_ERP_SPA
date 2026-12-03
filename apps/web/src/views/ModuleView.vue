<script setup lang="ts">
import type { Component } from 'vue'
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  Building,
  ChartColumn,
  LayoutGrid,
  Package,
  Settings,
  ShoppingCart,
  Briefcase,
  Wallet,
} from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const ICONS: Record<string, Component> = {
  inventory: Package,
  orders: ShoppingCart,
  projects: Briefcase,
  finance: Wallet,
  reports: ChartColumn,
  settings: Settings,
  customers: Building,
}

const route = useRoute()

const title = computed(() => (typeof route.meta.title === 'string' ? route.meta.title : 'Module'))
const description = computed(() =>
  typeof route.meta.description === 'string'
    ? route.meta.description
    : 'Manage this resource from the 7DBuilder ERP admin console.',
)
const icon = computed<Component>(() =>
  typeof route.meta.icon === 'string' ? (ICONS[route.meta.icon] ?? LayoutGrid) : LayoutGrid,
)
</script>

<template>
  <section class="grid gap-5">
    <Card>
      <CardContent class="flex flex-wrap items-center gap-4">
        <span class="grid size-13 place-items-center rounded-xl bg-accent text-primary">
          <component :is="icon" class="size-6.5" aria-hidden="true" />
        </span>
        <div class="min-w-0">
          <h1 class="text-[1.35rem] font-bold text-foreground">{{ title }}</h1>
          <p class="text-muted-foreground">{{ description }}</p>
        </div>
        <Button variant="outline" class="sm:ml-auto" as-child>
          <RouterLink to="/">Back to dashboard</RouterLink>
        </Button>
      </CardContent>
    </Card>

    <div class="grid gap-4 md:grid-cols-3">
      <Card>
        <CardContent class="grid gap-1">
          <span class="text-xs font-bold tracking-wider text-muted-foreground uppercase"
            >Total records</span
          >
          <strong class="text-[1.4rem] font-bold text-foreground">—</strong>
          <p class="text-sm text-muted-foreground">
            Connect this module to its service to see live totals.
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardContent class="grid gap-1">
          <span class="text-xs font-bold tracking-wider text-muted-foreground uppercase"
            >Updated this week</span
          >
          <strong class="text-[1.4rem] font-bold text-foreground">—</strong>
          <p class="text-sm text-muted-foreground">
            Recent activity for {{ title.toLowerCase() }} will appear here.
          </p>
        </CardContent>
      </Card>
      <Card class="border-orange-200 bg-orange-50 shadow-none">
        <CardContent class="grid gap-1">
          <span class="text-xs font-bold tracking-wider text-muted-foreground uppercase"
            >Status</span
          >
          <strong>
            <Badge class="border-transparent bg-primary text-primary-foreground hover:bg-primary"
              >Coming soon</Badge
            >
          </strong>
          <p class="text-sm text-muted-foreground">
            This resource is scaffolded in navigation and routing.
          </p>
        </CardContent>
      </Card>
    </div>

    <Card :class="cn('border-dashed shadow-none')">
      <CardContent class="grid justify-items-center gap-2.5 px-6 py-12 text-center">
        <component :is="icon" class="size-8 text-gray-400" aria-hidden="true" />
        <h3 class="font-bold text-foreground">No {{ title.toLowerCase() }} yet</h3>
        <p class="max-w-[52ch] text-muted-foreground">
          The {{ title }} workspace is ready in the sidebar. Add its views and service in
          <code class="rounded bg-gray-100 px-1 py-0.5 text-[0.85em]">packages/</code>
          or
          <code class="rounded bg-gray-100 px-1 py-0.5 text-[0.85em]">apps/web/src/views/</code>
          to bring it to life.
        </p>
        <Button as-child>
          <RouterLink to="/customers">View a live resource</RouterLink>
        </Button>
      </CardContent>
    </Card>
  </section>
</template>
