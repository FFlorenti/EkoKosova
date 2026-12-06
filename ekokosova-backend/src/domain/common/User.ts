import { ValidationError } from './errors'
import type { UserRole } from './UserRole'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_LENGTH = 72

export interface RegisterUserInput {
  name: string
  email: string
  password: string
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function validateName(name: string): string {
  const trimmed = name?.trim() ?? ''
  if (trimmed.length < 2 || trimmed.length > 100) {
    throw new ValidationError('Emri duhet të ketë 2–100 karaktere.')
  }
  return trimmed
}

export function validatePassword(password: string): void {
  if (password.length < PASSWORD_MIN_LENGTH) {
    throw new ValidationError(`Fjalëkalimi duhet të ketë të paktën ${PASSWORD_MIN_LENGTH} karaktere.`)
  }
  if (Buffer.byteLength(password, 'utf8') > PASSWORD_MAX_LENGTH) {
    throw new ValidationError(`Fjalëkalimi mund të ketë deri në ${PASSWORD_MAX_LENGTH} karaktere.`)
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
    throw new ValidationError('Fjalëkalimi duhet të përmbajë shkronja të mëdha dhe të vogla.')
  }
  if (!/\d/.test(password)) {
    throw new ValidationError('Fjalëkalimi duhet të përmbajë të paktën një numër.')
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    throw new ValidationError('Fjalëkalimi duhet të përmbajë të paktën një simbol.')
  }
}

export class User {
  readonly id: string
  readonly name: string
  readonly email: string
  readonly passwordHash: string
  readonly role: UserRole
  readonly isActive: boolean
  readonly createdAt: Date

  constructor(props: {
    id: string
    name: string
    email: string
    passwordHash: string
    role: UserRole
    isActive: boolean
    createdAt: Date
  }) {
    this.id = props.id
    this.name = props.name
    this.email = props.email
    this.passwordHash = props.passwordHash
    this.role = props.role
    this.isActive = props.isActive
    this.createdAt = props.createdAt
  }

  static validateRegistration(input: RegisterUserInput): RegisterUserInput {
    const name = validateName(input.name)
    const email = normalizeEmail(input.email ?? '')
    const password = input.password ?? ''

    if (!EMAIL_PATTERN.test(email) || email.length > 254) {
      throw new ValidationError('Adresa e email-it nuk është valide.')
    }
    validatePassword(password)

    return { name, email, password }
  }

  static register(id: string, name: string, email: string, passwordHash: string): User {
    return new User({ id, name, email, passwordHash, role: 'User', isActive: true, createdAt: new Date() })
  }
}
