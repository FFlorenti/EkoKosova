import { Router } from 'express'
import type { ITokenService } from '../../application/common/ITokenService'
import type { AuthController } from './AuthController'
import { requireAuth } from './authMiddleware'

export function authRoutes(controller: AuthController, tokens: ITokenService) {
  const router = Router()
  const auth = requireAuth(tokens)

  router.post('/register', controller.register)
  router.post('/login', controller.login)
  router.put('/me', auth, controller.updateProfile)
  router.put('/password', auth, controller.changePassword)

  return router
}
