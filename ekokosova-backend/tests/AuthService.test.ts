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
  async findById(id: string) {
    return this.saved.find((user) => user.id === id) ?? null
  }
  async add(user: User) {
    this.saved.push(user)
  }
  async updateName(id: string, name: string) {
    this.saved = this.saved.map((user) => (user.id === id ? new User({ ...user, name }) : user))
  }
  async updatePassword(id: string, passwordHash: string) {
    this.saved = this.saved.map((user) => (user.id === id ? new User({ ...user, passwordHash }) : user))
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

describe('AuthService.updateName', () => {
  it('ndryshon emrin e përdoruesit', async () => {
    const { users, service } = setup()
    const { user } = await service.register(VALID)

    const updated = await service.updateName(user.id, '  Arta K.  ')

    expect(updated).toEqual({ ...user, name: 'Arta K.' })
    expect(users.saved[0].name).toBe('Arta K.')
  })

  it('refuzon emrin shumë të shkurtër', async () => {
    const { service } = setup()
    const { user } = await service.register(VALID)

    await expect(service.updateName(user.id, 'A')).rejects.toThrow(ValidationError)
  })

  it('refuzon përdoruesin që nuk ekziston', async () => {
    const { service } = setup()
    await expect(service.updateName('nuk-ekziston', 'Arta')).rejects.toThrow(UnauthorizedError)
  })
})

describe('AuthService.changePassword', () => {
  it('ruan hash-in e ri dhe kyçja funksionon me fjalëkalimin e ri', async () => {
    const { users, service } = setup()
    const { user } = await service.register(VALID)
    const oldHash = users.saved[0].passwordHash

    await service.changePassword(user.id, { currentPassword: VALID.password, newPassword: 'Lumi#Ibri2027' })

    expect(users.saved[0].passwordHash).not.toBe(oldHash)
    expect(users.saved[0].passwordHash).toMatch(/^\$2[aby]\$/)
    await expect(service.login({ email: VALID.email, password: 'Lumi#Ibri2027' })).resolves.toBeDefined()
    await expect(service.login({ email: VALID.email, password: VALID.password })).rejects.toThrow(UnauthorizedError)
  })

  it('refuzon fjalëkalimin aktual të gabuar', async () => {
    const { users, service } = setup()
    const { user } = await service.register(VALID)
    const oldHash = users.saved[0].passwordHash

    await expect(
      service.changePassword(user.id, { currentPassword: 'Gabim#2026', newPassword: 'Lumi#Ibri2027' }),
    ).rejects.toThrow(new ValidationError('Fjalëkalimi aktual është i gabuar.'))
    expect(users.saved[0].passwordHash).toBe(oldHash)
  })

  it('refuzon fjalëkalimin e ri të dobët', async () => {
    const { service } = setup()
    const { user } = await service.register(VALID)

    await expect(
      service.changePassword(user.id, { currentPassword: VALID.password, newPassword: 'lumi2027' }),
    ).rejects.toThrow(ValidationError)
  })

  it('refuzon fjalëkalimin e ri të njëjtë me atë aktual', async () => {
    const { service } = setup()
    const { user } = await service.register(VALID)

    await expect(
      service.changePassword(user.id, { currentPassword: VALID.password, newPassword: VALID.password }),
    ).rejects.toThrow(ValidationError)
  })
})
