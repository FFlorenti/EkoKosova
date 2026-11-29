export const REPORT_STATUSES = ['Submitted', 'UnderReview', 'Verified', 'Resolved', 'Rejected'] as const

export type ReportStatus = (typeof REPORT_STATUSES)[number]

export function isReportStatus(value: unknown): value is ReportStatus {
  return REPORT_STATUSES.includes(value as ReportStatus)
}
