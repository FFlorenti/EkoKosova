import type { Request, Response } from 'express'
import type { ContactService } from '../../application/common/ContactService'

export class ContactController {
  private contact: ContactService

  constructor(contact: ContactService) {
    this.contact = contact
  }

  send = async (req: Request, res: Response) => {
    const body = req.body ?? {}

    await this.contact.send({
      name: String(body.name ?? ''),
      email: String(body.email ?? ''),
      subject: String(body.subject ?? ''),
      message: String(body.message ?? ''),
    })

    res.status(201).json({ message: 'Mesazhi u dërgua me sukses.' })
  }

  list = async (req: Request, res: Response) => {
    const { page, pageSize } = req.query
    res.json(
      await this.contact.list(
        page === undefined ? undefined : Number(page),
        pageSize === undefined ? undefined : Number(pageSize),
      ),
    )
  }

  remove = async (req: Request, res: Response) => {
    await this.contact.remove(String(req.params.id))
    res.status(204).end()
  }
}
