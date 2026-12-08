import type { IReportRepository } from '../../application/raportimi/IReportRepository'
import { REPORT_PERIODS, type ReportQueryFilter } from '../../application/raportimi/ReportFilter'
import { Location } from '../../domain/raportimi/Location'
import { PollutionReport } from '../../domain/raportimi/PollutionReport'
import type { PollutionReport as ReportRecord, ReportImage as ImageRecord } from '../common/prisma/generated/client'
import type { Database } from '../common/prisma/prismaClient'

const DAY_MS = 24 * 60 * 60 * 1000

const WITH_IMAGES = { images: { orderBy: { position: 'asc' as const } } }

type ReportRow = ReportRecord & { images: ImageRecord[] }

export class PrismaReportRepository implements IReportRepository {
  private db: Database

  constructor(db: Database) {
    this.db = db
  }

  async add(report: PollutionReport): Promise<void> {
    await this.db.pollutionReport.create({
      data: {
        id: report.id,
        userId: report.userId,
        title: report.title,
        description: report.description,
        type: report.type,
        status: report.status,
        municipality: report.location.municipality,
        address: report.location.address,
        latitude: report.location.latitude,
        longitude: report.location.longitude,
        createdAt: report.createdAt,
        images: {
          create: report.images.map((image) => ({
            id: image.id,
            url: image.url,
            storageKey: image.storageKey,
            position: image.position,
          })),
        },
      },
    })
  }

  async getById(id: string): Promise<PollutionReport | null> {
    const row = await this.db.pollutionReport.findUnique({ where: { id }, include: WITH_IMAGES })
    return row ? toDomain(row) : null
  }

  async getByUser(userId: string): Promise<PollutionReport[]> {
    const rows = await this.db.pollutionReport.findMany({
      where: { userId },
      include: WITH_IMAGES,
      orderBy: { createdAt: 'desc' },
    })
    return rows.map(toDomain)
  }

  async query(filter: ReportQueryFilter): Promise<PollutionReport[]> {
    const since = filter.period ? new Date(Date.now() - REPORT_PERIODS[filter.period] * DAY_MS) : undefined
    const rows = await this.db.pollutionReport.findMany({
      where: {
        status: { in: filter.statuses },
        municipality: filter.municipality,
        type: filter.type,
        createdAt: since ? { gte: since } : undefined,
        OR: filter.search
          ? [
              { title: { contains: filter.search, mode: 'insensitive' } },
              { address: { contains: filter.search, mode: 'insensitive' } },
            ]
          : undefined,
      },
      include: WITH_IMAGES,
      orderBy: { createdAt: 'desc' },
      skip: (filter.page - 1) * filter.pageSize,
      take: filter.pageSize,
    })
    return rows.map(toDomain)
  }

  async update(report: PollutionReport): Promise<void> {
    await this.db.pollutionReport.update({
      where: { id: report.id },
      data: { title: report.title, description: report.description, status: report.status },
    })
  }

  async delete(id: string): Promise<void> {
    await this.db.pollutionReport.delete({ where: { id } })
  }
}

function toDomain(row: ReportRow): PollutionReport {
  return PollutionReport.restore({
    id: row.id,
    userId: row.userId,
    title: row.title,
    description: row.description,
    type: row.type,
    status: row.status,
    location: Location.restore({
      municipality: row.municipality,
      address: row.address,
      latitude: row.latitude,
      longitude: row.longitude,
    }),
    images: row.images,
    createdAt: row.createdAt,
  })
}
