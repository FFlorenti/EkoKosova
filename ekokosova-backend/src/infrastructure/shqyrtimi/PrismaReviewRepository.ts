import type { IReviewRepository } from '../../application/shqyrtimi/IReviewRepository'
import type { StatusChangeDto } from '../../application/shqyrtimi/StatusChangeDto'
import { ConflictError } from '../../domain/common/errors'
import type { PollutionReport } from '../../domain/raportimi/PollutionReport'
import type { ReportStatus } from '../../domain/shqyrtimi/ReportStatus'
import type { StatusChange } from '../../domain/shqyrtimi/StatusChange'
import type { Database } from '../common/prisma/prismaClient'

export class PrismaReviewRepository implements IReviewRepository {
  private db: Database

  constructor(db: Database) {
    this.db = db
  }

  async saveChange(report: PollutionReport, change: StatusChange): Promise<void> {
    await this.db.$transaction(async (tx) => {
      // Kushti për statusin e vjetër ndalon dy administratorë ta ndryshojnë raportin njëkohësisht.
      const { count } = await tx.pollutionReport.updateMany({
        where: { id: report.id, status: change.from },
        data: { status: change.to },
      })
      if (count === 0) {
        throw new ConflictError('Raporti u ndryshua ndërkohë. Rifreskoni faqen dhe provoni përsëri.')
      }

      await tx.statusChange.create({
        data: {
          id: change.id,
          reportId: change.reportId,
          changedById: change.changedById,
          fromStatus: change.from,
          toStatus: change.to,
          reason: change.reason,
          createdAt: change.createdAt,
        },
      })
    })
  }

  async getHistory(reportId: string): Promise<StatusChangeDto[]> {
    const rows = await this.db.statusChange.findMany({
      where: { reportId },
      include: { changedBy: { select: { name: true } } },
      orderBy: { createdAt: 'asc' },
    })

    return rows.map((row) => ({
      id: row.id,
      from: row.fromStatus,
      to: row.toStatus,
      reason: row.reason,
      changedBy: row.changedBy.name,
      createdAt: row.createdAt.toISOString(),
    }))
  }

  async countByStatus(): Promise<Record<ReportStatus, number>> {
    const counts: Record<ReportStatus, number> = {
      Submitted: 0,
      UnderReview: 0,
      Verified: 0,
      Resolved: 0,
      Rejected: 0,
    }

    const groups = await this.db.pollutionReport.groupBy({ by: ['status'], _count: { _all: true } })
    for (const group of groups) {
      counts[group.status] = group._count._all
    }
    return counts
  }
}
