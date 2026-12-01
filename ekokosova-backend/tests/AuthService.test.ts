import { AuthService, INVALID_CREDENTIALS } from '../src/application/common/AuthService'
import type { IPasswordHasher } from '../src/application/common/IPasswordHasher'
import type { AuthUser, ITokenService } from '../src/application/common/ITokenService'
import type { IUserRepository } from '../src/application/common/IUserRepository'
import { ConflictError, ForbiddenError, UnauthorizedError, ValidationError } from '../src/domain/common/errors'
import { User } from '../src/domain/common/User'
import { BcryptPasswordHasher } from '../src/infrastructure/common/BcryptPasswordHasher'

class FakeUsers implements IUserRepository {
  saved: User[] = []
  async findByEmail(email: string) {
    return this.saved.find((user) => user.email === email) ?? null
  }
  async add(user: User) {
    this.saved.push(user)
  }
}

const tokens: ITokenService = {
  sign: (user: AuthUser) => `token-${user.id}`,
  verify: () => null,
}

const hasher = new BcryptPasswordHasher(4)

function setup() {
  const users = new FakeUsers()
  return { users, service: new AuthService(users, hasher, tokens) }
}

const VALID = { name: 'Arta Krasniqi', email: 'Arta@Shembull.com', password: 'Gjelber#2026' }

describe('AuthService.register', () => {
  it('ruan përdoruesin me fjalëkalim të hash-uar dhe kthen token', async () => {
    const { users, service } = setup()

    const result = await service.register(VALID)

    expect(users.saved).toHaveLength(1)
    const saved = users.saved[0]
    expect(saved.email).toBe('arta@shembull.com')
    expect(saved.passwordHash).not.toBe(VALID.password)
    expect(saved.passwordHash).toMatch(/^\$2[aby]\$/)
    expect(await hasher.compare(VALID.password, saved.passwordHash)).toBe(true)
    expect(result.token).toBe(`token-${saved.id}`)
    expect(result.user).toEqual({ id: saved.id, name: 'Arta Krasniqi', email: 'arta@shembull.com', role: 'User' })
  })

  it('refuzon email-in jo valid', async () => {
    const { service } = setup()
    await expect(service.register({ ...VALID, email: 'arta@' })).rejects.toThrow(ValidationError)
  })

  it.each([
    ['i shkurtër', 'Gj#1a'],
    ['pa shkronjë të madhe', 'gjelber#2026'],
    ['pa shkronjë të vogël', 'GJELBER#2026'],
    ['pa numër', 'Gjelber#Kosova'],
    ['pa simbol', 'Gjelber2026'],
  ])('refuzon fjalëkalimin e dobët (%s)', async (_case, password) => {
    const { users, service } = setup()
    await expect(service.register({ ...VALID, password })).rejects.toThrow(ValidationError)
    expect(users.saved).toHaveLength(0)
  })

  it('refuzon email-in që ekziston', async () => {
    const { service } = setup()
    await service.register(VALID)
    await expect(service.register({ ...VALID, email: 'arta@shembull.com' })).rejects.toThrow(ConflictError)
  })
})

describe('AuthService.login', () => {
  it('kyç përdoruesin me kredenciale të sakta', async () => {
    const { service } = setup()
    const registered = await service.register(VALID)

    const result = await service.login({ email: ' ARTA@shembull.com ', password: VALID.password })

    expect(result.user.id).toBe(registered.user.id)
    expect(result.token).toBe(registered.token)
  })

  it('kthen të njëjtin mesazh për fjalëkalim të gabuar dhe email që nuk ekziston', async () => {
    const { service } = setup()
    await service.register(VALID)

    await expect(service.login({ email: VALID.email, password: 'Gabim#2026' })).rejects.toThrow(
      new UnauthorizedError(INVALID_CREDENTIALS),
    )
    await expect(service.login({ email: 'tjeter@shembull.com', password: VALID.password })).rejects.toThrow(
      new UnauthorizedError(INVALID_CREDENTIALS),
    )
  })

  it('refuzon llogarinë e çaktivizuar', async () => {
    const { users, service } = setup()
    const passwordHash = await hasher.hash(VALID.password)
    users.saved.push(
      new User({
        id: 'u1',
        name: 'Arta',
        email: 'arta@shembull.com',
        passwordHash,
        role: 'User',
        isActive: false,
        createdAt: new Date(),
      }),
    )

    await expect(service.login({ email: VALID.email, password: VALID.password })).rejects.toThrow(ForbiddenError)
  })
})
