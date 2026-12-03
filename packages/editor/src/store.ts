import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useCanvas, type CanvasShape, type Point } from '@7dbuilder/canvas'
import type { EditorDocument, EditorTool } from './types'
import { TOOL_FILLS } from './types'

const HISTORY_LIMIT = 50

const seedShapes: CanvasShape[] = [
  {
    id: 'shape-room',
    kind: 'rect',
    x: 80,
    y: 60,
    width: 320,
    height: 220,
    fill: '#dbeafe',
    label: 'Room',
  },
  {
    id: 'shape-door',
    kind: 'rect',
    x: 220,
    y: 260,
    width: 60,
    height: 20,
    fill: '#f59e0b',
    label: 'Door',
  },
  {
    id: 'shape-label',
    kind: 'text',
    x: 96,
    y: 76,
    width: 120,
    height: 24,
    fill: '#1e293b',
    label: 'Living room',
  },
]

/**
 * Editor document store, built on the headless `@7dbuilder/canvas`
 * controller. Shape-adding and destructive actions push undo history;
 * transient updates (dragging, property tweaks) do not.
 */
export const useEditorStore = defineStore('editor', () => {
  const canvas = useCanvas(seedShapes.map((s) => ({ ...s })))
  const name = ref('Untitled project')
  const activeTool = ref<EditorTool>('select')
  const past = ref<string[]>([])
  const future = ref<string[]>([])

  const shapes = canvas.shapes
  const selectedId = canvas.selectedId
  const selected = canvas.selected
  const viewport = canvas.viewport
  const canUndo = computed(() => past.value.length > 0)
  const canRedo = computed(() => future.value.length > 0)

  function snapshot(): void {
    past.value.push(JSON.stringify(shapes.value))
    if (past.value.length > HISTORY_LIMIT) past.value.shift()
    future.value = []
  }

  function restore(json: string): void {
    shapes.value = JSON.parse(json) as CanvasShape[]
    canvas.select(null)
  }

  function undo(): void {
    const previous = past.value.pop()
    if (previous === undefined) return
    future.value.push(JSON.stringify(shapes.value))
    restore(previous)
  }

  function redo(): void {
    const next = future.value.pop()
    if (next === undefined) return
    past.value.push(JSON.stringify(shapes.value))
    restore(next)
  }

  function setTool(tool: EditorTool): void {
    activeTool.value = tool
  }

  /** Place a shape for the active tool at a world point. No-op for select/pan. */
  function addAt(point: Point): CanvasShape | null {
    const tool = activeTool.value
    if (tool === 'select' || tool === 'pan') return null
    snapshot()
    return canvas.addShape({
      kind: tool,
      x: point.x,
      y: point.y,
      width: tool === 'line' ? 120 : 120,
      height: tool === 'line' ? 0 : tool === 'text' ? 24 : 80,
      fill: TOOL_FILLS[tool],
      label: tool === 'text' ? 'Text' : undefined,
    })
  }

  function removeSelected(): void {
    if (!selectedId.value) return
    snapshot()
    canvas.removeShape(selectedId.value)
  }

  function clear(): void {
    if (shapes.value.length === 0) return
    snapshot()
    canvas.clear()
  }

  function toDocument(id = 'document-1'): EditorDocument {
    return {
      id,
      name: name.value,
      shapes: shapes.value.map((s) => ({ ...s })),
      viewport: { ...viewport.value },
      updatedAt: new Date().toISOString(),
    }
  }

  function loadDocument(doc: EditorDocument): void {
    name.value = doc.name
    shapes.value = doc.shapes.map((s) => ({ ...s }))
    viewport.value = { ...doc.viewport }
    canvas.select(null)
    past.value = []
    future.value = []
  }

  return {
    name,
    activeTool,
    shapes,
    selectedId,
    selected,
    viewport,
    canUndo,
    canRedo,
    setTool,
    addAt,
    removeSelected,
    clear,
    undo,
    redo,
    toDocument,
    loadDocument,
    select: canvas.select,
    updateShape: canvas.updateShape,
    zoomIn: canvas.zoomIn,
    zoomOut: canvas.zoomOut,
    panBy: canvas.panBy,
    resetViewport: canvas.resetViewport,
  }
})
