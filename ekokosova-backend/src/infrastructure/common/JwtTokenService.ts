import jwt from 'jsonwebtoken'
import type { AuthUser, ITokenService } from '../../application/common/ITokenService'

export class JwtTokenService implements ITokenService {
  private secret: string

  constructor(secret: string) {
    this.secret = secret
  }

  sign(user: AuthUser): string {
    return jwt.sign({ role: user.role }, this.secret, { subject: user.id, expiresIn: '7d' })
  }

  verify(token: string): AuthUser | null {
    try {
      const payload = jwt.verify(token, this.secret)
      if (typeof payload === 'string' || !payload.sub) return null

      const role = payload.role === 'Admin' ? 'Admin' : 'User'
      return { id: payload.sub, role }
    } catch {
      return null
    }
  }
}
