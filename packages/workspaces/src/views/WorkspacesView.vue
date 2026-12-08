<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { Workspace, WorkspaceInput } from '../types'
import { useWorkspacesStore } from '../store'
import WorkspaceList from '../components/WorkspaceList.vue'
import WorkspaceForm from '../components/WorkspaceForm.vue'

const store = useWorkspacesStore()
const editing = ref<Workspace | null>(null)
const showForm = ref(false)

onMounted(() => {
  if (store.workspaces.length === 0) void store.load()
})

function startCreate(): void {
  editing.value = null
  showForm.value = true
}

function startEdit(workspace: Workspace): void {
  editing.value = workspace
  showForm.value = true
}

async function onSubmit(input: WorkspaceInput): Promise<void> {
  if (editing.value) await store.update(editing.value.id, input)
  else await store.create(input)
  showForm.value = false
  editing.value = null
}
</script>

<template>
  <section class="grid gap-4">
    <header>
      <h1 class="text-2xl font-bold text-foreground">Workspaces</h1>
      <p class="text-sm text-muted-foreground">
        {{ store.workspaces.length }} workspaces · {{ store.activeCount }} active
      </p>
    </header>

    <div class="grid gap-4 rounded-xl border bg-card p-5 text-card-foreground shadow-sm">
      <div class="flex flex-wrap gap-2">
        <input
          v-model="store.query"
          type="search"
          placeholder="Search workspaces…"
          aria-label="Search workspaces"
          class="flex h-9 w-full max-w-sm rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        />
        <button
          type="button"
          class="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium whitespace-nowrap text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
          @click="startCreate"
        >
          New workspace
        </button>
      </div>

      <WorkspaceForm
        v-if="showForm"
        :initial="editing"
        @submit="onSubmit"
        @cancel="showForm = false"
      />
      <WorkspaceList
        :workspaces="store.filtered"
        :selected-id="store.selectedId"
        @select="store.select"
        @edit="startEdit"
        @remove="store.remove"
      />
    </div>
  </section>
</template>
