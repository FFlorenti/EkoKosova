import type { ReportFilter, ReportStatus } from './report'

export interface StatusChange {
  id: string
  from: ReportStatus
  to: ReportStatus
  reason: string | null
  changedBy: string
  createdAt: string
}

export interface ReviewFilter extends ReportFilter {
  status?: ReportStatus
}

export type StatusCounts = Record<ReportStatus, number>
