import type { ReportDto, ReportFilter, SubmitReportCommand } from '../types/report'
import { request } from './api'

export function getPublicReports(filter: ReportFilter, signal?: AbortSignal) {
  const params = new URLSearchParams()
  params.set('page', String(filter.page))
  params.set('pageSize', String(filter.pageSize))
  if (filter.municipality) params.set('municipality', filter.municipality)
  if (filter.type) params.set('type', filter.type)
  if (filter.search) params.set('search', filter.search)
  if (filter.period) params.set('period', filter.period)

  return request<ReportDto[]>(`/reports?${params}`, { signal })
}

export function getMyReports(signal?: AbortSignal) {
  return request<ReportDto[]>('/reports/mine', { signal })
}

export function updateReport(id: string, title: string, description: string) {
  return request<ReportDto>(`/reports/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, description }),
  })
}

export function deleteReport(id: string) {
  return request<void>(`/reports/${id}`, { method: 'DELETE' })
}

export function submitReport(report: SubmitReportCommand) {
  const form = new FormData()
  form.append('title', report.title)
  form.append('description', report.description)
  form.append('type', report.type)
  form.append('municipality', report.municipality)
  form.append('address', report.address)

  if (report.latitude !== null && report.longitude !== null) {
    form.append('latitude', String(report.latitude))
    form.append('longitude', String(report.longitude))
  }

  for (const image of report.images) {
    form.append('images', image)
  }

  return request<ReportDto>('/reports', { method: 'POST', body: form })
}
