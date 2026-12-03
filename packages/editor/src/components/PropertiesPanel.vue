<script setup lang="ts">
import type { CanvasShape } from '@7dbuilder/canvas'

defineProps<{ shape: CanvasShape | null }>()
const emit = defineEmits<{
  update: [id: string, patch: Partial<CanvasShape>]
  remove: []
}>()

function num(event: Event): number {
  return Number((event.target as HTMLInputElement).value)
}
</script>

<template>
  <aside class="grid min-w-48 content-start gap-2.5 rounded-xl border bg-card p-4 shadow-sm">
    <h2 class="font-semibold text-foreground">Properties</h2>
    <template v-if="shape">
      <p class="text-sm text-muted-foreground">{{ shape.kind }} · {{ shape.id }}</p>
      <label class="grid gap-1 text-sm font-medium text-foreground">
        Label
        <input
          class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          :value="shape.label ?? ''"
          @input="emit('update', shape.id, { label: ($event.target as HTMLInputElement).value })"
        />
      </label>
      <label
        >X
        <input
          class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          type="number"
          :value="shape.x"
          @change="emit('update', shape.id, { x: num($event) })"
      /></label>
      <label
        >Y
        <input
          class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          type="number"
          :value="shape.y"
          @change="emit('update', shape.id, { y: num($event) })"
      /></label>
      <label class="grid gap-1 text-sm font-medium text-foreground">
        Width
        <input
          class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          type="number"
          :value="shape.width"
          @change="emit('update', shape.id, { width: num($event) })"
        />
      </label>
      <label class="grid gap-1 text-sm font-medium text-foreground">
        Height
        <input
          class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          type="number"
          :value="shape.height"
          @change="emit('update', shape.id, { height: num($event) })"
        />
      </label>
      <label class="grid gap-1 text-sm font-medium text-foreground">
        Fill
        <input
          class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          type="color"
          :value="shape.fill"
          @input="emit('update', shape.id, { fill: ($event.target as HTMLInputElement).value })"
        />
      </label>
      <button
        type="button"
        class="inline-flex h-9 items-center justify-center rounded-md bg-destructive px-4 text-sm font-medium text-white transition-colors hover:bg-destructive/90"
        @click="emit('remove')"
      >
        Delete shape
      </button>
    </template>
    <p v-else class="text-sm text-muted-foreground">Select a shape to edit its properties.</p>
  </aside>
</template>
