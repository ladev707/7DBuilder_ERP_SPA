<script setup lang="ts">
import { Card, CardContent, CardHeader } from '@/components/ui/card'
</script>

<template>
  <Card class="max-w-3xl">
    <CardHeader>
      <h1 class="text-[1.35rem] leading-none font-bold">About 7DBuilder ERP</h1>
    </CardHeader>
    <CardContent class="grid gap-3">
      <p class="text-foreground/80">
        7DBuilder ERP is the admin console for managing customers, users, inventory, orders,
        projects and designs — built as a modular workspace with Tailwind CSS and shadcn-vue in an
        orange, gray and white theme.
      </p>
      <ul class="grid list-disc gap-1.5 pl-5 text-foreground/80">
        <li>
          <strong class="font-semibold text-orange-700">Dashboard</strong> — KPIs, revenue and
          recent orders at a glance.
        </li>
        <li>
          <strong class="font-semibold text-orange-700">Resources</strong> — Customers, Users,
          Inventory, Orders and Projects in the sidebar.
        </li>
        <li>
          <strong class="font-semibold text-orange-700">Workspace</strong> — the visual Editor,
          Finance and Reports.
        </li>
      </ul>
    </CardContent>
  </Card>
</template>
