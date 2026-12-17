import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../../domain/common/errors'
import { normalizeEmail } from '../../domain/common/User'
import type { UserRole } from '../../domain/common/UserRole'
import type { UserListItem } from './IUserQuery'

export interface IUserAdminRepository {
  list(): Promise<UserListItem[]>
  findIdByEmail(email: string): Promise<string | null>
  update(id: string, data: { name?: string; email?: string; role?: UserRole }): Promise<void>
  remove(id: string): Promise<boolean>
}

export class UserAdminService {
  private users: IUserAdminRepository

  constructor(users: IUserAdminRepository) {
    this.users = users
  }

  list() {
    return this.users.list()
  }

  async update(adminId: string, id: string, input: { name?: string; email?: string; role?: string }) {
    const name = String(input.name ?? '').trim()
    const email = normalizeEmail(String(input.email ?? ''))
    const role = input.role

    if (name.length < 2 || name.length > 100) throw new ValidationError('Emri duhet të ketë 2–100 karaktere.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new ValidationError('Email-i nuk është valid.')
    if (role !== 'User' && role !== 'Admin') throw new ValidationError('Roli nuk është valid.')
    if (id === adminId && role !== 'Admin') throw new ForbiddenError('Nuk mund t’ia hiqni rolin vetes.')

    const owner = await this.users.findIdByEmail(email)
    if (owner && owner !== id) throw new ConflictError('Ky email përdoret nga dikush tjetër.')

    await this.users.update(id, { name, email, role })
  }

  async remove(adminId: string, id: string) {
    if (id === adminId) throw new ForbiddenError('Nuk mund ta fshini llogarinë tuaj.')
    if (!(await this.users.remove(id))) throw new NotFoundError('Përdoruesi nuk u gjet.')
  }
}