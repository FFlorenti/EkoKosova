import type { PollutionReport } from '../../domain/raportimi/PollutionReport'
import type { ReportQueryFilter } from './ReportFilter'

export interface IReportRepository {
  add(report: PollutionReport): Promise<void>
  getById(id: string): Promise<PollutionReport | null>
  getByUser(userId: string): Promise<PollutionReport[]>
  query(filter: ReportQueryFilter): Promise<PollutionReport[]>
  update(report: PollutionReport): Promise<void>
  delete(id: string): Promise<void>
}
