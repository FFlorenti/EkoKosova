import type { ReportStatus } from './report'

export interface Notification {
  id: string
  reportId: string
  reportTitle: string
  from: ReportStatus
  to: ReportStatus
  reason: string | null
  createdAt: string
}
