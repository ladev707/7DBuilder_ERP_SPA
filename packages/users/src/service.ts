import type { User, UserInput } from './types'

export const seedUsers: User[] = [
  {
    id: 'user-1',
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@7dbuilder.example',
    role: 'admin',
    status: 'active',
    createdAt: '2026-01-05T09:00:00.000Z',
  },
  {
    id: 'user-2',
    firstName: 'Alan',
    lastName: 'Turing',
    email: 'alan@7dbuilder.example',
    role: 'manager',
    status: 'active',
    createdAt: '2026-01-12T09:00:00.000Z',
  },
  {
    id: 'user-3',
    firstName: 'Grace',
    lastName: 'Hopper',
    email: 'grace@7dbuilder.example',
    role: 'operator',
    status: 'invited',
    createdAt: '2026-02-01T09:00:00.000Z',
  },
]

let seq = seedUsers.length

/**
 * In-memory users repository. Swap the internals for HTTP calls
 * (same async signatures) when a backend is available.
 */
export function createUsersService(initial: User[] = seedUsers) {
  let users: User[] = initial.map((u) => ({ ...u }))

  return {
    async list(): Promise<User[]> {
      return users.map((u) => ({ ...u }))
    },
    async get(id: string): Promise<User | undefined> {
      const found = users.find((u) => u.id === id)
      return found ? { ...found } : undefined
    },
    async create(input: UserInput): Promise<User> {
      seq += 1
      const user: User = {
        ...input,
        id: `user-${seq}`,
        createdAt: input.createdAt ?? new Date().toISOString(),
      }
      users.push(user)
      return { ...user }
    },
    async update(id: string, input: Partial<UserInput>): Promise<User | undefined> {
      const user = users.find((u) => u.id === id)
      if (!user) return undefined
      Object.assign(user, input)
      return { ...user }
    },
    async remove(id: string): Promise<boolean> {
      const before = users.length
      users = users.filter((u) => u.id !== id)
      return users.length < before
    },
    async search(query: string): Promise<User[]> {
      const q = query.trim().toLowerCase()
      if (!q) return this.list()
      return users.filter((u) =>
        [u.firstName, u.lastName, u.email, u.role, u.status].some((v) =>
          v.toLowerCase().includes(q),
        ),
      )
    },
  }
}

export type UsersService = ReturnType<typeof createUsersService>

/** Shared instance used by the Pinia store by default. */
export const usersService = createUsersService()
