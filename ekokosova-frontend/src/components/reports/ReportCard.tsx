import type { ReactNode } from 'react'
import { POLLUTION_TYPE_INFO } from '../../constants/reporting'
import type { ReportDto } from '../../types/report'
import { formatDate } from '../../utils/format'
import { Icon } from '../ui/Icon'
import { StatusBadge, TypeBadge } from './badges'

interface ReportCardProps {
  report: ReportDto
  onOpen: (report: ReportDto) => void
  actions?: ReactNode
}

export function ReportCard({ report, onOpen, actions }: ReportCardProps) {
  const cover = report.images[0]

  return (
    <article className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-md">
      <div className="relative aspect-[16/10] bg-brand-50">
        {cover ? (
          <img
            src={cover.url}
            alt={`Foto e raportit: ${report.title}`}
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-brand-300">
            <Icon name={POLLUTION_TYPE_INFO[report.type].icon} className="size-12" />
          </div>
        )}
        <div className="absolute top-3 left-3">
          <StatusBadge status={report.status} />
        </div>
        {report.images.length > 1 && (
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-xs font-medium text-white">
            <Icon name="image" className="size-3.5" />
            {report.images.length}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <TypeBadge type={report.type} />
        <h3 className="mt-3 line-clamp-2 text-base font-semibold text-ink">{report.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted">{report.description}</p>

        <dl className="mt-4 space-y-1.5 text-sm text-muted">
          <div className="flex items-center gap-2">
            <dt className="sr-only">Lokacioni</dt>
            <Icon name="mapPin" className="size-4 shrink-0 text-brand-600" />
            <dd className="truncate">
              {report.municipality} · {report.address}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="sr-only">Data e raportimit</dt>
            <Icon name="calendar" className="size-4 shrink-0 text-brand-600" />
            <dd>
              <time dateTime={report.createdAt}>{formatDate(report.createdAt)}</time>
            </dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={() => onOpen(report)}
          className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-brand-700 hover:text-brand-900"
        >
          Shiko detajet
          <span className="sr-only">: {report.title}</span>
          <Icon name="arrowRight" className="size-4 transition-transform group-hover:translate-x-0.5" />
        </button>

        {actions && <div className="mt-5 flex gap-3 border-t border-line pt-4">{actions}</div>}
      </div>
    </article>
  )
}

export function ReportCardSkeleton() {
  return (
    <div className="card overflow-hidden" aria-hidden="true">
      <div className="aspect-[16/10] animate-pulse bg-brand-50" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-20 animate-pulse rounded-full bg-brand-50" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-brand-50" />
        <div className="h-4 w-full animate-pulse rounded bg-brand-50" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-brand-50" />
      </div>
    </div>
  )
}
