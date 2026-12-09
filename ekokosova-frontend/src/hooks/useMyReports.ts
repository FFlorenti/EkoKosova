import { useEffect, useState } from 'react'
import { ApiError, errorMessage, isLoggedIn } from '../services/api'
import { getMyReports } from '../services/reportService'
import type { ReportDto } from '../types/report'

type Status = 'loading' | 'success' | 'error' | 'loggedOut'

export function useMyReports() {
  const [reports, setReports] = useState<ReportDto[]>([])
  const [status, setStatus] = useState<Status>(isLoggedIn() ? 'loading' : 'loggedOut')
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!isLoggedIn()) return
    const controller = new AbortController()

    getMyReports(controller.signal)
      .then((myReports) => {
        setReports(myReports)
        setStatus('success')
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        if (err instanceof ApiError && err.status === 401) {
          setStatus('loggedOut')
          return
        }
        setError(errorMessage(err))
        setStatus('error')
      })

    return () => controller.abort()
  }, [attempt])

  function retry() {
    setStatus('loading')
    setAttempt(attempt + 1)
  }

  function replaceReport(updated: ReportDto) {
    setReports((current) => current.map((report) => (report.id === updated.id ? updated : report)))
  }

  function removeReport(id: string) {
    setReports((current) => current.filter((report) => report.id !== id))
  }

  return { reports, status, error, retry, replaceReport, removeReport }
}
