import bcrypt from 'bcrypt'
import type { IPasswordHasher } from '../../application/common/IPasswordHasher'

export class BcryptPasswordHasher implements IPasswordHasher {
  private rounds: number

  constructor(rounds = 12) {
    this.rounds = rounds
  }

  hash(password: string): Promise<string> {
    return bcrypt.hash(password, this.rounds)
  }

  async compare(password: string, hash: string): Promise<boolean> {
    try {
      return await bcrypt.compare(password, hash)
    } catch {
      return false
    }
  }
}
