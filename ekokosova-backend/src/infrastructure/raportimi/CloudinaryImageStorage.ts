import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary'
import type { IImageStorage, StoredImage } from '../../application/raportimi/IImageStorage'
import type { UploadedImage } from '../../application/raportimi/SubmitReportCommand'

export class CloudinaryImageStorage implements IImageStorage {
  constructor() {
    cloudinary.config({ secure: true })
  }

  upload(image: UploadedImage): Promise<StoredImage> {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'ekokosova/reports', resource_type: 'image' },
        (error, result?: UploadApiResponse) => {
          if (error || !result) {
            reject(error ?? new Error('Cloudinary nuk ktheu rezultat.'))
            return
          }
          resolve({ url: result.secure_url, storageKey: result.public_id })
        },
      )
      stream.end(image.buffer)
    })
  }

  async delete(storageKey: string): Promise<void> {
    await cloudinary.uploader.destroy(storageKey)
  }
}
