import type { ReportDto, ReportFilter, SubmitReportCommand } from '../types/report'
import { request } from './api'

export function getPublicReports(filter: ReportFilter, signal?: AbortSignal) {
  const params = new URLSearchParams()
  params.set('page', String(filter.page))
  params.set('pageSize', String(filter.pageSize))
  if (filter.municipality) params.set('municipality', filter.municipality)
  if (filter.type) params.set('type', filter.type)

  return request<ReportDto[]>(`/reports?${params}`, { signal })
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
