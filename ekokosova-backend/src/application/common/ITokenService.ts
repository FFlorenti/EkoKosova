import type { UserRole } from '../../domain/common/UserRole'

export interface AuthUser {
  id: string
  role: UserRole
}

export interface ITokenService {
  verify(token: string): AuthUser | null
}
