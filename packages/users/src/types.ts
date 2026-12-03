export type UserRole = 'admin' | 'manager' | 'operator' | 'viewer'
export type UserStatus = 'active' | 'invited' | 'suspended'

export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  role: UserRole
  status: UserStatus
  createdAt: string
}

export type UserInput = Omit<User, 'id' | 'createdAt'> & { createdAt?: string }

export const USER_ROLES: UserRole[] = ['admin', 'manager', 'operator', 'viewer']
export const USER_STATUSES: UserStatus[] = ['active', 'invited', 'suspended']

export function fullName(user: Pick<User, 'firstName' | 'lastName'>): string {
  return `${user.firstName} ${user.lastName}`.trim()
}
