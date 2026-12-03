<script setup lang="ts">
import { useEditorStore } from '../store'
import EditorShell from '../components/EditorShell.vue'

const store = useEditorStore()
</script>

<template>
  <section class="grid gap-4">
    <header class="flex flex-wrap items-center gap-3">
      <h1 class="text-2xl font-bold text-foreground">Editor</h1>
      <input
        v-model="store.name"
        class="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 max-w-56"
        aria-label="Document name"
      />
      <span class="text-sm text-muted-foreground">{{ store.shapes.length }} shapes</span>
    </header>
    <EditorShell />
  </section>
</template>
