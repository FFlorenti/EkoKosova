import { useEffect, useRef, useState, type ReactNode } from 'react'
import { REPORT_STATUS_INFO } from '../../constants/reporting'
import type { ReportDto } from '../../types/report'
import { formatDate, mapUrl } from '../../utils/format'
import { Icon } from '../ui/Icon'
import { StatusBadge, TypeBadge } from './badges'
import { PhotoViewer } from './PhotoViewer'

interface ReportDetailsDialogProps {
  report: ReportDto | null
  onClose: () => void
  children?: ReactNode
}

export function ReportDetailsDialog({ report, onClose, children }: ReportDetailsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [activeImage, setActiveImage] = useState(0)
  const [viewerOpen, setViewerOpen] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (report && !dialog.open) {
      setActiveImage(0)
      setViewerOpen(false)
      dialog.showModal()
    } else if (!report && dialog.open) {
      dialog.close()
    }
  }, [report])

  const image = report?.images[activeImage]
  const hasCoordinates = report?.latitude != null && report?.longitude != null

  return (
    <>
      <dialog
        ref={dialogRef}
        onClose={onClose}
        onClick={(event) => {
          if (event.target === dialogRef.current) onClose()
        }}
        aria-labelledby="report-dialog-title"
        className="m-auto w-[calc(100%-2rem)] max-w-3xl overflow-hidden rounded-2xl bg-white p-0 text-ink shadow-2xl"
      >
        {report && (
          <div className="max-h-[90dvh] overflow-y-auto">
            <div className="relative bg-brand-50">
              {image ? (
                <button
                  type="button"
                  onClick={() => setViewerOpen(true)}
                  className="block w-full cursor-zoom-in"
                  aria-label="Shfaq foton në ekran të plotë"
                >
                  <img
                    src={image.url}
                    alt={`Foto ${activeImage + 1} e raportit: ${report.title}`}
                    className="max-h-[50dvh] w-full object-contain"
                  />
                </button>
              ) : (
                <div className="flex h-40 items-center justify-center gap-2 text-sm text-muted">
                  <Icon name="image" className="size-5" />
                  Ky raport nuk ka fotografi.
                </div>
              )}
              <button
                type="button"
                onClick={onClose}
                className="absolute top-3 right-3 rounded-full bg-white/90 p-2 text-ink shadow hover:bg-white"
                aria-label="Mbyll detajet"
              >
                <Icon name="x" className="size-5" />
              </button>
            </div>

            {report.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto border-b border-line px-6 py-3">
                {report.images.map((img, index) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`Shfaq foton ${index + 1}`}
                    aria-current={index === activeImage}
                    className={`size-16 shrink-0 overflow-hidden rounded-lg ring-2 ${
                      index === activeImage ? 'ring-brand-600' : 'ring-transparent hover:ring-brand-200'
                    }`}
                  >
                    <img src={img.url} alt="" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="p-6">
              <div className="flex flex-wrap gap-2">
                <TypeBadge type={report.type} />
                <StatusBadge status={report.status} />
              </div>
              <h2 id="report-dialog-title" className="mt-3 text-2xl font-bold tracking-tight">
                {report.title}
              </h2>
              <p className="mt-1 text-sm text-muted">{REPORT_STATUS_INFO[report.status].description}</p>

              <p className="mt-5 text-sm leading-relaxed whitespace-pre-line text-ink/90">{report.description}</p>

              <dl className="mt-6 grid gap-4 rounded-xl bg-surface p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="font-medium text-muted">Komuna</dt>
                  <dd className="mt-0.5 font-semibold">{report.municipality}</dd>
                </div>
                <div>
                  <dt className="font-medium text-muted">Data e raportimit</dt>
                  <dd className="mt-0.5 font-semibold">
                    <time dateTime={report.createdAt}>{formatDate(report.createdAt)}</time>
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="font-medium text-muted">Adresa</dt>
                  <dd className="mt-0.5 font-semibold">{report.address}</dd>
                </div>
                {hasCoordinates && (
                  <div className="sm:col-span-2">
                    <dt className="font-medium text-muted">Koordinatat</dt>
                    <dd className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-semibold">
                        {report.latitude!.toFixed(5)}, {report.longitude!.toFixed(5)}
                      </span>
                      <a
                        href={mapUrl(report.latitude!, report.longitude!)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:text-brand-900"
                      >
                        Shiko në hartë
                        <Icon name="externalLink" className="size-3.5" />
                      </a>
                    </dd>
                  </div>
                )}
              </dl>

              {children}
            </div>
          </div>
        )}
      </dialog>

      {report && viewerOpen && (
        <PhotoViewer
          images={report.images}
          startIndex={activeImage}
          title={report.title}
          onClose={(index) => {
            setActiveImage(index)
            setViewerOpen(false)
          }}
        />
      )}
    </>
  )
}
