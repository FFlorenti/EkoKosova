import type { User } from '../../domain/common/User'

export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>
  findById(id: string): Promise<User | null>
  add(user: User): Promise<void>
  updateName(id: string, name: string): Promise<void>
  updatePassword(id: string, passwordHash: string): Promise<void>
}
