import type { IUserRepository } from '../../application/common/IUserRepository'
import { User } from '../../domain/common/User'
import type { Database } from './prisma/prismaClient'

export class PrismaUserRepository implements IUserRepository {
  private db: Database

  constructor(db: Database) {
    this.db = db
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.db.user.findUnique({ where: { email } })
    return row ? new User(row) : null
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.db.user.findUnique({ where: { id } })
    return row ? new User(row) : null
  }

  async updateName(id: string, name: string): Promise<void> {
    await this.db.user.update({ where: { id }, data: { name } })
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.db.user.update({ where: { id }, data: { passwordHash } })
  }

  async add(user: User): Promise<void> {
    await this.db.user.create({
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        passwordHash: user.passwordHash,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
    })
  }
}
