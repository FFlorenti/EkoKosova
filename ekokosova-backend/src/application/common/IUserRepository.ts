import type { User } from '../../domain/common/User'

export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>
  add(user: User): Promise<void>
}
