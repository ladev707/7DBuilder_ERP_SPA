export interface Point {
  x: number
  y: number
}

export type ShapeKind = 'rect' | 'circle' | 'line' | 'text'

export interface CanvasShape {
  id: string
  kind: ShapeKind
  x: number
  y: number
  width: number
  height: number
  fill: string
  label?: string
  rotation?: number
}

export type NewCanvasShape = Omit<CanvasShape, 'id'> & { id?: string }

export interface Viewport {
  scale: number
  offsetX: number
  offsetY: number
}

export const DEFAULT_VIEWPORT: Viewport = { scale: 1, offsetX: 0, offsetY: 0 }
