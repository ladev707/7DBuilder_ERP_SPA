export type CustomerStatus = 'lead' | 'active' | 'inactive'

export interface Customer {
  id: string
  company: string
  contactName: string
  email: string
  phone?: string
  country: string
  vatId?: string
  status: CustomerStatus
  createdAt: string
}

export type CustomerInput = Omit<Customer, 'id' | 'createdAt'> & { createdAt?: string }

export const CUSTOMER_STATUSES: CustomerStatus[] = ['lead', 'active', 'inactive']
