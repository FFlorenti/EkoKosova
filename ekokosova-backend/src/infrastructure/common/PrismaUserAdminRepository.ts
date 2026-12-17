import type { IUserAdminRepository } from '../../application/common/UserAdminService'
import type { UserRole } from '../../domain/common/UserRole'
import type { Database } from './prisma/prismaClient'

export class PrismaUserAdminRepository implements IUserAdminRepository {
  private db: Database

  constructor(db: Database) {
    this.db = db
  }

  list() {
    return this.db.user.findMany({
      where: { isActive: true },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    })
  }

  async findIdByEmail(email: string) {
    const user = await this.db.user.findUnique({ where: { email }, select: { id: true } })
    return user?.id ?? null
  }

  async update(id: string, data: { name?: string; email?: string; role?: UserRole }) {
    await this.db.user.update({ where: { id }, data })
  }

  async remove(id: string) {
    const user = await this.db.user.findUnique({
      where: { id },
      select: { _count: { select: { reports: true, statusChanges: true } } },
    })
    if (!user) return false

    if (user._count.reports || user._count.statusChanges) {
      await this.db.user.update({ where: { id }, data: { isActive: false } })
    } else {
      await this.db.user.delete({ where: { id } })
    }
    return true
  }
}