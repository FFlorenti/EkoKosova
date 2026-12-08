import { isReportPeriod } from '../../application/raportimi/ReportFilter'
import { ValidationError } from '../../domain/common/errors'
import { isMunicipality } from '../../domain/raportimi/municipalities'
import { isPollutionType } from '../../domain/raportimi/PollutionType'

export function parseReportFilter(query: Record<string, unknown>) {
  const { municipality, type, search, period, page, pageSize } = query

  if (municipality !== undefined && !isMunicipality(municipality)) {
    throw new ValidationError('Komuna nuk është valide.')
  }
  if (type !== undefined && !isPollutionType(type)) {
    throw new ValidationError('Lloji i ndotjes nuk është valid.')
  }

  if (search !== undefined && (typeof search !== 'string' || search.length > 100)) {
    throw new ValidationError('Kërkimi mund të ketë deri në 100 karaktere.')
  }
  if (period !== undefined && !isReportPeriod(period)) {
    throw new ValidationError('Periudha nuk është valide.')
  }

  return {
    municipality,
    type,
    search: search?.trim() || undefined,
    period,
    page: toInteger(page, 1),
    pageSize: toInteger(pageSize, 12),
  }
}

function toInteger(value: unknown, fallback: number) {
  if (value === undefined) return fallback
  const number = Number(value)
  if (!Number.isInteger(number)) {
    throw new ValidationError('page dhe pageSize duhet të jenë numra të plotë.')
  }
  return number
}
