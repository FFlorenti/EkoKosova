import { randomUUID } from 'node:crypto'
import { ConflictError, ForbiddenError, UnauthorizedError } from '../../domain/common/errors'
import { normalizeEmail, User, type RegisterUserInput } from '../../domain/common/User'
import type { UserRole } from '../../domain/common/UserRole'
import type { IPasswordHasher } from './IPasswordHasher'
import type { ITokenService } from './ITokenService'
import type { IUserRepository } from './IUserRepository'

export const INVALID_CREDENTIALS = 'Email-i ose fjalëkalimi është i gabuar.'

export interface LoginInput {
  email: string
  password: string
}

export interface AuthResult {
  token: string
  user: { id: string; name: string; email: string; role: UserRole }
}

export class AuthService {
  private users: IUserRepository
  private hasher: IPasswordHasher
  private tokens: ITokenService

  constructor(users: IUserRepository, hasher: IPasswordHasher, tokens: ITokenService) {
    this.users = users
    this.hasher = hasher
    this.tokens = tokens
  }

  async register(input: RegisterUserInput): Promise<AuthResult> {
    const { name, email, password } = User.validateRegistration(input)

    if (await this.users.findByEmail(email)) {
      throw new ConflictError('Ekziston tashmë një llogari me këtë email.')
    }

    const passwordHash = await this.hasher.hash(password)
    const user = User.register(randomUUID(), name, email, passwordHash)
    await this.users.add(user)

    return this.result(user)
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const email = normalizeEmail(input.email ?? '')
    const password = input.password ?? ''

    if (!email || !password) {
      throw new UnauthorizedError(INVALID_CREDENTIALS)
    }

    const user = await this.users.findByEmail(email)
    const valid = user ? await this.hasher.compare(password, user.passwordHash) : false

    if (!user || !valid) {
      throw new UnauthorizedError(INVALID_CREDENTIALS)
    }
    if (!user.isActive) {
      throw new ForbiddenError('Llogaria juaj është çaktivizuar.')
    }

    return this.result(user)
  }

  private result(user: User): AuthResult {
    return {
      token: this.tokens.sign({ id: user.id, role: user.role }),
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    }
  }
}
