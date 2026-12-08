import type { Workspace, WorkspaceInput } from './types'

export const seedWorkspaces: Workspace[] = [
  {
    id: 'workspace-1',
    name: 'HQ Operations',
    code: 'HQ-OPS',
    description: 'Central planning and coordination workspace.',
    ownerName: 'Alice Martin',
    location: 'Paris, France',
    status: 'active',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'workspace-2',
    name: 'Riverside Tower',
    code: 'RIV-TWR',
    description: 'Site delivery workspace for Riverside Tower.',
    ownerName: 'Bob Weber',
    location: 'Berlin, Germany',
    status: 'active',
    createdAt: '2026-01-22T09:00:00.000Z',
  },
  {
    id: 'workspace-3',
    name: 'Casa Nova Pilot',
    code: 'CASA-PI',
    ownerName: 'Carmen Ruiz',
    location: 'Madrid, Spain',
    status: 'draft',
    createdAt: '2026-02-05T09:00:00.000Z',
  },
]

let seq = seedWorkspaces.length

/**
 * In-memory workspaces repository. Swap the internals for HTTP calls
 * (same async signatures) when a backend is available.
 */
export function createWorkspacesService(initial: Workspace[] = seedWorkspaces) {
  let workspaces: Workspace[] = initial.map((w) => ({ ...w }))

  return {
    async list(): Promise<Workspace[]> {
      return workspaces.map((w) => ({ ...w }))
    },
    async get(id: string): Promise<Workspace | undefined> {
      const found = workspaces.find((w) => w.id === id)
      return found ? { ...found } : undefined
    },
    async create(input: WorkspaceInput): Promise<Workspace> {
      seq += 1
      const workspace: Workspace = {
        ...input,
        id: `workspace-${seq}`,
        createdAt: input.createdAt ?? new Date().toISOString(),
      }
      workspaces.push(workspace)
      return { ...workspace }
    },
    async update(id: string, input: Partial<WorkspaceInput>): Promise<Workspace | undefined> {
      const workspace = workspaces.find((w) => w.id === id)
      if (!workspace) return undefined
      Object.assign(workspace, input)
      return { ...workspace }
    },
    async remove(id: string): Promise<boolean> {
      const before = workspaces.length
      workspaces = workspaces.filter((w) => w.id !== id)
      return workspaces.length < before
    },
    async search(query: string): Promise<Workspace[]> {
      const q = query.trim().toLowerCase()
      if (!q) return this.list()
      return workspaces.filter((w) =>
        [w.name, w.code, w.ownerName, w.location, w.status, w.description ?? ''].some((v) =>
          v.toLowerCase().includes(q),
        ),
      )
    },
  }
}

export type WorkspacesService = ReturnType<typeof createWorkspacesService>

/** Shared instance used by the Pinia store by default. */
export const workspacesService = createWorkspacesService()
