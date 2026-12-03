import { computed, ref } from 'vue'
import type { CanvasShape, NewCanvasShape, Point, Viewport } from '../types'
import { DEFAULT_VIEWPORT } from '../types'

let seq = 0
export function createShapeId(): string {
  seq += 1
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `shape-${Date.now()}-${seq}`
}

/** Headless canvas state: shapes, selection and viewport. Rendering lives in `CanvasBoard`. */
export function useCanvas(initialShapes: CanvasShape[] = [], initialViewport?: Partial<Viewport>) {
  const shapes = ref<CanvasShape[]>([...initialShapes])
  const selectedId = ref<string | null>(null)
  const viewport = ref<Viewport>({ ...DEFAULT_VIEWPORT, ...initialViewport })

  const selected = computed(() => shapes.value.find((s) => s.id === selectedId.value) ?? null)

  function addShape(input: NewCanvasShape): CanvasShape {
    const shape: CanvasShape = { ...input, id: input.id ?? createShapeId() }
    shapes.value.push(shape)
    selectedId.value = shape.id
    return shape
  }

  function updateShape(id: string, patch: Partial<CanvasShape>): void {
    const shape = shapes.value.find((s) => s.id === id)
    if (shape) Object.assign(shape, patch)
  }

  function removeShape(id: string): void {
    shapes.value = shapes.value.filter((s) => s.id !== id)
    if (selectedId.value === id) selectedId.value = null
  }

  function select(id: string | null): void {
    selectedId.value = id !== null && shapes.value.some((s) => s.id === id) ? id : null
  }

  function moveSelectedBy(dx: number, dy: number): void {
    if (!selected.value) return
    selected.value.x += dx
    selected.value.y += dy
  }

  function setScale(scale: number): void {
    viewport.value.scale = Math.min(4, Math.max(0.25, scale))
  }

  function zoomIn(): void {
    setScale(viewport.value.scale * 1.1)
  }

  function zoomOut(): void {
    setScale(viewport.value.scale / 1.1)
  }

  function panBy(dx: number, dy: number): void {
    viewport.value.offsetX += dx
    viewport.value.offsetY += dy
  }

  function resetViewport(): void {
    viewport.value = { ...DEFAULT_VIEWPORT }
  }

  /** Convert screen (SVG element) coordinates into world coordinates. */
  function screenToWorld(point: Point): Point {
    return {
      x: Math.round(((point.x - viewport.value.offsetX) / viewport.value.scale) * 100) / 100,
      y: Math.round(((point.y - viewport.value.offsetY) / viewport.value.scale) * 100) / 100,
    }
  }

  function clear(): void {
    shapes.value = []
    selectedId.value = null
  }

  return {
    shapes,
    selectedId,
    selected,
    viewport,
    addShape,
    updateShape,
    removeShape,
    select,
    moveSelectedBy,
    setScale,
    zoomIn,
    zoomOut,
    panBy,
    resetViewport,
    screenToWorld,
    clear,
  }
}

export type CanvasController = ReturnType<typeof useCanvas>
