import { Router, type NextFunction, type Request, type Response } from 'express'
import type { ITokenService } from '../../application/common/ITokenService'
import type { UserAdminService } from '../../application/common/UserAdminService'
import { currentUser, requireAdmin, requireAuth } from './authMiddleware'

export function usersRoutes(service: UserAdminService, tokens: ITokenService) {
  const router = Router()
  router.use(requireAuth(tokens), requireAdmin)

  const handle =
    (action: (req: Request, res: Response) => Promise<void>) =>
    (req: Request, res: Response, next: NextFunction) => {
      action(req, res).catch(next)
    }

  router.get('/', handle(async (_req, res) => {
    res.json(await service.list())
  }))

  router.put('/:id', handle(async (req, res) => {
    await service.update(currentUser(res).id, String(req.params.id), req.body ?? {})
    res.status(204).end()
  }))

  router.delete('/:id', handle(async (req, res) => {
    await service.remove(currentUser(res).id, String(req.params.id))
    res.status(204).end()
  }))

  return router
}