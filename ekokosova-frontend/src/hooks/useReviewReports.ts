import { useEffect, useState } from 'react'
import { PAGE_SIZE } from '../constants/reporting'
import { errorMessage } from '../services/api'
import { getReviewReports } from '../services/reviewService'
import type { PollutionType, ReportDto, ReportStatus } from '../types/report'

type Status = 'loading' | 'success' | 'error'

export function useReviewReports(reportStatus?: ReportStatus, municipality?: string, type?: PollutionType) {
  const [reports, setReports] = useState<ReportDto[]>([])
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<Status>('loading')
  const [error, setError] = useState('')
  const [hasMore, setHasMore] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    getReviewReports({ status: reportStatus, municipality, type, page, pageSize: PAGE_SIZE }, controller.signal)
      .then((newReports) => {
        setReports((current) => (page === 1 ? newReports : [...current, ...newReports]))
        setHasMore(newReports.length === PAGE_SIZE)
        setStatus('success')
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setError(errorMessage(err))
        setStatus('error')
      })

    return () => controller.abort()
  }, [reportStatus, municipality, type, page, attempt])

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
