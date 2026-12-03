import type { Customer, CustomerInput } from './types'

export const seedCustomers: Customer[] = [
  {
    id: 'customer-1',
    company: 'Acme Construction',
    contactName: 'Alice Martin',
    email: 'alice@acme.example',
    country: 'France',
    status: 'active',
    createdAt: '2026-01-08T09:00:00.000Z',
  },
  {
    id: 'customer-2',
    company: 'BuildRight GmbH',
    contactName: 'Bob Weber',
    email: 'bob@buildright.example',
    country: 'Germany',
    status: 'lead',
    createdAt: '2026-01-20T09:00:00.000Z',
  },
  {
    id: 'customer-3',
    company: 'Casa Nova',
    contactName: 'Carmen Ruiz',
    email: 'carmen@casanova.example',
    country: 'Spain',
    status: 'active',
    createdAt: '2026-02-03T09:00:00.000Z',
  },
]

let seq = seedCustomers.length

/**
 * In-memory customers repository. Swap the internals for HTTP calls
 * (same async signatures) when a backend is available.
 */
export function createCustomersService(initial: Customer[] = seedCustomers) {
  let customers: Customer[] = initial.map((c) => ({ ...c }))

  return {
    async list(): Promise<Customer[]> {
      return customers.map((c) => ({ ...c }))
    },
    async get(id: string): Promise<Customer | undefined> {
      const found = customers.find((c) => c.id === id)
      return found ? { ...found } : undefined
    },
    async create(input: CustomerInput): Promise<Customer> {
      seq += 1
      const customer: Customer = {
        ...input,
        id: `customer-${seq}`,
        createdAt: input.createdAt ?? new Date().toISOString(),
      }
      customers.push(customer)
      return { ...customer }
    },
    async update(id: string, input: Partial<CustomerInput>): Promise<Customer | undefined> {
      const customer = customers.find((c) => c.id === id)
      if (!customer) return undefined
      Object.assign(customer, input)
      return { ...customer }
    },
    async remove(id: string): Promise<boolean> {
      const before = customers.length
      customers = customers.filter((c) => c.id !== id)
      return customers.length < before
    },
    async search(query: string): Promise<Customer[]> {
      const q = query.trim().toLowerCase()
      if (!q) return this.list()
      return customers.filter((c) =>
        [c.company, c.contactName, c.email, c.country, c.status].some((v) =>
          v.toLowerCase().includes(q),
        ),
      )
    },
  }
}

export type CustomersService = ReturnType<typeof createCustomersService>

/** Shared instance used by the Pinia store by default. */
export const customersService = createCustomersService()
