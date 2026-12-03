<script setup lang="ts">
import type { Customer } from '../types'

defineProps<{ customers: Customer[]; selectedId?: string | null }>()
const emit = defineEmits<{
  select: [id: string]
  remove: [id: string]
  edit: [customer: Customer]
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
            Company
          </th>
          <th
            class="h-10 px-3 text-left align-middle font-medium whitespace-nowrap text-muted-foreground"
          >
            Contact
          </th>
          <th
            class="h-10 px-3 text-left align-middle font-medium whitespace-nowrap text-muted-foreground"
          >
            Email
          </th>
          <th
            class="h-10 px-3 text-left align-middle font-medium whitespace-nowrap text-muted-foreground"
          >
            Country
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
          v-for="customer in customers"
          :key="customer.id"
          :class="[
            'cursor-pointer border-b transition-colors hover:bg-gray-50/50',
            customer.id === selectedId && 'bg-orange-50 hover:bg-orange-50',
          ]"
          @click="emit('select', customer.id)"
        >
          <td class="p-3 align-middle whitespace-nowrap">{{ customer.company }}</td>
          <td class="p-3 align-middle whitespace-nowrap">{{ customer.contactName }}</td>
          <td class="p-3 align-middle whitespace-nowrap">{{ customer.email }}</td>
          <td class="p-3 align-middle whitespace-nowrap">{{ customer.country }}</td>
          <td class="p-3 align-middle whitespace-nowrap">{{ customer.status }}</td>
          <td class="p-3 align-middle whitespace-nowrap">
            <button
              type="button"
              class="inline-flex h-8 items-center justify-center rounded-md px-2.5 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
              @click.stop="emit('edit', customer)"
            >
              Edit
            </button>
            <button
              type="button"
              class="inline-flex h-8 items-center justify-center rounded-md px-2.5 text-sm font-medium text-destructive transition-colors hover:bg-accent"
              @click.stop="emit('remove', customer.id)"
            >
              Delete
            </button>
          </td>
        </tr>
        <tr v-if="customers.length === 0">
          <td colspan="6" class="p-3 text-center align-middle text-muted-foreground">
            No customers found.
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
