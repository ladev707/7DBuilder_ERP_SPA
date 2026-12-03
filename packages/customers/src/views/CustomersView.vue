<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { Customer, CustomerInput } from '../types'
import { useCustomersStore } from '../store'
import CustomerList from '../components/CustomerList.vue'
import CustomerForm from '../components/CustomerForm.vue'

const store = useCustomersStore()
const editing = ref<Customer | null>(null)
const showForm = ref(false)

onMounted(() => {
  if (store.customers.length === 0) void store.load()
})

function startCreate(): void {
  editing.value = null
  showForm.value = true
}

function startEdit(customer: Customer): void {
  editing.value = customer
  showForm.value = true
}

async function onSubmit(input: CustomerInput): Promise<void> {
  if (editing.value) await store.update(editing.value.id, input)
  else await store.create(input)
  showForm.value = false
  editing.value = null
}
</script>

<template>
  <section class="grid gap-4">
    <header>
      <h1 class="text-2xl font-bold text-foreground">Customers</h1>
      <p class="text-sm text-muted-foreground">
        {{ store.customers.length }} customers · {{ store.activeCount }} active
      </p>
    </header>

    <div class="grid gap-4 rounded-xl border bg-card p-5 text-card-foreground shadow-sm">
      <div class="flex flex-wrap gap-2">
        <input
          v-model="store.query"
          type="search"
          placeholder="Search customers…"
          aria-label="Search customers"
          class="flex h-9 w-full max-w-sm rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        />
        <button
          type="button"
          class="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium whitespace-nowrap text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
          @click="startCreate"
        >
          New customer
        </button>
      </div>

      <CustomerForm
        v-if="showForm"
        :initial="editing"
        @submit="onSubmit"
        @cancel="showForm = false"
      />
      <CustomerList
        :customers="store.filtered"
        :selected-id="store.selectedId"
        @select="store.select"
        @edit="startEdit"
        @remove="store.remove"
      />
    </div>
  </section>
</template>
