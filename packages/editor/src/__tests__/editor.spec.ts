import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useEditorStore } from '../store'

describe('editor store', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('places shapes with the active tool and supports undo/redo', () => {
    const store = useEditorStore()
    const initial = store.shapes.length
    store.setTool('rect')
    const shape = store.addAt({ x: 10, y: 20 })
    expect(shape).toMatchObject({ kind: 'rect', x: 10, y: 20 })
    expect(store.shapes).toHaveLength(initial + 1)
    expect(store.canUndo).toBe(true)

    store.undo()
    expect(store.shapes).toHaveLength(initial)
    expect(store.canRedo).toBe(true)

    store.redo()
    expect(store.shapes).toHaveLength(initial + 1)
  })

  it('does not place shapes with the select tool and deletes the selection', () => {
    const store = useEditorStore()
    expect(store.addAt({ x: 0, y: 0 })).toBeNull()
    store.setTool('text')
    const shape = store.addAt({ x: 5, y: 5 })
    expect(shape?.kind).toBe('text')
    expect(store.selectedId).toBe(shape?.id)
    store.removeSelected()
    expect(store.shapes.some((s) => s.id === shape?.id)).toBe(false)
    store.undo()
    expect(store.shapes.some((s) => s.id === shape?.id)).toBe(true)
  })

  it('serialises and restores a document', () => {
    const store = useEditorStore()
    store.name = 'Kitchen plan'
    const doc = store.toDocument('doc-9')
    expect(doc).toMatchObject({ id: 'doc-9', name: 'Kitchen plan' })
    store.clear()
    expect(store.shapes).toHaveLength(0)
    store.loadDocument(doc)
    expect(store.shapes.length).toBe(doc.shapes.length)
    expect(store.canUndo).toBe(false)
  })
})
