export const POLLUTION_TYPES = ['Air', 'Water', 'Soil', 'Waste', 'Noise'] as const
export type PollutionType = (typeof POLLUTION_TYPES)[number]

export const REPORT_STATUSES = ['Submitted', 'UnderReview', 'Verified', 'Resolved', 'Rejected'] as const
export type ReportStatus = (typeof REPORT_STATUSES)[number]

export interface ReportImage {
  id: string
  url: string
}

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
  images: ReportImage[]
  createdAt: string
}

export interface ReportFilter {
  municipality?: string
  type?: PollutionType
  search?: string
  period?: string
  page: number
  pageSize: number
}

export interface SubmitReportCommand {
  title: string
  description: string
  type: PollutionType
  municipality: string
  address: string
  latitude: number | null
  longitude: number | null
  images: File[]
}

export function isPollutionType(value: string | null): value is PollutionType {
  return POLLUTION_TYPES.includes(value as PollutionType)
}
