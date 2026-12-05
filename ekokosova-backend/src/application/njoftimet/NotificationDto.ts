import type { ReportStatus } from '../../domain/shqyrtimi/ReportStatus'

export interface NotificationDto {
  id: string
  reportId: string
  reportTitle: string
  from: ReportStatus
  to: ReportStatus
  reason: string | null
  createdAt: string
}
