import type { IReportQuery } from '../src/application/raportimi/IReportQuery'
import type { ReportQueryFilter } from '../src/application/raportimi/ReportFilter'
import type { IReviewRepository } from '../src/application/shqyrtimi/IReviewRepository'
import { ReviewService } from '../src/application/shqyrtimi/ReviewService'
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../src/domain/common/errors'
import { Location } from '../src/domain/raportimi/Location'
import { PollutionReport } from '../src/domain/raportimi/PollutionReport'
import { REPORT_STATUSES } from '../src/domain/shqyrtimi/ReportStatus'
import type { StatusChange } from '../src/domain/shqyrtimi/StatusChange'

function setup({ active = true } = {}) {
  const report = PollutionReport.create({
    id: 'r1',
    userId: 'u1',
    title: 'Mbeturina pranë lumit',
    description: 'Grumbull mbeturinash',
    type: 'Waste',
    location: Location.create({ municipality: 'Prishtinë', address: 'Rruga B', latitude: null, longitude: null }),
  })
  const filters: ReportQueryFilter[] = []
  const changes: StatusChange[] = []

  const reports: IReportQuery = {
    getById: async (id) => (id === report.id ? report : null),
    query: async (filter) => {
      filters.push(filter)
      return [report]
    },
    getOwnerId: async () => report.userId,
    save: async () => undefined,
  }
  const reviews: IReviewRepository = {
    saveChange: async (_report, change) => {
      changes.push(change)
    },
    getHistory: async () => [],
    countByStatus: async () => ({ Submitted: 1, UnderReview: 0, Verified: 0, Resolved: 0, Rejected: 0 }),
  }

  return { report, filters, changes, service: new ReviewService(reports, reviews, { isActive: async () => active }) }
}

describe('ReviewService.changeStatus', () => {
  it('ndryshon statusin dhe e ruan në historik', async () => {
    const { service, changes } = setup()

    const dto = await service.changeStatus('r1', 'a1', 'UnderReview', '')

    expect(dto.status).toBe('UnderReview')
    expect(changes).toHaveLength(1)
    expect(changes[0]).toMatchObject({ reportId: 'r1', changedById: 'a1', from: 'Submitted', to: 'UnderReview' })
  })

  it('nuk e ndryshon raportin kur kalimi nuk lejohet', async () => {
    const { service, report, changes } = setup()
    await expect(service.changeStatus('r1', 'a1', 'Resolved', '')).rejects.toThrow(ConflictError)
    expect(report.status).toBe('Submitted')
    expect(changes).toHaveLength(0)
  })

  it('nuk refuzon raport pa arsye', async () => {
    const { service, report } = setup()
    await service.changeStatus('r1', 'a1', 'UnderReview', '')
    await expect(service.changeStatus('r1', 'a1', 'Rejected', ' ')).rejects.toThrow(ValidationError)
    expect(report.status).toBe('UnderReview')
  })

  it('refuzon administratorin joaktiv', async () => {
    const { service } = setup({ active: false })
    await expect(service.changeStatus('r1', 'a1', 'UnderReview', '')).rejects.toThrow(ForbiddenError)
  })

  it('kthen NotFoundError kur raporti nuk ekziston', async () => {
    const { service } = setup()
    await expect(service.changeStatus('r9', 'a1', 'UnderReview', '')).rejects.toThrow(NotFoundError)
  })
})

describe('ReviewService.getReports', () => {
  it('kërkon të gjitha statuset kur nuk ka filtër', async () => {
    const { service, filters } = setup()
    await service.getReports({ page: 1, pageSize: 12 })
    expect(filters[0].statuses).toEqual([...REPORT_STATUSES])
  })

  it('kërkon vetëm statusin e zgjedhur', async () => {
    const { service, filters } = setup()
    await service.getReports({ status: 'Submitted', page: 1, pageSize: 12 })
    expect(filters[0].statuses).toEqual(['Submitted'])
  })

  it('kërkon pageSize mes 1 dhe 100', async () => {
    const { service } = setup()
    await expect(service.getReports({ page: 1, pageSize: 0 })).rejects.toThrow(ValidationError)
  })
})

describe('ReviewService.getHistory', () => {
  it('e lejon pronarin dhe administratorin', async () => {
    const { service } = setup()
    await expect(service.getHistory('r1', { id: 'u1', role: 'User' })).resolves.toEqual([])
    await expect(service.getHistory('r1', { id: 'a1', role: 'Admin' })).resolves.toEqual([])
  })

  it('nuk e lejon përdoruesin tjetër', async () => {
    const { service } = setup()
    await expect(service.getHistory('r1', { id: 'u2', role: 'User' })).rejects.toThrow(ForbiddenError)
  })
})
