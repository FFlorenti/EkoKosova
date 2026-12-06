import type { Request, Response } from 'express'
import type { ReviewService } from '../../application/shqyrtimi/ReviewService'
import { ValidationError } from '../../domain/common/errors'
import { isReportStatus } from '../../domain/shqyrtimi/ReportStatus'
import { currentUser } from '../common/authMiddleware'
import { parseReportFilter } from '../common/queryParams'

export class ReviewController {
  private reviews: ReviewService

  constructor(reviews: ReviewService) {
    this.reviews = reviews
  }

  getReports = async (req: Request, res: Response) => {
    const { status } = req.query
    if (status !== undefined && !isReportStatus(status)) {
      throw new ValidationError('Statusi nuk është valid.')
    }

    res.json(await this.reviews.getReports({ ...parseReportFilter(req.query), status }))
  }

  getCounts = async (_req: Request, res: Response) => {
    res.json(await this.reviews.getCounts())
  }

  changeStatus = async (req: Request, res: Response) => {
    const body = req.body ?? {}
    if (!isReportStatus(body.status)) {
      throw new ValidationError('Statusi nuk është valid.')
    }

    const report = await this.reviews.changeStatus(
      String(req.params.id),
      currentUser(res).id,
      body.status,
      String(body.reason ?? ''),
    )

    res.json(report)
  }

  getHistory = async (req: Request, res: Response) => {
    res.json(await this.reviews.getHistory(String(req.params.id), currentUser(res)))
  }
}
