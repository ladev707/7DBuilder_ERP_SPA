import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { Workspace, WorkspaceInput } from './types'
import { workspacesService, type WorkspacesService } from './service'

export function createWorkspacesStore(service: WorkspacesService = workspacesService) {
  return defineStore('workspaces', () => {
    const workspaces = ref<Workspace[]>([])
    const query = ref('')
    const selectedId = ref<string | null>(null)
    const loading = ref(false)

    const filtered = computed(() => {
      const q = query.value.trim().toLowerCase()
      if (!q) return workspaces.value
      return workspaces.value.filter((w) =>
        [w.name, w.code, w.ownerName, w.location, w.status, w.description ?? ''].some((v) =>
          v.toLowerCase().includes(q),
        ),
      )
    })
    const selected = computed(() => workspaces.value.find((w) => w.id === selectedId.value) ?? null)
    const activeCount = computed(() => workspaces.value.filter((w) => w.status === 'active').length)

    async function load(): Promise<void> {
      loading.value = true
      try {
        workspaces.value = await service.list()
      } finally {
        loading.value = false
      }
    }

    async function create(input: WorkspaceInput): Promise<Workspace> {
      const workspace = await service.create(input)
      workspaces.value.push(workspace)
      selectedId.value = workspace.id
      return workspace
    }

    async function update(id: string, input: Partial<WorkspaceInput>): Promise<void> {
      const updated = await service.update(id, input)
      if (!updated) return
      const idx = workspaces.value.findIndex((w) => w.id === id)
      if (idx >= 0) workspaces.value[idx] = updated
    }

    async function remove(id: string): Promise<void> {
      if (await service.remove(id)) {
        workspaces.value = workspaces.value.filter((w) => w.id !== id)
        if (selectedId.value === id) selectedId.value = null
      }
    }

    function select(id: string | null): void {
      selectedId.value = id
    }

    return {
      workspaces,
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

export const useWorkspacesStore = createWorkspacesStore()
