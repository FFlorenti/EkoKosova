import type { ReportDto } from './ReportDto'
import type { ReportFilter } from './ReportFilter'
import type { SubmitReportCommand } from './SubmitReportCommand'

export interface IReportingService {
  submit(command: SubmitReportCommand): Promise<ReportDto>
  update(id: string, userId: string, title: string, description: string): Promise<ReportDto>
  remove(id: string, userId: string): Promise<void>
  getMine(userId: string): Promise<ReportDto[]>
  getPublic(filter: ReportFilter): Promise<ReportDto[]>
}
