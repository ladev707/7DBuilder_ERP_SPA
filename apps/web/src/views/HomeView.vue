<script setup lang="ts">
import type { Component } from 'vue'
import { RouterLink } from 'vue-router'
import {
  ArrowRight,
  Building,
  ChartColumn,
  Check,
  CircleExclamationPoint,
  Clock,
  DollarSign,
  Package,
  PenTool,
  ShoppingCart,
  TrendingUp,
  Wallet,
} from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

interface Kpi {
  label: string
  value: string
  delta: string
  up: boolean
  icon: Component
  to: string
}

const KPIS: Kpi[] = [
  {
    label: 'Total revenue',
    value: '$128,430',
    delta: '+12.5% vs last month',
    up: true,
    icon: DollarSign,
    to: '/finance',
  },
  {
    label: 'Orders',
    value: '1,248',
    delta: '+8.2% vs last month',
    up: true,
    icon: ShoppingCart,
    to: '/orders',
  },
  {
    label: 'Customers',
    value: '342',
    delta: '+3.1% vs last month',
    up: true,
    icon: Building,
    to: '/customers',
  },
  {
    label: 'Low-stock items',
    value: '12',
    delta: 'Needs restocking',
    up: false,
    icon: Package,
    to: '/inventory',
  },
]

const REVENUE = [
  { day: 'Mon', value: 42 },
  { day: 'Tue', value: 58 },
  { day: 'Wed', value: 47 },
  { day: 'Thu', value: 72 },
  { day: 'Fri', value: 88 },
  { day: 'Sat', value: 64 },
  { day: 'Sun', value: 95 },
]

const ALERTS: { title: string; detail: string; icon: Component }[] = [
  {
    title: 'Steel beams — 8 left',
    detail: 'Warehouse A · reorder point 20',
    icon: CircleExclamationPoint,
  },
  { title: '8 orders awaiting review', detail: 'Oldest order is 2 days old', icon: Clock },
  { title: 'Invoice #1042 overdue', detail: '$4,850 · due 3 days ago', icon: Wallet },
]

const ORDERS = [
  {
    id: '#ORD-1248',
    customer: 'Acme Construction',
    item: 'Modular frame kit',
    status: 'Pending',
    total: '$12,400',
    date: 'Dec 3, 2026',
  },
  {
    id: '#ORD-1247',
    customer: 'Northwind Builders',
    item: 'Steel beams × 40',
    status: 'Shipped',
    total: '$8,920',
    date: 'Dec 2, 2026',
  },
  {
    id: '#ORD-1246',
    customer: 'Globex Ltd',
    item: 'Panel set — grey',
    status: 'Completed',
    total: '$3,150',
    date: 'Dec 2, 2026',
  },
  {
    id: '#ORD-1245',
    customer: 'Initech',
    item: 'Custom editor design',
    status: 'Completed',
    total: '$5,600',
    date: 'Dec 1, 2026',
  },
  {
    id: '#ORD-1244',
    customer: 'Umbrella Corp',
    item: 'Modular frame kit',
    status: 'Pending',
    total: '$12,400',
    date: 'Dec 1, 2026',
  },
]

function statusClass(status: string): string {
  return cn(
    'border-transparent',
    status === 'Pending' && 'bg-orange-100 text-orange-700 hover:bg-orange-100',
    status === 'Shipped' && 'bg-gray-800 text-white hover:bg-gray-800',
    status === 'Completed' && 'bg-gray-100 text-gray-600 hover:bg-gray-100',
  )
}
</script>

