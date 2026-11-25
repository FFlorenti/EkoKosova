import 'dotenv/config'
import path from 'node:path'

function required(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Mungon variabla ${name} në skedarin .env`)
  }
  return value
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_SECRET'),
  cloudinaryUrl: process.env.CLOUDINARY_URL || undefined,
  uploadsDir: path.resolve(process.cwd(), 'uploads'),
  uploadsUrl: process.env.UPLOADS_URL ?? '/api/uploads',
}
