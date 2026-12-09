import type { IUserQuery } from '../src/application/common/IUserQuery'
import type { IImageStorage } from '../src/application/raportimi/IImageStorage'
import type { IReportRepository } from '../src/application/raportimi/IReportRepository'
import { ReportingService } from '../src/application/raportimi/ReportingService'
import type { SubmitReportCommand } from '../src/application/raportimi/SubmitReportCommand'
import {
  ConflictError,
  ForbiddenError,
  ImageUploadError,
  NotFoundError,
  ValidationError,
} from '../src/domain/common/errors'
import type { PollutionReport } from '../src/domain/raportimi/PollutionReport'

const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])

class FakeReports implements IReportRepository {
  saved: PollutionReport[] = []
  async add(report: PollutionReport) {
    this.saved.push(report)
  }
  async getById(id: string) {
    return this.saved.find((report) => report.id === id) ?? null
  }
  async getByUser(userId: string) {
    return this.saved.filter((report) => report.userId === userId)
  }
  async query() {
    return this.saved
  }
  updated: PollutionReport[] = []
  async update(report: PollutionReport) {
    this.updated.push(report)
  }
  async delete(id: string) {
    this.saved = this.saved.filter((report) => report.id !== id)
  }
}

class FakeImages implements IImageStorage {
  deleted: string[] = []
  failAfter = Infinity
  private count = 0
  async upload() {
    if (this.count >= this.failAfter) throw new Error('rrjeti ra')
    this.count++
    return { url: `https://img/${this.count}`, storageKey: `key-${this.count}` }
  }
  async delete(storageKey: string) {
    this.deleted.push(storageKey)
  }
}

const activeUsers: IUserQuery = { isActive: async () => true }

function command(overrides: Partial<SubmitReportCommand> = {}): SubmitReportCommand {
  return {
    userId: 'u1',
    title: 'Tym nga fabrika',
    description: 'Tym i zi çdo mbrëmje',
    type: 'Air',
    municipality: 'Obiliq',
    address: 'Pranë termocentralit',
    latitude: 42.68,
    longitude: 21.07,
    images: [],
    ...overrides,
  }
}

function image() {
  return { originalName: 'foto.jpg', mimeType: 'image/jpeg', size: JPEG.length, buffer: JPEG }
}

async function withReport() {
  const reports = new FakeReports()
  const images = new FakeImages()
  const service = new ReportingService(reports, images, activeUsers)
  const { id } = await service.submit(command({ images: [image(), image()] }))
  return { reports, images, service, id }
}

describe('ReportingService.submit', () => {
  it('ruan raportin me statusin Submitted dhe fotografitë', async () => {
    const reports = new FakeReports()
    const service = new ReportingService(reports, new FakeImages(), activeUsers)

    const dto = await service.submit(command({ images: [image(), image()] }))

    expect(dto.status).toBe('Submitted')
    expect(dto.images).toHaveLength(2)
    expect(reports.saved).toHaveLength(1)
  })

  it('refuzon përdoruesin joaktiv', async () => {
    const service = new ReportingService(new FakeReports(), new FakeImages(), { isActive: async () => false })
    await expect(service.submit(command())).rejects.toThrow(ForbiddenError)
  })

  it('refuzon skedar që nuk është fotografi', async () => {
    const service = new ReportingService(new FakeReports(), new FakeImages(), activeUsers)
    const fake = { ...image(), buffer: Buffer.from('jo foto') }
    await expect(service.submit(command({ images: [fake] }))).rejects.toThrow(ValidationError)
  })

  it('fshin fotografitë e ngarkuara nëse ngarkimi dështon në mes', async () => {
    const reports = new FakeReports()
    const images = new FakeImages()
    images.failAfter = 1
    const service = new ReportingService(reports, images, activeUsers)

    await expect(service.submit(command({ images: [image(), image()] }))).rejects.toThrow(ImageUploadError)
    expect(images.deleted).toEqual(['key-1'])
    expect(reports.saved).toHaveLength(0)
  })
})

describe('ReportingService.getPublic', () => {
  it('kërkon pageSize mes 1 dhe 100', async () => {
    const service = new ReportingService(new FakeReports(), new FakeImages(), activeUsers)
    await expect(service.getPublic({ page: 1, pageSize: 101 })).rejects.toThrow(ValidationError)
  })
})

describe('ReportingService.getMine', () => {
  it('kthen vetëm raportet e përdoruesit, edhe ato të paverifikuara', async () => {
    const { service, id } = await withReport()
    await service.submit(command({ userId: 'u2' }))

    const mine = await service.getMine('u1')

    expect(mine.map((report) => report.id)).toEqual([id])
    expect(mine[0].status).toBe('Submitted')
  })
})

describe('ReportingService.update', () => {
  it('pronari e ndryshon titullin dhe përshkrimin', async () => {
    const { service, reports, id } = await withReport()

    const dto = await service.update(id, 'u1', ' Titull i ri ', 'Përshkrim i ri')

    expect(dto.title).toBe('Titull i ri')
    expect(dto.description).toBe('Përshkrim i ri')
    expect(reports.updated).toHaveLength(1)
  })

  it('refuzon përdoruesin që nuk është pronar', async () => {
    const { service, reports, id } = await withReport()
    await expect(service.update(id, 'u2', 'T', 'D')).rejects.toThrow(ForbiddenError)
    expect(reports.updated).toHaveLength(0)
  })

  it('refuzon raportin që është në shqyrtim', async () => {
    const { service, reports, id } = await withReport()
    reports.saved[0].changeStatus('UnderReview')
    await expect(service.update(id, 'u1', 'T', 'D')).rejects.toThrow(ConflictError)
    expect(reports.updated).toHaveLength(0)
  })

  it('kthen NotFoundError kur raporti nuk ekziston', async () => {
    const { service } = await withReport()
    const unknownId = '00000000-0000-4000-8000-000000000000'
    await expect(service.update(unknownId, 'u1', 'T', 'D')).rejects.toThrow(NotFoundError)
  })
})

describe('ReportingService.remove', () => {
  it('fshin raportin bashkë me fotografitë', async () => {
    const { service, reports, images, id } = await withReport()
    await service.remove(id, 'u1')
    expect(reports.saved).toHaveLength(0)
    expect(images.deleted).toEqual(['key-1', 'key-2'])
  })

  it('refuzon përdoruesin që nuk është pronar', async () => {
    const { service, reports, id } = await withReport()
    await expect(service.remove(id, 'u2')).rejects.toThrow(ForbiddenError)
    expect(reports.saved).toHaveLength(1)
  })

  it('refuzon raportin që është në shqyrtim dhe i ruan fotografitë', async () => {
    const { service, reports, images, id } = await withReport()
    reports.saved[0].changeStatus('UnderReview')
    await expect(service.remove(id, 'u1')).rejects.toThrow(ConflictError)
    expect(reports.saved).toHaveLength(1)
    expect(images.deleted).toHaveLength(0)
  })
})

describe('ReportingService.save', () => {
  it('e ruan raportin me statusin e ri', async () => {
    const { service, reports, id } = await withReport()
    const report = (await service.getById(id))!
    report.changeStatus('UnderReview')

    await service.save(report)

    expect(reports.updated[0].status).toBe('UnderReview')
  })
})
