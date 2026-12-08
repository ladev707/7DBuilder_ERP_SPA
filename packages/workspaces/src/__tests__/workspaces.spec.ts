import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createWorkspacesService } from '../service'
import { createWorkspacesStore } from '../store'

const input = {
  name: 'Harbor Quay',
  code: 'HAR-QY',
  ownerName: 'Dana Lee',
  location: 'London, UK',
  status: 'draft' as const,
}

describe('workspaces service', () => {
  it('creates, searches, updates and removes workspaces', async () => {
    const service = createWorkspacesService([])
    const created = await service.create(input)
    expect(created.id).toBeTruthy()
    expect(await service.search('harbor')).toHaveLength(1)
    await service.update(created.id, { status: 'active' })
    expect((await service.get(created.id))?.status).toBe('active')
    expect(await service.remove(created.id)).toBe(true)
    expect(await service.list()).toHaveLength(0)
  })
})

describe('workspaces store', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('loads seed data and filters by query', async () => {
    const useStore = createWorkspacesStore(createWorkspacesService())
    const store = useStore()
    await store.load()
    const total = store.workspaces.length
    expect(total).toBeGreaterThan(0)
    store.query = 'riverside'
    expect(store.filtered).toHaveLength(1)
    await store.create(input)
    expect(store.workspaces).toHaveLength(total + 1)
    expect(store.selected?.name).toBe(input.name)
  })
})
