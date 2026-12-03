<script setup lang="ts">
import type { EditorTool } from '../types'
import { EDITOR_TOOLS } from '../types'

defineProps<{ tool: EditorTool; canUndo: boolean; canRedo: boolean; scale: number }>()
const emit = defineEmits<{
  tool: [tool: EditorTool]
  undo: []
  redo: []
  zoomIn: []
  zoomOut: []
  remove: []
  clear: []
}>()
</script>

<template>
  <div
    class="flex flex-wrap items-center gap-1.5 rounded-xl border bg-card p-2 shadow-sm"
    role="toolbar"
    aria-label="Editor tools"
  >
    <button
      v-for="t in EDITOR_TOOLS"
      :key="t"
      type="button"
      :class="
        t === tool
          ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
          : ''
      "
      class="inline-flex h-8 items-center justify-center gap-1.5 rounded-md px-2.5 text-sm font-medium whitespace-nowrap transition-colors hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 capitalize"
      @click="emit('tool', t)"
    >
      {{ t }}
    </button>
    <span class="h-5 w-px bg-border" aria-hidden="true" />
    <button
      type="button"
      class="inline-flex h-8 items-center justify-center gap-1.5 rounded-md px-2.5 text-sm font-medium whitespace-nowrap transition-colors hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50"
      :disabled="!canUndo"
      @click="emit('undo')"
    >
      Undo
    </button>
    <button
      type="button"
      class="inline-flex h-8 items-center justify-center gap-1.5 rounded-md px-2.5 text-sm font-medium whitespace-nowrap transition-colors hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50"
      :disabled="!canRedo"
      @click="emit('redo')"
    >
      Redo
    </button>
    <button
      type="button"
      class="inline-flex h-8 items-center justify-center gap-1.5 rounded-md px-2.5 text-sm font-medium whitespace-nowrap transition-colors hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50"
      @click="emit('zoomOut')"
    >
      −
    </button>
    <span class="min-w-12 text-center text-sm text-muted-foreground"
      >{{ Math.round(scale * 100) }}%</span
    >
    <button
      type="button"
      class="inline-flex h-8 items-center justify-center gap-1.5 rounded-md px-2.5 text-sm font-medium whitespace-nowrap transition-colors hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50"
      @click="emit('zoomIn')"
    >
      +
    </button>
    <span class="h-5 w-px bg-border" aria-hidden="true" />
    <button
      type="button"
      class="inline-flex h-8 items-center justify-center gap-1.5 rounded-md px-2.5 text-sm font-medium whitespace-nowrap transition-colors hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50"
      @click="emit('remove')"
    >
      Delete
    </button>
    <button
      type="button"
      class="inline-flex h-8 items-center justify-center gap-1.5 rounded-md px-2.5 text-sm font-medium whitespace-nowrap transition-colors hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50"
      @click="emit('clear')"
    >
      Clear
    </button>
  </div>
</template>
