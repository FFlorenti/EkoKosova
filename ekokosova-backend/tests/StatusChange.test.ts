import { ConflictError, ValidationError } from '../src/domain/common/errors'
import type { ReportStatus } from '../src/domain/shqyrtimi/ReportStatus'
import { StatusChange } from '../src/domain/shqyrtimi/StatusChange'

function change(from: ReportStatus, to: ReportStatus, reason = '') {
  return StatusChange.create({ id: 'c1', reportId: 'r1', changedById: 'a1', from, to, reason })
}

describe('StatusChange', () => {
  it.each<[ReportStatus, ReportStatus]>([
    ['Submitted', 'UnderReview'],
    ['UnderReview', 'Verified'],
    ['Verified', 'Resolved'],
  ])('lejon kalimin %s → %s', (from, to) => {
    expect(change(from, to).to).toBe(to)
  })

  it.each<[ReportStatus, ReportStatus]>([
    ['Submitted', 'Verified'],
    ['Submitted', 'Submitted'],
    ['Verified', 'Rejected'],
    ['Resolved', 'UnderReview'],
    ['Rejected', 'Verified'],
  ])('nuk lejon kalimin %s → %s', (from, to) => {
    expect(() => change(from, to, 'arsye')).toThrow(ConflictError)
  })

  it('kërkon arsye për refuzim', () => {
    expect(() => change('UnderReview', 'Rejected', '   ')).toThrow(ValidationError)
    expect(change('UnderReview', 'Rejected', ' Foto e paqartë ').reason).toBe('Foto e paqartë')
  })

  it('refuzon arsye më të gjatë se 500 karaktere', () => {
    expect(() => change('UnderReview', 'Rejected', 'a'.repeat(501))).toThrow(ValidationError)
  })
})
