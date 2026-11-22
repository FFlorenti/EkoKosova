import type { UploadedImage } from './SubmitReportCommand'

export interface StoredImage {
  url: string
  storageKey: string
}

export interface IImageStorage {
  upload(image: UploadedImage): Promise<StoredImage>
  delete(storageKey: string): Promise<void>
}
