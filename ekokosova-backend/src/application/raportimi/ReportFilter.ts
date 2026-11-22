import type { PollutionType } from '../../domain/raportimi/PollutionType'
import type { ReportStatus } from '../../domain/shqyrtimi/ReportStatus'

export interface ReportFilter {
  municipality?: string
  type?: PollutionType
  page: number
  pageSize: number
}

export interface ReportQueryFilter extends ReportFilter {
  statuses: ReportStatus[]
}
