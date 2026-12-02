import type { PollutionReport } from '../../domain/raportimi/PollutionReport'
import type { ReportStatus } from '../../domain/shqyrtimi/ReportStatus'
import type { StatusChange } from '../../domain/shqyrtimi/StatusChange'
import type { StatusChangeDto } from './StatusChangeDto'

export interface IReviewRepository {
  saveChange(report: PollutionReport, change: StatusChange): Promise<void>
  getHistory(reportId: string): Promise<StatusChangeDto[]>
  countByStatus(): Promise<Record<ReportStatus, number>>
}
