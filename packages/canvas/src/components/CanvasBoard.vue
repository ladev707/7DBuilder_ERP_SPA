<script setup lang="ts">
import { ref } from 'vue'
import type { CanvasShape, Viewport } from '../types'

const props = withDefaults(
  defineProps<{
    shapes: CanvasShape[]
    selectedId?: string | null
    viewport?: Viewport
    width?: number
    height?: number
    grid?: boolean
  }>(),
  {
    selectedId: null,
    viewport: () => ({ scale: 1, offsetX: 0, offsetY: 0 }),
    width: 800,
    height: 600,
    grid: true,
  },
)

const emit = defineEmits<{
  select: [id: string | null]
  update: [id: string, patch: Partial<CanvasShape>]
  /** Click on empty board area, in world coordinates. */
  boardClick: [point: { x: number; y: number }]
}>()

const svgRef = ref<SVGSVGElement | null>(null)
const drag = ref<{ id: string; lastX: number; lastY: number } | null>(null)

function toWorld(event: PointerEvent): { x: number; y: number } {
  const rect = svgRef.value?.getBoundingClientRect()
  if (!rect) return { x: event.clientX, y: event.clientY }
  const sx = ((event.clientX - rect.left) / rect.width) * props.width
  const sy = ((event.clientY - rect.top) / rect.height) * props.height
  return {
    x: Math.round(((sx - props.viewport.offsetX) / props.viewport.scale) * 100) / 100,
    y: Math.round(((sy - props.viewport.offsetY) / props.viewport.scale) * 100) / 100,
  }
}

function onShapePointerDown(event: PointerEvent, shape: CanvasShape): void {
  emit('select', shape.id)
  const p = toWorld(event)
  drag.value = { id: shape.id, lastX: p.x, lastY: p.y }
  ;(event.target as Element).setPointerCapture?.(event.pointerId)
}

function onPointerMove(event: PointerEvent): void {
  if (!drag.value) return
  const shape = props.shapes.find((s) => s.id === drag.value!.id)
  if (!shape) return
  const p = toWorld(event)
  emit('update', shape.id, {
    x: shape.x + (p.x - drag.value.lastX),
    y: shape.y + (p.y - drag.value.lastY),
  })
  drag.value = { id: shape.id, lastX: p.x, lastY: p.y }
}

function onPointerUp(): void {
  drag.value = null
}

function onBoardClick(event: MouseEvent): void {
  emit('select', null)
  emit('boardClick', toWorld(event as PointerEvent))
}
</script>

<template>
  <svg
    ref="svgRef"
    class="h-auto w-full touch-none rounded-xl border bg-white shadow-sm"
    :viewBox="`0 0 ${width} ${height}`"
    role="application"
    aria-label="Canvas board"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
  >
    <defs>
      <pattern id="canvas-grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e5e7eb" stroke-width="0.5" />
      </pattern>
    </defs>
    <rect
      :width="width"
      :height="height"
      :fill="grid ? 'url(#canvas-grid)' : 'transparent'"
      @click="onBoardClick"
    />
    <g :transform="`translate(${viewport.offsetX} ${viewport.offsetY}) scale(${viewport.scale})`">
      <template v-for="shape in shapes" :key="shape.id">
        <rect
          v-if="shape.kind === 'rect'"
          :x="shape.x"
          :y="shape.y"
          :width="shape.width"
          :height="shape.height"
          :fill="shape.fill"
          :stroke="shape.id === selectedId ? '#ea580c' : 'none'"
          stroke-width="2"
          class="cursor-move"
          @pointerdown="onShapePointerDown($event, shape)"
        />
        <ellipse
          v-else-if="shape.kind === 'circle'"
          :cx="shape.x + shape.width / 2"
          :cy="shape.y + shape.height / 2"
          :rx="shape.width / 2"
          :ry="shape.height / 2"
          :fill="shape.fill"
          :stroke="shape.id === selectedId ? '#ea580c' : 'none'"
          stroke-width="2"
          class="cursor-move"
          @pointerdown="onShapePointerDown($event, shape)"
        />
        <line
          v-else-if="shape.kind === 'line'"
          :x1="shape.x"
          :y1="shape.y"
          :x2="shape.x + shape.width"
          :y2="shape.y + shape.height"
          :stroke="shape.fill"
          stroke-width="3"
          class="cursor-move"
          @pointerdown="onShapePointerDown($event, shape)"
        />
        <text
          v-else
          :x="shape.x"
          :y="shape.y + 16"
          :fill="shape.fill"
          font-size="16"
          class="cursor-move"
          @pointerdown="onShapePointerDown($event, shape)"
        >
          {{ shape.label ?? 'Text' }}
        </text>
      </template>
    </g>
  </svg>
</template>
