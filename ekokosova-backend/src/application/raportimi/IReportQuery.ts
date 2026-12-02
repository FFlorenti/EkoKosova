import type { PollutionReport } from '../../domain/raportimi/PollutionReport'
import type { ReportQueryFilter } from './ReportFilter'

export interface IReportQuery {
  getById(id: string): Promise<PollutionReport | null>
  query(filter: ReportQueryFilter): Promise<PollutionReport[]>
  getOwnerId(id: string): Promise<string>
  save(report: PollutionReport): Promise<void>
}
