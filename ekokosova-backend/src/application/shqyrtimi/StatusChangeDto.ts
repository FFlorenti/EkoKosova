import type { ReportStatus } from '../../domain/shqyrtimi/ReportStatus'

export interface StatusChangeDto {
  id: string
  from: ReportStatus
  to: ReportStatus
  reason: string | null
  changedBy: string
  createdAt: string
}
