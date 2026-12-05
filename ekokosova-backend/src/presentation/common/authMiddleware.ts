import type { NextFunction, Request, Response } from 'express'
import type { AuthUser, ITokenService } from '../../application/common/ITokenService'

export function requireAuth(tokens: ITokenService) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization ?? ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : ''
    const user = token ? tokens.verify(token) : null

    if (!user) {
      res.status(401).json({ message: 'Duhet të kyçeni në llogarinë tuaj për të vazhduar.' })
      return
    }

    res.locals.user = user
    next()
  }
}

export function requireAdmin(_req: Request, res: Response, next: NextFunction) {
  if (currentUser(res).role !== 'Admin') {
    res.status(403).json({ message: 'Vetëm administratorët kanë qasje këtu.' })
    return
  }
  next()
}

export function currentUser(res: Response): AuthUser {
  return res.locals.user as AuthUser
}
