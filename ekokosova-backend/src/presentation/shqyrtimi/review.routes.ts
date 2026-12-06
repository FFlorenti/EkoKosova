import { Router } from 'express'
import type { ITokenService } from '../../application/common/ITokenService'
import { requireAdmin, requireAuth } from '../common/authMiddleware'
import type { ReviewController } from './ReviewController'

export function reviewRoutes(controller: ReviewController, tokens: ITokenService) {
  const router = Router()
  router.use(requireAuth(tokens))

  router.get('/reports', requireAdmin, controller.getReports)
  router.get('/counts', requireAdmin, controller.getCounts)
  router.patch('/reports/:id/status', requireAdmin, controller.changeStatus)
  router.get('/reports/:id/history', controller.getHistory)

  return router
}
