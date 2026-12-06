import type { Request, Response } from 'express'
import type { AuthService } from '../../application/common/AuthService'
import { currentUser } from './authMiddleware'

export class AuthController {
  private auth: AuthService

  constructor(auth: AuthService) {
    this.auth = auth
  }

  register = async (req: Request, res: Response) => {
    const body = req.body ?? {}

    const result = await this.auth.register({
      name: String(body.name ?? ''),
      email: String(body.email ?? ''),
      password: String(body.password ?? ''),
    })

    res.status(201).json(result)
  }

  login = async (req: Request, res: Response) => {
    const body = req.body ?? {}

    const result = await this.auth.login({
      email: String(body.email ?? ''),
      password: String(body.password ?? ''),
    })

    res.json(result)
  }

  updateProfile = async (req: Request, res: Response) => {
    const body = req.body ?? {}

    const user = await this.auth.updateName(currentUser(res).id, String(body.name ?? ''))

    res.json({ user })
  }

  changePassword = async (req: Request, res: Response) => {
    const body = req.body ?? {}

    await this.auth.changePassword(currentUser(res).id, {
      currentPassword: String(body.currentPassword ?? ''),
      newPassword: String(body.newPassword ?? ''),
    })

    res.json({ message: 'Fjalëkalimi u ndryshua me sukses.' })
  }
}
