<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { Workspace, WorkspaceInput } from '../types'
import { WORKSPACE_STATUSES } from '../types'

const props = defineProps<{ initial?: Workspace | null }>()
const emit = defineEmits<{ submit: [input: WorkspaceInput]; cancel: [] }>()

const form = reactive<WorkspaceInput>({
  name: '',
  code: '',
  description: '',
  ownerName: '',
  location: '',
  status: 'draft',
})

watch(
  () => props.initial,
  (workspace) => {
    Object.assign(form, {
      name: workspace?.name ?? '',
      code: workspace?.code ?? '',
      description: workspace?.description ?? '',
      ownerName: workspace?.ownerName ?? '',
      location: workspace?.location ?? '',
      status: workspace?.status ?? 'draft',
    })
  },
  { immediate: true },
)
</script>

<template>
  <form
    class="grid max-w-md gap-3 rounded-xl border bg-card p-5 shadow-sm"
    @submit.prevent="emit('submit', { ...form })"
  >
    <label class="grid gap-1.5 text-sm font-medium text-foreground"
      >Name
      <input
        class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        v-model="form.name"
        required
    /></label>
    <label class="grid gap-1.5 text-sm font-medium text-foreground"
      >Code
      <input
        class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        v-model="form.code"
        required
    /></label>
    <label class="grid gap-1.5 text-sm font-medium text-foreground"
      >Description
      <input
        class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        v-model="form.description"
    /></label>
    <label class="grid gap-1.5 text-sm font-medium text-foreground"
      >Owner
      <input
        class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        v-model="form.ownerName"
        required
    /></label>
    <label class="grid gap-1.5 text-sm font-medium text-foreground"
      >Location
      <input
        class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        v-model="form.location"
        required
    /></label>
    <label class="grid gap-1.5 text-sm font-medium text-foreground">
      Status
      <select
        class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        v-model="form.status"
      >
        <option v-for="status in WORKSPACE_STATUSES" :key="status" :value="status">
          {{ status }}
        </option>
      </select>
    </label>
    <div class="flex gap-2">
      <button
        type="submit"
        class="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium whitespace-nowrap text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
      >
        {{ initial ? 'Save workspace' : 'Create workspace' }}
      </button>
      <button
        type="button"
        class="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-input bg-card px-4 text-sm font-medium whitespace-nowrap shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground"
        @click="emit('cancel')"
      >
        Cancel
      </button>
    </div>
  </form>
</template>
