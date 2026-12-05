import type { Request, Response } from 'express'
import type { IReportingService } from '../../application/raportimi/IReportingService'
import { ValidationError } from '../../domain/common/errors'
import { currentUser } from '../common/authMiddleware'
import { parseReportFilter } from '../common/queryParams'

export class ReportsController {
  private reporting: IReportingService

  constructor(reporting: IReportingService) {
    this.reporting = reporting
  }

  getPublic = async (req: Request, res: Response) => {
    res.json(await this.reporting.getPublic(parseReportFilter(req.query)))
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

function toNumberOrNull(value: unknown) {
  if (value === undefined || value === null || value === '') return null
  const number = Number(value)
  if (Number.isNaN(number)) {
    throw new ValidationError('Koordinatat duhet të jenë numra.')
  }
  return number
}
