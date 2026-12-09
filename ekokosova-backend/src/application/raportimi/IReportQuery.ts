import type { PollutionReport } from '../../domain/raportimi/PollutionReport'

export interface IReportQuery {
  getById(id: string): Promise<PollutionReport | null>
  getOwnerId(id: string): Promise<string>
  save(report: PollutionReport): Promise<void>
}
