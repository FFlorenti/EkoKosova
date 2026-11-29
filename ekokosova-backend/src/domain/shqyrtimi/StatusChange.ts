import { ConflictError, ValidationError } from '../common/errors'
import type { ReportStatus } from './ReportStatus'
import { canChangeStatus } from './transitions'

export const REASON_MAX_LENGTH = 500

export interface StatusChangeInput {
  id: string
  reportId: string
  changedById: string
  from: ReportStatus
  to: ReportStatus
  reason: string
}

export class StatusChange {
  readonly id: string
  readonly reportId: string
  readonly changedById: string
  readonly from: ReportStatus
  readonly to: ReportStatus
  readonly reason: string | null
  readonly createdAt: Date

  private constructor(input: StatusChangeInput, reason: string | null, createdAt: Date) {
    this.id = input.id
    this.reportId = input.reportId
    this.changedById = input.changedById
    this.from = input.from
    this.to = input.to
    this.reason = reason
    this.createdAt = createdAt
  }

  static create(input: StatusChangeInput): StatusChange {
    const reason = input.reason.trim()

    if (!canChangeStatus(input.from, input.to)) {
      throw new ConflictError('Ky ndryshim statusi nuk lejohet.')
    }
    if (input.to === 'Rejected' && !reason) {
      throw new ValidationError('Arsyeja e refuzimit është e detyrueshme.')
    }
    if (reason.length > REASON_MAX_LENGTH) {
      throw new ValidationError(`Arsyeja mund të ketë deri në ${REASON_MAX_LENGTH} karaktere.`)
    }

    return new StatusChange(input, reason || null, new Date())
  }
}
