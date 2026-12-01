import type { NextFunction, Request, Response } from 'express'
import { MulterError } from 'multer'
import {
  ConflictError,
  ForbiddenError,
  ImageUploadError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '../../domain/common/errors'

const UPLOAD_MESSAGES: Record<string, string> = {
  LIMIT_FILE_SIZE: 'Secila fotografi duhet të jetë deri në 5 MB.',
  LIMIT_FILE_COUNT: 'Mund të ngarkoni deri në 5 fotografi.',
  LIMIT_UNEXPECTED_FILE: 'Mund të ngarkoni deri në 5 fotografi.',
}

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ValidationError) {
    res.status(400).json({ message: error.message })
  } else if (error instanceof MulterError) {
    res.status(400).json({ message: UPLOAD_MESSAGES[error.code] ?? 'Ngarkimi i fotografive nuk u pranua.' })
  } else if (error instanceof UnauthorizedError) {
    res.status(401).json({ message: error.message })
  } else if (error instanceof ForbiddenError) {
    res.status(403).json({ message: error.message })
  } else if (error instanceof NotFoundError) {
    res.status(404).json({ message: error.message })
  } else if (error instanceof ConflictError) {
    res.status(409).json({ message: error.message })
  } else if (error instanceof ImageUploadError) {
    res.status(502).json({ message: error.message })
  } else if (error instanceof SyntaxError) {
    res.status(400).json({ message: 'Kërkesa nuk është JSON valid.' })
  } else {
    console.error(error)
    res.status(500).json({ message: 'Ndodhi një gabim në server. Provoni përsëri.' })
  }
}
