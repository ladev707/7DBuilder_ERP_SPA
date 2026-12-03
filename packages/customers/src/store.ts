import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { Customer, CustomerInput } from './types'
import { customersService, type CustomersService } from './service'

export function createCustomersStore(service: CustomersService = customersService) {
  return defineStore('customers', () => {
    const customers = ref<Customer[]>([])
    const query = ref('')
    const selectedId = ref<string | null>(null)
    const loading = ref(false)

    const filtered = computed(() => {
      const q = query.value.trim().toLowerCase()
      if (!q) return customers.value
      return customers.value.filter((c) =>
        [c.company, c.contactName, c.email, c.country, c.status].some((v) =>
          v.toLowerCase().includes(q),
        ),
      )
    })
    const selected = computed(() => customers.value.find((c) => c.id === selectedId.value) ?? null)
    const activeCount = computed(() => customers.value.filter((c) => c.status === 'active').length)

    async function load(): Promise<void> {
      loading.value = true
      try {
        customers.value = await service.list()
      } finally {
        loading.value = false
      }
    }

    async function create(input: CustomerInput): Promise<Customer> {
      const customer = await service.create(input)
      customers.value.push(customer)
      selectedId.value = customer.id
      return customer
    }

    async function update(id: string, input: Partial<CustomerInput>): Promise<void> {
      const updated = await service.update(id, input)
      if (!updated) return
      const idx = customers.value.findIndex((c) => c.id === id)
      if (idx >= 0) customers.value[idx] = updated
    }

    async function remove(id: string): Promise<void> {
      if (await service.remove(id)) {
        customers.value = customers.value.filter((c) => c.id !== id)
        if (selectedId.value === id) selectedId.value = null
      }
    }

    function select(id: string | null): void {
      selectedId.value = id
    }

    return {
      customers,
      query,
      selectedId,
      loading,
      filtered,
      selected,
      activeCount,
      load,
      create,
      update,
      remove,
      select,
    }
  })
}

export const useCustomersStore = createCustomersStore()
