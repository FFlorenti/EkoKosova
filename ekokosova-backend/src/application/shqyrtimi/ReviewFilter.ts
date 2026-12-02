import type { ReportStatus } from '../../domain/shqyrtimi/ReportStatus'
import type { ReportFilter } from '../raportimi/ReportFilter'

export interface ReviewFilter extends ReportFilter {
  status?: ReportStatus
}
