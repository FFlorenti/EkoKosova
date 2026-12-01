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
