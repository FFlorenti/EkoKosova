import type { ReportDto } from '../types/report'

export function filterBySearch(reports: ReportDto[], search: string) {
  const text = search.trim().toLowerCase()
  if (!text) return reports

  return reports.filter(
    (report) =>
      report.title.toLowerCase().includes(text) ||
      report.address.toLowerCase().includes(text) ||
      report.municipality.toLowerCase().includes(text),
  )
}
