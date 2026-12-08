<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Workspace, WorkspaceInput, WorkspaceUpdate } from '../types'
import { WORKSPACE_STATUS_FILTERS } from '../types'
import { useWorkspacesStore } from '../store'
import WorkspaceList from '../components/WorkspaceList.vue'
import WorkspaceForm from '../components/WorkspaceForm.vue'

const SEARCH_DEBOUNCE_MS = 300

const store = useWorkspacesStore()
const editing = ref<Workspace | null>(null)
const showForm = ref(false)

let searchTimer: ReturnType<typeof setTimeout> | undefined

onMounted(() => {
  void store.load()
  void store.loadCustomers()
})

onBeforeUnmount(() => clearTimeout(searchTimer))

watch(
  () => store.query,
  () => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => void store.reload(), SEARCH_DEBOUNCE_MS)
  },
)

watch(
  () => store.status,
  () => void store.reload(),
)

function startCreate(): void {
  editing.value = null
  showForm.value = true
}

function startEdit(workspace: Workspace): void {
  editing.value = workspace
  showForm.value = true
}

function closeForm(): void {
  showForm.value = false
  editing.value = null
}

async function onSubmit(input: WorkspaceInput): Promise<void> {
  try {
    if (editing.value) {
      const { name, position, isActive, properties, settings, customization } = input
      const changes: WorkspaceUpdate = {
        name,
        position,
        isActive,
        properties,
        settings,
        customization,
      }
      await store.update(editing.value.id, changes)
    } else {
      await store.create(input)
    }
    closeForm()
  } catch {
    // store.error is rendered above the form; keep the form open for correction.
  }
}

async function onRemove(workspace: Workspace): Promise<void> {
  if (!window.confirm(`Delete workspace "${workspace.name}"?`)) return
  try {
    await store.remove(workspace.id)
    if (editing.value?.id === workspace.id) closeForm()
  } catch {
    // Shown through store.error.
  }
}
</script>

<template>
  <section class="grid gap-4">
    <header>
      <h1 class="text-2xl font-bold text-foreground">Workspaces</h1>
      <p class="text-sm text-muted-foreground">
        {{ store.totalCount }} {{ store.totalCount === 1 ? 'workspace' : 'workspaces' }}
        <template v-if="store.status !== 'all'"> · {{ store.status }}</template>
      </p>
    </header>

    <div class="grid gap-4 rounded-xl border bg-card p-5 text-card-foreground shadow-sm">
      <div class="flex flex-wrap gap-2">
        <input
          v-model="store.query"
          type="search"
          placeholder="Search workspaces by name…"
          aria-label="Search workspaces"
          class="flex h-9 w-full max-w-sm rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        />
        <select
          v-model="store.status"
          aria-label="Filter by status"
          class="flex h-9 rounded-md border border-input bg-card px-3 py-1 text-sm capitalize shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <option v-for="option in WORKSPACE_STATUS_FILTERS" :key="option" :value="option">
            {{ option }}
          </option>
        </select>
        <button
          type="button"
          class="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input bg-card px-4 text-sm font-medium whitespace-nowrap shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground"
          :disabled="store.loading"
          @click="store.load()"
        >
          Refresh
        </button>
        <button
          type="button"
          class="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium whitespace-nowrap text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
          @click="startCreate"
        >
          New workspace
        </button>
      </div>

      <p
        v-if="store.error"
        role="alert"
        class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
      >
        {{ store.error }}
      </p>

      <WorkspaceForm
        v-if="showForm"
        :initial="editing"
        :customers="store.customers"
        :saving="store.saving"
        @submit="onSubmit"
        @cancel="closeForm"
      />
      <WorkspaceList
        :workspaces="store.workspaces"
        :selected-id="store.selectedId"
        :loading="store.loading"
        :customer-label="store.customerLabel"
        @select="store.select"
        @edit="startEdit"
        @remove="onRemove"
      />

      <nav
        v-if="store.pageCount > 1"
        class="flex items-center justify-end gap-2 text-sm text-muted-foreground"
        aria-label="Pagination"
      >
        <span>Page {{ store.page + 1 }} of {{ store.pageCount }}</span>
        <button
          type="button"
          class="inline-flex h-8 items-center justify-center rounded-md border border-input bg-card px-3 font-medium shadow-xs transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-50"
          :disabled="store.page === 0 || store.loading"
          @click="store.setPage(store.page - 1)"
        >
          Previous
        </button>
        <button
          type="button"
          class="inline-flex h-8 items-center justify-center rounded-md border border-input bg-card px-3 font-medium shadow-xs transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-50"
          :disabled="store.page >= store.pageCount - 1 || store.loading"
          @click="store.setPage(store.page + 1)"
        >
          Next
        </button>
      </nav>
    </div>
  </section>
</template>
