import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { errorMessage } from '@7dbuilder/api'
import type {
  CustomerOption,
  Workspace,
  WorkspaceFilter,
  WorkspaceInput,
  WorkspaceStatusFilter,
  WorkspaceUpdate,
} from './types'
import { WORKSPACE_PAGE_SIZE } from './types'
import { workspacesService, type WorkspacesService } from './service'

export function createWorkspacesStore(service: WorkspacesService = workspacesService) {
  return defineStore('workspaces', () => {
    const workspaces = ref<Workspace[]>([])
    const totalCount = ref(0)
    const query = ref('')
    const status = ref<WorkspaceStatusFilter>('all')
    const page = ref(0)
    const pageSize = ref(WORKSPACE_PAGE_SIZE)
    const selectedId = ref<string | null>(null)
    const loading = ref(false)
    const saving = ref(false)
    const error = ref<string | null>(null)
    const customers = ref<CustomerOption[]>([])

    const selected = computed(() => workspaces.value.find((w) => w.id === selectedId.value) ?? null)
    const pageCount = computed(() => Math.max(1, Math.ceil(totalCount.value / pageSize.value)))
    const customerById = computed(() => new Map(customers.value.map((c) => [c.id, c])))

    function currentFilter(): WorkspaceFilter | undefined {
      const filter: WorkspaceFilter = {}
      const search = query.value.trim()
      if (search) filter.search = search
      if (status.value !== 'all') filter.isActive = status.value === 'active'
      return Object.keys(filter).length ? filter : undefined
    }

    let loadSeq = 0

    async function load(): Promise<void> {
      const seq = ++loadSeq
      loading.value = true
      error.value = null
      try {
        const result = await service.list({
          filter: currentFilter(),
          limit: pageSize.value,
          offset: page.value * pageSize.value,
        })
        if (seq !== loadSeq) return
        // Deleting the last row of the last page leaves an empty page behind.
        if (result.items.length === 0 && result.totalCount > 0 && page.value > 0) {
          page.value = Math.ceil(result.totalCount / pageSize.value) - 1
          return load()
        }
        workspaces.value = result.items
        totalCount.value = result.totalCount
      } catch (e) {
        if (seq === loadSeq) error.value = errorMessage(e)
      } finally {
        if (seq === loadSeq) loading.value = false
      }
    }

    /** Re-runs the list from the first page, e.g. after the search or status changes. */
    function reload(): Promise<void> {
      page.value = 0
      return load()
    }

    function setPage(next: number): Promise<void> {
      page.value = Math.min(Math.max(0, next), pageCount.value - 1)
      return load()
    }

    /** Owner options are best-effort: without `customers.read` the list shows raw IDs. */
    async function loadCustomers(): Promise<void> {
      try {
        customers.value = await service.customers()
      } catch {
        customers.value = []
      }
    }

    async function mutate<T>(action: () => Promise<T>): Promise<T> {
      saving.value = true
      error.value = null
      try {
        return await action()
      } catch (e) {
        error.value = errorMessage(e)
        throw e
      } finally {
        saving.value = false
      }
    }

    async function create(input: WorkspaceInput): Promise<Workspace> {
      const workspace = await mutate(() => service.create(input))
      selectedId.value = workspace.id
      await load()
      return workspace
    }

    async function update(id: string, input: WorkspaceUpdate): Promise<Workspace> {
      const updated = await mutate(() => service.update(id, input))
      const idx = workspaces.value.findIndex((w) => w.id === id)
      if (idx >= 0) workspaces.value[idx] = updated
      return updated
    }

    async function remove(id: string): Promise<void> {
      await mutate(() => service.remove(id))
      if (selectedId.value === id) selectedId.value = null
      await load()
    }

    function select(id: string | null): void {
      selectedId.value = id
    }

    function customerLabel(customerId: string): string {
      return customerById.value.get(customerId)?.username ?? customerId
    }

    return {
      workspaces,
      totalCount,
      query,
      status,
      page,
      pageSize,
      selectedId,
      loading,
      saving,
      error,
      customers,
      selected,
      pageCount,
      load,
      reload,
      setPage,
      loadCustomers,
      create,
      update,
      remove,
      select,
      customerLabel,
    }
  })
}

export const useWorkspacesStore = createWorkspacesStore()
