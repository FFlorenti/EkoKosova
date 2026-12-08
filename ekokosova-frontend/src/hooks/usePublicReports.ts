import { useEffect, useState } from 'react'
import { errorMessage } from '../services/api'
import { getPublicReports } from '../services/reportService'
import type { ReportDto, ReportFilter } from '../types/report'

type Status = 'loading' | 'success' | 'error'

export function usePublicReports(filter: Omit<ReportFilter, 'page' | 'pageSize'>, pageSize: number) {
  const { municipality, type, search, period } = filter
  const [reports, setReports] = useState<ReportDto[]>([])
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<Status>('loading')
  const [error, setError] = useState('')
  const [hasMore, setHasMore] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    getPublicReports({ municipality, type, search, period, page, pageSize }, controller.signal)
      .then((newReports) => {
        setReports((current) => (page === 1 ? newReports : [...current, ...newReports]))
        setHasMore(newReports.length === pageSize)
        setStatus('success')
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setError(errorMessage(err))
        setStatus('error')
      })

    return () => controller.abort()
  }, [municipality, type, search, period, page, pageSize, attempt])

  function loadMore() {
    setStatus('loading')
    setPage(page + 1)
  }

  function retry() {
    setStatus('loading')
    setAttempt(attempt + 1)
  }

  return { reports, status, error, hasMore, loadMore, retry }
}
