import type { PollutionType } from '../../domain/raportimi/PollutionType'
import type { ReportStatus } from '../../domain/shqyrtimi/ReportStatus'

export const REPORT_PERIODS = { '7d': 7, '30d': 30 } as const

export type ReportPeriod = keyof typeof REPORT_PERIODS

export function isReportPeriod(value: unknown): value is ReportPeriod {
  return typeof value === 'string' && Object.hasOwn(REPORT_PERIODS, value)
}

export interface ReportFilter {
  municipality?: string
  type?: PollutionType
  search?: string
  period?: ReportPeriod
  page: number
  pageSize: number
}

export interface ReportQueryFilter extends ReportFilter {
  statuses: ReportStatus[]
}
