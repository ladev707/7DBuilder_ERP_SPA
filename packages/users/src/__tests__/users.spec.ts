import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createUsersService } from '../service'
import { createUsersStore } from '../store'

const input = {
  firstName: 'Marie',
  lastName: 'Curie',
  email: 'marie@7dbuilder.example',
  role: 'manager' as const,
  status: 'active' as const,
}

describe('users service', () => {
  it('creates, searches, updates and removes users', async () => {
    const service = createUsersService([])
    const created = await service.create(input)
    expect(created.id).toBeTruthy()
    expect(await service.search('marie')).toHaveLength(1)
    await service.update(created.id, { status: 'suspended' })
    expect((await service.get(created.id))?.status).toBe('suspended')
    expect(await service.remove(created.id)).toBe(true)
    expect(await service.list()).toHaveLength(0)
  })
})

describe('users store', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('loads seed data and filters by query', async () => {
    const useStore = createUsersStore(createUsersService())
    const store = useStore()
    await store.load()
    const total = store.users.length
    expect(total).toBeGreaterThan(0)
    store.query = 'ada'
    expect(store.filtered.every((u) => u.email.includes('ada') || u.firstName === 'Ada')).toBe(true)
    await store.create(input)
    expect(store.users).toHaveLength(total + 1)
    expect(store.selected?.email).toBe(input.email)
  })
})
