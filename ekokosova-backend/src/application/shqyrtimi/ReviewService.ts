import { randomUUID } from 'node:crypto'
import { ForbiddenError, NotFoundError, ValidationError } from '../../domain/common/errors'
import { REPORT_STATUSES, type ReportStatus } from '../../domain/shqyrtimi/ReportStatus'
import { StatusChange } from '../../domain/shqyrtimi/StatusChange'
import type { AuthUser } from '../common/ITokenService'
import type { IUserQuery } from '../common/IUserQuery'
import type { IReportQuery } from '../raportimi/IReportQuery'
import { toReportDto, type ReportDto } from '../raportimi/ReportDto'
import type { IReviewRepository } from './IReviewRepository'
import type { ReviewFilter } from './ReviewFilter'
import type { StatusChangeDto } from './StatusChangeDto'

export class ReviewService {
  private reports: IReportQuery
  private reviews: IReviewRepository
  private users: IUserQuery

  constructor(reports: IReportQuery, reviews: IReviewRepository, users: IUserQuery) {
    this.reports = reports
    this.reviews = reviews
    this.users = users
  }

  async getReports({ status, ...filter }: ReviewFilter): Promise<ReportDto[]> {
    if (filter.pageSize < 1 || filter.pageSize > 100) {
      throw new ValidationError('pageSize duhet të jetë mes 1 dhe 100.')
    }
    if (filter.page < 1) {
      throw new ValidationError('page duhet të jetë 1 ose më shumë.')
    }

    const reports = await this.reports.query({ ...filter, statuses: status ? [status] : [...REPORT_STATUSES] })
    return reports.map(toReportDto)
  }

  getCounts(): Promise<Record<ReportStatus, number>> {
    return this.reviews.countByStatus()
  }

  async changeStatus(reportId: string, adminId: string, to: ReportStatus, reason: string): Promise<ReportDto> {
    if (!(await this.users.isActive(adminId))) {
      throw new ForbiddenError('Llogaria juaj nuk është aktive.')
    }

    const report = await this.findReport(reportId)
    const change = StatusChange.create({
      id: randomUUID(),
      reportId: report.id,
      changedById: adminId,
      from: report.status,
      to,
      reason,
    })

    report.changeStatus(to)
    await this.reviews.saveChange(report, change)

    return toReportDto(report)
  }

  async getHistory(reportId: string, user: AuthUser): Promise<StatusChangeDto[]> {
    const report = await this.findReport(reportId)
    if (user.role !== 'Admin' && !report.isOwnedBy(user.id)) {
      throw new ForbiddenError('Nuk keni leje për këtë raport.')
    }
    return this.reviews.getHistory(report.id)
  }

  private async findReport(id: string) {
    const report = await this.reports.getById(id)
    if (!report) throw new NotFoundError('Raporti nuk u gjet.')
    return report
  }
}
