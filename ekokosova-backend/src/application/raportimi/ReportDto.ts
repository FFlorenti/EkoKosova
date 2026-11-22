import type { PollutionReport } from '../../domain/raportimi/PollutionReport'
import type { PollutionType } from '../../domain/raportimi/PollutionType'
import type { ReportStatus } from '../../domain/shqyrtimi/ReportStatus'

export interface ReportDto {
  id: string
  title: string
  description: string
  type: PollutionType
  status: ReportStatus
  municipality: string
  address: string
  latitude: number | null
  longitude: number | null
  images: { id: string; url: string }[]
  createdAt: string
}

export function toReportDto(report: PollutionReport): ReportDto {
  return {
    id: report.id,
    title: report.title,
    description: report.description,
    type: report.type,
    status: report.status,
    municipality: report.location.municipality,
    address: report.location.address,
    latitude: report.location.latitude,
    longitude: report.location.longitude,
    images: report.images.map((image) => ({ id: image.id, url: image.url })),
    createdAt: report.createdAt.toISOString(),
  }
}
