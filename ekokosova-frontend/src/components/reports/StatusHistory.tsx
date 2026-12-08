import { useEffect, useState } from 'react'
import { REPORT_STATUS_INFO } from '../../constants/reporting'
import { errorMessage } from '../../services/api'
import { getStatusHistory } from '../../services/reviewService'
import type { StatusChange } from '../../types/review'
import { formatDate } from '../../utils/format'

export function StatusHistory({ reportId }: { reportId: string }) {
  const [changes, setChanges] = useState<StatusChange[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    getStatusHistory(reportId, controller.signal)
      .then(setChanges)
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setError(errorMessage(err))
      })

    return () => controller.abort()
  }, [reportId])

  return (
    <section className="mt-6">
      <h3 className="font-semibold">Historiku i statusit</h3>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      {!changes && !error && <p className="mt-2 text-sm text-muted">Duke ngarkuar…</p>}
      {changes?.length === 0 && <p className="mt-2 text-sm text-muted">Raporti ende nuk është shqyrtuar.</p>}

      {changes && changes.length > 0 && (
        <ol className="mt-3 space-y-4 border-l-2 border-line pl-4">
          {changes.map((change) => (
            <li key={change.id} className="text-sm">
              <p className="font-medium">
                {REPORT_STATUS_INFO[change.from].label} → {REPORT_STATUS_INFO[change.to].label}
              </p>
              <p className="mt-0.5 text-muted">
                {change.changedBy} · <time dateTime={change.createdAt}>{formatDate(change.createdAt)}</time>
              </p>
              {change.reason && (
                <p className="mt-1.5 rounded-lg bg-surface px-3 py-2 break-words whitespace-pre-line">{change.reason}</p>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
