import { randomUUID } from 'node:crypto'
import {
  ConflictError,
  ForbiddenError,
  ImageUploadError,
  NotFoundError,
  ValidationError,
} from '../../domain/common/errors'
import { Location } from '../../domain/raportimi/Location'
import { PollutionReport } from '../../domain/raportimi/PollutionReport'
import type { ReportImage } from '../../domain/raportimi/ReportImage'
import type { ReportStatus } from '../../domain/shqyrtimi/ReportStatus'
import type { IUserQuery } from '../common/IUserQuery'
import type { IImageStorage } from './IImageStorage'
import { validateImages } from './imageRules'
import type { IReportingService } from './IReportingService'
import type { IReportQuery } from './IReportQuery'
import type { IReportRepository } from './IReportRepository'
import { toReportDto, type ReportDto } from './ReportDto'
import type { ReportFilter, ReportQueryFilter } from './ReportFilter'
import type { SubmitReportCommand, UploadedImage } from './SubmitReportCommand'

const PUBLIC_STATUSES: ReportStatus[] = ['Verified', 'Resolved']

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export class ReportingService implements IReportingService, IReportQuery {
  private reports: IReportRepository
  private images: IImageStorage
  private users: IUserQuery

  constructor(reports: IReportRepository, images: IImageStorage, users: IUserQuery) {
    this.reports = reports
    this.images = images
    this.users = users
  }

  async submit(command: SubmitReportCommand): Promise<ReportDto> {
    if (!(await this.users.isActive(command.userId))) {
      throw new ForbiddenError('Llogaria juaj nuk është aktive.')
    }

    const location = Location.create({
      municipality: command.municipality,
      address: command.address,
      latitude: command.latitude,
      longitude: command.longitude,
    })

    const report = PollutionReport.create({
      id: randomUUID(),
      userId: command.userId,
      title: command.title,
      description: command.description,
      type: command.type,
      location,
    })

    validateImages(command.images)

    const uploaded = await this.uploadImages(command.images)
    report.addImages(uploaded)

    try {
      await this.reports.add(report)
    } catch (error) {
      await this.deleteImages(uploaded)
      throw error
    }

    return toReportDto(report)
  }

  async update(id: string, userId: string, title: string, description: string): Promise<ReportDto> {
    const report = await this.getOwnedReport(id, userId)
    report.updateDetails(title, description)
    await this.reports.update(report)
    return toReportDto(report)
  }

  async remove(id: string, userId: string): Promise<void> {
    const report = await this.getOwnedReport(id, userId)
    if (!report.isEditable()) {
      throw new ConflictError('Raporti nuk mund të fshihet pasi ka hyrë në shqyrtim.')
    }
    await this.reports.delete(report.id)
    await this.deleteImages(report.images)
  }

  async getMine(userId: string): Promise<ReportDto[]> {
    const reports = await this.reports.getByUser(userId)
    return reports.map(toReportDto)
  }

  async getPublic(filter: ReportFilter): Promise<ReportDto[]> {
    if (filter.pageSize < 1 || filter.pageSize > 100) {
      throw new ValidationError('pageSize duhet të jetë mes 1 dhe 100.')
    }
    if (filter.page < 1) {
      throw new ValidationError('page duhet të jetë 1 ose më shumë.')
    }

    const reports = await this.reports.query({ ...filter, statuses: PUBLIC_STATUSES })
    return reports.map(toReportDto)
  }

  getById(id: string): Promise<PollutionReport | null> {
    checkId(id)
    return this.reports.getById(id)
  }

  query(filter: ReportQueryFilter): Promise<PollutionReport[]> {
    return this.reports.query(filter)
  }

  async getOwnerId(id: string): Promise<string> {
    const report = await this.getById(id)
    if (!report) throw new NotFoundError('Raporti nuk u gjet.')
    return report.userId
  }

  save(report: PollutionReport): Promise<void> {
    return this.reports.update(report)
  }

  private async getOwnedReport(id: string, userId: string) {
    const report = await this.getById(id)
    if (!report) {
      throw new NotFoundError('Raporti nuk u gjet.')
    }
    if (!report.isOwnedBy(userId)) {
      throw new ForbiddenError('Nuk keni leje për këtë raport.')
    }
    return report
  }

  private async uploadImages(files: UploadedImage[]): Promise<ReportImage[]> {
    const uploaded: ReportImage[] = []

    try {
      for (const [position, file] of files.entries()) {
        const stored = await this.images.upload(file)
        uploaded.push({ id: randomUUID(), url: stored.url, storageKey: stored.storageKey, position })
      }
    } catch {
      await this.deleteImages(uploaded)
      throw new ImageUploadError('Ngarkimi i fotografive dështoi. Raporti nuk u ruajt, provoni përsëri.')
    }

    return uploaded
  }

  private async deleteImages(images: ReportImage[]) {
    await Promise.allSettled(images.map((image) => this.images.delete(image.storageKey)))
  }
}

function checkId(id: string) {
  if (!UUID_PATTERN.test(id)) {
    throw new ValidationError('Id e raportit nuk është valide.')
  }
}
