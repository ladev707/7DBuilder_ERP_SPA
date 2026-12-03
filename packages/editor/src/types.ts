import type { CanvasShape, Viewport } from '@7dbuilder/canvas'

export type EditorTool = 'select' | 'pan' | 'rect' | 'circle' | 'line' | 'text'

export const EDITOR_TOOLS: EditorTool[] = ['select', 'pan', 'rect', 'circle', 'line', 'text']

export interface EditorDocument {
  id: string
  name: string
  shapes: CanvasShape[]
  viewport: Viewport
  updatedAt: string
}

export const TOOL_FILLS: Record<Exclude<EditorTool, 'select' | 'pan'>, string> = {
  rect: '#93c5fd',
  circle: '#86efac',
  line: '#1e293b',
  text: '#1e293b',
}
