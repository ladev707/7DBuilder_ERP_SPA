<script setup lang="ts">
import type { Workspace } from '../types'

withDefaults(
  defineProps<{
    workspaces: Workspace[]
    selectedId?: string | null
    loading?: boolean
    customerLabel?: (customerId: string) => string
  }>(),
  { customerLabel: (customerId: string) => customerId },
)
const emit = defineEmits<{
  select: [id: string]
  remove: [workspace: Workspace]
  edit: [workspace: Workspace]
}>()

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : dateFormat.format(date)
}
</script>

<template>
  <div class="relative w-full overflow-auto" :aria-busy="loading">
    <table class="w-full caption-bottom text-sm">
      <thead class="[&_tr]:border-b">
        <tr class="border-b transition-colors hover:bg-gray-50/50">
          <th
            class="h-10 px-3 text-left align-middle font-medium whitespace-nowrap text-muted-foreground"
          >
            Name
          </th>
          <th
            class="h-10 px-3 text-left align-middle font-medium whitespace-nowrap text-muted-foreground"
          >
            Owner
          </th>
          <th
            class="h-10 px-3 text-left align-middle font-medium whitespace-nowrap text-muted-foreground"
          >
            Position
          </th>
          <th
            class="h-10 px-3 text-left align-middle font-medium whitespace-nowrap text-muted-foreground"
          >
            Status
          </th>
          <th
            class="h-10 px-3 text-left align-middle font-medium whitespace-nowrap text-muted-foreground"
          >
            Updated
          </th>
          <th
            class="h-10 px-3 text-left align-middle font-medium whitespace-nowrap text-muted-foreground"
            aria-label="Actions"
          />
        </tr>
      </thead>
      <tbody :class="['[&_tr:last-child]:border-0', loading && 'opacity-60']">
        <tr
          v-for="workspace in workspaces"
          :key="workspace.id"
          :class="[
            'cursor-pointer border-b transition-colors hover:bg-gray-50/50',
            workspace.id === selectedId && 'bg-orange-50 hover:bg-orange-50',
          ]"
          @click="emit('select', workspace.id)"
        >
          <td class="p-3 align-middle font-medium whitespace-nowrap">{{ workspace.name }}</td>
          <td class="p-3 align-middle whitespace-nowrap" :title="workspace.customerId">
            {{ customerLabel(workspace.customerId) }}
          </td>
          <td class="p-3 align-middle whitespace-nowrap">{{ workspace.position }}</td>
          <td class="p-3 align-middle whitespace-nowrap">
            <span
              :class="[
                'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium',
                workspace.isActive ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600',
              ]"
            >
              {{ workspace.isActive ? 'Active' : 'Inactive' }}
            </span>
          </td>
          <td class="p-3 align-middle whitespace-nowrap text-muted-foreground">
            {{ formatDate(workspace.updatedAt) }}
          </td>
          <td class="p-3 text-right align-middle whitespace-nowrap">
            <button
              type="button"
              class="inline-flex h-8 items-center justify-center rounded-md px-2.5 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
              @click.stop="emit('edit', workspace)"
            >
              Edit
            </button>
            <button
              type="button"
              class="inline-flex h-8 items-center justify-center rounded-md px-2.5 text-sm font-medium text-destructive transition-colors hover:bg-accent"
              @click.stop="emit('remove', workspace)"
            >
              Delete
            </button>
          </td>
        </tr>
        <tr v-if="workspaces.length === 0">
          <td colspan="6" class="p-3 text-center align-middle text-muted-foreground">
            {{ loading ? 'Loading workspaces…' : 'No workspaces found.' }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
