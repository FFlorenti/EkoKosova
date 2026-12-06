import { randomUUID } from 'node:crypto'
import { ConflictError, ForbiddenError, UnauthorizedError, ValidationError } from '../../domain/common/errors'
import {
  normalizeEmail,
  User,
  validateName,
  validatePassword,
  type RegisterUserInput,
} from '../../domain/common/User'
import type { UserRole } from '../../domain/common/UserRole'
import type { IPasswordHasher } from './IPasswordHasher'
import type { ITokenService } from './ITokenService'
import type { IUserRepository } from './IUserRepository'

export const INVALID_CREDENTIALS = 'Email-i ose fjalëkalimi është i gabuar.'

export interface LoginInput {
  email: string
  password: string
}

export interface AuthUserDto {
  id: string
  name: string
  email: string
  role: UserRole
}

export interface AuthResult {
  token: string
  user: AuthUserDto
}

export interface ChangePasswordInput {
  currentPassword: string
  newPassword: string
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

  async updateName(userId: string, name: string): Promise<AuthUserDto> {
    const newName = validateName(name)
    const user = await this.activeUser(userId)

    await this.users.updateName(user.id, newName)
    return { ...this.toDto(user), name: newName }
  }

  async changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
    const currentPassword = input.currentPassword ?? ''
    const newPassword = input.newPassword ?? ''
    const user = await this.activeUser(userId)

    if (!currentPassword || !(await this.hasher.compare(currentPassword, user.passwordHash))) {
      throw new ValidationError('Fjalëkalimi aktual është i gabuar.')
    }
    if (newPassword === currentPassword) {
      throw new ValidationError('Fjalëkalimi i ri duhet të jetë ndryshe nga ai aktual.')
    }
    validatePassword(newPassword)

    await this.users.updatePassword(user.id, await this.hasher.hash(newPassword))
  }

  private async activeUser(userId: string): Promise<User> {
    const user = await this.users.findById(userId)
    if (!user) {
      throw new UnauthorizedError('Duhet të kyçeni në llogarinë tuaj për të vazhduar.')
    }
    if (!user.isActive) {
      throw new ForbiddenError('Llogaria juaj është çaktivizuar.')
    }
    return user
  }

  private toDto(user: User): AuthUserDto {
    return { id: user.id, name: user.name, email: user.email, role: user.role }
  }

  private result(user: User): AuthResult {
    return {
      token: this.tokens.sign({ id: user.id, role: user.role }),
      user: this.toDto(user),
    }
  }
}