<template>
  <section class="grid gap-5">
    <header class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold text-foreground">Welcome back, Admin</h1>
        <p class="text-sm text-muted-foreground">
          Here&rsquo;s what&rsquo;s happening across your business today.
        </p>
      </div>
      <div class="flex flex-wrap gap-2.5">
        <Button variant="outline" as-child>
          <RouterLink to="/reports">
            <ChartColumn />
            View reports
          </RouterLink>
        </Button>
        <Button as-child>
          <RouterLink to="/editor">
            <PenTool />
            Open editor
          </RouterLink>
        </Button>
      </div>
    </header>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <RouterLink v-for="kpi in KPIS" :key="kpi.label" :to="kpi.to" class="group">
        <Card
          class="gap-1 py-5 transition-all group-hover:-translate-y-0.5 group-hover:border-orange-500"
        >
          <CardContent>
            <span
              class="mb-3 grid size-11 place-items-center rounded-[10px] bg-accent text-primary"
            >
              <component :is="kpi.icon" class="size-5.5" aria-hidden="true" />
            </span>
            <span class="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{{
              kpi.label
            }}</span>
            <strong class="block text-[1.65rem] leading-tight font-bold text-foreground">{{
              kpi.value
            }}</strong>
            <span
              :class="
                cn(
                  'inline-flex items-center gap-1 text-sm font-semibold',
                  kpi.up ? 'text-primary' : 'text-muted-foreground',
                )
              "
            >
              <TrendingUp v-if="kpi.up" class="size-4" aria-hidden="true" />
              <CircleExclamationPoint v-else class="size-4" aria-hidden="true" />
              {{ kpi.delta }}
            </span>
          </CardContent>
        </Card>
      </RouterLink>
    </div>

    <div class="grid gap-4 xl:grid-cols-3">
      <Card class="xl:col-span-2">
        <CardHeader class="flex flex-row items-start justify-between">
          <div>
            <CardTitle>Revenue this week</CardTitle>
            <CardDescription>$48,290 · up 12.5% on last week</CardDescription>
          </div>
          <RouterLink
            to="/finance"
            class="inline-flex flex-none items-center gap-1 text-sm font-semibold text-primary hover:text-orange-700"
          >
            Finance
            <ArrowRight class="size-4" />
          </RouterLink>
        </CardHeader>
        <CardContent>
          <div
            class="grid h-55 grid-cols-7 gap-3"
            role="img"
            aria-label="Bar chart of revenue by day, highest on Sunday"
          >
            <div
              v-for="bar in REVENUE"
              :key="bar.day"
              class="grid min-w-0 grid-rows-[auto_1fr_auto] justify-items-center gap-1.5"
            >
              <span class="text-xs font-semibold text-muted-foreground">{{ bar.value }}k</span>
              <div class="flex w-full max-w-13 items-end rounded-t-lg bg-gray-100">
                <div
                  :class="cn('w-full rounded-t-lg bg-gray-300', bar.value === 95 && 'bg-primary')"
                  :style="{ height: `${bar.value}%` }"
                />
              </div>
              <span class="text-[0.78rem] text-muted-foreground">{{ bar.day }}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="flex flex-row items-start justify-between">
          <div>
            <CardTitle>Needs attention</CardTitle>
            <CardDescription>Alerts across resources</CardDescription>
          </div>
          <RouterLink
            to="/inventory"
            class="inline-flex flex-none items-center gap-1 text-sm font-semibold text-primary hover:text-orange-700"
          >
            Inventory
            <ArrowRight class="size-4" />
          </RouterLink>
        </CardHeader>
        <CardContent>
          <ul class="grid gap-3">
            <li
              v-for="alert in ALERTS"
              :key="alert.title"
              class="flex items-start gap-3 rounded-[10px] bg-gray-50 p-3"
            >
              <span
                class="grid size-9 flex-none place-items-center rounded-lg bg-orange-100 text-orange-700"
              >
                <component :is="alert.icon" class="size-4.5" aria-hidden="true" />
              </span>
              <span>
                <strong class="block text-sm leading-snug font-semibold text-gray-900">{{
                  alert.title
                }}</strong>
                <small class="text-[0.8rem] text-muted-foreground">{{ alert.detail }}</small>
              </span>
            </li>
          </ul>
          <Button variant="outline" class="mt-4 w-full" as-child>
            <RouterLink to="/orders">
              <Check />
              Review orders
            </RouterLink>
          </Button>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader class="flex flex-row items-start justify-between">
        <div>
          <CardTitle>Recent orders</CardTitle>
          <CardDescription>Latest activity from your customers</CardDescription>
        </div>
        <RouterLink
          to="/orders"
          class="inline-flex flex-none items-center gap-1 text-sm font-semibold text-primary hover:text-orange-700"
        >
          View all orders
          <ArrowRight class="size-4" />
        </RouterLink>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Item</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead class="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="order in ORDERS" :key="order.id">
              <TableCell class="font-semibold text-orange-700">{{ order.id }}</TableCell>
              <TableCell>{{ order.customer }}</TableCell>
              <TableCell>{{ order.item }}</TableCell>
              <TableCell>
                <Badge variant="secondary" :class="statusClass(order.status)">{{
                  order.status
                }}</Badge>
              </TableCell>
              <TableCell>{{ order.date }}</TableCell>
              <TableCell class="text-right font-semibold text-foreground">{{
                order.total
              }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  </section>
</template>
