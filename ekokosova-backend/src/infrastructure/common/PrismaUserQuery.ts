import type { IUserQuery } from '../../application/common/IUserQuery'
import type { Database } from './prisma/prismaClient'

export class PrismaUserQuery implements IUserQuery {
  private db: Database

  constructor(db: Database) {
    this.db = db
  }

  async isActive(userId: string): Promise<boolean> {
    const user = await this.db.user.findUnique({
      where: { id: userId },
      select: { isActive: true },
    })
    return user?.isActive === true
  }
}
