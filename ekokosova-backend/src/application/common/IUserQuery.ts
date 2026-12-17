import type { UserRole } from '../../domain/common/UserRole'

export interface UserListItem {
  id: string
  name: string
  email: string
  role: UserRole
  createdAt: Date
}

export interface IUserQuery {
  isActive(userId: string): Promise<boolean>
  list(): Promise<UserListItem[]>
}
