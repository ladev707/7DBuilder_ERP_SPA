import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { ApiError, type GraphQLClient } from '@7dbuilder/api'
import { createWorkspacesService, type WorkspacesService } from '../service'
import { createWorkspacesStore } from '../store'
import type { Workspace, WorkspaceInput, WorkspaceListParams, WorkspaceUpdate } from '../types'

const CUSTOMER_ID = '6f1c2a8e-9b0d-4c3e-8f7a-1d2e3f4a5b6c'

function makeWorkspace(overrides: Partial<Workspace> = {}): Workspace {
  return {
    id: crypto.randomUUID(),
    customerId: CUSTOMER_ID,
    name: 'Harbor Quay',
    properties: null,
    settings: null,
    customization: null,
    position: 0,
    isActive: true,
    createdAt: '2026-12-01T09:00:00Z',
    updatedAt: '2026-12-01T09:00:00Z',
    ...overrides,
  }
}

/** In-memory stand-in for the GraphQL-backed service. */
function fakeService(initial: Workspace[] = []): WorkspacesService {
  let rows = [...initial]
  return {
    async list({ filter, limit = 20, offset = 0 }: WorkspaceListParams = {}) {
      const matches = rows.filter(
        (w) =>
          (!filter?.search || w.name.toLowerCase().includes(filter.search.toLowerCase())) &&
          (filter?.isActive === undefined || w.isActive === filter.isActive),
      )
      return { items: matches.slice(offset, offset + limit), totalCount: matches.length }
    },
    async get(id: string) {
      return rows.find((w) => w.id === id) ?? null
    },
    async create(input: WorkspaceInput) {
      const { properties, settings, customization, ...rest } = input
      const workspace = makeWorkspace({ ...rest, name: input.name ?? 'Personal Workspace' })
      rows.push({
        ...workspace,
        properties: properties ?? null,
        settings: settings ?? null,
        customization: customization ?? null,
      })
      return rows[rows.length - 1]!
    },
    async update(id: string, input: WorkspaceUpdate) {
      const row = rows.find((w) => w.id === id)
      if (!row) throw new ApiError('workspace not found', 'NOT_FOUND')
      Object.assign(row, input)
      return { ...row }
    },
    async remove(id: string) {
      rows = rows.filter((w) => w.id !== id)
      return true
    },
    async customers() {
      return [{ id: CUSTOMER_ID, username: 'dana', email: 'dana@example.com' }]
    },
  }
}

describe('workspaces service', () => {
  it('maps CRUD calls onto the GraphQL operations', async () => {
    const created = makeWorkspace()
    const request = vi.fn<(query: string, variables?: Record<string, unknown>) => Promise<unknown>>(
      async (query) => {
        if (query.includes('createWorkspace')) return { createWorkspace: created }
        if (query.includes('updateWorkspace'))
          return { updateWorkspace: { ...created, isActive: false } }
        if (query.includes('deleteWorkspace')) return { deleteWorkspace: true }
        return { workspaces: { items: [created], totalCount: 1 } }
      },
    )
    const service = createWorkspacesService({ request } as GraphQLClient)

    const page = await service.list({ filter: { search: 'harbor' }, limit: 10, offset: 10 })
    expect(page.totalCount).toBe(1)
    expect(request).toHaveBeenLastCalledWith(expect.stringContaining('query Workspaces'), {
      filter: { search: 'harbor' },
      limit: 10,
      offset: 10,
    })

    await service.create({ customerId: CUSTOMER_ID, name: 'Harbor Quay' })
    expect(request.mock.lastCall?.[1]).toEqual({
      input: { customerId: CUSTOMER_ID, name: 'Harbor Quay' },
    })

    expect((await service.update(created.id, { isActive: false })).isActive).toBe(false)
    expect(request.mock.lastCall?.[1]).toEqual({ id: created.id, input: { isActive: false } })

    expect(await service.remove(created.id)).toBe(true)
    expect(request.mock.lastCall?.[1]).toEqual({ id: created.id })
  })
})

describe('workspaces store', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('loads, filters on the server and runs CRUD', async () => {
    const useStore = createWorkspacesStore(
      fakeService([
        makeWorkspace({ name: 'Riverside Tower' }),
        makeWorkspace({ name: 'Casa Nova', isActive: false }),
      ]),
    )
    const store = useStore()

    await store.load()
    expect(store.totalCount).toBe(2)

    store.query = 'riverside'
    await store.reload()
    expect(store.workspaces.map((w) => w.name)).toEqual(['Riverside Tower'])

    store.query = ''
    store.status = 'inactive'
    await store.reload()
    expect(store.workspaces.map((w) => w.name)).toEqual(['Casa Nova'])

    store.status = 'all'
    const created = await store.create({ customerId: CUSTOMER_ID, name: 'Harbor Quay' })
    expect(store.totalCount).toBe(3)
    expect(store.selected?.name).toBe('Harbor Quay')

    await store.update(created.id, { name: 'Harbor Quay II' })
    expect(store.selected?.name).toBe('Harbor Quay II')

    await store.remove(created.id)
    expect(store.totalCount).toBe(2)
    expect(store.selectedId).toBeNull()
  })

  it('records API errors and resolves customer labels', async () => {
    const useStore = createWorkspacesStore(fakeService())
    const store = useStore()

    await expect(store.update('missing', { name: 'x' })).rejects.toBeInstanceOf(ApiError)
    expect(store.error).toBe('workspace not found')

    await store.loadCustomers()
    expect(store.customerLabel(CUSTOMER_ID)).toBe('dana')
    expect(store.customerLabel('unknown-id')).toBe('unknown-id')
  })
})
