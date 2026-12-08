<script setup lang="ts">
import type { Workspace } from '../types'

defineProps<{ workspaces: Workspace[]; selectedId?: string | null }>()
const emit = defineEmits<{
  select: [id: string]
  remove: [id: string]
  edit: [workspace: Workspace]
}>()
</script>

<template>
  <div class="relative w-full overflow-auto">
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
            Code
          </th>
          <th
            class="h-10 px-3 text-left align-middle font-medium whitespace-nowrap text-muted-foreground"
          >
            Owner
          </th>
          <th
            class="h-10 px-3 text-left align-middle font-medium whitespace-nowrap text-muted-foreground"
          >
            Location
          </th>
          <th
            class="h-10 px-3 text-left align-middle font-medium whitespace-nowrap text-muted-foreground"
          >
            Status
          </th>
          <th
            class="h-10 px-3 text-left align-middle font-medium whitespace-nowrap text-muted-foreground"
            aria-label="Actions"
          />
        </tr>
      </thead>
      <tbody class="[&_tr:last-child]:border-0">
        <tr
          v-for="workspace in workspaces"
          :key="workspace.id"
          :class="[
            'cursor-pointer border-b transition-colors hover:bg-gray-50/50',
            workspace.id === selectedId && 'bg-orange-50 hover:bg-orange-50',
          ]"
          @click="emit('select', workspace.id)"
        >
          <td class="p-3 align-middle whitespace-nowrap">{{ workspace.name }}</td>
          <td class="p-3 align-middle whitespace-nowrap">{{ workspace.code }}</td>
          <td class="p-3 align-middle whitespace-nowrap">{{ workspace.ownerName }}</td>
          <td class="p-3 align-middle whitespace-nowrap">{{ workspace.location }}</td>
          <td class="p-3 align-middle whitespace-nowrap">{{ workspace.status }}</td>
          <td class="p-3 align-middle whitespace-nowrap">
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
              @click.stop="emit('remove', workspace.id)"
            >
              Delete
            </button>
          </td>
        </tr>
        <tr v-if="workspaces.length === 0">
          <td colspan="6" class="p-3 text-center align-middle text-muted-foreground">
            No workspaces found.
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
