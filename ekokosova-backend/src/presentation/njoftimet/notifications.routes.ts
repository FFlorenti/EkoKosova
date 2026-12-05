import { Router } from 'express'
import type { ITokenService } from '../../application/common/ITokenService'
import { requireAuth } from '../common/authMiddleware'
import type { NotificationsController } from './NotificationsController'

export function notificationsRoutes(controller: NotificationsController, tokens: ITokenService) {
  const router = Router()

  router.get('/', requireAuth(tokens), controller.getMine)

  return router
}
