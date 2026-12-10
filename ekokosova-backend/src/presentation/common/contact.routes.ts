import { Router } from 'express'
import type { ITokenService } from '../../application/common/ITokenService'
import { requireAdmin, requireAuth } from './authMiddleware'
import type { ContactController } from './ContactController'

export function contactRoutes(controller: ContactController, tokens: ITokenService) {
  const router = Router()
  const admin = [requireAuth(tokens), requireAdmin]

  router.post('/', controller.send)
  router.get('/', ...admin, controller.list)
  router.delete('/:id', ...admin, controller.remove)

  return router
}
