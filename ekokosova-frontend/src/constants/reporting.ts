import type { IconName } from '../components/ui/Icon'
import type { PollutionType, ReportStatus } from '../types/report'

export const REPORT_RULES = {
  titleMax: 150,
  descriptionMax: 2000,
  maxImages: 5,
  maxImageSize: 5 * 1024 * 1024,
  imageTypes: ['image/jpeg', 'image/png', 'image/webp'] as string[],
}

export const PAGE_SIZE = 12

export const REPORT_PERIODS = [
  { value: '7d', label: '7 ditët e fundit' },
  { value: '30d', label: 'Muaji i fundit' },
] as const

export type ReportPeriod = (typeof REPORT_PERIODS)[number]['value']

export function isReportPeriod(value: string | null): value is ReportPeriod {
  return REPORT_PERIODS.some((period) => period.value === value)
}

export const REASON_MAX = 500

// Duhet të përputhet me transitions.ts në backend.
export const NEXT_STATUSES: Record<ReportStatus, ReportStatus[]> = {
  Submitted: ['UnderReview'],
  UnderReview: ['Verified', 'Rejected'],
  Verified: ['Resolved'],
  Resolved: [],
  Rejected: [],
}

interface PollutionTypeInfo {
  label: string
  description: string
  icon: IconName
  badgeClass: string
  iconClass: string
}

export const POLLUTION_TYPE_INFO: Record<PollutionType, PollutionTypeInfo> = {
  Air: {
    label: 'Ajër',
    description: 'Tym, djegie mbeturinash, emetime nga fabrikat dhe automjetet.',
    icon: 'wind',
    badgeClass: 'bg-sky-50 text-sky-800 ring-sky-200',
    iconClass: 'bg-sky-100 text-sky-700',
  },
  Water: {
    label: 'Ujë',
    description: 'Derdhje në lumenj e liqene, kanalizime të hapura, ujë i ndotur.',
    icon: 'droplet',
    badgeClass: 'bg-blue-50 text-blue-800 ring-blue-200',
    iconClass: 'bg-blue-100 text-blue-700',
  },
  Soil: {
    label: 'Tokë',
    description: 'Kimikate, mbetje industriale dhe dëmtim i tokës bujqësore.',
    icon: 'mountain',
    badgeClass: 'bg-amber-50 text-amber-800 ring-amber-200',
    iconClass: 'bg-amber-100 text-amber-700',
  },
  Waste: {
    label: 'Mbeturina',
    description: 'Deponi ilegale dhe mbeturina të hedhura në natyrë.',
    icon: 'trash',
    badgeClass: 'bg-orange-50 text-orange-800 ring-orange-200',
    iconClass: 'bg-orange-100 text-orange-700',
  },
  Noise: {
    label: 'Zhurmë',
    description: 'Zhurmë e tepërt nga ndërtimet, industria ose lokalet.',
    icon: 'volume',
    badgeClass: 'bg-violet-50 text-violet-800 ring-violet-200',
    iconClass: 'bg-violet-100 text-violet-700',
  },
}

interface ReportStatusInfo {
  label: string
  description: string
  badgeClass: string
  dotClass: string
}

export const REPORT_STATUS_INFO: Record<ReportStatus, ReportStatusInfo> = {
  Submitted: {
    label: 'Dorëzuar',
    description: 'Raporti është pranuar dhe pret shqyrtimin.',
    badgeClass: 'bg-slate-100 text-slate-700 ring-slate-200',
    dotClass: 'bg-slate-500',
  },
  UnderReview: {
    label: 'Nën shqyrtim',
    description: 'Administratori po i kontrollon të dhënat dhe fotot.',
    badgeClass: 'bg-amber-50 text-amber-800 ring-amber-200',
    dotClass: 'bg-amber-500',
  },
  Verified: {
    label: 'Verifikuar',
    description: 'Ndotja është konfirmuar dhe raporti bëhet publik.',
    badgeClass: 'bg-brand-50 text-brand-800 ring-brand-200',
    dotClass: 'bg-brand-600',
  },
  Resolved: {
    label: 'Zgjidhur',
    description: 'Institucioni përgjegjës e ka trajtuar problemin.',
    badgeClass: 'bg-teal-50 text-teal-800 ring-teal-200',
    dotClass: 'bg-teal-600',
  },
  Rejected: {
    label: 'Refuzuar',
    description: 'Raporti nuk u pranua – arsyeja i dërgohet qytetarit.',
    badgeClass: 'bg-red-50 text-red-700 ring-red-200',
    dotClass: 'bg-red-500',
  },
}
