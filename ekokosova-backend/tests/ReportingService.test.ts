import type { IUserQuery } from '../src/application/common/IUserQuery'
import type { IImageStorage } from '../src/application/raportimi/IImageStorage'
import type { IReportRepository } from '../src/application/raportimi/IReportRepository'
import { ReportingService } from '../src/application/raportimi/ReportingService'
import type { SubmitReportCommand } from '../src/application/raportimi/SubmitReportCommand'
import { ForbiddenError, ImageUploadError, ValidationError } from '../src/domain/common/errors'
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
  async query() {
    return this.saved
  }
  async update() {}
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
