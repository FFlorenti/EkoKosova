export const REPORT_STATUSES = ['Submitted', 'UnderReview', 'Verified', 'Resolved', 'Rejected'] as const

export type ReportStatus = (typeof REPORT_STATUSES)[number]
