import type { Request, Response } from 'express'
import type { IReportingService } from '../../application/raportimi/IReportingService'
import { ValidationError } from '../../domain/common/errors'
import { isMunicipality } from '../../domain/raportimi/municipalities'
import { isPollutionType } from '../../domain/raportimi/PollutionType'
import { currentUser } from '../common/authMiddleware'

export class ReportsController {
  private reporting: IReportingService

  constructor(reporting: IReportingService) {
    this.reporting = reporting
  }

  getPublic = async (req: Request, res: Response) => {
    const { municipality, type, page, pageSize } = req.query

    if (municipality !== undefined && !isMunicipality(municipality)) {
      throw new ValidationError('Komuna nuk është valide.')
    }
    if (type !== undefined && !isPollutionType(type)) {
      throw new ValidationError('Lloji i ndotjes nuk është valid.')
    }

    const reports = await this.reporting.getPublic({
      municipality,
      type,
      page: toInteger(page, 1),
      pageSize: toInteger(pageSize, 12),
    })

    res.json(reports)
  }

  getMine = async (_req: Request, res: Response) => {
    res.json(await this.reporting.getMine(currentUser(res).id))
  }

  submit = async (req: Request, res: Response) => {
    const body = req.body ?? {}
    const files = (req.files as Express.Multer.File[] | undefined) ?? []

    const report = await this.reporting.submit({
      userId: currentUser(res).id,
      title: String(body.title ?? ''),
      description: String(body.description ?? ''),
      type: String(body.type ?? ''),
      municipality: String(body.municipality ?? ''),
      address: String(body.address ?? ''),
      latitude: toNumberOrNull(body.latitude),
      longitude: toNumberOrNull(body.longitude),
      images: files.map((file) => ({
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        buffer: file.buffer,
      })),
    })

    res.status(201).json(report)
  }

  update = async (req: Request, res: Response) => {
    const body = req.body ?? {}

    const report = await this.reporting.update(
      String(req.params.id),
      currentUser(res).id,
      String(body.title ?? ''),
      String(body.description ?? ''),
    )

    res.json(report)
  }

  remove = async (req: Request, res: Response) => {
    await this.reporting.remove(String(req.params.id), currentUser(res).id)
    res.status(204).end()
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

function toNumberOrNull(value: unknown) {
  if (value === undefined || value === null || value === '') return null
  const number = Number(value)
  if (Number.isNaN(number)) {
    throw new ValidationError('Koordinatat duhet të jenë numra.')
  }
  return number
}
