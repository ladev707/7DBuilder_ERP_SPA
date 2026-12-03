import { describe, it, expect } from 'vitest'
import { useCanvas } from '../composables/useCanvas'

describe('useCanvas', () => {
  it('adds, selects and moves shapes', () => {
    const canvas = useCanvas()
    const shape = canvas.addShape({
      kind: 'rect',
      x: 10,
      y: 20,
      width: 100,
      height: 50,
      fill: '#f00',
    })
    expect(canvas.shapes.value).toHaveLength(1)
    expect(canvas.selectedId.value).toBe(shape.id)
    canvas.moveSelectedBy(5, -5)
    expect(canvas.selected.value).toMatchObject({ x: 15, y: 15 })
  })

  it('removes the selected shape and clears selection', () => {
    const canvas = useCanvas()
    const shape = canvas.addShape({
      kind: 'circle',
      x: 0,
      y: 0,
      width: 10,
      height: 10,
      fill: '#0f0',
    })
    canvas.removeShape(shape.id)
    expect(canvas.shapes.value).toHaveLength(0)
    expect(canvas.selectedId.value).toBeNull()
  })

  it('clamps zoom and converts screen to world coordinates', () => {
    const canvas = useCanvas([], { scale: 2, offsetX: 10, offsetY: 0 })
    canvas.setScale(100)
    expect(canvas.viewport.value.scale).toBe(4)
    canvas.setScale(2)
    expect(canvas.screenToWorld({ x: 110, y: 50 })).toEqual({ x: 50, y: 25 })
  })
})
