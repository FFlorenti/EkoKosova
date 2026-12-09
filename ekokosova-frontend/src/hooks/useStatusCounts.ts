import { useEffect, useState } from 'react'
import { getStatusCounts } from '../services/reviewService'
import type { StatusCounts } from '../types/review'

export function useStatusCounts(version: number) {
  const [counts, setCounts] = useState<StatusCounts | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    // Numrat janë ndihmës: nëse dështojnë, lista e shfaq vetë gabimin.
    getStatusCounts(controller.signal)
      .then(setCounts)
      .catch(() => undefined)

    return () => controller.abort()
  }, [version])

  return counts
}
