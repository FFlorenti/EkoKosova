import type { ReportStatus } from './ReportStatus'

const NEXT_STATUSES: Record<ReportStatus, ReportStatus[]> = {
  Submitted: ['UnderReview'],
  UnderReview: ['Verified', 'Rejected'],
  Verified: ['Resolved'],
  Resolved: [],
  Rejected: [],
}

export function canChangeStatus(from: ReportStatus, to: ReportStatus): boolean {
  return NEXT_STATUSES[from].includes(to)
}
