import { randomUUID } from 'node:crypto'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { IImageStorage, StoredImage } from '../../application/raportimi/IImageStorage'
import type { UploadedImage } from '../../application/raportimi/SubmitReportCommand'

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
}

export class LocalImageStorage implements IImageStorage {
  private folder: string
  private baseUrl: string

  constructor(folder: string, baseUrl: string) {
    this.folder = folder
    this.baseUrl = baseUrl
  }

  async upload(image: UploadedImage): Promise<StoredImage> {
    await mkdir(this.folder, { recursive: true })

    const fileName = randomUUID() + (EXTENSIONS[image.mimeType] ?? '')
    await writeFile(path.join(this.folder, fileName), image.buffer)

    return { url: `${this.baseUrl}/${fileName}`, storageKey: fileName }
  }

  async delete(storageKey: string): Promise<void> {
    await rm(path.join(this.folder, path.basename(storageKey)), { force: true })
  }
}
