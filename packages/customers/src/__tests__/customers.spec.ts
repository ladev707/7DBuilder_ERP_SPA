import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createCustomersService } from '../service'
import { createCustomersStore } from '../store'

const input = {
  company: 'New Builders Ltd',
  contactName: 'Dana Lee',
  email: 'dana@newbuilders.example',
  country: 'UK',
  status: 'lead' as const,
}

describe('customers service', () => {
  it('creates, searches, updates and removes customers', async () => {
    const service = createCustomersService([])
    const created = await service.create(input)
    expect(created.id).toBeTruthy()
    expect(await service.search('builders')).toHaveLength(1)
    await service.update(created.id, { status: 'active' })
    expect((await service.get(created.id))?.status).toBe('active')
    expect(await service.remove(created.id)).toBe(true)
    expect(await service.list()).toHaveLength(0)
  })
})

describe('customers store', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('loads seed data and filters by query', async () => {
    const useStore = createCustomersStore(createCustomersService())
    const store = useStore()
    await store.load()
    const total = store.customers.length
    expect(total).toBeGreaterThan(0)
    store.query = 'acme'
    expect(store.filtered).toHaveLength(1)
    await store.create(input)
    expect(store.customers).toHaveLength(total + 1)
    expect(store.selected?.company).toBe(input.company)
  })
})
