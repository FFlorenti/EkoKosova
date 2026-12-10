export interface ContactMessage {
  name: string
  email: string
  subject: string
  message: string
}

export interface ContactMessageDto extends ContactMessage {
  id: string
  createdAt: string
}
