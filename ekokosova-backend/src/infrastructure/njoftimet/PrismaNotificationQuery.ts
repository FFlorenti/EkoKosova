import type { INotificationQuery } from '../../application/njoftimet/INotificationQuery'
import type { NotificationDto } from '../../application/njoftimet/NotificationDto'
import type { Database } from '../common/prisma/prismaClient'

export class PrismaNotificationQuery implements INotificationQuery {
  private db: Database

  constructor(db: Database) {
    this.db = db
  }

  async getForUser(userId: string, skip: number, take: number): Promise<NotificationDto[]> {
    const rows = await this.db.statusChange.findMany({
      where: { report: { userId }, changedById: { not: userId } },
      include: { report: { select: { title: true } } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip,
      take,
    })

    return rows.map((row) => ({
      id: row.id,
      reportId: row.reportId,
      reportTitle: row.report.title,
      from: row.fromStatus,
      to: row.toStatus,
      reason: row.reason,
      createdAt: row.createdAt.toISOString(),
    }))
  }
}
