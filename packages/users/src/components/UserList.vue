<script setup lang="ts">
import type { User } from '../types'
import { fullName } from '../types'

defineProps<{ users: User[]; selectedId?: string | null }>()
const emit = defineEmits<{ select: [id: string]; remove: [id: string]; edit: [user: User] }>()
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
            Email
          </th>
          <th
            class="h-10 px-3 text-left align-middle font-medium whitespace-nowrap text-muted-foreground"
          >
            Role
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
          v-for="user in users"
          :key="user.id"
          :class="[
            'cursor-pointer border-b transition-colors hover:bg-gray-50/50',
            user.id === selectedId && 'bg-orange-50 hover:bg-orange-50',
          ]"
          @click="emit('select', user.id)"
        >
          <td class="p-3 align-middle whitespace-nowrap">{{ fullName(user) }}</td>
          <td class="p-3 align-middle whitespace-nowrap">{{ user.email }}</td>
          <td class="p-3 align-middle whitespace-nowrap">{{ user.role }}</td>
          <td class="p-3 align-middle whitespace-nowrap">{{ user.status }}</td>
          <td class="p-3 align-middle whitespace-nowrap">
            <button
              type="button"
              class="inline-flex h-8 items-center justify-center rounded-md px-2.5 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
              @click.stop="emit('edit', user)"
            >
              Edit
            </button>
            <button
              type="button"
              class="inline-flex h-8 items-center justify-center rounded-md px-2.5 text-sm font-medium text-destructive transition-colors hover:bg-accent"
              @click.stop="emit('remove', user.id)"
            >
              Delete
            </button>
          </td>
        </tr>
        <tr v-if="users.length === 0">
          <td colspan="5" class="p-3 text-center align-middle text-muted-foreground">
            No users found.
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
