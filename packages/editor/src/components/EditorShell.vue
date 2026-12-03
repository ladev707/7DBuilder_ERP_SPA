<script setup lang="ts">
import { CanvasBoard } from '@7dbuilder/canvas'
import { useEditorStore } from '../store'
import EditorToolbar from './EditorToolbar.vue'
import PropertiesPanel from './PropertiesPanel.vue'

const store = useEditorStore()
</script>

<template>
  <div class="grid gap-3">
    <EditorToolbar
      :tool="store.activeTool"
      :can-undo="store.canUndo"
      :can-redo="store.canRedo"
      :scale="store.viewport.scale"
      @tool="store.setTool"
      @undo="store.undo"
      @redo="store.redo"
      @zoom-in="store.zoomIn"
      @zoom-out="store.zoomOut"
      @remove="store.removeSelected"
      @clear="store.clear"
    />
    <div class="grid items-start gap-4 lg:grid-cols-[1fr_auto]">
      <CanvasBoard
        :shapes="store.shapes"
        :selected-id="store.selectedId"
        :viewport="store.viewport"
        @select="store.select"
        @update="store.updateShape"
        @board-click="store.addAt"
      />
      <PropertiesPanel
        :shape="store.selected"
        @update="store.updateShape"
        @remove="store.removeSelected"
      />
    </div>
    <p class="text-sm text-muted-foreground">
      Tool: <strong>{{ store.activeTool }}</strong> — pick a shape tool, then click the board to
      place it. Drag shapes to move them.
    </p>
  </div>
</template>
