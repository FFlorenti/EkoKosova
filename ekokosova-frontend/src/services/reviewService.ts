import type { ReportDto, ReportStatus } from '../types/report'
import type { ReviewFilter, StatusChange, StatusCounts } from '../types/review'
import { request } from './api'

export function getReviewReports(filter: ReviewFilter, signal?: AbortSignal) {
  const params = new URLSearchParams()
  params.set('page', String(filter.page))
  params.set('pageSize', String(filter.pageSize))
  if (filter.status) params.set('status', filter.status)
  if (filter.municipality) params.set('municipality', filter.municipality)
  if (filter.type) params.set('type', filter.type)

  return request<ReportDto[]>(`/review/reports?${params}`, { signal })
}

export function getStatusCounts(signal?: AbortSignal) {
  return request<StatusCounts>('/review/counts', { signal })
}

export function getStatusHistory(reportId: string, signal?: AbortSignal) {
  return request<StatusChange[]>(`/review/reports/${reportId}/history`, { signal })
}

export function changeReportStatus(reportId: string, status: ReportStatus, reason: string) {
  return request<ReportDto>(`/review/reports/${reportId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, reason }),
  })
}
