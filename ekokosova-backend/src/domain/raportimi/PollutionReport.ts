import { ConflictError, ValidationError } from '../common/errors'
import type { ReportStatus } from '../shqyrtimi/ReportStatus'
import { Location } from './Location'
import { isPollutionType, type PollutionType } from './PollutionType'
import type { ReportImage } from './ReportImage'

export const MAX_IMAGES = 5

export interface NewReportInput {
  id: string
  userId: string
  title: string
  description: string
  type: string
  location: Location
}

export interface PollutionReportData {
  id: string
  userId: string
  title: string
  description: string
  type: PollutionType
  status: ReportStatus
  location: Location
  images: ReportImage[]
  createdAt: Date
}

export class PollutionReport {
  private data: PollutionReportData

  private constructor(data: PollutionReportData) {
    this.data = data
  }

  static create(input: NewReportInput): PollutionReport {
    if (!isPollutionType(input.type)) {
      throw new ValidationError('Lloji i ndotjes nuk është valid.')
    }

    return new PollutionReport({
      id: input.id,
      userId: input.userId,
      title: checkTitle(input.title),
      description: checkDescription(input.description),
      type: input.type,
      status: 'Submitted',
      location: input.location,
      images: [],
      createdAt: new Date(),
    })
  }

  static restore(data: PollutionReportData): PollutionReport {
    return new PollutionReport(data)
  }

  get id() {
    return this.data.id
  }
  get userId() {
    return this.data.userId
  }
  get title() {
    return this.data.title
  }
  get description() {
    return this.data.description
  }
  get type() {
    return this.data.type
  }
  get status() {
    return this.data.status
  }
  get location() {
    return this.data.location
  }
  get images() {
    return [...this.data.images]
  }
  get createdAt() {
    return this.data.createdAt
  }

  isEditable(): boolean {
    return this.data.status === 'Submitted'
  }

  isOwnedBy(userId: string): boolean {
    return this.data.userId === userId
  }

  addImages(images: ReportImage[]) {
    if (this.data.images.length + images.length > MAX_IMAGES) {
      throw new ValidationError(`Një raport mund të ketë deri në ${MAX_IMAGES} fotografi.`)
    }
    this.data.images.push(...images)
  }

  updateDetails(title: string, description: string) {
    if (!this.isEditable()) {
      throw new ConflictError('Raporti nuk mund të ndryshohet pasi ka hyrë në shqyrtim.')
    }
    this.data.title = checkTitle(title)
    this.data.description = checkDescription(description)
  }

  changeStatus(newStatus: ReportStatus) {
    if (newStatus === this.data.status) {
      throw new ConflictError('Raporti e ka tashmë këtë status.')
    }
    this.data.status = newStatus
  }
}

function checkTitle(value: string) {
  const title = value?.trim() ?? ''
  if (title.length < 1 || title.length > 150) {
    throw new ValidationError('Titulli duhet të ketë 1–150 karaktere.')
  }
  return title
}

function checkDescription(value: string) {
  const description = value?.trim() ?? ''
  if (description.length < 1 || description.length > 2000) {
    throw new ValidationError('Përshkrimi duhet të ketë 1–2000 karaktere.')
  }
  return description
}
