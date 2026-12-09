import { Router } from 'express'
import multer from 'multer'
import type { ITokenService } from '../../application/common/ITokenService'
import { MAX_IMAGE_SIZE } from '../../application/raportimi/imageRules'
import { MAX_IMAGES } from '../../domain/raportimi/PollutionReport'
import { requireAuth } from '../common/authMiddleware'
import type { ReportsController } from './ReportsController'

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE, files: MAX_IMAGES },
})

export function reportsRoutes(controller: ReportsController, tokens: ITokenService) {
  const router = Router()
  const auth = requireAuth(tokens)

  router.get('/', controller.getPublic)
  router.get('/mine', auth, controller.getMine)
  router.post('/', auth, upload.array('images', MAX_IMAGES), controller.submit)
  router.put('/:id', auth, controller.update)
  router.delete('/:id', auth, controller.remove)

  return router
}
